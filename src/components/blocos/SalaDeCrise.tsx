import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useEmissora } from '../../state/Emissora'
import { sons } from '../../lib/som'
import { CabecalhoBloco } from '../ui/CabecalhoBloco'

/** Bloco 07 — o botão que diz para não ser apertado. Com tampa de segurança. */
export function SalaDeCrise() {
  const { acionarEmergencia, emergenciaAtiva, placar } = useEmissora()
  const reduzir = useReducedMotion()
  const [tampaAberta, setTampaAberta] = useState(false)
  const [agora, setAgora] = useState(Date.now())
  const emManutencao = placar.manutencaoAte > agora

  useEffect(() => {
    if (!emManutencao) return
    const t = window.setInterval(() => setAgora(Date.now()), 250)
    return () => clearInterval(t)
  }, [emManutencao])

  useEffect(() => {
    if (placar.manutencaoAte > Date.now()) setAgora(Date.now())
  }, [placar.manutencaoAte])

  // Depois do protocolo, a tampa fecha sozinha.
  useEffect(() => {
    if (!emergenciaAtiva) setTampaAberta(false)
  }, [emergenciaAtiva])

  const segundosManutencao = Math.ceil((placar.manutencaoAte - agora) / 1000)

  const pressionar = () => {
    if (emManutencao || emergenciaAtiva) return
    acionarEmergencia()
  }

  return (
    <section aria-labelledby="bloco-crise" className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
      <CabecalhoBloco
        id="bloco-crise"
        numero="07"
        titulo="Sala de crise"
        chamada="Equipamento de segurança instalado por exigência de ninguém. Está aqui para o caso de algo acontecer. Nada vai acontecer."
      />

      <div className="listras-perigo p-3 md:p-4">
        <div className="grid items-center gap-10 bg-[var(--color-tinta)] px-6 py-12 text-[#f2eee6] md:grid-cols-[1fr_auto] md:px-14 md:py-16">
          <div className="max-w-xl">
            <p className="rotulo text-[var(--color-tarja)]">Dispositivo 17-B · Uso restrito</p>
            <p className="manchete mt-3 text-[clamp(3.5rem,10vw,7rem)] text-[var(--color-sinal)]">Não pressione.</p>
            <p className="mt-4 font-serif text-xl leading-snug text-white/75">
              Este botão aciona o protocolo de emergência da operação Naira. Ele está protegido por uma tampa de segurança, por um aviso em letras
              garrafais e pelo bom senso de cada um.
            </p>
            <p className="rotulo mt-6 text-white/50">
              Pressionamentos indevidos nesta sessão: <span className="numeros text-base text-white">{placar.emergencias}</span>
            </p>
          </div>

          <div className="mx-auto flex flex-col items-center gap-5">
            <div className="relative h-60 w-60 [perspective:700px]">
              {/* base */}
              <div className="absolute inset-0 grid place-items-center border-4 border-[#3a3835] bg-[#1d1c1a]">
                <span className="rotulo absolute top-2 text-[0.55rem] text-white/40">Emergência</span>
                <motion.button
                  type="button"
                  onClick={pressionar}
                  disabled={!tampaAberta}
                  tabIndex={tampaAberta ? 0 : -1}
                  aria-label={emManutencao ? 'Botão em manutenção' : 'Botão de emergência. Não pressione.'}
                  whileTap={{ scale: 0.92, y: 4 }}
                  className="relative h-36 w-36 rounded-full bg-[var(--color-sinal)] shadow-[inset_0_-10px_0_rgb(0_0_0/0.28),0_8px_0_#6d0f09,0_14px_24px_rgb(0_0_0/0.5)] disabled:cursor-not-allowed"
                  animate={
                    tampaAberta && !emManutencao && !reduzir
                      ? { boxShadow: ['inset 0 -10px 0 rgb(0 0 0 / .28), 0 8px 0 #6d0f09, 0 0 0 0 rgb(227 36 27 / .6)', 'inset 0 -10px 0 rgb(0 0 0 / .28), 0 8px 0 #6d0f09, 0 0 0 22px rgb(227 36 27 / 0)'] }
                      : {}
                  }
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  <span className="manchete block text-xl leading-none text-white/95">
                    {emManutencao ? (
                      <>
                        Em
                        <br />
                        manutenção
                        <br />
                        <span className="numeros text-3xl">{segundosManutencao}s</span>
                      </>
                    ) : (
                      <>
                        Não
                        <br />
                        pressione
                      </>
                    )}
                  </span>
                </motion.button>
              </div>

              {/* tampa de acrílico */}
              <motion.button
                type="button"
                onClick={() => {
                  sons.clique()
                  setTampaAberta((v) => !v)
                }}
                aria-label={tampaAberta ? 'Fechar a tampa de segurança' : 'Abrir a tampa de segurança'}
                aria-expanded={tampaAberta}
                className="absolute inset-0 origin-top border-2 border-white/40 bg-[linear-gradient(135deg,rgb(255_255_255/0.22),rgb(255_255_255/0.05)_45%,rgb(255_255_255/0.14))]"
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateX: tampaAberta ? 112 : 0 }}
                transition={{ type: 'spring', stiffness: 140, damping: 16 }}
              >
                {!tampaAberta && (
                  <span className="rotulo absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[var(--color-tarja)] px-2 py-1 text-[0.6rem] text-[var(--color-tinta)]">
                    Levantar a tampa
                  </span>
                )}
              </motion.button>
            </div>
            <p className="rotulo h-4 text-center text-[0.65rem] text-white/50">
              {emergenciaAtiva ? 'Protocolo em andamento' : tampaAberta ? 'Tem certeza? Pense bem.' : 'Tampa de segurança fechada'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
