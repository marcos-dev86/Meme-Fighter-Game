/**
 * Lojas por mapa com estoque sorteado a cada meia-noite e catálogo ampliado.
 * `node tests/unit/itens/loja-diaria-por-mapa.test.mjs`
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import Module from 'node:module';

const require = createRequire(import.meta.url);
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub(), construct: () => stub() });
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
const { SHOP_PROFILES, allShopItemIds } = load('game/items/shopProfiles.ts');
const M = load('game/items/shopMarket.ts');
const Ext = load('game/state/saveExt.ts');
const { ITEMS } = load('game/items/itemDefs.ts');
const { ARMORS } = load('game/items/armorDefs.ts');
const { BAGS } = load('game/items/bags.ts');
const { CYCLE_MS } = load('game/state/timeState.ts');
const Lore = load('game/items/shopLore.ts');
const Names = load('game/items/itemNames.ts');
const Fx = load('game/items/shopEffects.ts');
const { gemPriceOf } = load('game/items/shopPurchases.ts');
const { t, setLang } = load('game/i18n/i18n.ts');

const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const profiles = Object.values(SHOP_PROFILES);
const priced = (r) => Object.values(r).filter((d) => d.price != null);

describe('catálogo ampliado', () => {
  it('tem bem mais produtos à venda do que antes (36 itens, 4 armaduras, 2 mochilas)', () => {
    assert.ok(priced(ITEMS).length >= 58, String(priced(ITEMS).length));
    assert.ok(priced(ARMORS).length >= 10);
    assert.ok(priced(BAGS).length >= 6);
  });
  it('todo produto novo tem ícone pixel-art próprio, nome e história nos 5 idiomas', () => {
    const icons = read('src/game/ui/iconRegistry.ts');
    const novos = [...priced(ITEMS), ...priced(ARMORS), ...priced(BAGS)].filter((d) => /^(it_|ar_|bg_)/.test(d.icon));
    assert.ok(novos.length >= 32, String(novos.length));
    for (const d of novos) {
      assert.ok(icons.includes(`${d.icon}:`) || icons.includes(`'${d.icon}'`) || icons.includes(`${d.icon} `), d.icon);
      assert.ok(fs.existsSync(new URL(`../../../assets/icons/${d.icon}.png`, import.meta.url)), d.icon);
      const names = Names.localName(d.id, '', 'pt');
      assert.ok(names, d.id);
      const seen = new Set();
      for (const l of LANGS) {
        const n = Names.localName(d.id, '', l);
        const lore = Lore.shopLore(d.id, '', l);
        assert.ok(n && n.trim() === n, `${d.id} ${l} nome`);
        assert.ok(lore.length > 20 && lore.trim() === lore, `${d.id} ${l} história`);
        seen.add(lore);
      }
      assert.equal(seen.size, 5, `${d.id} textos iguais`);
    }
  });
  it('todo produto à venda tem nome nos 5 idiomas e pelo menos um efeito na ficha', () => {
    for (const d of priced(ITEMS)) {
      for (const l of LANGS) assert.ok(Names.localName(d.id, '', l), `${d.id} ${l}`);
      if (d.id !== 'meme_token') assert.ok(Fx.itemEffectLines(d.id, 'pt').length >= 1, d.id);
    }
    for (const d of priced(ARMORS)) assert.ok(Fx.armorEffectLines(d.id, 'pt').length >= 1 && Names.localName(d.id, '', 'ja'), d.id);
    for (const d of priced(BAGS)) assert.ok(Fx.bagEffectLines(d.id, 'pt').length >= 1 && Names.localName(d.id, '', 'fr'), d.id);
  });
  it('os produtos novos têm preço em diamante pela regra de sempre (≥ 1)', () => {
    for (const id of ['strawberry_basket', 'banquet', 'w_shuriken']) assert.ok(gemPriceOf('item', id) >= 1, id);
  });
  it('nenhum item secreto ou só-achado entra em loja', () => {
    for (const id of allShopItemIds()) {
      assert.ok(ITEMS[id], id);
      assert.notEqual(ITEMS[id].price, null, id);
      assert.notEqual(ITEMS[id].rarity, 'secret', id);
    }
    for (const p of profiles) {
      for (const id of p.armors) assert.ok(ARMORS[id] && ARMORS[id].price != null && ARMORS[id].rarity !== 'secret', id);
      for (const id of p.bags) assert.ok(BAGS[id] && BAGS[id].price != null, id);
    }
  });
});

describe('uma loja diferente para cada mapa', () => {
  it('há lojas em main, gelo, vulcão, fragmentos, acampamento e mar, com título traduzido', () => {
    const maps = new Set(profiles.map((p) => p.map));
    for (const m of ['main', 'gelo', 'vulcao', 'fragments', 'camp', 'sea']) assert.ok(maps.has(m), m);
    for (const l of LANGS) {
      setLang(l);
      for (const p of profiles) {
        const s = t(p.titleKey);
        assert.ok(s && s !== p.titleKey, `${p.id} ${l}`);
      }
    }
    setLang('pt');
  });
  it('cada loja sorteia só parte do próprio catálogo, e o catálogo de cada uma é diferente', () => {
    for (const p of profiles) {
      assert.ok(p.itemCount > 0 && p.itemCount <= p.items.length, p.id);
      if (p.map !== 'sea') assert.ok(p.itemCount < p.items.length, `${p.id} não pode vender tudo`);
    }
    const sig = new Set(profiles.map((p) => p.items.join(',')));
    assert.equal(sig.size, profiles.length);
  });
  it('o piolet está sempre à venda na loja do gelo e a alga crocante nas lojas do mar', () => {
    for (let day = 0; day < 60; day++) {
      assert.ok(M.rollShop(SHOP_PROFILES.loja_gelo, day, 7).items.includes('piolet'), `dia ${day}`);
      assert.ok(M.rollShop(SHOP_PROFILES.dive_mercadora_sirena, day, 7).items.includes('kelp_snack'));
      assert.ok(M.rollShop(SHOP_PROFILES.dive_mercador_cardume, day, 7).items.includes('kelp_snack'));
    }
  });
  it('as lojas do vulcão, das ruínas e do acampamento são prédios que já existem no mapa', () => {
    const b = read('src/game/world/buildingContent.ts');
    for (const id of ['loja_gelo', 'loja_vulcao', 'loja_abandonada', 'salao_camp', 'plaza_shop']) assert.ok(new RegExp(`shop: '${id}'`).test(b), id);
    const io = read('src/game/world/InteriorOverlay.tsx');
    assert.ok(io.includes('profile={building?.shop ??') && io.includes('profile="plaza_shop_battle"'));
    assert.ok(read('src/game/dive/DiveOverlay.tsx').includes('profile={`dive_${shopNpc.id}`}'));
  });
});

describe('estoque sorteado', () => {
  it('mesma loja, mesmo dia e mesmo mundo dão sempre o mesmo estoque', () => {
    for (const p of profiles) assert.deepEqual(M.rollShop(p, 12, 99), M.rollShop(p, 12, 99), p.id);
  });
  it('respeita as quantidades, só usa itens do catálogo da loja e sem repetir', () => {
    for (const p of profiles) {
      for (let day = 0; day < 30; day++) {
        const r = M.rollShop(p, day, 5);
        assert.equal(r.items.length, p.itemCount, p.id);
        assert.equal(new Set(r.items).size, r.items.length);
        assert.ok(r.items.every((id) => p.items.includes(id)));
        assert.equal(r.bags.length, Math.min(p.bagCount, p.bags.length));
        assert.equal(r.armors.length, Math.min(p.armorCount, p.armors.length));
        assert.ok(r.armors.every((id) => p.armors.includes(id)) && r.bags.every((id) => p.bags.includes(id)));
      }
    }
  });
  it('dia diferente, loja diferente ou mundo diferente mudam o estoque', () => {
    const p = SHOP_PROFILES.plaza_shop;
    const days = new Set();
    for (let d = 0; d < 20; d++) days.add(M.rollShop(p, d, 1).items.join(','));
    assert.ok(days.size >= 15, `só ${days.size} estoques diferentes em 20 dias`);
    const seeds = new Set();
    for (let s = 0; s < 20; s++) seeds.add(M.rollShop(p, 3, s).items.join(','));
    assert.ok(seeds.size >= 15);
    assert.notDeepEqual(M.rollShop(SHOP_PROFILES.loja_vulcao, 3, 1).items, M.rollShop(SHOP_PROFILES.salao_camp, 3, 1).items);
  });
  it('com o tempo, todo item de cada loja aparece alguma vez', () => {
    for (const p of profiles) {
      const seen = new Set();
      for (let d = 0; d < 400; d++) M.rollShop(p, d, 11).items.forEach((id) => seen.add(id));
      assert.equal(seen.size, p.items.length, `${p.id}: ${p.items.filter((i) => !seen.has(i)).join(',')}`);
    }
  });
  it('a semente do mundo é salva e restaurada pelo save', () => {
    M.setShopSeed(123456);
    const snap = Ext.snapshotExts();
    assert.deepEqual(snap.shopMarket, { seed: 123456 });
    M.setShopSeed(1);
    Ext.restoreExts(snap);
    assert.equal(M.getShopSeed(), 123456);
    Ext.restoreExts({});
    assert.ok(Number.isInteger(M.getShopSeed()));
  });
});

describe('integração com o save', () => {
  it('o módulo do mercado está na lista de extensões de save (senão a semente nunca seria gravada)', () => {
    assert.ok(/import '..\/items\/shopMarket';/.test(read('src/game/state/registerExts.ts')));
  });
});

describe('renovação à meia-noite', () => {
  const H = CYCLE_MS / 24; // uma hora do jogo
  it('no relógio do jogo o dia vira às 00:00 (18 horas depois das 06:00 do começo do ciclo)', () => {
    const at = (h) => M.marketDayKey(h * H, 'game');
    assert.equal(at(0), at(17.9));
    assert.equal(at(18) - at(17.99), 1);
    assert.equal(at(18), at(23.9));
    assert.equal(at(24 + 17.99), at(24 + 0.1));
    assert.equal(at(24 + 18), at(18) + 1);
  });
  it('o tempo que falta para renovar bate com o relógio e nunca passa de um ciclo', () => {
    assert.equal(Math.round(M.msUntilRenewal(18 * H - 1000, 'game')), 1000);
    assert.equal(M.msUntilRenewal(18 * H, 'game'), CYCLE_MS);
    for (const ms of [0, 5, 1e6, 12345678]) assert.ok(M.msUntilRenewal(ms, 'game') > 0 && M.msUntilRenewal(ms, 'game') <= CYCLE_MS);
  });
  it('no modo relógio real o dia vira à meia-noite local', () => {
    const a = new Date(2026, 11, 17, 23, 59, 30);
    const b = new Date(2026, 11, 18, 0, 0, 30);
    assert.equal(M.marketDayKey(0, 'real', b) - M.marketDayKey(0, 'real', a), 1);
    assert.equal(M.marketDayKey(0, 'real', new Date(2026, 11, 17, 0, 0, 1)), M.marketDayKey(0, 'real', a));
    assert.equal(Math.round(M.msUntilRenewal(0, 'real', a) / 1000), 30);
  });
  it('o modo padrão é o do relógio do jogo e dá para trocar numa constante', () => {
    assert.equal(M.SHOP_RENEWAL_MODE, 'game');
    assert.ok(/export const SHOP_RENEWAL_MODE: RenewalMode = 'game'/.test(read('src/game/items/shopMarket.ts')));
  });
});
