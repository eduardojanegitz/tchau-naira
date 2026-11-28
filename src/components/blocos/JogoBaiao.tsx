import { Heart, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BAIAO_ACERTO, BAIAO_ERRO, MIDIA, REGRAS_BAIAO } from '../../config/originais'
import { sortear } from '../../lib/aleatorio'
import { sons } from '../../lib/som'
import { useEmissora } from '../../state/Emissora'

type Estado = 'parado' | 'jogando' | 'fim'

/**
 * "Jogar o jogo do Baião" do original, como treinamento de interceptação.
 * Mesmas regras: o prato aparece num lugar aleatório, some em 1,5s,
 * 3 vidas, 1s de pausa após cada acerto. Posições em % (funciona no celular).
 */
export function JogoBaiao() {
  const { registrar, placar, desbloquear } = useEmissora()
  const [estado, setEstado] = useState<Estado>('parado')
  const [pos, setPos] = useState({ x: 50, y: 50 })
  const [visivel, setVisivel] = useState(false)
  const [pontos, setPontos] = useState(0)
  const [vidas, setVidas] = useState<number>(REGRAS_BAIAO.vidas)
  const [mensagem, setMensagem] = useState('')
  const [rodada, setRodada] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  const limpar = () => window.clearTimeout(timer.current)

  const novaRodada = useCallback(() => {
    setPos({ x: 8 + Math.random() * 84, y: 12 + Math.random() * 76 })
    setVisivel(true)
    setRodada((r) => r + 1)
    timer.current = window.setTimeout(() => {
      setVisivel(false)
      setMensagem(sortear(BAIAO_ERRO))
      setVidas((v) => v - 1)
    }, REGRAS_BAIAO.tempoParaClicarMs)
  }, [])

  // Como no original: cada vida perdida dispara a próxima rodada.
  useEffect(() => {
    if (estado !== 'jogando') return
    if (vidas <= 0) {
      setEstado('fim')
      return
    }
    novaRodada()
    return limpar
  }, [vidas, estado, novaRodada])

  useEffect(() => {
    if (estado === 'fim' && pontos > placar.recordeBaiao) registrar(() => ({ recordeBaiao: pontos }))
  }, [estado, pontos, placar.recordeBaiao, registrar])

  useEffect(() => limpar, [])

  const acertar = () => {
    limpar()
    sons.clique()
    setVisivel(false)
    const n = pontos + 1
    setPontos(n)
    if (n >= 5) desbloquear('baiao')
    setMensagem(sortear(BAIAO_ACERTO))
    timer.current = window.setTimeout(novaRodada, REGRAS_BAIAO.pausaAposAcertoMs)
  }

  const iniciar = () => {
    limpar()
    setPontos(0)
    setMensagem('')
    setVidas(REGRAS_BAIAO.vidas)
    setEstado('jogando')
  }

  return (
    <article className="min-w-0 border-2 border-[var(--texto)]">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--texto)] px-4 py-2.5">
        <h3 className="manchete-media text-xl">Treinamento de interceptação de baião</h3>
        <div className="flex items-center gap-4">
          <span className="rotulo numeros text-[var(--texto-2)]">
            Pontos <span className="text-[var(--texto)]">{pontos}</span>
          </span>
          <span className="flex gap-0.5" aria-label={`Vidas: ${Math.max(0, vidas)}`}>
            {Array.from({ length: REGRAS_BAIAO.vidas }, (_, i) => (
              <Heart
                key={i}
                className={`h-4 w-4 ${i < vidas ? 'fill-[var(--color-sinal)] text-[var(--color-sinal)]' : 'text-[var(--texto-2)] opacity-40'}`}
                aria-hidden="true"
              />
            ))}
          </span>
          <span className="rotulo numeros hidden text-[var(--texto-2)] sm:inline">Recorde {placar.recordeBaiao}</span>
        </div>
      </header>

      <div
        className="papel-textura relative h-[340px] overflow-hidden md:h-[420px]"
        style={{
          backgroundImage:
            'linear-gradient(var(--linha) 1px, transparent 1px), linear-gradient(90deg, var(--linha) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      >
        {estado === 'jogando' && (
          <>
            <AnimatePresence>
              {visivel && (
                <motion.button
                  key={rodada}
                  type="button"
                  onClick={acertar}
                  aria-label="Interceptar o prato de baião"
                  className="absolute grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center md:h-28 md:w-28"
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                >
                  <span className="absolute inset-0 rounded-full border-2 border-dashed border-[var(--destaque)] [animation:girar_3s_linear_infinite]" />
                  <img src={MIDIA.baiao} alt="" className="h-[86%] w-[86%] object-contain" draggable={false} />
                  <motion.span
                    className="absolute -bottom-2 left-1/2 h-1 -translate-x-1/2 bg-[var(--destaque)]"
                    initial={{ width: '80%' }}
                    animate={{ width: '0%' }}
                    transition={{ duration: REGRAS_BAIAO.tempoParaClicarMs / 1000, ease: 'linear' }}
                  />
                </motion.button>
              )}
            </AnimatePresence>
            <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center font-serif text-lg italic" aria-live="polite">
              {mensagem}
            </p>
          </>
        )}

        {estado !== 'jogando' && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div className="max-w-md">
              {estado === 'fim' ? (
                <>
                  <p className="manchete text-5xl md:text-7xl">Fim do Baião</p>
                  <p className="mt-2 font-serif text-xl">
                    Pontuação final: <span className="numeros font-semibold">{pontos}</span>
                  </p>
                  <p className="mt-1 font-serif italic text-[var(--texto-2)]">{mensagem}</p>
                </>
              ) : (
                <>
                  <img src={MIDIA.baiao} alt="" className="mx-auto h-24 w-24 object-contain" />
                  <p className="manchete-media mt-3 text-3xl">Desafio do Baião</p>
                  <p className="mt-2 font-serif text-lg text-[var(--texto-2)]">
                    O prato aparece e some em 1,5 segundo. Intercepte o máximo que puder. Você tem 3 vidas.
                  </p>
                </>
              )}
              <button
                type="button"
                onClick={iniciar}
                className="mt-5 inline-flex items-center gap-2 bg-[var(--destaque)] px-6 py-3 font-semibold uppercase tracking-wide text-white [font-stretch:80%] active:scale-[0.98]"
              >
                {estado === 'fim' && <RotateCcw className="h-4 w-4" aria-hidden="true" />}
                {estado === 'fim' ? 'Jogar de novo' : 'Jogar o jogo do Baião'}
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
