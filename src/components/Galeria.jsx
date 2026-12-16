import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useIsPresent } from 'framer-motion'
import { ChevronLeft, ChevronRight, ImageOff, Lock, Pause, Volume2, VolumeX } from 'lucide-react'
import { galeria } from '../data/contenido'
import { continuarVoz, detenerVoz, pausarMusicaTemporal, pausarVoz, reanudarMusica, reproducirVoz } from '../lib/audio'
import { ruta } from '../lib/ruta'
import { BotonPrincipal, TituloSeccion } from './hud'

const INCLINACION = [-2.5, 1.8, -1.2, 2.4, -1.8, 1.2]

function Pendiente({ item }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-linear-to-br from-slate-700 to-slate-900 p-6 text-center">
      <div>
        <ImageOff className="mx-auto mb-2 size-8 text-slate-400" />
        <p className="font-hud text-[10px] tracking-widest text-slate-300">{item.tipo.toUpperCase()} PENDIENTE</p>
        <p className="mt-1 text-xs break-all text-slate-400">public/{item.src}</p>
      </div>
    </div>
  )
}

/** Muestra una foto o un video (con playsInline para iPhone) */
function Medio({ item, videoRef, conSonido, onProgreso, onTerminar, onFallo, pausado }) {
  const [fallo, setFallo] = useState(false)
  const presente = useIsPresent() // false mientras la tarjeta anterior hace su animación de salida
  const local = useRef(null)

  // Solo el medio visible se registra como "video actual"
  useEffect(() => {
    if (!presente || item.tipo !== 'video') return
    videoRef.current = local.current
    return () => {
      if (videoRef.current === local.current) videoRef.current = null
    }
  }, [presente, item, videoRef, fallo])

  // Reproducir / pausar video según estado (y fallback si el navegador bloquea el sonido)
  useEffect(() => {
    const v = local.current
    if (item.tipo !== 'video' || !v || fallo) return
    if (!presente) {
      v.pause()
      return
    }
    v.muted = !conSonido
    if (pausado) {
      v.pause()
      return
    }
    v.play().catch((err) => {
      if (err?.name === 'NotAllowedError' && !v.muted) {
        v.muted = true
        v.play().catch(() => {})
      }
    })
  }, [pausado, conSonido, item, fallo, presente])

  if (fallo) return <Pendiente item={item} />

  if (item.tipo === 'video') {
    return (
      <video
        ref={local}
        src={ruta(item.src)}
        poster={item.poster ? ruta(item.poster) : undefined}
        playsInline
        webkit-playsinline="true"
        muted
        autoPlay
        preload="auto"
        disablePictureInPicture
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          if (presente && v.duration) onProgreso(v.currentTime / v.duration)
        }}
        onEnded={() => presente && onTerminar()}
        onError={() => {
          setFallo(true)
          onFallo()
        }}
        style={{ objectPosition: item.encuadre || 'center' }}
        className="absolute inset-0 size-full object-cover"
      />
    )
  }

  return (
    <img
      src={ruta(item.src)}
      alt={item.frase}
      draggable={false}
      onError={() => setFallo(true)}
      style={{ objectPosition: item.encuadre || 'center' }}
      className="absolute inset-0 size-full object-cover"
    />
  )
}

export default function Galeria({ onSiguiente, vistoTodo, setVistoTodo }) {
  const items = galeria.items
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [progreso, setProgreso] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [conSonido, setConSonido] = useState(false)
  const [audioFoto, setAudioFoto] = useState(false) // ¿suena el audio de la foto?
  const videoRef = useRef(null)
  const transcurrido = useRef(0)
  const toque = useRef({ t: 0, x: 0, y: 0, timer: null })
  const item = items[i]

  const ir = useCallback(
    (n) => {
      if (n >= items.length) return
      if (n < 0) n = 0
      setDir(n >= i ? 1 : -1)
      transcurrido.current = 0
      setProgreso(0)
      setI(n)
    },
    [i, items.length],
  )
  const siguienteRef = useRef(() => {})
  // Se llama cuando un recuerdo termina solo; al terminar el último se desbloquea el regalo
  siguienteRef.current = () => (i + 1 >= items.length ? setVistoTodo(true) : ir(i + 1))

  // Temporizador de fotos (pausable)
  useEffect(() => {
    if (item.tipo !== 'foto' || pausado) return
    const dur = item.duracion || galeria.duracionFoto || 5000
    let raf
    let ultimo = performance.now()
    const tick = (ahora) => {
      transcurrido.current += ahora - ultimo
      ultimo = ahora
      const p = Math.min(transcurrido.current / dur, 1)
      setProgreso(p)
      if (p >= 1) return siguienteRef.current()
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [i, pausado, item.tipo, item.duracion])

  // Música: si hay un video con sonido, pausamos la música de fondo
  useEffect(() => {
    if (item.tipo === 'video' && conSonido) pausarMusicaTemporal()
    else reanudarMusica()
  }, [i, conSonido, item.tipo])
  useEffect(() => () => reanudarMusica(), [])

  // Audio propio de una foto (debe ir después del efecto de la música, porque la pausa)
  const sonarFoto = useCallback((src) => {
    setAudioFoto(true)
    const apagar = () => setAudioFoto(false)
    reproducirVoz(src, { onEnd: apagar, onError: apagar })
  }, [])
  useEffect(() => {
    if (item.tipo !== 'foto' || !item.audio) return
    sonarFoto(item.audio)
    return () => {
      detenerVoz()
      setAudioFoto(false)
    }
  }, [item, sonarFoto])
  useEffect(() => {
    if (pausado) pausarVoz()
    else continuarVoz()
  }, [pausado])

  // Gestos tipo Instagram: tocar lados, deslizar, mantener para pausar
  const alPresionar = (e) => {
    toque.current = { t: Date.now(), x: e.clientX, y: e.clientY, timer: setTimeout(() => setPausado(true), 220) }
  }
  const alSoltar = (e) => {
    const { t, x, y, timer } = toque.current
    clearTimeout(timer)
    setPausado(false)
    if (!t) return
    toque.current.t = 0
    const dx = e.clientX - x
    const dy = e.clientY - y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      dx < 0 ? ir(i + 1) : ir(i - 1)
      return
    }
    if (Date.now() - t < 250) {
      const r = e.currentTarget.getBoundingClientRect()
      e.clientX - r.left < r.width * 0.33 ? ir(i - 1) : ir(i + 1)
    }
  }
  const alCancelar = () => {
    clearTimeout(toque.current.timer)
    toque.current.t = 0
    setPausado(false)
  }

  const alternarSonido = (e) => {
    e.stopPropagation()
    const nuevo = !conSonido
    setConSonido(nuevo)
    // Se hace aquí (dentro del toque) para que iOS permita el sonido
    const v = videoRef.current
    if (v) {
      v.muted = !nuevo
      v.play().catch(() => {})
    }
  }

  const alternarAudioFoto = () => {
    if (audioFoto) {
      detenerVoz()
      reanudarMusica()
      setAudioFoto(false)
    } else sonarFoto(item.audio)
  }

  const rot = INCLINACION[i % INCLINACION.length]

  return (
    <section className="mx-auto max-w-md px-4 pt-24 seguro-abajo">
      <TituloSeccion etiqueta={galeria.subtitulo} titulo={galeria.titulo} />

      {/* Barras de progreso estilo historias */}
      <div className="mb-4 flex gap-1 px-1">
        {items.map((_, n) => (
          <div key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full bg-white"
              style={{ width: n < i ? '100%' : n === i ? `${progreso * 100}%` : '0%' }}
            />
          </div>
        ))}
      </div>

      <div
        className="sin-seleccion relative mx-auto w-[88%] max-w-[340px]"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={alPresionar}
        onPointerUp={alSoltar}
        onPointerCancel={alCancelar}
        onPointerLeave={alCancelar}
        onContextMenu={(e) => e.preventDefault()}
      >
        <AnimatePresence mode="popLayout" custom={dir} initial={false}>
          <motion.div
            key={i}
            custom={dir}
            initial={(d) => ({ x: d * 280, opacity: 0, rotate: d * 12, scale: 0.9 })}
            animate={{ x: 0, opacity: 1, rotate: rot, scale: 1 }}
            exit={(d) => ({ x: -d * 280, opacity: 0, rotate: -d * 12, scale: 0.9 })}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="rounded-sm bg-[#fdfbf6] p-3 pb-4 shadow-[0_25px_60px_rgba(0,0,0,0.6)]"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-slate-800">
              <Medio
                item={item}
                videoRef={videoRef}
                conSonido={conSonido}
                pausado={pausado}
                onProgreso={setProgreso}
                onTerminar={() => siguienteRef.current()}
                // Si el último recuerdo es un video que falla, no dejamos a nadie atascado
                onFallo={() => i === items.length - 1 && setVistoTodo(true)}
              />
              {item.tipo === 'video' && (
                <button
                  onPointerDown={(e) => e.stopPropagation()}
                  onPointerUp={(e) => e.stopPropagation()}
                  onClick={alternarSonido}
                  aria-label={conSonido ? 'Silenciar video' : 'Activar sonido'}
                  className="absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-[11px] text-white backdrop-blur"
                >
                  {conSonido ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
                  {!conSonido && 'Toca para sonido'}
                </button>
              )}
              {item.tipo === 'foto' && item.audio && (
                <button
                  onPointerDown={(e) => e.stopPropagation()}
                  onPointerUp={(e) => e.stopPropagation()}
                  onClick={alternarAudioFoto}
                  aria-label={audioFoto ? 'Silenciar audio' : 'Escuchar audio'}
                  className="absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-[11px] text-white backdrop-blur"
                >
                  {audioFoto ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
                  {!audioFoto && 'Toca para escuchar'}
                </button>
              )}
              <AnimatePresence>
                {pausado && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 grid place-items-center bg-black/30"
                  >
                    <Pause className="size-10 text-white/90" fill="currentColor" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <p className="mt-3 text-center font-mano text-[26px] leading-tight text-slate-800">{item.frase}</p>
            {item.fecha && <p className="mt-0.5 text-center text-[11px] text-slate-500">{item.fecha}</p>}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => ir(i - 1)}
          disabled={i === 0}
          aria-label="Recuerdo anterior"
          className="grid size-11 place-items-center rounded-full border border-cian/40 bg-cian/10 text-cian disabled:opacity-25"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p className="min-w-14 text-center font-hud text-xs tracking-widest text-slate-300">
          {i + 1} / {items.length}
        </p>
        <button
          type="button"
          onClick={() => ir(i + 1)}
          disabled={i === items.length - 1}
          aria-label="Recuerdo siguiente"
          className="grid size-11 place-items-center rounded-full border border-cian/40 bg-cian/10 text-cian disabled:opacity-25"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-slate-400">Mantén presionada la foto para pausar</p>

      {vistoTodo ? (
        <motion.div className="mt-5" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring' }}>
          <BotonPrincipal variante="navidad" icono={ChevronRight} onClick={onSiguiente}>
            {galeria.botonSiguiente}
          </BotonPrincipal>
        </motion.div>
      ) : (
        <p className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/5 px-4 py-4 text-center text-sm text-slate-300">
          <Lock className="size-4 shrink-0" /> {galeria.botonBloqueado}
        </p>
      )}
    </section>
  )
}
