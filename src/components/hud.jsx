import { motion } from 'framer-motion'
import { vibrar } from '../lib/audio'
import { config } from '../data/contenido'

/** Esquinas tipo visor HUD */
export function Esquinas({ color = '#22d3ee', tam = 14, grosor = 2 }) {
  const base = { position: 'absolute', width: tam, height: tam, borderColor: color }
  const b = `${grosor}px`
  return (
    <>
      <span style={{ ...base, top: 0, left: 0, borderTopWidth: b, borderLeftWidth: b }} />
      <span style={{ ...base, top: 0, right: 0, borderTopWidth: b, borderRightWidth: b }} />
      <span style={{ ...base, bottom: 0, left: 0, borderBottomWidth: b, borderLeftWidth: b }} />
      <span style={{ ...base, bottom: 0, right: 0, borderBottomWidth: b, borderRightWidth: b }} />
    </>
  )
}

/** Etiqueta pequeña estilo sistema */
export function Etiqueta({ children, className = '' }) {
  return (
    <p className={`font-hud text-[10px] tracking-[0.3em] text-cian/80 uppercase ${className}`}>
      {children}
    </p>
  )
}

const VARIANTES = {
  cian: 'from-cyan-400 to-sky-500 text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.45)]',
  navidad: 'from-red-500 to-rose-600 text-white shadow-[0_0_30px_rgba(239,68,68,0.5)]',
  oro: 'from-amber-300 to-yellow-500 text-slate-950 shadow-[0_0_34px_rgba(251,191,36,0.55)]',
}

/** Botón principal con brillo y micro-interacción */
export function BotonPrincipal({ children, onClick, variante = 'cian', className = '', icono: Icono }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.02 }}
      onClick={(e) => {
        if (config.vibracion) vibrar(25)
        onClick?.(e)
      }}
      className={`brillo flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r px-6 py-4 font-hud text-sm font-bold tracking-wider uppercase ${VARIANTES[variante]} ${className}`}
    >
      {children}
      {Icono && <Icono className="size-5" />}
    </motion.button>
  )
}

/** Título de sección */
export function TituloSeccion({ etiqueta, titulo, subtitulo }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mb-6 text-center"
    >
      {etiqueta && <Etiqueta className="mb-2">{etiqueta}</Etiqueta>}
      <h2 className="font-hud text-2xl font-bold text-white texto-glow">{titulo}</h2>
      {subtitulo && <p className="mx-auto mt-2 max-w-xs text-sm text-slate-300">{subtitulo}</p>}
    </motion.header>
  )
}
