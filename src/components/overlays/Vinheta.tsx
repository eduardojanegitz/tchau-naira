import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { MENSAGENS_VINHETA as MENSAGENS_BASE } from '../../config/vinheta'
import { useConfra } from '../blocos/EspecialConfra'
import { Chapeu } from '../ui/Chapeu'
import { sons } from '../../lib/som'
import { SeloNN } from '../ui/Logo'

const PASSO = 430

/**
 * Vinheta de abertura: checagem de sistemas + "slam" do logotipo.
 * Aparece no máximo uma vez por dia, dura ~4s e pode ser pulada.
 */
export function Vinheta({ aoTerminar }: { aoTerminar: () => void }) {
  const reduzir = useReducedMotion()
  const rodeio = useConfra().ativo
  // No Modo Rodeio, o locutor assume a última linha da checagem de sistemas.
  const MENSAGENS_VINHETA = rodeio ? [...MENSAGENS_BASE.slice(0, -1), 'Segura, peão! Lá vem ela, direto de Piripiri!'] : MENSAGENS_BASE
  const [linhas, setLinhas] = useState(0)
  const [logo, setLogo] = useState(false)

  useEffect(() => {
    const timers: number[] = []
    const passo = reduzir ? 140 : PASSO
    MENSAGENS_VINHETA.forEach((_, i) => timers.push(window.setTimeout(() => setLinhas(i + 1), 150 + i * passo)))
    const tLogo = 150 + MENSAGENS_VINHETA.length * passo
    timers.push(
      window.setTimeout(() => {
        setLogo(true)
        sons.vinheta()
      }, tLogo),
    )
    timers.push(window.setTimeout(aoTerminar, tLogo + (reduzir ? 700 : 1700)))

    const pular = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') aoTerminar()
    }
    window.addEventListener('keydown', pular)
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('keydown', pular)
    }
  }, [aoTerminar, reduzir])

  return (
    <motion.div
      className="fixed inset-0 z-[200] overflow-hidden bg-[var(--color-tinta)] text-[#f2eee6]"
      exit={reduzir ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}
      role="dialog"
      aria-label="Vinheta de abertura"
    >
      {!logo && (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <ul className="w-full max-w-xl space-y-2 font-mono text-sm md:text-base">
            {MENSAGENS_VINHETA.slice(0, linhas).map((m, i) => (
              <motion.li key={m} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex gap-3">
                <span className={i === MENSAGENS_VINHETA.length - 1 ? 'text-[var(--color-tarja)]' : 'text-[var(--color-sinal)]'}>
                  {i === MENSAGENS_VINHETA.length - 1 ? '■' : '▸'}
                </span>
                <span>{m}</span>
                {i < linhas - 1 && <span className="ml-auto text-white/40">ok</span>}
              </motion.li>
            ))}
          </ul>
        </div>
      )}

      {logo && (
        <div className="absolute inset-0">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-y-0"
              style={{ background: ['var(--color-sinal)', 'var(--color-tarja)', '#f2eee6'][i], left: 0, right: 0 }}
              initial={{ x: '-100%' }}
              animate={{ x: ['-100%', '0%', '100%'] }}
              transition={{ duration: reduzir ? 0.01 : 0.75, delay: i * 0.07, ease: [0.7, 0, 0.2, 1], times: [0, 0.5, 1] }}
            />
          ))}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center gap-5"
            initial={{ opacity: 0, scale: 1.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: reduzir ? 0 : 0.5, type: 'spring', stiffness: 260, damping: 18 }}
          >
            <span className="relative">
              <SeloNN className="h-20 w-20 md:h-28 md:w-28" />
              {rodeio && <Chapeu className="absolute -top-8 left-1/2 w-32 -translate-x-1/2 -rotate-12 md:-top-10 md:w-44" />}
            </span>
            <p className="manchete text-[clamp(4rem,14vw,10rem)]">
              Naira <span className="text-[var(--color-sinal)]">News</span>
            </p>
            <p className="rotulo text-white/60">{rodeio ? 'Canal 17 · Especial Confra Country' : 'Canal 17 · No ar'}</p>
          </motion.div>
        </div>
      )}

      <button
        type="button"
        onClick={aoTerminar}
        className="rotulo absolute bottom-6 right-6 border border-white/30 px-3 py-2 text-white/70 hover:border-white hover:text-white"
      >
        Pular vinheta
      </button>
    </motion.div>
  )
}
