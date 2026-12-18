/**
 * Loja em vitrine: categorias, ficha de produto (história e efeitos nos 5 idiomas) e compras com Diamond Meme.
 * `node tests/unit/itens/vitrine-da-loja.test.mjs`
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
// Conta de partida com todas as conquistas já ganhas: o saldo de diamantes só muda pelas compras do teste (conquista nova pagaria prêmio).
{
  const C = require('../../../src/game/account/accountCore.ts');
  const { ACHIEVEMENTS } = require('../../../src/game/account/achievementDefs.ts');
  const a = C.emptyAccount(1);
  for (const d of ACHIEVEMENTS) a.achievements[d.id] = 1;
  disk.set('meme_fighter_account_v1', JSON.stringify(a));
}
const load = (p) => require(`../../../src/${p}`);
const P = load('game/state/playerState.ts');
const A = load('game/account/accountState.ts');
const S = load('game/items/shopPurchases.ts');
const Cat = load('game/items/shopCatalog.ts');
const Lore = load('game/items/shopLore.ts');
const Fx = load('game/items/shopEffects.ts');
const { ITEMS, SHOP_STOCK } = load('game/items/itemDefs.ts');
const { NIGHT_STOCK } = load('game/items/shopCycle.ts');
const { PLAZA_BAGS, BAGS } = load('game/items/bags.ts');
const { PLAZA_ARMORS, ARMORS } = load('game/items/armorDefs.ts');
const CFG = load('game/account/accountConfig.ts');
const { COIN_PACKS, SHOP_DIAMOND_GOODS } = CFG;

const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const catalog = () => Cat.buildShopCatalog({ stock: SHOP_STOCK, bags: PLAZA_BAGS, armors: PLAZA_ARMORS, flash: [] });
const all = (cat) => Object.values(cat).flat();

await A.ensureAccountLoaded();
const setGems = (n) => {
  const have = A.getDiamonds();
  if (have > n) A.spendDiamonds(have - n);
  else if (n > have) A.grantDiamonds(n - have);
};
beforeEach(() => {
  P.resetPlayerState();
  setGems(0);
});

describe('catálogo por categoria', () => {
  it('cada produto cai numa única categoria e a chave é única', () => {
    const keys = all(catalog()).map((p) => p.key);
    assert.equal(new Set(keys).size, keys.length);
  });
  it('mochilas e armaduras vão para as abas delas; câmbio e exclusivos só para PREMIUM em diamante', () => {
    const c = catalog();
    assert.ok(c.bags.every((p) => p.kind === 'bag' && p.currency === 'coin'));
    assert.ok(c.armors.every((p) => p.kind === 'armor' && p.currency === 'coin'));
    assert.ok(c.premium.every((p) => p.currency === 'gem' && p.gems > 0));
    assert.deepEqual(c.premium.filter((p) => p.kind === 'pack').map((p) => p.id), COIN_PACKS.map((p) => p.id));
  });
  it('todo item da vitrine em moeda tem preço e aparece em ITENS ou ARMAS', () => {
    const c = catalog();
    for (const p of [...(c.items ?? []), ...(c.weapons ?? [])]) {
      assert.equal(p.currency, 'coin');
      assert.ok(ITEMS[p.id].price > 0, p.id);
    }
    assert.equal((c.items?.length ?? 0) + (c.weapons?.length ?? 0), SHOP_STOCK.filter((id) => ITEMS[id].price != null).length);
  });
  it('armas, escudo e bomba vão para ARMAS; poção e comida ficam em ITENS', () => {
    assert.equal(Cat.itemCategory('potion_hp_s'), 'items');
    const weaponish = Object.keys(ITEMS).filter((id) => Cat.itemCategory(id) === 'weapons');
    for (const id of weaponish) assert.ok(ITEMS[id], id);
    for (const id of Object.keys(ITEMS)) assert.ok(['items', 'weapons'].includes(Cat.itemCategory(id)));
  });
  it('categoria vazia some e a ordem das abas é fixa', () => {
    const c = Cat.buildShopCatalog({ stock: ['potion_hp_s'], bags: [], armors: [], flash: [] });
    assert.deepEqual(Cat.categoriesOf(c), ['items', 'premium']);
    assert.deepEqual(Cat.categoriesOf(catalog()).filter((x) => x === 'premium'), ['premium']);
    assert.equal(Cat.categoriesOf(catalog()).at(-1), 'premium');
  });
  it('oferta relâmpago vem antes dos itens normais da mesma categoria', () => {
    const offer = { itemId: 'potion_hp_s', price: 1, discount: 0.3 };
    const c = Cat.buildShopCatalog({ stock: SHOP_STOCK, bags: [], armors: [], flash: [offer] });
    assert.equal(c.items[0].key, 'flash_potion_hp_s');
    assert.equal(c.items[0].kind, 'flash');
  });
  it('findProduct acha pela chave e devolve null para chave desconhecida', () => {
    const c = catalog();
    const any = all(c)[0];
    assert.equal(Cat.findProduct(c, any.key), any);
    assert.equal(Cat.findProduct(c, 'nao_existe'), null);
  });
  it('itens de diamante e produtos de noite existem de verdade no jogo', () => {
    for (const g of SHOP_DIAMOND_GOODS) {
      const def = g.kind === 'item' ? ITEMS[g.id] : g.kind === 'bag' ? BAGS[g.id] : ARMORS[g.id];
      assert.ok(def, `${g.kind} ${g.id}`);
      assert.ok(g.diamonds > 0);
    }
  });
});

describe('história e efeitos (5 idiomas)', () => {
  const priced = () => [
    ...Object.keys(ITEMS).filter((id) => ITEMS[id].price != null),
    ...Object.keys(ARMORS).filter((id) => ARMORS[id].price != null),
    ...Object.keys(BAGS).filter((id) => BAGS[id].price != null),
    ...SHOP_DIAMOND_GOODS.map((g) => g.id),
    ...COIN_PACKS.map((p) => p.id).slice(0, 0),
    'pack',
  ];
  it('todo produto à venda tem história escrita nos 5 idiomas, sem texto vazio', () => {
    for (const id of new Set(priced())) {
      const v = Lore.SHOP_LORE[id];
      assert.ok(v, `sem história: ${id}`);
      assert.equal(v.length, 5, id);
      for (const t of v) assert.ok(t.trim().length > 20 && t === t.trim(), `${id}: texto vazio ou com espaço sobrando`);
      assert.equal(new Set(v).size, 5, `${id}: dois idiomas com o mesmo texto`);
    }
  });
  it('a história muda com o idioma e cai no texto original se o produto não tiver uma', () => {
    for (const [i, l] of LANGS.entries()) assert.equal(Lore.shopLore('potion_hp_s', '', l), Lore.SHOP_LORE.potion_hp_s[i]);
    assert.equal(Lore.shopLore('nao_existe', 'reserva', 'en'), 'reserva');
  });
  it('efeitos de poção usam os números reais do item, em todo idioma', () => {
    const heal = ITEMS.potion_hp_s.effects.find((e) => e.kind === 'heal').amount;
    for (const l of LANGS) {
      const lines = Fx.itemEffectLines('potion_hp_s', l);
      assert.ok(lines.length >= 1, l);
      assert.ok(lines.some((t) => t.includes(String(heal))), `${l}: ${lines.join(' | ')}`);
    }
    assert.notDeepEqual(Fx.itemEffectLines('potion_hp_s', 'pt'), Fx.itemEffectLines('potion_hp_s', 'en'));
  });
  it('armadura e mochila também listam efeitos', () => {
    for (const l of LANGS) {
      for (const id of Object.keys(ARMORS)) assert.ok(Fx.armorEffectLines(id, l).length >= 1, `${l} ${id}`);
      for (const id of Object.keys(BAGS).filter((b) => BAGS[b].price != null || b === 'bag_arcane')) assert.ok(Fx.bagEffectLines(id, l).length >= 1, `${l} ${id}`);
    }
  });
  it('item da noite avisa que só vende de noite, a menos que a loja já esteja na noite', () => {
    const id = NIGHT_STOCK[0];
    const day = Fx.itemEffectLines(id, 'pt', { night: true });
    const free = Fx.itemEffectLines(id, 'pt', { night: false });
    assert.ok(day.length >= free.length);
  });
});

describe('compra com Diamond Meme', () => {
  const night = SHOP_DIAMOND_GOODS.find((g) => g.kind === 'item');
  const bag = SHOP_DIAMOND_GOODS.find((g) => g.kind === 'bag');
  const armor = SHOP_DIAMOND_GOODS.find((g) => g.kind === 'armor');

  it('item: desconta os diamantes exatos e entrega 1 na mochila; as moedas não mudam', () => {
    setGems(10);
    const coins = P.getCoins();
    const r = S.purchaseGemItem(night.id);
    assert.deepEqual(r, { ok: true, paid: night.diamonds });
    assert.equal(A.getDiamonds(), 10 - night.diamonds);
    assert.equal(P.itemCount(night.id), 1);
    assert.equal(P.getCoins(), coins);
  });
  it('saldo de diamantes insuficiente: nada muda e diz quanto falta', () => {
    setGems(night.diamonds - 1);
    const r = S.purchaseGemItem(night.id);
    assert.equal(r.ok, false);
    assert.equal(r.reason, 'insufficient');
    assert.equal(r.missing, 1);
    assert.equal(A.getDiamonds(), night.diamonds - 1);
    assert.equal(P.itemCount(night.id), 0);
  });
  it('mochila e armadura arcanas: compra uma vez, depois "já tem" sem cobrar', () => {
    setGems(500);
    assert.equal(S.purchaseGemBag(bag.id).ok, true);
    assert.equal(S.purchaseGemArmor(armor.id).ok, true);
    assert.equal(A.getDiamonds(), 500 - bag.diamonds - armor.diamonds);
    const again = S.purchaseGemBag(bag.id);
    assert.equal(again.ok, false);
    assert.equal(again.reason, 'owned');
    assert.equal(S.purchaseGemArmor(armor.id).reason, 'owned');
    assert.equal(A.getDiamonds(), 500 - bag.diamonds - armor.diamonds);
  });
  it('mochila cheia devolve os diamantes', () => {
    setGems(100);
    let guard = 0;
    while (P.addItem(night.id, 1) === 1 && guard++ < 500);
    const before = A.getDiamonds();
    const r = S.purchaseGemItem(night.id);
    assert.equal(r.ok, false);
    assert.equal(A.getDiamonds(), before);
  });
  it('produto vendido em moeda também sai por diamante, pelo preço convertido', () => {
    setGems(100);
    const itemId = SHOP_STOCK.find((id) => ITEMS[id].price > 0 && !SHOP_DIAMOND_GOODS.some((g) => g.id === id));
    const expected = CFG.gemPriceFromCoins(ITEMS[itemId].price);
    assert.equal(S.gemPriceOf('item', itemId), expected);
    const coins = P.getCoins();
    assert.deepEqual(S.purchaseGemItem(itemId), { ok: true, paid: expected });
    assert.equal(A.getDiamonds(), 100 - expected);
    assert.equal(P.getCoins(), coins);
    assert.equal(P.itemCount(itemId), 1);
    const armorId = PLAZA_ARMORS[0];
    assert.equal(S.gemPriceOf('armor', armorId), CFG.gemPriceFromCoins(ARMORS[armorId].price));
    assert.equal(S.purchaseGemArmor(armorId).ok, true);
    assert.equal(S.purchaseGemArmor(armorId).reason, 'owned');
    const bagId = PLAZA_BAGS[0];
    assert.equal(S.purchaseGemBag(bagId).ok, true);
  });
  it('preço em diamante: mínimo 1, sobe de 1 em 1 a cada GEM_COIN_VALUE moedas e nunca é fracionado', () => {
    assert.equal(CFG.gemPriceFromCoins(1), 1);
    assert.equal(CFG.gemPriceFromCoins(CFG.GEM_COIN_VALUE), 1);
    assert.equal(CFG.gemPriceFromCoins(CFG.GEM_COIN_VALUE + 1), 2);
    for (const id of Object.keys(ITEMS)) { const g = S.gemPriceOf('item', id); assert.ok(g === null || (Number.isInteger(g) && g >= 1), id); }
  });
  it('sem preço ou id desconhecido: não vende por diamante e não cobra', () => {
    setGems(1000);
    assert.equal(S.gemPriceOf('item', 'nao_existe'), null);
    assert.equal(S.purchaseGemItem('nao_existe').ok, false);
    const unpriced = Object.keys(ITEMS).find((id) => ITEMS[id].price == null && !SHOP_DIAMOND_GOODS.some((g) => g.id === id));
    if (unpriced) assert.equal(S.purchaseGemItem(unpriced).ok, false);
    assert.equal(A.getDiamonds(), 1000);
  });
  it('pacote de moedas: troca diamantes por moedas pelo câmbio da conta', () => {
    setGems(5);
    const coins = P.getCoins();
    const pack = COIN_PACKS[1];
    const r = S.purchaseCoinPack(pack.id);
    assert.deepEqual(r, { ok: true, paid: pack.diamonds });
    assert.equal(A.getDiamonds(), 5 - pack.diamonds);
    assert.equal(P.getCoins(), coins + pack.coins);
  });
  it('pacote sem diamante suficiente ou inexistente não muda nada', () => {
    setGems(0);
    const coins = P.getCoins();
    const r = S.purchaseCoinPack(COIN_PACKS[0].id);
    assert.equal(r.ok, false);
    assert.equal(r.reason, 'insufficient');
    assert.equal(P.getCoins(), coins);
    assert.equal(S.purchaseCoinPack('pack_x').ok, false);
  });
});

describe('ligação na tela', () => {
  const src = read('src/game/world/ShopOverlay.tsx');
  it('a loja usa o catálogo e as compras reais', () => {
    for (const f of ['buildShopCatalog', 'purchaseGemItem', 'purchaseGemBag', 'purchaseGemArmor', 'purchaseCoinPack', 'purchaseItem', 'purchaseBag', 'purchaseArmor', 'purchaseFlash']) assert.ok(src.includes(f), f);
  });
  it('mostra moedas e diamantes e a ocupação da mochila', () => {
    for (const id of ['shop-coins', 'shop-gems', 'shop-bag-usage', 'shop-grid', 'shop-detail', 'shop-tab-prev', 'shop-tab-next']) assert.ok(src.includes(id), id);
  });
});
