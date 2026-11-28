import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

/**
 * Números que "rolam" como um placar mecânico de TV.
 * Cada dígito é uma célula de grid: o que sai e o que entra ocupam o mesmo
 * espaço, então nada pula de lugar.
 */
export function DigitosRolantes({ texto, className = '' }: { texto: string; className?: string }) {
  const reduzir = useReducedMotion()
  return (
    <span className={`numeros inline-flex ${className}`} aria-hidden="true">
      {texto.split('').map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} className="relative inline-grid overflow-hidden" style={{ clipPath: 'inset(0 -0.1em)' }}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={c}
                className="[grid-area:1/1]"
                initial={reduzir ? { opacity: 0 } : { y: '-70%', opacity: 0, filter: 'blur(4px)' }}
                animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
                exit={reduzir ? { opacity: 0 } : { y: '70%', opacity: 0, filter: 'blur(4px)' }}
                transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }}
              >
                {c}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : (
          <span key={i} className="inline-block px-[0.02em] opacity-90">
            {c}
          </span>
        ),
      )}
    </span>
  )
}
