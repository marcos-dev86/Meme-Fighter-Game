# Controles simultâneos, saída de estruturas e loja mobile

Base: `main` em a672dda. Branch: `fix/mobile-controls-shop-ui`.

## Arquitetura e causas
- Expo / React Native (web e nativo). Entrada em `src/game/input`, combate em `Fighter.ts`, mundo em `WorldScreen.tsx`, loja em `ShopOverlay.tsx`.
- Controles: `Pressable` usa o sistema de responder (um elemento por vez); o segundo dedo soltava o primeiro.
- Reentrada: o D-pad era desmontado ao entrar no prédio com "cima" apertado; o soltar não chegava e a direção ficava presa.

## Correções
- `HoldButton.tsx`: ponteiros individuais (web, com captura/cancelamento/perda de foco) e toques (nativo).
- `releaseAll()` a cada troca de cenário e ao perder o foco; repetição de tecla ignorada.
- Andar/pular durante ataque só para lutador controlado por gente (CPU igual).
- Aura e escudo não iniciam com movimentação ativa; no mundo, carregar aura segura o personagem.
- Ataque e pulo disparam ao tocar.
- Loja (largura < 520 ou altura < 500): topo compacto, ✕ no lugar do botão SAIR e das setas, mensagem flutuante, cartões menores em 3+ colunas, safe areas. Desktop mantém o layout.

## Área de produtos (antes -> depois, px)
320x568: 259->413 | 360x800: 491->645 | 390x844: 535->689 | 430x932: 639->793 | 844x390: 126->251 | 1366x768: 491->491
Imagens em `artifacts/screenshots/shop/`. O estoque difere entre as capturas porque é sorteado.

## Testes
- Unitários: todas as categorias passaram.
- `tests/e2e/itens/compra-na-loja.e2e.mjs`: passou (15 verificações).
- `tests/e2e/interface/multitoque.e2e.mjs` (Chromium, toque emulado): controles e saída da loja passaram. A verificação "sem erros de página" FALHA com React #418.

## Limitações
- #418: um build com a loja antiga (já com os controles novos) também deu 1 erro; mensagem não comparada e `main` original não testada.
- Não testado: celular real (Android/iOS), tela de batalha no navegador, cassino, mergulho, outros prédios, outras direções de saída.
- Desempenho não medido. Lint não executado.
- `tsc` aponta 12 erros; os vistos são em referências não alteradas.
- Página mais larga que a tela até 390 px, antes e depois.
- O dash continua bloqueando ataque durante sua curta duração.

## Integração
`git checkout -b fix/mobile-controls-shop-ui a672dda && git am mobile-controls-shop-ui.patch`
