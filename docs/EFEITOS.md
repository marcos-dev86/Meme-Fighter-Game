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

## Número de dano
Cada ponto de vida tirado de verdade aparece como 10 (um golpe de 13 mostra 130), no máximo 999 (`displayDamage`). O tamanho do texto
cresce com o dano e o tipo de golpe (30 a 104 px). Quanto mais força, crítico ou ultimate, maior o número.

## Botão de pause
No mundo fica no centro do alto da tela. Na luta ele é deslocado (`BATTLE_PAUSE_OFFSET` em `controlsLayout.ts`) para a direita do
cronômetro, sem mexer no layout salvo em "Editar controles".

## Limites conhecidos
Nada disso foi medido em aparelho (desempenho das partículas, vibração e sons precisam de teste manual, veja `docs/APK_CHECKLIST.md`).
Um aviso de conquista pode cobrir o topo do banner de vitória por alguns segundos.
