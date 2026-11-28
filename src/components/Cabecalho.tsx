import { Award, Volume2, VolumeX } from 'lucide-react'
import { useRef, useState } from 'react'
import { CONQUISTAS } from '../config/conquistas'
import { formatarHora, dataPorExtenso } from '../lib/tempo'
import { useEmissora } from '../state/Emissora'
import { useRelogio } from '../state/Relogio'
import { Logo } from './ui/Logo'

/** Barra superior da emissora: selo, edição, relógio, AO VIVO, conquistas, som. */
export function Cabecalho({ aoAbrirConquistas }: { aoAbrirConquistas: () => void }) {
  const { agora, situacao } = useRelogio()
  const { somLigado, alternarSom, conquistas, desbloquear, avisar, modoUltra } = useEmissora()
  const [camera, setCamera] = useState(1)
  const cliquesAoVivo = useRef<number[]>([])

  const aoVivo = situacao.tipo === 'contando'
  const textoAoVivo = modoUltra ? 'Interceptado' : aoVivo ? 'Ao vivo' : situacao.tipo === 'encerrado' ? 'Reprise' : 'Fora do ar'

  // Easter egg: três cliques rápidos no "AO VIVO" trocam a câmera.
  const aoClicarAoVivo = () => {
    const t = Date.now()
    cliquesAoVivo.current = [...cliquesAoVivo.current.filter((x) => t - x < 1200), t]
    if (cliquesAoVivo.current.length >= 3) {
      cliquesAoVivo.current = []
      const prox = camera === 3 ? 1 : camera + 1
      setCamera(prox)
      document.dispatchEvent(new CustomEvent('troca-camera', { detail: prox }))
      avisar(
        {
          tipo: 'nota',
          chapeu: `Corte para câmera ${prox}`,
          titulo: ['Estúdio principal', 'Câmera escondida na copa', 'Drone sobrevoando o setor'][prox - 1],
        },
        3000,
      )
      desbloquear('camera')
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--linha)] bg-[var(--fundo)]/92 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-2.5 md:gap-6 md:px-8">
        <Logo />

        <div className="hidden min-w-0 flex-1 border-l border-[var(--linha)] pl-6 lg:block">
          <p className="rotulo truncate text-[var(--texto-2)]">Edição de {dataPorExtenso(agora)}</p>
          <p className="truncate font-serif text-sm italic text-[var(--texto-2)]">Jornalismo de importância duvidosa</p>
        </div>

        <div className="ml-auto flex items-center gap-2 md:gap-3">
          <span className="rotulo numeros hidden text-sm text-[var(--texto)] sm:inline" aria-label="Horário atual">
            {formatarHora(agora, true)}
          </span>

          <button
            type="button"
            onClick={aoClicarAoVivo}
            className={`rotulo flex items-center gap-1.5 whitespace-nowrap px-2 py-1 text-[0.68rem] font-medium ${
              aoVivo || modoUltra ? 'bg-[var(--destaque)] text-white' : 'bg-[var(--texto)] text-[var(--fundo)]'
            }`}
            aria-label={`${textoAoVivo}. Câmera ${camera}.`}
          >
            <span className="relative flex h-2 w-2">
              {(aoVivo || modoUltra) && <span className="pulso-anel absolute inset-0 rounded-full bg-white" />}
              <span className="relative h-2 w-2 rounded-full bg-white" />
            </span>
            {textoAoVivo}
          </button>

          <button
            type="button"
            onClick={aoAbrirConquistas}
            className="rotulo flex items-center gap-1 border border-[var(--linha)] px-1.5 py-1 text-[0.68rem] hover:border-[var(--texto)] sm:gap-1.5 sm:px-2"
            aria-label={`Conquistas: ${conquistas.size} de ${CONQUISTAS.length}`}
          >
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="numeros">
              {conquistas.size}/{CONQUISTAS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={alternarSom}
            className="flex h-7 w-7 items-center justify-center border border-[var(--linha)] hover:border-[var(--texto)]"
            aria-pressed={somLigado}
            aria-label={somLigado ? 'Desligar efeitos sonoros' : 'Ligar efeitos sonoros'}
            title={somLigado ? 'Som ligado' : 'Som desligado'}
          >
            {somLigado ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </header>
  )
}
