/**
 * Fases do Nairômetro. A fase é escolhida pelo tempo restante:
 * a primeira cujo `aPartirDeMin` seja <= minutos restantes.
 */
export type FaseId =
  | 'normal'
  | 'atencao'
  | 'expectativa'
  | 'iminente'
  | 'emergencia'
  | 'cumprida'
  | 'folga'

export interface Fase {
  id: FaseId
  nivel: number // 0..5 — usado pelo ponteiro do Nairômetro
  nome: string
  /** Etiqueta curta para tarjas e ticker. */
  tarja: string
  /** Cor de destaque (CSS). */
  cor: string
  /** Texto do Nairômetro. */
  descricao: string
  /** Quanto o ponteiro treme (graus). */
  tremor: number
  aPartirDeMin?: number
}

export const FASES_CONTAGEM: Fase[] = [
  {
    id: 'normal',
    nivel: 0,
    aPartirDeMin: 180,
    nome: 'Operação normal',
    tarja: 'Normal',
    cor: 'var(--color-fase-normal)',
    descricao: 'Expediente em curso. Nenhum sinal de despedida no horizonte. Especialistas recomendam fingir produtividade.',
    tremor: 0.6,
  },
  {
    id: 'atencao',
    nivel: 1,
    aPartirDeMin: 60,
    nome: 'Atenção moderada',
    tarja: 'Atenção',
    cor: 'var(--color-fase-atencao)',
    descricao: 'Menos de três horas. O setor começa a olhar para o relógio com frequência estatisticamente relevante.',
    tremor: 1.2,
  },
  {
    id: 'expectativa',
    nivel: 2,
    aPartirDeMin: 30,
    nome: 'Expectativa crescente',
    tarja: 'Expectativa',
    cor: 'var(--color-fase-expectativa)',
    descricao: 'Última hora. Mochilas observadas em posição suspeita. O café passou a ser tomado em pé.',
    tremor: 2.2,
  },
  {
    id: 'iminente',
    nivel: 3,
    aPartirDeMin: 10,
    nome: 'Despedida iminente',
    tarja: 'Iminente',
    cor: 'var(--color-fase-iminente)',
    descricao: 'Menos de 30 minutos. Analistas detectam movimentação de casaco. Recomenda-se não marcar reunião.',
    tremor: 3.5,
  },
  {
    id: 'emergencia',
    nivel: 4,
    aPartirDeMin: 0,
    nome: 'Estado de emergência',
    tarja: 'Emergência',
    cor: 'var(--color-sinal)',
    descricao: 'Menos de 10 minutos. Todos os sistemas em alerta máximo. Ninguém sabe exatamente por quê.',
    tremor: 6,
  },
]

export const FASE_CUMPRIDA: Fase = {
  id: 'cumprida',
  nivel: 5,
  nome: 'Missão cumprida',
  tarja: 'Concluída',
  cor: 'var(--color-fase-cumprida)',
  descricao: 'A operação foi encerrada com sucesso. O setor retorna à normalidade até amanhã, quando tudo se repetirá.',
  tremor: 0,
}

export const FASE_FOLGA: Fase = {
  id: 'folga',
  nivel: 0,
  nome: 'Base em descanso',
  tarja: 'Folga',
  cor: 'var(--color-fase-folga)',
  descricao: 'Fim de semana. A Naira não trabalha, os sensores estão em modo economia e o comitê foi dispensado.',
  tremor: 0,
}

export const TODAS_AS_FASES: Fase[] = [...FASES_CONTAGEM, FASE_CUMPRIDA]
