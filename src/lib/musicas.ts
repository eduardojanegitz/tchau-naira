/**
 * Transforma as partituras de src/config/musicas.ts em músicas tocáveis
 * pelo Sintetizador, e monta a linha do tempo do karaokê.
 */
import { BAIAO_17, XOTE_DA_SAIDA, type CancaoComLetra, type Cifra } from '../config/musicas'
import { PASSOS_POR_COMPASSO, Sintetizador, type Acorde, type Musica, type NotaMusica } from './sintetizador'

const ACORDES: Record<Cifra, Acorde> = {
  G: { raiz: 43, notas: [67, 71, 74] },
  C: { raiz: 36, notas: [64, 67, 72] },
  D: { raiz: 38, notas: [66, 69, 74] },
  F: { raiz: 41, notas: [65, 69, 72] },
  Em: { raiz: 40, notas: [64, 67, 71] },
}

// sol mixolídio, a partir do sol 4
const ESCALA = [67, 69, 71, 72, 74, 76, 77, 79, 81]

export interface Silaba {
  texto: string
  fimDePalavra: boolean
  passo: number
}

export interface LinhaKaraoke {
  secao: string
  inicio: number
  fim: number
  silabas: Silaba[]
}

/** "4:2" → { grau: 4, colcheias: 2 }; "-" é pausa de uma colcheia. */
function lerNotas(notas: string) {
  return notas
    .trim()
    .split(/\s+/)
    .map((tok) => {
      if (tok === '-') return { grau: null, colcheias: 1 }
      const [g, d] = tok.split(':')
      return { grau: Number(g), colcheias: d ? Number(d) : 1 }
    })
}

function lerSilabas(letra: string) {
  return letra
    .trim()
    .split(/\s+/)
    .flatMap((palavra) => {
      const partes = palavra.split('-')
      return partes.map((texto, i) => ({ texto, fimDePalavra: i === partes.length - 1 }))
    })
}

export function construirCancao(c: CancaoComLetra): { musica: Musica; karaoke: LinhaKaraoke[] } {
  const acordes: Acorde[] = []
  const melodia: NotaMusica[] = []
  const karaoke: LinhaKaraoke[] = []
  let passo = 0

  // introdução instrumental
  c.intro.acordes.forEach((a) => acordes.push(ACORDES[a]))
  let p = 0
  for (const n of lerNotas(c.intro.notas)) {
    if (n.grau !== null) melodia.push({ passo: p, midi: ESCALA[n.grau], dur: n.colcheias * 2 })
    p += n.colcheias * 2
  }
  passo = c.intro.acordes.length * PASSOS_POR_COMPASSO

  // versos cantados
  for (const id of c.ordem) {
    const secao = c.secoes[id]
    for (const linha of secao.linhas) {
      linha.acordes.forEach((a) => acordes.push(ACORDES[a]))
      const notas = lerNotas(linha.notas)
      const silabas = lerSilabas(linha.letra)
      if (import.meta.env.DEV && notas.length !== silabas.length) {
        console.warn(`[musicas] "${linha.letra}": ${silabas.length} sílabas para ${notas.length} notas`)
      }
      const inicio = passo
      let q = passo
      const marcadas: Silaba[] = []
      notas.forEach((n, i) => {
        if (n.grau !== null) melodia.push({ passo: q, midi: ESCALA[n.grau], dur: n.colcheias * 2, voz: true })
        if (silabas[i]) marcadas.push({ ...silabas[i], passo: q })
        q += n.colcheias * 2
      })
      passo += 4 * PASSOS_POR_COMPASSO
      karaoke.push({ secao: secao.nome, inicio, fim: passo, silabas: marcadas })
    }
  }

  c.final.forEach((a) => acordes.push(ACORDES[a]))
  melodia.push({ passo, midi: ESCALA[0], dur: 12 })

  return { musica: { id: c.id, ritmo: 'xote', bpm: c.bpm, acordes, melodia }, karaoke }
}

const baiao: Musica = {
  id: BAIAO_17.id,
  ritmo: 'baiao',
  bpm: BAIAO_17.bpm,
  acordes: BAIAO_17.acordes.map((a) => ACORDES[a]),
  melodia: BAIAO_17.melodia.map(([compasso, p, midi, dur]) => ({ passo: compasso * PASSOS_POR_COMPASSO + p, midi, dur })),
}

const xote = construirCancao(XOTE_DA_SAIDA)

export const baiao17 = new Sintetizador(baiao)
export const xoteDaSaida = new Sintetizador(xote.musica)
export const KARAOKE_XOTE = xote.karaoke
export const TITULO_XOTE = XOTE_DA_SAIDA.titulo
