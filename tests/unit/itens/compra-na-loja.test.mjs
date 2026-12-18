/**
 * ZIP 2: compras das lojas com o sistema real (moedas, mochila, armaduras, ofertas e save).
 * `node tests/unit/itens/compra-na-loja.test.mjs`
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
const R = load('game/items/purchaseRules.ts');
const P = load('game/state/playerState.ts');
const S = load('game/items/shopPurchases.ts');
const C = load('game/items/shopCycle.ts');
const Save = load('game/state/saveState.ts');
const { ITEMS, SHOP_STOCK } = load('game/items/itemDefs.ts');
const { PLAZA_BAGS, BAGS } = load('game/items/bags.ts');
const { PLAZA_ARMORS, ARMORS } = load('game/items/armorDefs.ts');
const { shopPrice } = load('game/story/abilities.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');

const potion = SHOP_STOCK.find((id) => ITEMS[id].price > 0);
const price = () => shopPrice(ITEMS[potion].price);
const rich = () => P.addCoins(5000, false);

beforeEach(() => P.resetPlayerState());

describe('compra de item', () => {
  it('válida: desconta o preço exato e entrega 1 na mochila', () => {
    const r = S.purchaseItem(potion);
    assert.deepEqual(r, { ok: true, paid: price() });
    assert.equal(P.getCoins(), 40 - price());
    assert.equal(P.itemCount(potion), 1);
  });
  it('saldo insuficiente: nada muda e diz quanto falta', () => {
    P.spendCoins(P.getCoins());
    const r = S.purchaseItem(potion);
    assert.deepEqual(r, { ok: false, reason: 'insufficient', missing: price() });
    assert.equal(P.getCoins(), 0);
    assert.equal(P.itemCount(potion), 0);
  });
  it('com dívida (taxa de derrota) continua sem comprar', () => {
    P.chargeCoins(100);
    const before = P.getCoins();
    assert.equal(S.purchaseItem(potion).ok, false);
    assert.equal(P.getCoins(), before);
    assert.ok(before < 0);
  });
  it('mochila cheia: recusa antes de cobrar', () => {
    rich();
    for (let i = 0; i < 200; i++) if (!S.purchaseItem(potion).ok) break;
    const [coins, qty] = [P.getCoins(), P.itemCount(potion)];
    assert.deepEqual(S.purchaseItem(potion), { ok: false, reason: 'bag_full' });
    assert.equal(P.getCoins(), coins);
    assert.equal(P.itemCount(potion), qty);
  });
  it('produto inexistente ou sem preço não é vendido', () => {
    assert.equal(S.purchaseItem('nao_existe').reason, 'unavailable');
    assert.equal(P.getCoins(), 40);
  });
});

describe('mochilas e armaduras (uma de cada)', () => {
  const cases = [
    ['mochila', () => PLAZA_BAGS.find((b) => BAGS[b].price > 0), BAGS, S.purchaseBag, P.getOwnedBags],
    ['armadura', () => PLAZA_ARMORS.find((a) => ARMORS[a].price > 0), ARMORS, S.purchaseArmor, P.getOwnedArmors],
  ];
  for (const [name, pick, defs, buy, owned] of cases) {
    it(`${name}: compra uma vez; a segunda é recusada sem cobrar`, () => {
      rich();
      const id = pick();
      const before = P.getCoins();
      assert.equal(buy(id).ok, true);
      assert.equal(P.getCoins(), before - shopPrice(defs[id].price));
      assert.deepEqual(buy(id), { ok: false, reason: 'owned' });
      assert.equal(P.getCoins(), before - shopPrice(defs[id].price));
      assert.equal(owned().filter((x) => x === id).length, 1);
    });
  }
});

describe('oferta relâmpago', () => {
  it('não vende além das unidades, mesmo com a oferta antiga na mão', () => {
    rich();
    const offer = C.flashOffers('teste', SHOP_STOCK, 0)[0];
    for (let i = 0; i < offer.left; i++) assert.equal(S.purchaseFlash('teste', SHOP_STOCK, offer).ok, true);
    const coins = P.getCoins();
    assert.deepEqual(S.purchaseFlash('teste', SHOP_STOCK, offer), { ok: false, reason: 'soldout' });
    assert.equal(P.getCoins(), coins);
    assert.equal(P.itemCount(offer.itemId), offer.left);
  });
});

describe('falha durante a operação', () => {
  it('entrega que devolve false ou lança erro devolve o dinheiro', () => {
    for (const deliver of [() => false, () => { throw new Error('disco'); }]) {
      const r = R.runPurchase(S.coinWallet, { price: 25, deliver });
      assert.deepEqual(r, { ok: false, reason: 'error' });
      assert.equal(P.getCoins(), 40);
    }
  });
  it('preço inválido nunca é cobrado', () => {
    for (const bad of [null, -5, NaN]) assert.equal(R.runPurchase(S.coinWallet, { price: bad, deliver: () => true }).ok, false);
    assert.equal(P.getCoins(), 40);
  });
});

describe('toque repetido', () => {
  it('o mesmo produto só aceita outro toque depois da janela; outro produto não é afetado', () => {
    const lock = R.createPurchaseLock(600);
    assert.equal(lock.tryAcquire('a', 1000), true);
    assert.equal(lock.tryAcquire('a', 1100), false);
    assert.equal(lock.tryAcquire('a', 1599), false);
    assert.equal(lock.tryAcquire('b', 1100), true);
    assert.equal(lock.tryAcquire('a', 1600), true);
  });
});

describe('persistência no save', () => {
  it('saldo, mochila, armadura e oferta usada voltam depois de recarregar o mundo', async () => {
    await Save.createWorld(0, 'Loja', 'medium');
    Save.startSession(0, (await Save.listSlots())[0]);
    rich();
    const bag = PLAZA_BAGS.find((b) => BAGS[b].price > 0);
    const offer = C.flashOffers('persist', SHOP_STOCK, 0)[0];
    S.purchaseItem(potion);
    S.purchaseBag(bag);
    S.purchaseFlash('persist', SHOP_STOCK, offer);
    const [coins, inventory] = [P.getCoins(), { ...P.getInventory() }];
    assert.equal(await Save.saveGame({ x: 0, y: 0, facing: 'down' }), true);
    P.resetPlayerState();
    Save.startSession(0, (await Save.listSlots())[0]);
    assert.equal(P.getCoins(), coins);
    assert.deepEqual(P.getInventory(), inventory);
    assert.ok(P.getOwnedBags().includes(bag));
    assert.equal(C.flashOffers('persist', SHOP_STOCK, 0).find((o) => o.itemId === offer.itemId).left, offer.left - 1);
  });
});

describe('ligação nas lojas', () => {
  it('a loja usa o sistema de compra único e o feedback; o guarda-roupa trava o toque duplo', () => {
    const shop = read('src/game/world/ShopOverlay.tsx');
    for (const fn of ['purchaseItem', 'purchaseFlash', 'purchaseBag', 'purchaseArmor']) assert.match(shop, new RegExp(`${fn}\\(`));
    assert.match(shop, /attempt\(p\.key, \(\) =>/);
    assert.match(shop, /settle\(/);
    assert.doesNotMatch(shop, /spendCoins|addItem\(|giveBag\(|giveArmor\(/);
    assert.match(shop, /usePurchaseFeedback\(\)/);
    const cos = read('src/game/menu/CosmeticBrowser.tsx');
    assert.match(cos, /attempt\(`cos_\$\{selDef\.id\}`/);
    assert.match(cos, /Date\.now\(\) - boughtAt\.current < PURCHASE_LOCK_MS/);
  });
});
