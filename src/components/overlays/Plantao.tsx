import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { PLANTOES, type Manchete } from '../../config/manchetes'
import { sortearDiferente } from '../../lib/aleatorio'
import { sons } from '../../lib/som'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'

const INTERVALO_MIN = 80_000
const INTERVALO_MAX = 140_000
const DURACAO = 9_000

/**
 * "Interrompemos a programação para um plantão": de tempos em tempos
 * (e sempre que o Nairômetro muda de fase) uma notícia urgente invade a tela.
 */
export function Plantao({ pausado }: { pausado: boolean }) {
  const { fase } = useRelogio()
  const { modoUltra, emergenciaAtiva } = useEmissora()
  const [atual, setAtual] = useState<Manchete | null>(null)
  const ultimo = useRef<Manchete | undefined>(undefined)
  const faseAnterior = useRef(fase.id)
  const bloqueado = pausado || modoUltra || emergenciaAtiva

  const exibir = (m: Manchete) => {
    setAtual(m)
    sons.plantao()
  }

  // Plantões aleatórios
  useEffect(() => {
    if (bloqueado) return
    let t: number
    const agendar = () => {
      t = window.setTimeout(
        () => {
          if (document.visibilityState === 'visible') {
            const m = sortearDiferente(PLANTOES, ultimo.current)
            ultimo.current = m
            exibir(m)
          }
          agendar()
        },
        INTERVALO_MIN + Math.random() * (INTERVALO_MAX - INTERVALO_MIN),
      )
    }
    agendar()
    return () => clearTimeout(t)
  }, [bloqueado])

  // Plantão de mudança de fase
  useEffect(() => {
    if (faseAnterior.current === fase.id) return
    faseAnterior.current = fase.id
    if (fase.id === 'cumprida' || fase.id === 'folga') return
    exibir({
      chapeu: 'Urgente',
      titulo: `Nairômetro sobe para "${fase.nome}"`,
      linhaFina: fase.descricao,
    })
  }, [fase])

  useEffect(() => {
    if (!atual) return
    const t = window.setTimeout(() => setAtual(null), DURACAO)
    return () => clearTimeout(t)
  }, [atual])

  return (
    <AnimatePresence>
      {atual && (
        <motion.div
          key={atual.titulo}
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 top-[3.75rem] z-[65] px-3 md:top-[4.25rem] md:px-8"
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -16, opacity: 0 }}
        >
          <div className="mx-auto flex max-w-[1400px] items-stretch overflow-hidden shadow-[0_12px_30px_-12px_rgb(0_0_0/0.5)]">
            <motion.div
              className="manchete flex shrink-0 items-center bg-[var(--color-sinal)] px-4 text-2xl text-white md:text-3xl"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              Plantão
            </motion.div>
            <motion.div
              className="min-w-0 flex-1 bg-[var(--color-tinta)] px-4 py-3 text-white"
              initial={{ clipPath: 'inset(0 100% 0 0)' }}
              animate={{ clipPath: 'inset(0 0% 0 0)' }}
              transition={{ delay: 0.15, duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
            >
              <p className="rotulo text-[0.6rem] text-[var(--color-tarja)]">Interrompemos a programação · {atual.chapeu}</p>
              <p className="manchete-media mt-1 text-xl md:text-2xl">{atual.titulo}</p>
              {atual.linhaFina && <p className="mt-0.5 text-sm text-white/70">{atual.linhaFina}</p>}
            </motion.div>
            <button type="button" onClick={() => setAtual(null)} className="shrink-0 bg-[var(--color-tinta)] px-3 text-white/60 hover:text-white" aria-label="Fechar plantão">
              <X className="h-4 w-4" />
            </button>
          </div>
          <motion.div
            className="mx-auto h-1 max-w-[1400px] origin-left bg-[var(--color-tarja)]"
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: DURACAO / 1000, ease: 'linear' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
