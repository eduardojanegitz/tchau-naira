import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { COMUNICADOS } from '../../config/comunicados'
import { sons } from '../../lib/som'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'
import { CabecalhoBloco } from '../ui/CabecalhoBloco'
import { Requerimento } from './Requerimento'

/** Bloco 04 — Central de Comunicados Oficiais, com carimbo e tudo. */
export function Comunicados() {
  const { agora } = useRelogio()
  const { registrar, placar, desbloquear } = useEmissora()
  const [i, setI] = useState(0)
  const [direcao, setDirecao] = useState(1)
  const c = COMUNICADOS[i]

  useEffect(() => {
    if (placar.comunicadosLidos.includes(i)) return
    const lidos = [...placar.comunicadosLidos, i]
    registrar(() => ({ comunicadosLidos: lidos }))
    if (lidos.length === COMUNICADOS.length) desbloquear('comunicados')
  }, [i, placar.comunicadosLidos, registrar, desbloquear])

  // O "tum" do carimbo, sincronizado com a animação.
  const primeiro = useRef(true)
  useEffect(() => {
    if (primeiro.current) {
      primeiro.current = false
      return
    }
    const t = window.setTimeout(() => sons.carimbo(), 1000)
    return () => clearTimeout(t)
  }, [i])

  const ir = (delta: number) => {
    setDirecao(delta)
    setI((n) => (n + delta + COMUNICADOS.length) % COMUNICADOS.length)
  }

  const data = agora.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
  const rotacao = ((Number(c.numero) * 7) % 16) - 10

  return (
    <section aria-labelledby="bloco-comunicados" className="bg-[var(--fundo-2)]">
      <div className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
        <CabecalhoBloco
          id="bloco-comunicados"
          numero="04"
          titulo="Comunicados oficiais"
          chamada="Documentos absurdamente formais sobre acontecimentos absolutamente simples. Leia com a seriedade que eles não merecem."
          aSeguir="Números de importância questionável"
        />

        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="Lista de comunicados" className="order-2 lg:order-1">
            <p className="rotulo mb-3 text-[var(--texto-2)]">
              Protocolo · <span className="numeros">{placar.comunicadosLidos.length}</span>/{COMUNICADOS.length} lidos
            </p>
            <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-4 lg:grid-cols-1">
              {COMUNICADOS.map((x, n) => (
                <li key={x.numero}>
                  <button
                    type="button"
                    onClick={() => {
                      setDirecao(n > i ? 1 : -1)
                      setI(n)
                    }}
                    aria-current={n === i}
                    className={`flex w-full items-baseline gap-2 border-b border-[var(--linha)] py-2 text-left text-sm ${
                      n === i ? 'font-semibold text-[var(--destaque)]' : 'text-[var(--texto-2)] hover:text-[var(--texto)]'
                    }`}
                  >
                    <span className="rotulo numeros shrink-0 whitespace-nowrap text-[0.65rem]">nº {x.numero}</span>
                    <span className="truncate">{x.assunto.replace(/^Do |^Da /, '')}</span>
                    {placar.comunicadosLidos.includes(n) && n !== i && <Check className="ml-auto h-3 w-3 shrink-0" aria-label="lido" />}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="order-1 min-w-0 lg:order-2">
            <AnimatePresence mode="wait" custom={direcao}>
              <motion.article
                key={c.numero}
                custom={direcao}
                initial={{ opacity: 0, x: 40 * direcao, rotate: direcao * 1.2 }}
                animate={{ opacity: 1, x: 0, rotate: -0.4 }}
                exit={{ opacity: 0, x: -40 * direcao, rotate: -direcao * 1.2 }}
                transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                className="papel-textura relative mx-auto max-w-3xl bg-[#fbf8f1] px-6 py-8 text-[#1c1b19] shadow-[0_1px_0_#d9d1c0,0_22px_40px_-24px_rgb(0_0_0/0.45)] md:px-14 md:py-14"
              >
                <header className="border-b-2 border-double border-[#1c1b19] pb-4 text-center">
                  <p className="rotulo text-[0.6rem] text-[#6b665d]">República do Setor · Gabinete de Acompanhamento da Saída</p>
                  <p className="mt-2 font-serif text-2xl font-semibold md:text-3xl">
                    Comunicado nº <span className="numeros">{c.numero}</span>/{agora.getFullYear()}
                  </p>
                </header>

                <p className="mt-6 font-mono text-sm">
                  <span className="text-[#6b665d]">Assunto:</span> {c.assunto}
                </p>

                <div className="mt-5 space-y-4 font-serif text-lg leading-relaxed md:text-xl">
                  {c.corpo.map((p) => (
                    <p key={p} className="indent-8">
                      {p}
                    </p>
                  ))}
                </div>

                <p className="mt-8 font-serif italic text-[#6b665d]">Piripiri (por afinidade), {data}.</p>

                <footer className="mt-10 flex items-end justify-between gap-6">
                  <div>
                    <svg viewBox="0 0 160 40" className="h-10 w-40 text-[var(--color-caneta)]" aria-hidden="true">
                      <path
                        d="M4 28c10-18 18-20 20-8s-6 14-2 6 12-16 18-10-4 14 4 10 10-14 16-12 0 10 6 8 8-6 14-6 4 6 10 4 10-8 18-6 12 4 22-2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                    <p className="border-t border-[#1c1b19] pt-1 text-sm font-semibold">{c.assinatura}</p>
                    <p className="text-xs text-[#6b665d]">{c.cargo}</p>
                  </div>
                  <motion.div
                    initial={{ scale: 2.6, opacity: 0, rotate: rotacao - 14 }}
                    animate={{ scale: 1, opacity: 0.88, rotate: rotacao }}
                    transition={{ delay: 0.45, type: 'spring', stiffness: 380, damping: 16 }}
                    className="shrink-0 border-[3px] border-[var(--color-carimbo)] px-3 py-1.5 text-center text-[var(--color-carimbo)] mix-blend-multiply"
                    aria-label={`Carimbo: ${c.carimbo}`}
                  >
                    <p className="manchete text-2xl md:text-3xl">{c.carimbo}</p>
                    <p className="rotulo text-[0.5rem]">Comitê · {c.numero}</p>
                  </motion.div>
                </footer>
              </motion.article>
            </AnimatePresence>

            <div className="mx-auto mt-6 flex max-w-3xl items-center justify-between">
              <button
                type="button"
                onClick={() => ir(-1)}
                className="flex items-center gap-1 border-2 border-[var(--texto)] px-3 py-2 text-sm font-medium uppercase [font-stretch:80%] hover:bg-[var(--texto)] hover:text-[var(--fundo)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Anterior
              </button>
              <span className="rotulo numeros text-[var(--texto-2)]">
                {i + 1} de {COMUNICADOS.length}
              </span>
              <button
                type="button"
                onClick={() => ir(1)}
                className="flex items-center gap-1 border-2 border-[var(--texto)] px-3 py-2 text-sm font-medium uppercase [font-stretch:80%] hover:bg-[var(--texto)] hover:text-[var(--fundo)]"
              >
                Próximo <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <Requerimento />
      </div>
    </section>
  )
}
