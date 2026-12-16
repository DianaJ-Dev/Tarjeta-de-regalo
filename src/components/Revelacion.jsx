import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Eye, Glasses, Heart, HeartHandshake, Lock, ScanEye, Sparkles, Unlock } from 'lucide-react'
import { config, revelacion } from '../data/contenido'
import { detenerVoz, reanudarMusica, reproducirVoz, vibrar } from '../lib/audio'
import { BotonPrincipal, Esquinas, Etiqueta } from './hud'

const ICONOS_EXAMEN = [ScanEye, Eye, Glasses]
const DURACION_CARGA = 4800

/* ---------------- Confeti + corazones ---------------- */
function lanzarCelebracion() {
  const colores = ['#ef4444', '#fbbf24', '#22d3ee', '#ffffff', '#f472b6', '#34d399']
  let corazon
  try {
    corazon = confetti.shapeFromText({ text: '❤️', scalar: 2 })
  } catch {
    corazon = null
  }
  const formas = corazon ? ['square', 'circle', corazon] : ['square', 'circle']

  confetti({ particleCount: 140, spread: 100, startVelocity: 55, origin: { y: 0.65 }, colors: colores, shapes: formas, scalar: 1.1 })

  const fin = Date.now() + 2600
  ;(function rafaga() {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0, y: 0.75 }, colors: colores, shapes: formas })
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1, y: 0.75 }, colors: colores, shapes: formas })
    if (Date.now() < fin) requestAnimationFrame(rafaga)
  })()

  if (corazon) {
    setTimeout(() => confetti({ particleCount: 40, spread: 160, origin: { y: 0.3 }, shapes: [corazon], scalar: 2.6, gravity: 0.6, ticks: 260 }), 700)
  }
  if (config.vibracion) vibrar([60, 40, 60, 40, 120])
}

/** Corazones flotando hacia arriba (Framer Motion) */
function LluviaCorazones({ disparo }) {
  const corazones = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: `${disparo}-${i}`,
        x: Math.random() * 100,
        tam: Math.random() * 22 + 14,
        dur: Math.random() * 2.5 + 3.5,
        delay: Math.random() * 1.5,
        giro: Math.random() * 60 - 30,
      })),
    [disparo],
  )
  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {corazones.map((c) => (
        <motion.div
          key={c.id}
          initial={{ y: '110vh', opacity: 0, rotate: 0 }}
          animate={{ y: '-15vh', opacity: [0, 1, 1, 0], rotate: c.giro }}
          transition={{ duration: c.dur, delay: c.delay, ease: 'easeOut' }}
          className="absolute"
          style={{ left: `${c.x}%` }}
        >
          <Heart style={{ width: c.tam, height: c.tam }} className="fill-red-500 text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
        </motion.div>
      ))}
    </div>
  )
}

/* ---------------- Fase 1: archivo bloqueado ---------------- */
function Bloqueado({ onDesbloquear }) {
  return (
    <motion.div key="bloqueado" exit={{ opacity: 0, scale: 0.9 }} className="flex min-h-[75dvh] flex-col items-center justify-center text-center">
      <Etiqueta className="mb-6">Archivo final detectado</Etiqueta>
      <motion.div
        animate={{ scale: [1, 1.06, 1], rotate: [0, -3, 3, 0] }}
        transition={{ repeat: Infinity, duration: 2.4 }}
        className="relative grid size-40 place-items-center rounded-3xl border border-red-500/50 bg-red-950/30 shadow-[0_0_50px_rgba(239,68,68,0.35)]"
      >
        <Esquinas color="#ef4444" tam={18} />
        <Lock className="size-16 text-red-400" strokeWidth={1.5} />
      </motion.div>
      <h2 className="mt-8 font-hud text-2xl font-black tracking-wider text-red-400">{revelacion.tituloBloqueado}</h2>
      <p className="mt-2 font-mono text-sm text-slate-300">{revelacion.archivo}</p>
      <p className="mt-4 max-w-xs text-sm text-slate-400">{revelacion.textoBloqueado}</p>
      <div className="mt-10 w-full">
        <BotonPrincipal variante="navidad" icono={Unlock} onClick={onDesbloquear}>
          {revelacion.botonDesbloquear}
        </BotonPrincipal>
      </div>
    </motion.div>
  )
}

/* ---------------- Fase 2: desencriptando (suspenso) ---------------- */
function Desencriptando({ onListo }) {
  const [pct, setPct] = useState(0)
  const lineas = revelacion.lineasCarga

  useEffect(() => {
    const inicio = performance.now()
    let raf
    let fin
    const tick = (t) => {
      const p = Math.min((t - inicio) / DURACION_CARGA, 1)
      // Curva con "tropiezos" para dar suspenso
      setPct(Math.floor(100 * (p < 0.7 ? p * 1.1 : 0.77 + (p - 0.7) * 0.766)))
      if (p < 1) raf = requestAnimationFrame(tick)
      else fin = setTimeout(onListo, 700)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(fin)
    }
  }, [onListo])

  const visibles = Math.min(lineas.length, Math.floor((pct / 100) * lineas.length) + 1)

  return (
    <motion.div key="cargando" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.1, filter: 'blur(8px)' }} className="flex min-h-[75dvh] flex-col items-center justify-center">
      <div className="relative grid size-48 place-items-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }} className="absolute inset-0 rounded-full border-4 border-transparent border-t-cian border-r-cian/40" />
        <motion.div animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }} className="absolute inset-5 rounded-full border-2 border-transparent border-b-red-500 border-l-red-500/40" />
        <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>
          <Heart className="size-14 fill-red-500 text-red-400 drop-shadow-[0_0_14px_rgba(239,68,68,0.9)]" />
        </motion.div>
      </div>
      <p className="mt-8 font-hud text-5xl font-black text-white texto-glow">{pct}%</p>
      <div className="mt-6 h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
        <div className="h-full bg-linear-to-r from-cian to-red-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-6 w-full max-w-xs space-y-1.5 font-mono text-[12px]">
        {lineas.slice(0, visibles).map((l, i) => (
          <motion.p key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={i === lineas.length - 1 ? 'text-emerald-400' : 'text-cian/80'}>
            &gt; {l}
          </motion.p>
        ))}
      </div>
    </motion.div>
  )
}

/* ---------------- Fase 3: mensaje emotivo ---------------- */
function MensajePrevio({ onContinuar }) {
  const palabras = revelacion.mensajePrevio.split(' ')
  const retardoBoton = palabras.length * 0.09 + 0.8
  return (
    <motion.div key="mensaje" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -30 }} className="flex min-h-[75dvh] flex-col items-center justify-center text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }}>
        <HeartHandshake className="size-14 text-red-400 drop-shadow-[0_0_14px_rgba(239,68,68,0.7)]" strokeWidth={1.5} />
      </motion.div>
      <div className="relative mt-8 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
        <span className="absolute -top-6 left-4 font-mano text-7xl text-red-400/60">“</span>
        <p className="font-mano text-[28px] leading-snug text-white">
          {palabras.map((p, i) => (
            <motion.span key={i} initial={{ opacity: 0, filter: 'blur(6px)', y: 6 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} transition={{ delay: 0.4 + i * 0.09, duration: 0.5 }} className="inline-block">
              {p}&nbsp;
            </motion.span>
          ))}
        </p>
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: retardoBoton }} className="mt-10 w-full">
        <BotonPrincipal variante="oro" icono={Sparkles} onClick={onContinuar}>
          {revelacion.botonVerRegalo}
        </BotonPrincipal>
      </motion.div>
    </motion.div>
  )
}

/* ---------------- Fase 4: el voucher ---------------- */
function CodigoBarras({ texto }) {
  const barras = useMemo(() => Array.from(texto + texto).map((c, i) => ((c.charCodeAt(0) * (i + 3)) % 4) + 1), [texto])
  return (
    <div className="flex h-10 items-stretch gap-[2px]">
      {barras.map((w, i) => (
        <span key={i} className="bg-slate-900" style={{ width: w }} />
      ))}
    </div>
  )
}

function Voucher({ aceptado, onAceptar }) {
  const v = revelacion.voucher
  return (
    <motion.div key="voucher" className="pb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div initial={{ rotateY: 90, scale: 0.7 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: 'spring', duration: 1.2, bounce: 0.35 }} style={{ transformPerspective: 1000 }}>
        <div className="brillo rounded-3xl bg-linear-to-br from-amber-200 via-yellow-400 to-amber-600 p-[2px] shadow-[0_0_60px_rgba(251,191,36,0.45)]">
          <div className="relative overflow-hidden rounded-[22px] bg-linear-to-br from-slate-950 via-[#0b1a33] to-slate-950">
            {/* Cabecera */}
            <div className="relative border-b border-dashed border-amber-300/40 px-5 pt-5 pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-hud text-[10px] tracking-[0.35em] text-amber-300">★ {v.encabezado} ★</p>
                  <h3 className="mt-1 font-hud text-xl leading-tight font-black text-white texto-glow-oro">{v.titulo}</h3>
                </div>
                <div className="grid size-12 shrink-0 place-items-center rounded-full border border-amber-300/60 bg-amber-300/10">
                  <Eye className="size-6 text-amber-300" />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <p className="font-hud tracking-widest text-slate-500">PACIENTE VIP</p>
                  <p className="font-semibold text-white">{config.nombrePaciente}</p>
                </div>
                <div>
                  <p className="font-hud tracking-widest text-slate-500">CÓDIGO</p>
                  <p className="font-mono font-semibold text-cian">{v.codigo}</p>
                </div>
              </div>
              {/* Muescas de ticket */}
              <span className="absolute -bottom-3 -left-3 size-6 rounded-full bg-noche" />
              <span className="absolute -right-3 -bottom-3 size-6 rounded-full bg-noche" />
            </div>

            {/* Exámenes */}
            <div className="space-y-3 px-5 py-5">
              <p className="font-hud text-[10px] tracking-[0.3em] text-slate-400">VÁLIDO PARA:</p>
              {v.examenes.map((ex, i) => {
                const Icono = ICONOS_EXAMEN[i % ICONOS_EXAMEN.length]
                return (
                  <motion.div key={ex.nombre} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 + i * 0.35, type: 'spring' }} className="flex items-center gap-3 rounded-2xl border border-cian/30 bg-cian/5 p-3">
                    <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-br from-cian to-sky-600 font-hud text-lg font-black text-slate-950">{i + 1}</div>
                    <div className="min-w-0 flex-1">
                      <p className="font-hud text-[13px] leading-tight font-bold text-white">{ex.nombre}</p>
                      <p className="text-[11px] text-slate-400">{ex.detalle}</p>
                    </div>
                    <Icono className="size-5 shrink-0 text-cian" />
                  </motion.div>
                )
              })}
            </div>

            {/* Pie */}
            <div className="flex items-end justify-between gap-3 bg-[#fdfbf6] px-5 py-3">
              <div className="text-[10px] text-slate-600">
                <p>
                  <b>Vigencia:</b> {v.vigencia}
                </p>
                <p>
                  <b>Emitido por:</b> {v.emitidoPor}
                </p>
              </div>
              <CodigoBarras texto={v.codigo} />
            </div>

            {/* Sello */}
            <AnimatePresence>
              {aceptado && (
                <motion.div initial={{ scale: 3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -14 }} transition={{ type: 'spring', bounce: 0.4 }} className="pointer-events-none absolute top-24 right-4 rounded-lg border-4 border-emerald-400 px-3 py-1 font-hud text-lg font-black tracking-widest text-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.6)]">
                  ACEPTADO
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Mensaje de apoyo */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.2 }} className="relative mt-8 overflow-hidden rounded-3xl border border-red-400/30 bg-linear-to-br from-red-500/15 via-rose-500/5 to-amber-400/10 p-5">
        <div className="mb-2 flex items-center gap-2">
          <HeartHandshake className="size-5 text-red-400" />
          <h4 className="font-hud text-sm font-bold tracking-wide text-white">{revelacion.mensajeApoyo.titulo}</h4>
        </div>
        <p className="text-[15px] leading-relaxed text-slate-200">{revelacion.mensajeApoyo.texto}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3 }} className="mt-8">
        {!aceptado && (
          <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>
            <BotonPrincipal variante="navidad" icono={Heart} onClick={onAceptar}>
              {revelacion.botonAceptar}
            </BotonPrincipal>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}

/* ---------------- Fase 5: final ---------------- */
function Final({ onRepetir }) {
  const ref = useRef(null)
  useEffect(() => {
    const t = setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 1200)
    return () => clearTimeout(t)
  }, [])
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="pb-6 text-center">
      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.1 }} className="mx-auto w-fit">
        <Heart className="size-16 fill-red-500 text-red-400 drop-shadow-[0_0_20px_rgba(239,68,68,0.9)]" />
      </motion.div>
      <h2 className="mt-4 font-hud text-3xl font-black text-white texto-glow">{revelacion.final.titulo}</h2>
      <p className="mx-auto mt-4 max-w-sm font-mano text-[26px] leading-snug text-slate-100">{revelacion.final.texto}</p>
      <p className="mt-6 font-mano text-2xl text-amber-300">{config.firma}</p>
      <p className="mt-2 text-3xl">🎄👀✨</p>
      <div className="mt-8">
        <BotonPrincipal variante="oro" icono={Sparkles} onClick={onRepetir}>
          {revelacion.final.botonRepetir}
        </BotonPrincipal>
      </div>
    </motion.div>
  )
}

export default function Revelacion() {
  const [fase, setFase] = useState('bloqueado') // bloqueado | cargando | mensaje | voucher
  const [aceptado, setAceptado] = useState(false)
  const [disparo, setDisparo] = useState(0)
  const alTerminarCarga = useCallback(() => setFase('mensaje'), [])

  // Si sale de esta sección, se corta el sonido de suspenso
  useEffect(
    () => () => {
      detenerVoz()
      reanudarMusica()
    },
    [],
  )

  const desbloquear = () => {
    if (revelacion.audioSuspenso) reproducirVoz(revelacion.audioSuspenso) // dentro del toque (móvil)
    setFase('cargando')
  }

  const celebrar = () => {
    lanzarCelebracion()
    setDisparo((d) => d + 1)
  }

  const aceptar = () => {
    setAceptado(true)
    celebrar()
  }

  return (
    <section className="mx-auto max-w-md px-5 pt-24 seguro-abajo">
      <AnimatePresence mode="wait">
        {fase === 'bloqueado' && <Bloqueado key="b" onDesbloquear={desbloquear} />}
        {fase === 'cargando' && <Desencriptando key="c" onListo={alTerminarCarga} />}
        {fase === 'mensaje' && <MensajePrevio key="m" onContinuar={() => setFase('voucher')} />}
        {fase === 'voucher' && (
          <motion.div key="v">
            <Voucher aceptado={aceptado} onAceptar={aceptar} />
            {aceptado && <Final onRepetir={celebrar} />}
          </motion.div>
        )}
      </AnimatePresence>
      {disparo > 0 && <LluviaCorazones key={disparo} disparo={disparo} />}
    </section>
  )
}
