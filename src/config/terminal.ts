/**
 * Central técnica (terminal fictício). Nenhum comando toca no sistema:
 * tudo aqui só devolve texto ou dispara uma brincadeira da própria página.
 */
import { sortear } from '../lib/aleatorio'
import { CURIOSIDADES, PERFIL } from './originais'

export type AcaoTerminal = 'emergencia' | 'ultra' | 'forro' | 'limpar' | 'sair' | 'confete' | 'encerramento' | 'wrapped'

export interface ContextoTerminal {
  status: string
  fase: string
  restante: string
  horaSaida: string
  explosoes: number
  conquistas: string
  ehDev: boolean
}

export interface RespostaTerminal {
  linhas: string[]
  acao?: AcaoTerminal
}

interface Comando {
  descricao?: string // sem descrição = comando secreto (não aparece no help)
  executar: (ctx: ContextoTerminal, args: string[]) => RespostaTerminal
}

const cafesHoje = () => 3 + Math.min(17, Math.max(8, new Date().getHours())) - 8

export const COMANDOS: Record<string, Comando> = {
  help: {
    descricao: 'lista os comandos disponíveis (os oficiais, pelo menos)',
    executar: () => ({
      linhas: [
        'Comandos autorizados pela central técnica:',
        ...Object.entries(COMANDOS)
          .filter(([, c]) => c.descricao)
          .map(([nome, c]) => `  ${nome.padEnd(14, ' ')}${c.descricao}`),
        '',
        'Existem outros comandos. A central não comenta.',
      ],
    }),
  },
  status: {
    descricao: 'relatório da operação em tempo real',
    executar: (ctx) => ({
      linhas: [
        '== RELATÓRIO DE STATUS ==',
        `situação ........ ${ctx.status}`,
        `nairômetro ...... ${ctx.fase}`,
        `tempo restante .. ${ctx.restante}`,
        `saída prevista .. ${ctx.horaSaida}`,
        `balões estourados ${ctx.explosoes}`,
        `conquistas ...... ${ctx.conquistas}`,
        'integridade ..... duvidosa, mas estável',
      ],
    }),
  },
  naira: {
    descricao: 'ficha da correspondente',
    executar: () => ({
      linhas: [
        'FICHA DA CORRESPONDENTE',
        'nome ........ Naira',
        'origem ...... Piripiri, Piauí',
        'idioma ...... português, piauiês fluente',
        'combustível . cuscuz',
        `perfil ...... ${sortear(PERFIL)}`,
        `curiosidade . ${sortear(CURIOSIDADES)}`,
      ],
    }),
  },
  cafes: {
    descricao: 'consumo de café do setor (estimativa)',
    executar: () => {
      const n = Math.max(0, cafesHoje())
      return {
        linhas: [
          `Cafés consumidos pelo setor hoje: ${n * 7} (estimativa)`,
          `Cafés que eram realmente necessários: ${n}`,
          'Margem de erro: uma garrafa térmica.',
        ],
      }
    },
  },
  produtividade: {
    descricao: 'mede a produtividade do setor',
    executar: () => ({
      linhas: [
        'Medindo produtividade...',
        '████████░░░░░░░░ 48%',
        'Erro: o medidor também foi tomar café.',
        'Resultado inconclusivo. Como sempre.',
      ],
    }),
  },
  emergencia: {
    descricao: 'aciona o protocolo de emergência (não recomendado)',
    executar: () => ({ linhas: ['Acionando protocolo 17-B...', 'Você foi avisado.'], acao: 'emergencia' }),
  },
  tchau: {
    descricao: 'despede-se da Naira',
    executar: (ctx) => ({
      linhas:
        ctx.status === 'encerrado'
          ? ['Tchau, Naira!', 'Ela já foi. Você chegou atrasado para a despedida.', 'Tente de novo amanhã às ' + ctx.horaSaida + '.']
          : ctx.status === 'fim de semana'
            ? ['Tchau, Naira!', 'Ela nem veio hoje. É fim de semana.']
            : ['Tchau, Naira!', `Calma: ainda faltam ${ctx.restante}.`, 'Despedidas antecipadas configuram dramatização (Comunicado nº 012).'],
    }),
  },
  segredo: {
    descricao: 'informações classificadas',
    executar: () => ({
      linhas: [
        'ACESSO NEGADO.',
        'Segredos não são ditos. Mas dizem por aí que o código de acesso',
        'é o horário mais importante do dia, em quatro dígitos.',
        'Uso: acesso <código>',
      ],
    }),
  },
  forro: {
    descricao: 'liga ou desliga a Rádio Piripiri FM',
    executar: () => ({ linhas: ['Sintonizando 17,00 FM...'], acao: 'forro' }),
  },
  wrapped: {
    descricao: 'abre a sua retrospectiva 2026',
    executar: () => ({ linhas: ['Compilando um ano inteiro de ansiedade...', 'Pronto.'], acao: 'wrapped' }),
  },
  conquistas: {
    descricao: 'mostra seu progresso',
    executar: (ctx) => ({ linhas: [`Conquistas desbloqueadas: ${ctx.conquistas}`, 'Continue explorando. Ou volte ao trabalho.'] }),
  },
  clear: {
    descricao: 'limpa a tela',
    executar: () => ({ linhas: [], acao: 'limpar' }),
  },
  exit: {
    descricao: 'fecha a central técnica',
    executar: () => ({ linhas: ['Encerrando sessão. Nada do que foi visto aqui deve ser comentado.'], acao: 'sair' }),
  },

  // ——— comandos secretos ———
  acesso: {
    executar: (_ctx, args) =>
      args[0] === '1700' || args[0] === '17:00'
        ? { linhas: ['Código aceito.', 'Interceptando transmissão confidencial...', 'Bem-vindo ao modo ultra secreto.'], acao: 'ultra' }
        : args[0] === '1600' || args[0] === '16:00'
          ? { linhas: ['Quase. Esse é o código de sexta-feira.', 'O comitê só aceita o código dos dias normais.'] }
          : { linhas: ['Código inválido. Tentativa registrada no prontuário.', 'Dica: a Naira sai todo dia nesse horário (exceto sexta).'] },
  },
  oxente: { executar: () => ({ linhas: ['Oxente! Tu fala piauiês também?', 'Conquista desbloqueada pela via terminal.'] }) },
  cuscuz: { executar: () => ({ linhas: ['Preparando cuscuz...', 'Cuscuz pronto. Distribuindo flocos.'], acao: 'confete' }) },
  piripiri: {
    executar: () => ({
      linhas: ['Conectando com Piripiri, PI...', 'Temperatura: mais quente que Piripiri em dezembro.', 'Ah, é Piripiri em dezembro.'],
    }),
  },
  sudo: { executar: () => ({ linhas: ['Permissão negada.', 'Aqui ninguém é superusuário. Nem a chefia.'] }) },
  ls: { executar: () => ({ linhas: ['cuscuz.txt  forro.mp3  balao.png  relatorio_final_v7_AGORA_VAI.docx  segredo/'] }) },
  cd: { executar: () => ({ linhas: ['Você não pode sair daqui. Ninguém pode. Até as 17h.'] }) },
  rm: { executar: () => ({ linhas: ['Tentativa de apagar algo detectada.', 'O comitê apagou a sua tentativa.'] }) },
  cat: { executar: () => ({ linhas: ['Não temos gatos na emissora. Temos um balão.'] }) },
  whoami: { executar: () => ({ linhas: ['Um telespectador assíduo. Talvez assíduo demais.'] }) },
  cabeca: { executar: () => ({ linhas: ["Se você disser 'cabeça', ela já sabe que é com ela."] }) },
  cabeça: { executar: () => ({ linhas: ["Se você disser 'cabeça', ela já sabe que é com ela."] }) },
  reprise: {
    executar: (ctx) =>
      ctx.status === 'encerrado' || ctx.ehDev
        ? { linhas: ['Carregando a reprise do encerramento...'], acao: 'encerramento' }
        : { linhas: ['A reprise só fica disponível depois que a Naira for embora.', `Faltam ${ctx.restante}.`] },
  },
}

export const MENSAGEM_BOAS_VINDAS = [
  'NAIRA NEWS — CENTRAL TÉCNICA (ilha de edição 3)',
  'Acesso restrito. Uso exclusivo de pessoal autorizado e curiosos.',
  'Digite "help" para ver os comandos.',
]

export const COMANDO_DESCONHECIDO = (cmd: string) => [
  `Comando "${cmd}" não reconhecido.`,
  'O incidente será discutido na próxima reunião. Digite "help".',
]
