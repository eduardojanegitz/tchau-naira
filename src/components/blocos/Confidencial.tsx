import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ARQUIVOS_CONFIDENCIAIS } from '../../config/ultraSecreto'
import { doisDigitos } from '../../lib/tempo'
import { useEmissora } from '../../state/Emissora'

/** Seção que só existe no modo ultra secreto. */
export function Confidencial() {
  const { fimUltra, desativarUltra } = useEmissora()
  const [agora, setAgora] = useState(Date.now())

  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 500)
    const r = window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 120)
    return () => {
      clearInterval(t)
      clearTimeout(r)
    }
  }, [])

  const restante = Math.max(0, Math.ceil(((fimUltra ?? agora) - agora) / 1000))

  return (
    <motion.section
      aria-labelledby="titulo-confidencial"
      className="linhas-varredura relative border-y-2 border-[var(--destaque)]"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
    >
      <div className="mx-auto max-w-[1400px] px-4 py-12 md:px-8 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="rotulo text-[var(--destaque)]">Transmissão interceptada · Nível cuscuz</p>
            <h2 id="titulo-confidencial" className="manchete mt-2 text-5xl md:text-7xl">
              Arquivos confidenciais
            </h2>
            <p className="mt-2 font-serif text-lg italic text-[var(--texto-2)]">Passe o cursor (ou toque) sobre as tarjas para revelar. Depois finja que não viu.</p>
          </div>
          <div className="text-right">
            <p className="rotulo text-[var(--texto-2)]">Autodestruição do sinal em</p>
            <p className="manchete numeros text-5xl text-[var(--destaque)]">
              {doisDigitos(Math.floor(restante / 60))}:{doisDigitos(restante % 60)}
            </p>
            <button type="button" onClick={desativarUltra} className="rotulo mt-1 underline underline-offset-2 hover:text-[var(--destaque)]">
              Encerrar transmissão secreta
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-px bg-[var(--linha)] sm:grid-cols-2 lg:grid-cols-3">
          {ARQUIVOS_CONFIDENCIAIS.map((a, i) => (
            <motion.article
              key={a.codigo}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * i }}
              className="relative bg-[var(--fundo)] p-6"
            >
              <p className="rotulo flex justify-between text-[var(--texto-2)]">
                <span>Dossiê {a.codigo}</span>
                <span className="text-[var(--destaque)]">Ultra secreto</span>
              </p>
              <h3 className="manchete-media mt-3 text-2xl">{a.titulo}</h3>
              <p className="mt-3 font-mono text-sm leading-relaxed">
                <TextoTarjado texto={a.texto} />
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </motion.section>
  )
}

function TextoTarjado({ texto }: { texto: string }) {
  const partes = texto.split(/\[\[|\]\]/)
  return (
    <>
      {partes.map((p, i) => (i % 2 === 1 ? <Tarja key={i} texto={p} /> : <span key={i}>{p}</span>))}
    </>
  )
}

function Tarja({ texto }: { texto: string }) {
  const [revelado, setRevelado] = useState(false)
  return (
    <span
      tabIndex={0}
      role="button"
      aria-pressed={revelado}
      aria-label={revelado ? texto : 'Trecho confidencial. Ative para revelar.'}
      onClick={() => setRevelado((v) => !v)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setRevelado((v) => !v))}
      data-revelado={revelado ? 'sim' : 'nao'}
      className="tarjado cursor-pointer px-0.5"
    >
      {texto}
    </span>
  )
}
