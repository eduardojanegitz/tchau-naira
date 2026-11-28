import { X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { CONQUISTAS } from '../../config/conquistas'
import { COMANDO_DESCONHECIDO, COMANDOS, MENSAGEM_BOAS_VINDAS, type ContextoTerminal } from '../../config/terminal'
import { chuvaDeCuscuz } from '../../lib/confete'
import { abrirWrapped } from '../blocos/Wrapped'
import { descreverRestante, horaDeSaida } from '../../lib/tempo'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'

interface Linha {
  id: number
  texto: string
  tipo: 'entrada' | 'saida'
}

let idLinha = 0
const saidas = (textos: string[]) => textos.map((texto) => ({ texto, tipo: 'saida' as const }))

/** Central técnica — um terminal 100% fictício. Nada aqui toca no sistema. */
export function Terminal() {
  const emissora = useEmissora()
  const { terminalAberto, fecharTerminal } = emissora
  const { agora, situacao, fase } = useRelogio()
  const reduzir = useReducedMotion()
  const [linhas, setLinhas] = useState<Linha[]>([])
  // Entradas e respostas passam pela mesma fila, para nunca saírem fora de ordem.
  const [fila, setFila] = useState<Omit<Linha, 'id'>[]>([])
  const [entrada, setEntrada] = useState('')
  const [historico, setHistorico] = useState<string[]>([])
  const [posHist, setPosHist] = useState(-1)
  const campo = useRef<HTMLInputElement>(null)
  const tela = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!terminalAberto) return
    if (linhas.length === 0 && fila.length === 0) setFila(saidas(MENSAGEM_BOAS_VINDAS))
    const t = window.setTimeout(() => campo.current?.focus(), 80)
    const aoTeclar = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && fecharTerminal()
    window.addEventListener('keydown', aoTeclar)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', aoTeclar)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminalAberto])

  // "Digitação" das respostas, linha por linha.
  useEffect(() => {
    if (fila.length === 0) return
    const [prox] = fila
    const t = window.setTimeout(
      () => {
        const nova = { ...prox, id: idLinha++ } // fora do updater: o StrictMode roda updaters duas vezes
        setLinhas((l) => [...l, nova])
        setFila((f) => f.slice(1))
      },
      reduzir || prox.tipo === 'entrada' ? 0 : Math.min(90, 18 + prox.texto.length * 0.8),
    )
    return () => clearTimeout(t)
  }, [fila, reduzir])

  useEffect(() => {
    tela.current?.scrollTo({ top: tela.current.scrollHeight })
  }, [linhas])

  const contexto = (): ContextoTerminal => ({
    status: situacao.tipo === 'contando' ? 'em andamento' : situacao.tipo === 'encerrado' ? 'encerrado' : 'fim de semana',
    fase: fase.nome,
    restante: situacao.tipo === 'contando' ? descreverRestante(situacao.restanteMs) : '0 segundos',
    horaSaida: `${horaDeSaida(agora)}:00`,
    explosoes: emissora.placar.explosoesTotal,
    conquistas: `${emissora.conquistas.size}/${CONQUISTAS.length}`,
    ehDev: import.meta.env.DEV,
  })

  const executar = (e: FormEvent) => {
    e.preventDefault()
    const bruto = entrada.trim()
    setEntrada('')
    setPosHist(-1)
    if (!bruto) return
    setHistorico((h) => [bruto, ...h].slice(0, 30))
    const linhaEntrada = { texto: bruto, tipo: 'entrada' as const }

    const [nome, ...args] = bruto.toLowerCase().split(/\s+/)
    const cmd = COMANDOS[nome]
    if (!cmd) {
      setFila((f) => [...f, linhaEntrada, ...saidas(COMANDO_DESCONHECIDO(nome))])
      return
    }
    const r = cmd.executar(contexto(), args)
    if (nome === 'oxente') emissora.desbloquear('oxente')
    setFila((f) => [...f, linhaEntrada, ...saidas(r.linhas)])

    switch (r.acao) {
      case 'limpar':
        setLinhas([])
        setFila([])
        break
      case 'sair':
        window.setTimeout(fecharTerminal, 900)
        break
      case 'emergencia':
        window.setTimeout(() => {
          fecharTerminal()
          emissora.acionarEmergencia()
        }, 900)
        break
      case 'ultra':
        window.setTimeout(() => {
          fecharTerminal()
          emissora.ativarUltra()
        }, 1400)
        break
      case 'forro':
        emissora.alternarRadio()
        break
      case 'confete':
        chuvaDeCuscuz()
        break
      case 'wrapped':
        window.setTimeout(() => {
          fecharTerminal()
          abrirWrapped()
        }, 900)
        break
      case 'encerramento':
        window.setTimeout(() => {
          fecharTerminal()
          emissora.abrirEncerramento()
        }, 900)
        break
    }
  }

  const navegarHistorico = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && historico.length) {
      e.preventDefault()
      const p = Math.min(historico.length - 1, posHist + 1)
      setPosHist(p)
      setEntrada(historico[p])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const p = posHist - 1
      setPosHist(p)
      setEntrada(p >= 0 ? historico[p] : '')
    }
  }

  return (
    <AnimatePresence>
      {terminalAberto && (
        <motion.div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/60 p-0 md:items-center md:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="absolute inset-0" onClick={fecharTerminal} aria-label="Fechar central técnica" tabIndex={-1} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Central técnica"
            className="linhas-varredura relative flex h-[78vh] w-full max-w-3xl flex-col overflow-hidden border-2 border-[#3a3835] bg-[#0c0c0b] font-mono text-[0.85rem] text-[#e9e3d4] shadow-2xl md:h-[70vh]"
            initial={{ y: 40, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={() => campo.current?.focus()}
          >
            <div className="flex items-center justify-between border-b border-[#3a3835] bg-[#161514] px-4 py-2">
              <span className="rotulo text-[0.62rem] text-white/50">ilha de edição 3 · central técnica · canal 17</span>
              <button type="button" onClick={fecharTerminal} className="p-1 text-white/50 hover:text-white" aria-label="Fechar">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div ref={tela} className="flex-1 space-y-0.5 overflow-y-auto p-4" aria-live="polite">
              {linhas.map((l) => (
                <p key={l.id} className="whitespace-pre-wrap break-words leading-relaxed">
                  {l.tipo === 'entrada' ? (
                    <>
                      <span className="text-[var(--color-sinal)]">naira@canal17</span>
                      <span className="text-white/40">:~$ </span>
                      {l.texto}
                    </>
                  ) : (
                    l.texto || ' '
                  )}
                </p>
              ))}
            </div>
            <form onSubmit={executar} className="flex items-center gap-2 border-t border-[#3a3835] px-4 py-3">
              <label htmlFor="terminal-entrada" className="shrink-0">
                <span className="text-[var(--color-sinal)]">naira@canal17</span>
                <span className="text-white/40">:~$</span>
              </label>
              <input
                id="terminal-entrada"
                ref={campo}
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                onKeyDown={navegarHistorico}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent text-[#e9e3d4] caret-[var(--color-tarja)] outline-none"
                placeholder="help"
              />
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
