import { PenLine, RefreshCw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { MANCHETES_GERAIS, MANCHETES_POR_FASE, type Manchete } from '../../config/manchetes'
import { CURIOSIDADES } from '../../config/originais'
import { embaralhar, sortear, sortearDiferente } from '../../lib/aleatorio'
import { NOTICIAS, formatarData, type Noticia } from '../../lib/noticias'
import { useRelogio } from '../../state/Relogio'
import { sons } from '../../lib/som'
import { CabecalhoBloco } from '../ui/CabecalhoBloco'
import { Etiqueta } from '../ui/Etiqueta'
import { Compartilhar } from '../ui/Compartilhar'
import { gerarCartaoManchete, type DadosManchete } from '../../lib/cartao'

type Item = { real: true; n: Noticia } | { real: false; m: Manchete }

function dadosCartao(item: Item): DadosManchete {
  return item.real
    ? { chapeu: item.n.chapeu, titulo: item.n.titulo, linhaFina: item.n.linhaFina, real: true, data: formatarData(item.n.data) }
    : { chapeu: item.m.chapeu, titulo: item.m.titulo, linhaFina: item.m.linhaFina }
}

function textoCompartilhar(item: Item) {
  const titulo = item.real ? item.n.titulo : item.m.titulo
  return `${titulo} — Naira News, ${location.host}`
}

/**
 * Bloco 01 — a primeira página do dia.
 * Notícias reais (src/config/noticias.json, publicadas pela /redacao) vêm
 * primeiro e levam o selo "Notícia real"; as inventadas completam a página.
 */
export function Manchetes() {
  const { fase } = useRelogio()
  const [edicao, setEdicao] = useState(1)
  const [ficticias, setFicticias] = useState(() => embaralhar(MANCHETES_GERAIS))
  const [curiosidade, setCuriosidade] = useState(() => sortear(CURIOSIDADES))
  const daFase = MANCHETES_POR_FASE[fase.id][0]

  const itens: Item[] = [...NOTICIAS.map((n) => ({ real: true as const, n })), ...ficticias.map((m) => ({ real: false as const, m }))]
  const [principal, ...demais] = itens

  const novaEdicao = () => {
    sons.clique()
    setFicticias(embaralhar(MANCHETES_GERAIS))
    setCuriosidade((c) => sortearDiferente(CURIOSIDADES, c))
    setEdicao((n) => n + 1)
  }

  return (
    <section aria-labelledby="bloco-manchetes" className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
      <CabecalhoBloco
        id="bloco-manchetes"
        numero="01"
        titulo="Primeira página"
        chamada={
          NOTICIAS.length
            ? 'Fatos reais do setor, apurados pela redação — cercados de acontecimentos que ninguém precisava saber.'
            : 'Tudo o que você precisa saber sobre acontecimentos que ninguém precisava saber.'
        }
        aSeguir="Laboratório ao vivo: balão, rádio e baião"
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
        <AnimatePresence mode="wait">
          <motion.article
            key={principal.real ? principal.n.id : edicao}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.35 }}
            className="min-w-0"
          >
            <p className="rotulo flex flex-wrap items-center gap-2 text-[var(--destaque)]">
              {principal.real ? principal.n.chapeu : principal.m.chapeu}
              {principal.real && <Etiqueta tipo="noticia" />}
            </p>
            <h3 className="mt-3 font-serif text-[2.4rem] font-semibold leading-[1.02] tracking-tight md:text-[3.6rem]">
              {principal.real ? principal.n.titulo : principal.m.titulo}
            </h3>
            {(principal.real ? principal.n.linhaFina : principal.m.linhaFina) && (
              <p className="mt-4 max-w-2xl font-serif text-xl leading-snug text-[var(--texto-2)]">
                {principal.real ? principal.n.linhaFina : principal.m.linhaFina}
              </p>
            )}
            {principal.real && principal.n.texto && (
              <p className="mt-5 max-w-2xl whitespace-pre-line font-serif text-lg leading-relaxed">{principal.n.texto}</p>
            )}
            <p className="rotulo mt-6 text-[var(--texto-2)]">
              {principal.real ? (
                <>
                  Por {principal.n.autor || 'Redação Naira News'} · {formatarData(principal.n.data)}
                </>
              ) : (
                <>
                  Por Redação Naira News · Edição nº <span className="numeros">{String(edicao).padStart(3, '0')}</span> · Atualizado há instantes
                </>
              )}
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-stretch">
              <div className="flex-1 border-l-4 border-[var(--color-tarja)] bg-[var(--fundo-2)] px-5 py-4">
                <p className="rotulo text-[var(--texto-2)]">Você sabia?</p>
                <p className="mt-1.5 font-serif text-lg italic leading-snug">{curiosidade}</p>
              </div>
              <button
                type="button"
                onClick={novaEdicao}
                className="group flex items-center justify-center gap-2 border-2 border-[var(--texto)] px-5 py-3 font-medium uppercase tracking-wide [font-stretch:80%] hover:bg-[var(--texto)] hover:text-[var(--fundo)]"
              >
                <RefreshCw className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180" aria-hidden="true" />
                Rodar nova edição
              </button>
              <Compartilhar gerar={() => gerarCartaoManchete(dadosCartao(principal))} nomeArquivo="naira-news-manchete.png" texto={textoCompartilhar(principal)} />
            </div>
          </motion.article>
        </AnimatePresence>

        <div className="min-w-0">
          <div className="mb-5 border-2 border-[var(--destaque)] p-4">
            <p className="rotulo text-[var(--destaque)]">Agora · {fase.nome}</p>
            <p className="manchete-media mt-2 text-2xl">{daFase.titulo}</p>
          </div>
          <ol className="divide-y divide-[var(--linha)] border-y border-[var(--linha)]">
            {demais.slice(0, 5).map((item, i) => (
              <motion.li
                key={`${edicao}-${item.real ? item.n.id : item.m.titulo}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * i }}
                className="grid grid-cols-[2.2rem_1fr_auto] gap-3 py-4"
              >
                <span className="manchete numeros text-3xl text-[var(--texto-2)]">{i + 2}</span>
                <div className="min-w-0">
                  <p className="rotulo flex flex-wrap items-center gap-2 text-[0.62rem] text-[var(--texto-2)]">
                    {item.real ? item.n.chapeu : item.m.chapeu}
                    {item.real && <Etiqueta tipo="noticia" />}
                  </p>
                  <p className="mt-1 font-serif text-lg font-medium leading-snug">{item.real ? item.n.titulo : item.m.titulo}</p>
                  {item.real && <p className="mt-0.5 text-xs text-[var(--texto-2)]">{formatarData(item.n.data)}</p>}
                </div>
                <Compartilhar
                  compacto
                  rotulo="Compartilhar esta manchete"
                  gerar={() => gerarCartaoManchete(dadosCartao(item))}
                  nomeArquivo="naira-news-manchete.png"
                  texto={textoCompartilhar(item)}
                />
              </motion.li>
            ))}
          </ol>
          <a href="/redacao" className="rotulo mt-4 inline-flex items-center gap-1.5 text-[var(--texto-2)] hover:text-[var(--destaque)]">
            <PenLine className="h-3.5 w-3.5" aria-hidden="true" /> Redação: publicar notícia real
          </a>
        </div>
      </div>
    </section>
  )
}
