import { useState } from 'react'
import { proximoDiaUtil, useRelogio } from '../state/Relogio'
import { useEmissora } from '../state/Emissora'

/**
 * Painel de simulação — SÓ existe em `npm run dev`.
 * No build de produção ele nem é incluído (import condicional em App.tsx).
 * Também dá para abrir a página com ?sim=15 (faltam 15s para a saída).
 */
export default function DevPainel() {
  const { simular, simulando, agora } = useRelogio()
  const { abrirEncerramento, ativarUltra, acionarEmergencia } = useEmissora()
  const [aberto, setAberto] = useState(false)
  if (!simular) return null

  const antesDaSaida = (segundos: number) => {
    const d = proximoDiaUtil(new Date())
    d.setHours(d.getDay() === 5 ? 16 : 17, 0, 0, 0)
    simular(new Date(d.getTime() - segundos * 1000))
  }

  const sabado = () => {
    const d = new Date()
    d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7))
    d.setHours(11, 0, 0, 0)
    simular(d)
  }

  const opcoes: [string, () => void][] = [
    ['T-15s (encerramento)', () => antesDaSaida(15)],
    ['T-70s (último minuto)', () => antesDaSaida(70)],
    ['T-8min (emergência)', () => antesDaSaida(8 * 60)],
    ['T-25min (iminente)', () => antesDaSaida(25 * 60)],
    ['T-45min (expectativa)', () => antesDaSaida(45 * 60)],
    ['T-2h (atenção)', () => antesDaSaida(2 * 3600)],
    ['T-5h (normal)', () => antesDaSaida(5 * 3600)],
    ['Almoço (12h30)', () => antesDaSaida(4.5 * 3600)],
    ['Depois da saída', () => antesDaSaida(-600)],
    ['Sábado', sabado],
    [
      'Sexta 15h30 (sextou)',
      () => {
        const d = new Date()
        d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7))
        d.setHours(15, 30, 0, 0)
        simular(d)
      },
    ],
    ['Horário real', () => simular(null)],
    ['Abrir encerramento', abrirEncerramento],
    ['Modo ultra', ativarUltra],
    ['Emergência', acionarEmergencia],
  ]

  return (
    <div className="fixed bottom-14 right-3 z-[300] font-mono text-xs">
      {aberto && (
        <div className="mb-2 w-60 border-2 border-[#121110] bg-[#fffbe6] p-2 text-[#121110] shadow-lg">
          <p className="mb-1 font-bold">Simulador (dev)</p>
          <p className="mb-2 text-[10px]">{agora.toLocaleString('pt-BR')}</p>
          <div className="grid gap-1">
            {opcoes.map(([r, f]) => (
              <button key={r} type="button" onClick={f} className="border border-[#121110] px-2 py-1 text-left hover:bg-[#ffd21f]">
                {r}
              </button>
            ))}
          </div>
        </div>
      )}
      <button type="button" onClick={() => setAberto((v) => !v)} className={`ml-auto block px-2 py-1 font-bold ${simulando ? 'bg-[#e3241b] text-white' : 'bg-[#ffd21f] text-[#121110]'}`}>
        DEV {simulando ? '· simulando' : ''}
      </button>
    </div>
  )
}
