import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { MANCHETES_GERAIS, MANCHETES_POR_FASE, MANCHETES_ULTRA } from '../config/manchetes'
import { embaralhar } from '../lib/aleatorio'
import { NOTICIAS } from '../lib/noticias'
import { MANCHETES_SEXTOU } from '../config/sextou'
import { useSextou } from './FaixaSextou'
import { useEmissora } from '../state/Emissora'
import { useRelogio } from '../state/Relogio'

const EMERGENCIA = [
  'TODO MUNDO MANTENHA A CALMA',
  'ISTO NÃO É UM TREINAMENTO (É SIM)',
  'AFASTEM-SE DAS CANECAS',
  'O COMITÊ JÁ FOI AVISADO',
]

/** Faixa de manchetes correndo no rodapé da tela, como em todo canal de notícias. */
export function Ticker() {
  const { fase } = useRelogio()
  const { modoUltra, emergenciaAtiva } = useEmissora()
  const reduzir = useReducedMotion()
  const sextou = useSextou()

  const itens = useMemo(() => {
    if (emergenciaAtiva) return EMERGENCIA
    if (modoUltra) return MANCHETES_ULTRA.map((m) => m.titulo)
    const reais = NOTICIAS.slice(0, 5).map((n) => `Do setor: ${n.titulo}`)
    const sexta = sextou ? MANCHETES_SEXTOU : []
    return [...sexta, ...reais, ...embaralhar([...MANCHETES_POR_FASE[fase.id], ...MANCHETES_GERAIS]).map((m) => m.titulo)]
  }, [fase.id, modoUltra, emergenciaAtiva, sextou])

  const rotulo = emergenciaAtiva ? 'Alerta' : modoUltra ? 'Sigilo' : sextou ? 'Sextou' : fase.id === 'folga' ? 'Reprise' : 'Urgente'

  return (
    <div
      className={`ticker fixed inset-x-0 bottom-0 z-40 flex h-10 items-stretch border-t-2 border-[var(--texto)] text-sm md:h-11 ${
        emergenciaAtiva ? 'bg-[var(--color-sinal)] text-white' : 'bg-[var(--texto)] text-[var(--fundo)]'
      }`}
      role="region"
      aria-label="Últimas manchetes"
    >
      <div className="manchete-media flex shrink-0 items-center bg-[var(--color-tarja)] px-3 text-base text-[var(--color-tinta)] md:text-lg">
        {rotulo}
      </div>
      <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
        {reduzir ? (
          <ManchetePorVez itens={itens} />
        ) : (
          <div
            className="ticker-faixa flex w-max items-center whitespace-nowrap"
            style={{ ['--duracao' as string]: `${itens.length * 7}s` }}
          >
            {[0, 1].map((copia) => (
              <div key={copia} className="flex items-center" aria-hidden={copia === 1}>
                {itens.map((t, i) => (
                  <span key={i} className="flex items-center">
                    <span className="px-5 font-medium uppercase tracking-wide [font-stretch:85%]">{t}</span>
                    <span className="h-2 w-2 rotate-45 bg-[var(--color-tarja)]" aria-hidden="true" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ManchetePorVez({ itens }: { itens: string[] }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => setI((n) => (n + 1) % itens.length), 6000)
    return () => clearInterval(t)
  }, [itens.length])
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={i}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="truncate px-4 font-medium uppercase [font-stretch:85%]"
      >
        {itens[i % itens.length]}
      </motion.span>
    </AnimatePresence>
  )
}
