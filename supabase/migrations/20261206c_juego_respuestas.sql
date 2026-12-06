-- Juego de Mixtli: cada pregunta sale una sola vez por agente, en todas sus partidas.
create table if not exists public.juego_respuestas (
  registro_id uuid not null references public.encuentro_registros(id) on delete cascade,
  pregunta text not null check (char_length(pregunta) between 1 and 300),
  created_at timestamptz not null default now(),
  primary key (registro_id, pregunta)
);
alter table public.juego_respuestas enable row level security;
revoke all on public.juego_respuestas from anon, authenticated;

create or replace function public.juego_contestadas(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare rid uuid;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  return coalesce((select jsonb_agg(pregunta) from juego_respuestas where registro_id = rid), '[]'::jsonb);
end $$;

create or replace function public.juego_contestar(p_token text, p_pregunta text)
returns boolean language plpgsql security definer set search_path = public as $$
declare rid uuid; n integer;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  insert into juego_respuestas (registro_id, pregunta) values (rid, left(p_pregunta, 300)) on conflict do nothing;
  get diagnostics n = row_count;
  return n = 1;
end $$;

revoke all on function public.juego_contestadas(text), public.juego_contestar(text, text) from public;
grant execute on function public.juego_contestadas(text), public.juego_contestar(text, text) to anon, authenticated;
