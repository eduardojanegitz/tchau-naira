/**
 * Efeitos sonoros. Desligados por padrão: só tocam se o usuário ligar o som.
 * Os bipes da emissora são sintetizados (nada de arquivos extras).
 */
let ligado = false
let ctx: AudioContext | null = null

export function definirSomLigado(v: boolean) {
  ligado = v
}

export function somEstaLigado() {
  return ligado
}

function audio(): AudioContext | null {
  if (!ligado) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function nota(freq: number, inicio: number, duracao: number, volume = 0.12, tipo: OscillatorType = 'sine') {
  const a = audio()
  if (!a) return
  const t = a.currentTime + inicio
  const osc = a.createOscillator()
  const ganho = a.createGain()
  osc.type = tipo
  osc.frequency.value = freq
  ganho.gain.setValueAtTime(0, t)
  ganho.gain.linearRampToValueAtTime(volume, t + 0.01)
  ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao)
  osc.connect(ganho).connect(a.destination)
  osc.start(t)
  osc.stop(t + duracao + 0.05)
}

export const sons = {
  /** "Tan-tan-tan" do plantão. */
  plantao() {
    nota(784, 0, 0.18, 0.1, 'square')
    nota(784, 0.2, 0.18, 0.1, 'square')
    nota(1046, 0.4, 0.5, 0.1, 'square')
  },
  /** Vinheta de abertura. */
  vinheta() {
    ;[523, 659, 784, 1046].forEach((f, i) => nota(f, i * 0.09, 0.6, 0.07, 'triangle'))
  },
  conquista() {
    nota(1318, 0, 0.12, 0.08, 'triangle')
    nota(1760, 0.1, 0.35, 0.08, 'triangle')
  },
  clique() {
    nota(1200, 0, 0.05, 0.04, 'square')
  },
  tique() {
    nota(1000, 0, 0.06, 0.05, 'sine')
  },
  sirene() {
    for (let i = 0; i < 6; i++) {
      nota(660, i * 0.5, 0.24, 0.06, 'sawtooth')
      nota(880, i * 0.5 + 0.25, 0.24, 0.06, 'sawtooth')
    }
  },
  /** O bipe da censura da TV. */
  bip() {
    nota(1000, 0, 0.55, 0.08, 'sine')
  },
  carimbo() {
    nota(90, 0, 0.18, 0.25, 'sine')
  },
  fanfarra() {
    ;[523, 659, 784, 1046, 784, 1046].forEach((f, i) => nota(f, i * 0.14, 0.45, 0.08, 'triangle'))
  },
}

/** Toca um arquivo de áudio do site original, se o som estiver ligado. */
export function tocarArquivo(src: string, volume = 0.8) {
  if (!ligado) return
  try {
    const a = new Audio(src)
    a.volume = volume
    void a.play().catch(() => undefined)
  } catch {
    /* navegador sem áudio */
  }
}
