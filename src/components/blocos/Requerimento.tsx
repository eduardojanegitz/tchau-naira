import { FileText, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type FormEvent } from 'react'
import { HORARIOS, MOTIVOS, PARECERES, RESPOSTAS_POR_MOTIVO, type ParecerId } from '../../config/requerimentos'
import { sortear } from '../../lib/aleatorio'
import { gerarCartaoOficio } from '../../lib/cartao'
import { sons } from '../../lib/som'
import { somar } from '../../lib/estatisticasPessoais'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'
import { Compartilhar } from '../ui/Compartilhar'

const OUTRO = '__outro__'
const ANALISE = ['Lendo o requerimento...', 'Consultando o regimento interno...', 'Convocando reunião extraordinária...', 'Procurando o carimbo...']

interface Decisao {
  numero: string
  nome: string
  motivo: string
  horario: string
  parecer: ParecerId
  justificativa: string
}

function decidir(motivo: string): { parecer: ParecerId; justificativa: string } {
  const especifica = RESPOSTAS_POR_MOTIVO[motivo]
  if (especifica && Math.random() < 0.7) return especifica
  const total = Object.values(PARECERES).reduce((s, p) => s + p.peso, 0)
  let r = Math.random() * total
  for (const [id, p] of Object.entries(PARECERES) as [ParecerId, (typeof PARECERES)[ParecerId]][]) {
    r -= p.peso
    if (r <= 0) return { parecer: id, justificativa: sortear(p.justificativas) }
  }
  return { parecer: 'indeferido', justificativa: sortear(PARECERES.indeferido.justificativas) }
}

/** Protocolo de saída antecipada: preenche, o Comitê analisa, sai o ofício carimbado. */
export function Requerimento() {
  const { agora } = useRelogio()
  const { desbloquear } = useEmissora()
  const [nome, setNome] = useState('')
  const [motivo, setMotivo] = useState(MOTIVOS[0])
  const [outro, setOutro] = useState('')
  const [horario, setHorario] = useState(HORARIOS[0])
  const [erro, setErro] = useState('')
  const [analisando, setAnalisando] = useState(false)
  const [passoAnalise, setPassoAnalise] = useState(0)
  const [decisao, setDecisao] = useState<Decisao | null>(null)

  const data = agora.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

  useEffect(() => {
    if (!analisando) return
    const t = window.setInterval(() => setPassoAnalise((p) => Math.min(ANALISE.length - 1, p + 1)), 450)
    return () => clearInterval(t)
  }, [analisando])

  const protocolar = (e: FormEvent) => {
    e.preventDefault()
    const n = nome.trim()
    const m = motivo === OUTRO ? outro.trim() : motivo
    if (n.length < 2) return setErro('Informe seu nome. O Comitê não aceita requerimentos anônimos (só fofocas).')
    if (m.length < 4) return setErro('Descreva o motivo. "Porque sim" não é motivo, segundo o regimento.')
    setErro('')
    setDecisao(null)
    setPassoAnalise(0)
    setAnalisando(true)
    window.setTimeout(() => {
      const d = decidir(m)
      setDecisao({
        numero: `${Math.floor(1000 + Math.random() * 8999).toLocaleString('pt-BR')}/${agora.getFullYear()}`,
        nome: n,
        motivo: m,
        horario,
        ...d,
      })
      setAnalisando(false)
      desbloquear('requerente')
      somar('requerimentos')
      if (d.parecer === 'deferido') desbloquear('milagre')
      window.setTimeout(() => sons.carimbo(), 650)
    }, 1900)
  }

  const p = decisao ? PARECERES[decisao.parecer] : null
  const rotuloCampo = 'rotulo mb-1.5 block text-[var(--texto-2)]'
  const entrada = 'w-full border-2 border-[var(--texto)] bg-[#fbf8f1] px-3 py-2 text-[#1c1b19] outline-none focus:border-[var(--destaque)]'

  return (
    <div className="mt-16 grid gap-8 border-t-2 border-[var(--texto)] pt-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
      <div>
        <p className="rotulo text-[var(--destaque)]">Protocolo geral · Atendimento ao servidor</p>
        <h3 className="manchete mt-2 text-[2.6rem] md:text-[3.4rem]">Requerimento de saída antecipada</h3>
        <p className="mt-2 font-serif text-lg italic text-[var(--texto-2)]">
          Quer sair antes das 17h? Protocole seu pedido. O Comitê analisa com todo o rigor que o assunto não merece.
        </p>

        <form onSubmit={protocolar} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="req-nome" className={rotuloCampo}>
              Nome do requerente
            </label>
            <input id="req-nome" value={nome} onChange={(e) => setNome(e.target.value)} className={entrada} maxLength={40} placeholder="Seu nome" autoComplete="off" />
          </div>
          <div>
            <label htmlFor="req-motivo" className={rotuloCampo}>
              Motivo
            </label>
            <select id="req-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} className={entrada}>
              {MOTIVOS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              <option value={OUTRO}>Outro motivo (escrever)...</option>
            </select>
            {motivo === OUTRO && (
              <input
                aria-label="Descreva o motivo"
                value={outro}
                onChange={(e) => setOutro(e.target.value)}
                className={`${entrada} mt-2`}
                maxLength={90}
                placeholder="Meu gato marcou uma reunião comigo"
                autoFocus
              />
            )}
          </div>
          <div>
            <label htmlFor="req-hora" className={rotuloCampo}>
              Horário de saída pretendido
            </label>
            <select id="req-hora" value={horario} onChange={(e) => setHorario(e.target.value)} className={entrada}>
              {HORARIOS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>
          {erro && (
            <p role="alert" className="text-sm font-medium text-[var(--destaque)]">
              {erro}
            </p>
          )}
          <button
            type="submit"
            disabled={analisando}
            className="flex items-center gap-2 bg-[var(--destaque)] px-6 py-3 font-semibold uppercase tracking-wide text-white [font-stretch:80%] active:scale-[0.98] disabled:opacity-60"
          >
            <FileText className="h-4 w-4" aria-hidden="true" /> {analisando ? 'Em análise...' : 'Protocolar requerimento'}
          </button>
        </form>
      </div>

      {/* ofício */}
      <div className="min-w-0" aria-live="polite">
        <AnimatePresence mode="wait">
          {analisando && (
            <motion.div key="analise" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid h-full min-h-[22rem] place-items-center border-2 border-dashed border-[var(--linha)] p-8 text-center">
              <div>
                <motion.div className="mx-auto h-10 w-10 border-4 border-[var(--texto)] border-t-[var(--destaque)]" animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }} />
                <p className="manchete-media mt-4 text-2xl">{ANALISE[passoAnalise]}</p>
              </div>
            </motion.div>
          )}

          {!analisando && !decisao && (
            <motion.div key="vazio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid h-full min-h-[22rem] place-items-center border-2 border-dashed border-[var(--linha)] p-8 text-center">
              <p className="font-serif text-lg italic text-[var(--texto-2)]">O ofício com o parecer do Comitê aparecerá aqui.</p>
            </motion.div>
          )}

          {decisao && p && (
            <motion.div key={decisao.numero} initial={{ opacity: 0, y: 30, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: -0.6 }} transition={{ type: 'spring', stiffness: 160, damping: 18 }}>
              <article className="papel-textura relative bg-[#fbf8f1] px-6 py-7 text-[#1c1b19] shadow-[0_22px_40px_-24px_rgb(0_0_0/0.45)] md:px-10 md:py-10">
                <header className="border-b-2 border-double border-[#1c1b19] pb-3 text-center">
                  <p className="rotulo text-[0.58rem] text-[#6b665d]">República do Setor · Comitê de Acompanhamento da Saída</p>
                  <p className="mt-1 font-serif text-2xl font-semibold">Ofício nº {decisao.numero}</p>
                </header>
                <p className="mt-5 font-serif text-lg leading-relaxed">
                  Eu, <strong>{decisao.nome}</strong>, venho respeitosamente requerer autorização para deixar o setor às <strong>{decisao.horario}</strong>, pelo
                  seguinte motivo: <em>“{decisao.motivo}”</em>.
                </p>
                <p className="rotulo mt-6 text-[0.6rem] text-[#6b665d]">Parecer do Comitê</p>
                <p className="mt-1 font-serif text-lg italic leading-snug">{decisao.justificativa}</p>
                <p className="mt-6 font-serif text-sm italic text-[#6b665d]">Piripiri (por afinidade), {data}.</p>
                <div className="mt-8 h-24" aria-hidden="true" />
                <motion.div
                  initial={{ scale: 3, opacity: 0, rotate: -35 }}
                  animate={{ scale: 1, opacity: 0.9, rotate: -11 }}
                  transition={{ delay: 0.5, type: 'spring', stiffness: 420, damping: 15 }}
                  className="absolute bottom-7 right-6 border-[5px] px-4 py-2 text-center mix-blend-multiply md:right-10"
                  style={{ borderColor: p.cor, color: p.cor }}
                  aria-label={`Carimbo: ${p.carimbo}`}
                >
                  <p className="manchete text-3xl md:text-4xl">{p.carimbo}</p>
                  <p className="rotulo text-[0.5rem]">Comitê · {decisao.numero}</p>
                </motion.div>
              </article>
              <div className="mt-4 flex flex-wrap gap-3">
                <Compartilhar
                  rotulo="Compartilhar ofício"
                  nomeArquivo="oficio-saida-antecipada.png"
                  texto={`Meu requerimento de saída antecipada foi ${p.carimbo.toLowerCase()} pelo Comitê. Protocole o seu em ${location.host}`}
                  gerar={() =>
                    gerarCartaoOficio({
                      numero: decisao.numero,
                      nome: decisao.nome,
                      motivo: decisao.motivo,
                      horario: decisao.horario,
                      parecer: p.carimbo,
                      justificativa: decisao.justificativa,
                      cor: p.cor,
                      data,
                    })
                  }
                />
                <button type="button" onClick={() => setDecisao(null)} className="flex items-center gap-2 px-3 py-3 text-sm underline underline-offset-2 hover:text-[var(--destaque)]">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Novo requerimento
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
