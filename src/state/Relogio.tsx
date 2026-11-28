import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { calcularSituacao, faseDaSituacao, type Situacao } from '../lib/tempo'
import type { Fase } from '../config/fases'

/**
 * Relógio global: um único "tique" por segundo, alinhado à virada do segundo.
 * Em desenvolvimento, aceita um deslocamento para simular qualquer horário
 * (ver components/DevPainel e o parâmetro ?sim=SEGUNDOS).
 */
interface ValorRelogio {
  agora: Date
  situacao: Situacao
  fase: Fase
  /** Só existe em desenvolvimento. */
  simular?: (dataVirtual: Date | null) => void
  simulando: boolean
}

const RelogioCtx = createContext<ValorRelogio | null>(null)

function deslocamentoInicial(): number {
  if (!import.meta.env.DEV) return 0
  const sim = new URLSearchParams(location.search).get('sim')
  if (sim === null) return 0
  // ?sim=15 → faltam 15 segundos para a saída de hoje (ou da próxima segunda, se for fim de semana)
  const segundos = Number(sim)
  if (Number.isNaN(segundos)) return 0
  const base = proximoDiaUtil(new Date())
  base.setHours(base.getDay() === 5 ? 16 : 17, 0, 0, 0)
  return base.getTime() - segundos * 1000 - Date.now()
}

export function proximoDiaUtil(d: Date): Date {
  const r = new Date(d)
  while (r.getDay() === 0 || r.getDay() === 6) r.setDate(r.getDate() + 1)
  return r
}

export function RelogioProvider({ children }: { children: ReactNode }) {
  const [deslocamento, setDeslocamento] = useState(deslocamentoInicial)
  const [agora, setAgora] = useState(() => new Date(Date.now() + deslocamento))

  useEffect(() => {
    let timer: number
    const tique = () => {
      const t = Date.now() + deslocamento
      setAgora(new Date(t))
      timer = window.setTimeout(tique, 1000 - (t % 1000) + 5)
    }
    tique()
    return () => clearTimeout(timer)
  }, [deslocamento])

  const valor = useMemo<ValorRelogio>(() => {
    const situacao = calcularSituacao(agora)
    return {
      agora,
      situacao,
      fase: faseDaSituacao(situacao),
      simulando: deslocamento !== 0,
      simular: import.meta.env.DEV
        ? (d) => setDeslocamento(d ? d.getTime() - Date.now() : 0)
        : undefined,
    }
  }, [agora, deslocamento])

  return <RelogioCtx.Provider value={valor}>{children}</RelogioCtx.Provider>
}

export function useRelogio() {
  const v = useContext(RelogioCtx)
  if (!v) throw new Error('useRelogio fora do RelogioProvider')
  return v
}
