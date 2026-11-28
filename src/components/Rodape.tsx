import { useEmissora } from '../state/Emissora'
import { SeloNN } from './ui/Logo'

/** Rodapé: expediente da emissora. O "CAM 3" não é só decoração. */
export function Rodape() {
  const { abrirTerminal } = useEmissora()
  return (
    <footer className="bg-[var(--color-tinta)] pb-20 pt-14 text-[#f2eee6]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div>
          <div className="flex items-center gap-3">
            <SeloNN className="h-12 w-12" />
            <p className="manchete text-5xl">
              Naira <span className="text-[var(--color-sinal)]">News</span>
            </p>
          </div>
          <p className="mt-4 max-w-md font-serif text-lg italic text-white/70">
            Cobertura ininterrupta, todos os dias úteis, das 8h até a hora em que a Naira vai embora. Jornalismo de importância duvidosa desde a primeira
            vez que alguém perguntou que horas ela saía.
          </p>
        </div>
        <div>
          <p className="rotulo text-white/40">Expediente da emissora</p>
          <ul className="mt-3 space-y-1.5 text-sm text-white/75">
            <li>Segunda a quinta · até 17h</li>
            <li>Sexta-feira · até 16h (regime especial)</li>
            <li>Sábado e domingo · fora do ar</li>
          </ul>
        </div>
        <div>
          <p className="rotulo text-white/40">Aviso legal</p>
          <p className="mt-3 text-sm text-white/75">
            Todas as notícias, estatísticas e comunicados deste site são fictícios e humorísticos, exceto o contador, que é assustadoramente preciso.
            Feito com carinho para a Naira e para o setor.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-white/10 px-4 pt-6 md:px-8">
        <p className="rotulo text-[0.62rem] text-white/40">Canal 17 · Tchau, Naira! · v2</p>
        <div className="rotulo flex items-center gap-4 text-[0.62rem] text-white/30">
          <span>CAM 1</span>
          <span>CAM 2</span>
          {/* Entrada discreta para a central técnica */}
          <button type="button" onClick={abrirTerminal} className="text-white/30 transition-colors hover:text-[var(--color-tarja)]" aria-label="CAM 3">
            CAM 3
          </button>
        </div>
      </div>
    </footer>
  )
}
