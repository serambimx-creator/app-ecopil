// Guía de sedes para agentes. Lo marcado como pendiente en `servicios` no se muestra
// hasta que el staff lo confirme (no publicar datos inventados).

export type Trivia = { p: string; o: [string, string, string]; dato: string }; // la primera opción es la correcta
export type Servicios = { banos?: string; senal?: string; comida?: string; acceso?: string };
export type Foto = { src: string; nombre: string; credito: string }; // fotos con licencia CC (iNaturalist)
export type Lectura = { titulo: string; texto?: string[]; lista?: string[]; fotos?: Foto[]; anim?: 'agua' | 'roca' | 'cueva' };
export type SedeGuia = {
    slug: string; nombre: string; dias: number[]; foto?: string; logo?: string; portada?: string;
    coords: [number, number]; altitud: string; temp: string; clima: string;
    resumen: string; haremos: string[];
    historia?: string; geologia?: string; biologia?: string;
    lectura?: Lectura[]; fuentes?: string; tiempo?: { año: string; texto: string }[]; lider?: string[]; // "Lectura para el camino": texto largo para leer en los traslados
    llevar: string[]; ojo?: string; servicios: Servicios; trivia: Trivia[];
};

export const GUIA: SedeGuia[] = [
    {
        slug: 'tula', nombre: 'Parque Nacional Tula', dias: [18], foto: '/guia/optimized/tula.webp',
        coords: [20.0664861, -99.3358673], altitud: '2,020 msnm', temp: '5–18 °C', clima: 'Semiseco templado',
        resumen: 'La antigua Tollan-Xicocotitlan, capital tolteca, hoy Parque Nacional. Aquí están los Atlantes, guerreros de basalto que miran el valle desde hace casi mil años.',
        haremos: ['Inauguración del 7º Encuentro y actividades'],
        historia: 'Capital tolteca; su apogeo fue entre los siglos X y XII d.C. Los estudios estiman entre 16,000 y 55,000 habitantes. Los Atlantes miden más de 4 m. Parque Nacional desde 1981.',
        geologia: 'Valle del Mezquital sobre calizas y lutitas del Cretácico con intrusiones volcánicas; el río Tula corre sobre depósitos aluviales recientes.',
        biologia: 'Matorral xerófilo y mezquital: mezquite, maguey pulquero, nopales, yuca. Fauna: conejos, ardillas, correcaminos, coyotes y tlacuaches.',
        lectura: [
            { titulo: 'Una ciudad de tules', texto: [
                'Tollan significa "lugar de tules" y, en sentido figurado, "ciudad con tanta gente como tules". Xicocotitlan se refiere al cerro Xicoco, que está cerca.',
                'Fue la capital de los toltecas. El INAH la relaciona con Ce Ácatl Topiltzin Quetzalcóatl, un gobernante que está entre la historia y el mito.',
            ] },
            { titulo: 'Qué vas a ver', lista: [
                'Pirámide B, con los Atlantes en la cima: cuatro guerreros de basalto de más de 4 m, con pectoral de mariposa, átlatl (lanzadardos) y dardos.',
                'Coatepantli o "muro de serpientes": relieves de serpientes que devoran esqueletos.',
                'Palacio Quemado: tres salas con columnas de piedra. Se llama así por las huellas de incendio, y ahí se halló un Chac Mool.',
                'Juego de Pelota 1, el mejor conservado de la ciudad.',
            ] },
            { titulo: 'Un debate abierto', texto: [
                'Por décadas se pensó que Tula cayó de golpe, saqueada e incendiada por grupos mexicas (propuesta del arqueólogo Jorge Acosta).',
                'Estudios posteriores, como los de Juan Yadeun, apuntan a que no hubo un despoblamiento catastrófico, sino un declive por crisis internas y presiones externas, con buena parte de la población quedándose en la región.',
                'Es un buen ejemplo de cómo la ciencia corrige sus propias ideas cuando aparecen nuevos datos.',
            ] },
            { titulo: 'El territorio hoy', anim: 'agua', texto: [
                'El río Tula recibe buena parte de las aguas residuales del Valle de México, que se usan para regar el Valle del Mezquital. Eso permitió cultivar en una zona seca, pero también trae riesgos de contaminación del suelo y la salud.',
                'Alrededor hay matorral xerófilo y mezquital: mezquite, maguey, nopal y yuca, con fauna como el correcaminos, el conejo y el coyote.',
            ], fotos: [
                { src: '/guia/territorio/mezquite.webp', nombre: 'Mezquite', credito: 'José Belem Hernández Díaz · CC BY · iNaturalist' },
                { src: '/guia/territorio/correcaminos.webp', nombre: 'Correcaminos', credito: 'MarvalPhotography19 · CC BY · iNaturalist' },
            ] },
        ],
        tiempo: [
            { año: 'Siglo VII', texto: 'Se construye Tula Chico' },
            { año: 'Fin del siglo IX', texto: 'Tula Chico se abandona e incendia' },
            { año: 'Siglos X–XII', texto: 'Apogeo: ciudad de 5 a 16 km²' },
            { año: 'Siglo XII', texto: 'Comienza la decadencia' },
            { año: '1350–1450', texto: 'Ocupación mexica' },
            { año: '1981', texto: 'Parque Nacional Tula (99.5 ha)' },
        ],
        lider: [
            '¿Qué río atraviesa tu región y qué recibe a su paso? El del Mezquital muestra que un río puede ser solución y problema a la vez.',
            '¿Hay vestigios antiguos en tu territorio? Muchos sitios están ligados a manantiales, cerros o ríos que siguen siendo importantes.',
            '¿Qué idea sobre tu región das por hecho y podría revisarse con nuevos datos, como pasó con la caída de Tula?',
        ],
        fuentes: 'INAH (Zona arqueológica de Tula); SEMARNAT (decreto del Parque Nacional, 27 may 1981); síntesis de estudios arqueológicos (Acosta, Yadeun). Las cifras de población y extensión son estimaciones.',
        llevar: ['Ropa en capas (mañana fría, tarde cálida)', 'Protector solar y gorra: casi no hay sombra', 'Zapatos cerrados cómodos', 'Agua: mínimo 1.5 L', 'Celular cargado con la app lista'],
        servicios: {},
        trivia: [
            { p: '¿Cuánto miden los Atlantes de Tula?', o: ['4.6 metros', '1.8 metros', '12 metros'], dato: 'Cada Atlante está hecho de varios bloques de basalto ensamblados; en su espalda llevan un disco solar.' },
            { p: '¿Qué pueblo construyó Tollan-Xicocotitlan?', o: ['Los toltecas', 'Los mayas', 'Los olmecas'], dato: 'Para los mexicas, "tolteca" llegó a significar artista o gran artesano.' },
            { p: '¿De qué roca están hechos los Atlantes?', o: ['Basalto', 'Mármol', 'Granito rosa'], dato: 'El basalto es una roca volcánica dura y oscura, común en el centro de México.' },
            { p: '¿Qué planta se usa para hacer pulque y abunda en el valle?', o: ['Maguey', 'Nopal', 'Sábila'], dato: 'Del maguey también se aprovechan las pencas para la barbacoa y las fibras para hacer ayate.' },
            { p: '¿Qué significa "Tollan"?', o: ['Lugar de tules', 'Cerro de serpientes', 'Ciudad del sol'], dato: 'En sentido figurado, una ciudad con tanta gente como tules.' },
            { p: '¿Qué es el Coatepantli?', o: ['Un muro de serpientes', 'Un juego de pelota', 'Un mercado'], dato: 'Sus relieves muestran serpientes que devoran esqueletos.' },
        ],
    },
    {
        slug: 'xoxafi', nombre: 'Grutas de Xoxafi', dias: [18], foto: '/guia/optimized/xoxafi.webp',
        coords: [20.388324, -99.027607], altitud: '1,900 msnm', temp: '4–17 °C', clima: 'Semiseco',
        resumen: 'Ecoparque del Valle del Mezquital, en territorio hñähñu, con grutas naturales que se pueden recorrer por dentro.',
        haremos: ['Recorrido por las grutas', 'Comida e inauguración de un mural', 'Feria ambiental', 'Reforestación con maguey'],
        historia: 'Punto de educación ambiental en la región otomí-hñähñu; además de las grutas ofrece espeleología y tirolesas.',
        geologia: 'Formaciones kársticas: el agua de lluvia, ligeramente ácida, disolvió la roca caliza del Cretácico durante miles de años y formó cavernas, estalactitas y estalagmitas.',
        biologia: 'Afuera, matorral con cardones y biznagas. Dentro de las grutas viven murciélagos y fauna adaptada a la oscuridad: no los toques ni los alumbres directo.',
        lectura: [
            { titulo: 'Un proyecto de la comunidad', texto: [
                'Las grutas están en Santiago de Anaya, en el Valle del Mezquital, territorio hñähñu (otomí). Según el propio parque, Xoxafi significa "trueno que cae" en hñähñu.',
                'Es un proyecto ecoturístico comunitario: genera ingresos locales y ayuda a que menos gente tenga que migrar para trabajar.',
            ] },
            { titulo: 'Cómo se forma una gruta', anim: 'cueva', texto: [
                'El agua de lluvia toma dióxido de carbono del aire y del suelo y se vuelve ligeramente ácida. Al filtrarse, disuelve poco a poco la roca caliza y abre huecos que con el tiempo se vuelven túneles.',
                'Cada gota que cae del techo deja un poco de carbonato de calcio: así crecen, milímetro a milímetro, las estalactitas (arriba) y las estalagmitas (abajo). Cuando se unen forman columnas.',
                'Ojo: no toques las formaciones. La grasa de la piel puede detener su crecimiento.',
            ] },
            { titulo: 'Bajo tierra', lista: [
                'El primer túnel baja unos 80 m en un recorrido de 600 m. La modalidad extrema llega a 100 m de profundidad, con 1 km de recorrido y unas dos horas.',
                'El segundo túnel incluye un rappel de hasta 45 m.',
                'El parque menciona escaleras de la época revolucionaria y pinturas rupestres en la bóveda, cuya antigüedad no está determinada.',
                'Las paredes tienen una textura llamada "piel de leopardo", formada por óxidos de hierro y sales. Los promotores dicen que solo se ve aquí y en Australia; no encontramos un estudio que lo confirme.',
            ] },
            { titulo: 'Los murciélagos', texto: [
                'Según el parque, las grutas son refugio de tres especies de murciélagos en riesgo.',
                'En México hay unas 138 especies de murciélagos y solo 3 se alimentan de sangre; ninguna vive en Xoxafi. Los insectívoros controlan plagas y los nectarívoros polinizan agaves, de los que salen el pulque y el mezcal.',
                'Dentro de la gruta: no les alumbres directo ni hagas ruido junto a ellos.',
            ], fotos: [
                { src: '/guia/territorio/murcielago.webp', nombre: 'Murciélago magueyero (foto de referencia, no tomada en Xoxafi)', credito: 'Daniel Pineda Vera · CC BY · iNaturalist' },
            ] },
        ],
        lider: [
            '¿Hay en tu región un proyecto de turismo o conservación que sea de la propia comunidad? ¿Qué lo hace funcionar?',
            '¿Qué especies de tu territorio tienen mala fama y en realidad prestan un servicio, como los murciélagos?',
            '¿Cómo medirías si las visitas están dañando un sitio frágil como una gruta?',
        ],
        fuentes: 'Información del parque publicada en Matador Network; datos generales de formación kárstica. Lo que el parque afirma y no pudimos verificar se marca en el texto.',
        llevar: ['Lámpara de mano o de cabeza', 'Chamarra: dentro de la gruta hace frío', 'Ropa que se pueda ensuciar', 'Calzado con buen agarre', 'Efectivo para propinas y compras'],
        ojo: 'Dentro de las grutas la temperatura es baja y constante, aunque afuera haga calor.',
        servicios: {},
        trivia: [
            { p: 'Las estalactitas…', o: ['Cuelgan del techo', 'Crecen desde el suelo', 'Flotan en el agua'], dato: 'Una estalactita crece apenas milímetros por siglo: cada gota deja un poquito de carbonato de calcio.' },
            { p: 'Las estalagmitas…', o: ['Crecen desde el suelo', 'Cuelgan del techo', 'Se mueven con el viento'], dato: 'Cuando una estalactita y una estalagmita se juntan forman una columna.' },
            { p: '¿Qué roca disolvió el agua para formar las grutas?', o: ['Caliza', 'Basalto', 'Granito'], dato: 'La caliza está hecha de carbonato de calcio, que el agua ligeramente ácida disuelve poco a poco.' },
            { p: '¿Qué hacen los murciélagos por nosotros?', o: ['Controlan insectos y polinizan plantas', 'Nada, solo asustan', 'Ensucian el agua'], dato: 'Algunos murciélagos polinizan el agave: sin ellos habría menos magueyes.' },
            { p: '¿Qué significa "Xoxafi" en hñähñu, según el parque?', o: ['Trueno que cae', 'Cueva fría', 'Agua escondida'], dato: 'Se pronuncia dzo-dza-fi.' },
            { p: '¿Cuántas especies de murciélagos en México se alimentan de sangre?', o: ['3', '40', 'Todas'], dato: 'De unas 138 especies, solo 3; ninguna vive en Xoxafi.' },
        ],
    },
    {
        slug: 'tezontepec', nombre: 'Villa de Tezontepec', dias: [19], foto: '/guia/optimized/tezontepec.webp',
        coords: [19.8798145, -98.8192859], altitud: '1,800 msnm', temp: '4–18 °C', clima: 'Templado seco',
        resumen: 'Municipio agrícola y ganadero del sur de Hidalgo. Su nombre viene del náhuatl: "cerro de tezontle", la roca volcánica roja.',
        haremos: ['Aprender a usar el kit de bombas de semillas', 'Mantenimiento a una reforestación', 'Feria ambiental'],
        geologia: 'Planicie con suelos volcánicos derivados del tezontle, una roca porosa y ligera que se forma cuando la lava se enfría con muchos gases atrapados.',
        biologia: 'Agricultura de temporal, pastizales y matorral; la reforestación usa especies nativas de la zona semiárida.',
        lectura: [
            { titulo: 'Un nombre con dos historias', texto: [
                '"Tezontepec" viene del náhuatl: tezontli (tezontle) + tepetl (cerro) + co (en). Significa "en el cerro del tezontle", por la roca volcánica rojiza que abunda en la zona y que se usa en la construcción.',
                '"Villa" no es parte del nombre indígena: es una categoría política. El pueblo la recibió por el Decreto 960 del 12 de noviembre de 1912, en plena Revolución (INEGI; el Plan Municipal de Desarrollo da el 13 de noviembre).',
            ] },
            { titulo: 'Raíces prehispánicas', fotos: [
                { src: '/guia/territorio/maguey.webp', nombre: 'Maguey pulquero (Agave salmiana)', credito: 'Carlos Martorell · CC BY · iNaturalist' },
            ], texto: [
                'La región fue zona de contacto entre pueblos otomíes y nahuas del altiplano. La tradición local cuenta que grupos mexicas llegaron hacia 1290 y que el asentamiento se consolidó hacia 1470, con casas de hoja de maguey en las faldas del Cerro del Tezontle.',
                'Ojo: esas fechas vienen de la tradición y de reconstrucciones locales; no todas tienen comprobación arqueológica independiente.',
                'La vida giraba en torno a la milpa (maíz, frijol, calabaza y chile), al maguey (fibras, alimento y bebida) y a los jagüeyes, depósitos que guardaban el agua de lluvia en una región donde el agua siempre ha sido escasa.',
            ] },
            { titulo: 'Conquista y Colonia', lista: [
                'Tras 1521 llegó la encomienda: Baltazar de Obregón aparece como uno de los primeros encomenderos.',
                'Los frailes agustinos levantaron el conjunto de San Pedro Apóstol; la tradición local fecha la iglesia en 1540.',
                'Hoy el exconvento alberga el Museo Prehispánico Religioso Fe y Cultura, con piezas arqueológicas de la región y objetos de la vida conventual.',
                'En el Virreinato se cultivaba maíz y trigo, se criaba ganado y del maguey se sacaba aguamiel para el pulque.',
            ] },
            { titulo: 'De la Independencia a hoy', lista: [
                'No hay documentos que atribuyan a Tezontepec una batalla específica de la Independencia o de la Revolución.',
                'Aparece como municipalidad desde 1865, cuando la región era parte del Estado de México.',
                'El 16 de enero de 1869 Benito Juárez decretó la creación del estado de Hidalgo, y Tezontepec quedó dentro.',
                'Hoy vive de la agricultura, el comercio, los artículos de piel (botas, cinturones, chamarras) y la gastronomía.',
            ] },
            { titulo: 'Sabores y fiestas', lista: [
                'Tortas gigantes, como la "cubana": no nacieron aquí, pero su gente las volvió parte de su identidad y las llevó al Estado de México y a la CDMX.',
                'Barbacoa en horno de piedra con pencas de maguey, y pulque.',
                'Fiesta de San Pedro Apóstol el 29 de junio; también Semana Santa, Día de Muertos y fiestas patrias.',
            ] },
        ],
        tiempo: [
            { año: '≈1290', texto: 'Llegan grupos mexicas (tradición local)' },
            { año: '≈1470', texto: 'Se consolida el asentamiento (tradición local)' },
            { año: '1540', texto: 'Iglesia de San Pedro Apóstol (antecedentes locales)' },
            { año: '1865', texto: 'Municipalidad del Estado de México' },
            { año: '1869', texto: 'Juárez crea el estado de Hidalgo' },
            { año: '1912', texto: 'Recibe la categoría de villa (Decreto 960)' },
        ],
        lider: [
            '¿Qué significa el nombre de tu municipio? Los nombres suelen describir el paisaje: el de Tezontepec habla de una roca.',
            '¿Qué saberes antiguos de manejo del agua o del suelo (como los jagüeyes o la milpa) siguen vivos en tu región?',
            '¿Qué dato de tu territorio das por cierto y en realidad viene de la tradición oral? Ambos valen, pero se citan distinto.',
        ],
        fuentes: 'Resumen del documento del equipo del Encuentro, basado en INEGI (Enciclopedia de los Municipios) y el Plan Municipal de Desarrollo de Villa de Tezontepec.',
        llevar: ['Ropa cómoda para trabajar en campo', 'Guantes', 'Calzado resistente', 'Protector solar'],
        servicios: {},
        trivia: [
            { p: '¿Qué significa "Tezontepec"?', o: ['Cerro de tezontle', 'Lugar de magueyes', 'Agua que brota'], dato: 'El tezontle es tan poroso que flota en agua por un rato y se usa para jardines porque guarda humedad.' },
            { p: '¿Para qué sirve el cajete alrededor de un árbol?', o: ['Para captar y guardar agua', 'Para decorar', 'Para que no crezca'], dato: 'Un buen cajete puede ser la diferencia entre que un arbolito sobreviva o no su primera temporada seca.' },
            { p: '¿Qué es una bomba de semillas?', o: ['Una bolita de tierra con semillas', 'Un explosivo', 'Una fruta'], dato: 'La tierra protege las semillas de pájaros y del sol hasta que llega la lluvia.' },
            { p: '¿En qué año recibió Tezontepec la categoría de villa?', o: ['1912', '1540', '1869'], dato: 'Fue por el Decreto 960, en plena Revolución. 1540 es la fecha que la tradición da a la iglesia y 1869 la creación del estado de Hidalgo.' },
            { p: '¿Qué orden religiosa levantó el conjunto de San Pedro Apóstol?', o: ['Los agustinos', 'Los jesuitas', 'Los carmelitas'], dato: 'Hoy el exconvento alberga el Museo Prehispánico Religioso Fe y Cultura.' },
            { p: '¿Qué era un jagüey?', o: ['Un depósito para guardar agua de lluvia', 'Una casa de maguey', 'Un tributo colonial'], dato: 'En una región con poca agua, los jagüeyes eran clave para sobrevivir la temporada seca.' },
            { p: '¿Qué platillo hizo famosa a Villa de Tezontepec fuera del municipio?', o: ['Las tortas gigantes', 'Los pastes', 'Los tamales de mole'], dato: 'La torta no nació aquí, pero su gente la volvió parte de su identidad comercial.' },
        ],
    },
    {
        slug: 'invictus', nombre: 'Fundación Invictus · El Huixmi', dias: [19], logo: '/logos/invictus.png',
        coords: [20.07344, -98.81919], altitud: '~2,400 msnm', temp: '3–17 °C', clima: 'Templado con viento',
        resumen: 'La Fundación Invictus, aliada del Encuentro, tiene en El Huixmi, junto a Pachuca, un hospital de fauna silvestre. Ahí hacemos voluntariado en colaboración con COESBIOH y cerramos el día con cena y piñatas.',
        haremos: ['Voluntariado en el hospital de fauna silvestre, con COESBIOH', 'Cena', 'Piñatas Ecopil'],
        llevar: ['Chamarra o rompevientos: en la tarde enfría y hace viento', 'Ropa cómoda que se pueda ensuciar para el voluntariado'],
        ojo: 'Con los animales del hospital sigue siempre las indicaciones del personal.',
        portada: '/guia/territorio/oso.webp',
        lectura: [
            { titulo: 'Qué es Invictus', texto: [
                'La Fundación Invictus, en El Huixmí, Pachuca, atiende y rehabilita fauna silvestre víctima de maltrato o de la actividad humana, para reubicarla o liberarla. No es un zoológico ni un sitio turístico. La fundó y preside Erika Ortigoza.',
                'Ha atendido leones, tigres, pumas, jaguares, venados, ajolotes y un jaguarundi, entre otros. Los animales que no pueden volver a la vida libre se trasladan a santuarios.',
                'México Desconocido la presenta como el primer hospital de fauna silvestre de Latinoamérica; es una afirmación del medio que no pudimos verificar por separado.',
            ] },
            { titulo: 'Por qué se llama así', texto: [
                'Invictus fue un oso negro obligado a trabajar en un circo en Yucatán, al que le habían mutilado la mandíbula inferior. En 2014, tras el decomiso de PROFEPA, llegó a Pachuca y veterinarios de la UAEH le colocaron un implante de titanio.',
                'Murió el 14 de octubre de 2014 por una afección cardiaca. La fundación lleva su nombre.',
            ] },
            { titulo: 'Casos recientes', texto: [
                'En 2025 llegó la osa Mina, una osa negra del zoológico La Pastora, en Nuevo León, con una infección bacteriana, problemas renales y hepáticos, y lesiones en las patas por el encierro.',
            ], fotos: [
                { src: '/guia/territorio/oso.webp', nombre: 'Oso negro en Nuevo León (foto de referencia)', credito: 'Adriana Nelly Correa Sandoval · CC BY · iNaturalist' },
            ] },
            { titulo: 'Si encuentras fauna silvestre', lista: [
                'No la toques ni la alimentes: la comida equivocada y el contacto la pueden lastimar más.',
                'Si está herida o en peligro, repórtala a PROFEPA o a la unidad de rescate de fauna de tu municipio.',
                'No compres fauna silvestre como mascota: el tráfico es una de las causas de que lleguen animales a lugares como Invictus.',
            ], fotos: [
                { src: '/guia/territorio/aguililla.webp', nombre: 'Aguililla cola roja, rapaz común en Hidalgo', credito: 'Julio Cesar Ruiz García · CC BY · iNaturalist' },
            ] },
            { titulo: 'El lugar', texto: [
                'El Huixmí está al pie de la Sierra de Pachuca. A Pachuca le dicen "La Bella Airosa" por sus vientos fuertes, así que en la tarde enfría.',
            ] },
        ],
        lider: [
            '¿A quién se reporta un animal silvestre herido en tu municipio? Tenerlo anotado es parte de la línea base de un nodo.',
            '¿Qué especies de tu región se venden o se tienen como mascota de forma ilegal?',
            '¿Cómo podría tu nodo apoyar a un centro de rescate sin poner en riesgo a los animales?',
        ],
        fuentes: 'México Desconocido (2020), UAEH (2014), Récord (2025). Lo que solo afirma un medio se marca en el texto.',
        servicios: {},
        trivia: [
            { p: '¿Por qué a Pachuca le dicen "La Bella Airosa"?', o: ['Por sus fuertes vientos', 'Por sus globos aerostáticos', 'Por su aeropuerto'], dato: 'El viento es parte de la identidad de Pachuca; por eso conviene llevar rompevientos a esta zona.' },
            { p: '¿Qué hace un hospital de fauna silvestre?', o: ['Atiende animales silvestres heridos para regresarlos a su hábitat', 'Vende mascotas', 'Es un zoológico'], dato: 'Lo ideal es que el animal tenga el menor contacto posible con personas para que pueda volver a la vida silvestre.' },
            { p: 'Si encuentras un animal silvestre herido, lo mejor es…', o: ['Avisar a especialistas', 'Llevártelo a casa como mascota', 'Darle de comer pan'], dato: 'Darle comida equivocada o tocarlo sin protección puede lastimarlo más.' },
            { p: '¿Quién era Invictus?', o: ['Un oso negro rescatado de un circo', 'Un jaguar de zoológico', 'Un veterinario famoso'], dato: 'Le colocaron un implante de titanio en la mandíbula en 2014.' },
        ],
    },
    {
        slug: 'acaxochitlan', nombre: 'Acaxochitlán · Cascadas Dos Mundos', dias: [20], foto: '/guia/optimized/acaxochitlan.webp',
        coords: [20.1409452, -98.1056043], altitud: '2,260 msnm', temp: '5–16 °C', clima: 'Templado húmedo',
        resumen: 'Bosque de niebla en la frontera con Puebla. Las Cascadas Dos Mundos (Huetziatl) las cuida la comunidad, y ahí está el manantial que vamos a estudiar.',
        haremos: ['Caminata al manantial', 'Taller de calidad del agua', 'Nadar en el manantial (10 min, si te animas)', 'Comida, clausura y sorteo'],
        historia: 'Su nombre náhuatl se refiere al acaxóchitl, una planta de flor roja. Habitan comunidades nahuas y otomíes.',
        geologia: 'Transición entre el Eje Neovolcánico y la Sierra Madre Oriental; el agua subterránea sale por fracturas de roca volcánica y forma manantiales y cascadas.',
        biologia: 'Bosque mesófilo de montaña, de los ecosistemas más diversos de México: helechos arborescentes, bromelias, orquídeas y musgos. En diciembre pasan aves migratorias.',
        lectura: [
            { titulo: 'Dónde estamos', texto: [
                'Cascadas Dos Mundos Huetziatl está en San Fernando, municipio de Acaxochitlán, en una zona montañosa junto a los límites con Puebla, dentro del entorno de la Sierra Otomí-Tepehua.',
                'El municipio está en dos provincias fisiográficas: el Eje Neovolcánico (92%) y la Sierra Madre Oriental (8%). Su paisaje es de bosques húmedos, barrancas, escurrimientos y caídas de agua.',
            ] },
            { titulo: 'Cómo se formaron las cascadas', anim: 'roca', texto: [
                'El terreno viene de procesos volcánicos del periodo Neógeno; sus rocas principales son basaltos y tobas volcánicas.',
                'Con el tiempo, la erosión del agua fue cortando la roca y formó cauces, barrancas y desniveles: el escenario perfecto para las cascadas.',
            ] },
            { titulo: 'El agua', anim: 'agua', lista: [
                'Lluvia anual en el municipio: de 700 a 1,600 mm, según la zona.',
                'Regiones hidrológicas: Tuxpan-Nautla y Río Pánuco.',
                'Acuífero Acaxochitlán (clave 1318): CONAGUA (2024) le calcula un déficit de disponibilidad de unos 0.1955 hm³ al año, es decir, ya no hay volumen disponible para nuevas concesiones.',
                'La lluvia alimenta los escurrimientos y se infiltra al subsuelo; por eso conservar el bosque es clave para el equilibrio del agua.',
            ] },
            { titulo: 'Bosques y plantas', texto: ['Hay bosques de pino, de pino-encino y bosque mesófilo de montaña (bosque de niebla). Especies documentadas en la región:'], lista: [
                'Ocote colorado (Pinus patula)', 'Encino (Quercus affinis)', 'Aile (Alnus jorullensis)', 'Capulín (Prunus serotina subsp. capuli)',
                'Madroño (Arbutus xalapensis)', 'Cedro blanco (Cupressus lusitanica)', 'Además: helechos, musgos, líquenes, bromelias y orquídeas de ambientes húmedos.',
            ], fotos: [
                { src: '/guia/territorio/pino.webp', nombre: 'Ocote colorado', credito: 'Adrianh M. Orozco · CC BY · iNaturalist' },
                { src: '/guia/territorio/madrono.webp', nombre: 'Madroño', credito: 'Reid Hardin · CC BY · iNaturalist' },
                { src: '/guia/territorio/aile.webp', nombre: 'Aile', credito: 'Lucas Kaminski · CC BY · iNaturalist' },
            ] },
            { titulo: 'Hongos', texto: ['Especies registradas en estudios etnomicológicos (de conocimiento tradicional) de la región:'], lista: [
                'Yema de huevo (Amanita caesarea)', 'Hongo blanco (Russula brevipes)', 'Hongo de madera (Pleurotus albidus)',
                'Rebozuelo (Cantharellus cibarius)', 'Hongo enchilado (Hypomyces lactifluorum)',
                'Ojo: no cortes ni pruebes hongos en el sendero. Varias especies comestibles se confunden con otras muy tóxicas.',
            ], fotos: [
                { src: '/guia/territorio/hongo-enchilado.webp', nombre: 'Hongo enchilado', credito: 'Jason Hollinger · CC BY · iNaturalist' },
            ] },
            { titulo: 'Fauna', texto: ['Son registros regionales: no necesariamente se han observado dentro del centro ecoturístico.'], lista: [
                'Aves: tucaneta verde (Aulacorhynchus prasinus), oropéndola de Moctezuma (Psarocolius montezuma), colibríes, carpinteros y aves que comen insectos y frutos.',
                'Mamíferos: cacomixtle (Bassariscus astutus), pariente de Mixtli. Jaguar (Panthera onca): registro regional, no confirmado en el predio.',
                'Reptiles: víbora de cascabel transvolcánica (Crotalus triseriatus) y nauyaca real (Bothrops asper), esta última más propia de las zonas bajas y cálidas de la región.',
                'Anfibios: salamandras y ranas de ambientes húmedos.',
                'Insectos y otros: abejas y abejorros polinizadores, mariposas y polillas, escarabajos descomponedores, libélulas y arañas.',
            ], fotos: [
                { src: '/guia/territorio/cacomixtle.webp', nombre: 'Cacomixtle', credito: 'Brooke Smith · CC BY · iNaturalist' },
                { src: '/guia/territorio/tucaneta.webp', nombre: 'Tucaneta verde', credito: 'Dominio público (CC0) · iNaturalist' },
                { src: '/guia/territorio/oropendola.webp', nombre: 'Oropéndola de Moctezuma', credito: 'Paulo Philippidis · CC BY · iNaturalist' },
            ] },
            { titulo: 'Cultura y carácter místico', texto: [
                'Huetziatl se promociona como un lugar de magia, naturaleza y aventura, con nombres como Cascada de las Sirenas, Cascada de las Hadas, Tierra de Duendes y Nido de Águilas.',
                'Ese carácter puede relacionarse con el valor simbólico que el agua, las montañas, las cuevas y los manantiales han tenido en las cosmovisiones mesoamericanas.',
                'En Acaxochitlán viven comunidades nahuas y otomíes; sus lenguas y conocimientos tradicionales son parte del patrimonio biocultural de la región.',
            ] },
            { titulo: 'Atractivos del lugar', lista: [
                'Cascadas: de las Sirenas, de las Hadas, de las Mariposas, Mística Nido de Águilas, El Edén, Agua Violeta, Agua de Cielo, Nueva Vida y en la Piedrota.',
                'Caverna del Gorila, Sendero de Helechos, Árbol de la Vida, puente colgante y Tierra de Duendes.',
            ] },
        ],
        fuentes: 'Texto del equipo del Encuentro con datos de INEGI, CONAGUA (2024) y estudios etnomicológicos de la región. Las especies son registros regionales.',
        lider: [
            '¿De dónde viene el agua que usa tu comunidad y en qué estado está su acuífero? CONAGUA publica la disponibilidad de cada uno.',
            '¿Qué especies de tu región conoces por observación propia y cuáles solo por lo que te han contado?',
            'Si tu nodo volviera a este manantial en cinco años, ¿qué tendrías que medir hoy para saber si mejoró o empeoró?',
        ],
        llevar: ['Botas impermeables: el sendero tiene lodo', 'Impermeable ligero (hay neblina)', 'Bolsa para proteger el celular de la humedad', 'Ropa en capas', 'Efectivo: $30 por persona para la entrada al manantial', 'Traje de baño y toalla si quieres nadar'],
        ojo: 'Hace frío, pero el manantial se puede nadar: habrá 10 minutos para quien se anime.',
        servicios: {},
        trivia: [
            { p: '¿Qué ecosistema rodea las cascadas?', o: ['Bosque mesófilo de montaña', 'Selva seca', 'Desierto'], dato: 'El bosque mesófilo ocupa menos del 1% de México pero guarda cerca del 10% de sus especies de plantas.' },
            { p: '¿Qué es un manantial?', o: ['Un lugar donde brota agua subterránea', 'Una presa', 'Un pozo artificial'], dato: 'El agua de un manantial pudo tardar años filtrándose entre las rocas antes de salir.' },
            { p: '¿Qué mide el pH del agua?', o: ['Qué tan ácida o básica es', 'Su temperatura', 'Su profundidad'], dato: 'El agua pura tiene pH 7; muchos seres vivos acuáticos necesitan valores cercanos a ese.' },
            { p: '¿Qué formó las barrancas donde caen las cascadas?', o: ['La erosión del agua sobre roca volcánica', 'Un terremoto reciente', 'Excavaciones mineras'], dato: 'Las rocas son basaltos y tobas del Neógeno; el agua las fue cortando durante muchísimo tiempo.' },
            { p: '¿Por qué conservar el bosque ayuda al acuífero de Acaxochitlán?', o: ['Favorece que la lluvia se infiltre al subsuelo', 'Porque los árboles producen agua', 'No tiene relación'], dato: 'CONAGUA (2024) reporta que este acuífero ya está en déficit de disponibilidad.' },
            { p: 'El jaguar en Acaxochitlán es…', o: ['Un registro regional, no confirmado en el predio', 'Muy común en el sendero', 'Una especie introducida'], dato: 'Distinguir lo confirmado de lo probable es parte de hacer buena divulgación.' },
            { p: '¿Qué hongo de la región tiene un nombre de comida?', o: ['Yema de huevo (Amanita caesarea)', 'Hongo de tortilla', 'Hongo de frijol'], dato: 'Aunque sea comestible, nunca recolectes hongos sin un conocedor: hay especies tóxicas muy parecidas.' },
        ],
    },
    {
        slug: 'ajolotequio', nombre: 'Los Romeros, Tulancingo · Ajolotequio', dias: [20, 21], foto: '/guia/optimized/ajolote.webp',
        coords: [20.0843785, -98.3692634], altitud: '2,100 msnm', temp: '6–20 °C', clima: 'Templado',
        resumen: 'Espacio de conservación del ajolote en Los Romeros, Tulancingo. Aquí hacemos tequio, aprendemos de los ajolotes, nos damos un temazcal, acampamos y cerramos el Encuentro.',
        haremos: ['Construir una biopiscina', 'Reforestar y aprender de los ajolotes', 'Actividad extra: temazcal (20 lugares, apártalo) y campamento', 'Actividad extra: pajareada el 21 a las 7:00', 'Cierre de integración el 21'],
        historia: '"Tulancingo" viene del náhuatl: "lugar de pequeños tules". Es la segunda ciudad más grande de Hidalgo.',
        geologia: 'Cuenca rodeada de serranías volcánicas con suelos fértiles y manantiales.',
        biologia: 'El ajolote es un anfibio que conserva su forma de larva toda la vida y puede regenerar extremidades, partes del corazón y del cerebro.',
        lectura: [
            { titulo: 'Tequio por el ajolote', texto: [
                'Ajolotequio es el trabajo colectivo de aprender con el ajolote para restaurar el territorio. El nombre junta dos palabras: ajolote y tequio, el trabajo que hace la comunidad para el bien común.',
                'Ajolotequio propone que la restauración comienza cuando dejamos de preguntarnos cómo transformar el territorio para nuestras necesidades y empezamos a preguntarnos qué nos enseña el territorio, a través de las especies que evolucionaron en él, sobre cómo habitarlo y producir con él.',
                'Por eso entiende la restauración como un ejercicio de contemplación e integración: contemplar para reconocer las relaciones que sostienen la vida, e integrar para volver a formar parte de ellas.',
                'Aquí se protege el ajolote nativo de la zona: el ajolote de meseta (Ambystoma velasci), que tiene registros en Hidalgo.',
            ] },
            { titulo: 'Un valle con 9,000 años de historia', texto: [
                'Tulancingo significa "lugar de pequeños tules". En el valle está Huapalcalco, la zona arqueológica más importante de la región según el INAH.',
                'Ahí se hallaron puntas de proyectil y un hacha de alrededor de 7000 a.C., además de pinturas rupestres en los cerros La Mesa y El Tecolote. Su ocupación del Epiclásico (650–900 d.C.) se considera un posible antecedente de la cultura tolteca.',
                'El valle fue paso entre el Valle de México y la Huasteca, y tenía obsidiana de la sierra de El Pizarrín.',
            ], fotos: [
                { src: '/guia/territorio/tule.webp', nombre: 'Tule, la planta que da nombre a Tulancingo', credito: 'srsvivos · CC BY · iNaturalist' },
            ] },
            { titulo: 'Qué tiene de especial el ajolote', lista: [
                'Es un anfibio que conserva su forma de larva toda la vida (neotenia), con branquias por fuera.',
                'Respira por branquias, pulmones y piel.',
                'Puede regenerar extremidades y partes del corazón y del cerebro.',
                'El ajolote mexicano (Ambystoma mexicanum) vive en estado silvestre solo en Xochimilco y está en peligro crítico.',
                'El ajolote de meseta (Ambystoma velasci) tiene registros en Hidalgo, incluso cerca de Pachuca.',
            ], fotos: [
                { src: '/guia/territorio/ajolote-meseta.webp', nombre: 'Ajolote de meseta, nativo del altiplano (foto en Puebla)', credito: 'Wouter Beukema · CC BY · iNaturalist' },
                { src: '/guia/territorio/ajolote.webp', nombre: 'Ajolote mexicano, el de Xochimilco (en cautiverio)', credito: 'Mark Silverberg · CC BY · iNaturalist' },
            ] },
            { titulo: 'Agua limpia, ajolotes vivos', anim: 'agua', lista: [
                'Sus amenazas principales: desecación y contaminación de cuerpos de agua, peces introducidos (truchas, carpas, tilapias) y la enfermedad por hongo quitridio.',
                'Una biopiscina limpia el agua con plantas y microorganismos, sin cloro: el tipo de solución basada en el ecosistema que los ajolotes necesitan.',
                'Un jagüey guarda agua de lluvia; desazolvarlo le devuelve capacidad.',
            ] },
        ],
        lider: [
            '¿Qué cuerpos de agua de tu región tenían ajolotes, ranas o peces nativos y ya no los tienen? Preguntar a las personas mayores es una forma de línea base.',
            '¿Hay especies introducidas en los ríos o presas de tu región?',
            '¿Qué trabajo colectivo (tequio, faena, mano vuelta) existe en tu comunidad y cómo podría sumarse a un proyecto ambiental?',
        ],
        fuentes: 'INAH (Huapalcalco); Amphibian Species of the World (Ambystoma velasci); Heredia-Bobadilla y Sunny (2021), Acta Zoológica Mexicana. Especie que protege Ajolotequio: Ambystoma velasci (confirmado por el equipo).',
        llevar: ['Ropa de trabajo que se pueda ensuciar', 'Lo necesario para acampar', 'Ropa abrigadora para la noche', 'Respeto: observa a los animales sin sacarlos del agua'],
        ojo: 'El temazcal (20 dic, desde las 18:30) y el campamento de esa noche son opcionales; el temazcal tiene 20 lugares: apártalo en Mi registro o en el Programa. El 21 hay desayuno a las 9:30 y cierre de integración a las 10:30; terminamos a las 12:00 y te guiaremos al transporte público para llegar a la terminal de Tulancingo (revisa tu viaje de regreso).',
        servicios: {},
        trivia: [
            { p: '¿Qué puede regenerar un ajolote?', o: ['Patas, partes del corazón y del cerebro', 'Solo la cola', 'Nada, como nosotros'], dato: 'Por eso el ajolote se estudia en laboratorios de todo el mundo, aunque en vida silvestre está en peligro crítico.' },
            { p: '¿Qué es una biopiscina?', o: ['Una alberca que se limpia con plantas', 'Una alberca con cloro', 'Un acuario'], dato: 'Las plantas y microorganismos filtran el agua, así que no hacen falta químicos.' },
            { p: '¿Qué es un jagüey?', o: ['Un depósito que guarda agua de lluvia', 'Un tipo de árbol', 'Un platillo'], dato: 'Limpiarlo (desazolvarlo) le devuelve capacidad para guardar más agua.' },
            { p: '¿Dónde vive el ajolote mexicano en estado silvestre?', o: ['En los canales de Xochimilco', 'En el mar', 'En ríos de la selva'], dato: 'La contaminación y las especies invasoras son sus principales amenazas.' },
            { p: '¿Qué es el tequio?', o: ['Trabajo colectivo para el bien común', 'Un tipo de ajolote', 'Una fiesta'], dato: 'Ajolotequio junta las palabras ajolote y tequio.' },
            { p: '¿Qué ajolote protege Ajolotequio?', o: ['El ajolote de meseta (Ambystoma velasci)', 'El ajolote de Xochimilco (Ambystoma mexicanum)', 'El ajolote de arroyo de montaña'], dato: 'Es nativo del altiplano y tiene registros en Hidalgo, incluso cerca de Pachuca.' },
            { p: '¿Cuál es la zona arqueológica más importante del valle de Tulancingo?', o: ['Huapalcalco', 'Teotihuacan', 'Tajín'], dato: 'Tiene vestigios de hace unos 9,000 años.' },
        ],
    },
];
