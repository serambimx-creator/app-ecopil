// Resumen del 7º Encuentro para agentes (/resumen). Texto fijo: edítalo aquí.
// Las cifras salen de lo registrado en la app al 24 dic 2026 (agentes aprobados y nodos).

export const PROXIMA_SEDE = {
    nodo: 'Zontecomatlán',
    edicion: '8º Encuentro Nacional',
    texto: 'El nodo Zontecomatlán se ganó la organización del próximo Encuentro. ¡Felicidades! Nos vemos allá.',
    fecha: 'Fecha por anunciar',
};

export const CIFRAS: { n: string; t: string }[] = [
    { n: '41', t: 'agentes' },
    { n: '12', t: 'nodos' },
    { n: '5', t: 'días' },
    { n: '6', t: 'sedes' },
];

export const NODOS_PRESENTES = [
    'Apaxco-Tequixquiac', 'CDMX Sur', 'Coacalco-Tultitlán', 'Ecatepec-Tecámac', 'Huixquilucan', 'Morelos',
    'Naucalpan', 'Pachuca-Tulancingo', 'Puebla', 'Zontecomatlán', 'Huichapan', 'Nodo central',
];

export type DiaResumen = { dia: string; titulo: string; texto: string };

export const DIAS_RESUMEN: DiaResumen[] = [
    { dia: '2026-12-17', titulo: 'Llegada a Tula', texto: 'Nos dimos la bienvenida en el hotel, conocimos a los demás nodos, formamos los grupos y estrenamos la app del Encuentro.' },
    { dia: '2026-12-18', titulo: 'Tula y Grutas de Xoxafi', texto: 'Monitoreamos heno motita en el Parque Nacional Tula e inauguramos el Encuentro. En Xoxafi tuvimos la feria ambiental con escuelas, inauguramos un mural y reforestamos con magueyes. Cerramos con la plática de ordenamiento territorial.' },
    { dia: '2026-12-19', titulo: 'Villa de Tezontepec y El Huixmi', texto: 'Aprendimos a usar el kit de bombas de semillas, dimos mantenimiento a una reforestación y participamos en la feria ambiental de Villa de Tezontepec. Por la tarde hicimos voluntariado en el hospital de fauna silvestre de la Fundación Invictus, con COESBIOH.' },
    { dia: '2026-12-20', titulo: 'Acaxochitlán y Ajolotequio', texto: 'Foto oficial, caminata al manantial de Cascadas Dos Mundos y análisis de la calidad del agua. Clausura y sorteo, y en Ajolotequio construimos una biopiscina, reforestamos y aprendimos de los ajolotes. Quien se quedó, vivió el temazcal y el campamento.' },
    { dia: '2026-12-21', titulo: 'Cierre en Ajolotequio', texto: 'Pajareada temprano, desayuno y cierre de integración para llevarnos los acuerdos a cada nodo.' },
];

// Fotos del resumen: pon los archivos en public/resumen/ y agrégalos aquí (se muestran en orden).
export const FOTOS_RESUMEN: { src: string; pie: string; dia?: string }[] = [];
