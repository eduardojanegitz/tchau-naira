import { Gift, RotateCcw, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { CONQUISTAS } from '../../config/conquistas'
import { gerarCartaoWrapped } from '../../lib/cartao'
import { lerEstatisticas, type EstatisticasPessoais } from '../../lib/estatisticasPessoais'
import { FOTO_PRINCIPAL } from '../../lib/fotos'
import { useEmissora } from '../../state/Emissora'
import { Compartilhar } from '../ui/Compartilhar'

const DURACAO_SLIDE = 6500

const TITULOS: [number, string][] = [
  [0, 'Estagiário(a) da emissora'],
  [25, 'Repórter de corredor'],
  [60, 'Correspondente honorário(a) de Piripiri'],
  [120, 'Âncora do plantão das 17h'],
  [220, 'Diretor(a) de Jornalismo de Importância Duvidosa'],
]

function tituloDoAno(pontos: number) {
  return [...TITULOS].reverse().find(([min]) => pontos >= min)![1]
}

function horaFavorita(horas: number[]) {
  let melhor = 16
  horas.forEach((v, h) => {
    if (v > horas[melhor]) melhor = h
  })
  return melhor
}

interface Slide {
  fundo: string
  tinta: string
  conteudo: ReactNode
}

/** Abre o Wrapped de qualquer lugar (ex.: comando do terminal). */
export function abrirWrapped() {
  document.dispatchEvent(new Event('abrir-wrapped'))
}

/** Naira Wrapped 2026 — a retrospectiva pessoal de cada visitante, estilo stories. */
export function Wrapped() {
  const { placar, conquistas, desbloquear } = useEmissora()
  const [aberto, setAberto] = useState(false)
  const [i, setI] = useState(0)
  const [est, setEst] = useState<EstatisticasPessoais>(lerEstatisticas)

  const abrir = useCallback(() => {
    setEst(lerEstatisticas())
    setI(0)
    setAberto(true)
  }, [])

  useEffect(() => {
    document.addEventListener('abrir-wrapped', abrir)
    return () => document.removeEventListener('abrir-wrapped', abrir)
  }, [abrir])

  const dados = useMemo(() => {
    const minutos = Math.round(est.segundosAssistindo / 60)
    const pontos = conquistas.size * 6 + est.dias.length * 5 + est.visitas + placar.explosoesTotal + est.avistamentos * 3 + est.requerimentos * 2
    const hora = horaFavorita(est.horas)
    const balao = placar.explosoesTotal
    return {
      minutos,
      tempo: minutos >= 60 ? `${Math.floor(minutos / 60)}h${String(minutos % 60).padStart(2, '0')}` : `${minutos} min`,
      cafes: Math.max(1, Math.ceil(minutos / 6)),
      hora,
      balao,
      pct: balao ? Math.max(0.1, Math.round((100 / (balao + 1)) * 10) / 10) : 0,
      titulo: tituloDoAno(pontos),
    }
  }, [est, conquistas.size, placar.explosoesTotal])

  const comentarioHora =
    dados.hora < 12 ? 'Você começa a contar cedo. O Comitê está preocupado.' : dados.hora < 16 ? 'Pós-almoço: o momento de maior fé do setor.' : 'Reta final. Você vive no limite.'

  const grande = 'manchete text-[clamp(5rem,26vw,11rem)] leading-[0.85]'
  const media = 'manchete-media text-[clamp(1.8rem,7vw,3rem)] leading-tight'
  const serif = 'mt-5 font-serif text-xl italic leading-snug opacity-85 md:text-2xl'

  const slides: Slide[] = [
    {
      fundo: '#E3241B',
      tinta: '#ffffff',
      conteudo: (
        <>
          <img src={FOTO_PRINCIPAL} alt="" className="h-28 w-28 rounded-full object-cover shadow-[0_0_0_5px_#FFD21F]" />
          <p className={`${media} mt-8`}>2026 foi um ano de muita expectativa.</p>
          <p className={serif}>Preparamos a sua retrospectiva. Ninguém pediu. Fizemos mesmo assim.</p>
        </>
      ),
    },
    {
      fundo: '#121110',
      tinta: '#FFD21F',
      conteudo: (
        <>
          <p className="rotulo opacity-70">Você sintonizou o Naira News em</p>
          <p className={grande}>{Math.max(1, est.dias.length)}</p>
          <p className={media}>{est.dias.length === 1 ? 'dia diferente' : 'dias diferentes'}</p>
          <p className={`${serif} text-[#f2eee6]`}>
            Foram {Math.max(1, est.visitas)} visitas ao todo. A Naira saiu todos esses dias. Você conferiu.
          </p>
        </>
      ),
    },
    {
      fundo: '#FFD21F',
      tinta: '#121110',
      conteudo: (
        <>
          <p className="rotulo opacity-70">Tempo de olho no contador</p>
          <p className={grande}>{dados.tempo}</p>
          <p className={serif}>
            Daria para tomar {dados.cafes} {dados.cafes === 1 ? 'café' : 'cafés'}. Ou sair mais cedo (requerimento indeferido).
          </p>
        </>
      ),
    },
    {
      fundo: '#1F3A8A',
      tinta: '#ffffff',
      conteudo: (
        <>
          <p className="rotulo opacity-70">Seu horário favorito de ansiedade</p>
          <p className={grande}>{String(dados.hora).padStart(2, '0')}h</p>
          <p className={serif}>{comentarioHora}</p>
        </>
      ),
    },
    {
      fundo: '#f2eee6',
      tinta: '#121110',
      conteudo: (
        <>
          <p className="rotulo opacity-70">Balões estourados</p>
          <p className={`${grande} text-[#E3241B]`}>{dados.balao}</p>
          <p className={serif}>
            {dados.balao
              ? `Isso te coloca entre os ${dados.pct.toLocaleString('pt-BR')}% mais pneumáticos do setor.`
              : 'Nenhum. Você respeita a integridade pneumática da Naira. Raro.'}
          </p>
        </>
      ),
    },
    {
      fundo: '#121110',
      tinta: '#f2eee6',
      conteudo: (
        <>
          <p className="rotulo text-[#FFD21F]">Relatório de atividades suspeitas</p>
          <ul className="mt-6 space-y-5">
            {[
              [est.avistamentos, est.avistamentos === 1 ? 'Naira avistada escondida' : 'Nairas avistadas escondidas'],
              [est.requerimentos, 'requerimentos de saída protocolados (quase todos indeferidos)'],
              [est.emergencias, 'botões de emergência apertados indevidamente'],
              [placar.recordeBaiao, 'pratos de baião interceptados no seu recorde'],
            ].map(([n, t]) => (
              <li key={t as string} className="flex items-baseline gap-4">
                <span className="manchete numeros w-24 shrink-0 text-right text-6xl text-[#FFD21F]">{n}</span>
                <span className="font-serif text-xl italic leading-snug">{t}</span>
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      fundo: '#E3241B',
      tinta: '#ffffff',
      conteudo: (
        <>
          <p className="rotulo text-[#FFD21F]">Seu título de 2026</p>
          <p className="manchete mt-3 text-[clamp(3rem,13vw,6rem)] leading-[0.9]">{dados.titulo}</p>
          <p className={serif}>
            {conquistas.size} de {CONQUISTAS.length} conquistas desbloqueadas. Em 2027 tem mais. A Naira continua saindo às 17h.
          </p>
          <div className="mt-8 flex flex-wrap gap-3" onClick={(e) => e.stopPropagation()}>
            <Compartilhar
              rotulo="Compartilhar meu Wrapped"
              className="border-white bg-white text-[#121110] hover:bg-[#FFD21F] hover:text-[#121110]"
              nomeArquivo="naira-wrapped-2026.png"
              texto={`Meu título no Naira Wrapped 2026: ${dados.titulo}. Veja o seu em ${location.host}`}
              gerar={() =>
                gerarCartaoWrapped({
                  titulo: dados.titulo,
                  linhas: [
                    [String(Math.max(1, est.dias.length)), 'dias acompanhando a cobertura'],
                    [dados.tempo, 'de olho no contador'],
                    [`${String(dados.hora).padStart(2, '0')}h`, 'horário favorito de ansiedade'],
                    [String(dados.balao), 'balões da Naira estourados'],
                  ],
                })
              }
            />
            <button type="button" onClick={() => setI(0)} className="flex items-center gap-2 px-3 py-3 underline underline-offset-2">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Ver de novo
            </button>
          </div>
        </>
      ),
    },
  ]

  const ultimo = i === slides.length - 1

  // avanço automático; o último slide fica parado
  useEffect(() => {
    if (!aberto) return
    if (ultimo) {
      desbloquear('wrapped')
      return
    }
    const t = window.setTimeout(() => setI((n) => n + 1), DURACAO_SLIDE)
    return () => clearTimeout(t)
  }, [aberto, i, ultimo, desbloquear])

  useEffect(() => {
    if (!aberto) return
    document.body.style.overflow = 'hidden'
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false)
      if (e.key === 'ArrowRight') setI((n) => Math.min(slides.length - 1, n + 1))
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1))
    }
    window.addEventListener('keydown', aoTeclar)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', aoTeclar)
    }
  }, [aberto, slides.length])

  const tocar = (e: MouseEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    if (e.clientX - r.left < r.width * 0.3) setI((n) => Math.max(0, n - 1))
    else setI((n) => Math.min(slides.length - 1, n + 1))
  }

  const s = slides[i]

  return (
    <>
      <section aria-labelledby="titulo-wrapped" className="border-y-4 border-[var(--texto)] bg-[var(--color-sinal)] text-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-6 px-4 py-12 md:px-8 md:py-16">
          <Gift className="h-14 w-14 shrink-0 text-[var(--color-tarja)]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="rotulo text-[var(--color-tarja)]">Especial de fim de ano</p>
            <h2 id="titulo-wrapped" className="manchete text-[2.6rem] md:text-[4rem]">
              Seu Naira Wrapped 2026
            </h2>
            <p className="font-serif text-lg italic opacity-85">Quantas vezes você conferiu o contador? Qual é o seu título do ano? A emissora contou tudo (só no seu navegador).</p>
          </div>
          <button type="button" onClick={abrir} className="bg-[var(--color-tarja)] px-7 py-4 font-semibold uppercase tracking-wide text-[var(--color-tinta)] [font-stretch:80%] active:scale-[0.98]">
            Ver minha retrospectiva
          </button>
        </div>
      </section>

      <AnimatePresence>
        {aberto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Naira Wrapped 2026"
            className="fixed inset-0 z-[170] flex items-center justify-center bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative flex h-full w-full max-w-md cursor-pointer select-none flex-col overflow-hidden md:h-[92vh] md:rounded-xl"
              animate={{ backgroundColor: s.fundo, color: s.tinta }}
              transition={{ duration: 0.4 }}
              onClick={tocar}
            >
              {/* barras de progresso */}
              <div className="absolute inset-x-3 top-3 z-10 flex gap-1" aria-hidden="true">
                {slides.map((_, n) => (
                  <div key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-current/25">
                    <motion.div
                      key={`${n}-${i}`}
                      className="h-full bg-current"
                      initial={{ width: n < i ? '100%' : '0%' }}
                      animate={{ width: n < i ? '100%' : n === i ? '100%' : '0%' }}
                      transition={n === i && !ultimo ? { duration: DURACAO_SLIDE / 1000, ease: 'linear' } : { duration: 0 }}
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setAberto(false)
                }}
                className="absolute right-3 top-6 z-10 p-2"
                aria-label="Fechar retrospectiva"
              >
                <X className="h-5 w-5" />
              </button>
              <p className="rotulo absolute left-4 top-7 text-[0.6rem] opacity-70">Naira Wrapped 2026</p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={i}
                  className="flex flex-1 flex-col justify-center px-7 pb-10 pt-16"
                  initial={{ opacity: 0, y: 30, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.35 }}
                >
                  {s.conteudo}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
