import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EXPEDIENTE, TEXTOS_ORIGINAIS } from '../config/expediente'
import { MANCHETES_ALMOCO, MANCHETES_POR_FASE, MANCHETES_ULTRA } from '../config/manchetes'
import { PERFIL } from '../config/originais'
import { FOTOS, foto } from '../lib/fotos'
import { sortear, sortearDiferente } from '../lib/aleatorio'
import { descreverRestante, formatarHora, formatarRelogio, horaDeSaida, progressoDoExpediente } from '../lib/tempo'
import { useEmissora } from '../state/Emissora'
import { useRelogio } from '../state/Relogio'
import { Nairometro } from './Nairometro'
import { DigitosRolantes } from './ui/DigitosRolantes'

/** Bloco de abertura: o contador como protagonista absoluto. */
export function Estudio() {
  const { agora, situacao, fase } = useRelogio()
  const { modoUltra, emergenciaAtiva, abrirEncerramento } = useEmissora()

  const relogio = situacao.tipo === 'contando' ? formatarRelogio(situacao.restanteMs) : '00:00:00'
  const segundosRestantes = situacao.tipo === 'contando' ? situacao.restanteMs / 1000 : Infinity
  const ultimoMinuto = segundosRestantes <= 60
  const rotulo =
    situacao.tipo === 'contando'
      ? TEXTOS_ORIGINAIS.contando
      : situacao.tipo === 'encerrado'
        ? TEXTOS_ORIGINAIS.encerrado
        : TEXTOS_ORIGINAIS.fimDeSemana

  const almoco = agora.getHours() >= EXPEDIENTE.almoco.inicio && agora.getHours() < EXPEDIENTE.almoco.fim
  const manchetes = modoUltra
    ? MANCHETES_ULTRA
    : almoco && situacao.tipo === 'contando'
      ? [...MANCHETES_ALMOCO, ...MANCHETES_POR_FASE[fase.id]]
      : MANCHETES_POR_FASE[fase.id]
  const manchete = useManchetesRotativas(manchetes, 9000)

  const descricaoAcessivel =
    situacao.tipo === 'contando'
      ? `Faltam ${descreverRestante(situacao.restanteMs)} para a Naira ir embora, às ${horaDeSaida(agora)}h.`
      : rotulo

  return (
    <section aria-labelledby="titulo-estudio" className="relative mx-auto max-w-[1400px] px-4 pb-16 pt-8 md:px-8 md:pt-12">
      <h1 id="titulo-estudio" className="sr-only">
        Tchau, Naira! Contador do fim do expediente da Naira
      </h1>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
        {/* ———————— Contador ———————— */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rotulo bg-[var(--destaque)] px-2 py-1 text-white">Plantão</span>
            <span className="rotulo px-2 py-1 text-white" style={{ background: fase.cor }}>
              {fase.tarja}
            </span>
            <span className="rotulo text-[var(--texto-2)]">Cobertura ao vivo da saída do setor</span>
          </div>

          <p className="mt-6 font-serif text-xl italic text-[var(--texto-2)] md:text-2xl">{rotulo}</p>

          {/* @container: o contador escala pela largura da coluna, nunca transborda */}
          <div className={`@container ${emergenciaAtiva ? 'tremer' : ''}`}>
            {situacao.tipo === 'fimDeSemana' ? (
              <p className="manchete mt-2 text-[clamp(4.5rem,40cqi,15rem)] text-[var(--texto-2)]">Folga</p>
            ) : (
              <motion.p
                className="manchete mt-1 whitespace-nowrap text-[clamp(3.5rem,30cqi,17.5rem)]"
                animate={
                  ultimoMinuto
                    ? { color: ['var(--texto)', 'var(--color-sinal)', 'var(--texto)'] }
                    : { color: situacao.tipo === 'encerrado' ? 'var(--color-fase-cumprida)' : 'var(--texto)' }
                }
                transition={ultimoMinuto ? { duration: 1, repeat: Infinity } : { duration: 0.6 }}
                role="timer"
                aria-label={descricaoAcessivel}
              >
                <DigitosRolantes texto={relogio} />
              </motion.p>
            )}
          </div>

          <BarraDoExpediente progresso={progressoDoExpediente(situacao, agora)} />

          {/* Tarja inferior estilo telejornal */}
          <div className="mt-8 flex min-h-[5.5rem] items-stretch overflow-hidden border-y-2 border-[var(--texto)]">
            <div className="manchete-media flex shrink-0 items-center bg-[var(--texto)] px-3 text-lg text-[var(--fundo)] md:px-4 md:text-xl">
              {manchete.chapeu}
            </div>
            <div className="relative flex min-w-0 flex-1 items-center px-3 md:px-5">
              <AnimatePresence mode="wait">
                <motion.p
                  key={manchete.titulo}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35 }}
                  className="manchete-media py-2 text-[1.3rem] md:text-[1.85rem]"
                >
                  {manchete.titulo}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            {situacao.tipo !== 'fimDeSemana' && (
              <p className="rotulo text-[var(--texto-2)]">
                Saída prevista <span className="numeros text-[var(--texto)]">{horaDeSaida(agora)}:00</span>
                {agora.getDay() === 5 && ' · sexta-feira, regime especial'}
              </p>
            )}
            {situacao.tipo === 'encerrado' && (
              <button
                type="button"
                onClick={abrirEncerramento}
                className="rotulo border-b border-[var(--texto)] pb-0.5 hover:text-[var(--destaque)]"
              >
                Assistir à reprise do encerramento
              </button>
            )}
          </div>

          <p className="sr-only" aria-live="polite">
            Nairômetro: {fase.nome}.
          </p>
        </div>

        {/* ———————— Correspondente + Nairômetro ———————— */}
        <aside className="grid content-start gap-8 sm:grid-cols-2 lg:grid-cols-1">
          <Correspondente />
          <Nairometro />
        </aside>
      </div>
    </section>
  )
}

function useManchetesRotativas<T>(lista: T[], intervalo: number): T {
  const [item, setItem] = useState(() => lista[0])
  const listaRef = useRef(lista)
  listaRef.current = lista
  const chave = useMemo(() => JSON.stringify(lista), [lista])

  useEffect(() => {
    setItem(sortear(listaRef.current))
    const t = window.setInterval(() => setItem((ant) => sortearDiferente(listaRef.current, ant)), intervalo)
    return () => clearInterval(t)
  }, [chave, intervalo])

  return lista.includes(item) ? item : lista[0]
}

function BarraDoExpediente({ progresso }: { progresso: number }) {
  const { agora } = useRelogio()
  const inicio = EXPEDIENTE.inicioCobertura
  const fim = horaDeSaida(agora)
  const horas = Array.from({ length: fim - inicio + 1 }, (_, i) => inicio + i)

  return (
    <div className="mt-6" aria-hidden="true">
      <div className="relative h-3 bg-[var(--fundo-2)]">
        <motion.div
          className="absolute inset-y-0 left-0 bg-[var(--texto)]"
          initial={false}
          animate={{ width: `${progresso * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
        <motion.div
          className="absolute -top-1.5 h-6 w-1 bg-[var(--destaque)]"
          initial={false}
          animate={{ left: `calc(${progresso * 100}% - 2px)` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <div className="relative mt-2 h-4">
        {horas.map((h, i) => (
          <span
            key={h}
            className={`rotulo numeros absolute -translate-x-1/2 text-[0.62rem] ${
              i % 2 && i !== horas.length - 1 ? 'hidden sm:block' : ''
            } ${h === fim ? 'font-medium text-[var(--destaque)]' : 'text-[var(--texto-2)]'}`}
            style={{ left: `${(i / (horas.length - 1)) * 100}%` }}
          >
            {h}h
          </span>
        ))}
      </div>
      <p className="sr-only">Agora são {formatarHora(agora)}.</p>
    </div>
  )
}

const CAMERAS = [
  { nome: 'CAM 1 · Estúdio', filtro: 'none', escala: 1 },
  { nome: 'CAM 2 · Copa (oculta)', filtro: 'grayscale(1) contrast(1.3) brightness(0.9)', escala: 1.25 },
  { nome: 'CAM 3 · Drone', filtro: 'saturate(1.4) hue-rotate(-12deg)', escala: 1.6 },
]

function Correspondente() {
  const { avisar } = useEmissora()
  const [perfil] = useState(() => sortear(PERFIL))
  const [camera, setCamera] = useState(1)
  const [glitch, setGlitch] = useState(0)
  const toques = useRef(0)

  useEffect(() => {
    const aoTrocar = (e: Event) => {
      setCamera((e as CustomEvent<number>).detail)
      setGlitch((g) => g + 1)
    }
    document.addEventListener('troca-camera', aoTrocar)
    return () => document.removeEventListener('troca-camera', aoTrocar)
  }, [])

  const cam = CAMERAS[camera - 1]
  // Cada câmera mostra uma foto do acervo; cutucar avança para a próxima.
  const [deslocamentoFoto, setDeslocamentoFoto] = useState(0)
  const fotoAtual = foto(camera - 1 + deslocamentoFoto)

  const cutucar = () => {
    toques.current += 1
    if (FOTOS.length > 1) {
      setDeslocamentoFoto((d) => d + 1)
      setGlitch((g) => g + 1)
    }
    if (toques.current % 3 === 0) {
      avisar(
        {
          tipo: 'nota',
          chapeu: 'Assessoria da correspondente',
          titulo: 'A correspondente pede para não ser cutucada durante a transmissão.',
        },
        3600,
      )
    }
  }

  return (
    <figure>
      <button
        type="button"
        onClick={cutucar}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-[var(--texto)]"
        aria-label="Foto da correspondente Naira"
      >
        <img
          key={glitch}
          src={fotoAtual}
          alt=""
          className={`h-full w-full object-cover transition-[filter,transform] duration-700 ${glitch ? 'glitch' : ''}`}
          style={{ filter: cam.filtro, transform: `scale(${cam.escala})` }}
          draggable={false}
        />
        {/* marcas de enquadramento */}
        {['left-3 top-3 border-l-2 border-t-2', 'right-3 top-3 border-r-2 border-t-2', 'bottom-3 left-3 border-b-2 border-l-2', 'bottom-3 right-3 border-b-2 border-r-2'].map(
          (c) => (
            <span key={c} className={`absolute h-5 w-5 border-white/80 ${c}`} aria-hidden="true" />
          ),
        )}
        <span className="rotulo absolute left-5 top-5 flex items-center gap-1.5 text-[0.62rem] text-white">
          <span className="h-2 w-2 animate-pisca rounded-full bg-[var(--color-sinal)]" />
          REC · {cam.nome}
        </span>
      </button>
      <figcaption className="relative -mt-8 ml-3 mr-8">
        <div className="bg-[var(--destaque)] px-3 py-1.5 text-white">
          <p className="manchete-media text-xl">Naira</p>
        </div>
        <div className="bg-[var(--fundo)] px-3 py-2 shadow-[4px_4px_0_var(--texto)] outline outline-1 outline-[var(--texto)]">
          <p className="rotulo text-[0.6rem] text-[var(--texto-2)]">Correspondente especial · Piripiri, PI</p>
          <p className="mt-1 font-serif text-[0.95rem] italic leading-snug">“{perfil}”</p>
        </div>
      </figcaption>
    </figure>
  )
}
