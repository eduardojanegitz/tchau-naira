import { AnimatePresence, MotionConfig } from 'motion/react'
import { lazy, Suspense, useCallback, useState } from 'react'
import { Cabecalho } from './components/Cabecalho'
import { Estudio } from './components/Estudio'
import { Rodape } from './components/Rodape'
import { Ticker } from './components/Ticker'
import { Comunicados } from './components/blocos/Comunicados'
import { Confidencial } from './components/blocos/Confidencial'
import { Estatisticas } from './components/blocos/Estatisticas'
import { Laboratorio } from './components/blocos/Laboratorio'
import { LinhaDoTempo } from './components/blocos/LinhaDoTempo'
import { Manchetes } from './components/blocos/Manchetes'
import { SalaDeCrise } from './components/blocos/SalaDeCrise'
import { SaidaLimpa } from './components/blocos/SaidaLimpa'
import { EspecialConfra, FaixaRodeio } from './components/blocos/EspecialConfra'
import { FaixaSextou } from './components/FaixaSextou'
import { Previsao } from './components/blocos/Previsao'
import { Wrapped } from './components/blocos/Wrapped'
import { CacaNaira } from './components/overlays/CacaNaira'
import { useFaviconAoVivo } from './hooks/useFaviconAoVivo'
import { Avisos } from './components/overlays/Avisos'
import { ContagemFinal } from './components/overlays/ContagemFinal'
import { Encerramento } from './components/overlays/Encerramento'
import { PainelConquistas } from './components/overlays/PainelConquistas'
import { Plantao } from './components/overlays/Plantao'
import { ProtocoloEmergencia } from './components/overlays/ProtocoloEmergencia'
import { Terminal } from './components/overlays/Terminal'
import { Vinheta } from './components/overlays/Vinheta'
import { useCobertura } from './hooks/useCobertura'
import { useEasterEggs } from './hooks/useEasterEggs'
import { gravar, ler } from './lib/armazenamento'
import { chaveDoDia } from './lib/tempo'
import { EmissoraProvider, useEmissora } from './state/Emissora'
import { RelogioProvider } from './state/Relogio'

// O simulador só entra no bundle de desenvolvimento.
const DevPainel = import.meta.env.DEV ? lazy(() => import('./components/DevPainel')) : null

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RelogioProvider>
        <EmissoraProvider>
          <Programacao />
        </EmissoraProvider>
      </RelogioProvider>
    </MotionConfig>
  )
}

function Programacao() {
  const { modoUltra, terminalAberto, encerramentoAberto } = useEmissora()
  const [vinheta, setVinheta] = useState(() => ler('vinheta', '') !== chaveDoDia(new Date()))
  const [conquistasAbertas, setConquistasAbertas] = useState(false)

  useCobertura()
  useEasterEggs()
  useFaviconAoVivo()

  const fimDaVinheta = useCallback(() => {
    gravar('vinheta', chaveDoDia(new Date()))
    setVinheta(false)
  }, [])

  const abrirConquistas = useCallback(() => setConquistasAbertas(true), [])
  const fecharConquistas = useCallback(() => setConquistasAbertas(false), [])

  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[300] focus:bg-[var(--color-tarja)] focus:px-3 focus:py-2 focus:text-[var(--color-tinta)]">
        Pular para o conteúdo
      </a>
      <Cabecalho aoAbrirConquistas={abrirConquistas} />

      <main id="conteudo">
        <FaixaRodeio />
        <FaixaSextou />
        <AnimatePresence>{modoUltra && <Confidencial key="ultra" />}</AnimatePresence>
        <Estudio />
        <EspecialConfra />
        <Manchetes />
        <Laboratorio />
        <SaidaLimpa />
        <Comunicados />
        <Estatisticas />
        <Previsao />
        <LinhaDoTempo />
        <SalaDeCrise />
        <Wrapped />
      </main>
      <Rodape />

      <Ticker />
      <Plantao pausado={vinheta || terminalAberto || encerramentoAberto || conquistasAbertas} />
      <Avisos />
      <CacaNaira pausado={vinheta || terminalAberto || encerramentoAberto || modoUltra} />
      <ProtocoloEmergencia />
      <PainelConquistas aberto={conquistasAbertas} aoFechar={fecharConquistas} />
      <Terminal />
      <ContagemFinal />
      <Encerramento />

      <AnimatePresence>{vinheta && <Vinheta key="vinheta" aoTerminar={fimDaVinheta} />}</AnimatePresence>

      {DevPainel && (
        <Suspense fallback={null}>
          <DevPainel />
        </Suspense>
      )}
    </>
  )
}
