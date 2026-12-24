-- Resumen del Encuentro: muro de comentarios para agentes validados (24 dic 2026).
-- Solo agrega tabla y funciones; no borra ni cambia datos existentes.
-- Los agentes aprobados comentan y leen; los gestores leen todo y pueden ocultar.

create table if not exists public.encuentro_comentarios (
  id uuid primary key default gen_random_uuid(),
  registro_id uuid not null references public.encuentro_registros(id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 1000),
  oculto boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists encuentro_comentarios_fecha on public.encuentro_comentarios (created_at desc);
alter table public.encuentro_comentarios enable row level security;
-- Sin políticas: solo se accede por las funciones de abajo.

-- Publicar un comentario (máx. 20 por persona).
create or replace function public.encuentro_comentar(p_token text, p_texto text)
returns boolean language plpgsql security definer set search_path = public as $$
declare rid uuid; t text := btrim(coalesce(p_texto, ''));
begin
  select id into rid from encuentro_registros where token = p_token and estado = 'aprobado';
  if rid is null or t = '' then return false; end if;
  if (select count(*) from encuentro_comentarios where registro_id = rid) >= 20 then return false; end if;
  insert into encuentro_comentarios (registro_id, texto) values (rid, left(t, 1000));
  return true;
end $$;

-- Borrar un comentario propio.
create or replace function public.encuentro_comentario_borrar(p_token text, p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  delete from encuentro_comentarios c using encuentro_registros r
  where c.id = p_id and c.registro_id = r.id and r.token = p_token;
  return found;
end $$;

-- Leer el muro: agentes aprobados ven los visibles; gestores ven todos (con marca de oculto).
create or replace function public.encuentro_comentarios_lista(p_token text, p_gestor text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare acc text := encuentro_acceso(p_token, p_gestor);
begin
  if acc is distinct from 'gestor' and acc is distinct from 'aprobado' then return null; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id, 'texto', c.texto, 'fecha', c.created_at, 'oculto', c.oculto,
      'nombre', r.nombre, 'nodo', n.nombre, 'foto_url', r.foto_url,
      'mio', (p_token is not null and r.token = p_token)) order by c.created_at desc)
    from encuentro_comentarios c
    join encuentro_registros r on r.id = c.registro_id
    left join encuentro_nodos_lista n on n.id = r.nodo_id
    where acc = 'gestor' or not c.oculto), '[]'::jsonb);
end $$;

-- Ocultar o mostrar un comentario (gestores).
create or replace function public.gestor_comentario_ocultar(p_token text, p_id uuid, p_oculto boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if gestor_de_token(p_token) is null then return false; end if;
  update encuentro_comentarios set oculto = coalesce(p_oculto, true) where id = p_id;
  return found;
end $$;

revoke all on function public.encuentro_comentar(text, text), public.encuentro_comentario_borrar(text, uuid),
  public.encuentro_comentarios_lista(text, text), public.gestor_comentario_ocultar(text, uuid, boolean) from public;
grant execute on function public.encuentro_comentar(text, text), public.encuentro_comentario_borrar(text, uuid),
  public.encuentro_comentarios_lista(text, text), public.gestor_comentario_ocultar(text, uuid, boolean) to anon, authenticated;
