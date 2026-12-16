import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import FondoNieve from './components/FondoNieve'
import BarraHUD from './components/BarraHUD'
import Bienvenida from './components/Bienvenida'
import CajaAudios from './components/CajaAudios'
import Galeria from './components/Galeria'
import Revelacion from './components/Revelacion'
import { config } from './data/contenido'
import { setMusicaActiva, vigilarVisibilidad } from './lib/audio'

const PASOS = ['Inicio', 'Mensajes', 'Historia', 'Regalo']

// Solo en desarrollo (npm run dev): abre directo una sección con ?paso=0..3
const pasoInicial = () => {
  if (!import.meta.env.DEV) return 0
  const n = Number(new URLSearchParams(location.search).get('paso'))
  return n >= 0 && n < PASOS.length ? n : 0
}

export default function App() {
  const [paso, setPaso] = useState(pasoInicial)
  const [musicaOn, setMusicaOn] = useState(true)

  // Progreso de los mensajes: vive aquí para no perderse al cambiar de sección
  const [escuchados, setEscuchados] = useState(() => new Set())
  const [liberados, setLiberados] = useState(0)
  const [historiaVista, setHistoriaVista] = useState(false)
  const [maxPaso, setMaxPaso] = useState(paso) // sección más avanzada que ya visitó
  const pasoRef = useRef(paso)
  const maxRef = useRef(paso)

  useEffect(() => vigilarVisibilidad(), [])

  const mostrar = useCallback((n) => {
    pasoRef.current = n
    maxRef.current = Math.max(maxRef.current, n)
    setMaxPaso(maxRef.current)
    setPaso(n)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const irA = useCallback(
    (n) => {
      if (n === pasoRef.current) return
      history.pushState({ paso: n }, '')
      mostrar(n)
    },
    [mostrar],
  )
  const avanzar = useCallback(() => irA(Math.min(pasoRef.current + 1, PASOS.length - 1)), [irA])

  // Botón "atrás" del celular: vuelve a la sección anterior en vez de salir de la tarjeta
  useEffect(() => {
    history.replaceState({ paso: pasoRef.current }, '')
    const alVolver = (e) => mostrar(Math.min(e.state?.paso ?? 0, maxRef.current))
    window.addEventListener('popstate', alVolver)
    return () => window.removeEventListener('popstate', alVolver)
  }, [mostrar])

  const alternarMusica = () => {
    setMusicaActiva(!musicaOn)
    setMusicaOn(!musicaOn)
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden font-sans text-white">
      <FondoNieve />

      {paso > 0 && (
        <BarraHUD
          paso={paso}
          pasos={PASOS}
          maxPaso={maxPaso}
          onIr={irA}
          musicaOn={musicaOn}
          onToggleMusica={alternarMusica}
          mostrarMusica={!!config.musicaFondo?.src}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.main
          key={paso}
          initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -40, filter: 'blur(10px)' }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="relative z-10"
        >
          {paso === 0 && <Bienvenida onIniciar={avanzar} musicaOn={musicaOn} />}
          {paso === 1 && (
            <CajaAudios
              onSiguiente={avanzar}
              escuchados={escuchados}
              setEscuchados={setEscuchados}
              liberados={liberados}
              setLiberados={setLiberados}
            />
          )}
          {paso === 2 && <Galeria onSiguiente={avanzar} vistoTodo={historiaVista} setVistoTodo={setHistoriaVista} />}
          {paso === 3 && <Revelacion />}
        </motion.main>
      </AnimatePresence>
    </div>
  )
}
