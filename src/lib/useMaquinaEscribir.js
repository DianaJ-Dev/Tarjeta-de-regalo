import { useEffect, useState } from 'react'

/** Efecto máquina de escribir. Seguro con emojis (usa Array.from). */
export function useMaquinaEscribir(texto, { velocidad = 32, activo = true } = {}) {
  const letras = Array.from(texto || '')
  const [n, setN] = useState(0)

  useEffect(() => {
    setN(0)
    if (!activo) return
    let i = 0
    const id = setInterval(() => {
      i++
      setN(i)
      if (i >= letras.length) clearInterval(id)
    }, velocidad)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto, activo, velocidad])

  return { visible: letras.slice(0, n).join(''), terminado: n >= letras.length }
}
