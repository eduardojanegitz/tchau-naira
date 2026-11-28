import { motion, useReducedMotion } from 'motion/react'
import { TODAS_AS_FASES } from '../config/fases'
import { useEmissora } from '../state/Emissora'
import { useRelogio } from '../state/Relogio'

const R = 86
const CX = 100
const CY = 100
const SEGMENTOS = TODAS_AS_FASES.length

function polar(anguloGraus: number, raio = R) {
  const a = ((anguloGraus - 180) * Math.PI) / 180
  return [CX + raio * Math.cos(a), CY + raio * Math.sin(a)]
}

function arco(de: number, ate: number, raio = R) {
  const [x1, y1] = polar(de, raio)
  const [x2, y2] = polar(ate, raio)
  return `M ${x1} ${y1} A ${raio} ${raio} 0 0 1 ${x2} ${y2}`
}

/** Medidor semicircular do estado da operação. */
export function Nairometro() {
  const { fase } = useRelogio()
  const { emergenciaAtiva } = useEmissora()
  const reduzir = useReducedMotion()
  const passo = 180 / SEGMENTOS
  const angulo = -90 + (fase.nivel + 0.5) * passo
  const tremor = reduzir ? 0 : fase.tremor

  return (
    <figure className="w-full" aria-labelledby="nairometro-legenda">
      <div className="flex items-baseline justify-between">
        <p className="rotulo text-[var(--texto-2)]">Nairômetro</p>
        <p className="rotulo text-[var(--texto-2)]">
          Nível <span className="numeros text-[var(--texto)]">{fase.id === 'folga' ? '—' : fase.nivel}</span>/5
        </p>
      </div>

      <svg viewBox="0 0 200 116" className="mt-1 w-full" role="img" aria-label={`Nairômetro: ${fase.nome}`}>
        {TODAS_AS_FASES.map((f, i) => (
          <path
            key={f.id}
            d={arco(i * passo + 1.5, (i + 1) * passo - 1.5)}
            fill="none"
            stroke={f.cor}
            strokeWidth={f.id === fase.id ? 14 : 8}
            opacity={f.id === fase.id ? 1 : 0.28}
            style={{ transition: 'all .6s ease' }}
          />
        ))}
        {Array.from({ length: 31 }, (_, i) => {
          const [x1, y1] = polar(i * 6, R - 13)
          const [x2, y2] = polar(i * 6, R - (i % 5 === 0 ? 21 : 17))
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--texto-2)" strokeWidth={i % 5 === 0 ? 1.2 : 0.6} />
        })}
        <motion.g
          // o motion usa transform-box: fill-box em SVG → origem na base da agulha
          style={{ originX: 0.5, originY: 1 }}
          animate={
            emergenciaAtiva && !reduzir
              ? { rotate: [-80, 85, -60, 90, -88, 70] }
              : { rotate: tremor ? [angulo - tremor, angulo + tremor, angulo - tremor * 0.4] : angulo }
          }
          transition={
            emergenciaAtiva && !reduzir
              ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
              : tremor
                ? { duration: Math.max(0.25, 1.6 / tremor), repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
                : { type: 'spring', stiffness: 60, damping: 12 }
          }
        >
          <path d={`M ${CX - 3} ${CY} L ${CX} ${CY - R + 8} L ${CX + 3} ${CY} Z`} fill="var(--texto)" />
        </motion.g>
        <circle cx={CX} cy={CY} r="7" fill="var(--texto)" />
        <circle cx={CX} cy={CY} r="2.5" fill="var(--color-tarja)" />
      </svg>

      <figcaption id="nairometro-legenda" className="-mt-1">
        <p className="manchete-media text-2xl" style={{ color: fase.cor }}>
          {emergenciaAtiva ? 'Pane total' : fase.nome}
        </p>
        <p className="mt-1.5 font-serif text-[0.95rem] leading-snug text-[var(--texto-2)]">
          {emergenciaAtiva ? 'O ponteiro perdeu o controle. Ninguém sabe o que ele está medindo agora.' : fase.descricao}
        </p>
      </figcaption>
    </figure>
  )
}
