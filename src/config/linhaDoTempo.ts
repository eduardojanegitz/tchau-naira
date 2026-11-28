/**
 * Eventos fictícios da linha do tempo. Os eventos REAIS (horários de
 * mudança do Nairômetro, abertura da página e encerramento) são calculados
 * automaticamente a partir das regras do contador.
 */
export interface EventoFicticio {
  hora: string // "HH:MM"
  titulo: string
  detalhe?: string
}

export const EVENTOS_FICTICIOS: EventoFicticio[] = [
  { hora: '08:00', titulo: 'Central de monitoramento inaugurada', detalhe: 'Mais uma vez. Como todos os dias.' },
  { hora: '08:47', titulo: 'Primeiro cuscuz do dia é relatado', detalhe: 'Fonte: cheiro vindo da copa.' },
  { hora: '09:12', titulo: 'Primeiros sinais de expectativa detectados', detalhe: 'Ainda muito fracos. Pode ser só sono.' },
  { hora: '10:30', titulo: 'Comitê de acompanhamento convocado', detalhe: 'Pauta: decidir a pauta.' },
  { hora: '11:15', titulo: 'Alguém pergunta "que horas a Naira sai hoje?"', detalhe: 'A resposta estava neste site desde as 8h.' },
  { hora: '12:00', titulo: 'Intervalo comercial do almoço', detalhe: 'Baião-de-dois lidera as pesquisas.' },
  { hora: '14:20', titulo: 'Pico de sonolência pós-almoço', detalhe: 'Sensores registram 3 bocejos sincronizados.' },
  { hora: '15:00', titulo: 'Café da tarde decretado por unanimidade', detalhe: 'Uma abstenção: a garrafa térmica vazia.' },
  { hora: '15:47', titulo: 'Rumor não confirmado: "acho que ela vai sair mais cedo"', detalhe: 'Desmentido pelo contador, que nunca erra.' },
]
