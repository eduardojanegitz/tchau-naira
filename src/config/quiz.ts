/**
 * Quiz "Quem disse: Naira ou Comitê?"
 *
 * Para adicionar frases reais da Naira, basta incluir na lista FRASES_NAIRA.
 * Em `texto`, trechos entre [[ ]] aparecem censurados (tarja + "PIIII").
 * Use marcadores (•) no lugar de palavrões: eles nunca precisam existir no código.
 */
export interface FraseQuiz {
  texto: string
  autor: 'naira' | 'comite'
  comentario: string
}

/** Frases reais da Naira. */
export const FRASES_NAIRA: FraseQuiz[] = [
  { texto: 'Ai dento!', autor: 'naira', comentario: 'Clássico absoluto do repertório. Pronúncia certificada em Piripiri.' },
  { texto: 'Quer um bombom?', autor: 'naira', comentario: 'A pergunta mais generosa do setor. Responder "não" nunca foi uma opção.' },
  { texto: 'Cadê minha cola maluca?', autor: 'naira', comentario: 'Paradeiro desconhecido até hoje. O Comitê abriu sindicância.' },
  {
    // Censurado na origem: só o tamanho das palavras vai para o site.
    texto: 'Seu [[•••]], [[•••••••••]]!',
    autor: 'naira',
    comentario: 'Frase original censurada pela emissora por exceder o limite de piauiês permitido no horário comercial.',
  },
]

/** Frases do Comitê: formais demais para serem da Naira. */
export const FRASES_COMITE: FraseQuiz[] = [
  { texto: 'Solicito que a presente reunião seja convertida em e-mail.', autor: 'comite', comentario: 'Formal demais. A Naira resolveria isso com um "oxente".' },
  { texto: 'Conforme alinhado, segue o alinhamento do alinhamento.', autor: 'comite', comentario: 'Puro Comitê. Ninguém de Piripiri escreveria isso por vontade própria.' },
  { texto: 'Informamos que o tempo continua passando.', autor: 'comite', comentario: 'Comunicado nº 007. Um clássico da burocracia.' },
  { texto: 'Fica vedado o arrasta-pé entre as baias.', autor: 'comite', comentario: 'Comitê, claro. A Naira jamais proibiria arrasta-pé.' },
  { texto: 'Favor anexar o requerimento em três vias.', autor: 'comite', comentario: 'Três vias? Só pode ser o Comitê.' },
]

/** Pegadinhas: o Comitê tentando imitar a Naira (resposta certa: Comitê). */
export const PEGADINHAS: FraseQuiz[] = [
  { texto: 'Ai fora!', autor: 'comite', comentario: 'Pegadinha! A original é "Ai dento". O Comitê nunca entende direito.' },
  { texto: 'Quer uma rapadura?', autor: 'comite', comentario: 'Quase! A Naira oferece bombom. A rapadura ela guarda para emergências.' },
  { texto: 'Cadê meu grampeador maluco?', autor: 'comite', comentario: 'Pegadinha do Comitê. Maluca é a cola, não o grampeador.' },
  { texto: 'Oxente, quer um brigadeiro?', autor: 'comite', comentario: 'Imitação barata. O doce oficial é o bombom.' },
]

/** Classificação final, pela porcentagem de acertos. */
export const CLASSIFICACOES: { aPartirDe: number; titulo: string; texto: string }[] = [
  { aPartirDe: 100, titulo: 'Fluente em Naira', texto: 'Gabaritou. Você provavelmente já ganhou um bombom.' },
  { aPartirDe: 75, titulo: 'Vizinho(a) de baia', texto: 'Ouve a Naira todo dia e prestou atenção. Quase lá.' },
  { aPartirDe: 50, titulo: 'Conhece de vista', texto: 'Já ouviu falar da cola maluca, mas nunca procurou.' },
  { aPartirDe: 0, titulo: 'Precisa de mais horas de setor', texto: 'O Comitê recomenda passar mais tempo perto da mesa da Naira.' },
]
