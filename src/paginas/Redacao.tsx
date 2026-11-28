import { ArrowLeft, Check, Copy, Download, ExternalLink, Plus, Star, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { CHAPEUS_SUGERIDOS, REDACAO } from '../config/redacao'
import { ler, gravar } from '../lib/armazenamento'
import { NOTICIAS, criarId, formatarData, gerarArquivo, ordenar, type Noticia } from '../lib/noticias'
import { chaveDoDia } from '../lib/tempo'
import { SeloNN } from '../components/ui/Logo'

const VAZIA = { chapeu: 'Setor', titulo: '', linhaFina: '', texto: '', autor: '', destaque: false }

/**
 * Redação do Naira News. Não salva nada em servidor: monta o noticias.json
 * atualizado, que você cola no GitHub (ou baixa). A Vercel republica sozinha.
 */
export default function Redacao() {
  const [rascunho, setRascunho] = useState(() => ler('redacao:rascunho', { ...VAZIA, data: chaveDoDia(new Date()) }))
  const publicado = useMemo(() => gerarArquivo(NOTICIAS), [])
  // Rascunho da edição salvo no navegador. Se o site foi republicado desde então,
  // o rascunho antigo é descartado e a edição parte do que está no ar.
  const [lista, setLista] = useState<Noticia[]>(() => {
    const salvo = ler<{ base: string; lista: Noticia[] } | null>('redacao:edicao', null)
    return salvo && salvo.base === publicado ? salvo.lista : NOTICIAS
  })
  const [erro, setErro] = useState('')
  const [copiado, setCopiado] = useState(false)

  useEffect(() => gravar('redacao:rascunho', rascunho), [rascunho])
  useEffect(() => gravar('redacao:edicao', { base: publicado, lista }), [lista, publicado])
  useEffect(() => {
    document.title = 'Redação · Naira News'
  }, [])

  const arquivo = useMemo(() => gerarArquivo(lista), [lista])
  const pendente = arquivo !== publicado
  const urlGithub = REDACAO.repositorio ? `https://github.com/${REDACAO.repositorio}/edit/${REDACAO.branch}/${REDACAO.arquivo}` : ''

  const campo = <K extends keyof typeof rascunho>(k: K, v: (typeof rascunho)[K]) => {
    setErro('')
    setRascunho((r) => ({ ...r, [k]: v }))
  }

  const adicionar = (e: FormEvent) => {
    e.preventDefault()
    const titulo = rascunho.titulo.trim()
    if (titulo.length < 6) return setErro('Escreva um título com pelo menos 6 caracteres.')
    if (titulo.length > 140) return setErro('Título longo demais: até 140 caracteres.')
    let id = criarId(titulo, rascunho.data)
    while (lista.some((n) => n.id === id)) id += '-2'
    const nova: Noticia = {
      id,
      data: rascunho.data,
      chapeu: rascunho.chapeu.trim() || 'Setor',
      titulo,
      linhaFina: rascunho.linhaFina.trim() || undefined,
      texto: rascunho.texto.trim() || undefined,
      autor: rascunho.autor.trim() || undefined,
      destaque: rascunho.destaque || undefined,
    }
    setLista((l) => ordenar([nova, ...l]))
    setRascunho({ ...VAZIA, autor: rascunho.autor, data: chaveDoDia(new Date()) })
  }

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(arquivo)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 2500)
    } catch {
      setErro('Não foi possível copiar automaticamente. Use o botão de baixar o arquivo.')
    }
  }

  const baixar = () => {
    const url = URL.createObjectURL(new Blob([arquivo], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'noticias.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const previa: Noticia = {
    id: 'previa',
    data: rascunho.data,
    chapeu: rascunho.chapeu || 'Setor',
    titulo: rascunho.titulo || 'O título da sua notícia aparece aqui',
    linhaFina: rascunho.linhaFina,
    texto: rascunho.texto,
    autor: rascunho.autor,
  }

  const rotuloCampo = 'rotulo mb-1.5 block text-[var(--texto-2)]'
  const entrada =
    'w-full border-2 border-[var(--texto)] bg-[#fbf8f1] px-3 py-2 text-[var(--color-tinta)] outline-none focus:border-[var(--destaque)]'

  return (
    <div className="min-h-screen bg-[var(--fundo)] pb-16 text-[var(--texto)]">
      <header className="border-b-2 border-[var(--texto)]">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-3 md:px-8">
          <SeloNN className="h-9 w-9" />
          <div>
            <p className="manchete text-2xl">
              Redação <span className="text-[var(--destaque)]">Naira News</span>
            </p>
            <p className="rotulo text-[0.6rem] text-[var(--texto-2)]">Apuração de fatos reais do setor</p>
          </div>
          <a href="/" className="rotulo ml-auto flex items-center gap-1.5 border border-[var(--linha)] px-2.5 py-1.5 hover:border-[var(--texto)]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Voltar ao ar
          </a>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1200px] gap-10 px-4 pt-10 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* ——— formulário ——— */}
        <section aria-labelledby="titulo-form">
          <h1 id="titulo-form" className="manchete text-5xl">
            Nova notícia
          </h1>
          <p className="mt-2 font-serif text-lg italic text-[var(--texto-2)]">
            Fatos reais, por favor. As notícias inventadas continuam por conta do comitê.
          </p>

          <form onSubmit={adicionar} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <div>
                <label htmlFor="chapeu" className={rotuloCampo}>
                  Chapéu (editoria)
                </label>
                <input id="chapeu" list="chapeus" value={rascunho.chapeu} onChange={(e) => campo('chapeu', e.target.value)} className={entrada} maxLength={24} />
                <datalist id="chapeus">
                  {CHAPEUS_SUGERIDOS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="data" className={rotuloCampo}>
                  Data
                </label>
                <input id="data" type="date" value={rascunho.data} onChange={(e) => campo('data', e.target.value)} className={entrada} />
              </div>
            </div>

            <div>
              <label htmlFor="titulo" className={rotuloCampo}>
                Título <span className="text-[var(--destaque)]">*</span>
              </label>
              <input
                id="titulo"
                value={rascunho.titulo}
                onChange={(e) => campo('titulo', e.target.value)}
                className={`${entrada} font-semibold`}
                placeholder="Setor bate recorde de bolos de aniversário em novembro"
                maxLength={140}
                aria-invalid={!!erro}
                aria-describedby={erro ? 'erro-titulo' : undefined}
              />
              <p className="mt-1 text-right text-xs text-[var(--texto-2)]">{rascunho.titulo.length}/140</p>
            </div>

            <div>
              <label htmlFor="linhaFina" className={rotuloCampo}>
                Linha fina (opcional)
              </label>
              <input
                id="linhaFina"
                value={rascunho.linhaFina}
                onChange={(e) => campo('linhaFina', e.target.value)}
                className={entrada}
                placeholder="Foram quatro bolos e nenhuma sobra."
                maxLength={180}
              />
            </div>

            <div>
              <label htmlFor="texto" className={rotuloCampo}>
                Texto (opcional)
              </label>
              <textarea
                id="texto"
                value={rascunho.texto}
                onChange={(e) => campo('texto', e.target.value)}
                className={`${entrada} min-h-28 resize-y`}
                placeholder="Detalhes da apuração."
                maxLength={1200}
              />
            </div>

            <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
              <div>
                <label htmlFor="autor" className={rotuloCampo}>
                  Assinatura (opcional)
                </label>
                <input id="autor" value={rascunho.autor} onChange={(e) => campo('autor', e.target.value)} className={entrada} placeholder="Redação" maxLength={60} />
              </div>
              <label className="flex cursor-pointer items-center gap-2 border-2 border-[var(--texto)] px-3 py-2">
                <input type="checkbox" checked={rascunho.destaque} onChange={(e) => campo('destaque', e.target.checked)} className="h-4 w-4 accent-[var(--color-sinal)]" />
                <Star className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm font-medium">Manchete principal</span>
              </label>
            </div>

            {erro && (
              <p id="erro-titulo" role="alert" className="text-sm font-medium text-[var(--destaque)]">
                {erro}
              </p>
            )}

            <button type="submit" className="flex items-center gap-2 bg-[var(--destaque)] px-6 py-3 font-semibold uppercase tracking-wide text-white [font-stretch:80%] active:scale-[0.98]">
              <Plus className="h-4 w-4" aria-hidden="true" /> Adicionar à edição
            </button>
          </form>
        </section>

        {/* ——— prévia ——— */}
        <section aria-labelledby="titulo-previa" className="lg:sticky lg:top-6 lg:self-start">
          <p id="titulo-previa" className="rotulo text-[var(--texto-2)]">
            Prévia na primeira página
          </p>
          <article className="mt-3 border-2 border-[var(--texto)] p-6">
            <p className="rotulo flex items-center gap-2 text-[var(--destaque)]">
              {previa.chapeu}
              <span className="bg-[var(--texto)] px-1.5 py-0.5 text-[0.58rem] text-[var(--fundo)]">Notícia real</span>
            </p>
            <h2 className={`mt-3 font-serif text-[2.2rem] font-semibold leading-[1.05] tracking-tight ${rascunho.titulo ? '' : 'text-[var(--texto-2)]'}`}>{previa.titulo}</h2>
            {previa.linhaFina && <p className="mt-3 font-serif text-xl leading-snug text-[var(--texto-2)]">{previa.linhaFina}</p>}
            {previa.texto && <p className="mt-4 whitespace-pre-line font-serif text-lg leading-relaxed">{previa.texto}</p>}
            <p className="rotulo mt-5 text-[var(--texto-2)]">
              {previa.autor ? `Por ${previa.autor}` : 'Por Redação Naira News'} · {formatarData(previa.data)}
            </p>
          </article>
        </section>

        {/* ——— edição atual + publicação ——— */}
        <section aria-labelledby="titulo-edicao" className="lg:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-[var(--texto)] pb-3">
            <h2 id="titulo-edicao" className="manchete text-4xl">
              Edição de hoje <span className="numeros text-[var(--texto-2)]">({lista.length})</span>
            </h2>
            {pendente && <span className="rotulo bg-[var(--color-tarja)] px-2 py-1 text-[var(--color-tinta)]">Alterações não publicadas</span>}
          </div>

          {lista.length === 0 ? (
            <p className="py-6 font-serif text-lg italic text-[var(--texto-2)]">Nenhuma notícia real ainda. A redação aguarda o primeiro furo.</p>
          ) : (
            <ul className="divide-y divide-[var(--linha)]">
              <AnimatePresence initial={false}>
                {lista.map((n) => (
                  <motion.li key={n.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="flex items-start gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="rotulo text-[0.6rem] text-[var(--texto-2)]">
                        {n.chapeu} · {formatarData(n.data)} {n.destaque && '· manchete principal'}
                      </p>
                      <p className="font-serif text-lg font-medium leading-snug">{n.titulo}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLista((l) => l.filter((x) => x.id !== n.id))}
                      className="shrink-0 border border-[var(--linha)] p-2 hover:border-[var(--destaque)] hover:text-[var(--destaque)]"
                      aria-label={`Remover "${n.titulo}"`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}

          <div className="mt-8 border-2 border-[var(--texto)] bg-[var(--fundo-2)] p-5 md:p-6">
            <p className="manchete-media text-2xl">Publicar no ar</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 font-serif text-lg leading-snug">
              <li>Copie o arquivo atualizado da edição.</li>
              <li>
                Abra o <code className="font-mono text-sm">noticias.json</code> no GitHub, apague tudo e cole.
              </li>
              <li>Clique em “Commit changes”. Em cerca de um minuto a Vercel coloca no ar.</li>
            </ol>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={copiar} className="flex items-center gap-2 bg-[var(--texto)] px-5 py-3 font-semibold uppercase tracking-wide text-[var(--fundo)] [font-stretch:80%]">
                {copiado ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copiado ? 'Copiado' : 'Copiar arquivo'}
              </button>
              {urlGithub ? (
                <a
                  href={urlGithub}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 border-2 border-[var(--texto)] px-5 py-3 font-semibold uppercase tracking-wide [font-stretch:80%] hover:bg-[var(--texto)] hover:text-[var(--fundo)]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" /> Abrir no GitHub
                </a>
              ) : (
                <p className="self-center text-sm text-[var(--texto-2)]">
                  Para ativar o botão do GitHub, preencha <code className="font-mono">repositorio</code> em{' '}
                  <code className="font-mono">src/config/redacao.ts</code>.
                </p>
              )}
              <button type="button" onClick={baixar} className="flex items-center gap-2 px-3 py-3 text-sm underline underline-offset-2 hover:text-[var(--destaque)]">
                <Download className="h-4 w-4" aria-hidden="true" /> Baixar noticias.json
              </button>
            </div>
            <p className="mt-4 text-xs text-[var(--texto-2)]">
              Nada é enviado a nenhum servidor por esta página: o rascunho fica salvo só neste navegador até você publicar.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
