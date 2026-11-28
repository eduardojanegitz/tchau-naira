import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { KARAOKE_XOTE, TITULO_XOTE, xoteDaSaida } from '../../lib/musicas'

/**
 * Karaokê do Xote da Saída: a letra acende sílaba por sílaba,
 * sincronizada com o relógio do áudio.
 */
export function Karaoke({ tocando }: { tocando: boolean }) {
  const [passo, setPasso] = useState(-1)

  useEffect(() => {
    xoteDaSaida.aoPasso = (p) => setPasso(p)
    return () => {
      xoteDaSaida.aoPasso = undefined
    }
  }, [])

  useEffect(() => {
    if (!tocando) setPasso(-1)
  }, [tocando])

  const primeira = KARAOKE_XOTE[0]
  const indice = KARAOKE_XOTE.findIndex((l) => passo >= l.inicio && passo < l.fim)
  const naIntro = tocando && passo >= 0 && passo < primeira.inicio
  const noFinal = tocando && passo >= KARAOKE_XOTE[KARAOKE_XOTE.length - 1].fim
  const atual = indice >= 0 ? KARAOKE_XOTE[indice] : null
  const proxima = indice >= 0 ? KARAOKE_XOTE[indice + 1] : naIntro ? primeira : null

  return (
    <div className="border border-white/15 bg-black/30 px-3 py-3" aria-live="off">
      <div className="flex items-center justify-between">
        <p className="rotulo text-[0.58rem] text-[var(--color-tarja)]">Karaokê · {TITULO_XOTE}</p>
        <p className="rotulo text-[0.58rem] text-white/45">{atual?.secao ?? (naIntro ? 'Introdução' : noFinal ? 'Final' : 'Letra')}</p>
      </div>

      <div className="mt-2 min-h-[4.5rem]">
        {!tocando && (
          <p className="font-serif text-[0.95rem] italic leading-snug text-white/60">
            “Tchau, Naira! Tchau, Naira! / deu cinco horas, pode ir...” Aperte play e cante junto.
          </p>
        )}
        {(naIntro || noFinal) && (
          <p className="manchete-media text-xl text-white/70">{naIntro ? 'Prepare a voz...' : 'Tchau, Naira!'}</p>
        )}
        <AnimatePresence mode="wait">
          {atual && (
            <motion.p
              key={atual.inicio}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="manchete-media text-[1.45rem] leading-tight"
            >
              {atual.silabas.map((s, i) => (
                <span key={i} className={`transition-colors duration-150 ${passo >= s.passo ? 'text-[var(--color-tarja)]' : 'text-white/45'}`}>
                  {s.texto}
                  {s.fimDePalavra ? ' ' : ''}
                </span>
              ))}
            </motion.p>
          )}
        </AnimatePresence>
        {proxima && (
          <p className="mt-1 truncate text-sm text-white/35">
            {proxima.silabas.map((s) => s.texto + (s.fimDePalavra ? ' ' : '')).join('')}
          </p>
        )}
      </div>
    </div>
  )
}
