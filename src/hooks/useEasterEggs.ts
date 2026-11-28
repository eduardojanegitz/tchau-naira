import { useEffect, useRef } from 'react'
import { chuvaDeCuscuz } from '../lib/confete'
import { useEmissora } from '../state/Emissora'

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']
const PALAVRAS: Record<string, 'oxente' | 'cuscuz'> = { oxente: 'oxente', cuscuz: 'cuscuz' }

/**
 * Atalhos secretos de teclado. Ignorados quando o foco está num campo de texto.
 *  - ` (crase) ou Ctrl+Alt+T: central técnica
 *  - Konami: modo ultra secreto
 *  - digitar "oxente" ou "cuscuz" em qualquer lugar
 */
export function useEasterEggs() {
  const { abrirTerminal, ativarUltra, desbloquear, avisar, modoUltra } = useEmissora()
  const sequencia = useRef<string[]>([])
  const letras = useRef('')
  const ultra = useRef(modoUltra)
  ultra.current = modoUltra

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement
      if (alvo.closest('input, textarea, [contenteditable="true"]')) return
      const k = e.key.toLowerCase()

      if (e.key === '`' || (e.ctrlKey && e.altKey && k === 't')) {
        e.preventDefault()
        abrirTerminal()
        return
      }

      sequencia.current = [...sequencia.current, k].slice(-KONAMI.length)
      if (sequencia.current.join() === KONAMI.join()) {
        sequencia.current = []
        if (!ultra.current) ativarUltra()
      }

      if (k.length === 1) {
        letras.current = (letras.current + k).slice(-12)
        for (const palavra of Object.keys(PALAVRAS)) {
          if (letras.current.endsWith(palavra)) {
            letras.current = ''
            if (palavra === 'oxente') {
              desbloquear('oxente')
              avisar({ tipo: 'nota', chapeu: 'Tradução simultânea', titulo: 'Oxente!', texto: 'Expressão de espanto, admiração ou simplesmente terça-feira.' }, 4000)
              document.documentElement.animate(
                [{ transform: 'rotate(0)' }, { transform: 'rotate(-0.6deg)' }, { transform: 'rotate(0.6deg)' }, { transform: 'rotate(0)' }],
                { duration: 400 },
              )
            } else {
              chuvaDeCuscuz()
              avisar({ tipo: 'nota', chapeu: 'Gastronomia', titulo: 'Distribuindo flocos de cuscuz.', texto: 'Cortesia da Secretaria de Assuntos Alimentares.' }, 3500)
            }
          }
        }
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [abrirTerminal, ativarUltra, desbloquear, avisar])
}
