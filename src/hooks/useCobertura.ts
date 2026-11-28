import { useEffect, useRef } from 'react'
import { formatarRelogio, partesDoTempo } from '../lib/tempo'
import { useEmissora } from '../state/Emissora'
import { atualizarEstatisticas, registrarVisita } from '../lib/estatisticasPessoais'
import { useRelogio } from '../state/Relogio'

const FISCAL_MS = 5 * 60_000
let visitaRegistrada = false // evita contar duas vezes no StrictMode

/**
 * Comportamentos ligados ao relógio:
 *  - título da aba com a contagem (e um apelo quando a aba fica oculta);
 *  - conquistas de tempo (audiência, fiscal, fim de semana, hora extra);
 *  - dispara o protocolo de encerramento quando a contagem zera com a página aberta.
 */
export function useCobertura() {
  const { agora, situacao } = useRelogio()
  const { desbloquear, abrirEncerramento } = useEmissora()
  const tipoAnterior = useRef(situacao.tipo)
  const inicio = useRef(Date.now())

  // Título da aba
  useEffect(() => {
    const oculto = document.visibilityState === 'hidden'
    if (situacao.tipo === 'contando') {
      const { h, m } = partesDoTempo(situacao.restanteMs)
      document.title = oculto ? `Volta! Ainda faltam ${h}h${String(m).padStart(2, '0')} · Naira News` : `${formatarRelogio(situacao.restanteMs)} · Tchau, Naira!`
    } else if (situacao.tipo === 'encerrado') {
      document.title = oculto ? 'Ela já foi. Pode ir também. · Naira News' : 'Missão cumprida · Tchau, Naira!'
    } else {
      document.title = 'Fim de semana · Naira News'
    }
  }, [agora, situacao])

  // Conquistas de tempo
  useEffect(() => {
    desbloquear('audiencia')
  }, [desbloquear])

  // Estatísticas pessoais (Naira Wrapped): uma visita por carregamento + tempo assistindo.
  useEffect(() => {
    if (!visitaRegistrada) {
      visitaRegistrada = true
      registrarVisita()
    }
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') atualizarEstatisticas((e) => ({ segundosAssistindo: e.segundosAssistindo + 10 }))
    }, 10_000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (situacao.tipo === 'fimDeSemana') desbloquear('procrastinacao')
    if (situacao.tipo === 'encerrado') desbloquear('horaExtra')
    if (Date.now() - inicio.current >= FISCAL_MS) desbloquear('fiscal')
  }, [agora, situacao.tipo, desbloquear])

  // O grande momento
  useEffect(() => {
    if (tipoAnterior.current === 'contando' && situacao.tipo === 'encerrado') abrirEncerramento()
    tipoAnterior.current = situacao.tipo
  }, [situacao.tipo, abrirEncerramento])
}
