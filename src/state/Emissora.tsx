import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { CONQUISTAS, type ConquistaId } from '../config/conquistas'
import { DURACAO_ULTRA_MS } from '../config/ultraSecreto'
import { MIDIA } from '../config/originais'
import { ler, gravar } from '../lib/armazenamento'
import { definirSomLigado, sons } from '../lib/som'
import { baiao17, xoteDaSaida } from '../lib/musicas'
import type { EstacaoId } from '../config/radio'

/**
 * Estado global da emissora: som, conquistas, avisos (tarjas), modo ultra,
 * emergência, terminal, encerramento, rádio e estatísticas da sessão.
 */

export interface Aviso {
  id: number
  tipo: 'conquista' | 'plantao' | 'nota'
  chapeu: string
  titulo: string
  texto?: string
  icone?: string
}

interface Placar {
  explosoesTotal: number
  explosoesSessao: number
  recordeBaiao: number
  emergencias: number
  comunicadosLidos: number[]
  inicioSessao: number
  /** Timestamp até quando o botão de emergência fica em manutenção. */
  manutencaoAte: number
}

interface ValorEmissora {
  somLigado: boolean
  alternarSom: () => void

  conquistas: Set<ConquistaId>
  desbloquear: (id: ConquistaId) => void

  avisos: Aviso[]
  avisar: (a: Omit<Aviso, 'id'>, duracaoMs?: number) => void
  dispensarAviso: (id: number) => void

  modoUltra: boolean
  fimUltra: number | null
  ativarUltra: () => void
  desativarUltra: () => void

  emergenciaAtiva: boolean
  /** Pede o protocolo (botão ou terminal). O ProtocoloEmergencia decide se roda. */
  acionarEmergencia: () => void
  iniciarEmergencia: () => void
  encerrarEmergencia: () => void
  pedidoEmergencia: number

  terminalAberto: boolean
  abrirTerminal: () => void
  fecharTerminal: () => void

  encerramentoAberto: boolean
  abrirEncerramento: () => void
  fecharEncerramento: () => void

  radioTocando: boolean
  estacao: EstacaoId
  alternarRadio: () => void
  sintonizar: (id: EstacaoId) => void

  placar: Placar
  registrar: (mudanca: (p: Placar) => Partial<Placar>) => void
}

const EmissoraCtx = createContext<ValorEmissora | null>(null)

let proximoId = 1

export function EmissoraProvider({ children }: { children: ReactNode }) {
  const [somLigado, setSomLigado] = useState(() => ler('som', false))
  const [conquistas, setConquistas] = useState<Set<ConquistaId>>(() => new Set(ler<ConquistaId[]>('conquistas', [])))
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const [fimUltra, setFimUltra] = useState<number | null>(null)
  const [emergenciaAtiva, setEmergenciaAtiva] = useState(false)
  const [pedidoEmergencia, setPedidoEmergencia] = useState(0)
  const [terminalAberto, setTerminalAberto] = useState(false)
  const [encerramentoAberto, setEncerramentoAberto] = useState(false)
  const [radioTocando, setRadioTocando] = useState(false)
  const [estacao, setEstacao] = useState<EstacaoId>('forrozin')
  const radio = useRef<HTMLAudioElement | null>(null)
  const [placar, setPlacar] = useState<Placar>(() => ({
    explosoesTotal: ler('explosoes', 0),
    explosoesSessao: 0,
    recordeBaiao: ler('recordeBaiao', 0),
    emergencias: 0,
    comunicadosLidos: [],
    inicioSessao: Date.now(),
    manutencaoAte: 0,
  }))

  useEffect(() => {
    definirSomLigado(somLigado)
    gravar('som', somLigado)
  }, [somLigado])

  useEffect(() => {
    gravar('explosoes', placar.explosoesTotal)
    gravar('recordeBaiao', placar.recordeBaiao)
  }, [placar.explosoesTotal, placar.recordeBaiao])

  const dispensarAviso = useCallback((id: number) => {
    setAvisos((lista) => lista.filter((a) => a.id !== id))
  }, [])

  const avisar = useCallback(
    (a: Omit<Aviso, 'id'>, duracaoMs = 5200) => {
      const id = proximoId++
      setAvisos((lista) => [...lista.slice(-2), { ...a, id }])
      window.setTimeout(() => dispensarAviso(id), duracaoMs)
    },
    [dispensarAviso],
  )

  const conquistasRef = useRef(conquistas)
  conquistasRef.current = conquistas

  const desbloquear = useCallback(
    (id: ConquistaId) => {
      if (conquistasRef.current.has(id)) return
      const nova = new Set(conquistasRef.current)
      nova.add(id)
      conquistasRef.current = nova
      setConquistas(nova)
      gravar('conquistas', [...nova])
      const c = CONQUISTAS.find((x) => x.id === id)
      if (c) {
        sons.conquista()
        avisar({ tipo: 'conquista', chapeu: 'Conquista desbloqueada', titulo: c.nome, texto: c.descricao, icone: c.icone }, 6000)
      }
    },
    [avisar],
  )

  const ativarUltra = useCallback(() => {
    setFimUltra(Date.now() + DURACAO_ULTRA_MS)
    desbloquear('ultra')
  }, [desbloquear])
  const desativarUltra = useCallback(() => setFimUltra(null), [])

  useEffect(() => {
    if (fimUltra === null) return
    const t = window.setTimeout(() => setFimUltra(null), fimUltra - Date.now())
    return () => clearTimeout(t)
  }, [fimUltra])

  useEffect(() => {
    document.documentElement.dataset.modo = fimUltra ? 'ultra' : 'normal'
  }, [fimUltra])

  const acionarEmergencia = useCallback(() => {
    setPedidoEmergencia((n) => n + 1)
  }, [])

  const encerrarEmergencia = useCallback(() => setEmergenciaAtiva(false), [])
  const iniciarEmergencia = useCallback(() => setEmergenciaAtiva(true), [])

  const pararTudo = useCallback(() => {
    if (radio.current) {
      radio.current.pause()
      radio.current.currentTime = 0
    }
    baiao17.parar()
    xoteDaSaida.parar()
    setRadioTocando(false)
  }, [])

  const tocarEstacao = useCallback(
    (id: EstacaoId) => {
      pararTudo()
      if (id === 'forrozin') {
        if (!radio.current) {
          radio.current = new Audio(MIDIA.forro)
          radio.current.loop = true
        }
        void radio.current.play().then(
          () => setRadioTocando(true),
          () => setRadioTocando(false),
        )
        desbloquear('forro')
      } else {
        const sintetizador = id === 'xote' ? xoteDaSaida : baiao17
        void sintetizador.tocar().then(
          () => setRadioTocando(true),
          () => setRadioTocando(false),
        )
        desbloquear(id === 'xote' ? 'karaoke' : 'dj')
      }
    },
    [pararTudo, desbloquear],
  )

  const estacaoRef = useRef(estacao)
  estacaoRef.current = estacao
  const tocandoRef = useRef(radioTocando)
  tocandoRef.current = radioTocando

  const alternarRadio = useCallback(() => {
    if (tocandoRef.current) pararTudo()
    else tocarEstacao(estacaoRef.current)
  }, [pararTudo, tocarEstacao])

  const sintonizar = useCallback(
    (id: EstacaoId) => {
      setEstacao(id)
      tocarEstacao(id)
    },
    [tocarEstacao],
  )

  const registrar = useCallback((mudanca: (p: Placar) => Partial<Placar>) => {
    setPlacar((p) => ({ ...p, ...mudanca(p) }))
  }, [])

  const valor = useMemo<ValorEmissora>(
    () => ({
      somLigado,
      alternarSom: () => setSomLigado((v) => !v),
      conquistas,
      desbloquear,
      avisos,
      avisar,
      dispensarAviso,
      modoUltra: fimUltra !== null,
      fimUltra,
      ativarUltra,
      desativarUltra,
      emergenciaAtiva,
      acionarEmergencia,
      iniciarEmergencia,
      encerrarEmergencia,
      pedidoEmergencia,
      terminalAberto,
      abrirTerminal: () => {
        setTerminalAberto(true)
        desbloquear('terminal')
      },
      fecharTerminal: () => setTerminalAberto(false),
      encerramentoAberto,
      abrirEncerramento: () => setEncerramentoAberto(true),
      fecharEncerramento: () => setEncerramentoAberto(false),
      radioTocando,
      estacao,
      alternarRadio,
      sintonizar,
      placar,
      registrar,
    }),
    [
      somLigado,
      conquistas,
      desbloquear,
      avisos,
      avisar,
      dispensarAviso,
      fimUltra,
      ativarUltra,
      desativarUltra,
      emergenciaAtiva,
      acionarEmergencia,
      iniciarEmergencia,
      encerrarEmergencia,
      pedidoEmergencia,
      terminalAberto,
      encerramentoAberto,
      radioTocando,
      estacao,
      alternarRadio,
      sintonizar,
      placar,
      registrar,
    ],
  )

  return <EmissoraCtx.Provider value={valor}>{children}</EmissoraCtx.Provider>
}

export function useEmissora() {
  const v = useContext(EmissoraCtx)
  if (!v) throw new Error('useEmissora fora do EmissoraProvider')
  return v
}
