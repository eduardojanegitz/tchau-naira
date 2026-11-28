import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect } from 'react'
import { sons } from '../../lib/som'
import { useRelogio } from '../../state/Relogio'

/** Os últimos 10 segundos tomam a tela inteira. */
export function ContagemFinal() {
  const { situacao } = useRelogio()
  const reduzir = useReducedMotion()
  const ativo = situacao.tipo === 'contando' && situacao.restanteMs <= 10_000
  const n = situacao.tipo === 'contando' ? Math.ceil(situacao.restanteMs / 1000) : 0

  useEffect(() => {
    if (ativo) sons.tique()
  }, [ativo, n])

  return (
    <AnimatePresence>
      {ativo && (
        <motion.div
          className="fixed inset-0 z-[180] flex flex-col items-center justify-center overflow-hidden bg-[var(--color-tinta)] text-[#f2eee6]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="timer"
          aria-live="assertive"
          aria-label={`${n} segundos`}
        >
          <motion.div
            key={`flash-${n}`}
            className="absolute inset-0 bg-[var(--color-sinal)]"
            initial={{ opacity: n <= 3 ? 0.55 : 0.25 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            aria-hidden="true"
          />
          <svg className="absolute h-[80vmin] w-[80vmin] -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="48" fill="none" stroke="rgb(255 255 255 / .1)" strokeWidth="0.6" />
            <motion.circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="var(--color-tarja)"
              strokeWidth="0.8"
              strokeDasharray={2 * Math.PI * 48}
              animate={{ strokeDashoffset: 2 * Math.PI * 48 * (1 - n / 10) }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          </svg>
          <p className="rotulo relative text-[var(--color-tarja)]">Sincronizando relógios do setor</p>
          <AnimatePresence mode="popLayout">
            <motion.p
              key={n}
              className="manchete numeros relative text-[clamp(10rem,48vmin,30rem)] leading-none"
              initial={reduzir ? { opacity: 0 } : { scale: 1.8, opacity: 0, filter: 'blur(12px)' }}
              animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
              exit={reduzir ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {n}
            </motion.p>
          </AnimatePresence>
          <p className="relative max-w-md px-6 text-center font-serif text-xl italic text-white/70">
            {n > 6 ? 'Todos em seus postos.' : n > 3 ? 'O setor prende a respiração.' : 'É agora.'}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
