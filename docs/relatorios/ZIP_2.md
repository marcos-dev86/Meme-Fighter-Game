# ZIP 2: Shop Purchase Juicy

## Status
CONCLUÍDO na versão Web. Android e iOS não foram testados.

## Auditoria
Já existia e foi reaproveitado: loja da praça e variantes (`ShopOverlay`), costureira (`CosmeticBrowser`), moedas e mochila
(`playerState`), validação de saldo (`spendCoins`), ofertas relâmpago, moeda que voa, sons e contador que rola, salvamento automático.

Faltava: resposta ao toque, destaque do item escolhido, sucesso e falha visíveis na linha, quanto falta, proteção contra toque
duplo (cada toque comprava mais uma unidade) e devolução do dinheiro se a entrega falhasse.

## Implementações
- `purchaseRules.ts` e `shopPurchases.ts`: as quatro compras (item, oferta, mochila, armadura) validam, cobram, entregam e
  devolvem o dinheiro se a entrega falhar. Não há segundo sistema de moedas nem de inventário.
- A oferta relâmpago relê as unidades na hora da compra.
- `PurchaseFeedback.tsx`: botão afunda no toque; item escolhido com borda; sucesso com pulinho, clarão verde e "✓ COMPRADO";
  recusa com tremor, clarão vermelho e mensagem com o valor que falta; trava de 600 ms por produto.
- Preço em vermelho quando o saldo não dá. A mensagem tem espaço reservado e não empurra a tela.
- REDUZIR TREMOR E CLARÃO tira o tremor e o pulinho; MODO LEVE suaviza.
- Corrigido: na costureira o botão encolhia depois da compra e um toque duplo caía em "SAIR DA LOJA".
- As compras são imediatas, então não há estado de carregamento separado.

## Arquivos
Criados: `src/game/items/purchaseRules.ts`, `src/game/items/shopPurchases.ts`, `src/game/juicy/PurchaseFeedback.tsx`,
`src/game/juicy/purchaseFx.ts`, `src/game/i18n/stringsShopJuice.ts`, `tests/unit/itens/compra-na-loja.test.mjs`,
`tests/e2e/itens/compra-na-loja.e2e.mjs`, este relatório e as capturas.
Modificados: `src/game/world/ShopOverlay.tsx`, `src/game/menu/CosmeticBrowser.tsx`, `src/game/i18n/extraStrings.ts`, `docs/TESTES.md`.

Depende da Parte 9 (`tests/e2e/_support/serve.mjs`): aplique aquele ZIP antes.

## Integração
`ShopOverlay` (usada pela loja da praça, demais lojas e mergulho) e `CosmeticBrowser` no modo loja.

## Testes
- `npx tsc --noEmit`: aprovado. `npm run check:i18n`: 0 problemas. `npm test`: tudo passou (13 testes novos).
- Navegador (Chromium 1280x720): 15/15, com compra válida, toque duplo, saldo insuficiente, item já adquirido, saldo,
  mochila e persistência após recarregar.
- Falha durante a operação: testada só na lógica (entrega que falha ou lança erro).

## Capturas (`docs/relatorios/zip-2/`)
01 loja; 02 compra concluída; 03 item já adquirido; 04 saldo insuficiente; 05 prova na costureira; 06 cosmético comprado.

## Pendências
- Preexistente: o cosmético comprado fica na conta na mesma hora, mas o saldo só é gravado no salvamento do mundo. Fechar o jogo
  antes do salvamento deixa o cosmético de graça.
- Compras com diamantes (lutadores, avatares, slots) não fazem parte deste pacote.
- Os textos novos em en, es, fr e ja não passaram por revisão nativa.
