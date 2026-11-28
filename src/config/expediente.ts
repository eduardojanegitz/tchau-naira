/**
 * Regras do contador — idênticas às do site original (naira-timer.vercel.app):
 *  - Segunda a quinta: contagem até as 17:00.
 *  - Sexta: contagem até as 16:00.
 *  - Sábado e domingo: sem contagem.
 *  - Após o horário: 00:00:00 e "A cabeçuda já foi-se embora!".
 *  - Usa o horário local de quem acessa.
 *
 * `inicioCobertura` NÃO altera o cálculo: serve só para desenhar a barra de
 * progresso do expediente, os gráficos e a linha do tempo.
 */
export const EXPEDIENTE = {
  horaSaida: 17,
  horaSaidaSexta: 16,
  diasDeFolga: [0, 6] as number[], // domingo, sábado
  inicioCobertura: 8,
  almoco: { inicio: 12, fim: 13 },
} as const

/** Textos do contador original, preservados. */
export const TEXTOS_ORIGINAIS = {
  contando: 'Tempo restante para Naira ir embora:',
  encerrado: 'A cabeçuda já foi-se embora!',
  fimDeSemana: 'Hoje é fim de semana! Naira não trabalha',
}
