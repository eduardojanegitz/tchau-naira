/**
 * Redação do Naira News (página /redacao).
 *
 * As notícias reais ficam em src/config/noticias.json — sem banco de dados.
 * A página /redacao monta o arquivo atualizado e abre o editor do GitHub;
 * ao salvar (commit), a Vercel republica o site em cerca de um minuto.
 *
 * Preencha `repositorio` quando o projeto estiver no GitHub, ex.: 'seu-usuario/tchau-naira'.
 */
export const REDACAO = {
  repositorio: 'eduardojanegitz/tchau-naira',
  branch: 'main',
  arquivo: 'src/config/noticias.json',
}

export const CHAPEUS_SUGERIDOS = ['Setor', 'Urgente', 'Bastidores', 'Gastronomia', 'Aniversário', 'Comunicado', 'Esportes', 'Cultura', 'Tecnologia']
