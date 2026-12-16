# Testes

## Organização
```
tests/
  rodar-todos.mjs        corredor com resumo por categoria (npm test)
  _support/              ts-register.cjs (transpila TypeScript no Node) e asset-stub.cjs
  unit/<categoria>/      lógica no Node, arquivos *.test.mjs (node:test)
  e2e/<categoria>/       navegador (Playwright), arquivos *.e2e.mjs
```
Categorias de `unit`: combate, habilidades, historia, mundo, cassino, mar, versus, conta, itens, sistema.

## Rodando
```bash
npm test                                   # todos
node tests/rodar-todos.mjs mundo habilidades
node tests/unit/historia/cutscenes.test.mjs   # um arquivo
```
Os e2e precisam de `npx expo export --platform web --output-dir dist` e Playwright (cabeçalho de cada arquivo).

## Escrevendo testes novos
- Carregue o TypeScript com `require('../../_support/ts-register.cjs')` e depois `require('../../../src/...ts')`.
- Módulos que importam `react-native` (direta ou indiretamente, como `collision.ts`) precisam do stub de `Module._load` usado em
  `tests/unit/mar/travessia-completa.test.mjs` e `tests/unit/mundo/movimento-pulo-e-estruturas.test.mjs`.
- Para ler código-fonte (conferir ligações): `fs.readFileSync(new URL('../../../src/...', import.meta.url))`.
- Regras que os testes de dados já impõem: texto de cutscene com tradução (en, es, fr, ja) e os mesmos `{marcadores}`, nenhum
  travessão, sons e ícones que existem, personagens com sprite.

## Efeitos de sensação
`unit/combate/`: `combo-juicy`, `vida-suave-e-levelup` (vida suave, Level Up, número de dano e pause), `vitoria-juicy` e `ultimate-juicy`
(veja `docs/EFEITOS.md`). Testam as funções puras do tempo e conferem no código-fonte que as camadas só desenham.

`unit/combate/fight-juice` (Parte 6: hit-stop, câmera, letreiro, quase KO, palavras de combo, sombra, poeira, poses e paletas, mais a ligação na
tela de batalha) e `unit/hud/contador-de-diamantes` (onde o contador aparece e onde não).

`unit/mundo/juice-de-mundo-e-interface` (Parte 7: números flutuantes, faixa de missão, baú por raridade, voo de ícones, contadores rolantes,
abertura de chefe, critérios de estrela, revanche e sequência, mais a ligação nas telas por leitura do código-fonte).
`unit/versus/ranking-local-e-dica-de-dificuldade` (14) e `unit/treino/tutorial-treino-replay-e-reduzir-efeitos` (21): Parte 8 (ranking, dica,
tutorial, lista do treino, replay, reduzir tremor e clarão, vitória sem poluição).

## Falhas conhecidas
Nenhuma. Na Parte 9 os testes desatualizados foram resolvidos em favor do comportamento atual do jogo: `unit/combate/revanche` e
`src/game/state/revanche.ts` foram apagados (a recompensa da 2ª tentativa é igual à da 1ª, como já garante
`unit/conta/conta-perfil-e-conquistas`), `assets/legacy-sprites`, a cópia antiga da folha do Sahur em `tools/art_src/sheets`, `assets/sprites-v2/ACTIVE.json` (chave liga/desliga sem uso) e o
`sprites-legados.test.py` saíram, e a tela de saída ganhou seus textos (`exit_question`, `exit_confirm`, `exit_ios_note`).

## O que os testes NÃO cobrem
Nada aqui roda em aparelho: sensação do pulo e da movimentação, desempenho das partículas, layout em celulares reais e áudio
precisam de teste manual (veja `docs/APK_CHECKLIST.md`).

## Parte 9: medidor de desempenho
`unit/sistema/medidor-de-desempenho` (contas e ligação) e `e2e/sistema/medidor-de-desempenho.e2e.mjs` (liga pela tela, mede FPS
real, confere que cai sob carga, que não cobre os controles e gera capturas com `SHOTS_DIR`).

## ZIP 2: compra nas lojas
`unit/itens/compra-na-loja` (regras, carteira e mochila reais, oferta relâmpago, save) e `e2e/itens/compra-na-loja.e2e.mjs`
(cliques reais na loja da praça e na costureira, com capturas via `SHOTS_DIR`).

## ZIP 3: cena de entrada de chefe
`unit/combate/cena-de-chefe` (linha do tempo, quem ganha cena, nome, bloqueio de comandos na abertura) e
`e2e/combate/cena-de-chefe.e2e.mjs` (entrada, pular, pausar, sair, reentrada, derrota, vitória e celular, com capturas via `SHOTS_DIR`).


## ZIP 4: contador de moedas
`unit/hud/contador-de-moedas` (contas do aviso, quadros, MODO LEVE/REDUZIR TREMOR, saldo real do `playerState`, ligação nas telas) e
`e2e/hud/contador-de-moedas.e2e.mjs` (ganho pelo câmbio, gasto na loja, soma de mudanças seguidas, HUD = economia = save, recarga e
tela pequena, com capturas via `SHOTS_DIR`).

## ZIP 5: caminhos da história
`unit/historia/caminhos-da-historia` (15 missões de caminho novas: só existem para quem fez a escolha com aquela opção, cadeia passo a passo,
recompensa paga uma vez, pontos de final, fala do NPC no passo certo, save e as traduções en, es, fr e ja, inclusive nome e papel dos NPCs) e
`e2e/historia/caminhos-da-historia.e2e.mjs` (lista de missões e fala do Vovô Bento no mundo, nos 5 idiomas, trocando o idioma pelas opções). As traduções ficam em
`tools/story-i18n/dogge.json` e são geradas com `node tools/build-story-texts.cjs`.
