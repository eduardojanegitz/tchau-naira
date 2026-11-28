/**
 * Modo Rodeio — especial da Confra Country da Vitafor.
 * O site entra no clima automaticamente até o fim do dia da festa e depois
 * volta ao normal sozinho. Ajuste `inicio` com o horário real da festa.
 */
export const CONFRA = {
  nome: 'Confra Country da Vitafor',
  /** Início da festa (horário local). */
  inicio: '2026-12-05T13:00:00',
  /** Até quando o modo rodeio fica ativo (manhã seguinte). */
  fim: '2026-12-06T06:00:00',
}

/** Frases do locutor de rodeio, sorteadas em rodízio. */
export const LOCUTOR = [
  'Segura, peão! Lá vem ela, direto de Piripiri!',
  'Ôôô, bicho! A Naira tá chegando na arena!',
  'Abre a porteira que a correspondente vai entrar!',
  'Oito segundos em cima do salto? A Naira faz em quatro!',
  'Atenção, setor: a bota já foi engraxada!',
  'É chapéu de couro, é sotaque piauiense, é Naira na pista!',
  'Rodeio sem forró não é rodeio. É reunião.',
]

/** Faixas do Laçômetro (probabilidade da Naira aprontar na confra). */
export const LACOMETRO = [
  { aPartirDe: 0, nome: 'Peão sossegado', texto: 'Ainda falta muito. A Naira finge que nem sabe da festa.' },
  { aPartirDe: 30, nome: 'Chapéu no lugar', texto: 'O chapéu de couro já saiu do armário. Isso não é um bom sinal.' },
  { aPartirDe: 55, nome: 'Bota engraxada', texto: 'Ensaios de arrasta-pé detectados no corredor.' },
  { aPartirDe: 75, nome: 'Laço na mão', texto: 'A Naira está escolhendo quem vai laçar primeiro.' },
  { aPartirDe: 92, nome: 'Segura, peão!', texto: 'Aprontação iminente. Recomenda-se não ficar perto da caixa de som.' },
]

/** Checklist da Naira para a confra (marcado conforme a data se aproxima). */
export const KIT_DA_NAIRA = [
  { item: 'Chapéu de couro de Piripiri', diasAntes: 7 },
  { item: 'Bota com bico fino', diasAntes: 5 },
  { item: 'Camisa xadrez passada', diasAntes: 3 },
  { item: 'Rapadura no bolso (para emergências)', diasAntes: 2 },
  { item: 'Playlist de forró escondida no celular', diasAntes: 1 },
  { item: 'Disposição para aprontar', diasAntes: 0 },
]
