/**
 * Estatísticas pessoais de cada visitante, guardadas só no navegador dele
 * (localStorage). Alimentam o Naira Wrapped. Nada sai daqui.
 */
import { ler, gravar } from './armazenamento'

export interface EstatisticasPessoais {
  primeiraVisita: number
  visitas: number
  dias: string[] // AAAA-MM-DD
  segundosAssistindo: number
  /** Quantas visitas começaram em cada hora do dia (0–23). */
  horas: number[]
  avistamentos: number
  requerimentos: number
  emergencias: number
  compartilhamentos: number
}

const CHAVE = 'estatisticas'

function vazio(): EstatisticasPessoais {
  return {
    primeiraVisita: Date.now(),
    visitas: 0,
    dias: [],
    segundosAssistindo: 0,
    horas: Array(24).fill(0),
    avistamentos: 0,
    requerimentos: 0,
    emergencias: 0,
    compartilhamentos: 0,
  }
}

export function lerEstatisticas(): EstatisticasPessoais {
  return { ...vazio(), ...ler<Partial<EstatisticasPessoais>>(CHAVE, {}) }
}

export function atualizarEstatisticas(mudanca: (e: EstatisticasPessoais) => Partial<EstatisticasPessoais>) {
  const atual = lerEstatisticas()
  const nova = { ...atual, ...mudanca(atual) }
  gravar(CHAVE, nova)
  return nova
}

export function somar(campo: 'avistamentos' | 'requerimentos' | 'emergencias' | 'compartilhamentos', n = 1) {
  return atualizarEstatisticas((e) => ({ [campo]: e[campo] + n }))
}

/** Registra uma visita (uma vez por carregamento de página). */
export function registrarVisita(agora = new Date()) {
  const dia = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`
  return atualizarEstatisticas((e) => {
    const horas = [...e.horas]
    horas[agora.getHours()] += 1
    return { visitas: e.visitas + 1, dias: e.dias.includes(dia) ? e.dias : [...e.dias, dia], horas }
  })
}
