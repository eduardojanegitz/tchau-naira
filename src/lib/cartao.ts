/**
 * Gera imagens compartilháveis (PNG) no estilo da emissora, direto no navegador:
 *  - cartão de manchete (1080×1350)
 *  - ofício de requerimento carimbado (1080×1350)
 */
import { FOTO_PRINCIPAL } from './fotos'

const L = 1080
const A = 1350
const C = {
  papel: '#F2EEE6',
  papelDoc: '#FBF8F1',
  tinta: '#121110',
  grafite: '#6B665D',
  sinal: '#E3241B',
  tarja: '#FFD21F',
  carimbo: '#B3261E',
  caneta: '#1F3A8A',
}
const F = {
  display: '"Archivo Variable", "Arial Narrow", sans-serif',
  serif: '"Newsreader Variable", Georgia, serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
}
const CAMINHO_N = 'M14 50V14h8.5L42 39.5V14h8v36h-8.5L22 24.5V50z'

async function prepararFontes() {
  await Promise.all([
    document.fonts.load(`900 80px ${F.display}`),
    document.fonts.load(`600 80px ${F.serif}`),
    document.fonts.load(`italic 400 40px ${F.serif}`),
    document.fonts.load(`500 28px ${F.mono}`),
  ]).catch(() => undefined)
}

function carregarImagem(src: string): Promise<HTMLImageElement | null> {
  return new Promise((ok) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => ok(null)
    img.src = src
  })
}

function novoCanvas() {
  const cv = document.createElement('canvas')
  cv.width = L
  cv.height = A
  const ctx = cv.getContext('2d')!
  return { cv, ctx }
}

function condensada(ctx: CanvasRenderingContext2D) {
  if ('fontStretch' in ctx) (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'condensed'
}

function normal(ctx: CanvasRenderingContext2D) {
  if ('fontStretch' in ctx) (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'normal'
}

function quebrar(ctx: CanvasRenderingContext2D, texto: string, largura: number): string[] {
  const linhas: string[] = []
  let atual = ''
  for (const palavra of texto.split(/\s+/)) {
    const teste = atual ? `${atual} ${palavra}` : palavra
    if (ctx.measureText(teste).width > largura && atual) {
      linhas.push(atual)
      atual = palavra
    } else atual = teste
  }
  if (atual) linhas.push(atual)
  return linhas
}

function selo(ctx: CanvasRenderingContext2D, x: number, y: number, tam: number, fundo = C.sinal) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(tam / 64, tam / 64)
  ctx.fillStyle = fundo
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = C.papel
  ctx.fill(new Path2D(CAMINHO_N))
  ctx.fillStyle = C.tarja
  ctx.beginPath()
  ctx.arc(51, 9, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function fotoCircular(ctx: CanvasRenderingContext2D, img: HTMLImageElement, cx: number, cy: number, r: number) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r + 10, 0, Math.PI * 2)
  ctx.fillStyle = C.tinta
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.clip()
  const lado = Math.min(img.width, img.height)
  ctx.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, cx - r, cy - r, r * 2, r * 2)
  ctx.restore()
}

function paraBlob(cv: HTMLCanvasElement): Promise<Blob> {
  return new Promise((ok, erro) => cv.toBlob((b) => (b ? ok(b) : erro(new Error('canvas vazio'))), 'image/png'))
}

function rodapeEmissora(ctx: CanvasRenderingContext2D, rotulo: string) {
  ctx.fillStyle = C.tinta
  ctx.fillRect(0, A - 110, L, 110)
  ctx.fillStyle = C.tarja
  ctx.fillRect(0, A - 110, 250, 110)
  ctx.fillStyle = C.tinta
  ctx.font = `900 54px ${F.display}`
  condensada(ctx)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(rotulo.toUpperCase(), 125, A - 55, 214) // maxWidth: rótulos longos são comprimidos para caber
  normal(ctx)
  ctx.textAlign = 'left'
  ctx.fillStyle = '#F2EEE6'
  ctx.font = `500 26px ${F.mono}`
  ctx.fillText('CANAL 17 · JORNALISMO DE IMPORTÂNCIA DUVIDOSA', 280, A - 70)
  ctx.fillStyle = 'rgba(242,238,230,.6)'
  ctx.fillText(location.host.toUpperCase(), 280, A - 36)
}

export interface DadosManchete {
  chapeu: string
  titulo: string
  linhaFina?: string
  real?: boolean
  data?: string
}

/** Cartão de manchete no estilo Naira News. */
export async function gerarCartaoManchete(m: DadosManchete): Promise<Blob> {
  await prepararFontes()
  const { cv, ctx } = novoCanvas()
  const img = await carregarImagem(FOTO_PRINCIPAL)

  ctx.fillStyle = C.papel
  ctx.fillRect(0, 0, L, A)

  // cabeçalho
  ctx.fillStyle = C.sinal
  ctx.fillRect(0, 0, L, 150)
  selo(ctx, 60, 35, 80, C.tinta)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `900 84px ${F.display}`
  condensada(ctx)
  ctx.textBaseline = 'middle'
  ctx.fillText('NAIRA NEWS', 165, 80)
  ctx.font = `900 34px ${F.display}`
  const vivo = m.real ? 'NOTÍCIA REAL' : 'AO VIVO'
  const lv = ctx.measureText(vivo).width + 48
  ctx.fillStyle = m.real ? C.tinta : '#FFFFFF'
  ctx.fillRect(L - 60 - lv, 52, lv, 56)
  ctx.fillStyle = m.real ? '#FFFFFF' : C.sinal
  ctx.textAlign = 'center'
  ctx.fillText(vivo, L - 60 - lv / 2, 82)
  ctx.textAlign = 'left'
  normal(ctx)

  // chapéu
  ctx.fillStyle = C.sinal
  ctx.font = `500 30px ${F.mono}`
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(m.chapeu.toUpperCase() + (m.data ? `  ·  ${m.data}` : ''), 60, 235)

  // título (ajusta o tamanho para caber)
  const largura = L - 120
  let tam = 104
  let linhas: string[] = []
  do {
    ctx.font = `600 ${tam}px ${F.serif}`
    linhas = quebrar(ctx, m.titulo, largura)
    tam -= 4
  } while (linhas.length * tam * 1.08 > 560 && tam > 48)
  tam += 4
  ctx.fillStyle = C.tinta
  let y = 290 + tam
  for (const l of linhas) {
    ctx.fillText(l, 60, y)
    y += tam * 1.06
  }

  // linha fina
  if (m.linhaFina) {
    y += 20
    ctx.font = `italic 400 40px ${F.serif}`
    ctx.fillStyle = C.grafite
    for (const l of quebrar(ctx, m.linhaFina, largura - 260).slice(0, 4)) {
      ctx.fillText(l, 60, y)
      y += 50
    }
  }

  // foto da correspondente
  if (img) {
    fotoCircular(ctx, img, L - 190, A - 290, 120)
    ctx.fillStyle = C.sinal
    ctx.fillRect(L - 330, A - 175, 280, 50)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = `900 34px ${F.display}`
    condensada(ctx)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('NAIRA · PIRIPIRI', L - 190, A - 150)
    ctx.textAlign = 'left'
    normal(ctx)
  }

  rodapeEmissora(ctx, m.real ? 'Do setor' : 'Urgente')
  return paraBlob(cv)
}

export interface DadosOficio {
  numero: string
  nome: string
  motivo: string
  horario: string
  parecer: string
  justificativa: string
  cor: string
  data: string
}

/** Ofício de requerimento de saída antecipada, carimbado. */
export async function gerarCartaoOficio(o: DadosOficio): Promise<Blob> {
  await prepararFontes()
  const { cv, ctx } = novoCanvas()

  ctx.fillStyle = C.tinta
  ctx.fillRect(0, 0, L, A)
  // folha levemente girada
  ctx.save()
  ctx.translate(L / 2, A / 2 - 30)
  ctx.rotate(-0.012)
  ctx.fillStyle = C.papelDoc
  ctx.fillRect(-470, -560, 940, 1120)
  ctx.translate(-470, -560)

  ctx.textAlign = 'center'
  ctx.fillStyle = C.grafite
  ctx.font = `500 22px ${F.mono}`
  ctx.fillText('REPÚBLICA DO SETOR · COMITÊ DE ACOMPANHAMENTO DA SAÍDA', 470, 80)
  ctx.fillStyle = C.tinta
  ctx.font = `600 52px ${F.serif}`
  ctx.fillText(`Ofício nº ${o.numero}`, 470, 150)
  ctx.font = `italic 400 30px ${F.serif}`
  ctx.fillStyle = C.grafite
  ctx.fillText('Requerimento de saída antecipada', 470, 195)
  ctx.fillStyle = C.tinta
  ctx.fillRect(60, 225, 820, 3)
  ctx.fillRect(60, 233, 820, 1)

  ctx.textAlign = 'left'
  ctx.font = `400 34px ${F.serif}`
  let y = 300
  const corpo = `Eu, ${o.nome}, venho respeitosamente requerer autorização para deixar o setor às ${o.horario}, pelo seguinte motivo: “${o.motivo}”.`
  for (const l of quebrar(ctx, corpo, 820)) {
    ctx.fillText(l, 60, y)
    y += 48
  }
  y += 30
  ctx.font = `500 24px ${F.mono}`
  ctx.fillStyle = C.grafite
  ctx.fillText('PARECER DO COMITÊ', 60, y)
  y += 48
  ctx.font = `italic 400 34px ${F.serif}`
  ctx.fillStyle = C.tinta
  for (const l of quebrar(ctx, o.justificativa, 820)) {
    ctx.fillText(l, 60, y)
    y += 46
  }

  ctx.font = `italic 400 26px ${F.serif}`
  ctx.fillStyle = C.grafite
  ctx.fillText(`Piripiri (por afinidade), ${o.data}.`, 60, 940)
  // assinatura
  ctx.strokeStyle = C.caneta
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(60, 1030)
  ctx.bezierCurveTo(110, 960, 150, 1060, 190, 1000)
  ctx.bezierCurveTo(220, 960, 250, 1050, 300, 1010)
  ctx.bezierCurveTo(330, 990, 360, 1020, 400, 1000)
  ctx.stroke()
  ctx.fillStyle = C.tinta
  ctx.fillRect(60, 1045, 360, 2)
  ctx.font = `600 24px ${F.serif}`
  ctx.fillText('Comitê de Acompanhamento Permanente', 60, 1080)

  // carimbo
  ctx.save()
  ctx.translate(690, 1010)
  ctx.rotate(-0.2)
  ctx.globalAlpha = 0.88
  ctx.strokeStyle = o.cor
  ctx.fillStyle = o.cor
  ctx.lineWidth = 8
  ctx.font = `900 ${o.parecer.length > 12 ? 44 : 64}px ${F.display}`
  condensada(ctx)
  const lc = Math.min(420, ctx.measureText(o.parecer).width + 50)
  ctx.strokeRect(-lc / 2, -60, lc, 120)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(o.parecer, 0, -6, lc - 30)
  normal(ctx)
  ctx.font = `500 18px ${F.mono}`
  ctx.fillText(`COMITÊ · ${o.numero}`, 0, 40)
  ctx.restore()
  ctx.restore()

  rodapeEmissora(ctx, 'Protocolo')
  return paraBlob(cv)
}

export interface DadosWrapped {
  titulo: string
  linhas: [string, string][] // [número, descrição]
}

/** Resumo do Naira Wrapped 2026. */
export async function gerarCartaoWrapped(w: DadosWrapped): Promise<Blob> {
  await prepararFontes()
  const { cv, ctx } = novoCanvas()
  const img = await carregarImagem(FOTO_PRINCIPAL)

  ctx.fillStyle = C.sinal
  ctx.fillRect(0, 0, L, A)
  // listras diagonais de fundo
  ctx.save()
  ctx.globalAlpha = 0.08
  ctx.fillStyle = '#000'
  for (let x = -A; x < L; x += 90) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 45, 0)
    ctx.lineTo(x + 45 + A, A)
    ctx.lineTo(x + A, A)
    ctx.fill()
  }
  ctx.restore()

  selo(ctx, 60, 60, 80, C.tinta)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `900 64px ${F.display}`
  condensada(ctx)
  ctx.textBaseline = 'middle'
  ctx.fillText('NAIRA WRAPPED 2026', 165, 102)

  if (img) fotoCircular(ctx, img, L - 170, 300, 110)

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = C.tarja
  ctx.font = `500 30px ${F.mono}`
  normal(ctx)
  ctx.fillText('SEU TÍTULO DE 2026', 60, 300)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `900 92px ${F.display}`
  condensada(ctx)
  let y = 400
  for (const l of quebrar(ctx, w.titulo.toUpperCase(), 720)) {
    ctx.fillText(l, 60, y)
    y += 92
  }

  y = Math.max(y + 40, 640)
  for (const [num, desc] of w.linhas.slice(0, 4)) {
    ctx.fillStyle = C.tarja
    ctx.font = `900 110px ${F.display}`
    condensada(ctx)
    ctx.fillText(num, 60, y)
    const lw = ctx.measureText(num).width
    normal(ctx)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = `italic 400 36px ${F.serif}`
    const linhasDesc = quebrar(ctx, desc, L - 120 - lw - 30)
    linhasDesc.slice(0, 2).forEach((t, i) => ctx.fillText(t, 60 + lw + 30, y - 40 + i * 42))
    y += 135
  }

  rodapeEmissora(ctx, 'Wrapped')
  return paraBlob(cv)
}

/** Compartilha (celular: abre o WhatsApp e afins) ou baixa a imagem. */
export async function compartilharImagem(blob: Blob, nomeArquivo: string, texto: string): Promise<'compartilhado' | 'baixado' | 'cancelado'> {
  const arquivo = new File([blob], nomeArquivo, { type: 'image/png' })
  if (navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], text: texto })
      return 'compartilhado'
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelado'
    }
  }
  baixarImagem(blob, nomeArquivo)
  return 'baixado'
}

export function baixarImagem(blob: Blob, nomeArquivo: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nomeArquivo
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}
