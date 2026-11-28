import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/**
 * Abertura de cada bloco do "programa", como as cartelas de um telejornal:
 * número enorme, título e a chamada do que vem a seguir.
 */
export function CabecalhoBloco({
  numero,
  titulo,
  chamada,
  aSeguir,
  id,
}: {
  numero: string
  titulo: ReactNode
  chamada: string
  aSeguir?: string
  id: string
}) {
  return (
    <header className="mb-8 grid grid-cols-[auto_1fr] items-end gap-x-4 gap-y-3 border-b-2 border-[var(--texto)] pb-4 md:mb-12 md:gap-x-8">
      <motion.span
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        className="manchete numeros text-[4.5rem] text-[var(--destaque)] md:text-[8rem]"
        aria-hidden="true"
      >
        {numero}
      </motion.span>
      <div className="min-w-0">
        <p className="rotulo mb-2 text-[var(--texto-2)]">Bloco {numero}</p>
        <h2 id={id} className="manchete text-[2.4rem] md:text-[4.2rem]">
          {titulo}
        </h2>
      </div>
      <p className="col-span-2 max-w-2xl font-serif text-lg italic leading-snug text-[var(--texto-2)] md:col-start-2 md:col-span-1 md:text-xl">
        {chamada}
      </p>
      {aSeguir && (
        <p className="rotulo col-span-2 text-[var(--texto-2)] md:col-start-2">
          <span className="mr-2 bg-[var(--texto)] px-1.5 py-0.5 text-[var(--fundo)]">A seguir</span>
          {aSeguir}
        </p>
      )}
    </header>
  )
}
