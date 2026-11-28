import type { FaseId } from './fases'

export type EstacaoId = 'forrozin' | 'baiao17'

export interface Estacao {
  id: EstacaoId
  frequencia: string
  /** Posição do ponteiro no dial (0–100). */
  dial: number
  nome: string
  autoria: string
  descricao: string
}

export const ESTACOES: Estacao[] = [
  {
    id: 'forrozin',
    frequencia: '17,00',
    dial: 42,
    nome: 'Forrozin da Naira',
    autoria: 'Gravação original',
    descricao: 'O clássico absoluto da emissora. Arrasta-pé entre as baias segue vedado (Comunicado nº 063).',
  },
  {
    id: 'baiao17',
    frequencia: '16,55',
    dial: 74,
    nome: 'Baião das 17h',
    autoria: 'Composição original da Central Técnica · tocada ao vivo pelo seu navegador',
    descricao:
      'Zabumba, triângulo e sanfona sintetizados em tempo real. O andamento acompanha o Nairômetro: quanto mais perto da saída, mais acelerado o forró.',
  },
]

/** BPM do Baião das 17h para cada fase do Nairômetro. */
export const ANDAMENTO_POR_FASE: Record<FaseId, number> = {
  folga: 92, // xote de domingo
  normal: 108,
  atencao: 116,
  expectativa: 124,
  iminente: 134,
  emergencia: 148,
  cumprida: 126, // festa
}

export const ANDAMENTO_EMERGENCIA = 168
