import { CabecalhoBloco } from '../ui/CabecalhoBloco'
import { Balao } from './Balao'
import { JogoBaiao } from './JogoBaiao'
import { Radio } from './Radio'
import { Quiz } from './Quiz'

/** Bloco 02 — as três brincadeiras do site original, reinventadas. */
export function Laboratorio() {
  return (
    <section aria-labelledby="bloco-laboratorio" className="mx-auto max-w-[1400px] px-4 py-16 md:px-8 md:py-24">
      <CabecalhoBloco
        id="bloco-laboratorio"
        numero="02"
        titulo="Laboratório ao vivo"
        chamada="Experimentos científicos conduzidos sem nenhum rigor, mas com muito entusiasmo."
        aSeguir="Operação Saída Limpa"
      />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr]">
        <Balao />
        <Radio />
        <div className="md:col-span-2">
          <JogoBaiao />
        </div>
        <div className="md:col-span-2">
          <Quiz />
        </div>
      </div>
    </section>
  )
}
