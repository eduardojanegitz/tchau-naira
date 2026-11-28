/**
 * Músicas da Rádio Piripiri FM — todas composições originais da Central Técnica.
 *
 * Notação:
 *  - Acordes por compasso de 2/4: 'G', 'C', 'D', 'F', 'Em'.
 *  - Graus da escala de sol mixolídio: 0=sol 1=lá 2=si 3=dó 4=ré 5=mi 6=fá 7=sol(agudo) 8=lá(agudo).
 *  - Em `notas`, cada item é "grau" ou "grau:duração" (duração em colcheias, padrão 1).
 *  - Em `letra`, palavras são separadas por espaço e sílabas por hífen.
 *    O número de sílabas precisa bater com o número de notas.
 *  - Cada verso dura 4 compassos (16 colcheias); o que sobrar vira pausa.
 */

export type Cifra = 'G' | 'C' | 'D' | 'F' | 'Em'

export interface LinhaCantada {
  acordes: [Cifra, Cifra, Cifra, Cifra]
  letra: string
  notas: string
}

export interface CancaoComLetra {
  id: string
  titulo: string
  bpm: number
  /** Introdução instrumental: acordes e frase da sanfona (mesma notação). */
  intro: { acordes: Cifra[]; notas: string }
  secoes: Record<string, { nome: string; linhas: LinhaCantada[] }>
  ordem: string[]
  final: Cifra[]
}

export const XOTE_DA_SAIDA: CancaoComLetra = {
  id: 'xote',
  titulo: 'Xote da Saída',
  bpm: 96,
  intro: {
    acordes: ['G', 'G', 'C', 'G', 'D', 'D', 'G', 'G'],
    notas: '4:2 2 4:2 2 0:2 1 2 3 4:3 6 5 6:2 5 4:2 3 1:2 2 1 0:5 - - - - - - - - - -',
  },
  secoes: {
    verso1: {
      nome: 'Verso 1',
      linhas: [
        { acordes: ['G', 'G', 'C', 'G'], letra: 'O re-ló-gio da pa-re-de', notas: '4 4 5:2 4 2 3 2 0:4' },
        { acordes: ['C', 'C', 'D', 'D'], letra: 'tá an-dan-do de-va-gar', notas: '4 4 5 4 3 2 1:6' },
        { acordes: ['G', 'G', 'C', 'G'], letra: 'to-do mun-do o-lha a ho-ra', notas: '4 4 5:2 4 2 3 2 2 0:3' },
        { acordes: ['D', 'D', 'G', 'G'], letra: 'pra ver a Nai-ra pas-sar', notas: '1 2 3 4:2 4 2 0:6' },
      ],
    },
    refrao: {
      nome: 'Refrão',
      linhas: [
        { acordes: ['G', 'G', 'C', 'C'], letra: 'Tchau, Nai-ra! Tchau, Nai-ra!', notas: '7:2 6 4:3 7:2 6 4:3' },
        { acordes: ['G', 'G', 'D', 'D'], letra: 'deu cin-co ho-ras, po-de ir', notas: '4 5 6 5 4 3 2 1:5' },
        { acordes: ['C', 'C', 'G', 'G'], letra: 'a-ma-nhã às oi-to em pon-to', notas: '4 4 5 6 7:2 6 5 4 3:3' },
        { acordes: ['D', 'D', 'G', 'G'], letra: 'o re-ló-gio vai sor-rir', notas: '2 2 3:2 4 2 1 0:6' },
      ],
    },
    verso2: {
      nome: 'Verso 2',
      linhas: [
        { acordes: ['G', 'G', 'C', 'G'], letra: 'Des-li-gou o com-pu-ta-dor', notas: '4 4 5 4 3 2 3 2:4' },
        { acordes: ['C', 'C', 'D', 'D'], letra: 'pen-du-rou o cra-chá', notas: '4 5 6 5 4 1:6' },
        { acordes: ['G', 'G', 'C', 'G'], letra: 'fa-lou "o-xen-te, tô in-do!"', notas: '4 4 5 6:2 5 4 3 2:3' },
        { acordes: ['D', 'D', 'G', 'G'], letra: 'nin-guém vai se-gu-rar', notas: '1 2 3 4 2 0:6' },
      ],
    },
  },
  ordem: ['verso1', 'refrao', 'verso2', 'refrao'],
  final: ['G', 'G', 'G', 'G'],
}

/** Baião das 17h (instrumental). Melodia: [compasso, passo, nota MIDI, duração em semicolcheias]. */
export const BAIAO_17 = {
  id: 'baiao17',
  bpm: 116,
  acordes: ['G', 'G', 'F', 'G', 'C', 'G', 'F', 'G'] as Cifra[],
  melodia: [
    [0, 0, 74, 2], [0, 2, 71, 1], [0, 3, 74, 2], [0, 5, 71, 1], [0, 6, 67, 2],
    [1, 0, 69, 1], [1, 1, 71, 1], [1, 2, 72, 1], [1, 3, 74, 3], [1, 6, 77, 1], [1, 7, 76, 1],
    [2, 0, 77, 2], [2, 2, 76, 1], [2, 3, 74, 2], [2, 5, 72, 1], [2, 6, 69, 2],
    [3, 0, 71, 2], [3, 2, 69, 1], [3, 3, 67, 5],
    [4, 0, 76, 2], [4, 2, 74, 1], [4, 3, 76, 2], [4, 5, 79, 1], [4, 6, 76, 2],
    [5, 0, 74, 2], [5, 2, 71, 1], [5, 3, 74, 2], [5, 5, 71, 1], [5, 6, 67, 2],
    [6, 0, 77, 1], [6, 1, 77, 1], [6, 2, 76, 1], [6, 3, 74, 2], [6, 5, 72, 1], [6, 6, 69, 2],
    [7, 0, 67, 1], [7, 1, 69, 1], [7, 2, 71, 1], [7, 3, 74, 2], [7, 5, 67, 3],
  ] as [number, number, number, number][],
}
