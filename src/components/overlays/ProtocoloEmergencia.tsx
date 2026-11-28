import { Siren, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { DESFECHO_EMERGENCIA, MANUTENCAO_BOTAO_MS, PROTOCOLO_EMERGENCIA } from '../../config/emergencia'
import { sons } from '../../lib/som'
import { somar } from '../../lib/estatisticasPessoais'
import { useEmissora } from '../../state/Emissora'

/**
 * Executa o protocolo do botão de emergência: sirene visual, etapas absurdas,
 * a interface "treme" e, no fim, tudo volta ao normal com um ofício de desculpas.
 */
export function ProtocoloEmergencia() {
  const { pedidoEmergencia, emergenciaAtiva, iniciarEmergencia, encerrarEmergencia, registrar, placar, desbloquear, avisar } = useEmissora()
  const [etapa, setEtapa] = useState(0)
  const [desfecho, setDesfecho] = useState<{ titulo: string; texto: string; numero: number } | null>(null)
  const timers = useRef<number[]>([])
  const ultimoPedido = useRef(0)
  const placarRef = useRef(placar)
  placarRef.current = placar

  const limpar = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const finalizar = (contagem: number) => {
    limpar()
    encerrarEmergencia()
    document.documentElement.dataset.emergencia = 'nao'
    const d = [...DESFECHO_EMERGENCIA].reverse().find((x) => contagem >= x.aPartirDe) ?? DESFECHO_EMERGENCIA[0]
    setDesfecho({ ...d, numero: 100 + contagem })
    if (contagem % 5 === 0) registrar(() => ({ manutencaoAte: Date.now() + MANUTENCAO_BOTAO_MS }))
    timers.current.push(window.setTimeout(() => setDesfecho(null), 7000))
  }

  useEffect(() => {
    if (pedidoEmergencia === 0 || pedidoEmergencia === ultimoPedido.current) return
    ultimoPedido.current = pedidoEmergencia
    const p = placarRef.current
    if (emergenciaAtiva) return
    if (p.manutencaoAte > Date.now()) {
      avisar({ tipo: 'nota', chapeu: 'Sala de crise', titulo: 'O botão está em manutenção.', texto: 'Ele precisa de um tempo. Você também.' }, 3500)
      return
    }
    const contagem = p.emergencias + 1
    registrar(() => ({ emergencias: contagem }))
    somar('emergencias')
    desbloquear('emergencia')
    setDesfecho(null)
    setEtapa(0)
    iniciarEmergencia()
    document.documentElement.dataset.emergencia = 'sim'
    sons.sirene()

    let acumulado = 0
    PROTOCOLO_EMERGENCIA.forEach((e, i) => {
      if (i > 0) timers.current.push(window.setTimeout(() => setEtapa(i), acumulado))
      acumulado += e.duracaoMs
    })
    timers.current.push(window.setTimeout(() => finalizar(contagem), acumulado))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoEmergencia])

  useEffect(() => () => limpar(), [])

  useEffect(() => {
    if (!emergenciaAtiva && !desfecho) return
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (emergenciaAtiva) finalizar(placarRef.current.emergencias)
      else setDesfecho(null)
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emergenciaAtiva, desfecho])

  const atual = PROTOCOLO_EMERGENCIA[etapa]

  return (
    <>
      <AnimatePresence>
        {emergenciaAtiva && (
          <motion.div
            key="luz"
            className="pointer-events-none fixed inset-0 z-[60]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-hidden="true"
          >
            <div className="sirene absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#e3241b_100%)]" />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {emergenciaAtiva && (
          <motion.div
            key="painel"
            role="alertdialog"
            aria-live="assertive"
            aria-label="Protocolo de emergência em andamento"
            className="fixed inset-x-3 top-20 z-[70] mx-auto max-w-xl md:top-24"
            initial={{ y: -40, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          >
            <div className="listras-perigo p-2">
              <div className="bg-[var(--color-tinta)] p-5 text-[#f2eee6]">
                <div className="flex items-center justify-between gap-3">
                  <p className="rotulo flex items-center gap-2 text-[var(--color-tarja)]">
                    <Siren className="h-4 w-4 animate-pisca" aria-hidden="true" />
                    Etapa {etapa + 1} de {PROTOCOLO_EMERGENCIA.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => finalizar(placarRef.current.emergencias)}
                    className="rotulo text-[0.62rem] text-white/60 underline underline-offset-2 hover:text-white"
                  >
                    Cancelar protocolo
                  </button>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={etapa} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
                    <p className="manchete mt-3 text-4xl text-[var(--color-sinal)] md:text-5xl">{atual.titulo}</p>
                    <p className="mt-2 font-serif text-lg leading-snug">{atual.texto}</p>
                  </motion.div>
                </AnimatePresence>
                <div className="mt-4 grid grid-cols-5 gap-1" aria-hidden="true">
                  {PROTOCOLO_EMERGENCIA.map((_, i) => (
                    <span key={i} className={`h-1.5 ${i <= etapa ? 'bg-[var(--color-tarja)]' : 'bg-white/15'}`} />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {desfecho && (
          <motion.div
            key="desfecho"
            role="status"
            className="fixed inset-x-3 top-20 z-[70] mx-auto max-w-lg md:top-24"
            initial={{ y: -20, opacity: 0, rotate: -1 }}
            animate={{ y: 0, opacity: 1, rotate: 0.5 }}
            exit={{ y: -20, opacity: 0 }}
          >
            <div className="papel-textura relative bg-[#fbf8f1] p-6 text-[#1c1b19] shadow-[8px_8px_0_var(--color-tinta)] outline outline-2 outline-[var(--color-tinta)]">
              <button type="button" onClick={() => setDesfecho(null)} className="absolute right-3 top-3 p-1" aria-label="Fechar">
                <X className="h-4 w-4" />
              </button>
              <p className="rotulo text-[0.6rem] text-[#6b665d]">Ofício de desculpas nº {desfecho.numero}</p>
              <p className="manchete mt-2 text-4xl">{desfecho.titulo}</p>
              <p className="mt-2 font-serif text-lg leading-snug">{desfecho.texto}</p>
              <p className="mt-4 font-serif text-sm italic text-[#6b665d]">— Gabinete de Gestão de Crises Inventadas</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
