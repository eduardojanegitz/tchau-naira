/**
 * Previsão do tempo do setor. O "clima" de cada zona depende do nível do
 * Nairômetro (0 = operação normal ... 4 = emergência, 5 = missão cumprida).
 */
export type Condicao = 'sol' | 'nublado' | 'chuva' | 'tempestade' | 'frio' | 'vento'

export const CONDICOES: Record<Condicao, { nome: string }> = {
  sol: { nome: 'Céu de brigadeiro' },
  nublado: { nome: 'Nebulosidade produtiva' },
  chuva: { nome: 'Pancadas de ansiedade' },
  tempestade: { nome: 'Tempestade de reuniões' },
  frio: { nome: 'Frente fria estacionária' },
  vento: { nome: 'Ventos de despedida' },
}

/** Zonas do mapa do setor e a condição por nível (índices 0 a 5). */
export const ZONAS: { id: string; nome: string; area: string; condicoes: Condicao[]; nota: string }[] = [
  { id: 'naira', nome: 'Mesa da Naira', area: 'naira', condicoes: ['sol', 'sol', 'vento', 'vento', 'tempestade', 'sol'], nota: 'Epicentro de todos os fenômenos.' },
  { id: 'copa', nome: 'Copa', area: 'copa', condicoes: ['sol', 'nublado', 'nublado', 'chuva', 'tempestade', 'sol'], nota: 'Umidade alta: alguém esqueceu a garrafa térmica aberta.' },
  { id: 'baias', nome: 'Baias', area: 'baias', condicoes: ['nublado', 'nublado', 'chuva', 'chuva', 'tempestade', 'sol'], nota: 'Microclima de fones de ouvido.' },
  { id: 'reuniao', nome: 'Sala de reunião', area: 'reuniao', condicoes: ['tempestade', 'tempestade', 'tempestade', 'tempestade', 'tempestade', 'nublado'], nota: 'Tempestade permanente. Evite.' },
  { id: 'ar', nome: 'Ar-condicionado', area: 'ar', condicoes: ['frio', 'frio', 'frio', 'frio', 'frio', 'frio'], nota: 'Sempre em 18 °C. Ninguém sabe quem ajustou.' },
]

/** Frases do "radar oficial" da Naira. */
export const RADAR_DA_NAIRA = [
  'Vai chover em Piripiri. Aqui, só de e-mail.',
  'Meu radar não falha: às 17h, céu aberto na saída.',
  'Tá mais quente que Piripiri em dezembro. E olha que eu sei do que estou falando.',
  'Frente fria? Isso aí é o ar-condicionado, gente.',
  'Sinto cheiro de reunião no ar. Fujam.',
]

export const PREVISAO_FIM_DE_SEMANA = {
  titulo: 'Previsão do fim de semana',
  texto: 'Setor vazio, céu limpo em Piripiri e 0% de chance de e-mails. A meteorologia volta na segunda às 8h.',
}
