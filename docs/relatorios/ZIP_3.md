# ZIP 3: Boss Fight Cinematic

## Status
CONCLUÍDO na versão Web (Chromium 1280x720 e 844x390). Android e iOS não foram testados.

## Auditoria
Já existia e foi reaproveitado: fase `'intro'` da luta (relógio do loop, pausa e limpeza ao sair), `BossIntroPanel` e
`bossIntroFrame` (nome, título, barra de vida), `RoundAnnounce`/"LUTE!", câmera (`CameraKick`), tremor e partículas (`combatFx`),
música de chefe, painéis de vitória e derrota, `battleModes` (chefes do mundo, rival, torre) e a oferta de chefe no mundo
(`WorldScreen` → `/battle?bossId=`).

Faltava ou estava errado:
- Não havia cena de entrada: o chefe já aparecia em pé e a luta começava em 1,4 s.
- **Defeito real:** golpes, pulo, dash, aura e carga eram aceitos durante a abertura e saíam no "LUTE!". Valia para toda luta.
- Dois chefes de missão (Rei dos Cães e Guardião do Vulcão) entravam sem nenhuma apresentação de chefe.
- A vitória sobre chefe não dizia o nome do chefe.

## Implementações
- `bossCinematic.ts` (linha do tempo pura): tela preta que abre, faixas de cinema, chefe cai e amassa no chão, poeira e tremor no
  impacto (uma vez só), zoom na direção do chefe, nome + título + barra de vida, e HUD que entra no fim. 2,6 s no total.
- `BossCinematicFx.tsx`: só desenha (escurecimento do cenário, halo vermelho — dourado nos duelos amigáveis —, faixas, "TOQUE PARA PULAR").
- Roda dentro da fase `'intro'` que já existia, só no 1º round, antes de "ROUND 1 / LUTE!", com o relógio do loop: pausar congela,
  sair da tela descarta tudo, sem `setTimeout`/listeners novos. Rounds seguintes mantêm o painel antigo.
- Toque pula a cena (só depois de 350 ms, para o toque que abriu a luta não pular sem querer).
- Entrada bloqueada: `canCommand()` só libera golpes, pulo, dash, aura e carga com a luta rolando. Os botões nem aparecem na cena.
- REDUZIR TREMOR E CLARÃO: cena calma e curta (1,6 s), sem queda, zoom ou tremor. MODO LEVE: sem halo e com menos poeira.
- Chefes de missão (`battleModes`): `storyBoss` dá cena, música e nome; prêmios e fluxo da missão seguem os da missão. O cerco do
  acampamento continua contra orcs.
- Nome do chefe passa por `trStory()`; a derrota para chefe de missão diz o nome do chefe; a vitória mostra "CHEFE DERROTADO! + nome".
- Nome longo (ex.: "Guardião do Vulcão") usa fonte menor no painel.
- Texto novo: `boss_cine_skip` nos 5 idiomas (en/es/fr/ja sem revisão nativa).

## Arquivos
Criados: `src/game/juicy/bossCinematic.ts`, `src/game/juicy/BossCinematicFx.tsx`, `src/game/i18n/stringsBossCine.ts`,
`tests/unit/combate/cena-de-chefe.test.mjs`, `tests/e2e/combate/cena-de-chefe.e2e.mjs`, este relatório e as capturas em `docs/relatorios/zip-3/`.
Modificados: `src/screens/BattleScreen.tsx`, `src/game/battle/battleModes.ts`, `src/game/juicy/WorldJuiceFx.tsx` (nome longo),
`src/game/i18n/extraStrings.ts`, `docs/TESTES.md`. Nenhum teste existente foi alterado.

Depende das Partes anteriores (`tests/e2e/_support/serve.mjs`, da Parte 9).

## Integração
Mesma tela de batalha de todos os modos. Entram com cena: chefes do mundo, rival, chefe de andar da torre, chefe final e os dois
chefes de missão. Não entram: luta livre, VS, treino, andar comum da torre, ondas do cerco.

## Testes
- `npx tsc --noEmit`: aprovado. `npm run check:i18n`: 0 problemas. `npm test`: tudo passou (14 testes novos).
- Durante a integração 3 testes antigos quebraram com a minha mudança; o código foi ajustado e eles voltaram a passar sem edição.
- Navegador, 22/22 (rodado duas vezes seguidas): cena abre e termina; HUD e controles ocultos durante ela; pular (cedo não pula,
  depois pula); pausar congela e retoma; sair no meio sem erros; reentrada; luta comum sem cena; REDUZIR TREMOR mais curto;
  Rei dos Cães e Guardião do Vulcão; celular horizontal; derrota com nome do chefe e painel final; vitória real com os botões.
- O teste achou e eu corrigi: painel do nome saía fora da tela em 844x390 (agora em coordenadas da tela).

## Pendências e limitações
- Ataque bloqueado durante a cena está coberto por leitura do código e porque os botões não existem na cena; não há medição
  de dano durante ela no navegador.
- O teste abre `/battle` pela URL (como o mundo faz); a ida pelo clique no chefe dentro do mundo não foi automatizada.
- Rounds 2 e 3 de chefe usam o painel antigo, sem a cena completa (decisão de projeto).
- Preexistente, não alterado: carregar `/battle` direto pela URL gera o aviso de hidratação (React #418) e o texto de dica
  fica sobre os botões em telas pequenas.
- Câmera e queda não foram vistas em aparelho; desempenho em celular fraco não medido.
