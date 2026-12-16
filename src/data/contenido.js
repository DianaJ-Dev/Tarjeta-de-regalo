/**
 * ==================================================================
 *  🎄  CONTENIDO DE LA TARJETA — EDITA SOLO ESTE ARCHIVO  🎄
 * ==================================================================
 *
 *  CÓMO PONER TUS ARCHIVOS
 *  -----------------------
 *  1. Copia tus archivos a estas carpetas:
 *       public/assets/audios/   -> .mp3   (audios de personajes, música, suspenso)
 *       public/assets/fotos/    -> .jpg / .png / .webp
 *       public/assets/videos/   -> .mp4   (H.264, para que funcione en iPhone y Android)
 *
 *  2. Escribe aquí la ruta SIN "public/" y SIN "/" al inicio. Ejemplo:
 *       archivo real:  public/assets/fotos/playa.jpg
 *       en este archivo: "assets/fotos/playa.jpg"
 *
 *  3. Si un archivo todavía no existe, la tarjeta NO se rompe:
 *     muestra un recuadro de "pendiente" o simula el audio.
 *
 *  Tip: nombres de archivo sin espacios ni tildes (ej. "foto-cumple.jpg").
 */

/* ------------------------------------------------------------------
 * ⚙️  CONFIGURACIÓN GENERAL
 * ------------------------------------------------------------------ */
export const config = {
  // Cómo aparece su nombre en el pase VIP del regalo
  nombrePaciente: 'Mi amor',

  // Tu firma al final de la tarjeta
  firma: 'Con todo mi amor, Julieth ❤️',

  // Música de fondo (arranca cuando toca la huella). Pon null para no usar música.
  musicaFondo: {
    src: 'assets/audios/musica-fondo.mp3',
    volumen: 0.35, // 0 a 1 (en iPhone el volumen lo controla el teléfono)
  },

  // Vibración corta al tocar botones (solo Android; iPhone la ignora)
  vibracion: true,
}

/* ------------------------------------------------------------------
 * 1️⃣  PANTALLA DE BIENVENIDA (escáner de huella)
 * ------------------------------------------------------------------ */
export const bienvenida = {
  etiquetaSistema: 'J.A.R.V.I.S. // PROTOCOLO NAVIDEÑO',
  titulo: 'Feliz Navidad, mi amor',
  subtitulo: 'Toca para iniciar tu protocolo navideño',
  estados: {
    espera: 'Esperando huella dactilar…',
    escaneando: 'Analizando biometría…',
    ok: 'Identidad confirmada: el amor de mi vida ❤',
  },
}

/* ------------------------------------------------------------------
 * 2️⃣  CAJA DE MENSAJES Y AUDIOS ÉPICOS
 * ------------------------------------------------------------------
 *  tema:   NO lo cambies (define colores y estilo de cada tarjeta):
 *          'messi' | 'shrek' | 'stark' | 'musk'
 *  imagen: foto/avatar opcional del personaje (si no existe, usa el emoji)
 *  audio:  tu .mp3 personalizado (null = sin audio, solo mensaje escrito)
 *  video:  (opcional) clip .mp4 corto que se ve EN LUGAR de la frase y el audio,
 *          ej. 'assets/videos/shrek.mp4'. Pon null para usar audio + frase.
 *  dice:   subtítulo de lo que REALMENTE se oye en el audio ('' para no mostrarlo)
 *  frase:  TU mensaje; se revela cuando termina el audio
 */
export const seccionAudios = {
  titulo: 'Transmisiones entrantes',
  subtitulo: '4 mensajes encriptados llegaron para ti. Abre uno para desbloquear el siguiente.',
  segundosLectura: 5, // espera para leer la frase antes de desbloquear el siguiente
  bloqueadoTitulo: 'Mensaje encriptado',
  bloqueadoTexto: 'Abre el anterior para desbloquearlo',
  continuarBloqueado: 'Abre los 4 mensajes para continuar',
  etiquetaMensaje: 'MENSAJE OCULTO PARA TI',
  botonSiguiente: 'Continuar: nuestra historia',
}

export const personajes = [
  {
    id: 'messi',
    tema: 'messi',
    nombre: 'Lionel Messi',
    rol: 'Capitán del equipo "Nosotros"',
    emoji: '⚽',
    imagen: 'assets/fotos/avatar-messi.jpg',
    audio: 'assets/audios/messi.mp3',
    dice: '¿Qué mirás, bobo?',
    video: null,
    frase:
      '¿Qué mirás? Andá a disfrutar tu regalo, crack... Esta Navidad el mejor fichaje sos vos, y yo me quedo con vos los 90 minutos, el alargue y los penales. 🏆',
  },
  {
    id: 'shrek',
    tema: 'shrek',
    nombre: 'Shrek',
    rol: 'Experto en amor y cebollas',
    emoji: '🧅',
    imagen: 'assets/fotos/avatar-shrek.jpg',
    audio: 'assets/audios/shrek.wav',
    dice: 'Las cebollas tienen capas, los ogros tienen capas… ¡Ambos tenemos capas!',
    video: null,
    frase:
      'El amor es como las cebollas: tiene capas... y esta Navidad tiene una sorpresa para vos. Seguí pelando, que lo mejor está en el centro. 💚',
  },
  {
    id: 'stark',
    tema: 'stark',
    nombre: 'Tony Stark',
    rol: 'Genio, millonario, playboy, filántropo',
    emoji: '🦾',
    imagen: 'assets/fotos/avatar-stark.jpg',
    audio: 'assets/audios/stark.wav',
    dice: 'Jarvis, ¿estás ahí?',
    video: null,
    frase:
      'J.A.R.V.I.S. detecta que necesitas ver el mundo en Ultra HD. Es hora de una mejora de sistema. Y créeme... yo sé de mejoras. ⚡',
  },
  {
    id: 'musk',
    tema: 'musk',
    nombre: 'Elon Musk',
    rol: 'Director de misiones a futuro',
    emoji: '🚀',
    imagen: 'assets/fotos/avatar-musk.jpg',
    audio: null, // sin audio: solo se revela el mensaje escrito
    dice: '',
    video: null,
    frase:
      'Calculamos la trayectoria: el próximo gran lanzamiento no es a Marte, es hacia nuestro futuro juntos. Objetivo de la misión: ver las estrellas con total claridad... y conquistarlas contigo. 🌌',
  },
]

/* ------------------------------------------------------------------
 * 3️⃣  NUESTRA HISTORIA (galería tipo historias de Instagram)
 * ------------------------------------------------------------------
 *  tipo:   'foto' o 'video'
 *  src:    ruta del archivo
 *  poster: (solo videos, opcional) imagen que se ve mientras carga
 *  audio:  (solo fotos, opcional) sonido que acompaña la foto
 *  duracion: (solo fotos, opcional) milisegundos en pantalla; úsalo si el audio es largo
 *  encuadre: (opcional) qué parte se conserva al recortar: 'top', 'center' o 'bottom'
 *  frase:  frase romántica corta (se ve escrita a mano en la Polaroid)
 *  fecha:  (opcional) texto pequeño debajo, ej. "Nuestra primera cita · 2023"
 *
 *  Navegación: tocar derecha = siguiente, izquierda = anterior,
 *  deslizar = cambiar, mantener presionado = pausar.
 *  Agrega o quita tantos elementos como quieras.
 */
export const galeria = {
  titulo: 'Nuestra historia',
  subtitulo: 'Archivo de recuerdos · acceso nivel corazón',
  duracionFoto: 5500, // milisegundos que dura cada foto en pantalla
  botonSiguiente: 'Desbloquear el regalo final',
  botonBloqueado: 'Mira todos los recuerdos para desbloquear el regalo',
  items: [
    {
      tipo: 'video',
      src: 'assets/videos/cuandoNosConocimos.mp4',
      poster: '',
      encuadre: 'top',
      frase: 'Aquí empezó todo ✨',
      fecha: 'El día que te conocí',
    },
    {
      tipo: 'foto',
      src: 'assets/fotos/lo-simple.jpg',
      encuadre: 'bottom',
      frase: 'Contigo hasta lo simple es épico',
      fecha: '',
    },
    {
      tipo: 'foto',
      src: 'assets/fotos/juanpis.jpg',
      encuadre: 'center',
      frase: 'Tu sonrisa, mi superpoder',
      fecha: '',
    },
    {
      tipo: 'foto',
      src: 'assets/fotos/cumple.jpg',
      encuadre: 'center',
      frase: 'Gracias por celebrar la vida conmigo',
      fecha: '',
    },
    {
      tipo: 'foto',
      src: 'assets/fotos/corazon.jpg',
      audio: 'assets/audios/enamorarme.wav', // Shrek: "pude volver a enamorarme de ti una vez más"
      duracion: 19000, // lo que dura el audio
      encuadre: 'center',
      frase: 'Y lo mejor todavía no llega…',
      fecha: '',
    },
  ],
}

/* ------------------------------------------------------------------
 * 4️⃣  LA GRAN REVELACIÓN (el regalo)
 * ------------------------------------------------------------------ */
export const revelacion = {
  tituloBloqueado: 'ARCHIVO CLASIFICADO',
  archivo: 'REGALO_FINAL.exe',
  textoBloqueado: 'Nivel de acceso requerido: amor infinito. Verificado ✓',
  botonDesbloquear: 'Desencriptar regalo',

  // Sonido opcional de suspenso (redoble de tambores, etc). null para no usar.
  audioSuspenso: null,

  // Líneas que aparecen mientras "carga" el regalo
  lineasCarga: [
    'Conectando con el servidor del corazón…',
    'Verificando nivel de amor… 100% ✓',
    'Calibrando sensores ópticos…',
    'Preparando mejora de sistema visual…',
    'Acceso concedido.',
  ],

  mensajePrevio:
    'Yo sé perfectamente que tú puedes comprarte esto por tu cuenta, pero quería que este fuera un regalo especial de mi parte para ti, porque te amo y quiero que veas bien.',
  botonVerRegalo: 'Ver mi regalo 🎁',

  voucher: {
    encabezado: 'PASE VIP',
    titulo: 'Orden Médica del Futuro',
    codigo: 'VISION-HD-2412',
    vigencia: 'Hasta que veas el mundo en 4K',
    emitidoPor: 'Departamento de Amor y Cuidados',
    examenes: [
      {
        nombre: 'Examen de Córnea',
        detalle: 'Estudio de la forma y el grosor de tu córnea',
      },
      {
        nombre: 'Consulta de Oftalmología',
        detalle: 'Evaluación médica completa de tus ojos',
      },
      {
        nombre: 'Consulta de Optometría',
        detalle: 'Medición precisa de tu visión',
      },
    ],
  },

  mensajeApoyo: {
    titulo: 'Este es el primer paso',
    texto:
      'Estos exámenes son el primer paso para validar si eres candidato para operarte los ojos o no. Sea cual sea el resultado, voy a estar contigo en cada cita, en cada examen y en cada decisión. Vamos juntos en todo este proceso, para que muy pronto puedas ver el mundo con total claridad.',
  },

  botonAceptar: '¡Aceptar mi regalo!',

  final: {
    titulo: '¡Regalo aceptado!',
    texto:
      'Que esta Navidad sea el comienzo de un año en el que veas todo más claro… empezando por lo mucho que te amo.',
    botonRepetir: 'Lanzar más confeti 🎉',
  },
}
