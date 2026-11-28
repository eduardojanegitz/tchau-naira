import { Lock, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { CONQUISTAS } from '../../config/conquistas'
import { useEmissora } from '../../state/Emissora'
import { Icone } from '../ui/Icone'

/** Gaveta de conquistas: cada uma é uma credencial de imprensa. */
export function PainelConquistas({ aberto, aoFechar }: { aberto: boolean; aoFechar: () => void }) {
  const { conquistas } = useEmissora()
  const fechar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!aberto) return
    fechar.current?.focus()
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && aoFechar()
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [aberto, aoFechar])

  const pct = Math.round((conquistas.size / CONQUISTAS.length) * 100)

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div className="fixed inset-0 z-[90]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="absolute inset-0 bg-black/50" onClick={aoFechar} aria-label="Fechar conquistas" tabIndex={-1} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-conquistas"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-[var(--fundo)] text-[var(--texto)] shadow-[-12px_0_0_rgb(0_0_0/0.15)]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
          >
            <header className="border-b-2 border-[var(--texto)] p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="rotulo text-[var(--texto-2)]">Credenciais de imprensa</p>
                  <h2 id="titulo-conquistas" className="manchete mt-1 text-5xl">
                    Conquistas
                  </h2>
                </div>
                <button ref={fechar} type="button" onClick={aoFechar} className="border border-[var(--linha)] p-2 hover:border-[var(--texto)]" aria-label="Fechar">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-2 flex-1 bg-[var(--fundo-2)]">
                  <motion.div className="h-full bg-[var(--destaque)]" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
                </div>
                <span className="rotulo numeros">
                  {conquistas.size}/{CONQUISTAS.length}
                </span>
              </div>
            </header>

            <ul className="flex-1 space-y-3 overflow-y-auto p-5">
              {CONQUISTAS.map((c, i) => {
                const tem = conquistas.has(c.id)
                const oculto = !tem && c.secreta
                return (
                  <motion.li
                    key={c.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * i }}
                    className={`relative flex gap-4 border-2 p-3 ${tem ? 'border-[var(--texto)]' : 'border-dashed border-[var(--linha)]'}`}
                  >
                    {/* furo do crachá */}
                    <span className="absolute left-1/2 top-[-2px] h-1.5 w-8 -translate-x-1/2 bg-[var(--fundo)]" aria-hidden="true" />
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center ${
                        tem ? 'bg-[var(--color-tarja)] text-[var(--color-tinta)]' : 'bg-[var(--fundo-2)] text-[var(--texto-2)]'
                      }`}
                    >
                      {tem ? <Icone nome={c.icone} className="h-7 w-7" /> : <Lock className="h-5 w-5" aria-hidden="true" />}
                    </div>
                    <div className="min-w-0">
                      <p className={`font-semibold leading-tight ${tem ? '' : 'text-[var(--texto-2)]'}`}>{oculto ? 'Conquista secreta' : c.nome}</p>
                      <p className="mt-0.5 text-sm leading-snug text-[var(--texto-2)]">{tem ? c.descricao : oculto ? 'Continue explorando. Ou não.' : `Dica: ${c.dica}`}</p>
                    </div>
                  </motion.li>
                )
              })}
            </ul>
            <p className="border-t border-[var(--linha)] p-4 text-xs text-[var(--texto-2)]">O progresso fica salvo neste navegador. Nenhum dado sai daqui.</p>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
