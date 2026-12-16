import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Fingerprint, Gift, ShieldCheck } from 'lucide-react'
import { bienvenida, config } from '../data/contenido'
import { iniciarMusica, vibrar } from '../lib/audio'
import { Esquinas, Etiqueta } from './hud'

const R = 88
const CIRC = 2 * Math.PI * R

export default function Bienvenida({ onIniciar, musicaOn = true }) {
  const [estado, setEstado] = useState('espera') // espera | escaneando | ok

  // Secuencia: escanear -> confirmado -> pasar a la siguiente pantalla
  useEffect(() => {
    if (estado === 'escaneando') {
      const t = setTimeout(() => {
        setEstado('ok')
        if (config.vibracion) vibrar([40, 60, 40])
      }, 2300)
      return () => clearTimeout(t)
    }
    if (estado === 'ok') {
      const t = setTimeout(onIniciar, 1500)
      return () => clearTimeout(t)
    }
  }, [estado, onIniciar])

  const tocar = () => {
    if (estado !== 'espera') return
    // ⚠️ Debe ocurrir dentro del toque: así iOS/Android permiten el audio
    if (musicaOn && config.musicaFondo?.src) iniciarMusica(config.musicaFondo.src, config.musicaFondo.volumen)
    if (config.vibracion) vibrar(30)
    setEstado('escaneando')
  }

  const color = estado === 'ok' ? '#34d399' : '#22d3ee'

  return (
    <section className="seguro-arriba seguro-abajo flex min-h-dvh flex-col items-center justify-between px-6 text-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="pt-6">
        <Etiqueta>{bienvenida.etiquetaSistema}</Etiqueta>
        <div className="mt-2 flex items-center justify-center gap-2 text-[10px] text-slate-500">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
          <span className="font-hud tracking-widest">SISTEMA EN LÍNEA</span>
        </div>
      </motion.div>

      <div className="flex flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="font-hud text-3xl leading-tight font-black text-white texto-glow"
        >
          {bienvenida.titulo}
        </motion.h1>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-2 flex gap-2 text-2xl"
        >
          🎄 <Gift className="size-7 text-navidad" /> ✨
        </motion.div>

        {/* Escáner de huella */}
        <motion.button
          onClick={tocar}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', delay: 0.5, bounce: 0.4 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Iniciar"
          className="relative mt-10 grid size-60 place-items-center"
        >
          {/* Anillos giratorios */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}
            className="absolute inset-0 rounded-full border border-dashed border-cian/40"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 9, ease: 'linear' }}
            className="absolute inset-4 rounded-full border-2 border-transparent border-t-cian/70 border-b-red-500/60"
          />
          {/* Pulso de invitación */}
          {estado === 'espera' && (
            <motion.div
              animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="absolute inset-10 rounded-full border-2 border-cian"
            />
          )}
          {/* Anillo de progreso */}
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
            <motion.circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              initial={{ strokeDashoffset: CIRC }}
              animate={{ strokeDashoffset: estado === 'espera' ? CIRC : 0 }}
              transition={{ duration: estado === 'escaneando' ? 2.2 : 0.3, ease: 'easeInOut' }}
              style={{ filter: `drop-shadow(0 0 6px ${color})` }}
            />
          </svg>

          {/* Núcleo con huella */}
          <div
            className="relative grid size-32 place-items-center overflow-hidden rounded-full border bg-slate-950/70 backdrop-blur"
            style={{ borderColor: color, boxShadow: `0 0 40px ${color}55, inset 0 0 30px ${color}33` }}
          >
            <AnimatePresence mode="wait">
              {estado === 'ok' ? (
                <motion.div key="ok" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}>
                  <ShieldCheck className="size-16 text-emerald-400" strokeWidth={1.5} />
                </motion.div>
              ) : (
                <motion.div key="huella" exit={{ scale: 0 }}>
                  <Fingerprint className="size-20 text-cian" strokeWidth={1.2} />
                </motion.div>
              )}
            </AnimatePresence>
            {/* Línea de escaneo */}
            {estado === 'escaneando' && (
              <motion.div
                initial={{ top: '0%' }}
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
                className="absolute inset-x-0 h-0.5 bg-cian shadow-[0_0_14px_4px_rgba(34,211,238,0.7)]"
              />
            )}
            <Esquinas color={color} tam={12} />
          </div>
        </motion.button>

        <AnimatePresence mode="wait">
          <motion.p
            key={estado}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`mt-8 font-hud text-xs tracking-widest ${estado === 'ok' ? 'text-emerald-400' : 'text-cian'}`}
          >
            {bienvenida.estados[estado]}
          </motion.p>
        </AnimatePresence>
      </div>

      <motion.p
        animate={estado === 'espera' ? { opacity: [0.5, 1, 0.5] } : { opacity: 0 }}
        transition={{ repeat: Infinity, duration: 2.2 }}
        className="pb-4 text-base text-slate-200"
      >
        👆 {bienvenida.subtitulo}
      </motion.p>
    </section>
  )
}
