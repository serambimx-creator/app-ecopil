export interface ActividadDetalle {
  hora: string;
  titulo: string;
  detalle?: string;
  pendiente?: boolean;
  esTraslado?: boolean;
}

export interface BloqueDia {
  dia: string;
  sede: string;
  teaser: string;
  actividades: ActividadDetalle[];
}

export const ITINERARIO: BloqueDia[] = [
  {
    dia: '17 DIC',
    sede: 'Llegada y bienvenida  ·  Hotel City Express Tula',
    teaser: 'El punto de partida: conoce a tu equipo y arranca la energía del encuentro.',
    actividades: [
      {
        hora: '19:30',
        titulo: 'Bienvenida oficial y Ecopil Go',
        detalle: 'Hotel Tula · Pormenores del encuentro, asignación de Grupo A y Grupo B, explicación de la actividad de Heno Motita y Huellitas. Se recomienda llevar efectivo. Dennis y #NodoPachuca (Luis y Dani).',
      },
    ],
  },
  {
    dia: '18 DIC',
    sede: 'Parque Nacional Tula → Grutas Xoxafi  ·  Base: Hotel City Express Tula',
    teaser: 'Inauguración, cuevas, murales y una tarde de manos en la tierra.',
    actividades: [
      { hora: '06:45–07:25', titulo: 'Desayuno', detalle: 'Hotel City Express Tula' },
      { hora: '07:30', titulo: 'Abordar autobús y pasar lista', detalle: 'Salimos puntual a las 07:35' },
      { hora: '07:35–07:55', titulo: 'Traslado al Parque Nacional Tula', esTraslado: true },
      { hora: '08:00–08:40', titulo: 'Monitoreo de heno motita (app) y sendero de Huellas de Fauna', detalle: 'Heno Motita: Luis Balderas y Marcos Espinosa · Huellas de Fauna: Nadia Burgos, Wendy Balderas e Isaac Ramos' },
      { hora: '08:40–09:30', titulo: 'Inauguración y develación del mural de biodiversidad', detalle: 'Auditorio del Parque Nacional Tula · Fandango Huasteco: Moises Cuenca' },
      { hora: '09:35–11:15', titulo: 'Traslado a Grutas Xoxafi', detalle: 'Vía Actopan – Santiago de Anaya · En el camino: información de la app, grutas, mural y actividad', esTraslado: true },
      { hora: '11:30–13:30', titulo: 'Feria Ambiental con escuelas', detalle: 'Alexia Cano y Moises Cuenca' },
      { hora: '13:30–14:20', titulo: 'Inauguración del mural, donación de señalética de biodiversidad, plática y comida', detalle: 'Mural Alejandro Nahual · Xoxafi' },
      { hora: '14:20–15:30', titulo: 'Recorrido corto en las grutas', detalle: 'Lleva efectivo para propinas y compras personales' },
      { hora: '15:50–17:50', titulo: 'Reforestación con 120 magueyes', detalle: 'Wendy Balderas, Isaac Ramos y Mahely Vidal' },
      { hora: '17:50–18:25', titulo: 'Cierre y foto grupal' },
      { hora: '18:30–20:15', titulo: 'Traslado al hotel', esTraslado: true },
      { hora: '20:30–22:00', titulo: 'Plática de ordenamiento territorial', detalle: 'Hotel sede' },
    ],
  },
  {
    dia: '19 DIC',
    sede: 'Villa de Tezontepec → Invictus, El Huixmí  ·  Base: Hotel City Express Tula',
    teaser: 'Restauración, feria en el centro cultural, voluntariado y piñatas al caer la noche.',
    actividades: [
      { hora: '06:00–06:40', titulo: 'Desayuno', detalle: 'Hotel City Express Tula' },
      { hora: '06:45', titulo: 'Abordar autobús y pasar lista', detalle: 'Salimos puntual a las 06:50' },
      { hora: '06:50–08:05', titulo: 'Traslado a la reforestación, Villa de Tezontepec', detalle: 'Por el Arco Norte · En el camino: capacitación del kit de bombas de semillas', esTraslado: true },
      { hora: '08:20–09:55', titulo: 'Mantenimiento de la reforestación', detalle: 'Junto a la Escuela Primaria 5 de Febrero, La Cantera · Riego de arbolado y cajeteo · Marcos y Mahely, con Dirección de Ecología (Citlaly)' },
      { hora: '10:00–10:10', titulo: 'Traslado al Centro Cultural Sixto Valencia', esTraslado: true },
      { hora: '10:20–13:30', titulo: 'Feria Ambiental, talleres y mejora del jardín', detalle: 'Centro Cultural Sixto Valencia · Karla, Alexia y Luis' },
      { hora: '13:30–14:00', titulo: 'Limpieza del sitio', detalle: 'Mahely y Wendy' },
      { hora: '14:00–14:40', titulo: 'Comida', detalle: 'Lugar por confirmar' },
      { hora: '14:45–15:40', titulo: 'Traslado a Fundación Invictus, El Huixmí', detalle: 'Vía Pachuca', esTraslado: true },
      { hora: '16:00–19:00', titulo: 'Voluntariado en Fundación Invictus', detalle: 'Hospital de fauna silvestre, con COESBIOH · Isaac y Wendy' },
      { hora: '19:00–20:00', titulo: 'Cena y piñatas navideñas', detalle: 'Karla, Luis, Alexia y Naye' },
      { hora: '20:30–22:00', titulo: 'Traslado al hotel', esTraslado: true },
    ],
  },
  {
    dia: '20 DIC',
    sede: 'Acaxochitlán → Ajolotequio, Los Romeros (Tulancingo)  ·  Noche de campamento en Ajolotequio',
    teaser: 'Foto oficial, manantiales, cierre con sorteo y una noche de temazcal.',
    actividades: [
      { hora: '07:00–07:40', titulo: 'Desayuno', detalle: 'Hotel City Express Tula' },
      { hora: '07:40–07:55', titulo: 'Foto oficial y check-out', detalle: 'Hotel City Express Tula' },
      { hora: '08:00–10:45', titulo: 'Traslado a Cascadas Dos Mundos, Acaxochitlán', detalle: 'Vía Pachuca – Tulancingo · En el camino: información de Cascadas Dos Mundos (Huetziatl) y muestreo de agua · Alexia', esTraslado: true },
      { hora: '10:45', titulo: 'Llegada y pago de entrada', detalle: 'Entrada $30 por persona' },
      { hora: '11:00–12:20', titulo: 'Caminata al manantial', detalle: 'Registro en iNaturalist · Mahely' },
      { hora: '12:20–12:50', titulo: 'Monitoreo y taller de calidad del agua', detalle: 'Manantial' },
      { hora: '12:50–13:00', titulo: 'Regreso', esTraslado: true },
      { hora: '13:00–15:00', titulo: 'Comida, clausura y sorteo', detalle: 'Con la comunidad de Cascadas Dos Mundos' },
      { hora: '15:10–15:50', titulo: 'Traslado a Ajolotequio, Los Romeros', detalle: 'Información de Ajolotequio: Wendy', esTraslado: true },
      { hora: '15:50', titulo: 'Llegada e instalación del campamento' },
      {
        hora: '16:00–18:30',
        titulo: 'Tequio en Ajolotequio',
        detalle: 'Creación de biopiscina (Isaac), reforestación con maguey (Mahely), desazolve de jagüey (Alexia) y organización de herramientas (Marcos y Chepe)',
      },
      { hora: '18:30–21:00', titulo: 'Cena, temazcal y campamento', detalle: 'Temazcal opcional con registro previo (20 lugares) · Lleva tus insumos para acampar' },
    ],
  },
  {
    dia: '21 DIC',
    sede: 'Ajolotequio, Los Romeros (Tulancingo)  ·  Cierre de integración',
    teaser: 'Pajareada al amanecer y despedida antes de volver a casa.',
    actividades: [
      { hora: '07:00', titulo: 'Pajareada (actividad extra, opcional)', detalle: 'Para quien se quedó al campamento' },
      { hora: '09:30–10:30', titulo: 'Desayuno' },
      { hora: '10:30–12:00', titulo: 'Cierre de integración' },
      { hora: '12:00', titulo: 'Fin del Encuentro', detalle: 'Los guiamos al transporte público a la terminal de Tulancingo; cada quien revisa su viaje de regreso' },
    ],
  },
];

export const ACTIVIDADES_EXTRA = [
  {
    titulo: 'Temazcal y campamento en Ajolotequio',
    descripcion:
      'La noche del 20 en Ajolotequio, Los Romeros, para quien quiera quedarse. Actividad opcional con registro previo: el temazcal tiene 20 lugares.',
  },
  {
    titulo: 'Pajareada',
    descripcion:
      'El 21 a las 7:00 en Ajolotequio, para quien se quedó al campamento. Actividad opcional: trae binoculares si tienes.',
  },
];
