/**
 * Central de Comunicados Oficiais.
 * Cada item vira um documento carimbado. A data é sempre "hoje".
 */
export interface Comunicado {
  numero: string
  assunto: string
  corpo: string[]
  assinatura: string
  cargo: string
  carimbo: string
}

export const COMUNICADOS: Comunicado[] = [
  {
    numero: '007',
    assunto: 'Da passagem do tempo',
    corpo: [
      'Após extensas análises e reuniões absolutamente desnecessárias, informamos que o tempo continua passando.',
      'Solicitamos a todos que mantenham a calma e evitem olhar para o relógio mais de uma vez por minuto.',
    ],
    assinatura: 'Comitê de Acompanhamento Permanente',
    cargo: 'Presidência (interina, há 3 anos)',
    carimbo: 'Ciente',
  },
  {
    numero: '012',
    assunto: 'Do uso da expressão "já vai?"',
    corpo: [
      'Fica terminantemente desaconselhado o uso da expressão "já vai?" após as 16h45, por configurar dramatização desnecessária.',
      'Em seu lugar, recomenda-se a fórmula protocolar: "Bom descanso, até amanhã".',
    ],
    assinatura: 'Diretoria de Etiqueta de Saída',
    cargo: 'Coordenação Geral',
    carimbo: 'Deferido',
  },
  {
    numero: '019',
    assunto: 'Da classificação do cuscuz',
    corpo: [
      'Considerando o parecer técnico emitido por especialista nascida em Piripiri, o cuscuz passa a ser classificado como refeição de importância estratégica.',
      'Revogam-se as disposições em contrário, especialmente as que mencionam pão de forma.',
    ],
    assinatura: 'Secretaria de Assuntos Alimentares',
    cargo: 'Gabinete do Café da Manhã',
    carimbo: 'Aprovado',
  },
  {
    numero: '023',
    assunto: 'Do balão',
    corpo: [
      'Registramos, com preocupação, o número crescente de balões estourados neste portal.',
      'Lembramos que cada balão estourado gera uma vistoria, um relatório e, possivelmente, uma risada.',
    ],
    assinatura: 'Departamento de Segurança Pneumática',
    cargo: 'Fiscalização de Ar Comprimido',
    carimbo: 'Em análise',
  },
  {
    numero: '031',
    assunto: 'Do botão de emergência',
    corpo: [
      'Informamos que o botão de emergência está identificado com a inscrição "NÃO PRESSIONE".',
      'Agradecemos antecipadamente a todos que irão pressioná-lo mesmo assim.',
    ],
    assinatura: 'Gabinete de Gestão de Crises Inventadas',
    cargo: 'Plantão 24h (das 8h às 17h)',
    carimbo: 'Ciente',
  },
  {
    numero: '044',
    assunto: 'Da sexta-feira',
    corpo: [
      'Fica estabelecido que, às sextas-feiras, o expediente se encerra às 16h, conforme a regra original deste contador.',
      'Qualquer tentativa de questionar esta decisão será encaminhada a uma comissão que se reúne às sextas, depois das 16h.',
    ],
    assinatura: 'Conselho Superior de Fins de Semana',
    cargo: 'Relatoria Especial',
    carimbo: 'Homologado',
  },
  {
    numero: '058',
    assunto: 'Do investimento neste portal',
    corpo: [
      'Em resposta aos questionamentos recebidos: não, ninguém solicitou este site.',
      'Sim, foi feito mesmo assim. Não, não há previsão de parar.',
    ],
    assinatura: 'Assessoria de Comunicação Desproporcional',
    cargo: 'Núcleo de Esforço Desnecessário',
    carimbo: 'Arquive-se',
  },
  {
    numero: '063',
    assunto: 'Do forró no ambiente de trabalho',
    corpo: [
      'Autoriza-se a execução de forró em volume moderado, desde que acionado voluntariamente pela Rádio Piripiri FM deste portal.',
      'Fica vedado o arrasta-pé entre as baias, salvo em comemoração ao fim do expediente.',
    ],
    assinatura: 'Superintendência de Cultura Nordestina',
    cargo: 'Diretoria de Arrasta-pé',
    carimbo: 'Deferido',
  },
]
