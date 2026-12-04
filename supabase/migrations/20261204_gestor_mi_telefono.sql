-- Cada gestor captura su propio celular desde "Mi perfil" en /gestion (aplicado el 4 dic 2026).
create or replace function public.gestor_mi_telefono(p_token text, p_telefono text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare gid uuid := gestor_de_token(p_token); t text := regexp_replace(coalesce(p_telefono, ''), '\D', '', 'g');
begin
  if gid is null then raise exception 'Sesión vencida: vuelve a entrar'; end if;
  if length(t) <> 10 then raise exception 'Escribe tu celular a 10 dígitos'; end if;
  update gestores set telefono = t where id = gid;
end $$;
revoke all on function public.gestor_mi_telefono(text, text) from public;
grant execute on function public.gestor_mi_telefono(text, text) to anon, authenticated;
