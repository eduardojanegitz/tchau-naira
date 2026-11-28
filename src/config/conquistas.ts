/**
 * Conquistas secretas. `secreta: true` esconde nome e dica até o desbloqueio.
 * O ícone é o nome de um ícone do Lucide (ver components/ui/IconeConquista).
 */
export type ConquistaId =
  | 'audiencia'
  | 'balao'
  | 'balao10'
  | 'forro'
  | 'baiao'
  | 'emergencia'
  | 'terminal'
  | 'ultra'
  | 'oxente'
  | 'logo'
  | 'fiscal'
  | 'testemunha'
  | 'procrastinacao'
  | 'horaExtra'
  | 'comunicados'
  | 'camera'
  | 'dj'
  | 'karaoke'
  | 'peao'
  | 'cacador'
  | 'fluente'
  | 'sextou'
  | 'wrapped'
  | 'meteorologista'
  | 'assessoria'
  | 'requerente'
  | 'milagre'
  | 'saidaLimpa'
  | 'horaExtraJogo'

export interface Conquista {
  id: ConquistaId
  nome: string
  descricao: string
  dica: string
  icone: string
  secreta?: boolean
}

export const CONQUISTAS: Conquista[] = [
  { id: 'audiencia', nome: 'Audiência confirmada', descricao: 'Sintonizou o Naira News pela primeira vez.', dica: 'Entre no ar.', icone: 'Tv' },
  { id: 'balao', nome: 'Pressão acima do recomendado', descricao: 'Estourou o balão da Naira.', dica: 'Algumas coisas não foram feitas para crescer tanto.', icone: 'CircleDot' },
  { id: 'balao10', nome: 'Engenharia de balões', descricao: 'Estourou 10 balões. A Federação foi notificada.', dica: 'Persistência pneumática.', icone: 'Wind' },
  { id: 'forro', nome: 'Sintonizado na Piripiri FM', descricao: 'Ligou o forrozin da Naira.', dica: 'Tem rádio neste estúdio.', icone: 'Radio' },
  { id: 'dj', nome: 'Ouvido de Piripiri', descricao: 'Sintonizou o Baião das 17h, composto pela Central Técnica.', dica: 'O dial da rádio tem mais de uma estação.', icone: 'Music' },
  { id: 'karaoke', nome: 'Voz de Piripiri', descricao: 'Abriu o karaokê do Xote da Saída. Cantar junto é opcional (mas recomendado).', dica: 'Tem uma estação que vem com letra.', icone: 'Mic' },
  { id: 'fluente', nome: 'Fluente em Naira', descricao: 'Gabaritou o quiz "Quem disse?". Merece um bombom.', dica: 'Saiba exatamente o que a Naira fala (e o que não fala).', icone: 'MessageCircle' },
  { id: 'cacador', nome: 'Caçador(a) de Naira', descricao: 'Encontrou a Naira escondida pela página 5 vezes.', dica: 'Ela gosta de se esconder nos cantinhos.', icone: 'Search', secreta: true },
  { id: 'sextou', nome: 'Regime especial', descricao: 'Estava aqui quando a sexta-feira entrou em regime especial.', dica: 'Sexta, depois das 15h, as regras mudam.', icone: 'PartyPopper', secreta: true },
  { id: 'wrapped', nome: 'Retrospectiva aprovada', descricao: 'Assistiu ao seu Naira Wrapped 2026 até o fim.', dica: 'Todo fim de ano tem retrospectiva.', icone: 'Gift' },
  { id: 'meteorologista', nome: 'Meteorologista de Piripiri', descricao: 'Consultou a previsão do tempo do setor.', dica: 'Vai chover? A Naira sabe.', icone: 'CloudSun' },
  { id: 'peao', nome: 'Peão de Piripiri', descricao: 'Acompanhou a cobertura especial da Confra Country.', dica: 'Tem rodeio chegando.', icone: 'Star' },
  { id: 'assessoria', nome: 'Assessoria de imprensa', descricao: 'Gerou uma manchete para espalhar no grupo do setor.', dica: 'Notícia boa é notícia compartilhada.', icone: 'Share2' },
  { id: 'requerente', nome: 'Requerente oficial', descricao: 'Protocolou um pedido de saída antecipada no Comitê.', dica: 'Toda saída começa com um ofício.', icone: 'FileText' },
  { id: 'milagre', nome: 'Milagre burocrático', descricao: 'Teve um requerimento DEFERIDO. Isso quase nunca acontece.', dica: 'Insista. Ou tenha um bom motivo.', icone: 'Sparkles', secreta: true },
  { id: 'saidaLimpa', nome: 'Saída limpa', descricao: 'Levou a Naira até a porta às 17h sem cair em nenhuma reunião.', dica: 'Nenhuma reunião, nenhum "só um minutinho".', icone: 'DoorOpen' },
  { id: 'horaExtraJogo', nome: 'Presa na reunião', descricao: 'Deixou a Naira ser capturada por uma reunião de última hora.', dica: 'Às vezes o calendário vence.', icone: 'CalendarX', secreta: true },
  { id: 'baiao', nome: 'Interceptador de baião', descricao: 'Fez 5 pontos no treinamento de interceptação.', dica: 'Mais rápido que forró no terreiro.', icone: 'Target' },
  { id: 'emergencia', nome: 'Eu não deveria ter apertado esse botão', descricao: 'Apertou o botão que dizia para não apertar.', dica: 'Está escrito bem grande o que não fazer.', icone: 'Siren' },
  { id: 'terminal', nome: 'Agente secreto da operação Naira', descricao: 'Encontrou a central técnica escondida.', dica: 'Toda emissora tem uma sala que ninguém mostra.', icone: 'TerminalSquare', secreta: true },
  { id: 'ultra', nome: 'Acesso nível cuscuz', descricao: 'Interceptou a transmissão ultra secreta.', dica: 'O código é mais óbvio do que parece.', icone: 'ShieldAlert', secreta: true },
  { id: 'oxente', nome: 'Fluente em piauiês', descricao: 'Digitou a palavra mágica.', dica: 'Fale como a correspondente.', icone: 'Languages', secreta: true },
  { id: 'logo', nome: 'Curiosidade acima da média', descricao: 'Clicou no logotipo mais vezes do que o recomendado.', dica: 'Marcas também têm sentimentos.', icone: 'MousePointerClick', secreta: true },
  { id: 'camera', nome: 'Diretor de imagem', descricao: 'Trocou a câmera da transmissão ao vivo.', dica: 'O ponto vermelho não é só enfeite.', icone: 'Video', secreta: true },
  { id: 'fiscal', nome: 'Fiscal de horário', descricao: 'Acompanhou a cobertura por 5 minutos seguidos.', dica: 'Fique de olho.', icone: 'Timer' },
  { id: 'comunicados', nome: 'Especialista em assuntos desnecessários', descricao: 'Leu todos os comunicados oficiais.', dica: 'A burocracia recompensa os persistentes.', icone: 'Stamp' },
  { id: 'testemunha', nome: 'Testemunha ocular da história', descricao: 'Assistiu ao protocolo de encerramento.', dica: 'Esteja aqui quando acontecer.', icone: 'Flag' },
  { id: 'procrastinacao', nome: 'Funcionário do mês em procrastinação', descricao: 'Acessou o site num fim de semana.', dica: 'Nem no sábado você descansa.', icone: 'Sofa', secreta: true },
  { id: 'horaExtra', nome: 'Hora extra não remunerada', descricao: 'Visitou a cobertura depois que a Naira já tinha ido embora.', dica: 'A Naira foi. Você ficou.', icone: 'Moon', secreta: true },
]
