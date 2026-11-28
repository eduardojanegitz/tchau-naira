/**
 * Protocolo do botão "NÃO PRESSIONE".
 * Cada etapa aparece por `duracaoMs`. Tudo volta ao normal no final.
 */
export interface EtapaEmergencia {
  titulo: string
  texto: string
  duracaoMs: number
}

export const PROTOCOLO_EMERGENCIA: EtapaEmergencia[] = [
  { titulo: 'Protocolo 17-B ativado', texto: 'Alguém apertou o botão. Repetimos: alguém apertou o botão.', duracaoMs: 1800 },
  { titulo: 'Evacuação da copa', texto: 'Por favor, deixem a copa com calma. Levem o bolo.', duracaoMs: 1700 },
  { titulo: 'Contenção de canecas', texto: 'Todas as canecas estão sendo recolhidas por precaução.', duracaoMs: 1700 },
  { titulo: 'Comitê de crise convocado', texto: 'Reunião de emergência marcada. Duração estimada: 3 horas.', duracaoMs: 1800 },
  { titulo: 'Análise concluída', texto: 'Nada aconteceu. Nada vai acontecer. Foi só o botão.', duracaoMs: 2000 },
]

/** Mensagem final, varia com a quantidade de vezes que o botão foi apertado. */
export const DESFECHO_EMERGENCIA: { aPartirDe: number; titulo: string; texto: string }[] = [
  { aPartirDe: 1, titulo: 'Alarme falso', texto: 'Era só alguém apertando o botão que dizia para não apertar. Ofício de desculpas emitido.' },
  { aPartirDe: 2, titulo: 'De novo?', texto: 'O comitê registrou a reincidência em ata. Com caneta vermelha.' },
  { aPartirDe: 3, titulo: 'Padrão identificado', texto: 'Os analistas concluíram que você gosta de apertar botões. Isso não é uma crítica.' },
  { aPartirDe: 4, titulo: 'Última advertência', texto: 'Mais uma e o botão vai para manutenção preventiva.' },
  { aPartirDe: 5, titulo: 'Botão em manutenção', texto: 'O botão foi retirado para revisão. Ele precisa de um tempo. Você também.' },
]

export const MANUTENCAO_BOTAO_MS = 30_000
