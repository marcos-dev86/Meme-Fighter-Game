/**
 * Urgência de interface e desempenho: medidas de tela baixa, interruptor elástico, botão de segurar para confirmar,
 * contador de diamantes em tela baixa, letreiro LOJA, blocos do mapa montados só perto da tela e regras das portas.
 *   node tests/unit/interface/controles-layout-e-portas.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const M = require('../../../src/game/ui/screenMetrics.ts');
const C = require('../../../src/game/ui/controlMotion.ts');
const H = require('../../../src/game/hud/diamondHudRules.ts');
const V = require('../../../src/game/world/viewCull.ts');
const D = require('../../../src/game/world/doorSweep.ts');
const B = require('../../../src/game/world/buildingContent.ts');
const SM = require('../../../src/game/world/shopSignMotion.ts');
const { STRINGS_INTERFACE } = require('../../../src/game/i18n/stringsInterface.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const ON = { light: false, reduce: false };
const LIGHT = { light: true, reduce: false };
const REDUCE = { light: false, reduce: true };

describe('medidas de tela baixa', () => {
  it('celular deitado (altura < 460) é compacto; tablet e retrato não', () => {
    assert.equal(M.isCompactHeight(390), true);
    assert.equal(M.isCompactHeight(459), true);
    assert.equal(M.isCompactHeight(460), false);
    assert.equal(M.isCompactHeight(800), false);
  });
  it('o conteúdo reserva embaixo o VOLTAR inteiro mais a margem segura, e o compacto reserva menos', () => {
    assert.equal(M.backReserve(false, 0), M.BACK_BUTTON.regular.height + M.BACK_BUTTON.regular.margin + 6);
    assert.equal(M.backReserve(true, 0), M.BACK_BUTTON.compact.height + M.BACK_BUTTON.compact.margin + 6);
    assert.ok(M.backReserve(true, 0) < M.backReserve(false, 0));
    assert.equal(M.backReserve(true, 20), M.backReserve(true, 0) + 20);
    assert.equal(M.backReserve(false, -5), M.backReserve(false, 0));
  });
  it('em 390 de altura sobra espaço útil para o conteúdo acima do VOLTAR', () => {
    assert.ok(390 - M.backReserve(true, 0) >= 330);
  });
  it('o ArtBackdrop usa essas medidas: reserva embaixo e botão colado na borda', () => {
    const s = read('src/game/menu/ArtBackdrop.tsx');
    assert.match(s, /backReserve\(compact, insets\.bottom\)/);
    assert.match(s, /paddingBottom: reserve/);
    assert.match(s, /bottom: insets\.bottom \+ back\.margin/);
  });
});

describe('interruptor elástico', () => {
  it('a bolinha anda do começo ao fim da trilha, sem sair dela', () => {
    assert.equal(C.switchTravel(), C.SWITCH.W - C.SWITCH.THUMB - C.SWITCH.PAD * 2);
    assert.ok(C.switchTravel() > 0);
    assert.equal(C.thumbX(false), 0);
    assert.equal(C.thumbX(true), C.switchTravel());
  });
  it('com efeitos usa mola que passa do fim (subamortecida); sem efeitos, troca curta', () => {
    const on = C.switchMotion(ON);
    assert.equal(on.kind, 'spring');
    // subamortecida: damping < 2*sqrt(stiffness*mass)
    assert.ok(on.damping < 2 * Math.sqrt(on.stiffness * on.mass));
    assert.deepEqual(C.switchMotion(LIGHT), { kind: 'timing', duration: 110 });
    assert.deepEqual(C.switchMotion(REDUCE), { kind: 'timing', duration: 110 });
  });
  it('a bolinha estica ao tocar, só com efeitos ligados', () => {
    assert.ok(C.thumbStretch(true, ON) > 1);
    assert.equal(C.thumbStretch(false, ON), 1);
    assert.equal(C.thumbStretch(true, LIGHT), 1);
    assert.equal(C.thumbStretch(true, REDUCE), 1);
  });
  it('as Opções usam o interruptor nos ajustes de ligar/desligar e não deixam botão LIGADO/DESLIGADO', () => {
    const s = read('src/screens/OptionsScreen.tsx');
    for (const id of ['opt-autosave', 'opt-tips', 'opt-light-mode', 'opt-reduce-fx', 'opt-fight-tutorial', 'opt-weather', 'opt-wave', 'opt-night', 'opt-short-cutscenes', 'opt-perf', 'opt-haptics']) {
      assert.match(s, new RegExp(`testID="${id}"`), id);
    }
    assert.equal((s.match(/t\('opt_on'\)/g) || []).length, 0);
    assert.match(s, /onValueChange=\{setLightMode\}/);
  });
  it('o componente é um switch acessível, testável e controlado por fora', () => {
    const s = read('src/game/ui/ToggleSwitch.tsx');
    assert.match(s, /accessibilityRole="switch"/);
    assert.match(s, /accessibilityState=\{\{ checked: value/);
    assert.match(s, /onValueChange\(!value\)/);
      assert.match(s, /worldJuiceOpts\(\)/);
  });
});

describe('segurar para confirmar', () => {
  it('o progresso vai de 0 a 1 e nunca sai disso', () => {
    assert.equal(C.holdProgress(0), 0);
    assert.equal(C.holdProgress(C.HOLD_MS / 2), 0.5);
    assert.equal(C.holdProgress(C.HOLD_MS), 1);
    assert.equal(C.holdProgress(C.HOLD_MS * 5), 1);
    assert.equal(C.holdProgress(-10), 0);
    assert.equal(C.holdProgress(100, 0), 1);
  });
  it('é longo o bastante para não ser acidental e curto o bastante para não cansar', () => {
    assert.ok(C.HOLD_MS >= 1000 && C.HOLD_MS <= 2500);
  });
  it('cresce com a pressão só com efeitos; MODO LEVE e REDUZIR não mexem no tamanho nem seguram o esvaziar', () => {
    assert.ok(C.holdScale(1, ON) > 1);
    assert.equal(C.holdScale(0, ON), 1);
    assert.equal(C.holdScale(1, LIGHT), 1);
    assert.equal(C.holdScale(1, REDUCE), 1);
    assert.ok(C.holdReleaseMs(LIGHT) < C.holdReleaseMs(ON));
  });
  it('apagar mundo agora é só o botão de segurar: sem segunda tela e sem "SIM, APAGAR"', () => {
    const s = read('src/screens/SaveSlotsScreen.tsx');
    assert.match(s, /<HoldToConfirm testID=\{`slot-delete-\$\{i\}`\}/);
    assert.doesNotMatch(s, /confirmDel/);
    assert.doesNotMatch(s, /slots_delete_yes/);
  });
  it('o botão só confirma ao terminar o preenchimento e cancela ao soltar', () => {
    const s = read('src/game/ui/HoldToConfirm.tsx');
    assert.match(s, /onPressIn=\{begin\}/);
    assert.match(s, /onPressOut=\{cancel\}/);
    assert.match(s, /if \(!finished \|\| doneRef\.current\) return;/);
  });
  it('os textos existem nos 5 idiomas', () => {
    for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) {
      for (const k of ['slots_hold_delete', 'slots_hold_going', 'slots_hold_hint']) assert.ok(STRINGS_INTERFACE[lang][k] && STRINGS_INTERFACE[lang][k].length > 3, `${lang}.${k}`);
    }
  });
});

describe('contador de diamantes em tela baixa', () => {
  it('encolhe e chega mais perto do canto, sem mudar o tamanho normal', () => {
    const big = H.diamondHudPlacement({ top: 0, right: 0 }, false);
    const small = H.diamondHudPlacement({ top: 0, right: 0 }, false, true);
    assert.equal(big.scale, H.DIAMOND_HUD_SCALE);
    assert.ok(small.scale < big.scale);
    assert.ok(small.top < big.top && small.right < big.right);
  });
  it('no aparelho mantém a folga mínima da barra de status e dos botões do Android', () => {
    const p = H.diamondHudPlacement({ top: 0, right: 0 }, true, true);
    assert.ok(p.top >= H.DIAMOND_HUD_MIN_TOP);
    assert.ok(p.right >= H.DIAMOND_HUD_MIN_RIGHT);
  });
  it('a largura reservada cobre a cápsula inteira', () => {
    const r = H.diamondHudReserve({ top: 0, right: 0 }, false, true);
    const p = H.diamondHudPlacement({ top: 0, right: 0 }, false, true);
    assert.ok(r >= p.right + H.DIAMOND_HUD_BASE_WIDTH * p.scale);
  });
});

describe('letreiro LOJA', () => {
  it('toda loja de verdade tem letreiro; casa comum e o cassino (que tem balcão próprio) não', () => {
    for (const id of ['plaza_shop', 'casa_iracema', 'loja_gelo', 'loja_vulcao', 'loja_abandonada']) assert.equal(B.isShopBuilding(id), true, id);
    assert.equal(B.isShopBuilding('loja_misteriosa'), false);
    assert.equal(B.isShopBuilding('nao_existe'), false);
  });
  it('o letreiro usa a moeda no lugar do O e aparece no mundo, nos vendedores andantes e no balcão do cassino', () => {
    const sign = read('src/game/world/ShopSign.tsx');
    assert.match(sign, /name="coin"/);
    assert.match(read('src/screens/WorldScreen.tsx'), /shop-sign-\$\{b\.id\}/);
    assert.match(read('src/game/world/OutdoorNpcs.tsx'), /ShopSign/);
    assert.match(read('src/game/world/CasinoInterior.tsx'), /shop-sign-casino/);
  });
});

describe('letreiro LOJA animado', () => {
  it('as tabelas de quadros-chave são válidas (entrada crescente de 0 a 1, mesmo número de saídas)', () => {
    for (const k of [SM.BOB, SM.SWAY, SM.COIN_SPIN, SM.SHINE_X, SM.GLOW, SM.SPARK_A, SM.SPARK_B]) {
      assert.equal(k.input.length, k.output.length);
      assert.equal(k.input[0], 0);
      assert.equal(k.input[k.input.length - 1], 1);
      for (let i = 1; i < k.input.length; i++) assert.ok(k.input[i] > k.input[i - 1]);
    }
  });
  it('o ciclo fecha sem salto (começo = fim) para o laço não dar tranco', () => {
    for (const k of [SM.BOB, SM.SWAY, SM.COIN_SPIN, SM.GLOW]) assert.equal(k.output[0], k.output[k.output.length - 1]);
  });
  it('flutua dos dois lados, a moeda nunca some de vez e o brilho passa por cima da placa', () => {
    assert.ok(SM.sample(SM.BOB, 0.25) < 0 && SM.sample(SM.BOB, 0.75) > 0);
    for (let i = 0; i <= 100; i++) assert.ok(SM.sample(SM.COIN_SPIN, i / 100) >= 0.1);
    assert.ok(SM.sample(SM.COIN_SPIN, 0.08) < 0.3);
    assert.ok(SM.sample(SM.SHINE_X, 0.1) < 0 && SM.sample(SM.SHINE_X, 0.65) > 0 && SM.sample(SM.SHINE_X, 0.65) < 1);
    assert.ok(Math.abs(SM.sample(SM.SPARK_A, 0.2) - 1) < 1e-9 && SM.sample(SM.SPARK_A, 0.6) === 0);
  });
  it('MODO LEVE e REDUZIR deixam o letreiro parado', () => {
    assert.equal(SM.signAnimated({ light: false, reduce: false }), true);
    assert.equal(SM.signAnimated({ light: true, reduce: false }), false);
    assert.equal(SM.signAnimated({ light: false, reduce: true }), false);
  });
  it('cada letreiro começa num ponto diferente do ciclo, sempre o mesmo para o mesmo nome', () => {
    const a = SM.signPhase('shop-sign-plaza_shop');
    assert.equal(a, SM.signPhase('shop-sign-plaza_shop'));
    assert.notEqual(a, SM.signPhase('shop-sign-casa_iracema'));
    for (const k of ['a', 'b', 'shop-sign-x']) { const p = SM.signPhase(k); assert.ok(p >= 0 && p < 1); }
  });
  it('o letreiro paira centrado EM CIMA do telhado, com a base logo acima do beiral e dentro do prédio', () => {
    const rect = { x0: 10, x1: 15, y0: 20, y1: 27 };
    const p = SM.shopSignPlacement(rect, 32);
    assert.ok(p.width >= 84 && p.width <= 112);
    assert.equal(p.left + p.width / 2, 10 * 32 + (6 * 32) / 2);
    const h = Math.round(p.width * 0.34);
    const eaves = rect.y0 * 32 + 8 * 32 * SM.ROOF_FRACTION;
    assert.ok(p.top + h < eaves, 'a placa fica toda acima do beiral');
    assert.ok(p.top >= rect.y0 * 32, 'e sobre o telhado, não acima do prédio');
  });
  it('o mundo usa a posição de telhado e o letreiro sem correntes', () => {
    const w = read('src/screens/WorldScreen.tsx');
    assert.match(w, /shopSignPlacement\(b, map\.tileSize\)/);
    assert.match(w, /<ShopSign width=\{p\.width\} floating/);
  });
  it('o componente usa um relógio só e respeita as opções de efeito', () => {
    const s = read('src/game/world/ShopSign.tsx');
    assert.equal((s.match(/new Animated\.Value/g) || []).length, 1);
    assert.match(s, /signAnimated\(/);
    assert.match(s, /useSettings\(\)/);
  });
});

describe('blocos do mapa montados só perto da tela', () => {
  const VIEW = { w: 818, h: 390 };
  const span = 12 * 32;
  it('numa tela de celular montam bem menos terreno que os 9 blocos grandes de antes (9 x 24x24 tiles), e sempre o bloco do jogador', () => {
    const px = 880 * 32 + 16;
    const py = 950 * 32 + 16;
    const list = V.chunkListForViewport(px, py, VIEW, 32);
    assert.ok(list.length >= 1);
    assert.ok(list.length * 12 * 12 < (9 * 24 * 24) / 2, `${list.length} blocos de 12x12`);
    assert.ok(list.some((c) => c.cx === Math.floor(px / span) && c.cy === Math.floor(py / span)));
  });
  it('todo pixel visível está dentro de algum bloco montado', () => {
    for (const [px, py] of [[100, 100], [5000, 12000], [880 * 32, 950 * 32], [31 * 32, 47 * 32]]) {
      const list = V.chunkListForViewport(px, py, VIEW, 32);
      const near = V.makeNear(list.map((c) => c));
      for (const [dx, dy] of [[-VIEW.w / 2, -VIEW.h / 2], [VIEW.w / 2, VIEW.h / 2], [VIEW.w / 2, -VIEW.h / 2], [-VIEW.w / 2, VIEW.h / 2], [0, 0]]) {
        assert.ok(near((px + dx) / 32, (py + dy) / 32), `${px},${py} ${dx},${dy}`);
      }
    }
  });
  it('andar um pouco dentro do mesmo bloco não troca a lista (nada é remontado)', () => {
    const a = V.chunkKey(V.chunkListForViewport(880 * 32 + 10, 950 * 32 + 10, VIEW, 32));
    const b = V.chunkKey(V.chunkListForViewport(880 * 32 + 14, 950 * 32 + 10, VIEW, 32));
    assert.equal(a, b);
  });
  it('tela maior monta mais blocos, e a lista cresce só até onde a tela alcança', () => {
    const small = V.chunkListForViewport(0, 0, { w: 400, h: 300 }, 32).length;
    const big = V.chunkListForViewport(0, 0, { w: 1280, h: 720 }, 32).length;
    assert.ok(big >= small);
    assert.ok(big <= 25);
  });
  it('makeNear vê objetos de vários tiles (prédio, barco) que tocam um bloco montado', () => {
    const near = V.makeNear([{ cx: 2, cy: 3 }]);
    assert.equal(near(24, 36), true);
    assert.equal(near(0, 0), false);
    assert.equal(near(20, 36, 25, 37), true); // começa fora e entra no bloco
    assert.equal(near(0, 0, 5, 5), false);
  });
  it('o mundo monta a lista pela tela e pelo chunk, com o contorno do mapa lazy', () => {
    const s = read('src/screens/WorldScreen.tsx');
    assert.match(s, /chunkListForViewport\(px, py, VIEW, map\.tileSize\)/);
    assert.match(s, /const near = makeNear\(activeChunks\)/);
    assert.match(s, /near=\{near\}/);
  });
});

describe('portas', () => {
  const TILE = 32;
  // porta no tile (10, 10); o resto é chão
  const tiles = (tx, ty) => (tx === 10 && ty === 10 ? 'door' : 'floor');
  const c = (tx, ty) => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });
  it('acha a porta em que o corpo pisa', () => {
    assert.deepEqual(D.sweepDoorTile(c(10, 12), c(10, 10), TILE, tiles), { x: 10, y: 10 });
  });
  it('acha a porta mesmo quando o passo é maior que um tile (tela lenta ou dash)', () => {
    assert.deepEqual(D.sweepDoorTile(c(10, 13), c(10, 8), TILE, tiles), { x: 10, y: 10 });
  });
  it('não acha porta quando o caminho passa longe', () => {
    assert.equal(D.sweepDoorTile(c(12, 13), c(12, 8), TILE, tiles), null);
    assert.equal(D.sweepDoorTile(c(5, 5), c(5, 5), TILE, tiles), null);
  });
  it('parado fora da porta, nada acontece', () => {
    assert.equal(D.sweepDoorTile(c(10, 11), c(10, 11), TILE, tiles), null);
  });
  it('ao sair, o jogador reaparece UM tile abaixo da porta e não em cima dela', () => {
    const P = { x: 30, y: 42 };
    const out = D.exitSpot(10, 10, TILE, P);
    const cx = out.x + P.x / 2;
    const cy = out.y + P.y / 2;
    assert.equal(Math.floor(cx / TILE), 10);
    assert.equal(Math.floor(cy / TILE), 11);
    // e a varredura do primeiro passo para baixo não toca a porta de novo
    assert.equal(D.sweepDoorTile({ x: cx, y: cy }, { x: cx, y: cy + 3 }, TILE, tiles), null);
  });
  it('o mundo trava a porta até o jogador sair de cima dela e dá uma folga depois de sair do prédio', () => {
    const s = read('src/screens/WorldScreen.tsx');
    assert.match(s, /doorLockRef/);
    assert.match(s, /doorGraceUntilRef\.current = Date\.now\(\) \+ 600/);
    assert.match(s, /sweepDoorTile\(/);
    assert.match(s, /exitSpot\(/);
  });
});

describe('telas cobrem a tela', () => {
  it('a loja da costureira cobre a tela toda (por cima do título e do SAIR do interior) e deixa folga para o medidor de FPS', () => {
    const s = read('src/game/world/CosmeticShopOverlay.tsx');
    assert.match(s, /position: 'absolute', left: 0, right: 0, top: 0, bottom: 0/);
    assert.match(s, /SHOP_BOTTOM_GAP/);
    assert.match(s, /useSafeAreaInsets/);
  });
});
