import { animate, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { EXPEDIENTE } from '../../config/expediente'
import {
  ansiedade,
  consultasAoRelogio,
  consultasPorHora,
  curvaExpectativa,
  indiceDramatizacao,
  probabilidadeJaVai,
} from '../../lib/estatisticas'
import { horaDeSaida, progressoDoExpediente } from '../../lib/tempo'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'
import { CabecalhoBloco } from '../ui/CabecalhoBloco'
import { Etiqueta } from '../ui/Etiqueta'

const LINHAS_REAIS = __LINHAS_DE_CODIGO__
const LINHAS_NECESSARIAS = 12

/** Bloco 05 — Números de importância questionável. */
export function Estatisticas() {
  const { agora, situacao, fase } = useRelogio()
  const { emergenciaAtiva } = useEmissora()
  const t = progressoDoExpediente(situacao, agora)
  const fimDeSemana = situacao.tipo === 'fimDeSemana'
  const nivel = emergenciaAtiva ? 5 : fase.id === 'folga' ? 0 : fase.nivel
  const segundo = Math.floor(agora.getTime() / 2000)

  return (
    <section aria-labelledby="bloco-numeros" className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
      <CabecalhoBloco
        id="bloco-numeros"
        numero="05"
        titulo="Números que ninguém pediu"
        chamada="Levantamento exclusivo do Instituto Datanaira. Metodologia: chute bem-intencionado. Margem de erro: sim."
        aSeguir="Previsão do tempo de Piripiri"
      />

      <div className="grid gap-px overflow-hidden border-2 border-[var(--texto)] bg-[var(--texto)] md:grid-cols-6">
        <Painel className="md:col-span-6" titulo="Curva de expectativa do setor" etiqueta="simulado" nota="% de expectativa coletiva ao longo do expediente. O vale das 13h é o efeito baião-de-dois.">
          <CurvaExpectativa t={fimDeSemana ? -1 : t} saida={horaDeSaida(agora)} />
        </Painel>

        <Painel className="md:col-span-3 lg:col-span-2" titulo="Consultas ao relógio hoje" etiqueta="simulado" nota="Estimativa para 12 pessoas. Inclui olhadas disfarçadas.">
          <Contador valor={fimDeSemana ? 0 : consultasAoRelogio(t)} className="manchete numeros text-7xl" />
          <BarrasPorHora t={fimDeSemana ? 0 : t} />
        </Painel>

        <Painel className="md:col-span-3 lg:col-span-2" titulo={'Probabilidade de alguém dizer "já vai embora?"'} etiqueta="simulado" nota="Modelo cúbico. Cresce assustadoramente depois das 16h.">
          <Anel valor={fimDeSemana ? 0 : situacao.tipo === 'encerrado' ? 100 : probabilidadeJaVai(t)} />
        </Painel>

        <Painel className="md:col-span-3 lg:col-span-2" titulo="Índice de dramatização" etiqueta="simulado" nota="Escala Richter de dramas corporativos (0 a 10).">
          <Dramatizacao valor={fimDeSemana ? 0.4 : indiceDramatizacao(nivel, Math.floor(segundo / 5))} />
        </Painel>

        <Painel className="md:col-span-3 lg:col-span-6" titulo="Ansiedade coletiva · ao vivo" etiqueta="simulado" nota="Atualizado a cada 2 segundos, sem nenhum motivo.">
          <Sparkline valorAtual={fimDeSemana ? 4 : ansiedade(nivel, segundo)} chave={segundo} />
        </Painel>

        <Painel className="md:col-span-6 lg:col-span-6" titulo="Esforço investido neste site" etiqueta="real" nota="Contadas automaticamente a cada publicação. Ninguém solicitou nenhuma delas.">
          <Esforco />
        </Painel>
      </div>
    </section>
  )
}

function Painel({
  titulo,
  etiqueta,
  nota,
  children,
  className = '',
}: {
  titulo: string
  etiqueta: 'real' | 'simulado'
  nota: string
  children: ReactNode
  className?: string
}) {
  return (
    <figure className={`flex min-w-0 flex-col bg-[var(--fundo)] p-5 md:p-6 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <figcaption className="manchete-media text-lg">{titulo}</figcaption>
        <Etiqueta tipo={etiqueta} />
      </div>
      <div className="flex-1">{children}</div>
      <p className="mt-4 border-t border-[var(--linha)] pt-3 text-xs text-[var(--texto-2)]">{nota}</p>
    </figure>
  )
}

/** Número que conta até o valor quando aparece na tela. */
function Contador({ valor, className, sufixo = '' }: { valor: number; className?: string; sufixo?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const visto = useInView(ref, { once: true })
  const reduzir = useReducedMotion()
  const [mostrado, setMostrado] = useState(0)
  const anterior = useRef(0)

  useEffect(() => {
    if (!visto) return
    if (reduzir) {
      setMostrado(valor)
      return
    }
    const c = animate(anterior.current, valor, {
      duration: anterior.current === 0 ? 1.6 : 0.6,
      ease: 'easeOut',
      onUpdate: (v) => setMostrado(v),
    })
    anterior.current = valor
    return () => c.stop()
  }, [valor, visto, reduzir])

  return (
    <span ref={ref} className={className}>
      {Math.round(mostrado).toLocaleString('pt-BR')}
      {sufixo}
    </span>
  )
}

function CurvaExpectativa({ t, saida }: { t: number; saida: number }) {
  const L = 640
  const A = 200
  const inicio = EXPEDIENTE.inicioCobertura
  const pontos = useMemo(
    () => Array.from({ length: 61 }, (_, i) => [(i / 60) * L, A - (curvaExpectativa(i / 60) / 100) * A] as const),
    [],
  )
  const d = pontos.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const ativo = t >= 0
  const xAgora = Math.max(0, t) * L
  const yAgora = A - (curvaExpectativa(Math.max(0, t)) / 100) * A
  const horas = saida - inicio

  return (
    <div className="relative">
      <svg viewBox={`-8 -14 ${L + 16} ${A + 40}`} className="h-auto w-full" role="img" aria-label={`Expectativa atual: ${Math.round(curvaExpectativa(Math.max(0, t)))}%`}>
        {[0, 25, 50, 75, 100].map((p) => (
          <g key={p}>
            <line x1="0" x2={L} y1={A - (p / 100) * A} y2={A - (p / 100) * A} stroke="var(--linha)" strokeDasharray={p ? '2 4' : undefined} />
            <text x={L} y={A - (p / 100) * A - 4} textAnchor="end" fontSize="10" fill="var(--texto-2)" fontFamily="IBM Plex Mono">
              {p}%
            </text>
          </g>
        ))}
        {Array.from({ length: horas + 1 }, (_, i) => (
          <text key={i} x={(i / horas) * L} y={A + 18} fontSize="10" textAnchor="middle" fill="var(--texto-2)" fontFamily="IBM Plex Mono">
            {inicio + i}h
          </text>
        ))}
        <path d={`${d} L${L},${A} L0,${A} Z`} fill="var(--texto)" opacity="0.06" />
        <path d={d} fill="none" stroke="var(--texto-2)" strokeWidth="1.5" strokeDasharray="4 4" />
        {ativo && (
          <>
            <clipPath id="ate-agora">
              <rect x="-8" y="-20" width={xAgora + 8} height={A + 40} />
            </clipPath>
            <motion.path
              d={d}
              fill="none"
              stroke="var(--destaque)"
              strokeWidth="3.5"
              clipPath="url(#ate-agora)"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, ease: 'easeInOut' }}
            />
            <line x1={xAgora} x2={xAgora} y1={-10} y2={A} stroke="var(--texto)" strokeWidth="1" />
            <circle cx={xAgora} cy={yAgora} r="6" fill="var(--destaque)" />
            <circle cx={xAgora} cy={yAgora} r="6" fill="none" stroke="var(--destaque)" className="pulso-anel" style={{ transformOrigin: `${xAgora}px ${yAgora}px` }} />
            <text x={Math.min(xAgora + 10, L - 90)} y={Math.max(yAgora - 12, 4)} fontSize="12" fontWeight="700" fill="var(--texto)" fontFamily="IBM Plex Mono">
              AGORA · {Math.round(curvaExpectativa(t))}%
            </text>
          </>
        )}
      </svg>
      {!ativo && <p className="rotulo absolute inset-0 grid place-items-center text-[var(--texto-2)]">Sem expediente, sem expectativa.</p>}
    </div>
  )
}

function BarrasPorHora({ t }: { t: number }) {
  const valores = consultasPorHora(9)
  const max = Math.max(...valores)
  return (
    <div className="mt-4 flex h-16 items-end gap-1" aria-hidden="true">
      {valores.map((v, i) => {
        const passou = (i + 1) / valores.length <= t + 1e-6
        const atual = i / valores.length <= t && !passou
        return (
          <motion.div
            key={i}
            className="flex-1"
            style={{ background: atual ? 'var(--destaque)' : passou ? 'var(--texto)' : 'var(--linha)' }}
            initial={{ height: 0 }}
            whileInView={{ height: `${Math.max(6, (v / max) * 100)}%` }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.5 }}
          />
        )
      })}
    </div>
  )
}

function Anel({ valor }: { valor: number }) {
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0 -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--linha)" strokeWidth="12" />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="var(--destaque)"
          strokeWidth="12"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - valor / 100) }}
          animate={{ strokeDashoffset: c * (1 - valor / 100) }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div>
        <Contador valor={valor} sufixo="%" className="manchete numeros text-6xl" />
        <p className="mt-1 font-serif text-sm italic text-[var(--texto-2)]">
          {valor > 80 ? 'Alguém já disse. Com certeza.' : valor > 40 ? 'Está no ar. Literalmente.' : 'Por enquanto, ninguém ousou.'}
        </p>
      </div>
    </div>
  )
}

function Dramatizacao({ valor }: { valor: number }) {
  const legendas = ['Calmaria', 'Suspiro', 'Novela das 6', 'Novela das 9', 'Final de novela', 'Ópera']
  return (
    <div>
      <p className="manchete numeros text-6xl">
        {valor.toFixed(1).replace('.', ',')}
        <span className="text-2xl text-[var(--texto-2)]">/10</span>
      </p>
      <div className="mt-4 grid grid-cols-10 gap-1" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <motion.span
            key={i}
            className="h-6"
            animate={{
              background: i < Math.round(valor) ? (i >= 7 ? 'var(--color-sinal)' : 'var(--texto)') : 'var(--linha)',
            }}
            transition={{ duration: 0.3, delay: i * 0.03 }}
          />
        ))}
      </div>
      <p className="rotulo mt-2 text-[var(--texto-2)]">Classificação: {legendas[Math.min(5, Math.floor(valor / 2))]}</p>
    </div>
  )
}

function Sparkline({ valorAtual, chave }: { valorAtual: number; chave: number }) {
  const [serie, setSerie] = useState<number[]>(() => Array.from({ length: 30 }, () => valorAtual))
  useEffect(() => {
    setSerie((s) => [...s.slice(1), valorAtual])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])
  const L = 300
  const A = 80
  const d = serie.map((v, i) => `${i ? 'L' : 'M'}${(i / (serie.length - 1)) * L},${A - (v / 100) * A}`).join(' ')
  return (
    <div className="flex items-end gap-5">
      <div className="shrink-0">
        <p className="manchete numeros text-6xl">{Math.round(valorAtual)}</p>
        <p className="rotulo text-[var(--texto-2)]">pontos de ansiedade</p>
      </div>
      <svg viewBox={`0 0 ${L} ${A}`} className="h-20 min-w-0 flex-1" preserveAspectRatio="none" aria-hidden="true">
        <path d={d} fill="none" stroke="var(--destaque)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <circle cx={L} cy={A - (valorAtual / 100) * A} r="3" fill="var(--destaque)" />
      </svg>
    </div>
  )
}

function Esforco() {
  const max = LINHAS_REAIS
  return (
    <div className="space-y-4">
      {[
        { rotulo: 'Linhas de código deste site', valor: LINHAS_REAIS, destaque: true },
        { rotulo: 'Linhas necessárias para um contador', valor: LINHAS_NECESSARIAS, destaque: false },
      ].map((b) => (
        <div key={b.rotulo} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 md:grid-cols-[260px_1fr_auto]">
          <p className="text-sm">{b.rotulo}</p>
          <div className="order-3 col-span-2 h-7 bg-[var(--linha)] md:order-none md:col-span-1">
            <motion.div
              className="h-full"
              style={{ background: b.destaque ? 'var(--destaque)' : 'var(--texto)' }}
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.max(0.6, (b.valor / max) * 100)}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
            />
          </div>
          <Contador valor={b.valor} className="manchete numeros text-right text-3xl" />
        </div>
      ))}
      <p className="font-serif text-lg italic">
        Desproporção: <span className="numeros font-semibold not-italic">{Math.round(LINHAS_REAIS / LINHAS_NECESSARIAS)}×</span> mais esforço do que o necessário. Exatamente como planejado.
      </p>
    </div>
  )
}
