-- Registro: normaliza teléfonos (quita +52/521/044/045/01) y dice qué campo falló.
create or replace function public.encuentro_tel10(p text) returns text language sql immutable as $$
  select case
    when d ~ '^521\d{10}$' then substr(d, 4)
    when d ~ '^52\d{10}$' then substr(d, 3)
    when d ~ '^04[45]\d{10}$' then substr(d, 4)
    when d ~ '^01\d{10}$' then substr(d, 3)
    else d end
  from (select regexp_replace(coalesce(p, ''), '\D', '', 'g') as d) x
$$;

create or replace function public.encuentro_registrar(p_nombre text, p_email text, p_telefono text, p_nodo_id uuid, p_ciudad text, p_foto_url text, p_emergencia_nombre text, p_emergencia_telefono text)
 returns text language plpgsql security definer set search_path to 'public'
as $function$
declare v_email text := lower(trim(p_email)); v_token text;
  v_tel text := encuentro_tel10(p_telefono); v_tel_em text := encuentro_tel10(p_emergencia_telefono);
begin
  if (select count(*) from encuentro_registros where created_at > now() - interval '10 minutes') >= 40 then
    raise exception 'Muchos registros en este momento. Intenta en unos minutos.';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'encuentro-fotos'
                 and o.name = substring(p_foto_url from '/storage/v1/object/public/encuentro-fotos/(registros/[^?#]+)$')) then
    raise exception 'La foto no se subió bien. Vuelve a elegirla e intenta de nuevo.';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 120 then raise exception 'Correo inválido.'; end if;
  if length(trim(coalesce(p_nombre, ''))) < 2 then raise exception 'Escribe tu nombre completo.'; end if;
  if length(trim(p_nombre)) > 120 then raise exception 'Tu nombre es muy largo (máximo 120 caracteres).'; end if;
  if length(coalesce(p_ciudad, '')) > 80 then raise exception 'La ciudad es muy larga (máximo 80 caracteres).'; end if;
  if length(trim(coalesce(p_emergencia_nombre, ''))) > 120 then raise exception 'El nombre del contacto de emergencia es muy largo.'; end if;
  if v_tel !~ '^\d{10}$' then
    raise exception 'Tu celular tiene % dígitos y deben ser 10 (lada + número).', length(v_tel);
  end if;
  if v_tel_em !~ '^\d{10}$' then
    raise exception 'El teléfono de emergencia tiene % dígitos y deben ser 10 (lada + número).', length(v_tel_em);
  end if;
  if exists (select 1 from encuentro_registros where email = v_email) then
    raise exception 'Ese correo ya está registrado. Abre tu enlace personal o pide al staff que te ayude.';
  end if;
  insert into encuentro_registros (nombre, email, telefono, nodo_id, ciudad, foto_url, emergencia_nombre, emergencia_telefono)
  values (trim(p_nombre), v_email, v_tel, p_nodo_id, nullif(trim(p_ciudad), ''), p_foto_url,
          trim(p_emergencia_nombre), v_tel_em)
  returning token into v_token;
  return v_token;
end $function$;
