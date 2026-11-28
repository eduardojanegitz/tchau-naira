import { Check, MessageCircle, RotateCcw, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CLASSIFICACOES, FRASES_COMITE, FRASES_NAIRA, PEGADINHAS, type FraseQuiz } from '../../config/quiz'
import { embaralhar } from '../../lib/aleatorio'
import { gerarCartaoManchete } from '../../lib/cartao'
import { FOTO_PRINCIPAL } from '../../lib/fotos'
import { sons } from '../../lib/som'
import { useEmissora } from '../../state/Emissora'
import { Compartilhar } from '../ui/Compartilhar'

const MAX_REAIS = 6

/** Monta uma rodada: frases reais + o mesmo tanto de frases do Comitê e pegadinhas. */
function montarRodada(): FraseQuiz[] {
  const reais = embaralhar(FRASES_NAIRA).slice(0, MAX_REAIS)
  const outras = embaralhar([...embaralhar(PEGADINHAS).slice(0, Math.ceil(reais.length / 2)), ...embaralhar(FRASES_COMITE)]).slice(0, reais.length)
  return embaralhar([...reais, ...outras])
}

/** Texto com trechos censurados ([[...]] vira tarja preta com "PIIII"). */
function Frase({ texto }: { texto: string }) {
  const partes = texto.split(/\[\[|\]\]/)
  return (
    <>
      {partes.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} className="relative mx-0.5 inline-block bg-[var(--color-tinta)] px-1 align-middle text-transparent" aria-label="palavra censurada">
            {p}
            <span className="rotulo absolute inset-0 grid place-items-center text-[0.5rem] text-[var(--color-tarja)]" aria-hidden="true">
              piiii
            </span>
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

type Fase = 'inicio' | 'pergunta' | 'fim'

/** Quiz "Quem disse: Naira ou Comitê?". */
export function Quiz() {
  const { desbloquear } = useEmissora()
  const [fase, setFase] = useState<Fase>('inicio')
  const [rodada, setRodada] = useState<FraseQuiz[]>([])
  const [i, setI] = useState(0)
  const [resposta, setResposta] = useState<FraseQuiz['autor'] | null>(null)
  const [acertos, setAcertos] = useState(0)

  const atual = rodada[i]
  const pct = rodada.length ? Math.round((acertos / rodada.length) * 100) : 0
  const classificacao = CLASSIFICACOES.find((c) => pct >= c.aPartirDe) ?? CLASSIFICACOES[CLASSIFICACOES.length - 1]

  // a frase censurada toca o bipe quando aparece
  useEffect(() => {
    if (fase === 'pergunta' && atual?.texto.includes('[[')) sons.bip()
  }, [fase, atual])

  useEffect(() => {
    if (fase === 'fim' && pct === 100) desbloquear('fluente')
  }, [fase, pct, desbloquear])

  const comecar = () => {
    setRodada(montarRodada())
    setI(0)
    setAcertos(0)
    setResposta(null)
    setFase('pergunta')
  }

  const responder = (autor: FraseQuiz['autor']) => {
    if (resposta) return
    setResposta(autor)
    if (autor === atual.autor) {
      setAcertos((a) => a + 1)
      sons.conquista()
    } else sons.clique()
  }

  const proxima = () => {
    if (i + 1 >= rodada.length) setFase('fim')
    else {
      setI((n) => n + 1)
      setResposta(null)
    }
  }

  const acertou = resposta !== null && resposta === atual?.autor

  return (
    <article className="min-w-0 border-2 border-[var(--texto)]">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--texto)] px-4 py-2.5">
        <h3 className="manchete-media text-xl">Quem disse: Naira ou Comitê?</h3>
        {fase === 'pergunta' && (
          <span className="rotulo numeros text-[var(--texto-2)]">
            Frase {i + 1}/{rodada.length} · acertos <span className="text-[var(--texto)]">{acertos}</span>
          </span>
        )}
      </header>

      <div className="papel-textura relative grid min-h-[360px] place-items-center p-6 md:p-10">
        <AnimatePresence mode="wait">
          {fase === 'inicio' && (
            <motion.div key="inicio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-xl text-center">
              <MessageCircle className="mx-auto h-10 w-10 text-[var(--destaque)]" aria-hidden="true" />
              <p className="manchete mt-3 text-4xl md:text-5xl">Você conhece a Naira?</p>
              <p className="mt-3 font-serif text-lg text-[var(--texto-2)]">
                Algumas frases são da Naira de verdade. Outras são do Comitê, que às vezes tenta imitar a Naira (e erra). Adivinhe quem disse cada uma.
              </p>
              <button type="button" onClick={comecar} className="mt-5 bg-[var(--destaque)] px-6 py-3 font-semibold uppercase tracking-wide text-white [font-stretch:80%] active:scale-[0.98]">
                Começar o quiz
              </button>
            </motion.div>
          )}

          {fase === 'pergunta' && atual && (
            <motion.div key={`p-${i}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="w-full max-w-2xl text-center">
              <p className="rotulo text-[var(--texto-2)]">Quem disse?</p>
              <blockquote className="mt-4 font-serif text-[clamp(2rem,6vw,3.4rem)] font-semibold leading-tight">
                “<Frase texto={atual.texto} />”
              </blockquote>

              {!resposta ? (
                <div className="mt-8 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => responder('naira')}
                    className="flex items-center justify-center gap-3 border-2 border-[var(--texto)] bg-[var(--color-tarja)] px-4 py-4 font-semibold uppercase text-[var(--color-tinta)] [font-stretch:80%] active:scale-[0.98]"
                  >
                    <img src={FOTO_PRINCIPAL} alt="" className="h-8 w-8 rounded-full object-cover" /> Naira
                  </button>
                  <button
                    type="button"
                    onClick={() => responder('comite')}
                    className="border-2 border-[var(--texto)] bg-[var(--texto)] px-4 py-4 font-semibold uppercase text-[var(--fundo)] [font-stretch:80%] active:scale-[0.98]"
                  >
                    Comitê
                  </button>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8" aria-live="polite">
                  <p className={`manchete flex items-center justify-center gap-2 text-4xl ${acertou ? 'text-[var(--color-fase-normal)]' : 'text-[var(--destaque)]'}`}>
                    {acertou ? <Check className="h-8 w-8" strokeWidth={3} aria-hidden="true" /> : <X className="h-8 w-8" strokeWidth={3} aria-hidden="true" />}
                    {acertou ? 'Acertou!' : 'Errou!'}
                  </p>
                  <p className="mt-1 rotulo text-[var(--texto-2)]">Quem disse: {atual.autor === 'naira' ? 'a Naira, de verdade' : 'o Comitê'}</p>
                  <p className="mx-auto mt-3 max-w-lg font-serif text-lg italic leading-snug">{atual.comentario}</p>
                  <button type="button" onClick={proxima} className="mt-5 border-2 border-[var(--texto)] px-6 py-2.5 font-semibold uppercase [font-stretch:80%] hover:bg-[var(--texto)] hover:text-[var(--fundo)]" autoFocus>
                    {i + 1 >= rodada.length ? 'Ver resultado' : 'Próxima frase'}
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {fase === 'fim' && (
            <motion.div key="fim" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-xl text-center">
              <p className="rotulo text-[var(--texto-2)]">Resultado</p>
              <p className="manchete numeros mt-2 text-7xl">
                {acertos}/{rodada.length}
              </p>
              <p className="manchete-media mt-2 text-3xl text-[var(--destaque)]">{classificacao.titulo}</p>
              <p className="mt-2 font-serif text-lg italic text-[var(--texto-2)]">{classificacao.texto}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Compartilhar
                  nomeArquivo="quiz-quem-disse.png"
                  texto={`Acertei ${acertos} de ${rodada.length} no quiz "Quem disse: Naira ou Comitê?". Classificação: ${classificacao.titulo}. Tente em ${location.host}`}
                  gerar={() =>
                    gerarCartaoManchete({
                      chapeu: 'Quiz',
                      titulo: `Acertei ${acertos} de ${rodada.length} no "Quem disse: Naira ou Comitê?"`,
                      linhaFina: `Classificação oficial: ${classificacao.titulo}. ${classificacao.texto}`,
                    })
                  }
                />
                <button type="button" onClick={comecar} className="flex items-center gap-2 px-3 py-3 underline underline-offset-2 hover:text-[var(--destaque)]">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Jogar de novo
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </article>
  )
}
