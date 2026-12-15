# Parte 9: medidor de desempenho e capturas da versão Web

## Status
CONCLUÍDO na versão Web. Android e iOS não foram testados.

## Auditoria
- Medidor de desempenho: NÃO existia (nenhum componente, opção ou texto no repositório). Foi implementado.
- Já funcionava: `npx tsc --noEmit`, `npm run check:i18n`, `expo export --platform web` e a tela de confirmação de saída.
- `npm test` falhava em `conta-perfil-e-conquistas` (reproduzido antes de qualquer alteração).

## Implementações
- Medidor de FPS, tempo médio de quadro, pior quadro e quadros lentos (mais de 34 ms), medidos com `requestAnimationFrame`.
- Opção em Opções > Jogo, desligada de fábrica e salva no aparelho. Desligado, nenhum laço roda. Ligado, atualiza 2 vezes por segundo.
- Correção da falha antiga: `assets/avatars/npc_moai.png` era o recorte sem redimensionar (405x386). Foi regerado, só ele, com a
  função do próprio `tools/make_avatars.py` (160x160).

## Arquivos
Criados: `src/game/perf/perfStats.ts`, `src/game/perf/PerfMeter.tsx`, `tests/unit/sistema/medidor-de-desempenho.test.mjs`,
`tests/e2e/sistema/medidor-de-desempenho.e2e.mjs`, `tests/e2e/_support/serve.mjs`, este relatório e as capturas.
Modificados: `src/app/_layout.tsx`, `src/game/state/settingsState.ts`, `src/screens/OptionsScreen.tsx`,
`src/game/i18n/stringsParte9.ts`, `assets/avatars/npc_moai.png`, `docs/TESTES.md`.

## Integração
Montado uma vez no layout raiz (vale para todas as telas), no rodapé central, sem segurar o toque.

## Testes
- `npx tsc --noEmit`: aprovado.
- `npm run check:i18n`: 0 problemas.
- `npm test`: tudo passou.
- Navegador (Chromium, 1280x720 e 844x390): 11/11. Medido: 60 FPS parado, 23 FPS com 40 ms de carga por quadro, 60 FPS depois.
  Esses valores são do servidor de teste e não representam um celular.

## Capturas (`docs/relatorios/parte-9/`)
01 menu; 02 e 03 opção desligada e ligada; 04 sob carga; 05 menu com medidor; 06 seleção do Versus; 07 luta; 08 mundo;
09 mundo em 844x390; 10 ranking em 844x390; 11 confirmação de saída.

## Pendências e problemas preexistentes (iguais no código original)
- Web: recarregar uma rota com dados salvos gera o erro React #418 (o HTML estático não bate com o que está salvo no aparelho).
  Reproduzido no build original em `/`, `/options`, `/versus-ranking` e `/exit-confirm`.
- Web: abrir `/battle` direto pela URL deixa a tela preta por alguns segundos e os botões fora da tela. Pelos menus funciona.
  Causa provável: o mesmo descompasso do HTML estático (não confirmada).
- No celular o medidor mede a thread do JavaScript, não a de desenho.
- Os textos novos em en, es, fr e ja não passaram por revisão nativa.
