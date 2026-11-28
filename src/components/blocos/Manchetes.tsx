import { RefreshCw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { MANCHETES_GERAIS, MANCHETES_POR_FASE } from '../../config/manchetes'
import { CURIOSIDADES } from '../../config/originais'
import { embaralhar, sortear, sortearDiferente } from '../../lib/aleatorio'
import { useRelogio } from '../../state/Relogio'
import { sons } from '../../lib/som'
import { CabecalhoBloco } from '../ui/CabecalhoBloco'

/** Bloco 01 — a primeira página do dia. */
export function Manchetes() {
  const { fase } = useRelogio()
  const [edicao, setEdicao] = useState(1)
  const [lista, setLista] = useState(() => embaralhar(MANCHETES_GERAIS))
  const [curiosidade, setCuriosidade] = useState(() => sortear(CURIOSIDADES))
  const [principal, ...demais] = lista
  const daFase = MANCHETES_POR_FASE[fase.id][0]

  const novaEdicao = () => {
    sons.clique()
    setLista(embaralhar(MANCHETES_GERAIS))
    setCuriosidade((c) => sortearDiferente(CURIOSIDADES, c))
    setEdicao((n) => n + 1)
  }

  return (
    <section aria-labelledby="bloco-manchetes" className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
      <CabecalhoBloco
        id="bloco-manchetes"
        numero="01"
        titulo="Primeira página"
        chamada="Tudo o que você precisa saber sobre acontecimentos que ninguém precisava saber."
        aSeguir="Laboratório ao vivo: balão, rádio e baião"
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
        <AnimatePresence mode="wait">
          <motion.article
            key={edicao}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.35 }}
            className="min-w-0"
          >
            <p className="rotulo text-[var(--destaque)]">{principal.chapeu}</p>
            <h3 className="mt-3 font-serif text-[2.4rem] font-semibold leading-[1.02] tracking-tight md:text-[3.6rem]">
              {principal.titulo}
            </h3>
            {principal.linhaFina && (
              <p className="mt-4 max-w-2xl font-serif text-xl leading-snug text-[var(--texto-2)]">{principal.linhaFina}</p>
            )}
            <p className="rotulo mt-6 text-[var(--texto-2)]">
              Por Redação Naira News · Edição nº <span className="numeros">{String(edicao).padStart(3, '0')}</span> · Atualizado há instantes
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-stretch">
              <div className="flex-1 border-l-4 border-[var(--color-tarja)] bg-[var(--fundo-2)] px-5 py-4">
                <p className="rotulo text-[var(--texto-2)]">Você sabia?</p>
                <p className="mt-1.5 font-serif text-lg italic leading-snug">{curiosidade}</p>
              </div>
              <button
                type="button"
                onClick={novaEdicao}
                className="group flex items-center justify-center gap-2 border-2 border-[var(--texto)] px-5 py-3 font-medium uppercase tracking-wide [font-stretch:80%] hover:bg-[var(--texto)] hover:text-[var(--fundo)]"
              >
                <RefreshCw className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180" aria-hidden="true" />
                Rodar nova edição
              </button>
            </div>
          </motion.article>
        </AnimatePresence>

        <div className="min-w-0">
          <div className="mb-5 border-2 border-[var(--destaque)] p-4">
            <p className="rotulo text-[var(--destaque)]">Agora · {fase.nome}</p>
            <p className="manchete-media mt-2 text-2xl">{daFase.titulo}</p>
          </div>
          <ol className="divide-y divide-[var(--linha)] border-y border-[var(--linha)]">
            {demais.slice(0, 5).map((m, i) => (
              <motion.li
                key={`${edicao}-${m.titulo}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * i }}
                className="grid grid-cols-[2.2rem_1fr] gap-3 py-4"
              >
                <span className="manchete numeros text-3xl text-[var(--texto-2)]">{i + 2}</span>
                <div>
                  <p className="rotulo text-[0.62rem] text-[var(--texto-2)]">{m.chapeu}</p>
                  <p className="mt-1 font-serif text-lg font-medium leading-snug">{m.titulo}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
