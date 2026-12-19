-- Mejoras del concurso del juego (19 dic 2026, aprobadas por Luis). No borra datos.
-- 1) Error en pregunta del juego: −10 Conocimiento (igual que la guía).
-- 2) Ranking visible para agentes (top 10 + su lugar y la diferencia con el de arriba).
-- 4) E$ de retos y misiones guardados aparte (columna retos) y visibles.
-- 5) Solo las primeras 10 partidas de cada día (hora de Hidalgo) cuentan para el concurso; las demás son práctica.

alter table public.juego_partidas add column if not exists retos integer not null default 0;
alter table public.juego_partidas add column if not exists cuenta boolean not null default true;

create or replace function public.juego_oficiales_hoy(rid uuid) returns integer language sql stable security definer set search_path to 'public'
as $$ select count(*)::int from juego_partidas
      where registro_id = rid and cuenta and juego_en_ronda(id)
        and (inicio at time zone 'America/Mexico_City')::date = (now() at time zone 'America/Mexico_City')::date $$;

create or replace function public.juego_contestar(p_token text, p_pregunta text, p_correcta boolean)
returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare rid uuid; d integer := case when p_correcta then 5 else -10 end; n integer;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  if exists (select 1 from guia_respuestas where registro_id = rid and pregunta = left(p_pregunta, 300)) then d := 0; end if;
  insert into juego_respuestas (registro_id, pregunta, correcta, pesos) values (rid, left(p_pregunta, 300), p_correcta, d)
  on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('nuevo', n = 1, 'delta', case when n = 1 then d else 0 end, 'saldo', conocimiento_de(rid));
end $function$;

create or replace function public.juego_iniciar(p_token text) returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare r record; pid uuid; hoy integer; ok boolean;
begin
  select id, nombre into r from encuentro_registros where token = p_token and estado <> 'rechazado';
  if r.id is null then return null; end if;
  if exists (select 1 from juego_partidas where registro_id = r.id and inicio > now() - interval '3 seconds')
     or (select count(*) from juego_partidas where registro_id = r.id and inicio > now() - interval '1 day') >= 400 then
    return jsonb_build_object('error', 'Demasiadas partidas seguidas, espera un momento.');
  end if;
  hoy := juego_oficiales_hoy(r.id);
  ok := hoy < 10;
  insert into juego_partidas (registro_id, cuenta) values (r.id, ok) returning id into pid;
  return jsonb_build_object('partida', pid, 'nombre', r.nombre, 'cuenta', ok, 'quedan', greatest(0, 10 - hoy - case when ok then 1 else 0 end),
    'mejor', coalesce((select max(puntos) from juego_partidas where registro_id = r.id and not sospechosa and cuenta and juego_en_ronda(id)), 0));
end $function$;

-- Igual que juego_terminar, más p_retos (E$ de retos y misiones dentro de p_pesos).
create or replace function public.juego_terminar2(p_token text, p_partida uuid, p_pesos integer, p_metros integer, p_aciertos integer, p_con_preguntas boolean, p_retos integer)
returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare rid uuid; ini timestamptz; seg numeric; mala boolean; antes integer; nuevos integer;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  select inicio, case when fin is null then null else puntos end into ini, antes
    from juego_partidas where id = p_partida and registro_id = rid;
  if ini is null or not juego_en_ronda(p_partida) then return jsonb_build_object('error', 'Partida no válida'); end if;
  seg := extract(epoch from now() - ini);
  mala := p_pesos < 0 or p_metros < 0 or p_aciertos < 0 or p_aciertos > 20
       or p_aciertos > floor(seg / 15) + 1
       or p_pesos > seg * 6 + 10
       or p_metros > seg * 65 + 10
       or coalesce(p_retos, 0) < 0 or coalesce(p_retos, 0) > p_pesos
       or seg > 3 * 3600;
  nuevos := p_pesos + p_metros / 100;
  if antes is null or nuevos >= antes then
    update juego_partidas set fin = now(), pesos = p_pesos, metros = p_metros, aciertos = p_aciertos, retos = coalesce(p_retos, 0),
      con_preguntas = p_con_preguntas, sospechosa = mala where id = p_partida;
  else
    update juego_partidas set fin = now() where id = p_partida;
  end if;
  return jsonb_build_object('mejor', coalesce((select max(puntos) from juego_partidas where registro_id = rid and not sospechosa and cuenta and juego_en_ronda(id)), 0),
    'valida', not mala, 'conocimiento', conocimiento_de(rid));
end $function$;
grant execute on function public.juego_terminar2(text, uuid, integer, integer, integer, boolean, integer) to anon, authenticated;

create or replace function public.gestor_juego(p_token text) returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if gestor_de_token(p_token) is null then return null; end if;
  return coalesce((select jsonb_agg(x order by (x->>'puntos')::int desc, x->>'fin') from (
    select jsonb_build_object('registro_id', r.id, 'nombre', r.nombre, 'nodo', n.nombre, 'estado', r.estado,
      'puntos', b.puntos, 'pesos', b.pesos, 'metros', b.metros, 'aciertos', b.aciertos, 'con_preguntas', b.con_preguntas, 'retos', b.retos,
      'segundos', round(extract(epoch from b.fin - b.inicio)), 'fin', b.fin,
      'partidas', (select count(*) from juego_partidas p where p.registro_id = r.id and p.fin is not null and juego_en_ronda(p.id)),
      'sospechosas', (select count(*) from juego_partidas p where p.registro_id = r.id and p.sospechosa and juego_en_ronda(p.id))) x
    from encuentro_registros r join encuentro_nodos_lista n on n.id = r.nodo_id
    cross join lateral (select * from juego_partidas p where p.registro_id = r.id and p.fin is not null and not p.sospechosa and p.cuenta and juego_en_ronda(p.id)
      order by p.puntos desc, p.fin limit 1) b) t), '[]'::jsonb);
end $function$;

-- Lo que ve el agente: su mejor carrera oficial, lugar, diferencia con el de arriba, partidas oficiales que le quedan hoy y top 10.
create or replace function public.juego_mi_estado(p_token text) returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
declare rid uuid; nom text; res jsonb;
begin
  select id, nombre into rid, nom from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  with b as (select registro_id, max(puntos) pts from juego_partidas
             where fin is not null and not sospechosa and cuenta and juego_en_ronda(id) group by registro_id),
       yo as (select (select pts from b where registro_id = rid) mejor)
  select jsonb_build_object('nombre', nom, 'mejor', coalesce(yo.mejor, 0),
    'lugar', case when yo.mejor is null then null else (select count(*) + 1 from b where pts > yo.mejor) end,
    'jugadores', (select count(*) from b),
    'arriba', (select min(pts) - coalesce(yo.mejor, 0) from b where pts > coalesce(yo.mejor, -1)),
    'quedan', greatest(0, 10 - juego_oficiales_hoy(rid)), 'conocimiento', conocimiento_de(rid),
    'top', coalesce((select jsonb_agg(jsonb_build_object('nombre', x.corto, 'nodo', x.nodo, 'puntos', x.pts, 'yo', x.registro_id = rid) order by x.pts desc)
      from (select b.registro_id, b.pts, n.nombre nodo,
              split_part(initcap(trim(r.nombre)), ' ', 1) || coalesce(' ' || nullif(left(split_part(initcap(trim(r.nombre)), ' ', 2), 1), '') || '.', '') corto
            from b join encuentro_registros r on r.id = b.registro_id left join encuentro_nodos_lista n on n.id = r.nodo_id
            order by b.pts desc limit 10) x), '[]'::jsonb))
  into res from yo;
  return res;
end $function$;
grant execute on function public.juego_mi_estado(text) to anon, authenticated;
