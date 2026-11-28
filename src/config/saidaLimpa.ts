/**
 * Operação Saída Limpa — a Naira precisa chegar às 17h (16h na sexta)
 * sem ser capturada por nenhuma reunião de última hora.
 */

/** Duração real da partida: os últimos 30 minutos do expediente em 45 segundos. */
export const DURACAO_PARTIDA_MS = 45_000
export const MINUTOS_SIMULADOS = 30
export const VIDAS_INICIAIS = 3
export const ESCUDO_MS = 4_000
export const INVULNERAVEL_MS = 1_200

/** Convites que caem do calendário. Encostou, perdeu uma vida. */
export const OBSTACULOS = [
  'Reunião rápida',
  'Só um minutinho?',
  'Pode olhar isso antes de ir?',
  'Call de alinhamento',
  'E-mail URGENTE',
  'Feedback rápido',
  'Você tem 5 minutos?',
  'Daily de fim de tarde',
  'Treinamento obrigatório',
  'Alinhamento do alinhamento',
  'Pesquisa de clima (2 min)',
  'Sincronização semanal',
  'Ideia rápida, prometo',
  'Revisão do relatório v7',
]

export const BONUS = {
  cuscuz: { texto: 'Cuscuz', efeito: 'Escudo anti-reunião' },
  rapadura: { texto: 'Rapadura', efeito: '+1 vida' },
}

export const FRASES_CAPTURA = [
  'Capturada por: "{x}"',
  'Ops. "{x}" entrou no calendário.',
  '"{x}" — ninguém escapa de primeira.',
  'Alguém disse "{x}". A porta ficou mais longe.',
]

export const FRASES_BONUS = {
  cuscuz: 'Cuscuz consumido. Escudo anti-reunião ativado!',
  rapadura: 'Rapadura encontrada (no meio da selva). +1 vida!',
}

export const RESULTADO = {
  vitoria: {
    titulo: 'Saída limpa!',
    texto: 'A Naira atravessou a porta às {hora} em ponto. Nenhuma reunião conseguiu detê-la.',
  },
  derrota: {
    titulo: 'Presa na reunião',
    texto: '"{x}" durou até as 18h40. A pauta era decidir a pauta. Hora extra não remunerada.',
  },
}
