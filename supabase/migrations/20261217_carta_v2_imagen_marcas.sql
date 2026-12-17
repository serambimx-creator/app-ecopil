-- Carta compromiso 2026-v2: uso de imagen con marcas y logos de aliados y patrocinadores, sin regalías.
-- Incluye la adenda opcional para quienes ya aceptaron la v1 (se acepta desde Mi registro).
-- Correr en el SQL Editor de "Ecopil 2026". No toca a quienes ya firmaron la v1 (su aceptación se conserva tal cual).
-- Para regresar a la v1: update encuentro_cartas set activa = false where version = '2026-v2';
--                        update encuentro_cartas set activa = true  where version = '2026-v1';
begin;

do $$
declare
  v1 text; v2 text;
  a_old text := 'Finalidad opcional: difundir el Encuentro con tu imagen y voz, solo si lo autorizas en el punto 4.';
  a_new text := 'Finalidad opcional: difundir y documentar el Encuentro, el trabajo de Ecopil MX y el apoyo de sus aliados y patrocinadores con tu imagen y voz, solo si lo autorizas en el punto 4.';
  b_old text := 'No vendemos tus datos ni los transferimos a terceros, salvo a servicios médicos o autoridades cuando sea necesario para protegerte o lo exija la ley.';
  b_new text := 'No vendemos tus datos ni los transferimos a terceros, salvo a servicios médicos o autoridades cuando sea necesario para protegerte o lo exija la ley y, solo si autorizas el punto 4, las fotografías, videos y audio del Encuentro en los que apareces, que compartimos con los aliados y patrocinadores del Encuentro para los usos descritos en ese punto.';
  c_old text := '{{IMAGEN}} a Ecopil MX a usar, sin pago, fotografías, videos y audio en los que aparezca, tomados durante el Encuentro, para difundir y documentar el Encuentro y el trabajo de Ecopil MX en sus redes sociales, sitio web, informes y materiales impresos, y para que los aliados y patrocinadores del Encuentro los publiquen en sus propios canales con la misma finalidad, siempre citando el Encuentro. No se usarán para anunciar productos o servicios de terceros.';
  c_new text := '{{IMAGEN}} a Ecopil MX y a los aliados y patrocinadores del Encuentro a usar fotografías, videos y audio en los que aparezca, tomados durante el Encuentro, de forma gratuita: no recibiré pago, regalías ni ninguna otra contraprestación por ese uso, ni ahora ni en el futuro.

Ese material puede usarse para difundir y documentar el Encuentro, el trabajo de Ecopil MX y el apoyo que cada aliado o patrocinador dio al Encuentro, en redes sociales, sitios web, prensa, informes, presentaciones y materiales impresos o digitales, en México o en el extranjero. Puede aparecer junto a los nombres, marcas y logotipos de Ecopil MX, de los aliados y de los patrocinadores, y puede editarse (recortar, ajustar color, subtitular o combinarse con otros materiales) sin cambiar el sentido de lo que digo o hago.

No se usará para presentarme como vocero o imagen de un producto, servicio o marca, ni para anunciar productos o servicios ajenos al Encuentro, ni de forma que afecte mi dignidad o mi reputación.';
begin
  select texto into v1 from encuentro_cartas where version = '2026-v1';
  if v1 is null then raise exception 'No existe la carta 2026-v1.'; end if;
  if position(a_old in v1) = 0 or position(b_old in v1) = 0 or position(c_old in v1) = 0 then
    raise exception 'El texto de la v1 no coincide con lo esperado; no se creó la v2.';
  end if;
  v2 := replace(replace(replace(v1, a_old, a_new), b_old, b_new), c_old, c_new);

  update encuentro_cartas set activa = false where activa;
  insert into encuentro_cartas (version, titulo, texto, hash, activa)
  select '2026-v2', titulo, v2, '', true from encuentro_cartas where version = '2026-v1';
end $$;


-- ---------- Adenda opcional de imagen para quienes aceptaron la v1 ----------
create table if not exists public.encuentro_adendas_imagen (
  folio bigint generated always as identity primary key,
  registro_id uuid not null unique references public.encuentro_registros(id) on delete restrict,
  carta_folio bigint not null references public.encuentro_aceptaciones(folio),
  texto_hash text not null,          -- hash de la plantilla que vio la persona
  texto_mostrado text not null,      -- texto final con nombre, folio y fecha
  documento_hash text not null,
  nombre_escrito text not null check (length(trim(nombre_escrito)) >= 5),
  ip text, user_agent text,
  aceptada_en timestamptz not null default now()
);
alter table public.encuentro_adendas_imagen enable row level security; -- sin políticas: solo vía funciones
revoke all on public.encuentro_adendas_imagen from anon, authenticated;
drop trigger if exists encuentro_adendas_inmutable on public.encuentro_adendas_imagen;
create trigger encuentro_adendas_inmutable before update or delete on public.encuentro_adendas_imagen
  for each row execute function public.encuentro_aceptaciones_inmutable();
drop trigger if exists encuentro_adendas_no_truncate on public.encuentro_adendas_imagen;
create trigger encuentro_adendas_no_truncate before truncate on public.encuentro_adendas_imagen
  for each statement execute function public.encuentro_aceptaciones_inmutable();

create or replace function public.encuentro_adenda_imagen_texto() returns text language sql immutable as $t$
select $a$ADENDA A LA CARTA COMPROMISO: USO DE IMAGEN Y VOZ CON MARCAS DE ALIADOS Y PATROCINADORES

Yo, {{NOMBRE}}, que acepté la carta compromiso del 7º Encuentro Nacional de Innovación Social y Liderazgo Ambiental 2026 con folio {{FOLIO}}, de forma voluntaria acepto que su punto 4 quede como sigue:

SÍ AUTORIZO a Ecopil MX y a los aliados y patrocinadores del Encuentro a usar fotografías, videos y audio en los que aparezca, tomados durante el Encuentro, de forma gratuita: no recibiré pago, regalías ni ninguna otra contraprestación por ese uso, ni ahora ni en el futuro.

Ese material puede usarse para difundir y documentar el Encuentro, el trabajo de Ecopil MX y el apoyo que cada aliado o patrocinador dio al Encuentro, en redes sociales, sitios web, prensa, informes, presentaciones y materiales impresos o digitales, en México o en el extranjero. Puede aparecer junto a los nombres, marcas y logotipos de Ecopil MX, de los aliados y de los patrocinadores, y puede editarse (recortar, ajustar color, subtitular o combinarse con otros materiales) sin cambiar el sentido de lo que digo o hago.

No se usará para presentarme como vocero o imagen de un producto, servicio o marca, ni para anunciar productos o servicios ajenos al Encuentro, ni de forma que afecte mi dignidad o mi reputación.

La autorización dura 5 años a partir de la fecha de esta adenda. Puedo revocarla en cualquier momento escribiendo a ecopilgo@gmail.com; la revocación aplica a usos nuevos y no obliga a retirar materiales impresos o publicaciones anteriores a ella. Para estos usos, Ecopil MX puede compartir ese material con los aliados y patrocinadores del Encuentro; con ello se actualiza el aviso de privacidad de la carta. Lo demás de la carta no cambia.

Acepto esta adenda por medios electrónicos, con fundamento en los artículos 1803 y 1834 bis del Código Civil Federal y 89 a 93 del Código de Comercio; mi nombre escrito constituye mi firma electrónica. Fecha y hora de aceptación: {{FECHA}}.$a$
$t$;

-- Lo que ve el agente: null si no aplica (no ha firmado o ya firmó la v2)
create or replace function public.encuentro_adenda_imagen(p_token text)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object(
    'texto', encuentro_adenda_imagen_texto(),
    'hash', encode(digest(convert_to(encuentro_adenda_imagen_texto(), 'UTF8'), 'sha256'), 'hex'),
    'firmante', case when a.es_menor then a.tutor_nombre || ' (' || a.tutor_parentesco || '), en representación de ' || r.nombre else r.nombre end,
    'es_menor', a.es_menor, 'carta_folio', a.folio,
    'adenda', (select jsonb_build_object('folio', d.folio, 'fecha_texto', encuentro_fecha_mx(d.aceptada_en), 'texto', d.texto_mostrado)
               from encuentro_adendas_imagen d where d.registro_id = r.id))
  from encuentro_registros r
  join lateral (select * from encuentro_aceptaciones x where x.registro_id = r.id order by folio desc limit 1) a on true
  where r.token = p_token and a.carta_version = '2026-v1';
$$;

create or replace function public.encuentro_firmar_adenda_imagen(p_token text, p_hash text, p_nombre text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  r encuentro_registros; a encuentro_aceptaciones; h jsonb; v_ip text; v_ahora timestamptz := now();
  v_plantilla text := encuentro_adenda_imagen_texto(); v_texto text; v_firmante text;
begin
  select * into r from encuentro_registros where token = p_token;
  if r.id is null then raise exception 'Enlace no válido.'; end if;
  if exists (select 1 from encuentro_adendas_imagen where registro_id = r.id) then return encuentro_adenda_imagen(p_token); end if;
  select * into a from encuentro_aceptaciones where registro_id = r.id order by folio desc limit 1;
  if a.folio is null then raise exception 'Primero acepta la carta compromiso.'; end if;
  if a.carta_version <> '2026-v1' then raise exception 'Tu carta ya incluye esta autorización.'; end if;
  if p_hash is distinct from encode(digest(convert_to(v_plantilla, 'UTF8'), 'sha256'), 'hex') then
    raise exception 'El texto de la adenda cambió. Recarga la página.'; end if;
  if length(trim(coalesce(p_nombre, ''))) < 5 then raise exception 'Escribe tu nombre completo.'; end if;

  h := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  v_ip := coalesce(h->>'cf-connecting-ip', nullif(trim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1)), ''), h->>'x-real-ip');
  v_firmante := case when a.es_menor then a.tutor_nombre || ' (' || a.tutor_parentesco || '), en representación de ' || r.nombre else trim(p_nombre) end;
  v_texto := replace(replace(replace(v_plantilla, '{{NOMBRE}}', v_firmante), '{{FOLIO}}', a.folio::text), '{{FECHA}}', encuentro_fecha_mx(v_ahora));

  insert into encuentro_adendas_imagen (registro_id, carta_folio, texto_hash, texto_mostrado, documento_hash, nombre_escrito, ip, user_agent, aceptada_en)
  values (r.id, a.folio, p_hash, v_texto, encode(digest(convert_to(v_texto, 'UTF8'), 'sha256'), 'hex'), trim(p_nombre), v_ip, left(h->>'user-agent', 500), v_ahora);
  return encuentro_adenda_imagen(p_token);
end $$;

-- Staff: "No fotos" deja de salir si aceptó la adenda; "marcas" = autorizó el uso con marcas (v2 o adenda)
create or replace function public.gestor_cartas(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if gestor_de_token(p_token) is null then raise exception 'Sesión vencida. Vuelve a entrar.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('registro_id', r.id, 'folio', a.folio, 'aceptada_en', a.aceptada_en,
      'es_menor', a.es_menor, 'acepta_imagen', coalesce(a.acepta_imagen, false) or d.folio is not null,
      'marcas', (a.carta_version <> '2026-v1' and a.acepta_imagen) or d.folio is not null,
      'ficha', to_jsonb(f) - 'registro_id', 'extras', to_jsonb(e) - 'registro_id'))
    from encuentro_registros r
    left join lateral (select * from encuentro_aceptaciones x where x.registro_id = r.id order by folio desc limit 1) a on true
    left join encuentro_adendas_imagen d on d.registro_id = r.id
    left join encuentro_fichas_medicas f on f.registro_id = r.id
    left join encuentro_extras e on e.registro_id = r.id
    where a.folio is not null or f.registro_id is not null or e.registro_id is not null), '[]'::jsonb);
end $$;

revoke execute on function public.encuentro_adenda_imagen_texto() from public, anon, authenticated;
grant execute on function public.encuentro_adenda_imagen(text), public.encuentro_firmar_adenda_imagen(text, text, text) to anon, authenticated;

commit;

select version, activa, hash from encuentro_cartas order by created_at;
