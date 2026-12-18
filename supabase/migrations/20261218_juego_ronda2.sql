-- Ronda 2 del concurso del juego (18 dic 2026).
-- Las 193 partidas previas se respaldaron en juego_partidas_ronda1 (ya creada).
-- No se borra nada: el ranking y el "mejor" ignoran las partidas respaldadas.
create or replace function public.juego_en_ronda(pid uuid) returns boolean language sql stable security definer set search_path to 'public'
as $$ select not exists (select 1 from juego_partidas_ronda1 a where a.id = pid) $$;

create or replace function public.gestor_juego(p_token text) returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if gestor_de_token(p_token) is null then return null; end if;
  return coalesce((select jsonb_agg(x order by (x->>'puntos')::int desc, x->>'fin') from (
    select jsonb_build_object('registro_id', r.id, 'nombre', r.nombre, 'nodo', n.nombre, 'estado', r.estado,
      'puntos', b.puntos, 'pesos', b.pesos, 'metros', b.metros, 'aciertos', b.aciertos, 'con_preguntas', b.con_preguntas,
      'segundos', round(extract(epoch from b.fin - b.inicio)), 'fin', b.fin,
      'partidas', (select count(*) from juego_partidas p where p.registro_id = r.id and p.fin is not null and juego_en_ronda(p.id)),
      'sospechosas', (select count(*) from juego_partidas p where p.registro_id = r.id and p.sospechosa and juego_en_ronda(p.id))) x
    from encuentro_registros r join encuentro_nodos_lista n on n.id = r.nodo_id
    cross join lateral (select * from juego_partidas p where p.registro_id = r.id and p.fin is not null and not p.sospechosa and juego_en_ronda(p.id)
      order by p.puntos desc, p.fin limit 1) b) t), '[]'::jsonb);
end $function$;

create or replace function public.juego_iniciar(p_token text) returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare r record; pid uuid;
begin
  select id, nombre into r from encuentro_registros where token = p_token and estado <> 'rechazado';
  if r.id is null then return null; end if;
  if exists (select 1 from juego_partidas where registro_id = r.id and inicio > now() - interval '3 seconds')
     or (select count(*) from juego_partidas where registro_id = r.id and inicio > now() - interval '1 day') >= 400 then
    return jsonb_build_object('error', 'Demasiadas partidas seguidas, espera un momento.');
  end if;
  insert into juego_partidas (registro_id) values (r.id) returning id into pid;
  return jsonb_build_object('partida', pid, 'nombre', r.nombre,
    'mejor', coalesce((select max(puntos) from juego_partidas where registro_id = r.id and not sospechosa and juego_en_ronda(id)), 0));
end $function$;

create or replace function public.juego_terminar(p_token text, p_partida uuid, p_pesos integer, p_metros integer, p_aciertos integer, p_con_preguntas boolean)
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
       or seg > 3 * 3600;
  nuevos := p_pesos + p_metros / 100;
  if antes is null or nuevos >= antes then
    update juego_partidas set fin = now(), pesos = p_pesos, metros = p_metros, aciertos = p_aciertos,
      con_preguntas = p_con_preguntas, sospechosa = mala where id = p_partida;
  else
    update juego_partidas set fin = now() where id = p_partida;
  end if;
  return jsonb_build_object('mejor', coalesce((select max(puntos) from juego_partidas where registro_id = rid and not sospechosa and juego_en_ronda(id)), 0),
    'valida', not mala, 'conocimiento', conocimiento_de(rid));
end $function$;
