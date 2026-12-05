# Efeitos de sensação (juicy)

Tudo vive em `src/game/juicy/`. A regra de projeto é a mesma para todos: **só apresentação**. Nenhum efeito muda fórmula de dano,
tempo de golpe, vida, XP ou balanço; os dados mostrados são os reais do jogo; o MODO LEVE (Opções) simplifica as partículas; e cada
efeito é uma **função pura do tempo** (`ease.ts` tem as curvas), então não há animações concorrentes para cancelar: o loop da luta
(ou o relógio próprio da cutscene) só avança o tempo e os componentes desenham. A pausa já para o loop da luta.

| Efeito | Lógica (pura) | Desenho | Onde liga |
| --- | --- | --- | --- |
| Combo (12 estilos, Opções) | `comboManager.ts` | `ComboCounter.tsx` | `BattleScreen` (`confirmCombo`, `stepCombo`) |
| Vida suave (Smooth Drain) | `smoothBar.ts` | barra do `HealthBlock` | `BattleScreen` (`stepDrain`, logo após a pausa) |
| Level Up | `levelUpSequence.ts` | `LevelUpJuice.tsx` | `CodeCutscenePlayer` (cena `subiu_de_nivel`) |
| Vitória | `victorySequence.ts` | `VictoryFx.tsx` | tela de fim de partida da luta |
| Ultimate | `ultimateJuice.ts` | `UltimateFx.tsx` | `BattleScreen` (`confirmHit`, `stepUltimate`) |
| Número de dano | `combatFx.ts` (`displayDamage`) | `BattleScreen` | já existia; agora em escala RPG |

## Combo
Conta golpes confirmados do jogador; some se o jogador apanha, o tempo (1 s) acaba ou o round termina. Cada número entra com pulo
de escala, brilho, tremor e cor por nível (creme, dourado, laranja). 12 presets (Opções > Efeito de combo, 0 = desligado).

## Vida suave
A barra desenhada anda até a vida real em 0,75 s (ease out, interrompível: um alvo novo parte de onde a barra está). A cor continua
vindo da vida real e a barra nunca escreve na vida.

## Level Up
`playerState.addXp` registra os dados reais (`LevelUpInfo`: nível, pontos de status e XP antes e depois) e a tela do mundo os entrega
(`takeLevelUpInfo` -> `levelUpScene.setLevelUpInfo`). A cena dura 7,6 s: barra de XP enchendo, pulsação, pausa, explosão com onda
de choque e tremor, "LEVEL UP!" a 180% -> 100%, três recompensas entrando uma a uma e números subindo do valor antigo ao novo. Subir
mais de um nível antes do aviso parte do primeiro nível. Cena repetida sem aviso novo usa o estado atual do jogador.

## Vitória
Ordem fixa: confirmar, giro (squash/stretch, 360 graus), banner "VITÓRIA!" (240% -> 100% em 0,1 s, tremor até 6 px), confete (36) e
fogos (12 por explosão a cada 0,12 s), estrelas (0,12 s entre elas), raios de luz (10, giram) e a tela final com os botões. A vitória
é processada uma vez por partida. **Estrelas pelo resultado real**: 1 por vencer; 2 se não perdeu round OU terminou com 50% ou mais
de vida; 3 se as duas coisas. No Versus entre duas pessoas, o efeito vai para quem ganhou.

## Ultimate
Carga durante os 300 ms de startup que já existem (cenário escurece, energia converge no personagem); impacto só se acertou de
verdade (não bloqueado, com dano): flash branco, 2 ondas de choque, zoom, tremor forte, "ULTIMATE!", faíscas extras, número maior e
dois baques de som e vibração.

## Juice da luta (Parte 6)
Tudo é apresentação, calculado por funções puras do tempo em `src/game/juicy/fightJuice.ts` e desenhado por `FightJuiceFx.tsx`.
A única coisa que toca a simulação é a **escala de tempo do quadro** (`TimeScaler`): o loop recebe `realDt`, calcula `dt = realDt * escala`
e, com escala 0 (hit-stop), só redesenha. Fórmulas de dano, vida e energia não mudam.
- **Hit-stop** em golpe forte (curto), crítico e ultimate (mais longo); golpe comum e bloqueio não congelam. Teto de 140 ms acumulados.
- **Câmera lenta** no nocaute: mais longa e mais lenta se for o round final da partida. O fim do round conta em tempo real.
- **Câmera dinâmica**: leve aproximação no ponto do golpe forte/crítico/ultimate e aproximação no derrubado no nocaute.
- **Poeira** no pouso e na arrancada, **faíscas** no bloqueio, **sombra** sob cada lutador (encolhe e esmaece no pulo).
- **Letreiro**: "ROUND n", "ROUND FINAL" (vermelho, quando os dois estão a um round de vencer) e "LUTE!" que estoura com clarão.
- **Quase KO** (vida do jogador até 20%): borda vermelha pulsando, barra de vida tremendo e vibração leve em batida de coração.
- **Palavras de combo** nos marcos 5, 10, 20, 30 e 50 (BOM! a LENDÁRIO!) em 5 línguas, lendo o contador de combo que a tela já mostra.
- **Ultimate pronto**: barra de energia pulsa e brilha, com som e vibração uma vez ao encher.
- **Ultimate por personagem**: paleta própria (brilho, núcleo, anéis, texto, explosão) para os 18 e **pose de carga** própria
  (agacha, sobe, expande ou treme) durante os 300 ms de startup que já existem.
- **MODO LEVE** reduz tudo pela metade e simplifica partículas. A opção separada de reduzir tremor e clarão chega na Parte 8 (`reduce`).
- **Contador de diamantes fixo** (`src/game/hud/`): cápsula azul no canto superior direito de todas as telas, menos luta, tutorial, mapa da
  história (que mantém o contador de sempre, intocado), cinemáticas, final e editor de controles.

## Juice do mundo e da interface (Parte 7)
Também só apresentação: funções puras do tempo em `src/game/juicy/worldJuice.ts`, estado de efeitos em `worldFxStore.ts` (laço de 33 ms que
liga só enquanto há efeito na tela e para sozinho) e desenho em `WorldJuiceFx.tsx`. Nada altera ganho, preço, XP ou dano; os números mostrados
são os reais que a tela já calculava. MODO LEVE simplifica (menos partículas, sem brilho).
- **Números flutuantes** no mundo (moedas, diamantes, XP, cura) sobem do ponto do item e esmaecem.
- **Faixa dourada de missão completa** com recompensas reais e brilho passando.
- **Baú**: abertura com cor da raridade do item que saiu.
- **Compra e equipar**: ícone voa do botão até o contador (loja, inventário, seleção de lutadores).
- **Contadores rolantes** de diamantes, moedas e XP (a soma sobe em vez de trocar de uma vez).
- **Abertura de chefe**: nome entra da esquerda, título sobe e a barra de vida enche até a vida real.
- **Vitória**: critérios das 3 estrelas com os números reais da luta, no canto superior esquerdo (não cobre REVANCHE nem MENU, testado em 844x390);
  botão REVANCHE respira e brilha, com a sequência de vitórias do campeão acima dele.
- **Botões do menu** com resposta ao toque (afunda e som). **Aviso de conquista** em fila, no canto superior direito, sem cobrir o banner de vitória.
- **Fora desta parte**: transições de cena (a pilha já usa `fade`; transição própria por rota fica para depois).

## Parte 8: acessibilidade, treino, tutorial, replay e ranking
- **REDUZIR TREMOR E CLARÃO** (Opções > Jogo, `settings.reduceFx`, independente do MODO LEVE). `juicy/reduceFx.ts` acalma o que as camadas desenham:
  sem tremor de tela, sem clarão branco forte (o do golpe fica em 22%), sem zoom do ultimate, sem câmera e sem hit-stop (já lidos por `reduce`
  em `fightJuice.ts`/`worldJuice.ts`), e o relâmpago do mundo não pisca. O número do combo e o resultado da luta não mudam.
- **Tutorial da primeira luta** (`training/fightTutorial.ts`): 6 dicas (mover, pular, FLASH, escudo, FORTE, AURA) na luta livre contra a CPU e no
  treino. Cada uma avança quando o lutador REALMENTE faz a ação (lida do estado, qualquer controle). Só orienta: dá para pular, desliga sozinho ao
  concluir e se religa em Opções > Jogo > DICAS DA LUTA. Jogador antigo (arquivo de opções já existente) não recebe sozinho.
- **Modo treino** (`training/trainingLog.ts`, `TrainingFx.tsx`): painel no canto superior esquerdo com os 3 golpes mais novos (tipo, dano mostrado,
  CRÍTICO/BLOQUEADO, combo) e 5 totais (soma, acertos, maior, sequência, sofrido), com ZERAR. Só leitura da confirmação de golpe.
- **Replay do golpe final** (`training/replayBuffer.ts`): guarda os últimos 2,2 s reais (posição e pose dos dois lutadores), pára de gravar 0,7 s depois do
  nocaute e reproduz a 0,5x sobre a luta já decidida, sem rodar a simulação; ao acabar (ou PULAR) o estado final volta. Botão VER REPLAY na vitória do VERSUS.
- **Ranking local do VERSUS** (`versus/versusRankingRules.ts`, `versusRankingState.ts`, tela `VersusRankingScreen`): vitórias, derrotas, vitórias
  perfeitas e aproveitamento por lutador, maior sequência, vitória mais rápida e últimas partidas. Só neste aparelho; contra a CPU conta só o lado
  humano; treino, história, chefe e torre ficam de fora. Acesso: VERSUS > CLASSIFICAÇÃO.
- **Dica de dificuldade** (`versus/adaptiveHint.ts`): 3 derrotas seguidas no nível sugerem o de baixo; 4 vitórias, o de cima. Só sugere (toque do jogador);
  aparece ao escolher a dificuldade e no fim da luta contra a CPU. Nunca troca o nível sozinha.
- **Vitória sem poluição** (844x390 e 1280x720): somem barras de vida, cronômetro, pontos de round, combo e aviso enquanto a vitória está na tela (voltam no
  replay); os critérios das estrelas viram UMA linha dentro da coluna e só quando falta estrela; "X VENCEU A LUTA!" não repete a faixa contra a CPU; o aviso
  de conquista no canto mostra só título e prêmio.

## Número de dano
Cada ponto de vida tirado de verdade aparece como 10 (um golpe de 13 mostra 130), no máximo 999 (`displayDamage`). O tamanho do texto
cresce com o dano e o tipo de golpe (30 a 104 px). Quanto mais força, crítico ou ultimate, maior o número.

## Botão de pause
No mundo fica no centro do alto da tela. Na luta ele é deslocado (`BATTLE_PAUSE_OFFSET` em `controlsLayout.ts`) para a direita do
cronômetro, sem mexer no layout salvo em "Editar controles".

## Limites conhecidos
Nada disso foi medido em aparelho (desempenho das partículas, vibração e sons precisam de teste manual, veja `docs/APK_CHECKLIST.md`).
Um aviso de conquista pode cobrir o topo do banner de vitória por alguns segundos.
