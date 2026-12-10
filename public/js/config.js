/* ==========================================================================
   TEC360 · El rumbo — CONFIGURACIÓN EDITABLE
   --------------------------------------------------------------------------
   Aquí viven TODOS los textos, hitos y datos de la presentación.
   Edita solo este archivo para cambiar contenido; no hace falta tocar el resto.

   Reglas de contenido (no negociables):
   · Nunca atribuir a Don Eugenio frases que no estén verificadas.
     Solo se usan las citas de `quotes` (aprobadas).
   · Máximo 15 palabras por build. Esto se cuenta, no se lee.
   · Español de México.
   ========================================================================== */

/** Citas verificadas y aprobadas de Don Eugenio Garza Sada. NO agregar otras sin verificación. */
export const quotes = {
  sencillez: 'Los grandes proyectos siempre deben de comenzar de la manera más sencilla.',
  dignidad: 'El respeto a la dignidad humana está por encima de cualquier consideración económica.',
  educacion: 'La dedicación beneficia al individuo, a las empresas y a la sociedad entera…La educación lo puede todo.',
  firma: '— Don Eugenio Garza Sada',
};

/** Escenas en orden. `name` es el tooltip de los puntitos; `id` se usa en la URL (#/id o #/número). */
export const scenes = [
  { id: 'portada',      name: 'Portada' },
  { id: 'agenda',       name: 'Agenda' },
  { id: 'linea-ceremonia', name: 'La ceremonia · Línea del tiempo' },
  { id: 'gran-idea',    name: 'La gran idea' },
  { id: 'personajes',   name: 'Los personajes' },
  { id: 'tres-actos',   name: 'La experiencia en 3 actos' },
  { id: 'origen',       name: 'Acto I · El origen' },
  { id: 'exploracion',  name: 'Acto II · La exploración' },
  { id: 'ceremonia',    name: '6:00 PM · Arranca la ceremonia' },
  { id: 'platica',      name: 'Acto III · La plática' },
  { id: 'problema',     name: 'Acto III · El reto' },
  { id: 'revelacion',   name: 'Acto III · La revelación' },
  { id: 'cierre',       name: 'Acto III · Cierre' },
  { id: 'epilogo',      name: 'Epílogo · El nuevo rumbo' },
  { id: 'final',        name: 'Frase final' },
];

export const config = {
  /* Claim de campaña: aparece en portada, revelación, cierre y frase final */
  brand: { name: 'TEC360', tagline: 'Tú. Sin límites.' },

  /* 1 · LA GRAN IDEA */
  granIdea: {
    label: 'La gran idea',
    linea1: 'Nacimos para aprender. Pero el mundo cambia más rápido que nosotros.',
    linea2: 'Hoy, millones se preguntan: ¿y ahora qué sigue?',
  },

  /* 2 · LOS PERSONAJES (tarjetas de jugador) */
  personajes: {
    label: 'Los personajes',
    remate: 'Esta es nuestra heroína. Su pregunta: ¿y ahora qué sigue?',
    mascota: {
      label: 'El compañero · Apoyo',
      pleca: 'Mascota oficial de TEC360',
      nombre: 'La mascota',
      rol: 'Se mueve contigo: acompaña a la heroína y le da herramientas.',
      img: 'assets/img/mascota-v2.svg',
      stats: [
        { k: 'Acompañar', v: 95 },
        { k: 'Soluciones', v: 90 },
        { k: 'Herramientas', v: 92 },
      ],
    },
    heroina: {
      label: 'Heroína · P1',
      badge: 'P1',
      pleca: 'Directiva',
      nombre: 'La protagonista',
      rol: 'Directiva. Abierta, curiosa y valiente. Nació para aprender.',
      img: 'assets/img/protagonista.svg',
      stats: [
        { k: 'Curiosidad', v: 90 },
        { k: 'Valentía', v: 70 },
        { k: 'Siguiente paso', v: 35, conflicto: true },
      ],
    },
    eugenio: {
      label: 'El guía · Mentor',
      nombre: 'Don Eugenio Garza Sada',
      rol: 'Fundador del Tec de Monterrey.',
      img: 'assets/img/eugenio-v2.svg',
      stats: [{ k: 'Legado', v: 100 }],
    },
  },

  /* 3 · LA EXPERIENCIA EN 3 ACTOS */
  actos: {
    label: 'La experiencia',
    titulo: 'Un viaje en tres actos',
    nodos: [
      { tag: 'Acto I',   titulo: 'El origen',      emocion: 'Orgullo y pertenencia' },
      { tag: 'Acto II',  titulo: 'La exploración', emocion: 'Curiosidad' },
      { tag: 'Acto III', titulo: 'La revelación',  emocion: 'Asombro' },
      { tag: 'Epílogo',  titulo: 'El nuevo rumbo', emocion: 'Conexión' },
    ],
  },

  /* 4 · ACTO I · EL ORIGEN */
  origen: {
    label: 'Acto I · El origen',
    emocion: 'Orgullo y pertenencia',
    pasos: ['Check-in', 'Concierge', 'Túnel'],
    checkin: {
      titulo: 'Tu QR se convierte en tu tarjeta de jugador.',
      nota: { hora: '5:00 PM', texto: 'Check-in · Apertura de puertas' },
      tarjeta: { label: 'Viajero · #0427', nombre: 'Invitado', stats: [
        { k: 'Curiosidad', v: 64 }, { k: 'Siguiente paso', v: 30, conflicto: true },
      ] },
    },
    concierge: {
      titulo: 'Grupos de máximo 20 viajeros reciben la bienvenida.',
      grupo: 20,
      nota: { hora: '5:00 – 5:55 PM', texto: 'Grupos de máx. 20 cruzan el túnel hacia el Playground' },
      staff: { img: 'assets/img/concierge.svg', etiqueta: 'Concierge · Equipo TEC360' },
    },
    tunel: {
      titulo: 'Aprendimos. Crecimos. Nos adaptamos. Evolucionamos.',
      voz: 'La mascota narra el viaje…',
      nota: { hora: '5:00 – 5:55 PM', texto: 'Grupos de máx. 20 cruzan el túnel hacia el Playground' },
      /* Hitos de EDUCACIÓN CONTINUA (Tec de Monterrey · Tecmilenio · TEC360).
         VERIFICAR fechas y textos con Comunicación Institucional antes del evento.
         `inst`: institución (etiqueta de la tarjeta). `corto`: texto breve bajo la foto en la tira. `foto`: ruta opcional (WebP/JPG); vacío = placeholder (TEC360 usa su logo).
         `fuente`: crédito de la foto. Fotos de CONECTA (conecta.tec.mx) y Observatory (observatory.tec.mx).
         Si cambias una foto, usa un nombre de archivo nuevo (los assets se cachean 1 año). */
      hitos: [
        { anio: '1989', inst: 'Tec de Monterrey', corto: 'Clases vía satélite', texto: 'Nace el SEIS: clases vía satélite para llegar más allá del aula.', foto: 'assets/img/hitos/1989-seis.jpg', fuente: 'Observatory · Archivo VideoTEC' },
        { anio: '1996', inst: 'Tec de Monterrey', corto: 'Nace la Universidad Virtual', texto: 'Nace la Universidad Virtual: aprender a distancia, también trabajando.', foto: 'assets/img/hitos/1996-universidad-virtual.jpg', fuente: 'CONECTA · Tec de Monterrey' },
        { anio: '2000', inst: 'Tec de Monterrey', corto: 'Primeras maestrías en línea', texto: 'Primeras maestrías en línea para profesionistas de México y Latinoamérica.', foto: 'assets/img/hitos/2000-maestrias-en-linea.jpg', fuente: 'CONECTA · Tec de Monterrey' },
        { anio: '2002', inst: 'Tecmilenio', corto: 'Nace Tecmilenio', texto: 'Nace Tecmilenio: educación flexible, enfocada en empleabilidad y bienestar.', foto: 'assets/img/hitos/2002-tecmilenio.jpg', fuente: 'CONECTA · Tecmilenio' },
        { anio: '2022', inst: 'Tecmilenio', corto: 'Tecmilenio cumple 20 años', texto: '20 años y más de 140 mil egresados con competencias para la vida.', foto: 'assets/img/hitos/2022-tecmilenio-20.jpg', fuente: 'CONECTA · Tecmilenio' },
        { anio: '2026', inst: 'TEC360', corto: 'Nace TEC360', texto: 'Nace TEC360: rumbo para cada persona, en cada etapa de su vida.', foto: '' },
      ],

    },
  },

  /* 5 · ACTO II · LA EXPLORACIÓN */
  exploracion: {
    label: 'Acto II · La exploración',
    emocion: 'Curiosidad',
    pregunta: '¿Y ahora qué sigue?',
    anfitriona: { k: 'Te recibe la protagonista · Directiva', t: 'Ella te da las instrucciones del Playground.' },
    remate: 'El invitado descubre… sin saber todavía qué está armando.',
    nota: { hora: '5:45 PM', texto: 'Se abren las puertas del Ágora · videos TEC360' },
    /* Playground 360 · islas de experiencia.
       icon: robot | birrete | esfera | espejo | busqueda | microfono | chat */
    playground: { titulo: 'Playground 360', etiqueta: 'Donde la tecnología se encuentra con lo humano' },
    islas: [
      { nombre: 'Avatares del Futuro', icon: 'robot' },
      { nombre: 'Masterclasses',       icon: 'birrete' },
      { nombre: 'Esfera 360',          icon: 'esfera' },
      { nombre: 'Espejo del Futuro',   icon: 'espejo' },
      { nombre: 'Search Bar',          icon: 'busqueda' },
      { nombre: 'Podcast',             icon: 'microfono' },
      { nombre: 'Chatbot de atención', icon: 'chat' },
    ],
  },

  /* 5b · 6:00 PM · ARRANCA LA CEREMONIA (todos sentados) */
  ceremonia: {
    label: 'Ágora · 6:00 PM',
    hora: '6:00',
    ampm: 'PM',
    linea1: 'Todos sentados en el Ágora.',
    linea2: 'Arranca la ceremonia de revelación.',
    nota: { hora: '6:00 PM', texto: 'Inicio puntual · Acto III' },
  },

  /* 6 · ACTO III · MOMENTO 1 · LA PLÁTICA (voz en off de un narrador; Don Eugenio solo dice su cita aprobada) */
  platica: {
    label: 'Acto III · La plática',
    /* Etiqueta según quién habla: narrador (voz en off) o recreación de voz de Don Eugenio (solo dice su cita aprobada) */
    vozTag: { narrador: 'Voz en off', eugenio: 'Recreación de voz · Don Eugenio' },
    /* Guion completo (~30 s). Referencia para la grabación; en pantalla van las líneas de abajo. */
    guion: 'Monterrey, hace más de 80 años. Don Eugenio Garza Sada platica con Antonio L. Rodríguez. De esa plática nace una idea enorme: educar no solo a los jóvenes, también a quienes ya trabajan. Una idea gigante. Y empezó así de simple: con una conversación. [Recreación de voz de Don Eugenio: cita]. Esa conversación sembró una idea que, hasta hoy, sigue viva.',
    /* Un clic por línea (máquina de escribir) */
    narracion: [
      'Hace más de 80 años, Don Eugenio platica con Antonio L. Rodríguez.',
      'De esa plática nace una idea: educar no solo a jóvenes, también a quienes ya trabajan.',
      'Una idea gigante. Un comienzo sencillo.',
    ],
    cita: 'sencillez', // clave de `quotes`
    remate: 'Esa conversación sembró una idea que, hasta hoy, sigue viva.',
  },

  /* 7 · ACTO III · MOMENTO 2 · EL RETO */
  problema: {
    label: 'Acto III · El reto',
    texto: 'El futuro nos está alcanzando. Personas y organizaciones se preguntan: ¿y ahora qué sigue?',
    /* Fuerzas del reto actual que flotan alrededor de las personas que se preguntan qué sigue */
    retos: ['Inteligencia artificial', 'Habilidades que caducan', 'Trabajos que se transforman', 'Carreras más largas', 'Equipos por reconvertir'],
    viaje: 'Nadie puede hacerlo solo. Ella y su compañero van a activar TEC360.',
  },

  /* 8 · ACTO III · MOMENTO 3 · LA REVELACIÓN */
  revelacion: {
    label: 'Acto III · La revelación',
    emocion: 'Asombro',
    cuenta: ['3', '2', '1'],
    gigante: ['Todo lo que viviste hoy…', 'es TEC360.', 'Tú. Sin límites.'],
    invitados: 48, // mini tarjetas de fondo
    rumbo: {
      titulo: 'Siguiente paso: 100.',
      texto: 'Un ecosistema que se mueve con ella y su organización, toda la vida.',
      chips: ['Personal', 'Profesional', 'Toda la vida'],
    },
  },

  /* 9 · ACTO III · CIERRE · LA MÁQUINA DE ESCRIBIR (voz en off; agradecimiento a Don Eugenio) */
  cierre: {
    label: 'Acto III · Cierre',
    vozTag: { narrador: 'Voz en off', eugenio: 'Recreación de voz · Don Eugenio' },
    /* Guion completo (~30 s). Referencia para la grabación. */
    guion: 'Don Eugenio creía en algo muy sencillo y muy poderoso. [Recreación de voz de Don Eugenio: cita]. Más de 80 años después, esa idea sigue viva. En cada persona que aprende. En cada organización que se transforma. Hoy, con TEC360, seguimos comprometidos con mejorar la vida de las personas. Gracias, Don Eugenio.',
    cita: 'educacion', // clave de `quotes`
    /* Un clic por línea después de la cita */
    lineas: [
      'Más de 80 años después, esa idea sigue viva.',
      'En cada persona que aprende. En cada organización que se transforma.',
    ],
    continuacion: '…y seguimos comprometidos con mejorar la vida de las personas.',
    gracias: 'Gracias, Don Eugenio.',
    firma: '— TEC360',
  },

  /* 10 · EPÍLOGO */
  epilogo: {
    label: 'Epílogo · El nuevo rumbo',
    momento: 'Networking · Nuevas conexiones, nuevas comunidades',
    nota: { hora: '7:00 PM', texto: 'Arranca el networking en el Playground' },
    texto: 'Ahora forman parte de la comunidad TEC360.',
  },

  /* 11 · FRASE FINAL */
  final: {
    linea1: 'Hace más de 80 años, Don Eugenio le dio rumbo a la educación en México.',
    linea2: 'Hoy, TEC360 le da rumbo a cada persona, toda su vida.',
    linea3: 'Naciste para aprender. Y no te vas a detener.',
  },

  /* LÍNEA DEL TIEMPO DE LA CEREMONIA (tercera slide).
     Muestra todos los momentos de 6:00 a 7:00 PM, a escala, y marca dónde participa Don Eugenio.
     `min`: duración en minutos (a escala en la barra). VERIFICAR con producción: son estimadas, salvo 6:00, 6:55 y 7:00 (agenda interna).
     `eugenio: true` = participación de Don Eugenio (recreación de voz). */
  lineaCeremonia: {
    label: 'La ceremonia · 6:00 – 7:00 PM',
    titulo: 'Una hora de ceremonia.',
    inicio: [18, 0], // 6:00 PM
    momentos: [
      { nombre: 'Bienvenida e introducción', min: 10 },
      { nombre: 'La plática', min: 0.5, eugenio: true, nota: 'Don Eugenio · 30 s' },
      { nombre: 'El reto', min: 9.5 },
      { nombre: 'La revelación · Lanzamiento TEC360', min: 30 },
      { nombre: 'Agradecimiento', min: 0.5, eugenio: true, nota: 'Don Eugenio · 30 s' },
      { nombre: 'Cierre', min: 4.5 },
      { nombre: 'Espectáculo', min: 5 },
    ],
    remate: ['1 minuto de 60.', 'Pocas palabras, en el momento justo.'],
  },

  /* 12 · AGENDA (segunda slide). Un clic en las pestañas cambia de agenda. */
  agenda: {
    label: 'Agenda',
    titulo: ['Una noche', 'que emociona'],
    texto: 'Entrar, explorar, emocionarse y conectar.',
    tabs: [
      { nombre: 'Agenda del invitado', items: [
        { hora: '5:00 p.m.', titulo: 'El Punto de Partida', texto: 'Check-in y túnel del tiempo' },
        { hora: '5:15 p.m.', titulo: 'El Mundo 360', texto: 'Playground de experiencias y coctel de bienvenida' },
        { hora: '6:00 p.m.', titulo: 'La Revelación', texto: 'Origen, el reto y TEC360' },
        { hora: '7:00 p.m.', titulo: 'El Nuevo Comienzo', texto: 'Networking y regreso al Playground' },
      ] },
      { nombre: 'Agenda interna', items: [
        { hora: '5:00 p.m.', titulo: 'Apertura de puertas', texto: 'Registro · Túnel' },
        { hora: '5:15 p.m.', titulo: 'Playground 360', texto: 'Experiencia · Coctel de bienvenida' },
        { hora: '6:00 p.m.', titulo: 'Ceremonia', texto: 'Bienvenida, introducción y lanzamiento' },
        { hora: '6:55 p.m.', titulo: 'Espectáculo', texto: 'Musical en vivo estilo Broadway y luces' },
        { hora: '7:00 p.m.', titulo: 'Cierre', texto: 'Invitación al coctel de networking y regreso al Playground de experiencias' },
      ] },
    ],
  },

  /* Ritmo general (ms) */
  timing: {
    transicion: 850,
    tecleo: 42,          // ms por carácter en la máquina de escribir
    hitoMs: 4200,        // tiempo de cada hito en el túnel (más alto = más lento)
  },
};
