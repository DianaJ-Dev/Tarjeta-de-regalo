import { motion } from 'framer-motion'

const BARRAS = 28
// Alturas pseudo-aleatorias fijas para que la onda tenga "forma de voz"
const PERFIL = Array.from({ length: BARRAS }, (_, i) => 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))

/** Onda de sonido animada (visual, ligera y compatible con iOS) */
export default function OndaSonido({ activa, color = '#22d3ee' }) {
  return (
    <div className="flex h-12 items-center justify-center gap-[3px]" aria-hidden>
      {PERFIL.map((p, i) => (
        <motion.span
          key={i}
          className="w-[4px] rounded-full"
          style={{ backgroundColor: color, boxShadow: activa ? `0 0 8px ${color}` : 'none' }}
          animate={
            activa
              ? { height: [6, 46 * p, 10, 40 * p, 6], opacity: 1 }
              : { height: 4, opacity: 0.35 }
          }
          transition={
            activa
              ? { repeat: Infinity, duration: 0.9 + (i % 5) * 0.12, ease: 'easeInOut', delay: i * 0.03 }
              : { duration: 0.4 }
          }
        />
      ))}
    </div>
  )
}
