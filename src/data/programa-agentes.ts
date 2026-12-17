// Programa para agentes: lo que vivirán cada día, contado de forma general,
// con solo las horas que necesitan para organizarse. El cronograma detallado vive en /gestion.
// Cambios de último momento: publíquenlos como aviso desde /gestion.

export type Bloque = { momento: 'Mañana' | 'Tarde' | 'Noche'; texto: string };
export type HoraClave = { hora: string; que: string; aprox?: boolean };
export type DiaPrograma = { dia: string; titulo: string; sedes: string[]; bloques: Bloque[]; horas: HoraClave[]; tip?: string };

export const PROGRAMA: DiaPrograma[] = [
    {
        dia: '2026-12-17', titulo: 'Llegada a Tula', sedes: ['hotel'],
        bloques: [
            { momento: 'Noche', texto: 'Te damos la bienvenida en el hotel: conoces a los demás nodos, te contamos cómo serán estos días, formamos los grupos A y B y te presentamos la app del Encuentro.' },
        ],
        horas: [{ hora: '19:30', que: 'Bienvenida en el hotel' }],
    },
    {
        dia: '2026-12-18', titulo: 'Tula y Grutas de Xoxafi', sedes: ['tula', 'xoxafi'],
        bloques: [
            { momento: 'Mañana', texto: 'Arrancamos en el Parque Nacional Tula con el monitoreo de heno motita y la inauguración del Encuentro. Luego viajamos a las Grutas de Xoxafi para la feria ambiental con escuelas.' },
            { momento: 'Tarde', texto: 'Inauguramos un mural, comemos juntos, hacemos un recorrido corto por las grutas y reforestamos con 120 magueyes.' },
            { momento: 'Noche', texto: 'De vuelta en el hotel tenemos una plática de ordenamiento territorial.' },
        ],
        horas: [
            { hora: '06:45', que: 'Desayuno' }, { hora: '07:30', que: 'Abordar el autobús' },
            { hora: '07:35', que: 'Salida del hotel' }, { hora: '20:15', que: 'Regreso al hotel', aprox: true },
        ],
        tip: 'Lleva efectivo para propinas y compras en las grutas.',
    },
    {
        dia: '2026-12-19', titulo: 'Villa de Tezontepec y El Huixmi', sedes: ['tezontepec', 'invictus'],
        bloques: [
            { momento: 'Mañana', texto: 'En el camino aprendemos a usar el kit de bombas de semillas, damos mantenimiento a una reforestación y tenemos una feria ambiental en el Centro Cultural Sixto Valencia de Villa de Tezontepec.' },
            { momento: 'Tarde', texto: 'Visitamos la Fundación Invictus en El Huixmi, donde hacemos voluntariado en su hospital de fauna silvestre, en colaboración con COESBIOH.' },
            { momento: 'Noche', texto: 'Cena y piñatas en Invictus; después regresamos al hotel.' },
        ],
        horas: [
            { hora: '06:00', que: 'Desayuno' }, { hora: '06:45', que: 'Abordar el autobús' },
            { hora: '06:50', que: 'Salida del hotel' }, { hora: '22:00', que: 'Regreso al hotel', aprox: true },
        ],
    },
    {
        dia: '2026-12-20', titulo: 'Acaxochitlán y Ajolotequio', sedes: ['acaxochitlan', 'ajolotequio'],
        bloques: [
            { momento: 'Mañana', texto: 'Nos tomamos la foto oficial y viajamos a Acaxochitlán: caminamos al manantial de Cascadas Dos Mundos (Huetziatl) y analizamos la calidad de su agua.' },
            { momento: 'Tarde', texto: 'Comida, clausura y sorteo. Después vamos a Ajolotequio, en Los Romeros (Tulancingo), a construir una biopiscina, reforestar y aprender de los ajolotes.' },
            { momento: 'Noche', texto: 'Actividad extra (opcional): temazcal a partir de las 18:30 y campamento en Ajolotequio. Solo hay 20 lugares para el temazcal: apártalo abajo.' },
        ],
        horas: [
            { hora: '07:00', que: 'Desayuno' }, { hora: '07:40', que: 'Foto oficial y check-out' },
            { hora: '08:00', que: 'Salida del hotel' }, { hora: '11:00', que: 'Caminata al manantial' },
        ],
        tip: 'Lleva $30 por persona para la entrada al manantial de Acaxochitlán. Hace frío, pero se puede nadar: habrá 10 minutos para quien se anime. Si te quedas al campamento en Ajolotequio, lleva lo necesario para acampar.',
    },
    {
        dia: '2026-12-21', titulo: 'Cierre en Ajolotequio', sedes: ['ajolotequio'],
        bloques: [
            { momento: 'Mañana', texto: 'Actividad extra (opcional): pajareada a las 7:00 en Ajolotequio para quien se quedó al campamento. Trae binoculares si tienes.' },
            { momento: 'Mañana', texto: 'Desayuno a las 9:30 y cierre de integración a las 10:30 para despedirnos y llevarnos los acuerdos a cada nodo.' },
            { momento: 'Mañana', texto: 'Terminamos a las 12:00. Te guiaremos al transporte público para llegar a la terminal de Tulancingo. Revisa con tiempo tu viaje de regreso.' },
        ],
        horas: [{ hora: '07:00', que: 'Pajareada (opcional)' }, { hora: '09:30', que: 'Desayuno' }, { hora: '10:30', que: 'Cierre de integración' }, { hora: '12:00', que: 'Fin del Encuentro' }],
    },
];
