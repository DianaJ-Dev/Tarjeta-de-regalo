import { useMemo } from 'react'

/** Fondo: degradado nocturno + rejilla HUD + nieve cayendo (CSS puro, ligero en móviles) */
export default function FondoNieve({ cantidad = 38 }) {
  const copos = useMemo(
    () =>
      Array.from({ length: cantidad }, (_, i) => {
        const tam = Math.random() * 3.5 + 1.5
        return {
          id: i,
          left: `${Math.random() * 100}%`,
          width: tam,
          height: tam,
          opacity: Math.random() * 0.6 + 0.25,
          animationDuration: `${Math.random() * 10 + 9}s`,
          animationDelay: `-${Math.random() * 18}s`,
          '--deriva': `${Math.random() * 60 - 30}px`,
          filter: tam > 4 ? 'blur(1px)' : 'none',
        }
      }),
    [cantidad],
  )

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#0b2545_0%,#040915_55%)]" />
      <div className="absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 size-80 rounded-full bg-red-600/10 blur-3xl" />
      <div className="absolute inset-0 rejilla" />
      {copos.map(({ id, ...style }) => (
        <span key={id} className="copo" style={style} />
      ))}
    </div>
  )
}
