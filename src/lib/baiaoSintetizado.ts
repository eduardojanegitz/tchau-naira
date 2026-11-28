/**
 * "Baião das 17h" — composição original da Central Técnica, tocada ao vivo
 * pelo navegador (Web Audio), inspirada no forrozin da Naira.
 *
 * Trio pé-de-serra sintetizado: zabumba, triângulo e sanfona (baixo, acordes
 * e melodia em sol mixolídio, o modo mais nordestino que existe).
 * O andamento pode mudar em tempo real — o site acelera conforme o Nairômetro.
 */

const PASSOS_POR_COMPASSO = 8 // 2/4 em semicolcheias
const COMPASSOS = 8
const TOTAL = PASSOS_POR_COMPASSO * COMPASSOS

// Acordes por compasso (tônica MIDI + tipo)
const ACORDES: { raiz: number; notas: number[] }[] = [
  { raiz: 43, notas: [67, 71, 74] }, // G
  { raiz: 43, notas: [67, 71, 74] }, // G
  { raiz: 41, notas: [65, 69, 72] }, // F
  { raiz: 43, notas: [67, 71, 74] }, // G
  { raiz: 36, notas: [64, 67, 72] }, // C
  { raiz: 43, notas: [67, 71, 74] }, // G
  { raiz: 41, notas: [65, 69, 72] }, // F
  { raiz: 43, notas: [67, 71, 74] }, // G
]

// Melodia: [compasso, passo, nota MIDI, duração em passos]
const MELODIA: [number, number, number, number][] = [
  [0, 0, 74, 2], [0, 2, 71, 1], [0, 3, 74, 2], [0, 5, 71, 1], [0, 6, 67, 2],
  [1, 0, 69, 1], [1, 1, 71, 1], [1, 2, 72, 1], [1, 3, 74, 3], [1, 6, 77, 1], [1, 7, 76, 1],
  [2, 0, 77, 2], [2, 2, 76, 1], [2, 3, 74, 2], [2, 5, 72, 1], [2, 6, 69, 2],
  [3, 0, 71, 2], [3, 2, 69, 1], [3, 3, 67, 5],
  [4, 0, 76, 2], [4, 2, 74, 1], [4, 3, 76, 2], [4, 5, 79, 1], [4, 6, 76, 2],
  [5, 0, 74, 2], [5, 2, 71, 1], [5, 3, 74, 2], [5, 5, 71, 1], [5, 6, 67, 2],
  [6, 0, 77, 1], [6, 1, 77, 1], [6, 2, 76, 1], [6, 3, 74, 2], [6, 5, 72, 1], [6, 6, 69, 2],
  [7, 0, 67, 1], [7, 1, 69, 1], [7, 2, 71, 1], [7, 3, 74, 2], [7, 5, 67, 3],
]

const ZABUMBA_GRAVE = [0, 3]
const ZABUMBA_BACALHAU = [2, 4, 6]
const TRIANGULO_ABERTO = [2, 6]

const midiParaHz = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

export class BaiaoSintetizado {
  private ctx: AudioContext | null = null
  private saida: GainNode | null = null
  private ruido: AudioBuffer | null = null
  private timer: number | undefined
  private passo = 0
  private proximoTempo = 0
  private bpm = 116
  tocando = false
  /** Chamado a cada semínima (para animações). */
  aoBater?: () => void

  definirBpm(bpm: number) {
    this.bpm = Math.max(80, Math.min(170, bpm))
  }

  async tocar() {
    if (this.tocando) return
    this.ctx ??= new AudioContext()
    await this.ctx.resume()
    const c = this.ctx
    if (!this.saida) {
      const comp = c.createDynamicsCompressor()
      comp.threshold.value = -18
      comp.ratio.value = 4
      this.saida = c.createGain()
      this.saida.gain.value = 0.5
      this.saida.connect(comp).connect(c.destination)
      this.ruido = c.createBuffer(1, c.sampleRate, c.sampleRate)
      const d = this.ruido.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    this.saida.gain.cancelScheduledValues(c.currentTime)
    this.saida.gain.setValueAtTime(0.5, c.currentTime)
    this.tocando = true
    this.passo = 0
    this.proximoTempo = c.currentTime + 0.08
    this.timer = window.setInterval(() => this.agendar(), 25)
  }

  parar() {
    if (!this.tocando || !this.ctx || !this.saida) return
    this.tocando = false
    clearInterval(this.timer)
    const t = this.ctx.currentTime
    this.saida.gain.setTargetAtTime(0, t, 0.08)
  }

  private agendar() {
    const c = this.ctx!
    while (this.proximoTempo < c.currentTime + 0.12) {
      this.tocarPasso(this.passo, this.proximoTempo)
      this.proximoTempo += 60 / this.bpm / 4
      this.passo = (this.passo + 1) % TOTAL
    }
  }

  private tocarPasso(p: number, t: number) {
    const compasso = Math.floor(p / PASSOS_POR_COMPASSO)
    const noCompasso = p % PASSOS_POR_COMPASSO
    const semi = 60 / this.bpm / 4
    const acorde = ACORDES[compasso]

    if (noCompasso % 4 === 0 && this.aoBater) {
      const atraso = Math.max(0, (t - this.ctx!.currentTime) * 1000)
      window.setTimeout(() => this.aoBater?.(), atraso)
    }

    // Zabumba
    if (ZABUMBA_GRAVE.includes(noCompasso)) this.zabumba(t, noCompasso === 0 ? 1 : 0.75)
    if (ZABUMBA_BACALHAU.includes(noCompasso)) this.bacalhau(t)

    // Triângulo: toda semicolcheia, aberto nos contratempos
    this.triangulo(t, TRIANGULO_ABERTO.includes(noCompasso), noCompasso % 2 === 0 ? 0.11 : 0.06)

    // Baixo da sanfona: tônica e quinta
    if (noCompasso === 0) this.baixo(midiParaHz(acorde.raiz), t, semi * 3)
    if (noCompasso === 4) this.baixo(midiParaHz(acorde.raiz + 7), t, semi * 3)

    // Acordes curtinhos no contratempo
    if (noCompasso === 2 || noCompasso === 6) acorde.notas.forEach((n) => this.sanfona(midiParaHz(n), t, semi * 1.2, 0.035))

    // Melodia
    for (const [m, s, nota, dur] of MELODIA) {
      if (m === compasso && s === noCompasso) this.sanfona(midiParaHz(nota), t, semi * dur * 0.95, 0.09, true)
    }
  }

  private zabumba(t: number, vol: number) {
    const c = this.ctx!
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(120, t)
    o.frequency.exponentialRampToValueAtTime(48, t + 0.12)
    g.gain.setValueAtTime(vol * 0.9, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
    o.connect(g).connect(this.saida!)
    o.start(t)
    o.stop(t + 0.4)
  }

  private bacalhau(t: number) {
    const c = this.ctx!
    const s = c.createBufferSource()
    s.buffer = this.ruido
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 2600
    f.Q.value = 1.2
    const g = c.createGain()
    g.gain.setValueAtTime(0.22, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
    s.connect(f).connect(g).connect(this.saida!)
    s.start(t)
    s.stop(t + 0.06)
  }

  private triangulo(t: number, aberto: boolean, vol: number) {
    const c = this.ctx!
    const dur = aberto ? 0.32 : 0.045
    ;[4200, 6100, 8300].forEach((freq, i) => {
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = 'sine'
      o.frequency.value = freq
      g.gain.setValueAtTime(vol / (i + 1.5), t)
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur)
      o.connect(g).connect(this.saida!)
      o.start(t)
      o.stop(t + dur + 0.02)
    })
  }

  private baixo(freq: number, t: number, dur: number) {
    const c = this.ctx!
    const o = c.createOscillator()
    const f = c.createBiquadFilter()
    const g = c.createGain()
    o.type = 'sawtooth'
    o.frequency.value = freq
    f.type = 'lowpass'
    f.frequency.value = 500
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.16, t + 0.015)
    g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    o.connect(f).connect(g).connect(this.saida!)
    o.start(t)
    o.stop(t + dur + 0.02)
  }

  /** Sanfona: duas palhetas levemente desafinadas + vibrato do fole. */
  private sanfona(freq: number, t: number, dur: number, vol: number, solo = false) {
    const c = this.ctx!
    const g = c.createGain()
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = solo ? 3200 : 2200
    f.Q.value = 2
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.02)
    g.gain.setValueAtTime(vol * 0.85, t + dur * 0.7)
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur + 0.05)
    f.connect(g).connect(this.saida!)

    const vibrato = c.createOscillator()
    const prof = c.createGain()
    vibrato.frequency.value = 5.5
    prof.gain.value = solo ? freq * 0.004 : 0
    vibrato.connect(prof)

    ;[-6, 6].forEach((cents) => {
      const o = c.createOscillator()
      o.type = solo ? 'sawtooth' : 'square'
      o.frequency.value = freq
      o.detune.value = cents
      prof.connect(o.frequency)
      o.connect(f)
      o.start(t)
      o.stop(t + dur + 0.08)
    })
    vibrato.start(t)
    vibrato.stop(t + dur + 0.08)
  }
}

export const baiao17 = new BaiaoSintetizado()
