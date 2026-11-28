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

## Publicando notícias reais (sem banco de dados)

As notícias de verdade ficam em `src/config/noticias.json`. Para publicar:

1. Abra **`/redacao`** no site (ex.: `https://seu-site.vercel.app/redacao`).
2. Escreva a notícia: a prévia mostra como ela vai aparecer. Clique em **Adicionar à edição**.
3. Clique em **Copiar arquivo** e depois em **Abrir no GitHub**. No editor, apague tudo, cole e faça o commit.
4. A Vercel republica o site em cerca de um minuto.

A notícia real mais recente (ou a marcada como manchete principal) abre a Primeira Página, com o selo
**Notícia real**, e também entra no ticker. Para o botão do GitHub funcionar, preencha `repositorio`
em `src/config/redacao.ts`. Sem o GitHub, use **Baixar noticias.json** e substitua o arquivo no projeto.

## Novas fotos da Naira

Coloque as imagens em `src/assets/naira/`. Elas entram sozinhas no estúdio (uma por câmera, e cutucar a
foto troca), no balão e no encerramento. Detalhes em `src/assets/naira/LEIA-ME.md`.

## Modo Rodeio (Confra Country)

Até a manhã seguinte à confra, o site entra no clima country: faixa no topo, bloco especial com contagem,
Laçômetro, locutor e kit da Naira, chapéu no logotipo e na vinheta. Data, horário e textos ficam em
`src/config/confra.ts` (ajuste `inicio` com o horário real da festa). Depois de `fim`, tudo some sozinho.

## Compartilhar e requerimentos

- Cada manchete da Primeira Página tem um botão **Compartilhar** que gera uma imagem 1080×1350 no estilo da
  emissora (no celular, abre direto o WhatsApp). O gerador fica em `src/lib/cartao.ts`.
- No bloco de comunicados, o **Requerimento de saída antecipada** gera um ofício carimbado e compartilhável.
  Motivos, pareceres e justificativas ficam em `src/config/requerimentos.ts`.

## Mais diversão

- **Caça à Naira:** de tempos em tempos uma carinha da Naira se esconde num bloco da página; 5 avistamentos
  desbloqueiam uma conquista. Ajustes em `src/components/overlays/CacaNaira.tsx`.
- **Naira Wrapped 2026:** retrospectiva pessoal em formato de stories (bloco no fim da página ou comando
  `wrapped` no terminal). Os dados ficam só no navegador de cada pessoa (`src/lib/estatisticasPessoais.ts`).
- **Regime Especial de Sexta-feira:** às sextas, das 15h até a saída, faixa própria, manchetes e atalho para o
  forró (`src/config/sextou.ts`).
- **Quiz "Quem disse: Naira ou Comitê?":** no Laboratório. Para adicionar frases reais da Naira, inclua em
  `FRASES_NAIRA` em `src/config/quiz.ts`. Trechos entre `[[ ]]` aparecem censurados (use marcadores `•`, não o palavrão).
- **Previsão do tempo (Bloco 5,5):** mapa do setor com o "clima" de cada zona conforme o Nairômetro
  (`src/config/previsao.ts`).

## Músicas

As composições ficam em `src/config/musicas.ts`, inclusive a **letra do Xote da Saída**, em notação simples
(sílabas separadas por hífen + graus da escala). O sintetizador está em `src/lib/sintetizador.ts`.

## Simulando o grande momento (só em desenvolvimento)

- Botão **DEV** no canto inferior direito: pula para qualquer fase, sábado, depois da saída, abre o encerramento etc.
- Ou pela URL: `http://localhost:5173/?sim=15` → faltam 15 segundos para a saída.

O simulador **não entra no build de produção** (`import.meta.env.DEV` + import dinâmico).

## Notas

- Som desligado por padrão (botão no cabeçalho). A rádio só toca quando alguém aperta play.
- O **Baião das 17h** e o **Xote da Saída** são composições originais sintetizadas em tempo real:
  zabumba, triângulo, sanfona e, no xote, uma voz sintetizada com karaokê na tela.
- O favicon é desenhado ao vivo (`src/hooks/useFaviconAoVivo.ts`) e mostra o tempo restante; `public/favicon.svg` é só o fallback.
- `prefers-reduced-motion` é respeitado (Motion `reducedMotion="user"` + CSS).
- Progresso de conquistas, recorde do baião e explosões ficam no `localStorage` do navegador.
- A vinheta de abertura aparece no máximo uma vez por dia.
- Os segredos estão listados em `SEGREDOS.md` — não espalhe.
