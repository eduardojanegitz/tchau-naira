import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { sortear } from '../../lib/aleatorio'
import { lerEstatisticas, somar } from '../../lib/estatisticasPessoais'
import { fotoAleatoria } from '../../lib/fotos'
import { sons } from '../../lib/som'
import { useEmissora } from '../../state/Emissora'

const META = 5
const ESPERA_MIN = 20_000
const ESPERA_MAX = 45_000
const VISIVEL_MS = 14_000

const FRASES = [
  'Naira avistada! Ela estava fingindo ser um elemento decorativo.',
  'Flagrante! A correspondente foi vista espiando a cobertura.',
  'Achou! Ela jura que só estava passando.',
  'Naira localizada. O radar de Piripiri falhou desta vez.',
  'Avistamento confirmado por uma fonte (você).',
]

interface Esconderijo {
  alvo: HTMLElement
  topo: number
  esquerda: number
  lado: 'esquerda' | 'direita' | 'baixo'
  foto: string
}

/**
 * Caça à Naira: uma carinha da correspondente aparece escondida em algum bloco
 * da página de tempos em tempos. Encontrar 5 desbloqueia uma conquista.
 */
export function CacaNaira({ pausado }: { pausado: boolean }) {
  const { desbloquear, avisar } = useEmissora()
  const [esconderijo, setEsconderijo] = useState<Esconderijo | null>(null)

  const esconder = useCallback(() => {
    const secoes = [...document.querySelectorAll<HTMLElement>('main section')]
    if (!secoes.length) return
    const alvo = sortear(secoes)
    if (getComputedStyle(alvo).position === 'static') alvo.style.position = 'relative'
    setEsconderijo({
      alvo,
      topo: 8 + Math.random() * 78,
      esquerda: Math.random() < 0.5 ? 1 + Math.random() * 6 : 93 - Math.random() * 6,
      lado: sortear(['esquerda', 'direita', 'baixo'] as const),
      foto: fotoAleatoria(),
    })
  }, [])

  // ciclo: espera → aparece → some sozinha se ninguém achar
  useEffect(() => {
    if (pausado) return
    let t: number
    if (!esconderijo) t = window.setTimeout(esconder, ESPERA_MIN + Math.random() * (ESPERA_MAX - ESPERA_MIN))
    else t = window.setTimeout(() => setEsconderijo(null), VISIVEL_MS)
    return () => clearTimeout(t)
  }, [esconderijo, pausado, esconder])

  const encontrar = () => {
    setEsconderijo(null)
    sons.conquista()
    const { avistamentos } = somar('avistamentos')
    const restante = Math.max(0, META - avistamentos)
    avisar(
      {
        tipo: 'nota',
        chapeu: `Caça à Naira · ${avistamentos} avistamento${avistamentos === 1 ? '' : 's'}`,
        titulo: sortear(FRASES),
        texto: restante ? `Faltam ${restante} para a credencial de caçador(a).` : 'Você já é oficialmente um(a) caçador(a) de Naira.',
      },
      4500,
    )
    if (avistamentos >= META) desbloquear('cacador')
  }

  useEffect(() => {
    if (lerEstatisticas().avistamentos >= META) desbloquear('cacador')
  }, [desbloquear])

  if (!esconderijo) return null

  const deslocamento = { esquerda: { x: -26, rotate: 25 }, direita: { x: 26, rotate: -25 }, baixo: { y: 26, rotate: 0 } }[esconderijo.lado]

  return createPortal(
    <AnimatePresence>
      <motion.button
        key={`${esconderijo.topo}-${esconderijo.esquerda}`}
        type="button"
        onClick={encontrar}
        aria-label="Uma Naira escondida! Clique para registrar o avistamento"
        className="absolute z-30 h-11 w-11 overflow-hidden rounded-full shadow-[0_0_0_3px_var(--color-tarja),0_4px_12px_rgb(0_0_0/0.35)]"
        style={{ top: `${esconderijo.topo}%`, left: `${esconderijo.esquerda}%` }}
        initial={{ scale: 0, ...deslocamento }}
        animate={{ scale: 1, x: 0, y: 0, rotate: [deslocamento.rotate, -8, 8, 0] }}
        exit={{ scale: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        whileHover={{ scale: 1.15 }}
      >
        <img src={esconderijo.foto} alt="" className="h-full w-full object-cover" draggable={false} />
      </motion.button>
    </AnimatePresence>,
    esconderijo.alvo,
  )
}
