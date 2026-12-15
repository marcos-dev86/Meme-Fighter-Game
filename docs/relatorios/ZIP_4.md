# ZIP 4: Coin Counter Juicy

## Status
CONCLUÍDO na versão Web (Chromium 1280x720 e 740x360). Android e iOS não foram testados.

## Auditoria
Fonte única do saldo: `playerState.coins` (`addCoins`, `spendCoins`, `getCoins`, `usePlayerState`), salvo no slot do mundo. Todo ganho
(inimigo, baú, missão, câmbio, cassino) e todo gasto (lojas, balsa, costureira) passam por ali.

Já existia (Parte 7) e foi reaproveitado: número que rola até o valor real (`useRollingNumber`/`RollingText`, cor dourada subindo e
vermelha descendo), cápsula do HUD (`CurrencyPill`) como destino dos ícones que voam e pulinho quando um chega, respeito a MODO LEVE
e REDUZIR TREMOR.

Faltava:
- Mostrar de quanto foi a mudança ("+25", "−30") e um destaque temporário no contador.
- Várias telas mostravam o saldo parado, sem rolar: cassino, balsa, inventário, loja de roupas e o câmbio de diamantes.
- Somar mudanças seguidas num aviso só, sem repetir ou empilhar.

## Implementações
- `coinFx.ts` (puro): `nextDelta` compara dois valores REAIS do saldo. A primeira leitura nunca vira aviso (abrir a tela ou carregar o
  save não é ganho); valor igual não cria aviso; mudanças dentro de 1,5 s somam; se o saldo volta ao ponto inicial o aviso some.
  O aviso dura 1,7 s e some com fade. `deltaFrame` dá pulo, subida e brilho; no MODO LEVE e no REDUZIR TREMOR só aparece e some.
- `CoinDelta.tsx`: `CoinDeltaChip` (aviso ao lado, posição absoluta, não empurra nada), `CoinGlow` (contorno dourado ao ganhar,
  vermelho ao gastar) e `CoinBalance` (saldo que rola + aviso). Um timer por aviso, limpo ao trocar de valor e ao sair da tela.
- Ligado em: cápsula do HUD (moedas e diamantes), loja (junto do `RollingText` que já havia), cassino, balsa, inventário,
  loja de roupas e câmbio de diamantes. Todos leem o mesmo saldo da tela, nenhum guarda saldo próprio.
- Identidade: dourado para ganho, vermelho para gasto, as mesmas cores do número que rola.

## Arquivos
Criados: `src/game/juicy/coinFx.ts`, `src/game/juicy/CoinDelta.tsx`, `tests/unit/hud/contador-de-moedas.test.mjs`,
`tests/e2e/hud/contador-de-moedas.e2e.mjs`, este relatório e as capturas em `docs/relatorios/zip-4/`.
Modificados: `src/game/hud/StoryHudParts.tsx`, `src/game/world/ShopOverlay.tsx`, `src/game/world/CasinoOverlay.tsx`,
`src/game/world/FerryOverlay.tsx`, `src/game/menu/CosmeticBrowser.tsx`, `src/screens/InventoryScreen.tsx`,
`src/game/menu/PauseMenu.tsx`, `docs/TESTES.md`. Nenhum teste existente foi alterado. Sem texto novo, então sem mudança no i18n.

Depende dos ZIPs anteriores (`tests/e2e/_support/serve.mjs`, da Parte 9; `shop-coins` e o botão de compra, do ZIP 2).

## Integração
O valor vem do mesmo `usePlayerState()` que cada tela já lia; a economia, as compras (`purchaseItem` etc.) e o salvamento não foram
tocados. O HUD do mundo só aparece fora das casas e lojas; dentro da loja vale o contador da própria loja.

## Testes
- `npx tsc --noEmit`: aprovado. `npm run check:i18n`: 0 problemas. `npm test`: tudo passou (16 testes novos, incluindo gasto e ganho
  com o `playerState` e `shopPurchases` reais, compra recusada sem aviso e bônus de mochila).
- Navegador, 26/26: saldo do save no HUD sem "+N" falso; ganho de câmbio (+100, +200 somados) no câmbio e no HUD com destaque; aviso
  some sozinho; saldo rola até o real; HUD = economia = save (autosave) = depois de recarregar; gasto na loja (−21, depois −70
  somados); aviso novo depois da pausa; 740x360 sem sair da tela; sem erro de JavaScript.
- A bateria de compras do ZIP 2 (15/15) foi rodada de novo e continua passando.
- Achado do teste: o aviso do HUD ficava por cima do ícone da moeda; afastei (`gap`).

## Pendências e limitações
- Ganhos que acontecem com a tela do contador fechada (ex.: dentro de uma casa) aparecem no HUD só como número já atualizado, sem aviso.
- Pontos de poder e de habilidade não são moeda e ficaram de fora; o texto de respec na árvore de habilidades segue estático.
- Mensagens soltas de recompensa nos mergulhos ("+N") continuam sendo texto, não contador.
- Cassino: o saldo agora rola; a mensagem de resultado da rodada não foi alterada.
- Nada medido em aparelho (Android/iOS); a animação usa o intervalo de 33 ms que a Parte 7 já usava.
