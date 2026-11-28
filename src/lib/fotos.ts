import { MIDIA } from '../config/originais'

/**
 * Acervo de fotos da correspondente.
 * Basta colocar novas imagens em src/assets/naira/ (jpg, jpeg, png ou webp):
 * elas entram no site automaticamente no próximo build, sem mexer em código.
 * A foto original continua sendo a principal.
 */
const extras = import.meta.glob('../assets/naira/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export const FOTOS: string[] = [
  MIDIA.foto,
  ...Object.keys(extras)
    .sort()
    .map((k) => extras[k]),
]

export const FOTO_PRINCIPAL = FOTOS[0]

/** Foto de índice n, dando a volta no acervo. */
export function foto(n: number): string {
  return FOTOS[((n % FOTOS.length) + FOTOS.length) % FOTOS.length]
}

export function fotoAleatoria(evitar?: string): string {
  if (FOTOS.length === 1) return FOTOS[0]
  let f = FOTOS[Math.floor(Math.random() * FOTOS.length)]
  while (f === evitar) f = FOTOS[Math.floor(Math.random() * FOTOS.length)]
  return f
}
