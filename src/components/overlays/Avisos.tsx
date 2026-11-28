import { Info, Megaphone, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEmissora } from '../../state/Emissora'
import { Icone } from '../ui/Icone'

/** Tarjas de aviso (conquistas, plantões e notas), no estilo "lower third". */
export function Avisos() {
  const { avisos, dispensarAviso } = useEmissora()

  return (
    <div className="pointer-events-none fixed bottom-14 left-3 right-3 z-[80] flex flex-col items-start gap-2 md:bottom-16 md:left-6 md:right-auto md:w-[min(30rem,calc(100vw-3rem))]" aria-live="polite">
      <AnimatePresence initial={false}>
        {avisos.map((a) => (
          <motion.div
            key={a.id}
            layout
            initial={{ x: -60, opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
            animate={{ x: 0, opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
            exit={{ x: -30, opacity: 0, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="pointer-events-auto flex w-full items-stretch shadow-[6px_6px_0_rgb(0_0_0/0.25)]"
          >
            <div
              className={`flex w-12 shrink-0 items-center justify-center ${
                a.tipo === 'conquista' ? 'bg-[var(--color-tarja)] text-[var(--color-tinta)]' : a.tipo === 'plantao' ? 'bg-[var(--color-sinal)] text-white' : 'bg-[var(--color-tinta)] text-white'
              }`}
            >
              {a.tipo === 'conquista' ? (
                <Icone nome={a.icone} className="h-6 w-6" />
              ) : a.tipo === 'plantao' ? (
                <Megaphone className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Info className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div className={`min-w-0 flex-1 px-3 py-2 ${a.tipo === 'conquista' ? 'bg-[var(--color-tinta)] text-white' : 'bg-[#fbf8f1] text-[#1c1b19]'}`}>
              <p className={`rotulo text-[0.6rem] ${a.tipo === 'conquista' ? 'text-[var(--color-tarja)]' : 'text-[var(--color-sinal)]'}`}>{a.chapeu}</p>
              <p className="manchete-media text-lg leading-tight">{a.titulo}</p>
              {a.texto && <p className="mt-0.5 text-sm leading-snug opacity-75">{a.texto}</p>}
            </div>
            <button
              type="button"
              onClick={() => dispensarAviso(a.id)}
              className={`shrink-0 px-2 ${a.tipo === 'conquista' ? 'bg-[var(--color-tinta)] text-white/60' : 'bg-[#fbf8f1] text-[#6b665d]'} hover:opacity-100`}
              aria-label="Dispensar aviso"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
