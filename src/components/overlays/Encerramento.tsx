import { RotateCcw, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CREDITOS, ENCERRAMENTO } from '../../config/encerramento'
import { CONQUISTAS } from '../../config/conquistas'
import { COMUNICADOS } from '../../config/comunicados'
import { fotoAleatoria } from '../../lib/fotos'
import { celebracao } from '../../lib/confete'
import { sons } from '../../lib/som'
import { descreverRestante } from '../../lib/tempo'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'

type Etapa = 'plantao' | 'frase' | 'manchete' | 'relatorio' | 'creditos'
const ORDEM: Etapa[] = ['plantao', 'frase', 'manchete', 'relatorio', 'creditos']
const DURACOES: Record<Etapa, number> = { plantao: 2000, frase: 3600, manchete: 5600, relatorio: 7500, creditos: 0 }

/**
 * Protocolo de encerramento: o grande momento do dia.
 * Plantão extraordinário → frase → primeira página histórica com confete →
 * relatório da missão carimbado → créditos finais.
 */
export function Encerramento() {
  const { encerramentoAberto, fecharEncerramento, placar, conquistas, desbloquear } = useEmissora()
  const { agora } = useRelogio()
  const reduzir = useReducedMotion()
  const [etapa, setEtapa] = useState<Etapa>('plantao')
  const [rodada, setRodada] = useState(0)
  const fechar = useRef<HTMLButtonElement>(null)
  const fotoCapa = useMemo(() => fotoAleatoria(), [rodada, encerramentoAberto]) // eslint-disable-line react-hooks/exhaustive-deps

  const avancar = useCallback(() => {
    setEtapa((e) => ORDEM[Math.min(ORDEM.length - 1, ORDEM.indexOf(e) + 1)])
  }, [])

  useEffect(() => {
    if (!encerramentoAberto) return
    setEtapa('plantao')
    sons.plantao()
    desbloquear('testemunha')
    document.body.style.overflow = 'hidden'
    fechar.current?.focus()
    return () => {
      document.body.style.overflow = ''
    }
  }, [encerramentoAberto, rodada, desbloquear])

  useEffect(() => {
    if (!encerramentoAberto) return
    const d = DURACOES[etapa]
    if (etapa === 'manchete') {
      celebracao()
      sons.fanfarra()
    }
    if (etapa === 'relatorio') window.setTimeout(() => sons.carimbo(), 1100)
    if (!d) return
    const t = window.setTimeout(avancar, d)
    return () => clearTimeout(t)
  }, [etapa, encerramentoAberto, avancar])

  useEffect(() => {
    if (!encerramentoAberto) return
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fecharEncerramento()
      if (e.key === 'ArrowRight') avancar()
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [encerramentoAberto, fecharEncerramento, avancar])

  const tempoAssistido = descreverRestante(Date.now() - placar.inicioSessao)
  const data = agora.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <AnimatePresence>
      {encerramentoAberto && (
        <motion.div
          key={rodada}
          role="dialog"
          aria-modal="true"
          aria-label="Protocolo de encerramento"
          className="fixed inset-0 z-[190] overflow-hidden bg-[var(--color-tinta)] text-[#f2eee6]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
          onClick={etapa !== 'creditos' ? avancar : undefined}
        >
          <AnimatePresence mode="wait">
            {etapa === 'plantao' && (
              <motion.div key="plantao" className="absolute inset-0 flex items-center justify-center bg-[var(--color-sinal)]" exit={{ clipPath: 'inset(0 0 0 100%)' }} transition={{ duration: 0.5 }}>
                <motion.div initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }} className="text-center">
                  <p className="rotulo text-white/80">Naira News interrompe a programação</p>
                  <p className="manchete mt-3 text-[clamp(3.5rem,12vw,9rem)] text-white">{ENCERRAMENTO.vinheta}</p>
                </motion.div>
              </motion.div>
            )}

            {etapa === 'frase' && (
              <motion.div key="frase" className="absolute inset-0 flex items-center justify-center p-8" exit={{ opacity: 0 }}>
                <p className="max-w-4xl text-center font-serif text-[clamp(1.8rem,4.5vw,3.6rem)] italic leading-tight">
                  {ENCERRAMENTO.frase.split(' ').map((p, i) => (
                    <motion.span key={i} className="inline-block" initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: reduzir ? 0 : 0.12 * i, duration: 0.5 }}>
                      {p}&nbsp;
                    </motion.span>
                  ))}
                </p>
              </motion.div>
            )}

            {etapa === 'manchete' && (
              <motion.div key="manchete" className="papel-textura absolute inset-0 overflow-y-auto bg-[#f2eee6] text-[#121110]" initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}>
                <div className="mx-auto flex min-h-full max-w-6xl flex-col justify-center px-5 py-10">
                  <div className="flex items-end justify-between border-b-4 border-double border-[#121110] pb-2">
                    <p className="manchete text-3xl md:text-4xl">
                      Naira <span className="text-[var(--color-sinal)]">News</span>
                    </p>
                    <p className="rotulo text-right text-[0.62rem]">
                      {ENCERRAMENTO.sobretitulo}
                      <br />
                      {data}
                    </p>
                  </div>
                  <div className="mt-6 grid items-center gap-8 md:grid-cols-[1fr_minmax(0,0.7fr)]">
                    <div>
                      <motion.h2 className="manchete text-[clamp(4.5rem,16vw,13rem)]" initial={{ scale: 1.25, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.5, type: 'spring', stiffness: 180, damping: 14 }}>
                        {ENCERRAMENTO.manchete}
                      </motion.h2>
                      <motion.p className="mt-4 max-w-xl font-serif text-2xl leading-snug" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
                        {ENCERRAMENTO.linhaFina}
                      </motion.p>
                    </div>
                    <motion.figure initial={{ rotate: 6, y: 40, opacity: 0 }} animate={{ rotate: -2, y: 0, opacity: 1 }} transition={{ delay: 0.8, type: 'spring', stiffness: 120, damping: 14 }} className="mx-auto w-full max-w-xs bg-white p-3 pb-10 shadow-[10px_10px_0_#121110]">
                      <img src={fotoCapa} alt="Naira" className="aspect-square w-full object-cover grayscale-[0.2]" />
                      <figcaption className="mt-2 text-center font-serif italic">A correspondente, a caminho de casa.</figcaption>
                    </motion.figure>
                  </div>
                </div>
              </motion.div>
            )}

            {etapa === 'relatorio' && (
              <motion.div key="relatorio" className="absolute inset-0 flex items-center justify-center overflow-y-auto p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.div initial={{ y: 60, rotate: 2 }} animate={{ y: 0, rotate: -0.6 }} transition={{ type: 'spring', stiffness: 140, damping: 18 }} className="papel-textura relative w-full max-w-2xl bg-[#fbf8f1] p-7 pb-28 text-[#1c1b19] md:p-12 md:pb-28">
                  <p className="rotulo text-center text-[0.6rem] text-[#6b665d]">República do Setor · Gabinete de Acompanhamento da Saída</p>
                  <p className="mt-2 text-center font-serif text-3xl font-semibold">Relatório final da missão</p>
                  <dl className="mt-8 divide-y divide-dashed divide-[#1c1b19]/25 font-mono text-sm">
                    {[
                      ['Data da operação', data],
                      ['Tempo de cobertura nesta tela', tempoAssistido],
                      ['Balões estourados (total)', String(placar.explosoesTotal)],
                      ['Recorde de interceptação de baião', `${placar.recordeBaiao} ${placar.recordeBaiao === 1 ? 'prato' : 'pratos'}`],
                      ['Comunicados lidos', `${placar.comunicadosLidos.length} de ${COMUNICADOS.length}`],
                      ['Botões de emergência indevidamente pressionados', String(placar.emergencias)],
                      ['Conquistas', `${conquistas.size} de ${CONQUISTAS.length}`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[#6b665d]">{k}</dt>
                        <dd className="numeros text-right font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-6 font-serif text-lg italic">Conclusão: {ENCERRAMENTO.conclusaoRelatorio}</p>
                  <motion.div initial={{ scale: 3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 0.9, rotate: -12 }} transition={{ delay: 1, type: 'spring', stiffness: 400, damping: 15 }} className="absolute bottom-5 right-4 border-4 border-[var(--color-carimbo)] px-4 py-2 text-[var(--color-carimbo)] mix-blend-multiply md:right-8">
                    <p className="manchete text-3xl md:text-4xl">Missão cumprida</p>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}

            {etapa === 'creditos' && <Creditos key="creditos" reduzir={!!reduzir} aoReprisar={() => setRodada((r) => r + 1)} aoFechar={fecharEncerramento} />}
          </AnimatePresence>

          <button
            ref={fechar}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              fecharEncerramento()
            }}
            className="rotulo absolute right-4 top-4 z-10 flex items-center gap-1.5 bg-black/40 px-3 py-2 text-white/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Sair
          </button>
          {etapa !== 'creditos' && <p className="rotulo pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[0.6rem] text-current opacity-50">Toque para avançar</p>}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Creditos({ reduzir, aoReprisar, aoFechar }: { reduzir: boolean; aoReprisar: () => void; aoFechar: () => void }) {
  const [fim, setFim] = useState(reduzir)
  return (
    <motion.div className="absolute inset-0 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {!fim && (
        <div className="absolute inset-x-0 top-0 flex flex-col items-center gap-10 px-6 text-center [animation:creditos_16s_linear_forwards]" onAnimationEnd={() => setFim(true)}>
          <p className="manchete text-6xl text-[var(--color-tarja)]">Créditos</p>
          {CREDITOS.map((c) => (
            <div key={c.funcao}>
              <p className="rotulo text-white/50">{c.funcao}</p>
              {c.nomes.map((n) => (
                <p key={n} className="mt-1 font-serif text-2xl">
                  {n}
                </p>
              ))}
            </div>
          ))}
          <div className="h-[30vh]" />
        </div>
      )}
      <AnimatePresence>
        {fim && (
          <motion.div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="max-w-3xl font-serif text-[clamp(1.6rem,3.8vw,3rem)] italic leading-tight">{ENCERRAMENTO.agradecimento}</p>
            <p className="rotulo text-white/50">{ENCERRAMENTO.rodape}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={aoFechar} className="bg-[var(--color-sinal)] px-6 py-3 font-semibold uppercase tracking-wide text-white [font-stretch:80%]">
                Voltar à programação
              </button>
              <button type="button" onClick={aoReprisar} className="flex items-center gap-2 border border-white/40 px-6 py-3 font-semibold uppercase tracking-wide [font-stretch:80%] hover:border-white">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reprisar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!fim && (
        <button type="button" onClick={() => setFim(true)} className="rotulo absolute bottom-4 left-1/2 -translate-x-1/2 text-[0.62rem] text-white/50 hover:text-white">
          Pular créditos
        </button>
      )}
    </motion.div>
  )
}
