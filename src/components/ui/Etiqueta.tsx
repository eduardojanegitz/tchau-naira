/** Selo que deixa claro o que é dado real e o que é invenção. */
export function Etiqueta({ tipo }: { tipo: 'real' | 'simulado' | 'ficcao' | 'noticia' }) {
  const mapa = {
    real: { texto: 'Dado real', cls: 'bg-[var(--texto)] text-[var(--fundo)]' },
    noticia: { texto: 'Notícia real', cls: 'bg-[var(--destaque)] text-white' },
    simulado: { texto: 'Dado simulado', cls: 'border border-[var(--texto)] text-[var(--texto)]' },
    ficcao: { texto: 'Ficção', cls: 'border border-dashed border-[var(--texto-2)] text-[var(--texto-2)]' },
  }[tipo]
  return <span className={`rotulo inline-block px-1.5 py-0.5 text-[0.62rem] leading-none ${mapa.cls}`}>{mapa.texto}</span>
}
