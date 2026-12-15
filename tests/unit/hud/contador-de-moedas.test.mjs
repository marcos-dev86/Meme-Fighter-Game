/**
 * ZIP 4: contador de moedas (aviso "+N / −N", destaque temporário e ligação nas telas), sobre o saldo real.
 * `node tests/unit/hud/contador-de-moedas.test.mjs`
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import Module from 'node:module';

const require = createRequire(import.meta.url);
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub() });
const disk = new Map();
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === '@react-native-async-storage/async-storage') {
    return { __esModule: true, default: { getItem: async (k) => disk.get(k) ?? null, setItem: async (k, v) => void disk.set(k, v), removeItem: async (k) => void disk.delete(k) } };
  }
  if (/^(react-native|expo|@expo|react-native-)/.test(req)) return stub();
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const load = (p) => require(`../../../src/${p}`);
const F = load('game/juicy/coinFx.ts');
const P = load('game/state/playerState.ts');
const S = load('game/items/shopPurchases.ts');
const { ITEMS, SHOP_STOCK } = load('game/items/itemDefs.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');

const feed = (s, v, t) => F.nextDelta(s, v, t);
const ON = { light: false, reduce: false };

describe('aviso de variação (contas)', () => {
  it('a primeira leitura nunca vira aviso (abrir a tela ou carregar o save não é ganho)', () => {
    const s = feed(F.DELTA_EMPTY, 1000, 0);
    assert.equal(s.net, 0);
    assert.equal(s.last, 1000);
  });
  it('ganho e gasto: sinal, texto e tipo', () => {
    let s = feed(F.DELTA_EMPTY, 100, 0);
    s = feed(s, 125, 100);
    assert.equal(s.net, 25);
    assert.equal(F.deltaText(s.net), '+25');
    assert.equal(F.deltaKind(s.net), 'gain');
    s = feed(F.DELTA_EMPTY, 100, 0);
    s = feed(s, 70, 100);
    assert.equal(F.deltaText(s.net), '−30');
    assert.equal(F.deltaKind(s.net), 'spend');
  });
  it('valor igual ao anterior não cria nem reinicia aviso (nada de evento duplicado)', () => {
    let s = feed(F.DELTA_EMPTY, 100, 0);
    s = feed(s, 110, 50);
    const again = feed(s, 110, 900);
    assert.equal(again, s);
  });
  it('mudanças seguidas somam no mesmo aviso e batem com a diferença real do saldo', () => {
    let s = feed(F.DELTA_EMPTY, 500, 0);
    for (const [v, t] of [[512, 100], [540, 400], [525, 900], [600, 1500]]) s = feed(s, v, t);
    assert.equal(s.net, 600 - 500);
    assert.equal(s.last, 600);
  });
  it('depois da janela o aviso recomeça do zero', () => {
    let s = feed(F.DELTA_EMPTY, 100, 0);
    s = feed(s, 150, 100);
    s = feed(s, 160, 100 + F.DELTA_WINDOW_MS + 1);
    assert.equal(s.net, 10);
  });
  it('se o saldo volta ao ponto de partida o aviso desaparece em vez de mostrar +0', () => {
    let s = feed(F.DELTA_EMPTY, 100, 0);
    s = feed(s, 130, 100);
    s = feed(s, 100, 300);
    assert.equal(s.net, 0);
  });
  it('o aviso expira sozinho e o saldo visto é mantido', () => {
    let s = feed(F.DELTA_EMPTY, 100, 0);
    s = feed(s, 130, 100);
    assert.equal(F.expireDelta(s, 100 + F.DELTA_SHOW_MS - 1).net, 30);
    const e = F.expireDelta(s, 100 + F.DELTA_SHOW_MS);
    assert.equal(e.net, 0);
    assert.equal(e.last, 130);
    assert.equal(feed(e, 140, 5000).net, 10);
  });
});

describe('quadros do aviso', () => {
  it('nasce visível, some no fim e nunca passa dos limites', () => {
    assert.ok(F.deltaFrame(0, ON).opacity > 0.99);
    assert.equal(F.deltaFrame(F.DELTA_SHOW_MS, ON).opacity, 0);
    for (let a = 0; a <= F.DELTA_SHOW_MS + 200; a += 25) {
      const f = F.deltaFrame(a, ON);
      assert.ok(f.opacity >= 0 && f.opacity <= 1 && f.glow >= 0 && f.glow <= 1 && f.scale > 0 && f.dy <= 0 && f.dy >= -F.DELTA_RISE_PX);
    }
  });
  it('o pulo passa do tamanho e assenta; o destaque é forte no início e apaga com o aviso', () => {
    assert.ok(F.deltaFrame(F.DELTA_POP_MS * 0.6, ON).scale > 1);
    assert.ok(Math.abs(F.deltaFrame(F.DELTA_POP_MS * 3, ON).scale - 1) < 0.01);
    assert.ok(F.deltaFrame(0, ON).glow > F.deltaFrame(F.DELTA_SHOW_MS - 100, ON).glow);
  });
  it('MODO LEVE e REDUZIR TREMOR: sem pulo e sem subida, mas o aviso continua legível', () => {
    for (const o of [{ light: true, reduce: false }, { light: false, reduce: true }]) {
      for (let a = 0; a < F.DELTA_SHOW_MS - F.DELTA_FADE_MS; a += 100) {
        const f = F.deltaFrame(a, o);
        assert.equal(f.scale, 1);
        assert.equal(f.dy, 0);
        assert.ok(f.opacity > 0.99);
      }
    }
  });
});

describe('com o saldo real do jogo', () => {
  beforeEach(() => P.resetPlayerState());
  it('ganho, gasto na loja e recompensa geram avisos iguais à variação real do saldo', () => {
    let s = feed(F.DELTA_EMPTY, P.getCoins(), 0);
    P.addCoins(2000, false);
    s = feed(s, P.getCoins(), 10);
    assert.equal(s.net, 2000);
    const potion = SHOP_STOCK.find((id) => ITEMS[id].price > 0);
    const before = P.getCoins();
    const r = S.purchaseItem(potion);
    assert.equal(r.ok, true);
    s = feed(s, P.getCoins(), 20);
    assert.equal(s.net, 2000 - r.paid);
    assert.equal(P.getCoins(), before - r.paid);
    P.addCoins(40, false);
    s = feed(s, P.getCoins(), 30);
    assert.equal(s.net, 2000 - r.paid + 40);
  });
  it('compra recusada (saldo insuficiente) não muda o saldo, então não cria aviso', () => {
    P.spendCoins(P.getCoins());
    let s = feed(F.DELTA_EMPTY, P.getCoins(), 0);
    const potion = SHOP_STOCK.find((id) => ITEMS[id].price > 0);
    assert.equal(S.purchaseItem(potion).ok, false);
    s = feed(s, P.getCoins(), 10);
    assert.equal(s.net, 0);
  });
  it('bônus de mochila: o aviso mostra o que realmente entrou, não o valor pedido', () => {
    let s = feed(F.DELTA_EMPTY, P.getCoins(), 0);
    const b = P.getCoins();
    P.addCoins(100);
    const gained = P.getCoins() - b;
    s = feed(s, P.getCoins(), 10);
    assert.equal(s.net, gained);
  });
});

describe('ligação nas telas', () => {
  it('a cápsula do HUD (moedas e diamantes) mostra destaque e aviso do mesmo valor que exibe', () => {
    const h = read('src/game/hud/StoryHudParts.tsx');
    assert.match(h, /<CoinGlow value=\{value\}/);
    assert.match(h, /<CoinDeltaChip value=\{value\}/);
    assert.match(h, /useRollingNumber\(value\)/);
  });
  it('as telas que mostram o saldo usam o contador com aviso, sem saldo paralelo', () => {
    for (const [f, id] of [['src/game/world/CasinoOverlay.tsx', 'casino-coins'], ['src/game/world/FerryOverlay.tsx', 'ferry-coins'], ['src/game/menu/CosmeticBrowser.tsx', 'cos-coins'], ['src/screens/InventoryScreen.tsx', 'inventory-coins'], ['src/game/menu/PauseMenu.tsx', 'exchange-coins']]) {
      const s = read(f);
      assert.match(s, new RegExp(`<CoinBalance value=\\{coins\\}[^>]*testID="${id}"`), f);
    }
    const shop = read('src/game/world/ShopOverlay.tsx');
    assert.match(shop, /<RollingText value=\{coins\}/);
    assert.match(shop, /<CoinDeltaChip value=\{coins\} testID="shop-coins-delta"/);
  });
  it('sem estado de saldo próprio, sem timers soltos e sem listeners', () => {
    const c = read('src/game/juicy/CoinDelta.tsx') + read('src/game/juicy/coinFx.ts');
    assert.doesNotMatch(c, /addEventListener|requestAnimationFrame|AsyncStorage|addCoins|spendCoins/);
    assert.match(read('src/game/juicy/CoinDelta.tsx'), /clearInterval\(id\);\s*clearTimeout\(stop\);/);
  });
});
