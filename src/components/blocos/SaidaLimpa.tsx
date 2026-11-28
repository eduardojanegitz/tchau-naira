import { CalendarClock, ChevronLeft, ChevronRight, DoorOpen, Heart, RotateCcw, Shield } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  BONUS,
  DURACAO_PARTIDA_MS,
  ESCUDO_MS,
  FRASES_BONUS,
  FRASES_CAPTURA,
  INVULNERAVEL_MS,
  MINUTOS_SIMULADOS,
  OBSTACULOS,
  RESULTADO,
  VIDAS_INICIAIS,
} from '../../config/saidaLimpa'
import { FOTO_PRINCIPAL } from '../../lib/fotos'
import { sortear } from '../../lib/aleatorio'
import { soltarConfete } from '../../lib/confete'
import { ler, gravar } from '../../lib/armazenamento'
import { sons } from '../../lib/som'
import { doisDigitos, horaDeSaida } from '../../lib/tempo'
import { useEmissora } from '../../state/Emissora'
import { useRelogio } from '../../state/Relogio'
import { CabecalhoBloco } from '../ui/CabecalhoBloco'

type Tipo = 'reuniao' | 'cuscuz' | 'rapadura'
interface Objeto {
  id: number
  tipo: Tipo
  texto: string
  x: number // centro, px
  y: number // topo, px
  w: number
  h: number
  vy: number
}
type Estado = 'parado' | 'jogando' | 'vitoria' | 'derrota'

const JOGADOR = 60
const ALTURA_CHAO = 18

/** Bloco 03 — mini-jogo: levar a Naira até a porta às 17h desviando de reuniões. */
export function SaidaLimpa() {
  const { agora } = useRelogio()
  const { desbloquear } = useEmissora()
  const saida = horaDeSaida(agora)

  const arena = useRef<HTMLDivElement>(null)
  const [estado, setEstado] = useState<Estado>('parado')
  const [, setQuadro] = useState(0)
  const [mensagem, setMensagem] = useState('')
  const [recorde, setRecorde] = useState(() => ler('saidaLimpaRecorde', 0))

  // Estado do jogo em refs (mudam 60x por segundo)
  const jogo = useRef({
    x: 0,
    alvoX: null as number | null,
    esquerda: false,
    direita: false,
    objetos: [] as Objeto[],
    vidas: VIDAS_INICIAIS,
    decorrido: 0,
    proximoSpawn: 0,
    escudoAte: 0,
    invulneravelAte: 0,
    desviadas: 0,
    capturadoPor: '',
    largura: 600,
    altura: 420,
  })
  const idObj = useRef(0)

  const iniciar = () => {
    const el = arena.current
    if (!el) return
    const largura = el.clientWidth
    const altura = el.clientHeight
    jogo.current = {
      x: largura / 2,
      alvoX: null,
      esquerda: false,
      direita: false,
      objetos: [],
      vidas: VIDAS_INICIAIS,
      decorrido: 0,
      proximoSpawn: 600,
      escudoAte: 0,
      invulneravelAte: 0,
      desviadas: 0,
      capturadoPor: '',
      largura,
      altura,
    }
    setMensagem('')
    setEstado('jogando')
    el.focus()
  }

  const terminar = useCallback(
    (vitoria: boolean) => {
      const j = jogo.current
      setEstado(vitoria ? 'vitoria' : 'derrota')
      if (vitoria) {
        desbloquear('saidaLimpa')
        sons.fanfarra()
        soltarConfete({ origin: { y: 0.5 } })
      } else {
        desbloquear('horaExtraJogo')
      }
      if (j.desviadas > recorde) {
        setRecorde(j.desviadas)
        gravar('saidaLimpaRecorde', j.desviadas)
      }
    },
    [desbloquear, recorde],
  )

  // Loop principal
  useEffect(() => {
    if (estado !== 'jogando') return
    let raf = 0
    let anterior = performance.now()

    const passo = (t: number) => {
      const dt = Math.min(50, t - anterior)
      anterior = t
      const j = jogo.current
      j.decorrido += dt
      const progresso = Math.min(1, j.decorrido / DURACAO_PARTIDA_MS)

      // movimento do jogador
      const vel = 0.62 * dt
      if (j.esquerda) j.x -= vel
      if (j.direita) j.x += vel
      if (j.alvoX !== null) j.x += (j.alvoX - j.x) * Math.min(1, dt / 70)
      j.x = Math.max(JOGADOR / 2, Math.min(j.largura - JOGADOR / 2, j.x))

      // novos convites: cada vez mais frequentes e rápidos
      j.proximoSpawn -= dt
      if (j.proximoSpawn <= 0 && progresso < 0.97) {
        const r = Math.random()
        const tipo: Tipo = r < 0.06 ? 'rapadura' : r < 0.16 ? 'cuscuz' : 'reuniao'
        const texto = tipo === 'reuniao' ? sortear(OBSTACULOS) : BONUS[tipo].texto
        const w = tipo === 'reuniao' ? Math.min(j.largura * 0.7, 46 + texto.length * 7.2) : 96
        j.objetos.push({
          id: idObj.current++,
          tipo,
          texto,
          w,
          h: 40,
          x: w / 2 + Math.random() * (j.largura - w),
          y: -44,
          vy: 0.13 + progresso * 0.2 + Math.random() * 0.05,
        })
        j.proximoSpawn = 950 - progresso * 600 + Math.random() * 250
      }

      // queda + colisões
      const topoJogador = j.altura - ALTURA_CHAO - JOGADOR
      const agoraMs = j.decorrido
      j.objetos = j.objetos.filter((o) => {
        o.y += o.vy * dt
        const colideX = Math.abs(o.x - j.x) < o.w / 2 + JOGADOR / 2 - 10
        const colideY = o.y + o.h > topoJogador + 10 && o.y < topoJogador + JOGADOR - 6
        if (colideX && colideY) {
          if (o.tipo === 'cuscuz') {
            j.escudoAte = agoraMs + ESCUDO_MS
            setMensagem(FRASES_BONUS.cuscuz)
            sons.conquista()
            return false
          }
          if (o.tipo === 'rapadura') {
            j.vidas = Math.min(VIDAS_INICIAIS + 2, j.vidas + 1)
            setMensagem(FRASES_BONUS.rapadura)
            sons.conquista()
            return false
          }
          if (agoraMs < j.escudoAte) {
            j.desviadas++
            setMensagem('O escudo de cuscuz recusou o convite automaticamente.')
            return false
          }
          if (agoraMs < j.invulneravelAte) return true
          j.vidas--
          j.invulneravelAte = agoraMs + INVULNERAVEL_MS
          j.capturadoPor = o.texto
          setMensagem(sortear(FRASES_CAPTURA).replace('{x}', o.texto))
          sons.clique()
          return false
        }
        if (o.y > j.altura) {
          if (o.tipo === 'reuniao') j.desviadas++
          return false
        }
        return true
      })

      if (j.vidas <= 0) return terminar(false)
      if (progresso >= 1) return terminar(true)

      setQuadro((q) => q + 1)
      raf = requestAnimationFrame(passo)
    }
    raf = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(raf)
  }, [estado, terminar])

  // Teclado (só enquanto joga)
  useEffect(() => {
    if (estado !== 'jogando') return
    const tecla = (e: KeyboardEvent, ligado: boolean) => {
      const k = e.key.toLowerCase()
      if (k === 'arrowleft' || k === 'a') {
        jogo.current.esquerda = ligado
        jogo.current.alvoX = null
        e.preventDefault()
      }
      if (k === 'arrowright' || k === 'd') {
        jogo.current.direita = ligado
        jogo.current.alvoX = null
        e.preventDefault()
      }
    }
    const baixo = (e: KeyboardEvent) => tecla(e, true)
    const cima = (e: KeyboardEvent) => tecla(e, false)
    window.addEventListener('keydown', baixo)
    window.addEventListener('keyup', cima)
    return () => {
      window.removeEventListener('keydown', baixo)
      window.removeEventListener('keyup', cima)
    }
  }, [estado])

  const aoMoverPonteiro = (e: PointerEvent) => {
    if (estado !== 'jogando' || !arena.current) return
    if (e.pointerType === 'mouse' || e.buttons > 0 || e.pointerType === 'touch') {
      jogo.current.alvoX = e.clientX - arena.current.getBoundingClientRect().left
    }
  }

  const j = jogo.current
  const progresso = Math.min(1, j.decorrido / DURACAO_PARTIDA_MS)
  const minutoSimulado = Math.floor(progresso * MINUTOS_SIMULADOS)
  const hora = `${doisDigitos(saida - 1)}:${doisDigitos(30 + minutoSimulado)}`
  const horaExibida = progresso >= 1 ? `${doisDigitos(saida)}:00` : hora
  const comEscudo = estado === 'jogando' && j.decorrido < j.escudoAte
  const piscando = estado === 'jogando' && j.decorrido < j.invulneravelAte

  return (
    <section aria-labelledby="bloco-saida" className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
      <CabecalhoBloco
        id="bloco-saida"
        numero="03"
        titulo="Operação Saída Limpa"
        chamada={`Faltam 30 minutos para as ${saida}h e o calendário do setor resolveu atacar. Leve a Naira até a porta sem aceitar nenhuma reunião de última hora.`}
        aSeguir="Comunicados oficiais do comitê"
      />

      <div className="border-2 border-[var(--texto)]">
        {/* placar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--texto)] px-4 py-2.5">
          <div className="flex items-baseline gap-3">
            <span className="rotulo text-[var(--texto-2)]">Relógio do setor</span>
            <span className={`manchete numeros text-3xl ${progresso > 0.85 && estado === 'jogando' ? 'text-[var(--destaque)]' : ''}`}>{horaExibida}</span>
          </div>
          <div className="flex items-center gap-4">
            {comEscudo && (
              <span className="rotulo flex items-center gap-1 bg-[var(--color-tarja)] px-1.5 py-0.5 text-[var(--color-tinta)]">
                <Shield className="h-3 w-3" aria-hidden="true" /> Escudo
              </span>
            )}
            <span className="rotulo numeros text-[var(--texto-2)]">
              Desviadas <span className="text-[var(--texto)]">{j.desviadas}</span>
            </span>
            <span className="flex gap-0.5" aria-label={`Vidas: ${Math.max(0, j.vidas)}`}>
              {Array.from({ length: Math.max(VIDAS_INICIAIS, j.vidas) }, (_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${i < j.vidas ? 'fill-[var(--color-sinal)] text-[var(--color-sinal)]' : 'text-[var(--texto-2)] opacity-40'}`}
                  aria-hidden="true"
                />
              ))}
            </span>
            <span className="rotulo numeros hidden text-[var(--texto-2)] sm:inline">Recorde {recorde}</span>
          </div>
        </div>

        {/* barra de tempo até a saída */}
        <div className="h-1.5 bg-[var(--fundo-2)]" aria-hidden="true">
          <div className="h-full bg-[var(--destaque)]" style={{ width: `${progresso * 100}%` }} />
        </div>

        <div
          ref={arena}
          tabIndex={-1}
          onPointerMove={aoMoverPonteiro}
          onPointerDown={aoMoverPonteiro}
          className={`papel-textura relative h-[400px] select-none overflow-hidden outline-none md:h-[460px] ${estado === 'jogando' ? 'touch-none' : ''}`}
          style={{
            backgroundImage: 'linear-gradient(var(--linha) 1px, transparent 1px), linear-gradient(90deg, var(--linha) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
          aria-label="Área do jogo. Use as setas do teclado ou arraste para mover a Naira."
        >
          {/* porta de saída */}
          <div className="absolute bottom-[18px] right-3 flex flex-col items-center" aria-hidden="true">
            <motion.div
              className="flex h-20 w-12 origin-left items-start justify-center border-2 border-[var(--texto)] bg-[var(--fundo-2)] pt-1"
              animate={{ rotateY: estado === 'vitoria' ? -70 : 0 }}
              style={{ transformPerspective: 300 }}
            >
              <span className="rotulo bg-[var(--color-fase-normal)] px-1 text-[0.45rem] text-white">Saída</span>
            </motion.div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[18px] border-t-2 border-[var(--texto)] bg-[var(--fundo-2)]" aria-hidden="true" />

          {/* objetos */}
          {estado === 'jogando' &&
            j.objetos.map((o) => (
              <div
                key={o.id}
                className={`absolute flex items-center gap-1.5 px-2 text-xs font-semibold leading-tight ${
                  o.tipo === 'reuniao'
                    ? 'border border-[var(--color-tinta)] border-l-4 border-l-[var(--color-sinal)] bg-[#fbf8f1] text-[#1c1b19] shadow-[3px_3px_0_rgb(0_0_0/0.25)]'
                    : o.tipo === 'cuscuz'
                      ? 'rounded-full bg-[var(--color-tarja)] text-[var(--color-tinta)] shadow-[0_0_0_3px_rgb(255_210_31/0.35)]'
                      : 'rounded-full bg-[#7a4a1f] text-[#fff1d6] shadow-[0_0_0_3px_rgb(122_74_31/0.3)]'
                }`}
                style={{ left: o.x - o.w / 2, top: o.y, width: o.w, height: o.h }}
                aria-hidden="true"
              >
                {o.tipo === 'reuniao' ? (
                  <>
                    <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[var(--color-sinal)]" />
                    <span className="truncate">{o.texto}</span>
                  </>
                ) : (
                  <span className="mx-auto text-center">
                    {o.texto}
                    <span className="block text-[0.55rem] font-normal opacity-80">{BONUS[o.tipo].efeito}</span>
                  </span>
                )}
              </div>
            ))}

          {/* a Naira */}
          {(estado === 'jogando' || estado === 'vitoria') && (
            <motion.div
              className="absolute"
              style={{ left: j.x - JOGADOR / 2, bottom: ALTURA_CHAO, width: JOGADOR, height: JOGADOR }}
              animate={estado === 'vitoria' ? { x: (j.largura - 40) - j.x, opacity: 0, scale: 0.6 } : { x: 0, opacity: piscando ? [1, 0.25, 1] : 1 }}
              transition={estado === 'vitoria' ? { duration: 1.2, ease: 'easeIn' } : { duration: 0.25, repeat: piscando ? Infinity : 0 }}
              aria-hidden="true"
            >
              {comEscudo && <span className="pulso-anel absolute -inset-2 rounded-full border-4 border-[var(--color-tarja)]" />}
              <img
                src={FOTO_PRINCIPAL}
                alt=""
                draggable={false}
                className={`h-full w-full rounded-full object-cover ${comEscudo ? 'shadow-[0_0_0_4px_var(--color-tarja)]' : 'shadow-[0_0_0_3px_var(--color-tinta)]'}`}
              />
            </motion.div>
          )}

          {/* mensagens */}
          {estado === 'jogando' && (
            <p className="pointer-events-none absolute inset-x-4 top-3 text-center font-serif text-base italic md:text-lg" aria-live="polite">
              {mensagem}
            </p>
          )}

          {/* telas de início e fim */}
          <AnimatePresence>
            {estado !== 'jogando' && (
              <motion.div
                className="absolute inset-0 grid place-items-center bg-[var(--fundo)]/80 p-6 text-center backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: estado === 'vitoria' ? 1 : 0 }}
              >
                <div className="max-w-lg">
                  {estado === 'parado' && (
                    <>
                      <DoorOpen className="mx-auto h-10 w-10 text-[var(--destaque)]" aria-hidden="true" />
                      <p className="manchete mt-3 text-4xl md:text-5xl">Missão: sair às {saida}h</p>
                      <p className="mt-3 font-serif text-lg leading-snug text-[var(--texto-2)]">
                        Desvie dos convites de reunião. Pegue <strong>cuscuz</strong> para um escudo e <strong>rapadura</strong> para uma vida extra.
                        Use as setas (ou A e D), o mouse ou arraste o dedo.
                      </p>
                    </>
                  )}
                  {estado === 'vitoria' && (
                    <>
                      <p className="rotulo text-[var(--color-fase-normal)]">Missão cumprida</p>
                      <p className="manchete mt-2 text-5xl md:text-7xl">{RESULTADO.vitoria.titulo}</p>
                      <p className="mt-3 font-serif text-lg">{RESULTADO.vitoria.texto.replace('{hora}', `${saida}:00`)}</p>
                      <p className="rotulo numeros mt-2 text-[var(--texto-2)]">Reuniões desviadas: {j.desviadas}</p>
                    </>
                  )}
                  {estado === 'derrota' && (
                    <>
                      <p className="rotulo text-[var(--destaque)]">Hora extra</p>
                      <p className="manchete mt-2 text-5xl md:text-7xl">{RESULTADO.derrota.titulo}</p>
                      <p className="mt-3 font-serif text-lg">{RESULTADO.derrota.texto.replace('{x}', j.capturadoPor)}</p>
                      <p className="rotulo numeros mt-2 text-[var(--texto-2)]">
                        Chegou até {hora} · reuniões desviadas: {j.desviadas}
                      </p>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={iniciar}
                    className="mt-5 inline-flex items-center gap-2 bg-[var(--destaque)] px-6 py-3 font-semibold uppercase tracking-wide text-white [font-stretch:80%] active:scale-[0.98]"
                  >
                    {estado !== 'parado' && <RotateCcw className="h-4 w-4" aria-hidden="true" />}
                    {estado === 'parado' ? 'Começar a operação' : 'Tentar de novo'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* controles para toque */}
        <div className="grid grid-cols-2 border-t-2 border-[var(--texto)] md:hidden">
          {(['esquerda', 'direita'] as const).map((lado) => (
            <button
              key={lado}
              type="button"
              aria-label={lado === 'esquerda' ? 'Mover para a esquerda' : 'Mover para a direita'}
              className="flex items-center justify-center py-3 active:bg-[var(--fundo-2)]"
              onPointerDown={() => {
                jogo.current[lado] = true
                jogo.current.alvoX = null
              }}
              onPointerUp={() => (jogo.current[lado] = false)}
              onPointerLeave={() => (jogo.current[lado] = false)}
            >
              {lado === 'esquerda' ? <ChevronLeft className="h-6 w-6" /> : <ChevronRight className="h-6 w-6" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
