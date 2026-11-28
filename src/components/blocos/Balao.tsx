import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { BALAO_ESTOUROU, MIDIA, REGRAS_BALAO } from '../../config/originais'
import { sortear } from '../../lib/aleatorio'
import { FOTO_PRINCIPAL, fotoAleatoria } from '../../lib/fotos'
import { confeteDoElemento } from '../../lib/confete'
import { tocarArquivo } from '../../lib/som'
import { useEmissora } from '../../state/Emissora'

const { tamanhoInicial, incremento, tamanhoMaximo, recomporEmMs } = REGRAS_BALAO

/**
 * "Encher o balão" do original, agora como teste de pressurização.
 * Mesmas regras: começa em 150px, +30px por clique, estoura aos 300px.
 */
export function Balao() {
  const { registrar, placar, desbloquear, somLigado, alternarSom } = useEmissora()
  const [tamanho, setTamanho] = useState(tamanhoInicial)
  const [visivel, setVisivel] = useState(true)
  const [mensagem, setMensagem] = useState('')
  const [fotoBalao, setFotoBalao] = useState(FOTO_PRINCIPAL)
  const estourando = useRef(false)
  const area = useRef<HTMLDivElement>(null)

  const pressao = (tamanho - tamanhoInicial) / (tamanhoMaximo - tamanhoInicial)

  const encher = () => {
    if (estourando.current) return
    const novo = tamanho + incremento
    if (novo < tamanhoMaximo) {
      tocarArquivo(MIDIA.inflar)
      setTamanho(novo)
      return
    }
    estourando.current = true
    tocarArquivo(MIDIA.estouro)
    setTamanho(tamanhoMaximo)
    setVisivel(false)
    setMensagem(sortear(BALAO_ESTOUROU))
    confeteDoElemento(area.current)
    const total = placar.explosoesTotal + 1
    registrar((p) => ({ explosoesTotal: p.explosoesTotal + 1, explosoesSessao: p.explosoesSessao + 1 }))
    desbloquear('balao')
    if (total >= 10) desbloquear('balao10')
    window.setTimeout(() => {
      setFotoBalao((f) => fotoAleatoria(f)) // o próximo balão vem com outra foto do acervo
      setTamanho(tamanhoInicial)
      setVisivel(true)
      estourando.current = false
    }, recomporEmMs)
  }

  const escala = tamanho / tamanhoMaximo
  const circ = 2 * Math.PI * 47

  return (
    <article className="flex min-w-0 flex-col border-2 border-[var(--texto)] bg-[var(--fundo)]">
      <header className="flex items-center justify-between border-b-2 border-[var(--texto)] px-4 py-2.5">
        <h3 className="manchete-media text-xl">Teste de pressurização</h3>
        <span className="rotulo text-[0.62rem] text-[var(--texto-2)]">Experimento nº 23</span>
      </header>

      <div ref={area} className="papel-textura relative grid aspect-square place-items-center overflow-hidden sm:aspect-[5/4]">
        {/* anel de pressão */}
        <svg viewBox="0 0 100 100" className="absolute h-[86%] w-[86%] -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="47" fill="none" stroke="var(--linha)" strokeWidth="1.5" />
          <motion.circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke={pressao > 0.75 ? 'var(--color-sinal)' : 'var(--texto)'}
            strokeWidth="2.5"
            strokeDasharray={circ}
            animate={{ strokeDashoffset: circ * (1 - (visivel ? pressao : 0)) }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          />
        </svg>

        <AnimatePresence>
          {visivel && (
            <motion.img
              key="balao"
              src={fotoBalao}
              alt="Naira-balão"
              draggable={false}
              className="relative aspect-square w-[72%] rounded-full object-cover shadow-[0_0_0_3px_var(--fundo),0_0_0_5px_var(--texto)]"
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{
                scale: escala,
                opacity: 1,
                rotate: pressao > 0.6 ? [0, -2, 2, -1, 0] : 0,
              }}
              exit={{ scale: escala * 1.4, opacity: 0, filter: 'blur(6px)', transition: { duration: 0.18 } }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!visivel && (
            <motion.p
              initial={{ scale: 0.4, opacity: 0, rotate: -8 }}
              animate={{ scale: 1, opacity: 1, rotate: -4 }}
              exit={{ opacity: 0 }}
              className="manchete absolute text-[clamp(3rem,9vw,5.5rem)] text-[var(--destaque)]"
              aria-hidden="true"
            >
              Pou!
            </motion.p>
          )}
        </AnimatePresence>

        <p className="rotulo numeros absolute left-3 top-3 text-[0.62rem] text-[var(--texto-2)]">
          Pressão {Math.round(80 + (visivel ? pressao : 1) * 140)} kPa
        </p>
        <p className="rotulo absolute right-3 top-3 text-[0.62rem] text-[var(--texto-2)]">Limite: 220 kPa</p>
      </div>

      <div className="flex flex-col gap-3 border-t-2 border-[var(--texto)] p-4">
        <div className="min-h-[1.75rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            {mensagem && (
              <motion.p
                key={mensagem + placar.explosoesTotal}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-serif text-lg italic"
              >
                {mensagem}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={encher}
            className="bg-[var(--texto)] px-5 py-3 font-semibold uppercase tracking-wide text-[var(--fundo)] [font-stretch:80%] active:translate-y-px active:scale-[0.98] cursor-grab active:cursor-grabbing"
          >
            Encher o balão
          </button>
          <p className="rotulo text-[var(--texto-2)]">
            Explosões da Naira: <span className="numeros text-base text-[var(--texto)]">{placar.explosoesTotal}</span>
          </p>
        </div>
        {!somLigado && (
          <p className="text-xs text-[var(--texto-2)]">
            O balão faz barulho.{' '}
            <button type="button" onClick={alternarSom} className="underline underline-offset-2 hover:text-[var(--destaque)]">
              Ligar o som
            </button>{' '}
            para ouvir a Naira.
          </p>
        )}
      </div>
    </article>
  )
}
