import { Check, Megaphone, Star } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CONFRA, KIT_DA_NAIRA, LOCUTOR } from '../../config/confra'
import { sortearDiferente } from '../../lib/aleatorio'
import { estadoConfra, faixaLacometro, partesConfra } from '../../lib/confra'
import { FOTO_PRINCIPAL } from '../../lib/fotos'
import { doisDigitos } from '../../lib/tempo'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'
import { Chapeu } from '../ui/Chapeu'
import { DigitosRolantes } from '../ui/DigitosRolantes'

const COURO = '#8A5A2B'

/** Hook do Modo Rodeio (ativo até a manhã seguinte à confra). */
export function useConfra() {
  const { agora } = useRelogio()
  return estadoConfra(agora)
}

/** Faixa no topo da página enquanto o Modo Rodeio estiver ativo. */
export function FaixaRodeio() {
  const confra = useConfra()
  if (!confra.ativo) return null
  const { d, h, m } = partesConfra(confra.restanteMs)
  const hora = confra.inicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  return (
    <a
      href="#bloco-rodeio"
      className="group block border-b-2 border-[var(--texto)] text-[#fff6e6]"
      style={{ background: `repeating-linear-gradient(90deg, ${COURO} 0 22px, #7A4A1F 22px 44px)` }}
    >
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-1.5 text-sm md:px-8">
        <Star className="h-3.5 w-3.5 shrink-0 fill-[var(--color-tarja)] text-[var(--color-tarja)]" aria-hidden="true" />
        <span className="rotulo shrink-0 text-[0.62rem] text-[var(--color-tarja)]">Especial</span>
        <span className="truncate font-medium">
          {confra.etapa === 'antes' && (
            <>
              {CONFRA.nome} em <span className="numeros">{d}d {h}h {m}min</span> — será que a Naira vai aprontar?
            </>
          )}
          {confra.etapa === 'hoje' && <>Hoje é dia de confra! A porteira abre às {hora}. Segura, peão!</>}
          {confra.etapa === 'aoVivo' && <>Transmissão oficial da {CONFRA.nome} · ao vivo da pista</>}
        </span>
        <span className="rotulo ml-auto hidden shrink-0 text-[0.6rem] underline-offset-2 group-hover:underline sm:inline">Ver cobertura</span>
      </div>
    </a>
  )
}

/** Bloco especial: contagem para a confra, Laçômetro, locutor e kit da Naira. */
export function EspecialConfra() {
  const confra = useConfra()
  const { desbloquear } = useEmissora()
  const [frase, setFrase] = useState(LOCUTOR[0])

  useEffect(() => {
    if (!confra.ativo) return
    desbloquear('peao')
    const t = window.setInterval(() => setFrase((f) => sortearDiferente(LOCUTOR, f)), 5500)
    return () => clearInterval(t)
  }, [confra.ativo, desbloquear])

  if (!confra.ativo) return null

  const { d, h, m, s } = partesConfra(confra.restanteMs)
  const faixa = faixaLacometro(confra.lacometro)
  const diasFaltando = confra.restanteMs / 86_400_000
  const data = confra.inicio.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  const hora = confra.inicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  return (
    <section id="bloco-rodeio" aria-labelledby="titulo-rodeio" className="relative overflow-hidden border-y-4 border-[var(--texto)] bg-[#f3e6cf] text-[#2a1a0c]">
      {/* textura de couro / madeira */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, #2a1a0c 0 1px, transparent 1px 7px)' }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[1400px] px-4 py-14 md:px-8 md:py-20">
        <header className="flex flex-wrap items-end gap-x-6 gap-y-3 border-b-2 border-[#2a1a0c] pb-5">
          <div className="relative">
            <Chapeu className="absolute -top-9 left-2 w-24 -rotate-6 md:-top-12 md:w-32" />
            <p className="manchete text-[4.5rem] text-[var(--color-sinal)] md:text-[7rem]">Rodeio</p>
          </div>
          <div className="min-w-0 pb-2">
            <p className="rotulo text-[#7A4A1F]">Especial · Transmissão oficial</p>
            <h2 id="titulo-rodeio" className="manchete text-[2.2rem] md:text-[3.6rem]">
              {CONFRA.nome}
            </h2>
            <p className="font-serif text-lg italic text-[#6b4a2b]">
              {data}, às {hora}. Tema country. Pergunta oficial da cobertura: será que a Naira vai aprontar?
            </p>
          </div>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {/* contagem + locutor */}
          <div className="min-w-0">
            {confra.etapa === 'aoVivo' ? (
              <p className="manchete text-[clamp(3.5rem,12vw,9rem)] text-[var(--color-sinal)]">Ao vivo da pista!</p>
            ) : (
              <>
                <p className="font-serif text-xl italic text-[#6b4a2b]">Faltam, para a Naira aprontar:</p>
                <div className="@container">
                  <div className="mt-2 grid grid-cols-4 gap-2 md:gap-4">
                    {[
                      [d, 'dias'],
                      [h, 'horas'],
                      [m, 'min'],
                      [s, 'seg'],
                    ].map(([v, rotulo]) => (
                      <div key={rotulo as string} className="border-2 border-[#2a1a0c] bg-[#fff8ec] px-2 py-3 text-center shadow-[4px_4px_0_#2a1a0c]">
                        <p className="manchete text-[clamp(2.6rem,9cqi,6rem)] leading-none">
                          <DigitosRolantes texto={doisDigitos(v as number)} />
                        </p>
                        <p className="rotulo mt-1 text-[0.62rem] text-[#7A4A1F]">{rotulo}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="mt-8 flex items-stretch overflow-hidden border-2 border-[#2a1a0c]">
              <div className="flex shrink-0 items-center gap-2 bg-[#2a1a0c] px-3 text-[var(--color-tarja)]">
                <Megaphone className="h-5 w-5" aria-hidden="true" />
                <span className="rotulo hidden text-[0.6rem] sm:inline">Locutor</span>
              </div>
              <div className="min-h-[4.5rem] flex-1 bg-[#fff8ec] px-4 py-3">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={frase}
                    initial={{ opacity: 0, x: 24, rotate: -1 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    className="manchete-media text-[1.4rem] md:text-[1.8rem]"
                  >
                    “{frase}”
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Laçômetro + kit */}
          <div className="grid content-start gap-8 sm:grid-cols-2 lg:grid-cols-1">
            <figure>
              <div className="flex items-baseline justify-between">
                <p className="rotulo text-[#7A4A1F]">Laçômetro</p>
                <p className="manchete numeros text-4xl">{confra.lacometro}%</p>
              </div>
              {/* corda */}
              <div className="relative mt-3 h-5 border-2 border-[#2a1a0c] bg-[#fff8ec]">
                <motion.div
                  className="h-full"
                  style={{ background: `repeating-linear-gradient(-55deg, ${COURO} 0 6px, #C49A6C 6px 12px)` }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${confra.lacometro}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.4, ease: 'easeOut' }}
                />
                <motion.div
                  className="absolute -top-4 h-12 w-12"
                  style={{ left: `calc(${confra.lacometro}% - 24px)` }}
                  animate={{ rotate: [-8, 8, -8] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden="true"
                >
                  <img src={FOTO_PRINCIPAL} alt="" className="h-full w-full rounded-full border-2 border-[#2a1a0c] object-cover" />
                  <Chapeu className="absolute -top-4 left-1/2 w-12 -translate-x-1/2" />
                </motion.div>
              </div>
              <figcaption className="mt-4">
                <p className="manchete-media text-2xl text-[var(--color-sinal)]">{faixa.nome}</p>
                <p className="mt-1 font-serif leading-snug text-[#6b4a2b]">{faixa.texto}</p>
                <p className="rotulo mt-2 text-[0.58rem] text-[#7A4A1F]">Probabilidade de a Naira aprontar · dado simulado</p>
              </figcaption>
            </figure>

            <div>
              <p className="rotulo text-[#7A4A1F]">Kit da Naira para a confra</p>
              <ul className="mt-3 space-y-2">
                {KIT_DA_NAIRA.map((k) => {
                  const pronto = diasFaltando <= k.diasAntes || confra.etapa !== 'antes'
                  return (
                    <li key={k.item} className="flex items-center gap-3">
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[#2a1a0c] ${pronto ? 'bg-[var(--color-sinal)] text-white' : 'bg-[#fff8ec]'}`}>
                        {pronto && <Check className="h-4 w-4" strokeWidth={3} aria-label="pronto" />}
                      </span>
                      <span className={pronto ? 'font-semibold' : 'text-[#6b4a2b]'}>{k.item}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
