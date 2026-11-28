# Tchau, Naira! · Naira News

Cobertura ao vivo, ininterrupta e absolutamente desproporcional do fim do expediente da Naira.
Versão 2 do [naira-timer](https://naira-timer.vercel.app/), reconstruída como um canal de notícias 24h.

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # checa tipos + gera dist/
```

Deploy: importe a pasta na Vercel (preset **Vite** é detectado sozinho; saída `dist`).

## Regras do contador (iguais às do original)

| Dia | Saída |
| --- | --- |
| Segunda a quinta | 17:00 |
| Sexta | 16:00 |
| Sábado e domingo | sem contagem |

Horário local do navegador. Configuração em `src/config/expediente.ts`;
o cálculo fica em `src/lib/tempo.ts` (`calcularSituacao`).

## Onde mexer no conteúdo

Tudo que é texto ou brincadeira mora em `src/config/`:

| Arquivo | O que tem |
| --- | --- |
| `originais.ts` | Frases, mensagens do balão e do baião herdadas do site original + regras dos jogos |
| `fases.ts` | Estados do Nairômetro (limites em minutos, nomes, cores, descrições) |
| `manchetes.ts` | Manchetes gerais, por fase, de almoço, plantões e do modo secreto |
| `comunicados.ts` | Comunicados oficiais carimbados |
| `linhaDoTempo.ts` | Eventos fictícios da linha do tempo |
| `emergencia.ts` | Etapas do botão "NÃO PRESSIONE" e desfechos |
| `encerramento.ts` | Textos do grande momento e créditos finais |
| `conquistas.ts` | Conquistas (as `secreta: true` ficam ocultas até desbloquear) |
| `terminal.ts` | Comandos da central técnica |
| `radio.ts` | Estações da Rádio Piripiri FM e o andamento (BPM) do Baião das 17h por fase |
| `saidaLimpa.ts` | Convites, bônus, frases e regras do jogo Operação Saída Limpa |
| `ultraSecreto.ts` | Arquivos confidenciais |
| `vinheta.ts` | Mensagens da vinheta de entrada |

## Simulando o grande momento (só em desenvolvimento)

- Botão **DEV** no canto inferior direito: pula para qualquer fase, sábado, depois da saída, abre o encerramento etc.
- Ou pela URL: `http://localhost:5173/?sim=15` → faltam 15 segundos para a saída.

O simulador **não entra no build de produção** (`import.meta.env.DEV` + import dinâmico).

## Notas

- Som desligado por padrão (botão no cabeçalho). A rádio só toca quando alguém aperta play.
- O **Baião das 17h** é uma composição original sintetizada em tempo real (`src/lib/baiaoSintetizado.ts`):
  zabumba, triângulo e sanfona em sol mixolídio. A melodia e os acordes ficam nas constantes `MELODIA` e `ACORDES`.
- O favicon é desenhado ao vivo (`src/hooks/useFaviconAoVivo.ts`) e mostra o tempo restante; `public/favicon.svg` é só o fallback.
- `prefers-reduced-motion` é respeitado (Motion `reducedMotion="user"` + CSS).
- Progresso de conquistas, recorde do baião e explosões ficam no `localStorage` do navegador.
- A vinheta de abertura aparece no máximo uma vez por dia.
- Os segredos estão listados em `SEGREDOS.md` — não espalhe.
