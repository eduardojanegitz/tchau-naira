const PREFIXO = 'tchau-naira:v2:'

/** localStorage à prova de navegação anônima e bloqueios. */
export function ler<T>(chave: string, padrao: T): T {
  try {
    const bruto = localStorage.getItem(PREFIXO + chave)
    return bruto === null ? padrao : (JSON.parse(bruto) as T)
  } catch {
    return padrao
  }
}

export function gravar<T>(chave: string, valor: T): void {
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor))
  } catch {
    /* sem armazenamento: a experiência continua, só não lembra */
  }
}
