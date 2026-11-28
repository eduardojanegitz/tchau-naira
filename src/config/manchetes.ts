import type { FaseId } from './fases'

/**
 * Naira News — central de manchetes.
 * Adicione à vontade: o ticker, a manchete principal e os plantões leem daqui.
 */

export interface Manchete {
  chapeu: string // a palavrinha em cima (editoria)
  titulo: string
  linhaFina?: string
}

/** Manchetes que valem para qualquer momento do expediente. */
export const MANCHETES_GERAIS: Manchete[] = [
  { chapeu: 'Ciência', titulo: 'Especialistas afirmam que o relógio continua funcionando', linhaFina: 'Estudo de 14 páginas conclui que os ponteiros "seguem girando no sentido de sempre".' },
  { chapeu: 'Economia', titulo: 'Fontes próximas confirmam que o expediente pode acabar hoje', linhaFina: 'Mercado reage com cautela; café sobe 3% na copa.' },
  { chapeu: 'Comportamento', titulo: 'Setor entra em estado de expectativa', linhaFina: 'Ninguém admite, mas todo mundo já sabe que horas são.' },
  { chapeu: 'Pesquisa', titulo: 'Instituto de pesquisas não sabe explicar tamanha ansiedade', linhaFina: 'Margem de erro é de mais ou menos tudo.' },
  { chapeu: 'Cultura', titulo: 'Forró é detectado em fone de ouvido a 3 mesas de distância', linhaFina: 'Autoridades não confirmam nem negam envolvimento de Piripiri.' },
  { chapeu: 'Gastronomia', titulo: 'Cuscuz é eleito, pelo 47º ano seguido, o melhor café da manhã do Brasil', linhaFina: 'A votação teve um único eleitor, mas foi muito convincente.' },
  { chapeu: 'Clima', titulo: 'Previsão do tempo é consultada; Naira já sabia', linhaFina: 'Radar interno segue imbatível desde Piripiri.' },
  { chapeu: 'Tecnologia', titulo: 'Site sobre a Naira ultrapassa, em linhas de código, sistemas bancários', linhaFina: 'Equipe responsável alega que "estava só começando".' },
  { chapeu: 'Gestão', titulo: 'Reunião sobre a reunião é marcada para discutir a reunião', linhaFina: 'Pauta segue indefinida. Biscoitos confirmados.' },
  { chapeu: 'Internacional', titulo: 'Agências do mundo todo acompanham a cobertura em tempo real', linhaFina: 'Fontes não confirmam quais agências, nem se isso é verdade.' },
  { chapeu: 'Saúde', titulo: 'Médicos recomendam pausas para olhar o contador', linhaFina: 'Recomendação foi feita por ninguém, mas soa plausível.' },
  { chapeu: 'Esportes', titulo: 'Recorde de cliques no balão é batido mais uma vez', linhaFina: 'Federação de Balões Corporativos pede moderação.' },
  { chapeu: 'Confra', titulo: 'Naira é vista ensaiando passos country no corredor', linhaFina: 'Especialistas afirmam que, na verdade, era forró de chapéu.' },
  { chapeu: 'Confra', titulo: 'Naira encomenda chapéu de couro direto de Piripiri para a festa', linhaFina: 'Entrega prevista para o dia 4. O chapéu já tem mais seguidores que o setor.' },
  { chapeu: 'Pesquisa', titulo: '9 em cada 10 colegas apostam que a Naira vai puxar o arrasta-pé na confra', linhaFina: 'O décimo colega disse que ela vai puxar dois.' },
  { chapeu: 'Gastronomia', titulo: 'Naira pergunta se o sorvete da confra tem sabor cuscuz', linhaFina: 'Fabricante estuda o pedido. Comitê considera a ideia "ousada, porém justa".' },
  { chapeu: 'Moda', titulo: 'Consultoria de estilo confirma: bota country combina com sotaque piauiense', linhaFina: 'Laudo foi assinado pela própria Naira.' },
  { chapeu: 'Bastidores', titulo: 'Naira nega que vá aprontar na confra; ninguém acredita', linhaFina: 'Nairômetro registrou pico de 98% logo após a declaração.' },
]

/** Manchetes por fase do Nairômetro. */
export const MANCHETES_POR_FASE: Record<FaseId, Manchete[]> = {
  normal: [
    { chapeu: 'Agora', titulo: 'Manhã transcorre sem incidentes; tédio é declarado patrimônio do setor' },
    { chapeu: 'Agora', titulo: 'Nenhuma movimentação de mochila registrada até o momento' },
    { chapeu: 'Agora', titulo: 'Produtividade atinge níveis que ninguém vai conseguir comprovar' },
  ],
  atencao: [
    { chapeu: 'Atenção', titulo: 'Primeiros olhares para o relógio são registrados pelos sensores' },
    { chapeu: 'Atenção', titulo: 'Comitê de acompanhamento passa a se reunir a cada 15 minutos' },
    { chapeu: 'Atenção', titulo: 'Analistas notam aumento de 40% em suspiros no setor' },
  ],
  expectativa: [
    { chapeu: 'Expectativa', titulo: 'Mochila é vista em posição estratégica perto da cadeira' },
    { chapeu: 'Expectativa', titulo: 'Última hora: computador de alguém já está com poucas abas abertas' },
    { chapeu: 'Expectativa', titulo: 'Setor entra na fase do "só vou terminar isso aqui"' },
  ],
  iminente: [
    { chapeu: 'Urgente', titulo: 'Movimentação de casaco confirmada por três fontes independentes' },
    { chapeu: 'Urgente', titulo: 'Copa é evacuada; canecas são lavadas em tempo recorde' },
    { chapeu: 'Urgente', titulo: 'Alguém perguntou "já vai embora?" — investigação em andamento' },
  ],
  emergencia: [
    { chapeu: 'Plantão', titulo: 'Contagem regressiva entra na reta final; setor prende a respiração' },
    { chapeu: 'Plantão', titulo: 'Autoridades pedem que ninguém marque nenhuma reunião agora' },
    { chapeu: 'Plantão', titulo: 'Crachá é localizado; saída considerada iminente' },
  ],
  cumprida: [
    { chapeu: 'Encerrado', titulo: 'A cabeçuda já foi-se embora!', linhaFina: 'Operação concluída com sucesso. Repete amanhã.' },
    { chapeu: 'Encerrado', titulo: 'Setor entra em luto leve, com previsão de melhora amanhã cedo' },
    { chapeu: 'Encerrado', titulo: 'Cadeira vazia é monitorada por precaução' },
    { chapeu: 'Encerrado', titulo: 'Analistas confirmam: o expediente acabou. E vai começar de novo.' },
  ],
  folga: [
    { chapeu: 'Fim de semana', titulo: 'Hoje é fim de semana! Naira não trabalha', linhaFina: 'Programação normal retorna na segunda-feira.' },
    { chapeu: 'Fim de semana', titulo: 'Sensores entram em modo de economia; comitê dispensado' },
    { chapeu: 'Fim de semana', titulo: 'Você está acessando este site num fim de semana. Isso diz muito.' },
    { chapeu: 'Fim de semana', titulo: 'Reprise: os melhores momentos da semana de expectativa' },
  ],
}

export const MANCHETES_ALMOCO: Manchete[] = [
  { chapeu: 'Intervalo', titulo: 'Cobertura suspensa para o almoço; baião-de-dois é o prato mais pedido' },
  { chapeu: 'Intervalo', titulo: 'Fila do micro-ondas atinge comprimento histórico' },
]

/** Plantões que interrompem a programação de tempos em tempos. */
export const PLANTOES: Manchete[] = [
  { chapeu: 'Plantão', titulo: 'Grampeador é dado como desaparecido', linhaFina: 'Buscas seguem na mesa do lado. Suspeitos não foram ouvidos.' },
  { chapeu: 'Plantão', titulo: 'Impressora volta a funcionar sem que ninguém saiba por quê', linhaFina: 'Técnicos preferem não mexer em nada.' },
  { chapeu: 'Plantão', titulo: 'Ar-condicionado é ajustado de 22 para 23 graus', linhaFina: 'Decisão divide o setor. Assunto vai para votação.' },
  { chapeu: 'Plantão', titulo: 'Bolo de aniversário é avistado na copa', linhaFina: 'Não se sabe de quem é o aniversário. Ninguém se importa.' },
  { chapeu: 'Plantão', titulo: 'Wi-fi cai por 4 segundos; setor relata trauma', linhaFina: 'Equipe de apoio psicológico já foi acionada.' },
  { chapeu: 'Plantão', titulo: 'Naira diz "oxente" em reunião; tradução simultânea é solicitada', linhaFina: 'Intérprete de piauiês chega em 20 minutos.' },
  { chapeu: 'Plantão', titulo: 'E-mail com "conforme alinhado" é enviado pela 9ª vez hoje', linhaFina: 'Nada foi alinhado.' },
  { chapeu: 'Plantão', titulo: 'Relógio da parede está 2 minutos adiantado, confirma perícia', linhaFina: 'O contador deste site, porém, segue impecável.' },
  { chapeu: 'Plantão', titulo: 'Naira avistada experimentando bota country no horário de almoço', linhaFina: 'Contagem regressiva para a confra do dia 5 é oficialmente iniciada.' },
  { chapeu: 'Plantão', titulo: 'Playlist da confra vazou: tem sertanejo, mas a Naira exige forró', linhaFina: 'Negociação segue tensa. Rádio Piripiri FM se oferece para mediar.' },
]

/** Manchetes do modo ultra secreto. */
export const MANCHETES_ULTRA: Manchete[] = [
  { chapeu: 'Confidencial', titulo: 'Documentos revelam que o contador sempre soube que horas eram' },
  { chapeu: 'Confidencial', titulo: 'Receita do cuscuz original segue sob sigilo de 100 anos' },
  { chapeu: 'Confidencial', titulo: 'Fontes ligadas ao comitê confessam: as reuniões eram só para comer biscoito' },
  { chapeu: 'Confidencial', titulo: 'Este modo não existe. Você não está lendo isso.' },
]
