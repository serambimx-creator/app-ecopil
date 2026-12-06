-- Checkpoint del juego: al perder, el agente sigue en la MISMA partida desde el inicio del nivel.
-- juego_terminar se puede llamar varias veces por partida (una por cada vez que pierde); se queda con
-- el mejor resultado de la cadena. Los topes de verosimilitud usan el tiempo desde el inicio de la partida.
create or replace function public.juego_terminar(p_token text, p_partida uuid, p_pesos integer, p_metros integer, p_aciertos integer, p_con_preguntas boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare rid uuid; ini timestamptz; seg numeric; mala boolean; antes integer; nuevos integer;
begin
  select id into rid from encuentro_registros where token = p_token and estado <> 'rechazado';
  if rid is null then return null; end if;
  select inicio, case when fin is null then null else coalesce(pesos,0) + 10 * coalesce(aciertos,0) + floor(coalesce(metros,0) / 100)::int end
    into ini, antes from juego_partidas where id = p_partida and registro_id = rid;
  if ini is null then return jsonb_build_object('error', 'Partida no válida'); end if;
  seg := extract(epoch from now() - ini);
  mala := p_pesos < 0 or p_metros < 0 or p_aciertos < 0 or p_aciertos > 20
       or p_aciertos > floor(seg / 15) + 1
       or p_pesos > seg * 6 + p_aciertos * 5 + 10
       or p_metros > seg * 65 + 10
       or seg > 3 * 3600;
  nuevos := p_pesos + 10 * p_aciertos + floor(p_metros / 100)::int;
  if antes is null or nuevos >= antes then
    update juego_partidas set fin = now(), pesos = p_pesos, metros = p_metros, aciertos = p_aciertos,
      con_preguntas = p_con_preguntas, sospechosa = mala where id = p_partida;
  else
    update juego_partidas set fin = now() where id = p_partida;
  end if;
  return jsonb_build_object('mejor', coalesce((select max(puntos) from juego_partidas where registro_id = rid and not sospechosa), 0),
    'valida', not mala);
end $function$;
