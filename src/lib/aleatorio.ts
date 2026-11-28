export function sortear<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)]
}

/** Sorteia evitando repetir o último item. */
export function sortearDiferente<T>(lista: readonly T[], anterior?: T): T {
  if (lista.length < 2) return lista[0]
  let item = sortear(lista)
  while (item === anterior) item = sortear(lista)
  return item
}

export function embaralhar<T>(lista: readonly T[]): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

/** Ruído determinístico (mesma entrada, mesma saída) para gráficos "ao vivo". */
export function ruido(semente: number): number {
  const x = Math.sin(semente * 12.9898) * 43758.5453
  return x - Math.floor(x)
}
