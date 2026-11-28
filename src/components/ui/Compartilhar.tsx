import { Download, Loader2, Share2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { ConquistaId } from '../../config/conquistas'
import { baixarImagem, compartilharImagem } from '../../lib/cartao'
import { somar } from '../../lib/estatisticasPessoais'
import { useEmissora } from '../../state/Emissora'

interface Props {
  /** Gera a imagem (PNG) a compartilhar. */
  gerar: () => Promise<Blob>
  nomeArquivo: string
  texto: string
  rotulo?: string
  compacto?: boolean
  conquista?: ConquistaId
  className?: string
}

/**
 * Botão "Compartilhar": gera a imagem, mostra a prévia e deixa
 * mandar direto (WhatsApp etc., no celular) ou baixar.
 */
export function Compartilhar({ gerar, nomeArquivo, texto, rotulo = 'Compartilhar', compacto = false, conquista = 'assessoria', className = '' }: Props) {
  const { desbloquear, avisar } = useEmissora()
  const [gerando, setGerando] = useState(false)
  const [previa, setPrevia] = useState<{ blob: Blob; url: string } | null>(null)
  const fechar = useRef<HTMLButtonElement>(null)
  const podeCompartilhar = typeof navigator !== 'undefined' && !!navigator.canShare

  const abrir = async () => {
    setGerando(true)
    try {
      const blob = await gerar()
      setPrevia({ blob, url: URL.createObjectURL(blob) })
    } catch {
      avisar({ tipo: 'nota', chapeu: 'Central técnica', titulo: 'Não foi possível gerar a imagem agora.' }, 3500)
    } finally {
      setGerando(false)
    }
  }

  const encerrar = () => {
    if (previa) URL.revokeObjectURL(previa.url)
    setPrevia(null)
  }

  useEffect(() => {
    if (!previa) return
    fechar.current?.focus()
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && encerrar()
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previa])

  const enviar = async () => {
    if (!previa) return
    const r = await compartilharImagem(previa.blob, nomeArquivo, texto)
    if (r !== 'cancelado') {
      desbloquear(conquista)
      somar('compartilhamentos')
      if (r === 'baixado') avisar({ tipo: 'nota', chapeu: 'Assessoria de imprensa', titulo: 'Imagem baixada. Agora é só mandar no grupo.' }, 3500)
    }
  }

  const baixar = () => {
    if (!previa) return
    baixarImagem(previa.blob, nomeArquivo)
    desbloquear(conquista)
    somar('compartilhamentos')
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        disabled={gerando}
        aria-label={compacto ? rotulo : undefined}
        title={compacto ? rotulo : undefined}
        className={
          compacto
            ? `inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--linha)] hover:border-[var(--texto)] hover:text-[var(--destaque)] ${className}`
            : `inline-flex items-center justify-center gap-2 border-2 border-[var(--texto)] px-5 py-3 font-medium uppercase tracking-wide [font-stretch:80%] hover:bg-[var(--texto)] hover:text-[var(--fundo)] ${className}`
        }
      >
        {gerando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
        {!compacto && (gerando ? 'Gerando...' : rotulo)}
      </button>

      <AnimatePresence>
        {previa && (
          <motion.div className="fixed inset-0 z-[160] flex items-center justify-center bg-black/70 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" className="absolute inset-0" onClick={encerrar} aria-label="Fechar prévia" tabIndex={-1} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Prévia da imagem para compartilhar"
              className="relative flex max-h-full w-full max-w-sm flex-col gap-3"
              initial={{ y: 30, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 30, opacity: 0 }}
            >
              <button ref={fechar} type="button" onClick={encerrar} className="absolute -right-1 -top-10 p-2 text-white/80 hover:text-white" aria-label="Fechar">
                <X className="h-5 w-5" />
              </button>
              <img src={previa.url} alt="Prévia da imagem gerada" className="max-h-[70vh] w-full object-contain shadow-2xl" />
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={enviar} className="flex items-center justify-center gap-2 bg-[var(--color-sinal)] px-4 py-3 font-semibold uppercase tracking-wide text-white [font-stretch:80%]">
                  <Share2 className="h-4 w-4" aria-hidden="true" /> {podeCompartilhar ? 'Enviar' : 'Salvar'}
                </button>
                <button type="button" onClick={baixar} className="flex items-center justify-center gap-2 bg-[#f2eee6] px-4 py-3 font-semibold uppercase tracking-wide text-[#121110] [font-stretch:80%]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Baixar
                </button>
              </div>
              <p className="text-center text-xs text-white/60">No celular, “Enviar” abre direto o WhatsApp e outros apps.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
