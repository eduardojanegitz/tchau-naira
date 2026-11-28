import { Music, PartyPopper } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FRASES_SEXTOU, SEXTOU } from '../config/sextou'
import { sortear } from '../lib/aleatorio'
import { descreverRestante } from '../lib/tempo'
import { useEmissora } from '../state/Emissora'
import { useRelogio } from '../state/Relogio'

/** Sexta-feira, a partir das 15h e até a saída: o site entra em regime especial. */
export function useSextou() {
  const { agora, situacao } = useRelogio()
  return agora.getDay() === 5 && agora.getHours() >= SEXTOU.aPartirDaHora && situacao.tipo === 'contando'
}

export function FaixaSextou() {
  const ativo = useSextou()
  const { situacao } = useRelogio()
  const { desbloquear, sintonizar, radioTocando } = useEmissora()
  const [frase] = useState(() => sortear(FRASES_SEXTOU))

  useEffect(() => {
    if (ativo) desbloquear('sextou')
  }, [ativo, desbloquear])

  if (!ativo || situacao.tipo !== 'contando') return null

  return (
    <div className="listras-perigo border-b-2 border-[var(--texto)] p-1.5">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-4 gap-y-2 bg-[var(--color-tinta)] px-4 py-2.5 text-[#f2eee6] md:px-6">
        <PartyPopper className="h-5 w-5 shrink-0 text-[var(--color-tarja)]" aria-hidden="true" />
        <p className="manchete-media text-lg text-[var(--color-tarja)] md:text-xl">{SEXTOU.titulo}</p>
        <p className="min-w-0 flex-1 text-sm">
          {frase} Faltam <strong>{descreverRestante(situacao.restanteMs)}</strong>.
        </p>
        {!radioTocando && (
          <button
            type="button"
            onClick={() => sintonizar('forrozin')}
            className="flex shrink-0 items-center gap-1.5 bg-[var(--color-tarja)] px-3 py-1.5 text-sm font-semibold uppercase text-[var(--color-tinta)] [font-stretch:80%]"
          >
            <Music className="h-4 w-4" aria-hidden="true" /> Tocar o forró do sextou
          </button>
        )}
      </div>
    </div>
  )
}
