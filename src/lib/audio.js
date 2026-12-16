/**
 * Gestor de audio pensado para móviles (Safari iOS + Chrome Android).
 *
 * - Usa UN solo elemento <audio> para las voces: iOS lo "desbloquea" con el
 *   primer toque del usuario y después permite reutilizarlo.
 * - En iPhone el volumen de <audio> es de solo lectura, por eso en vez de
 *   "bajar" la música mientras habla un personaje, la PAUSAMOS y la
 *   reanudamos al terminar.
 */
import { ruta } from './ruta'

let musica = null
let musicaActiva = false // ¿el usuario quiere música?
let voz = null
let turnoVoz = 0 // evita callbacks de reproducciones anteriores

export function iniciarMusica(src, volumen = 0.35) {
  if (!src) return
  if (!musica) {
    musica = new Audio(ruta(src))
    musica.loop = true
    musica.preload = 'auto'
    musica.volume = volumen
  }
  musicaActiva = true
  musica.play().catch(() => {})
}

export function hayMusica() {
  return !!musica
}

export function setMusicaActiva(activa) {
  musicaActiva = activa
  if (!musica) return
  if (activa) musica.play().catch(() => {})
  else musica.pause()
}

export function pausarMusicaTemporal() {
  musica?.pause()
}

export function reanudarMusica() {
  if (musicaActiva && musica && musica.paused) musica.play().catch(() => {})
}

/** Reproduce un audio de voz. Llamar SIEMPRE dentro de un onClick (requisito móvil). */
export function reproducirVoz(src, { onEnd, onError } = {}) {
  detenerVoz()
  const miTurno = ++turnoVoz
  let terminado = false
  const fin = (cb) => {
    if (terminado || miTurno !== turnoVoz) return
    terminado = true
    reanudarMusica()
    cb?.()
  }

  if (!voz) {
    voz = new Audio()
    voz.preload = 'auto'
  }
  voz.onended = () => fin(onEnd)
  voz.onerror = () => fin(onError)
  voz.src = ruta(src)
  pausarMusicaTemporal()
  const p = voz.play()
  if (p) p.catch((err) => err?.name !== 'AbortError' && fin(onError))
}

export function detenerVoz() {
  turnoVoz++
  if (!voz) return
  voz.onended = null
  voz.onerror = null
  voz.pause()
}

/** Pausa momentánea de la voz (por ejemplo, al mantener presionada una foto) */
export function pausarVoz() {
  voz?.pause()
}
export function continuarVoz() {
  // onended solo existe mientras hay una voz en curso (detenerVoz lo borra)
  if (voz?.onended && voz.paused && !voz.ended) voz.play().catch(() => {})
}

/** Pausa todo si cierra la app / cambia de pestaña, y reanuda al volver. */
export function vigilarVisibilidad() {
  const handler = () => {
    if (document.hidden) {
      musica?.pause()
      detenerVoz()
    } else {
      reanudarMusica()
    }
  }
  document.addEventListener('visibilitychange', handler)
  return () => document.removeEventListener('visibilitychange', handler)
}

export function vibrar(patron = 30) {
  try {
    navigator.vibrate?.(patron)
  } catch {
    /* iOS no soporta vibración */
  }
}
