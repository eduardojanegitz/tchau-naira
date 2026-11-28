import { useEffect, useRef } from 'react'
import { partesDoTempo } from '../lib/tempo'
import { useEmissora } from '../state/Emissora'
import { useRelogio } from '../state/Relogio'

const TAM = 64

/**
 * Favicon ao vivo: a aba do navegador vira um mini placar da emissora.
 *  - mais de 1h: "2h", com ponto "ao vivo" piscando
 *  - menos de 1h: os minutos ("45")
 *  - último minuto: os segundos, em amarelo
 *  - encerrado: um "ok" de missão cumprida
 *  - fim de semana: "zz"
 *  - emergência e modo ultra: versões próprias
 */
export function useFaviconAoVivo() {
  const { agora, situacao } = useRelogio()
  const { emergenciaAtiva, modoUltra } = useEmissora()
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const link = useRef<HTMLLinkElement | null>(null)
  const ultimo = useRef('')

  useEffect(() => {
    canvas.current = document.createElement('canvas')
    canvas.current.width = canvas.current.height = TAM
    document.querySelectorAll('link[rel~="icon"]').forEach((l) => l.remove())
    link.current = document.createElement('link')
    link.current.rel = 'icon'
    link.current.type = 'image/png'
    document.head.appendChild(link.current)
  }, [])

  useEffect(() => {
    const c = canvas.current?.getContext('2d')
    if (!c || !link.current) return
    const pisca = agora.getSeconds() % 2 === 0

    let fundo = '#E3241B'
    let tinta = '#F4F1EA'
    let texto = ''
    let ponto = false
    let check = false

    if (modoUltra) {
      fundo = '#0B0B0A'
      tinta = '#FF3B30'
      texto = '??'
    } else if (emergenciaAtiva) {
      fundo = pisca ? '#E3241B' : '#FFD21F'
      tinta = pisca ? '#FFD21F' : '#121110'
      texto = '!'
    } else if (situacao.tipo === 'fimDeSemana') {
      fundo = '#6B665D'
      texto = 'zz'
    } else if (situacao.tipo === 'encerrado') {
      fundo = '#1F3A8A'
      check = true
    } else {
      const { h, m, s } = partesDoTempo(situacao.restanteMs)
      ponto = pisca
      if (h >= 1) texto = `${h}h`
      else if (m >= 1) texto = String(m)
      else {
        fundo = '#FFD21F'
        tinta = '#121110'
        texto = String(s)
      }
    }

    const chave = [fundo, tinta, texto, ponto, check].join('|')
    if (chave === ultimo.current) return
    ultimo.current = chave

    c.clearRect(0, 0, TAM, TAM)
    c.fillStyle = fundo
    c.fillRect(0, 0, TAM, TAM)

    if (check) {
      c.strokeStyle = tinta
      c.lineWidth = 9
      c.lineCap = 'square'
      c.beginPath()
      c.moveTo(14, 33)
      c.lineTo(27, 46)
      c.lineTo(50, 18)
      c.stroke()
    } else {
      c.fillStyle = tinta
      c.textAlign = 'center'
      c.textBaseline = 'alphabetic'
      const tamanho = texto.length >= 3 ? 34 : texto.length === 2 ? 46 : 56
      c.font = `900 ${tamanho}px "Archivo Variable", "Arial Narrow", sans-serif`
      if ('fontStretch' in c) (c as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'condensed'
      c.fillText(texto, TAM / 2, TAM / 2 + tamanho * 0.36, TAM - 6)
    }

    if (ponto) {
      c.fillStyle = '#FFD21F'
      c.beginPath()
      c.arc(54, 10, 6.5, 0, Math.PI * 2)
      c.fill()
    }

    link.current.href = canvas.current!.toDataURL('image/png')
  }, [agora, situacao, emergenciaAtiva, modoUltra])
}
