/**
 * Sintetizador da Central Técnica: um trio pé-de-serra tocado ao vivo pelo
 * navegador (Web Audio) — zabumba, triângulo, sanfona e, quando a música
 * tem letra, uma "voz" sintetizada que canta a melodia sílaba por sílaba.
 *
 * As músicas em si (acordes, melodia, letra) ficam em src/config/musicas.ts.
 */

export type Ritmo = 'baiao' | 'xote'

export interface Acorde {
  raiz: number // nota MIDI do baixo
  notas: number[] // tríade da sanfona
}

export interface NotaMusica {
  passo: number // semicolcheia absoluta dentro da música
  midi: number
  dur: number // em semicolcheias
  voz?: boolean // cantada (true) ou tocada pela sanfona
}

export interface Musica {
  id: string
  ritmo: Ritmo
  bpm: number
  /** Um acorde por compasso de 2/4 (8 semicolcheias). */
  acordes: Acorde[]
  melodia: NotaMusica[]
}

export const PASSOS_POR_COMPASSO = 8

const PADROES: Record<Ritmo, { grave: number[]; bacalhau: number[]; trianguloAberto: number[]; balanco: number }> = {
  baiao: { grave: [0, 3], bacalhau: [2, 4, 6], trianguloAberto: [2, 6], balanco: 0 },
  xote: { grave: [0, 3, 4], bacalhau: [2, 6], trianguloAberto: [4], balanco: 0.22 },
}

const midiParaHz = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

export class Sintetizador {
  private ctx: AudioContext | null = null
  private saida: GainNode | null = null
  private ruido: AudioBuffer | null = null
  private timer: number | undefined
  private passo = 0
  private proximoTempo = 0
  private bpm: number
  tocando = false
  /** Chamado a cada semínima (para animações). */
  aoBater?: () => void
  /** Chamado a cada semicolcheia, no tempo do áudio (para o karaokê). */
  aoPasso?: (passo: number) => void

  constructor(private musica: Musica) {
    this.bpm = musica.bpm
  }

  get total() {
    return this.musica.acordes.length * PASSOS_POR_COMPASSO
  }

  definirBpm(bpm: number) {
    this.bpm = Math.max(70, Math.min(170, bpm))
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
    this.saida.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08)
  }

  private agendar() {
    const c = this.ctx!
    while (this.proximoTempo < c.currentTime + 0.12) {
      this.tocarPasso(this.passo, this.proximoTempo)
      this.proximoTempo += 60 / this.bpm / 4
      this.passo = (this.passo + 1) % this.total
    }
  }

  private avisar(t: number, fn: () => void) {
    window.setTimeout(fn, Math.max(0, (t - this.ctx!.currentTime) * 1000))
  }

  private tocarPasso(p: number, t0: number) {
    const m = this.musica
    const padrao = PADROES[m.ritmo]
    const compasso = Math.floor(p / PASSOS_POR_COMPASSO)
    const noCompasso = p % PASSOS_POR_COMPASSO
    const semi = 60 / this.bpm / 4
    // balanço do xote: as semicolcheias "fracas" chegam um pouquinho atrasadas
    const t = t0 + (noCompasso % 2 === 1 ? semi * padrao.balanco : 0)
    const acorde = m.acordes[compasso]

    if (this.aoPasso) this.avisar(t, () => this.aoPasso?.(p))
    if (noCompasso % 4 === 0 && this.aoBater) this.avisar(t, () => this.aoBater?.())

    if (padrao.grave.includes(noCompasso)) this.zabumba(t, noCompasso === 0 ? 1 : 0.7)
    if (padrao.bacalhau.includes(noCompasso)) this.bacalhau(t)
    this.triangulo(t, padrao.trianguloAberto.includes(noCompasso), noCompasso % 2 === 0 ? 0.11 : 0.06)

    if (noCompasso === 0) this.baixo(midiParaHz(acorde.raiz), t, semi * 3)
    if (noCompasso === 4) this.baixo(midiParaHz(acorde.raiz + 7), t, semi * 3)
    if (noCompasso === 2 || noCompasso === 6) acorde.notas.forEach((n) => this.sanfona(midiParaHz(n), t, semi * 1.2, 0.03))

    for (const n of m.melodia) {
      if (n.passo !== p) continue
      if (n.voz) this.voz(midiParaHz(n.midi), t, semi * n.dur * 0.92)
      else this.sanfona(midiParaHz(n.midi), t, semi * n.dur * 0.95, 0.09, true)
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

  /**
   * "Voz": fonte rica em harmônicos passando por filtros de formante da
   * vogal "a" (≈ 800 Hz e 1200 Hz), com vibrato que entra depois do ataque.
   * Não pronuncia palavras — por isso a letra aparece em karaokê na tela.
   */
  private voz(freq: number, t: number, dur: number) {
    const c = this.ctx!
    const g = c.createGain()
    const vol = 0.16
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.04)
    g.gain.setValueAtTime(vol * 0.9, t + Math.max(0.05, dur - 0.06))
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur + 0.08)
    g.connect(this.saida!)

    // vibrato que cresce depois do ataque
    const vibrato = c.createOscillator()
    const prof = c.createGain()
    vibrato.frequency.value = 5.2
    prof.gain.setValueAtTime(0, t)
    prof.gain.linearRampToValueAtTime(freq * 0.012, t + Math.min(0.35, dur))
    vibrato.connect(prof)
    vibrato.start(t)
    vibrato.stop(t + dur + 0.1)

    // duas "pregas vocais" levemente desafinadas
    const fontes = [-5, 5].map((cents) => {
      const o = c.createOscillator()
      o.type = 'sawtooth'
      o.frequency.setValueAtTime(freq * 0.97, t)
      o.frequency.linearRampToValueAtTime(freq, t + 0.05) // pequena "chegada" na nota
      o.detune.value = cents
      prof.connect(o.frequency)
      o.start(t)
      o.stop(t + dur + 0.1)
      return o
    })

    // formantes da vogal "a"
    const corpo = c.createBiquadFilter()
    corpo.type = 'lowpass'
    corpo.frequency.value = 3400
    corpo.connect(g)
    ;[
      [800, 6, 1],
      [1200, 8, 0.6],
      [2600, 10, 0.25],
    ].forEach(([f, q, ganho]) => {
      const bp = c.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = f
      bp.Q.value = q
      const gg = c.createGain()
      gg.gain.value = ganho * 3
      bp.connect(gg).connect(corpo)
      fontes.forEach((o) => o.connect(bp))
    })
  }
}
