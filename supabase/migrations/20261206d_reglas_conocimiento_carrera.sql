-- Reglas (Luis, 6 dic): dos marcadores.
--  Conocimiento: E$ de todas las preguntas (guía + juego), cada pregunta una sola vez por agente: +5 / -5.
--  Carrera: mejor partida del juego en monedas + metros (sin preguntas).

-- 1) Error vale -5
update public.guia_respuestas set pesos = -5 where pesos = -10;
create or replace function public.guia_responder(p_token text, p_pregunta text, p_correcta boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare rid uuid; d integer := case when p_correcta then 5 else -5 end; n integer;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  -- si ya la contestó en el juego, no vuelve a contar
  if exists (select 1 from juego_respuestas where registro_id = rid and pregunta = left(p_pregunta, 300)) then d := 0; end if;
  insert into guia_respuestas (registro_id, pregunta, correcta, pesos)
  values (rid, left(p_pregunta, 300), p_correcta, d)
  on conflict (registro_id, pregunta) do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('nuevo', n = 1, 'delta', case when n = 1 then d else 0 end, 'saldo', conocimiento_de(rid));
end $$;

-- 2) Respuestas del juego con su valor
alter table public.juego_respuestas add column if not exists correcta boolean, add column if not exists pesos integer not null default 0;
drop function if exists public.juego_contestar(text, text);
create or replace function public.juego_contestar(p_token text, p_pregunta text, p_correcta boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare rid uuid; d integer := case when p_correcta then 5 else -5 end; n integer;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  if exists (select 1 from guia_respuestas where registro_id = rid and pregunta = left(p_pregunta, 300)) then d := 0; end if;
  insert into juego_respuestas (registro_id, pregunta, correcta, pesos) values (rid, left(p_pregunta, 300), p_correcta, d)
  on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('nuevo', n = 1, 'delta', case when n = 1 then d else 0 end, 'saldo', conocimiento_de(rid));
end $$;
revoke all on function public.juego_contestar(text, text, boolean) from public;
grant execute on function public.juego_contestar(text, text, boolean) to anon, authenticated;

-- 3) Saldo de conocimiento (guía + juego)
create or replace function public.conocimiento_de(rid uuid)
returns integer language sql stable security definer set search_path = public as $$
  select coalesce((select sum(pesos) from guia_respuestas where registro_id = rid), 0)
       + coalesce((select sum(pesos) from juego_respuestas where registro_id = rid), 0)::integer;
$$;
revoke all on function public.conocimiento_de(uuid) from public, anon, authenticated;

create or replace function public.guia_estado(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare rid uuid;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  return jsonb_build_object('saldo', conocimiento_de(rid),
    'respondidas', coalesce((select jsonb_object_agg(pregunta, correcta) from guia_respuestas where registro_id = rid), '{}'::jsonb));
end $$;

-- 4) Carrera: puntos de partida = E$ de monedas + 1 por cada 100 m (las preguntas van a Conocimiento)
alter table public.juego_partidas drop column if exists puntos;
alter table public.juego_partidas add column puntos integer generated always as (coalesce(pesos, 0) + coalesce(metros, 0) / 100) stored;

create or replace function public.juego_terminar(p_token text, p_partida uuid, p_pesos integer, p_metros integer, p_aciertos integer, p_con_preguntas boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare rid uuid; ini timestamptz; seg numeric; mala boolean; antes integer; nuevos integer;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  select inicio, case when fin is null then null else puntos end into ini, antes
    from juego_partidas where id = p_partida and registro_id = rid;
  if ini is null then return jsonb_build_object('error', 'Partida no válida'); end if;
  seg := extract(epoch from now() - ini);
  -- p_pesos = solo monedas, mariposas y tunas (≈ 6 por segundo como tope generoso)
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
  return jsonb_build_object('mejor', coalesce((select max(puntos) from juego_partidas where registro_id = rid and not sospechosa), 0),
    'valida', not mala, 'conocimiento', conocimiento_de(rid));
end $function$;

-- 5) Ranking para gestión: carrera (mejor partida) y conocimiento
create or replace function public.gestor_juego(p_token text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if gestor_de_token(p_token) is null then return null; end if;
  return coalesce((select jsonb_agg(x order by (x->>'puntos')::int desc, x->>'fin') from (
    select jsonb_build_object('registro_id', r.id, 'nombre', r.nombre, 'nodo', n.nombre, 'estado', r.estado,
      'puntos', b.puntos, 'pesos', b.pesos, 'metros', b.metros, 'aciertos', b.aciertos, 'con_preguntas', b.con_preguntas,
      'segundos', round(extract(epoch from b.fin - b.inicio)), 'fin', b.fin,
      'partidas', (select count(*) from juego_partidas p where p.registro_id = r.id and p.fin is not null),
      'sospechosas', (select count(*) from juego_partidas p where p.registro_id = r.id and p.sospechosa)) x
    from encuentro_registros r join encuentro_nodos_lista n on n.id = r.nodo_id
    cross join lateral (select * from juego_partidas p where p.registro_id = r.id and p.fin is not null and not p.sospechosa
      order by p.puntos desc, p.fin limit 1) b) t), '[]'::jsonb);
end $function$;

create or replace function public.gestor_conocimiento(p_token text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if gestor_de_token(p_token) is null then return null; end if;
  return coalesce((select jsonb_agg(x order by (x->>'saldo')::int desc, (x->>'contestadas')::int desc) from (
    select jsonb_build_object('registro_id', r.id, 'nombre', r.nombre, 'nodo', n.nombre, 'estado', r.estado,
      'saldo', conocimiento_de(r.id),
      'contestadas', (select count(*) from guia_respuestas g where g.registro_id = r.id) + (select count(*) from juego_respuestas j where j.registro_id = r.id),
      'aciertos', (select count(*) from guia_respuestas g where g.registro_id = r.id and g.correcta) + (select count(*) from juego_respuestas j where j.registro_id = r.id and j.correcta)) x
    from encuentro_registros r join encuentro_nodos_lista n on n.id = r.nodo_id
    where exists (select 1 from guia_respuestas g where g.registro_id = r.id) or exists (select 1 from juego_respuestas j where j.registro_id = r.id)) t), '[]'::jsonb);
end $function$;
revoke all on function public.gestor_conocimiento(text) from public;
grant execute on function public.gestor_conocimiento(text) to anon, authenticated;

-- 6) El juego no muestra preguntas que ya se contestaron en la guía
create or replace function public.juego_contestadas(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare rid uuid;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  return coalesce((select jsonb_agg(pregunta) from (
    select pregunta from juego_respuestas where registro_id = rid
    union select pregunta from guia_respuestas where registro_id = rid) x), '[]'::jsonb);
end $$;
