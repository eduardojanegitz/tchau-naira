/**
 * Requerimento de saída antecipada — o Comitê analisa (com rigor duvidoso)
 * e devolve um ofício carimbado, pronto para compartilhar.
 */

export const MOTIVOS = [
  'Meu cuscuz está esfriando',
  'Preciso ensaiar os passos country para a confra',
  'O forró não vai se dançar sozinho',
  'Vou buscar o chapéu de couro que chegou de Piripiri',
  'Minha planta precisa de mim',
  'O sorvete Borelli está me chamando',
  'Já respondi todos os e-mails (mentira)',
  'Preciso descansar para fingir produtividade amanhã',
  'O trânsito me pediu para sair antes',
  'Tenho reunião comigo mesmo(a) no sofá',
]

export const HORARIOS = ['16h55', '16h50', '16h45', '16h30', '16h00', '15h00', 'agora']

export type ParecerId = 'deferido' | 'indeferido' | 'naira' | 'diligencia'

export const PARECERES: Record<ParecerId, { carimbo: string; cor: string; peso: number; justificativas: string[] }> = {
  indeferido: {
    carimbo: 'INDEFERIDO',
    cor: '#B3261E',
    peso: 50,
    justificativas: [
      'Cuscuz frio também é cuscuz. Requerimento indeferido.',
      'O Comitê entende a dor do requerente, mas entende mais ainda o relógio.',
      'Motivo considerado plausível, porém insuficientemente dramático.',
      'Indeferido por unanimidade. A unanimidade era de uma pessoa só.',
      'O pedido foi lido com atenção e depois com mais atenção. Continua indeferido.',
      'Saídas antecipadas só são concedidas em anos bissextos com lua cheia.',
    ],
  },
  naira: {
    carimbo: 'ENCAMINHADO À NAIRA',
    cor: '#1F3A8A',
    peso: 25,
    justificativas: [
      'Encaminhado à Naira para parecer técnico. Prazo de resposta: depois das 17h.',
      'O caso exige análise de especialista. A especialista está ocupada saindo às 17h.',
      'Processo remetido à correspondente em Piripiri. Aguardar o radar dela.',
    ],
  },
  diligencia: {
    carimbo: 'EM DILIGÊNCIA',
    cor: '#7A4A1F',
    peso: 13,
    justificativas: [
      'Favor anexar três testemunhas, uma foto do cuscuz e o boletim do trânsito.',
      'Requerimento devolvido para reconhecimento de firma em cartório de Piripiri.',
      'Falta o carimbo do carimbo. Retorne com o formulário 17-B preenchido em três vias.',
    ],
  },
  deferido: {
    carimbo: 'DEFERIDO',
    cor: '#1F7A4D',
    peso: 12,
    justificativas: [
      'Deferido. O Comitê também queria ir embora e se identificou.',
      'Deferido em caráter excepcional. Não conte para ninguém. (Você vai contar.)',
      'Motivo comoveu o Comitê. Saída autorizada, desde que seja dançando.',
    ],
  },
}

/** Respostas específicas para alguns motivos (têm prioridade, quando sorteadas). */
export const RESPOSTAS_POR_MOTIVO: Record<string, { parecer: ParecerId; justificativa: string }> = {
  'Meu cuscuz está esfriando': { parecer: 'indeferido', justificativa: 'Cuscuz frio também é cuscuz. A Secretaria de Assuntos Alimentares foi consultada e confirmou.' },
  'Preciso ensaiar os passos country para a confra': {
    parecer: 'deferido',
    justificativa: 'Deferido por interesse público: a confra do dia 5 depende disso. Leve a Naira junto.',
  },
  'O sorvete Borelli está me chamando': { parecer: 'diligencia', justificativa: 'Favor anexar comprovante de que o sorvete chamou pelo nome. Áudio de WhatsApp vale.' },
  'Já respondi todos os e-mails (mentira)': { parecer: 'indeferido', justificativa: 'O próprio requerente admitiu a mentira entre parênteses. O Comitê agradece a honestidade e indefere.' },
}
