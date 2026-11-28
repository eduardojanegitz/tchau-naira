/**
 * Modo ultra secreto: arquivos "confidenciais". Os trechos entre [[ ]]
 * ficam tarjados até o usuário passar o cursor (ou tocar).
 */
export const DURACAO_ULTRA_MS = 90_000

export const ARQUIVOS_CONFIDENCIAIS: { codigo: string; titulo: string; texto: string }[] = [
  {
    codigo: 'NN-001',
    titulo: 'Origem do contador',
    texto: 'O contador foi criado porque [[alguém perguntou "que horas a Naira sai?" pela décima vez no mesmo dia]].',
  },
  {
    codigo: 'NN-002',
    titulo: 'A receita',
    texto: 'O segredo do cuscuz de Piripiri é [[não contar para ninguém. Inclusive para você]].',
  },
  {
    codigo: 'NN-003',
    titulo: 'O botão',
    texto: 'O botão de emergência está conectado a [[absolutamente nada. Nunca esteve]].',
  },
  {
    codigo: 'NN-004',
    titulo: 'Orçamento',
    texto: 'O orçamento total desta operação foi de [[zero reais e uma quantidade constrangedora de horas]].',
  },
  {
    codigo: 'NN-005',
    titulo: 'Equipe',
    texto: 'A equipe responsável por esta emissora é composta por [[gente com tempo livre demais e muito carinho pela Naira]].',
  },
  {
    codigo: 'NN-006',
    titulo: 'Próximos passos',
    texto: 'A próxima fase da operação prevê [[esperar até amanhã às 17h e fazer tudo de novo]].',
  },
]
