import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Conta as linhas de código do próprio projeto no momento do build.
 * É o único dado 100% real da seção de estatísticas — e o mais constrangedor.
 */
function contarLinhas(dir: string): number {
  let total = 0
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome)
    if (statSync(caminho).isDirectory()) total += contarLinhas(caminho)
    else if (/\.(tsx?|css)$/.test(nome)) total += readFileSync(caminho, 'utf8').split('\n').length
  }
  return total
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 650 },
  define: {
    __LINHAS_DE_CODIGO__: JSON.stringify(contarLinhas(join(process.cwd(), 'src'))),
  },
})
