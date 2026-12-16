import { motion } from 'framer-motion'
import { Music2, VolumeX } from 'lucide-react'

/** Barra superior: progreso de la historia + botón de música */
export default function BarraHUD({ paso, pasos, maxPaso, onIr, musicaOn, onToggleMusica, mostrarMusica }) {
  return (
    <div className="seguro-arriba fixed inset-x-0 top-0 z-40 bg-linear-to-b from-noche via-noche/85 to-transparent px-4 pb-4">
      <div className="mx-auto flex max-w-md items-center gap-3">
        <div className="flex flex-1 gap-1.5">
          {pasos.map((nombre, i) => (
            <button
              key={nombre}
              type="button"
              disabled={i > maxPaso}
              onClick={() => onIr(i)}
              aria-label={`Ir a ${nombre}`}
              aria-current={i === paso ? 'step' : undefined}
              className="min-w-0 flex-1 py-3 text-left disabled:cursor-default"
            >
              <div className="h-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full bg-cian shadow-[0_0_8px_#22d3ee]"
                  initial={false}
                  animate={{ width: i <= maxPaso ? '100%' : '0%', opacity: i <= paso ? 1 : 0.4 }}
                  transition={{ duration: 0.6 }}
                />
              </div>
              <p
                className={`mt-1 truncate font-hud text-[8px] tracking-widest uppercase ${
                  i === paso ? 'text-cian' : i <= maxPaso ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {nombre}
              </p>
            </button>
          ))}
        </div>
        {mostrarMusica && (
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={onToggleMusica}
            aria-label={musicaOn ? 'Silenciar música' : 'Activar música'}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-cian/40 bg-cian/10 text-cian"
          >
            {musicaOn ? <Music2 className="size-4" /> : <VolumeX className="size-4" />}
          </motion.button>
        )}
      </div>
    </div>
  )
}
