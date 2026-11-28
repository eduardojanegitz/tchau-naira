import { motion, useAnimationControls } from 'motion/react'
import { useRef } from 'react'
import { useEmissora } from '../../state/Emissora'
import { useConfra } from '../blocos/EspecialConfra'
import { Chapeu } from './Chapeu'

/** O "bug" da emissora: um N cujo traço diagonal é o ponteiro do relógio. */
export function SeloNN({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" fill="var(--color-sinal)" />
      <path d="M14 50V14h8.5L42 39.5V14h8v36h-8.5L22 24.5V50z" fill="#F4F1EA" />
      <circle cx="51" cy="9" r="5" fill="var(--color-tarja)" />
    </svg>
  )
}

const REACOES = [
  'O logotipo agradece a atenção.',
  'O logotipo pede um pouco de espaço.',
  'O logotipo está ficando tonto.',
  'Você clicou no logotipo 5 vezes. Isso foi registrado no seu prontuário.',
]

export function Logo({ compacto = false }: { compacto?: boolean }) {
  const { desbloquear, avisar, modoUltra } = useEmissora()
  const confra = useConfra()
  const cliques = useRef(0)
  const controles = useAnimationControls()

  const aoClicar = () => {
    cliques.current += 1
    const n = cliques.current
    void controles.start({ rotate: [0, n >= 5 ? 360 : n * 8, 0], transition: { duration: n >= 5 ? 0.9 : 0.35 } })
    if (n >= 2 && n <= 5) {
      avisar({ tipo: 'nota', chapeu: 'Departamento de marca', titulo: REACOES[n - 2] }, 3200)
    }
    if (n === 5) desbloquear('logo')
  }

  return (
    <button
      type="button"
      onClick={aoClicar}
      className="group flex shrink-0 items-center gap-2 text-left sm:gap-2.5"
      aria-label="Naira News — logotipo"
    >
      <motion.span animate={controles} className="relative block">
        <SeloNN className={compacto ? 'h-8 w-8' : 'h-8 w-8 sm:h-10 sm:w-10'} />
        {/* Modo Rodeio: o selo ganha chapéu de couro até a confra */}
        {confra.ativo && <Chapeu className="absolute -top-3 left-1/2 w-11 -translate-x-1/2 -rotate-12 sm:-top-3.5 sm:w-14" />}
      </motion.span>
      <span className="whitespace-nowrap leading-none">
        <span className="manchete block text-[1.2rem] tracking-tight sm:text-[1.55rem]">
          Naira <span className="text-[var(--destaque)]">News</span>
        </span>
        {!compacto && (
          <span className="rotulo mt-0.5 hidden text-[0.6rem] text-[var(--texto-2)] sm:block">
            {modoUltra ? 'Sinal interceptado' : 'Canal 17 · Tchau, Naira!'}
          </span>
        )}
      </span>
    </button>
  )
}
