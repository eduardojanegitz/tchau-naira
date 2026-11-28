import { Pause, Play } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ANDAMENTO_EMERGENCIA, ANDAMENTO_POR_FASE, ESTACOES } from '../../config/radio'
import { XOTE_DA_SAIDA } from '../../config/musicas'
import { baiao17, xoteDaSaida } from '../../lib/musicas'
import { Karaoke } from './Karaoke'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'

const BARRAS = 18

/**
 * Rádio Piripiri FM: o "Tocar forrozin da Naira" do original
 * + o Baião das 17h, que acelera junto com o Nairômetro.
 */
export function Radio() {
  const { radioTocando, alternarRadio, estacao, sintonizar, emergenciaAtiva } = useEmissora()
  const { fase } = useRelogio()
  const atual = ESTACOES.find((e) => e.id === estacao)!
  const bpm = emergenciaAtiva ? ANDAMENTO_EMERGENCIA : ANDAMENTO_POR_FASE[fase.id]
  const [batida, setBatida] = useState(0)
  const sintetizada = estacao !== 'forrozin'
  const bpmExibido = estacao === 'xote' ? XOTE_DA_SAIDA.bpm : bpm

  // O andamento do baião segue o Nairômetro (e dispara na emergência).
  // O xote tem letra, então fica no andamento dele — ninguém canta a 168 BPM.
  useEffect(() => {
    baiao17.definirBpm(bpm)
  }, [bpm])

  useEffect(() => {
    const bater = () => setBatida((b) => b + 1)
    baiao17.aoBater = bater
    xoteDaSaida.aoBater = bater
    return () => {
      baiao17.aoBater = undefined
      xoteDaSaida.aoBater = undefined
    }
  }, [])

  return (
    <article className="flex min-w-0 flex-col border-2 border-[var(--texto)] bg-[var(--color-tinta)] text-[#f2eee6]">
      <header className="flex items-center justify-between border-b border-white/15 px-4 py-2.5">
        <h3 className="manchete-media text-xl">Rádio Piripiri FM</h3>
        <span className="rotulo flex items-center gap-1.5 text-[0.62rem] text-white/60">
          <span className={`h-1.5 w-1.5 rounded-full ${radioTocando ? 'animate-pisca bg-[var(--color-tarja)]' : 'bg-white/30'}`} />
          {radioTocando ? 'No ar' : 'Fora do ar'}
        </span>
      </header>

      <div className="flex flex-1 flex-col justify-between gap-5 p-4">
        {/* dial */}
        <div aria-hidden="true">
          <div className="relative h-9 border-y border-white/20">
            {Array.from({ length: 41 }, (_, i) => (
              <span key={i} className="absolute bottom-0 w-px bg-white/40" style={{ left: `${(i / 40) * 100}%`, height: i % 5 === 0 ? '60%' : '30%' }} />
            ))}
            {ESTACOES.map((e) => (
              <span key={e.id} className="absolute top-0.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[var(--color-tarja)]/70" style={{ left: `${e.dial}%` }} />
            ))}
            <span
              className="absolute inset-y-[-4px] w-0.5 bg-[var(--color-sinal)] transition-[left] duration-1000 ease-out"
              style={{ left: radioTocando ? `${atual.dial}%` : '12%' }}
            />
          </div>
        </div>

        {/* seletor de estação */}
        <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Estação">
          {ESTACOES.map((e) => (
            <button
              key={e.id}
              type="button"
              role="radio"
              aria-checked={estacao === e.id}
              onClick={() => sintonizar(e.id)}
              className={`border px-2.5 py-2 text-left transition-colors ${
                estacao === e.id ? 'border-[var(--color-tarja)] bg-white/5' : 'border-white/15 hover:border-white/40'
              }`}
            >
              <span className="rotulo numeros block text-[0.6rem] text-white/50">{e.frequencia} FM</span>
              <span className="block text-sm font-semibold leading-tight">{e.nome}</span>
            </button>
          ))}
        </div>

        <div className="flex items-end gap-4">
          <div className="leading-none">
            <p className="manchete numeros text-6xl">{atual.frequencia}</p>
            <p className="rotulo mt-1 text-[0.62rem] text-white/60">
              {sintetizada ? (
                <>
                  <span className="numeros text-[var(--color-tarja)]">{bpmExibido} BPM</span> ·{' '}
                  {estacao === 'xote' ? 'xote pé-de-serra' : `ritmo ${fase.tarja.toLowerCase()}`}
                </>
              ) : (
                'MHz · a frequência da saída'
              )}
            </p>
          </div>
          <div className="ml-auto flex h-12 items-end gap-[3px]" aria-hidden="true">
            {Array.from({ length: BARRAS }, (_, i) =>
              sintetizada && radioTocando ? (
                <motion.span
                  key={`${i}-${batida}`}
                  className="h-full w-1 origin-bottom bg-[var(--color-tarja)]"
                  initial={{ scaleY: 0.25 + ((i * 53 + batida * 17) % 75) / 100 }}
                  animate={{ scaleY: 0.12 }}
                  transition={{ duration: 60 / bpmExibido, ease: 'easeOut' }}
                />
              ) : (
                <span
                  key={i}
                  className="h-full w-1 origin-bottom bg-[var(--color-tarja)]"
                  style={{
                    transform: radioTocando ? undefined : 'scaleY(0.08)',
                    animation: radioTocando ? `equalizador ${0.5 + ((i * 37) % 7) / 10}s ease-in-out ${(i % 5) / 10}s infinite` : 'none',
                  }}
                />
              ),
            )}
          </div>
        </div>

        {estacao === 'xote' && <Karaoke tocando={radioTocando} />}

        <div>
          <p className="rotulo text-[0.6rem] text-white/45">{atual.autoria}</p>
          <p className="mt-1 font-serif text-[0.95rem] italic leading-snug text-white/70">{atual.descricao}</p>
        </div>

        <button
          type="button"
          onClick={alternarRadio}
          aria-pressed={radioTocando}
          className="flex cursor-cell items-center justify-center gap-2 bg-[var(--color-tarja)] px-5 py-3 font-semibold uppercase tracking-wide text-[var(--color-tinta)] [font-stretch:80%] hover:brightness-95 active:scale-[0.98]"
        >
          {radioTocando ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {estacao === 'forrozin'
            ? radioTocando
              ? 'Parar forrozin da Naira'
              : 'Tocar forrozin da Naira'
            : `${radioTocando ? 'Parar' : 'Tocar'} o ${atual.nome}`}
        </button>
      </div>
    </article>
  )
}
