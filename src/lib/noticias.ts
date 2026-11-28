import dados from '../config/noticias.json'

/** Notícia real do setor, publicada pela página /redacao. */
export interface Noticia {
  id: string
  data: string // AAAA-MM-DD
  chapeu: string
  titulo: string
  linhaFina?: string
  texto?: string
  autor?: string
  destaque?: boolean
}

function valida(n: unknown): n is Noticia {
  const x = n as Noticia
  return !!x && typeof x.id === 'string' && typeof x.titulo === 'string' && typeof x.data === 'string' && typeof x.chapeu === 'string'
}

export function ordenar(lista: Noticia[]): Noticia[] {
  return [...lista].sort((a, b) => Number(!!b.destaque) - Number(!!a.destaque) || b.data.localeCompare(a.data))
}

/** Notícias publicadas (mais recentes e destaques primeiro). Entradas inválidas são ignoradas. */
export const NOTICIAS: Noticia[] = ordenar((dados as unknown[]).filter(valida))

export function criarId(titulo: string, data: string): string {
  const slug = titulo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
  return `${data}-${slug || 'noticia'}`
}

export function formatarData(iso: string): string {
  const [a, m, d] = iso.split('-').map(Number)
  if (!a || !m || !d) return iso
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Gera o conteúdo completo do noticias.json, pronto para colar no GitHub. */
export function gerarArquivo(lista: Noticia[]): string {
  const limpo = ordenar(lista).map(({ id, data, chapeu, titulo, linhaFina, texto, autor, destaque }) => ({
    id,
    data,
    chapeu,
    titulo,
    ...(linhaFina ? { linhaFina } : {}),
    ...(texto ? { texto } : {}),
    ...(autor ? { autor } : {}),
    ...(destaque ? { destaque } : {}),
  }))
  return JSON.stringify(limpo, null, 2) + '\n'
}
