import { EXPEDIENTE } from '../config/expediente'
import { FASES_CONTAGEM, FASE_CUMPRIDA, FASE_FOLGA, type Fase } from '../config/fases'

export type Situacao =
  | { tipo: 'fimDeSemana' }
  | { tipo: 'contando'; restanteMs: number; alvo: Date; inicio: Date }
  | { tipo: 'encerrado'; alvo: Date; inicio: Date }

export function horaDeSaida(data: Date): number {
  return data.getDay() === 5 ? EXPEDIENTE.horaSaidaSexta : EXPEDIENTE.horaSaida
}

export function ehFimDeSemana(data: Date): boolean {
  return EXPEDIENTE.diasDeFolga.includes(data.getDay())
}

/** Mesmo cálculo do contador original. */
export function calcularSituacao(agora: Date): Situacao {
  if (ehFimDeSemana(agora)) return { tipo: 'fimDeSemana' }
  const alvo = new Date(agora)
  alvo.setHours(horaDeSaida(agora), 0, 0, 0)
  const inicio = new Date(agora)
  inicio.setHours(EXPEDIENTE.inicioCobertura, 0, 0, 0)
  const restanteMs = alvo.getTime() - agora.getTime()
  if (restanteMs <= 0) return { tipo: 'encerrado', alvo, inicio }
  return { tipo: 'contando', restanteMs, alvo, inicio }
}

export function faseDaSituacao(s: Situacao): Fase {
  if (s.tipo === 'fimDeSemana') return FASE_FOLGA
  if (s.tipo === 'encerrado') return FASE_CUMPRIDA
  const min = s.restanteMs / 60000
  return FASES_CONTAGEM.find((f) => min >= (f.aPartirDeMin ?? 0)) ?? FASES_CONTAGEM[FASES_CONTAGEM.length - 1]
}

/** Arredonda para baixo, como o original. */
export function partesDoTempo(ms: number) {
  const total = Math.max(0, ms)
  return {
    h: Math.floor(total / 3_600_000),
    m: Math.floor((total / 60_000) % 60),
    s: Math.floor((total / 1000) % 60),
  }
}

export const doisDigitos = (n: number) => String(n).padStart(2, '0')

export function formatarRelogio(ms: number): string {
  const { h, m, s } = partesDoTempo(ms)
  return `${doisDigitos(h)}:${doisDigitos(m)}:${doisDigitos(s)}`
}

export function formatarHora(d: Date, comSegundos = false): string {
  return d.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    ...(comSegundos ? { second: '2-digit' } : {}),
  })
}

export function descreverRestante(ms: number): string {
  const { h, m, s } = partesDoTempo(ms)
  const partes: string[] = []
  if (h) partes.push(`${h} ${h === 1 ? 'hora' : 'horas'}`)
  if (m) partes.push(`${m} ${m === 1 ? 'minuto' : 'minutos'}`)
  if (!h && s) partes.push(`${s} ${s === 1 ? 'segundo' : 'segundos'}`)
  return partes.join(' e ') || 'instantes'
}

/** Progresso 0..1 do expediente (visual apenas). */
export function progressoDoExpediente(s: Situacao, agora: Date): number {
  if (s.tipo === 'fimDeSemana') return 0
  if (s.tipo === 'encerrado') return 1
  const total = s.alvo.getTime() - s.inicio.getTime()
  return Math.min(1, Math.max(0, (agora.getTime() - s.inicio.getTime()) / total))
}

export function chaveDoDia(d: Date): string {
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`
}

export function dataPorExtenso(d: Date): string {
  return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
}
