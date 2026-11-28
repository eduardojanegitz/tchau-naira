/**
 * Modelos "científicos" do Instituto Datanaira.
 * Todos simulados — exceto as linhas de código, que infelizmente são reais.
 */
import type { Situacao } from './tempo'
import { progressoDoExpediente } from './tempo'
import { ruido } from './aleatorio'

export const PESSOAS_NO_SETOR = 12

/** Curva de expectativa (0–100) ao longo do expediente, t ∈ [0,1]. */
export function curvaExpectativa(t: number): number {
  const base = 6 + 90 * Math.pow(t, 2.4)
  const almoco = -6 * Math.exp(-Math.pow((t - 0.47) / 0.05, 2)) // depois do almoço, todo mundo esquece um pouco
  return Math.max(0, Math.min(100, base + almoco))
}

export function progresso(s: Situacao, agora: Date) {
  return progressoDoExpediente(s, agora)
}

/** Consultas estimadas ao relógio pelo setor inteiro hoje. */
export function consultasAoRelogio(t: number): number {
  const minutos = t * 540
  return Math.round(PESSOAS_NO_SETOR * (0.2 * minutos + 120 * Math.pow(t, 4)))
}

/** Distribuição das consultas por hora (para o mini gráfico de barras). */
export function consultasPorHora(horas: number): number[] {
  return Array.from({ length: horas }, (_, i) => {
    const a = consultasAoRelogio(i / horas)
    const b = consultasAoRelogio((i + 1) / horas)
    return b - a
  })
}

export function indiceDramatizacao(nivel: number, semente: number): number {
  return Math.min(10, 1.2 + nivel * 1.9 + ruido(semente) * 0.6)
}

export function probabilidadeJaVai(t: number): number {
  return Math.min(99, 3 + 94 * Math.pow(t, 3))
}

export function ansiedade(nivel: number, semente: number): number {
  return Math.min(100, 12 + nivel * 17 + ruido(semente) * 14)
}
