-- Trivia de la guía de sedes: cada pregunta puntúa una sola vez por agente.
-- Acierto +5 E$, error -10 E$ (misma regla que el juego de Mixtli).
create table if not exists public.guia_respuestas (
  registro_id uuid not null references public.encuentro_registros(id) on delete cascade,
  pregunta text not null check (char_length(pregunta) between 1 and 300),
  correcta boolean not null,
  pesos integer not null,
  created_at timestamptz not null default now(),
  primary key (registro_id, pregunta)
);
alter table public.guia_respuestas enable row level security;
revoke all on public.guia_respuestas from anon, authenticated;

create or replace function public.guia_estado(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare rid uuid;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  return jsonb_build_object(
    'saldo', coalesce((select sum(pesos) from guia_respuestas where registro_id = rid), 0),
    'respondidas', coalesce((select jsonb_object_agg(pregunta, correcta) from guia_respuestas where registro_id = rid), '{}'::jsonb));
end $$;

create or replace function public.guia_responder(p_token text, p_pregunta text, p_correcta boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare rid uuid; d integer := case when p_correcta then 5 else -10 end; n integer;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  insert into guia_respuestas (registro_id, pregunta, correcta, pesos)
  values (rid, left(p_pregunta, 300), p_correcta, d)
  on conflict (registro_id, pregunta) do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('nuevo', n = 1, 'delta', case when n = 1 then d else 0 end,
    'saldo', coalesce((select sum(pesos) from guia_respuestas where registro_id = rid), 0));
end $$;

revoke all on function public.guia_estado(text), public.guia_responder(text, text, boolean) from public;
grant execute on function public.guia_estado(text), public.guia_responder(text, text, boolean) to anon, authenticated;
