import confetti from 'canvas-confetti'

const CORES = ['#E3241B', '#FFD21F', '#F2EEE6', '#121110', '#1F3A8A']

/** Confete com as cores da emissora. Respeita prefers-reduced-motion. */
export function soltarConfete(opcoes: confetti.Options = {}) {
  void confetti({
    particleCount: 150,
    spread: 100,
    origin: { y: 0.6 },
    colors: CORES,
    disableForReducedMotion: true,
    zIndex: 120,
    ...opcoes,
  })
}

export function confeteDoElemento(el: Element | null, opcoes: confetti.Options = {}) {
  if (!el) return soltarConfete(opcoes)
  const r = el.getBoundingClientRect()
  soltarConfete({
    origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight },
    ...opcoes,
  })
}

/** Chuva de "flocos de cuscuz" (easter egg). */
export function chuvaDeCuscuz() {
  const fim = Date.now() + 1800
  const quadro = () => {
    void confetti({
      particleCount: 6,
      angle: 270,
      spread: 160,
      startVelocity: 12,
      gravity: 0.7,
      origin: { x: Math.random(), y: -0.05 },
      colors: ['#F5D76E', '#FFD21F', '#E9C46A', '#FFF1B8'],
      shapes: ['circle'],
      scalar: 0.8,
      disableForReducedMotion: true,
      zIndex: 120,
    })
    if (Date.now() < fim) requestAnimationFrame(quadro)
  }
  quadro()
}

/** Celebração grande do encerramento. */
export function celebracao() {
  const fim = Date.now() + 2600
  const quadro = () => {
    void confetti({ particleCount: 5, angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, colors: CORES, disableForReducedMotion: true, zIndex: 130 })
    void confetti({ particleCount: 5, angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, colors: CORES, disableForReducedMotion: true, zIndex: 130 })
    if (Date.now() < fim) requestAnimationFrame(quadro)
  }
  quadro()
  soltarConfete({ particleCount: 220, spread: 140, startVelocity: 55, zIndex: 130 })
}
