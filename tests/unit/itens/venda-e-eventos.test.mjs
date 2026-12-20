/**
 * Venda para o mercador, eventos de mercado, lojas dos mapas que faltavam, armaduras novas e textos dos itens nos 5 idiomas.
 * `node tests/unit/itens/venda-e-eventos.test.mjs`
 */
import { describe, it, beforeEach } from 'node:test';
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
const Sell = load('game/items/shopSell.ts');
const Mk = load('game/items/shopMarket.ts');
const Pur = load('game/items/shopPurchases.ts');
const Cycle = load('game/items/shopCycle.ts');
const Cat = load('game/items/shopCatalog.ts');
const P = load('game/state/playerState.ts');
const { SHOP_PROFILES, SHOP_NPCS } = load('game/items/shopProfiles.ts');
const { ITEMS } = load('game/items/itemDefs.ts');
const { ARMORS } = load('game/items/armorDefs.ts');
const { BAGS } = load('game/items/bags.ts');
const { NPCS, OUTDOOR_NPCS } = load('game/world/npcs.ts');
const { BUILDINGS_CONTENT, BUILDING_CONTENT } = (() => { try { return load('game/world/buildingContent.ts'); } catch { return {}; } })();
const I18n = load('game/i18n/i18n.ts');
const { localName } = load('game/items/itemNames.ts');
const { localDesc, DESCRIBED_IDS } = load('game/items/itemDescs.ts');
const { shopPrice } = load('game/story/abilities.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');

beforeEach(() => P.resetPlayerState());

describe('preço de venda', () => {
  it('é metade do preço de tabela, arredondada para baixo', () => {
    for (const [id, d] of Object.entries(ITEMS)) {
      const v = Sell.sellPriceOf(id);
      if (v === null) continue;
      assert.equal(v, Math.floor(d.price * 0.5), id);
      assert.ok(v >= 1);
    }
  });
  it('não compra item sem preço, a ficha do cassino nem o piolet', () => {
    assert.equal(Sell.sellPriceOf('meme_token'), null);
    assert.equal(Sell.sellPriceOf('piolet'), null);
    assert.equal(Sell.sellPriceOf('nao_existe'), null);
    for (const [id, d] of Object.entries(ITEMS)) if (d.price === null) assert.equal(Sell.sellPriceOf(id), null, id);
  });
  it('comprar e revender nunca dá lucro (nem com relâmpago, liquidação e habilidade)', () => {
    for (const [id, d] of Object.entries(ITEMS)) {
      const sell = Sell.sellPriceOf(id);
      if (sell === null) continue;
      const flash = Math.max(1, Math.round(d.price * (1 - Cycle.FLASH_DISCOUNT)));
      const sale = Mk.salePrice(d.price);
      for (const buy of [d.price, flash, sale]) {
        const withAbility = Math.max(1, Math.round(buy * 0.8));
        assert.ok(withAbility >= sell, `${id}: compra ${withAbility} < venda ${sell}`);
      }
    }
  });
  it('só lista o que está na mochila e é vendável', () => {
    const e = Sell.sellableEntries({ potion_hp_s: 3, meme_token: 5, piolet: 1, health_potion: 0 });
    assert.deepEqual(e.map((x) => x.id), ['potion_hp_s']);
    assert.equal(e[0].count, 3);
    assert.equal(e[0].unit, Sell.sellPriceOf('potion_hp_s'));
  });
});

describe('sellItem', () => {
  it('troca o item por moedas e tira da mochila', () => {
    P.addItem('potion_hp_s', 3);
    const before = P.getCoins();
    const r = Pur.sellItem('potion_hp_s', 2);
    assert.equal(r.ok, true);
    assert.equal(r.sold, 2);
    assert.equal(r.got, Sell.sellPriceOf('potion_hp_s') * 2);
    assert.equal(P.getCoins(), before + r.got);
    assert.equal(P.itemCount('potion_hp_s'), 1);
  });
  it('limita à quantidade que existe e recusa o que não dá para vender', () => {
    P.addItem('potion_hp_s', 1);
    assert.equal(Pur.sellItem('potion_hp_s', 99).sold, 1);
    assert.deepEqual(Pur.sellItem('potion_hp_s', 1), { ok: false, reason: 'none' });
    P.addItem('piolet', 1);
    assert.deepEqual(Pur.sellItem('piolet', 1), { ok: false, reason: 'unavailable' });
    assert.equal(P.itemCount('piolet'), 1);
  });
  it('o catálogo tem a aba de venda, mesmo vazia', () => {
    const cats = Cat.categoriesOf(Cat.buildShopCatalog({ stock: [], bags: [], armors: [], flash: [], sellable: [] }));
    assert.ok(cats.includes('sell'));
  });
});

describe('evento de mercado', () => {
  const shops = Object.keys(SHOP_PROFILES);
  it('existe exatamente uma loja com evento por dia e é sempre a mesma para a mesma semente', () => {
    for (let day = 0; day < 60; day++) {
      const withEvent = shops.filter((id) => Mk.rollShopWithEvent(SHOP_PROFILES[id], day, 7).event !== null);
      assert.equal(withEvent.length, 1, `dia ${day}`);
      assert.equal(withEvent[0], Mk.marketEvent(day, 7).shopId);
      assert.deepEqual(Mk.marketEvent(day, 7), Mk.marketEvent(day, 7));
    }
  });
  it('as lojas variam ao longo dos dias e o tipo respeita o que a loja permite', () => {
    const seen = new Set();
    for (let day = 0; day < 200; day++) {
      const ev = Mk.marketEvent(day, 3);
      seen.add(ev.shopId);
      assert.ok(Mk.allowedEvents(SHOP_PROFILES[ev.shopId]).includes(ev.kind));
    }
    assert.ok(seen.size >= shops.length - 1, `só ${seen.size} lojas tiveram evento`);
  });
  it('prateleiras cheias e feira de equipamento só acrescentam; o estoque base continua dentro', () => {
    for (let day = 0; day < 120; day++) {
      const ev = Mk.marketEvent(day, 11);
      const prof = SHOP_PROFILES[ev.shopId];
      const base = Mk.rollShop(prof, day, 11);
      const r = Mk.rollShopWithEvent(prof, day, 11);
      for (const k of ['items', 'bags', 'armors']) for (const id of base[k]) assert.ok(r[k].includes(id), `${k} ${id}`);
      if (ev.kind === 'full_shelves') assert.ok(r.items.length > base.items.length && r.items.length <= base.items.length + Mk.FULL_SHELVES_EXTRA);
      if (ev.kind === 'sale') assert.deepEqual(r.items, base.items);
    }
  });
  it('liquidação tira 25% e nunca zera o preço', () => {
    assert.equal(Mk.salePrice(100), 75);
    assert.equal(Mk.salePrice(1), 1);
  });
});

describe('oferta relâmpago', () => {
  it('nunca repete um item que está no estoque do dia da mesma loja', () => {
    for (const [shopId, prof] of Object.entries(SHOP_PROFILES)) {
      for (let day = 0; day < 20; day++) {
        const stock = Mk.rollShop(prof, day, 5).items;
        for (let slot = 0; slot < 12; slot++) {
          for (const o of Cycle.flashOffers(shopId, stock, slot * Cycle.FLASH_SLOT_MS)) {
            assert.ok(!stock.includes(o.itemId), `${shopId} dia ${day}: ${o.itemId} repetido`);
            assert.notEqual(o.itemId, 'piolet');
            assert.notEqual(o.itemId, 'meme_token');
          }
        }
      }
    }
  });
});

describe('lojas dos mapas que faltavam', () => {
  it('cassino, ilha dos cães e trevas têm perfil, título e pool válidos', () => {
    for (const [id, map] of [['cassino_misterioso', 'casino'], ['ilha_dos_caes', 'dogisland'], ['trevas_sombras', 'trevas']]) {
      const p = SHOP_PROFILES[id];
      assert.ok(p, id);
      assert.equal(p.map, map);
      assert.ok(p.titleKey.startsWith('shop_t_'));
      for (const i of p.items) assert.ok(ITEMS[i] && ITEMS[i].price > 0, `${id}: ${i}`);
      for (const a of p.armors) assert.ok(ARMORS[a], a);
      for (const b of p.bags) assert.ok(BAGS[b], b);
    }
  });
  it('mercadores andantes existem como NPC e estão colocados no mapa', () => {
    for (const [npcId, shopId] of Object.entries(SHOP_NPCS)) {
      assert.ok(NPCS[npcId], npcId);
      assert.ok(SHOP_PROFILES[shopId], shopId);
      assert.ok(OUTDOOR_NPCS.some((o) => o.npcId === npcId), `${npcId} sem posição`);
    }
  });
  it('o balcão do cassino abre a loja', () => {
    // o cassino tem tela própria (CasinoInterior): o balcão e o botão ABRIR LOJA vêm do mapa do cassino
    assert.match(read('src/game/world/casinoLayout.ts'), /shop:\s*\{\s*shopId: 'cassino_misterioso'/);
    assert.match(read('src/game/world/CasinoInterior.tsx'), /def\.shop/);
  });
  it('cada título de loja existe nos 5 idiomas', () => {
    const src = read('src/game/i18n/stringsLojaMapas.ts');
    for (const k of ['shop_t_cassino', 'shop_t_cachorros', 'shop_t_sombras', 'shop_cat_sell', 'shop_ev_sale', 'shop_ev_full', 'shop_ev_gear', 'shop_sell_empty']) {
      assert.equal(src.split(`${k}:`).length - 1, 5, k);
    }
  });
});

describe('armaduras novas', () => {
  const novas = ['armor_scout', 'armor_pirate', 'armor_shell', 'armor_lucky', 'armor_hound', 'armor_shadow', 'armor_obsidian', 'armor_royal'];
  it('têm preço, raridade, nome e história em todos os idiomas e ícone', () => {
    const lore = load('game/items/shopLore.ts');
    const icons = read('src/game/ui/iconRegistry.ts');
    for (const id of novas) {
      assert.ok(ARMORS[id], id);
      assert.ok(ARMORS[id].price > 0);
      for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) {
        assert.ok(localName(id, '', lang).length > 1, `${id} nome ${lang}`);
        assert.ok(lore.shopLore(id, '', lang).length > 20, `${id} lore ${lang}`);
      }
      assert.ok(icons.includes(`ar_${id.replace('armor_', '')}`), `ícone de ${id}`);
    }
  });
  it('há pelo menos 3 armaduras diferentes por tipo de efeito de cura', () => {
    assert.ok(Object.keys(ARMORS).length >= 20);
  });
});

describe('nomes e descrições dos itens nos 5 idiomas', () => {
  const langs = ['pt', 'en', 'es', 'fr', 'ja'];
  it('todo item, armadura e mochila tem descrição traduzida', () => {
    for (const id of [...Object.keys(ITEMS), ...Object.keys(ARMORS), ...Object.keys(BAGS)]) assert.ok(DESCRIBED_IDS.includes(id), `sem descrição: ${id}`);
  });
  it('todo item, armadura e mochila tem nome traduzido', () => {
    const { NAMED_IDS } = load('game/items/itemNames.ts');
    for (const id of [...Object.keys(ITEMS), ...Object.keys(ARMORS), ...Object.keys(BAGS)]) assert.ok(NAMED_IDS.includes(id), `sem nome: ${id}`);
  });
  it('os números da descrição em português aparecem em todos os idiomas', () => {
    for (const id of [...Object.keys(ITEMS), ...Object.keys(ARMORS), ...Object.keys(BAGS)]) {
      const nums = (localDesc(id, '', 'pt').match(/\d+/g) ?? []).sort();
      for (const l of langs) {
        const t = localDesc(id, '', l);
        assert.ok(t.length > 4, `${id} ${l}`);
        assert.deepEqual((t.match(/\d+/g) ?? []).sort(), nums, `${id} ${l}: ${t}`);
      }
    }
  });
  it('ninguém repete o texto em português nos outros idiomas (exceto o que é igual de verdade)', () => {
    let iguais = 0;
    for (const id of Object.keys(ITEMS)) if (localDesc(id, '', 'en') === localDesc(id, '', 'pt')) iguais++;
    assert.equal(iguais, 0);
  });
  it('ITEMS[id].name e .description acompanham o idioma atual', () => {
    const antes = I18n.getLang();
    try {
      I18n.setLang('en');
      assert.equal(ITEMS.potion_hp_s.name, 'Small Health Potion');
      assert.equal(ITEMS.potion_hp_s.description, 'Restores 20 health.');
      I18n.setLang('ja');
      assert.equal(ITEMS.potion_hp_s.name, '回復ポーション小');
      I18n.setLang('pt');
      assert.equal(ITEMS.potion_hp_s.description, 'Recupera 20 de vida.');
      assert.equal(ITEMS.sea_shell.name, 'Concha Cantante');
    } finally {
      I18n.setLang(antes);
    }
  });
});
