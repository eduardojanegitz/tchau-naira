import { CONFRA, LACOMETRO } from '../config/confra'

export type EtapaConfra = 'antes' | 'hoje' | 'aoVivo' | 'encerrada'

const JANELA_MS = 14 * 24 * 3_600_000 // o Laçômetro começa a subir 14 dias antes

export interface EstadoConfra {
  etapa: EtapaConfra
  ativo: boolean
  restanteMs: number
  inicio: Date
  /** 0–100: probabilidade de a Naira aprontar. */
  lacometro: number
}

export function estadoConfra(agora: Date): EstadoConfra {
  const inicio = new Date(CONFRA.inicio)
  const fim = new Date(CONFRA.fim)
  const restanteMs = inicio.getTime() - agora.getTime()
  const mesmoDia = agora.toDateString() === inicio.toDateString()

  let etapa: EtapaConfra
  if (agora >= fim) etapa = 'encerrada'
  else if (restanteMs <= 0) etapa = 'aoVivo'
  else if (mesmoDia) etapa = 'hoje'
  else etapa = 'antes'

  const lacometro =
    etapa === 'aoVivo' || etapa === 'encerrada' ? 100 : Math.max(3, Math.min(97, Math.round(100 - (restanteMs / JANELA_MS) * 100)))

  return { etapa, ativo: etapa !== 'encerrada', restanteMs: Math.max(0, restanteMs), inicio, lacometro }
}

export function faixaLacometro(valor: number) {
  return [...LACOMETRO].reverse().find((f) => valor >= f.aPartirDe) ?? LACOMETRO[0]
}

export function partesConfra(ms: number) {
  const s = Math.floor(ms / 1000)
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}
