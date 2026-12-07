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
  firma: '— Don Eugenio Garza Sada',
};

/** Escenas en orden. `name` es el tooltip de los puntitos; `id` se usa en la URL (#/id o #/número). */
export const scenes = [
  { id: 'portada',      name: 'Portada' },
  { id: 'gran-idea',    name: 'La gran idea' },
  { id: 'personajes',   name: 'Los personajes' },
  { id: 'tres-actos',   name: 'La experiencia en 3 actos' },
  { id: 'origen',       name: 'Acto I · El origen' },
  { id: 'exploracion',  name: 'Acto II · La exploración' },
  { id: 'platica',      name: 'Acto III · La plática' },
  { id: 'problema',     name: 'Acto III · El problema' },
  { id: 'revelacion',   name: 'Acto III · La revelación' },
  { id: 'cierre',       name: 'Acto III · Cierre' },
  { id: 'epilogo',      name: 'Epílogo · El nuevo rumbo' },
  { id: 'final',        name: 'Frase final' },
];

export const config = {
  brand: { name: 'TEC360', tagline: 'El rumbo' },

  /* 1 · LA GRAN IDEA */
  granIdea: {
    label: 'La gran idea',
    linea1: 'Desde siempre, las estrellas nos han mostrado el rumbo.',
    linea2: 'Hoy, millones lo han perdido.',
  },

  /* 2 · LOS PERSONAJES (tarjetas de jugador) */
  personajes: {
    label: 'Los personajes',
    remate: 'Esta es nuestra heroína. Le falta algo.',
    mascota: {
      label: 'El compañero · Apoyo',
      nombre: 'La mascota',
      rol: 'Acompaña a la heroína y le da herramientas.',
      img: 'assets/img/mascota.svg',
      stats: [
        { k: 'Acompañar', v: 95 },
        { k: 'Soluciones', v: 90 },
        { k: 'Herramientas', v: 92 },
      ],
    },
    heroina: {
      label: 'Heroína · P1',
      badge: 'P1',
      nombre: 'La protagonista',
      rol: 'Curiosa y valiente. Busca qué sigue.',
      img: 'assets/img/protagonista.svg',
      stats: [
        { k: 'Curiosidad', v: 90 },
        { k: 'Valentía', v: 70 },
        { k: 'Rumbo', v: 35, conflicto: true },
      ],
    },
    eugenio: {
      label: 'El guía · Mentor',
      badge: 'Legendaria',
      nombre: 'Don Eugenio Garza Sada',
      rol: 'Fundador del Tec de Monterrey.',
      img: 'assets/img/eugenio.svg',
      legado: { k: 'Legado', v: '∞' },
    },
  },

  /* 3 · LA EXPERIENCIA EN 3 ACTOS */
  actos: {
    label: 'La experiencia',
    titulo: 'Un viaje en tres actos',
    nodos: [
      { tag: 'Acto I',   titulo: 'El origen',      emocion: 'Orgullo y pertenencia' },
      { tag: 'Acto II',  titulo: 'La exploración', emocion: 'Curiosidad y diversión' },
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
      tarjeta: { label: 'Viajero · #0427', nombre: 'Invitado', stats: [
        { k: 'Curiosidad', v: 64 }, { k: 'Rumbo', v: 30, conflicto: true },
      ] },
    },
    concierge: {
      titulo: 'Grupos de máximo 20 viajeros reciben la bienvenida.',
      grupo: 20,
    },
    tunel: {
      titulo: 'Los momentos que han marcado nuestro rumbo.',
      voz: 'La mascota narra el viaje…',
      /* Hitos de la línea del tiempo. VERIFICAR fechas y textos con Comunicación Institucional.
         `foto`: ruta opcional a una imagen (WebP/JPG). Si se deja vacío, se dibuja un placeholder. */
      hitos: [
        { anio: '1943', texto: 'Nace el Tec de Monterrey, impulsado por Don Eugenio Garza Sada.', foto: '' },
        { anio: '1950', texto: 'Primera universidad fuera de EE. UU. acreditada por SACS.', foto: '' },
        { anio: '1967', texto: 'Primer campus fuera de Monterrey: Guaymas.', foto: '' },
        { anio: '1989', texto: 'Desde el Tec, México se conecta por primera vez a Internet.', foto: '' },
        { anio: '2019', texto: 'Nace el Modelo Tec21: aprender resolviendo retos reales.', foto: '' },
        { anio: '2026', texto: 'Nace TEC360: rumbo para toda la vida.', foto: '' },
      ],
    },
  },

  /* 5 · ACTO II · LA EXPLORACIÓN */
  exploracion: {
    label: 'Acto II · La exploración',
    emocion: 'Curiosidad y diversión',
    pregunta: '¿Y ahora qué sigue?',
    remate: 'El invitado juega… sin saber todavía qué está armando.',
    nota: { hora: '5:45 PM', texto: 'Se abren las puertas del Ágora · videos TEC360' },
    /* Islas de experiencia (placeholders). icon: brujula | red | chispa | trofeo | brote */
    islas: [
      { nombre: 'Descubre', icon: 'brujula', xp: 120 },
      { nombre: 'Conecta',  icon: 'red',     xp: 150 },
      { nombre: 'Crea',     icon: 'chispa',  xp: 180 },
      { nombre: 'Reta',     icon: 'trofeo',  xp: 200 },
      { nombre: 'Crece',    icon: 'brote',   xp: 160 },
    ],
  },

  /* 6 · ACTO III · MOMENTO 1 · LA PLÁTICA (narración general, no cita) */
  platica: {
    label: 'Acto III · La plática',
    narracion: [
      'Todo comenzó con una conversación con Antonio L. Rodríguez…',
      'la idea de educar no solo a los estudiantes, sino también a quienes ya trabajan.',
    ],
    cita: 'sencillez', // clave de `quotes`
  },

  /* 7 · ACTO III · MOMENTO 2 · EL PROBLEMA */
  problema: {
    label: 'Acto III · El problema',
    texto: 'Personas y organizaciones sin rumbo. No saben qué sigue.',
    viaje: 'Ella y su compañero emprenden el viaje para activar TEC360.',
  },

  /* 8 · ACTO III · MOMENTO 3 · LA REVELACIÓN */
  revelacion: {
    label: 'Acto III · La revelación',
    emocion: 'Asombro',
    cuenta: ['3', '2', '1'],
    gigante: ['Todo lo que viviste hoy…', 'era TEC360.'],
    invitados: 48, // mini tarjetas de fondo
  },

  /* 9 · ACTO III · CIERRE · LA MÁQUINA DE ESCRIBIR */
  cierre: {
    label: 'Acto III · Cierre',
    cita: 'dignidad', // clave de `quotes`
    pausaMs: 1500,
    continuacion: '…y seguimos comprometidos con mejorar la vida de las personas. Gracias, Don Eugenio.',
    firma: '— Tec de Monterrey · TEC360',
  },

  /* 10 · EPÍLOGO */
  epilogo: {
    label: 'Epílogo · El nuevo rumbo',
    momento: 'Networking',
    texto: 'Ahora saben que son TEC360, y las viven distinto.',
  },

  /* 11 · FRASE FINAL */
  final: {
    linea1: 'Hace más de 80 años, Don Eugenio le dio rumbo a la educación en México.',
    linea2: 'Hoy, TEC360 le da rumbo a cada persona, toda su vida.',
  },

  /* Ritmo general (ms) */
  timing: {
    transicion: 850,
    tecleo: 42,          // ms por carácter en la máquina de escribir
    hitoMs: 1900,        // duración de cada hito en el túnel
  },
};
