import { motion } from 'motion/react'
import { Fragment, useMemo } from 'react'
import { FASES_CONTAGEM } from '../../config/fases'
import { EVENTOS_FICTICIOS } from '../../config/linhaDoTempo'
import { formatarHora, horaDeSaida } from '../../lib/tempo'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'
import { CabecalhoBloco } from '../ui/CabecalhoBloco'
import { Etiqueta } from '../ui/Etiqueta'

interface Evento {
  quando: Date
  titulo: string
  detalhe?: string
  tipo: 'real' | 'ficcao'
  marco?: boolean
}

/** Bloco 06 — acontecimentos do dia, reais (do contador) e inventados. */
export function LinhaDoTempo() {
  const { agora, situacao } = useRelogio()
  const { placar } = useEmissora()
  const dia = agora.toDateString()

  const eventos = useMemo<Evento[]>(() => {
    const base = new Date(agora)
    const saida = new Date(base)
    saida.setHours(horaDeSaida(base), 0, 0, 0)
    const emHora = (hhmm: string) => {
      const [h, m] = hhmm.split(':').map(Number)
      const d = new Date(base)
      d.setHours(h, m, 0, 0)
      return d
    }

    const reais: Evento[] = FASES_CONTAGEM.filter((f) => f.aPartirDeMin && f.aPartirDeMin > 0).map((f) => {
      const proxima = FASES_CONTAGEM[FASES_CONTAGEM.indexOf(f) + 1]
      return {
        quando: new Date(saida.getTime() - (f.aPartirDeMin ?? 0) * 60_000),
        titulo: `Nairômetro muda para "${proxima.nome}"`,
        detalhe: `Faltando ${f.aPartirDeMin! >= 60 ? `${f.aPartirDeMin! / 60}h` : `${f.aPartirDeMin} minutos`} para a saída.`,
        tipo: 'real' as const,
      }
    })
    reais.push({
      quando: saida,
      titulo: 'Operação oficialmente concluída',
      detalhe: 'A cabeçuda já foi-se embora. Protocolo de encerramento executado.',
      tipo: 'real',
      marco: true,
    })
    const sessao = new Date(placar.inicioSessao)
    if (sessao.toDateString() === base.toDateString()) {
      reais.push({ quando: sessao, titulo: 'Você sintonizou a cobertura', detalhe: 'Registrado com precisão de segundos.', tipo: 'real' })
    }

    const ficticios: Evento[] = EVENTOS_FICTICIOS.map((e) => ({ quando: emHora(e.hora), titulo: e.titulo, detalhe: e.detalhe, tipo: 'ficcao' as const })).filter(
      (e) => e.quando < saida,
    )

    return [...reais, ...ficticios].sort((a, b) => a.quando.getTime() - b.quando.getTime())
    // recalcula só quando muda o dia
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dia, placar.inicioSessao])

  const indiceAgora = eventos.findIndex((e) => e.quando > agora)

  return (
    <section aria-labelledby="bloco-linha" className="bg-[var(--fundo-2)]">
      <div className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
        <CabecalhoBloco
          id="bloco-linha"
          numero="06"
          titulo="Linha do tempo"
          chamada="A cronologia oficial do dia. Eventos reais são calculados pelo contador; os outros foram inventados com muita convicção."
          aSeguir="Sala de crise"
        />

        {situacao.tipo === 'fimDeSemana' ? (
          <p className="font-serif text-2xl italic text-[var(--texto-2)]">
            Sem acontecimentos hoje. É fim de semana: a linha do tempo também folga.
          </p>
        ) : (
          <ol className="relative mx-auto max-w-4xl">
            <span className="absolute bottom-2 left-[calc(5.75rem-1px)] top-2 w-0.5 bg-[var(--linha)] md:left-[calc(8.5rem-1px)]" aria-hidden="true" />
            {eventos.map((e, i) => {
              const passou = e.quando <= agora
              return (
                <Fragment key={`${e.titulo}-${i}`}>
                  {i === indiceAgora && <MarcadorAgora hora={formatarHora(agora)} />}
                  <motion.li
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.35 }}
                    className={`relative grid grid-cols-[4.5rem_1.5rem_1fr] gap-x-2 py-3 md:grid-cols-[6.5rem_2rem_1fr] md:gap-x-4 ${
                      passou ? '' : 'opacity-55'
                    }`}
                  >
                    <time className="rotulo numeros pt-1 text-right text-[0.8rem]" dateTime={e.quando.toISOString()}>
                      {formatarHora(e.quando)}
                    </time>
                    <span className="relative flex justify-center pt-1.5" aria-hidden="true">
                      <span
                        className={`relative z-10 block h-3 w-3 ${e.tipo === 'real' ? 'rotate-45' : 'rounded-full'} ${
                          passou
                            ? e.marco
                              ? 'bg-[var(--destaque)]'
                              : 'bg-[var(--texto)]'
                            : 'border-2 border-[var(--texto-2)] bg-[var(--fundo-2)]'
                        }`}
                      />
                    </span>
                    <div className="min-w-0 pb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={`font-semibold leading-snug ${e.marco ? 'manchete-media text-2xl text-[var(--destaque)]' : 'text-lg'}`}>{e.titulo}</p>
                        <Etiqueta tipo={e.tipo === 'real' ? 'real' : 'ficcao'} />
                      </div>
                      {e.detalhe && <p className="mt-0.5 font-serif italic text-[var(--texto-2)]">{e.detalhe}</p>}
                    </div>
                  </motion.li>
                </Fragment>
              )
            })}
            {indiceAgora === -1 && <MarcadorAgora hora={formatarHora(agora)} />}
          </ol>
        )}

        <p className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--texto-2)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rotate-45 bg-[var(--texto)]" /> Evento real, calculado pelo contador
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--texto)]" /> Evento fictício
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-[var(--texto-2)]" /> Ainda não aconteceu
          </span>
        </p>
      </div>
    </section>
  )
}

function MarcadorAgora({ hora }: { hora: string }) {
  return (
    <li className="relative grid grid-cols-[4.5rem_1.5rem_1fr] items-center gap-x-2 py-2 md:grid-cols-[6.5rem_2rem_1fr] md:gap-x-4" aria-label={`Agora, ${hora}`}>
      <span className="rotulo numeros text-right font-medium text-[var(--destaque)]">{hora}</span>
      <span className="relative flex justify-center" aria-hidden="true">
        <span className="pulso-anel absolute h-4 w-4 rounded-full bg-[var(--destaque)]" />
        <span className="relative z-10 h-4 w-4 rounded-full bg-[var(--destaque)]" />
      </span>
      <span className="flex items-center gap-3">
        <span className="rotulo bg-[var(--destaque)] px-2 py-0.5 text-white">Agora</span>
        <span className="h-0.5 flex-1 bg-[var(--destaque)]" />
      </span>
    </li>
  )
}
