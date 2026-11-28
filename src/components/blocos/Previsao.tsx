import { Cloud, CloudLightning, CloudRain, Radar, Snowflake, Sun, Wind, type LucideIcon } from 'lucide-react'
import { motion, useInView } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { FASES_CONTAGEM } from '../../config/fases'
import { CONDICOES, PREVISAO_FIM_DE_SEMANA, RADAR_DA_NAIRA, ZONAS, type Condicao } from '../../config/previsao'
import { ruido, sortearDiferente } from '../../lib/aleatorio'
import { horaDeSaida } from '../../lib/tempo'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'
import { CabecalhoBloco } from '../ui/CabecalhoBloco'
import { Etiqueta } from '../ui/Etiqueta'

const ICONES: Record<Condicao, LucideIcon> = { sol: Sun, nublado: Cloud, chuva: CloudRain, tempestade: CloudLightning, frio: Snowflake, vento: Wind }

/** Nível do Nairômetro em uma hora qualquer do dia (para a previsão por hora). */
function nivelNaHora(minutosAteSaida: number) {
  if (minutosAteSaida <= 0) return 5
  return (FASES_CONTAGEM.find((f) => minutosAteSaida >= (f.aPartirDeMin ?? 0)) ?? FASES_CONTAGEM[4]).nivel
}

function Icone({ c, className }: { c: Condicao; className?: string }) {
  const I = ICONES[c]
  const animacao =
    c === 'sol'
      ? { rotate: 360 }
      : c === 'vento'
        ? { x: [-3, 3, -3] }
        : c === 'tempestade'
          ? { opacity: [1, 0.4, 1, 1] }
          : c === 'frio'
            ? { rotate: [0, 20, 0] }
            : { y: [0, -3, 0] }
  return (
    <motion.span
      className="inline-flex"
      animate={animacao}
      transition={{ duration: c === 'sol' ? 18 : 2.4, repeat: Infinity, ease: c === 'sol' ? 'linear' : 'easeInOut' }}
      aria-hidden="true"
    >
      <I className={className} strokeWidth={1.75} />
    </motion.span>
  )
}

/** Bloco 5,5 — Previsão do tempo de Piripiri (e do setor). */
export function Previsao() {
  const { agora, situacao, fase } = useRelogio()
  const { desbloquear } = useEmissora()
  const ref = useRef<HTMLElement>(null)
  const visto = useInView(ref, { once: true, margin: '-120px' })
  const [radar, setRadar] = useState(RADAR_DA_NAIRA[0])
  const fimDeSemana = situacao.tipo === 'fimDeSemana'
  const nivel = fimDeSemana ? 5 : fase.nivel

  useEffect(() => {
    if (visto) desbloquear('meteorologista')
  }, [visto, desbloquear])

  useEffect(() => {
    const t = window.setInterval(() => setRadar((r) => sortearDiferente(RADAR_DA_NAIRA, r)), 7000)
    return () => clearInterval(t)
  }, [])

  const hora = agora.getHours()
  const saida = horaDeSaida(agora)
  const porHora = useMemo(() => {
    const inicio = Math.min(Math.max(hora, 8), saida - 3)
    return Array.from({ length: saida - inicio + 1 }, (_, i) => {
      const h = inicio + i
      const n = nivelNaHora((saida - h) * 60)
      const c: Condicao = n >= 5 ? 'sol' : n >= 4 ? 'tempestade' : n >= 2 ? 'chuva' : n >= 1 ? 'nublado' : 'sol'
      return { h, c, temp: 26 + n * 2 + Math.round(ruido(h) * 2) }
    })
  }, [hora, saida])

  const chanceCuscuz = Math.min(97, Math.round(12 + nivel * 15 + ruido(hora) * 8))
  const sensacao = 30 + nivel * 2

  return (
    <section ref={ref} aria-labelledby="bloco-previsao" className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
      <CabecalhoBloco
        id="bloco-previsao"
        numero="5,5"
        titulo="Previsão do tempo"
        chamada="Meteorologia do setor com apoio do radar oficial da emissora: a Naira, que sabe quando vai chover em Piripiri. Este bloco é tão importante que não coube na numeração."
        aSeguir="A linha do tempo do dia"
      />

      {fimDeSemana ? (
        <div className="flex items-center gap-6 border-2 border-[var(--texto)] p-8">
          <Icone c="sol" className="h-16 w-16 text-[var(--color-tarja)]" />
          <div>
            <p className="manchete-media text-3xl">{PREVISAO_FIM_DE_SEMANA.titulo}</p>
            <p className="mt-1 font-serif text-xl italic text-[var(--texto-2)]">{PREVISAO_FIM_DE_SEMANA.texto}</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {/* mapa do setor */}
          <figure>
            <div className="flex items-center justify-between">
              <p className="rotulo text-[var(--texto-2)]">Mapa do setor · agora</p>
              <Etiqueta tipo="simulado" />
            </div>
            <div
              className="mt-3 grid h-[420px] gap-1.5 border-2 border-[var(--texto)] bg-[var(--texto)] p-1.5 md:h-[380px]"
              style={{
                gridTemplateAreas: `"reuniao reuniao copa" "baias naira copa" "baias naira ar"`,
                gridTemplateColumns: '1.2fr 1.2fr 1fr',
                gridTemplateRows: '1fr 1.2fr 1fr',
              }}
            >
              {ZONAS.map((z) => {
                const c = z.condicoes[nivel]
                const destaque = z.id === 'naira'
                return (
                  <div
                    key={z.id}
                    className={`relative flex flex-col justify-between overflow-hidden p-3 ${destaque ? 'bg-[var(--color-tarja)] text-[var(--color-tinta)]' : 'bg-[var(--fundo)]'}`}
                    style={{ gridArea: z.area }}
                  >
                    <p className="rotulo text-[0.6rem] opacity-70">{z.nome}</p>
                    <div className="flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="manchete-media text-lg leading-tight md:text-xl">{CONDICOES[c].nome}</p>
                        <p className="mt-0.5 hidden text-xs opacity-70 sm:block">{z.nota}</p>
                      </div>
                      <Icone c={c} className={`h-9 w-9 shrink-0 md:h-11 md:w-11 ${c === 'tempestade' ? 'text-[var(--color-sinal)]' : c === 'frio' ? 'text-[var(--color-caneta)]' : ''}`} />
                    </div>
                  </div>
                )
              })}
            </div>
          </figure>

          {/* boletim */}
          <div className="grid content-start gap-6">
            <div className="grid grid-cols-2 gap-px border-2 border-[var(--texto)] bg-[var(--texto)]">
              <div className="bg-[var(--fundo)] p-4">
                <p className="rotulo text-[0.6rem] text-[var(--texto-2)]">Chance de chuva de cuscuz</p>
                <p className="manchete numeros mt-1 text-5xl">{chanceCuscuz}%</p>
              </div>
              <div className="bg-[var(--fundo)] p-4">
                <p className="rotulo text-[0.6rem] text-[var(--texto-2)]">Sensação térmica</p>
                <p className="manchete numeros mt-1 text-5xl">{sensacao}°</p>
                <p className="text-xs text-[var(--texto-2)]">Equivalente a Piripiri em dezembro</p>
              </div>
            </div>

            <div>
              <p className="rotulo text-[var(--texto-2)]">Previsão por hora até a saída</p>
              <ol className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                {porHora.map((p) => (
                  <li
                    key={p.h}
                    className={`flex min-w-[4.2rem] flex-1 flex-col items-center gap-1.5 border-2 px-2 py-3 ${
                      p.h === hora ? 'border-[var(--destaque)]' : 'border-[var(--linha)]'
                    } ${p.h === saida ? 'bg-[var(--color-tarja)] text-[var(--color-tinta)]' : ''}`}
                  >
                    <span className="rotulo numeros text-[0.65rem]">{p.h === hora ? 'Agora' : `${p.h}h`}</span>
                    <Icone c={p.c} className="h-7 w-7" />
                    <span className="manchete numeros text-xl">{p.temp}°</span>
                    {p.h === saida && <span className="rotulo text-[0.5rem]">Saída</span>}
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex items-stretch border-2 border-[var(--texto)]">
              <div className="flex shrink-0 items-center bg-[var(--texto)] px-3 text-[var(--fundo)]">
                <Radar className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="px-4 py-3">
                <p className="rotulo text-[0.6rem] text-[var(--texto-2)]">Radar oficial da emissora · Naira</p>
                <motion.p key={radar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1 font-serif text-lg italic leading-snug">
                  “{radar}”
                </motion.p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
