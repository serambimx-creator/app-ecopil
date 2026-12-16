-- Responsables vinculados al catálogo: staff (gestores) o agentes aprobados. Aplicado en Ecopil 2026 el 16 dic.
alter table public.actividad_responsables
  add column if not exists gestor_id uuid references public.gestores(id) on delete set null,
  add column if not exists registro_id uuid references public.encuentro_registros(id) on delete set null;
create index if not exists actividad_responsables_gestor_idx on public.actividad_responsables (gestor_id);
create index if not exists actividad_responsables_registro_idx on public.actividad_responsables (registro_id);

do $$
declare d text := pg_get_functiondef('public.gestor_guardar(text,text,jsonb)'::regprocedure);
begin
  d := replace(d, '"actividad_responsables": ["actividad_id","persona","detalle","material","material_listo","equipo","orden"]',
                  '"actividad_responsables": ["actividad_id","persona","detalle","material","material_listo","equipo","orden","gestor_id","registro_id"]');
  if position('"gestor_id","registro_id"' in d) = 0 then raise exception 'No se pudo parchar gestor_guardar'; end if;
  execute d;
end $$;

create extension if not exists unaccent with schema extensions;
update public.actividad_responsables r set gestor_id = g.id
from public.gestores g
where r.gestor_id is null and g.activo
  and lower(extensions.unaccent(trim(r.persona))) = lower(extensions.unaccent(g.nombre));
update public.actividad_responsables r set gestor_id = x.id
from (select lower(extensions.unaccent(split_part(nombre, ' ', 1))) pila, min(id::text)::uuid id, count(*) n
      from public.gestores where activo group by 1) x
where r.gestor_id is null and x.n = 1 and lower(extensions.unaccent(trim(r.persona))) = x.pila;

create or replace function public.encuentro_mis_tareas(p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'dia', a.dia, 'inicio', a.inicio, 'fin', a.fin, 'titulo', a.titulo,
           'sede', a.sede, 'estado', a.estado, 'material', ar.material, 'detalle', ar.detalle) order by a.dia, a.inicio nulls first), '[]'::jsonb)
  from encuentro_registros r
  join actividad_responsables ar on ar.registro_id = r.id
  join actividades a on a.id = ar.actividad_id
  where r.token = p_token and r.estado = 'aprobado';
$$;
grant execute on function public.encuentro_mis_tareas(text) to anon, authenticated;
