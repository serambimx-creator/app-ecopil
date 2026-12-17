-- Itinerario interno de traslados (17 dic 2026). Ajusta horas del cronograma 18-21 dic.
-- Respaldo previo: tabla actividades_respaldo_20261217. Ya se aplicó en Ecopil 2026.
begin;
create temp table _u (id uuid, ini time, fin time, tit text, notas text, des text, org text, dst text) on commit drop;
insert into _u values
-- Vie 18
('1ed5717d-dae6-4bef-993e-8afe381e2732','06:45','07:25','Desayuno',null,null,null,null),
('f8f170eb-5946-45b4-8b04-e0bc7e51ef50','06:45','07:25','Desayuno (grupo B)',null,null,null,null),
('3ffa4715-e09c-478e-b0aa-4ba5ce8e3bb3','07:35','07:55','Traslado al Parque Nacional Tula','Salida máxima 07:40 · ~20 min · el parque abre a las 08:00',null,'https://maps.app.goo.gl/31PB7MZVSVfqXsb99','https://maps.app.goo.gl/3ypdFBnprU1eWWi8A'),
('d70c50b3-c5e2-43fe-ad4a-e8952838e0b3','08:00','08:40','Monitoreo de heno motita (app) y sendero de Huellas de Fauna',null,null,null,null),
('07281695-7b58-46a5-aa69-081a45b9805a','08:00','08:40',null,null,null,null,null),
('7a6c463b-c50d-4f1c-935e-856c71206434','08:00','08:40',null,null,null,null,null),
('5ec245c3-ea04-4a12-a8bc-93c4fa7f4788','08:00','08:40',null,null,null,null,null),
('d8f95949-07c9-4f0f-8354-7ea614d4f3a8','08:00','08:40',null,null,null,null,null),
('d56bac31-2440-4612-924c-55b412038e76','08:40','09:30','Inauguración y develación del mural de biodiversidad','Avisar al Dr. Oscar: 40 min; inauguración ágil para salir 09:35','Auditorio, Parque Nacional Tula',null,null),
('56d17f7f-613d-4240-83ee-63451eec213e','09:35','11:15','Traslado a Grutas Xoxafi (vía Actopan – Santiago de Anaya)','Salida máxima 09:50 · ~1 h 40. Si la inauguración pasa de 09:45 se llega tarde a la feria',null,'https://maps.app.goo.gl/3ypdFBnprU1eWWi8A','https://maps.app.goo.gl/Gh4ZmQAHz8WSr8bGA'),
('76714fc8-1f8e-4444-bc86-065adbf4e8c0','09:35','11:15',null,null,null,null,null),
('cf3ad866-23d4-4625-8d19-b88a60df9a19','11:30','13:30','Feria Ambiental con escuelas',null,null,null,null),
('302750c5-84ea-4d0d-b326-d38e12d2468c','11:30','13:30','Feria Ambiental con escuelas',null,null,null,null),
('b0c6364c-c954-435e-b775-f13485075c91','13:30','14:20','Inauguración del mural, donación de señalética de biodiversidad, plática y comida',null,null,null,null),
('beee5148-6ca2-4eea-896f-ad63b005c011','13:30','14:20','Inauguración del mural (Alejandro Nahual), señalética, plática y comida',null,null,null,null),
('917b1dfb-8e72-44df-9c8e-67c30c563177','14:20','15:30','Recorrido corto en las grutas',null,null,null,null),
('70d67367-8426-412a-aa66-f1a712689112','15:50','17:50','Reforestación con 120 magueyes',null,null,null,null),
('a050c6a0-18b8-402c-b528-f0c89bf3e257','18:30','20:15','Traslado al hotel','Salida máxima 18:45 · ~1 h 45. Si se pasa, avisar al ponente de ordenamiento territorial desde la carretera',null,'https://maps.app.goo.gl/Gh4ZmQAHz8WSr8bGA','https://maps.app.goo.gl/31PB7MZVSVfqXsb99'),
('da430ac4-62b2-4b08-91c2-63f3c53ad3df','20:30','22:00','Plática de ordenamiento territorial',null,'Hotel sede',null,null),
-- Sáb 19
('5b225e9b-1df0-4aae-ae22-cd2b60a770a2','06:00','06:40','Desayuno',null,null,null,null),
('0c548902-aea3-4056-aac5-cb24c2aebab9','06:00','06:40','Desayuno (grupo A)',null,null,null,null),
('39175fba-093d-41c4-9d25-1573c26cac0b','06:50','08:05','Traslado a la reforestación, Villa de Tezontepec (Arco Norte) · capacitación del kit de bombas de semillas en el camino','Salida máxima 07:05 · ~1 h 15',null,'https://maps.app.goo.gl/31PB7MZVSVfqXsb99','https://www.google.com/maps?q=19.9385806,-98.7935147'),
('b0866b99-f76e-481c-ae91-1ad2b3a07a9d','08:20','09:55',null,null,null,null,null),
('5a0d8703-4414-49f8-afc9-fe51d4fa0112','08:20','09:55',null,null,null,null,null),
('06c99020-f90e-46eb-934f-ffab1412fe35','08:20','09:55',null,null,null,null,null),
('5a715e7b-5ffe-4f12-9ceb-e54e42d50115','10:00','10:10','Traslado al Centro Cultural Sixto Valencia','Salida máxima 10:05 · ~10–15 min · montaje de stands 10 min',null,'https://www.google.com/maps?q=19.9385806,-98.7935147','https://maps.app.goo.gl/5VUx8cntdUeY2waz5'),
('b388faae-5795-4304-990f-8ed2e66bfa52','10:20','13:30','Feria Ambiental, talleres y mejora del jardín · Centro Cultural Sixto Valencia',null,null,null,null),
('17c0ee28-cfa2-4de5-8629-81cb1c99d536','10:20','13:30',null,null,null,null,null),
('0e059d46-4e4f-456a-ada0-c73396684d78','10:20','13:30',null,null,null,null,null),
('9e5acf95-818f-424e-813a-04fb1c16f267','10:20','13:30',null,null,null,null,null),
('8e64bb88-a470-4c8f-9c23-b26c58b9b860','10:20','13:30',null,null,null,null,null),
('1618a9f7-a3fb-43bc-bf1a-39662561836f','10:20','13:30',null,null,null,null,null),
('eeec06ee-8007-44d0-85b7-0fd1c9a804d7','13:30','14:00','Limpieza del sitio',null,null,null,null),
('064853c4-6083-4d04-bec2-ddcd54744a13','14:00','14:40','Comida','Por confirmar si es en Villa de Tezontepec o en el camino',null,null,null),
('f098a97b-be21-4fa4-8fb7-8e3ccd1c1c21','16:00','19:00',null,null,null,null,null),
('bcb3a4e5-3308-4177-b2cc-447be9ef05fc','19:00','20:00','Cena y piñatas navideñas en Invictus',null,null,null,null),
('b8fc38f7-c836-4443-8f0a-d06d3c0485a5','20:30','22:00','Traslado al hotel','~1 h 15 – 1 h 30, de noche: salir puntual. Confirmar ruta con el chofer. (Antes: tamales, ¿dónde los entregan?)',null,'https://maps.app.goo.gl/EBGLKW8tD9jWAMdQ8','https://maps.app.goo.gl/31PB7MZVSVfqXsb99'),
-- Dom 20
('fe08c359-4367-472f-a4a6-31f018ddcf2e','07:00','07:40','Desayuno',null,null,null,null),
('61132eda-5ccd-436a-abd3-53f6481b8513','07:00','07:40','Desayuno (grupo B)',null,null,null,null),
('e1941c30-e20a-4439-8fe0-0fe6c41d86c6','07:30','07:40',null,null,null,null,null),
('5a841bda-eb3a-4f18-9ff0-813bdb699775','07:40','07:55','Foto oficial del encuentro y check-out',null,'Hotel City Express Tula',null,null),
('a0f6650c-e940-4588-935f-311d1b191665','08:00','10:45','Traslado a Cascadas Dos Mundos, Acaxochitlán (vía Pachuca – Tulancingo)','Salida máxima 08:15 · ~2 h 30 – 2 h 45. Si a las 08:15 no salimos, avisar a Cascadas Dos Mundos',null,'https://maps.app.goo.gl/31PB7MZVSVfqXsb99','https://maps.app.goo.gl/pTfSteQY9N76hBwy6'),
('5339262a-042f-46d4-b0d1-6679e14856dc','08:30','10:45',null,null,null,null,null),
('fad5cb61-6a1c-423b-a68d-91e4f6e8fec5','11:00','12:20','Caminata hacia el manantial con registro en iNaturalist','Caminata movida a las 11:00: avisar a Cascadas Dos Mundos y al equipo del taller',null,null,null),
('a0d06db3-bbc8-41e9-ac9d-8a40bdeb88ac','12:20','12:50','Monitoreo y taller de calidad del agua',null,null,null,null),
('13bccd22-e7c5-4d7b-babf-704a0a3083fd','12:50','13:00',null,null,null,null,null),
('3f96e9fb-0f28-4b0d-b40b-936d539af0bc','13:00','15:00',null,null,null,null,null),
('edf6a08f-4bf8-4693-87d4-d609c0dc5689','15:10','15:50','Traslado a Ajolotequio, Los Romeros (Tulancingo)','Salida máxima 15:20 · ~40 min',null,'https://maps.app.goo.gl/pTfSteQY9N76hBwy6','https://www.google.com/maps?q=20.0375913,-98.4268111'),
('1c23c905-adda-4aff-b910-46a31e184de0','15:10','15:50',null,null,null,null,null),
('27206f56-4044-42d0-a107-e94faa75d923','16:00','18:30',null,null,null,null,null),
('15cd198a-6f18-4865-bace-463a89b44e49','16:00','18:30',null,null,null,null,null),
('90c9c30d-0b6f-44b6-b1ac-044d89894712','16:00','18:30',null,null,null,null,null),
('7a82b8bb-4d36-4bfd-98af-a6c0c18dcbd6','16:00','18:30',null,null,null,null,null),
('eb8579b3-8189-4275-b142-8d36b2d0901d','16:00','18:30',null,null,null,null,null),
('789d5ad2-0b00-4a4c-b2ec-45ead8a911d6','18:30','21:00','Cena, temazcal y campamento · temazcal opcional con registro previo (20 lugares)',null,null,null,null);

update actividades a set
  inicio = u.ini, fin = u.fin,
  titulo = coalesce(u.tit, a.titulo),
  notas = case when u.notas is null then a.notas else concat_ws(' · ', nullif(a.notas,''), u.notas) end,
  descripcion = coalesce(u.des, a.descripcion),
  origen_url = coalesce(u.org, a.origen_url),
  destino_url = coalesce(u.dst, a.destino_url),
  updated_at = now()
from _u u where a.id = u.id;

-- Los desayunos ya no son por grupos
update actividades set grupo = null where id in ('1ed5717d-dae6-4bef-993e-8afe381e2732','5b225e9b-1df0-4aae-ae22-cd2b60a770a2','fe08c359-4367-472f-a4a6-31f018ddcf2e');
-- Ya no cabe: traslado al museo (Invictus de 16:00 a 19:00)
update actividades set estado = 'cancelado', notas = concat_ws(' · ', nullif(notas,''), 'Quitado por itinerario de traslados 17 dic') where id = 'e829be59-01ca-44e6-81bf-d4882412ff58';
-- 21 dic: el itinerario nuevo vuelve a incluir desayuno 09:30–10:30 en Axolotequio
update actividades set estado = 'pendiente', notas = 'Reactivado por itinerario de traslados 17 dic' where id = '0f580207-dc36-42f7-a71a-83483c9c7e40';

insert into actividades (dia, inicio, fin, titulo, tipo, publica, sede, notas, origen_url, destino_url, orden) values
('2026-12-18','07:30',null,'Abordar autobús y pasar lista','logistica',true,'hotel',null,null,null,8),
('2026-12-18','09:30',null,'Abordar autobús y pasar lista','logistica',true,'tula',null,null,null,15),
('2026-12-18','11:15','11:30','Llegada y acomodo de la feria','logistica',true,'xoxafi',null,null,null,19),
('2026-12-18','17:50','18:25','Cierre y foto grupal','actividad',true,'xoxafi',null,null,null,30),
('2026-12-19','06:45',null,'Abordar autobús y pasar lista','logistica',true,'hotel',null,null,null,37),
('2026-12-19','08:05','08:20','Llegada y reparto de herramienta','logistica',true,'tezontepec',null,null,null,38),
('2026-12-19','10:10','10:20','Llegada y montaje de stands','logistica',true,'tezontepec',null,null,null,43),
('2026-12-19','14:45','15:40','Traslado a Fundación Invictus, El Huixmí (vía Pachuca)','traslado',true,'invictus','Salida máxima 15:05 · ~55 min · llegada 15:40',null,'https://maps.app.goo.gl/EBGLKW8tD9jWAMdQ8',55),
('2026-12-20','10:45','11:00','Llegada y pago de entrada','logistica',true,'acaxochitlan',null,null,null,67),
('2026-12-20','15:50','16:00','Llegada e instalación del campamento','logistica',true,'ajolotequio',null,null,null,73);
commit;
