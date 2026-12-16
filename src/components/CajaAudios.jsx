import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronRight, Cpu, Heart, Layers, Lock, MailOpen, Pause, Play, Rocket, Trophy } from 'lucide-react'
import { personajes, seccionAudios, config } from '../data/contenido'
import { detenerVoz, pausarMusicaTemporal, reanudarMusica, reproducirVoz, vibrar } from '../lib/audio'
import { ruta } from '../lib/ruta'
import { useMaquinaEscribir } from '../lib/useMaquinaEscribir'
import OndaSonido from './OndaSonido'
import { BotonPrincipal, Esquinas, TituloSeccion } from './hud'

const VELOCIDAD_FRASE = 24 // ms por letra

/** Estilo visual de cada personaje */
const TEMAS = {
  messi: {
    fondo: 'bg-linear-to-br from-sky-400/25 via-white/5 to-sky-600/25',
    borde: 'border-sky-300/50',
    acento: '#7dd3fc',
    Icono: Trophy,
    etiqueta: 'MODO CAMPEÓN · 10',
    texto: 'text-sky-200',
    franjas: true,
  },
  shrek: {
    fondo: 'bg-linear-to-br from-lime-500/25 via-emerald-900/20 to-green-950/40',
    borde: 'border-lime-400/50',
    acento: '#a3e635',
    Icono: Layers,
    etiqueta: 'DESDE EL PANTANO',
    texto: 'text-lime-200',
  },
  stark: {
    fondo: 'bg-linear-to-br from-red-700/35 via-amber-500/10 to-red-950/50',
    borde: 'border-red-400/60',
    acento: '#fbbf24',
    Icono: Cpu,
    etiqueta: 'HUD MK-85 · ONLINE',
    texto: 'text-amber-200',
    hud: true,
  },
  musk: {
    fondo: 'bg-linear-to-br from-slate-300/10 via-slate-900/60 to-black',
    borde: 'border-slate-300/40',
    acento: '#e2e8f0',
    Icono: Rocket,
    etiqueta: 'MISIÓN: FUTURO',
    texto: 'text-slate-200',
    estrellas: true,
  },
}

function Avatar({ personaje, tema, sonando }) {
  const [fallo, setFallo] = useState(!personaje.imagen)
  return (
    <div className="relative size-16 shrink-0">
      {sonando && (
        <motion.span
          className="absolute inset-0 rounded-2xl"
          style={{ border: `2px solid ${tema.acento}` }}
          animate={{ scale: [1, 1.3], opacity: [0.8, 0] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        />
      )}
      <div
        className="relative grid size-16 place-items-center overflow-hidden rounded-2xl border bg-black/40 text-3xl"
        style={{ borderColor: tema.acento }}
      >
        {fallo ? (
          <span>{personaje.emoji}</span>
        ) : (
          <img
            src={ruta(personaje.imagen)}
            alt={personaje.nombre}
            onError={() => setFallo(true)}
            className="size-full object-cover"
            draggable={false}
          />
        )}
      </div>
    </div>
  )
}

function Frase({ texto, color, activo }) {
  const { visible, terminado } = useMaquinaEscribir(texto, { velocidad: VELOCIDAD_FRASE, activo })
  return (
    <p className="min-h-[4.5rem] text-[15px] leading-relaxed text-white">
      {visible}
      {!terminado && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ repeat: Infinity, duration: 0.6 }}
          className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5"
          style={{ backgroundColor: color }}
        />
      )}
    </p>
  )
}

/** Tarjeta de un mensaje que todavía no se puede abrir */
function TarjetaBloqueada({ indice, esSiguiente, espera }) {
  const [sacudida, setSacudida] = useState(0)
  return (
    <motion.button
      type="button"
      aria-disabled="true"
      onClick={() => {
        if (config.vibracion) vibrar([20, 40, 20])
        setSacudida((n) => n + 1)
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: esSiguiente ? 1 : 0.55, y: 0 }}
      transition={{ delay: 0.12 * indice }}
      className="block w-full rounded-3xl border border-dashed border-white/20 bg-white/5 text-left"
    >
      <motion.div
        key={sacudida}
        animate={sacudida ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-4 p-4"
      >
        <div className="grid size-16 shrink-0 place-items-center rounded-2xl border border-white/15 bg-black/40">
          <Lock className="size-6 text-slate-400" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-hud text-[9px] tracking-[0.2em] text-slate-400">TRANSMISIÓN {indice + 1}</p>
          <h3 className="mt-0.5 font-hud text-base font-bold text-slate-200">{seccionAudios.bloqueadoTitulo}</h3>
          <p className="text-xs text-slate-400">{(esSiguiente && espera) || seccionAudios.bloqueadoTexto}</p>
        </div>
      </motion.div>
    </motion.button>
  )
}

function TarjetaPersonaje({ personaje, activo, sonando, sinAudio, escuchado, onTocar, indice, usaVideo, refVideo, onVideoFin, onVideoError }) {
  const tema = TEMAS[personaje.tema] ?? TEMAS.stark
  const { Icono } = tema

  return (
    <motion.article
      layout
      initial={{ opacity: 0, x: indice % 2 ? 40 : -40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.15 * indice, type: 'spring', bounce: 0.3 }}
      className={`relative overflow-hidden rounded-3xl border ${tema.borde} ${tema.fondo} backdrop-blur-md`}
      style={{ boxShadow: activo ? `0 0 34px ${tema.acento}40` : 'none' }}
    >
      {/* Decoraciones por tema */}
      {tema.franjas && (
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background:repeating-linear-gradient(90deg,#fff_0_22px,transparent_22px_44px)]" />
      )}
      {tema.estrellas && (
        <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(1px_1px_at_20%_30%,#fff,transparent),radial-gradient(1px_1px_at_70%_20%,#fff,transparent),radial-gradient(1.5px_1.5px_at_85%_70%,#fff,transparent),radial-gradient(1px_1px_at_40%_80%,#fff,transparent)]" />
      )}
      {tema.hud && <Esquinas color={tema.acento} tam={16} />}

      <button onClick={onTocar} className="relative flex w-full items-center gap-4 p-4 text-left">
        <Avatar personaje={personaje} tema={tema} sonando={sonando} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 font-hud text-[9px] tracking-[0.2em]" style={{ color: tema.acento }}>
            <Icono className="size-3" /> {tema.etiqueta}
          </p>
          <h3 className="mt-0.5 truncate font-hud text-base font-bold text-white">{personaje.nombre}</h3>
          <p className={`truncate text-xs ${tema.texto} opacity-80`}>{personaje.rol}</p>
        </div>
        <div className="relative">
          <motion.div
            whileTap={{ scale: 0.85 }}
            className="grid size-12 place-items-center rounded-full text-slate-950"
            style={{ backgroundColor: tema.acento, boxShadow: `0 0 18px ${tema.acento}90` }}
          >
            {!personaje.audio && !usaVideo ? <MailOpen className="size-5" /> : sonando ? <Pause className="size-5" fill="currentColor" /> : <Play className="ml-0.5 size-5" fill="currentColor" />}
          </motion.div>
          {escuchado && !sonando && (
            <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-emerald-400 text-slate-950">
              <Check className="size-3" strokeWidth={3} />
            </span>
          )}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {activo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden"
          >
            <div className="px-5 pb-5">
              <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
                {usaVideo ? (
                  <video
                    ref={refVideo}
                    src={ruta(personaje.video)}
                    playsInline
                    preload="auto"
                    onEnded={onVideoFin}
                    onError={onVideoError}
                    className="max-h-[60dvh] w-full rounded-xl bg-black object-contain"
                  />
                ) : personaje.audio ? (
                  <>
                    <OndaSonido activa={sonando} color={tema.acento} />
                    {personaje.dice && (
                      <p className="mt-1 text-center text-sm text-slate-300 italic">“{personaje.dice}”</p>
                    )}
                  </>
                ) : null}
                {/* Tu mensaje se revela cuando termina el audio */}
                {escuchado && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={personaje.audio || usaVideo ? 'mt-4 border-t border-white/15 pt-4' : ''}
                  >
                    <p className="mb-2 flex items-center gap-1.5 font-hud text-[10px] tracking-[0.15em]" style={{ color: tema.acento }}>
                      <Heart className="size-3.5" fill="currentColor" /> {seccionAudios.etiquetaMensaje}
                    </p>
                    <Frase texto={personaje.frase} color={tema.acento} activo={activo} />
                  </motion.div>
                )}
                {sinAudio && (
                  <p className="mt-2 font-hud text-[9px] tracking-widest text-slate-400">
                    AUDIO PENDIENTE · agrega {personaje.audio}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}

export default function CajaAudios({ onSiguiente, escuchados, setEscuchados, liberados, setLiberados }) {
  const [activo, setActivo] = useState(null)
  const [sonando, setSonando] = useState(null)
  const [sinAudio, setSinAudio] = useState({})
  const [cuenta, setCuenta] = useState(null) // segundos que faltan para desbloquear el siguiente
  const [videoFallo, setVideoFallo] = useState({})
  const simulacion = useRef(null)
  const videos = useRef({}) // elementos <video> por personaje

  const pausarVideos = () => Object.values(videos.current).forEach((v) => v?.pause())
  const terminar = (p) => setSonando((id) => (id === p.id ? null : id))
  // Terminó de escucharse: revela el mensaje (el siguiente se desbloquea tras el tiempo de lectura)
  const completar = (p) => {
    terminar(p)
    if (config.vibracion) vibrar([30, 50, 30])
    setEscuchados((s) => new Set(s).add(p.id))
  }

  // Si cambia de app o de pestaña, se detiene el clip
  useEffect(() => {
    const alOcultar = () => {
      if (!document.hidden) return
      pausarVideos()
      setSonando(null)
    }
    document.addEventListener('visibilitychange', alOcultar)
    return () => document.removeEventListener('visibilitychange', alOcultar)
  }, [])

  useEffect(
    () => () => {
      clearTimeout(simulacion.current)
      detenerVoz()
      reanudarMusica()
    },
    [],
  )

  const tocar = (p) => {
    if (config.vibracion) vibrar(20)
    clearTimeout(simulacion.current)
    pausarVideos()

    if (sonando === p.id) {
      detenerVoz()
      reanudarMusica()
      setSonando(null)
      return
    }

    // Personaje sin audio ni video: se revela directamente el mensaje
    if (!p.audio && !(p.video && !videoFallo[p.id])) {
      detenerVoz()
      reanudarMusica()
      setSonando(null)
      setActivo(p.id)
      completar(p)
      return
    }

    // flushSync: el <video> debe existir ya, para darle play dentro del mismo toque (iPhone)
    flushSync(() => {
      setActivo(p.id)
      setSonando(p.id)
    })
    const v = videos.current[p.id]
    if (p.video && !videoFallo[p.id] && v) {
      detenerVoz()
      pausarMusicaTemporal()
      v.play().catch((err) => {
        if (err?.name !== 'NotAllowedError') return // los archivos dañados los maneja onError
        terminar(p)
        reanudarMusica()
      })
      return
    }
    sonarAudio(p)
  }

  const sonarAudio = (p) => {
    reproducirVoz(p.audio, {
      onEnd: () => completar(p),
      onError: () => {
        // Si el audio falta o falla, simulamos la "transmisión" para que nadie se quede atascado
        setSinAudio((s) => ({ ...s, [p.id]: true }))
        simulacion.current = setTimeout(() => completar(p), 3000)
      },
    })
  }

  const total = personajes.length
  const completo = liberados >= total

  // Tiempo de lectura: espera a que la frase termine de escribirse y cuenta los segundos
  const actual = personajes[liberados]
  const leyendo = !!actual && escuchados.has(actual.id)
  useEffect(() => {
    if (!leyendo) return
    let faltan = seccionAudios.segundosLectura ?? 5
    let reloj
    const inicio = setTimeout(() => {
      const tic = () => {
        if (faltan <= 0) {
          setCuenta(null)
          setLiberados((n) => n + 1)
          if (config.vibracion) vibrar(40)
          return
        }
        setCuenta(faltan)
        faltan--
        reloj = setTimeout(tic, 1000)
      }
      tic()
    }, Array.from(actual.frase).length * VELOCIDAD_FRASE)
    return () => {
      clearTimeout(inicio)
      clearTimeout(reloj)
      setCuenta(null)
    }
  }, [leyendo, actual, setLiberados])
  const espera = !leyendo ? null : cuenta ? `Se desbloquea en ${cuenta}…` : 'Primero lee tu mensaje 💌'

  return (
    <section className="mx-auto max-w-md px-4 pt-24 seguro-abajo">
      <TituloSeccion etiqueta="Canal seguro · cifrado AES-amor" titulo={seccionAudios.titulo} subtitulo={seccionAudios.subtitulo} />

      <div className="space-y-4">
        {personajes.map((p, i) => i > liberados ? (
          <TarjetaBloqueada key={`bloqueada-${p.id}`} indice={i} esSiguiente={i === liberados + 1} espera={espera} />
        ) : (
          <TarjetaPersonaje
            key={p.id}
            indice={i}
            personaje={p}
            activo={activo === p.id}
            sonando={sonando === p.id}
            sinAudio={sinAudio[p.id]}
            escuchado={escuchados.has(p.id)}
            onTocar={() => tocar(p)}
            usaVideo={!!p.video && !videoFallo[p.id]}
            refVideo={(el) => {
              videos.current[p.id] = el
            }}
            onVideoFin={() => {
              completar(p)
              reanudarMusica()
            }}
            onVideoError={() => {
              // Si el clip falta o no es compatible, vuelve al audio + frase
              setVideoFallo((f) => ({ ...f, [p.id]: true }))
              if (sonando === p.id) sonarAudio(p)
            }}
          />
        ))}
      </div>

      <div className="mt-8 mb-3 text-center font-hud text-[10px] tracking-widest text-slate-400">
        MENSAJES ABIERTOS: <span className="text-cian">{escuchados.size}/{total}</span>
      </div>
      {completo ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <BotonPrincipal
            variante="navidad"
            icono={ChevronRight}
            onClick={() => {
              pausarVideos()
              detenerVoz()
              reanudarMusica()
              onSiguiente()
            }}
          >
            {seccionAudios.botonSiguiente}
          </BotonPrincipal>
        </motion.div>
      ) : (
        <p className="flex items-center justify-center gap-2 pb-4 text-sm text-slate-400">
          <Lock className="size-4" /> {(liberados === total - 1 && espera) || seccionAudios.continuarBloqueado}
        </p>
      )}
    </section>
  )
}
