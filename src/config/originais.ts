/**
 * Conteúdo herdado do site original. Preservado na íntegra
 * (só os emojis saíram, porque agora existe um sistema visual).
 */

/** Frases de perfil — uma é sorteada a cada visita. */
export const PERFIL = [
  'A Naira é cabeçuda, mas cheia de sabedoria nordestina!',
  'Diretamente de Piripiri, Piauí — a lenda, o mito: Naira!',
  'Se cuscuz fosse gente, seria amigo íntimo da Naira.',
  "Naira já nasceu falando 'oxente!'",
  "Quando o calor bate, Naira diz: 'isso aqui tá mais quente que Piripiri em dezembro!'",
  'A Naira uma vez deu bom dia pro galo antes dele cantar.',
]

/** Curiosidades — uma é sorteada a cada visita. */
export const CURIOSIDADES = [
  'Você sabia que a Naira tem um radar interno pra saber quando vai chover em Piripiri?',
  'Reza a lenda que a Naira consegue comer 3 pratos de baião-de-dois sem respirar.',
  'A Naira já dançou forró até o sol nascer... numa segunda-feira!',
  'Dizem que Naira consegue encontrar rapadura no meio da selva amazônica.',
  "Se você disser 'cabeça', ela já sabe que é com ela.",
]

/** Mensagens quando o balão estoura. */
export const BALAO_ESTOUROU = [
  'Oxente, o balão estourou?!',
  'Ave Maria! Era só um peidim de vento!',
  'Quem foi que encheu tanto, hein?',
  'Eita peste, quase voei com o balão!',
]

/** Jogo do Baião — acertos. */
export const BAIAO_ACERTO = [
  'Mais rápido que forró no terreiro!',
  'Oxente! Acertou no prato!',
  'Naira tá orgulhosa de tu!',
  'Esse clique foi arretado demais!',
]

/** Jogo do Baião — erros. */
export const BAIAO_ERRO = [
  'Eita! Perdeu o baião, visse?',
  'Devia ter clicado mais ligeiro!',
  'O baião escapou que nem sabão!',
  'Foi-se embora o prato, uma pena!',
]

/** Regras do balão e do jogo, iguais às do original. */
export const REGRAS_BALAO = { tamanhoInicial: 150, incremento: 30, tamanhoMaximo: 300, recomporEmMs: 3000 }
export const REGRAS_BAIAO = { vidas: 3, tempoParaClicarMs: 1500, pausaAposAcertoMs: 1000 }

export const MIDIA = {
  foto: '/images/naira.jpg',
  baiao: '/images/baiao.png',
  forro: '/sounds/forro-naira.mp3',
  inflar: '/sounds/inflar-balao.mp3',
  estouro: '/sounds/naira.mp3',
}
