/**
 * Lote 5 das campanhas: Dragão de Gelo ("Derreter sem se Desfazer") e Dragão Sombrio ("O Vilão Sem Convite").
 * Cobre o que é específico delas: missões, secretas, habilidades de Exploração e Versus, supremas (Palavra Inteira e Replantio),
 * árvores, ícones, cutscenes e textos. Os testes genéricos de estrutura rodam em campanhas-gadigago-e-orc.test.mjs.
 *   node tests/unit/historia/campanhas-ice-dragon-e-shadow-dragon.test.mjs
 */
import { createRequire } from 'node:module';
import Module from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const store = new Map();
const AS = { getItem: async (k) => (store.has(k) ? store.get(k) : null), setItem: async (k, v) => { store.set(k, v); }, removeItem: async (k) => { store.delete(k); } };
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub() });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (/^(react-native|expo|@expo|react-native-)/.test(req)) return stub();
  if (req === '@react-native-async-storage/async-storage') return { __esModule: true, default: AS };
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const REG = require('../../../src/game/story/campaigns/registry.ts');
const IC = require('../../../src/game/story/campaigns/iceDragon.ts');
const SD = require('../../../src/game/story/campaigns/shadowDragon.ts');
const WG = require('../../../src/game/world/worldGen.ts');
const CS = require('../../../src/game/story/cutscenes.ts');
const A = require('../../../src/game/story/abilities.ts');
const SUP = require('../../../src/game/battle/supremes.ts');
const SKI = require('../../../src/game/items/skills.ts');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');
const { STRINGS_LOTE3 } = require('../../../src/game/i18n/stringsLote3.ts');
const { STRINGS_ICE_DRAGON } = require('../../../src/game/i18n/stringsIceDragon.ts');
const { STRINGS_SHADOW_DRAGON } = require('../../../src/game/i18n/stringsShadowDragon.ts');
const { STORY_CHARACTERS } = require('../../../src/game/story/characters.ts');

const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];
const SOLID = new Set(['water', 'tree', 'rock', 'wall', 'lava', 'shop', 'house', 'cliff']);
const walkable = (x, y) => {
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) if (SOLID.has(WG.getWorldTile(x + ox, y + oy))) return false;
  return true;
};
const fighter = (k) => createFighter(k, 1);
const mainOf = (id) => REG.CAMPAIGNS[id].missions.filter((m) => !m.secret && !m.branch && !m.final);

describe('Dragão de Gelo: Derreter sem se Desfazer', () => {
  const camp = REG.CAMPAIGNS.ice_dragon;
  it('tem 15 missões principais, a missão final, 3 secretas e 3 finais', () => {
    assert.equal(mainOf('ice_dragon').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'power', 'union']);
  });
  it('começa no cume da Ilha Gelada, em terreno andável, com o Toque de Gelo registrado', () => {
    assert.ok(walkable(IC.ICE_DRAGON_SPAWN.x, IC.ICE_DRAGON_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.ice_dragon.spawn, IC.ICE_DRAGON_SPAWN);
    assert.equal(STORY_CHARACTERS.ice_dragon.ability.id, 'toque_de_gelo');
    assert.equal(STORY_CHARACTERS.ice_dragon.unlockedByDefault, false);
  });
  it('o Sahur Evil espera num ponto andável e é o adversário da fornalha; a escolha final é com a Helga', () => {
    assert.ok(walkable(IC.ICE_FORNALHA_SPOT.x, IC.ICE_FORNALHA_SPOT.y));
    const d = camp.missions.find((m) => m.id === 'ic_fornalha');
    assert.equal(d.objective.opponent, 'sahur_evil');
    assert.equal(camp.choices[0].npcId, 'alpinista');
    assert.equal(camp.choices[0].options.length, 3);
  });
});

describe('Dragão Sombrio: O Vilão Sem Convite', () => {
  const camp = REG.CAMPAIGNS.shadow_dragon;
  it('tem 15 missões principais, a missão final, 3 secretas e 4 finais', () => {
    assert.equal(mainOf('shadow_dragon').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.equal(camp.endings.length, 4);
    assert.equal(camp.choices[0].options.length, 4);
    assert.deepEqual(camp.endings.map((e) => e.id).sort(), ['sh_end_a', 'sh_end_b', 'sh_end_c', 'sh_end_d']);
  });
  it('começa no salão do trono das Trevas, em terreno andável, com a Sede de Sombra registrada', () => {
    assert.ok(walkable(SD.SHADOW_DRAGON_SPAWN.x, SD.SHADOW_DRAGON_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.shadow_dragon.spawn, SD.SHADOW_DRAGON_SPAWN);
    assert.equal(STORY_CHARACTERS.shadow_dragon.ability.id, 'sede_de_sombra');
  });
  it('os NPCs extras são andáveis e o duelo final é contra o Mystic, dado pelo Encapuzado', () => {
    assert.ok(walkable(SD.SHADOW_SAHUR_SPOT.x, SD.SHADOW_SAHUR_SPOT.y));
    assert.ok(walkable(SD.SHADOW_HOODED_SPOT.x, SD.SHADOW_HOODED_SPOT.y));
    const d = camp.missions.find((m) => m.id === 'sh_duelo');
    assert.equal(d.objective.opponent, 'mystic');
    assert.equal(d.objective.giver, 'encapuzado');
    assert.equal(camp.choices[0].npcId, 'violeta');
  });
});

describe('habilidades de Exploração e Versus do Dragão de Gelo e do Dragão Sombrio', () => {
  it('Gelo: Toque de Gelo (Versus) e Tesouro do Degelo (Exploração, +25% de moedas dos monstros)', () => {
    const m = A.mainAbilities('ice_dragon');
    assert.equal(m.versus.id, 'toque_de_gelo');
    assert.equal(m.exploration.id, 'tesouro_do_degelo');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
    A.setAbilityCharacter('dogge');
    assert.equal(A.killCoinsMult(), 1);
    A.setAbilityCharacter('ice_dragon');
    assert.equal(A.killCoinsMult(), A.THAW_COIN_MULT);
    assert.equal(A.THAW_COIN_MULT, 1.25);
    assert.equal(A.killXpMult(), 1, 'o XP dos monstros não muda para o Dragão de Gelo');
    A.setAbilityCharacter('dogge');
  });
  it('Sombrio: Sede de Sombra (Versus) e Banquete Sombrio (Exploração, +25% de XP dos monstros)', () => {
    const m = A.mainAbilities('shadow_dragon');
    assert.equal(m.versus.id, 'sede_de_sombra');
    assert.equal(m.exploration.id, 'banquete_sombrio');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
    A.setAbilityCharacter('dogge');
    assert.equal(A.killXpMult(), 1);
    A.setAbilityCharacter('shadow_dragon');
    assert.equal(A.killXpMult(), A.BANQUET_XP_MULT);
    assert.equal(A.killCoinsMult(), 1);
    A.setAbilityCharacter('dogge');
  });
});

describe('árvores individuais do Dragão de Gelo e do Dragão Sombrio', () => {
  it('cada uma tem 47 pontos, 16 habilidades e a suprema própria', () => {
    for (const [id, sup] of [['ice_dragon', 'degelo_sereno'], ['shadow_dragon', 'convite_aceito']]) {
      const t = SKI.SKILL_TREES[id];
      assert.equal(t.skills.length, 16);
      assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 47);
      assert.equal(t.skills.find((s) => s.supreme).effects.find((e) => e.t === 'supreme').id, sup);
    }
  });
});

describe('Degelo Sereno (suprema do Dragão de Gelo)', () => {
  it('cada golpe forma uma camada (máx 4) e cada camada reduz 6% do dano sofrido', () => {
    const g = fighter('ice_dragon'), d = fighter('dogge');
    SUP.attachSupreme(g, 'degelo_sereno');
    for (let i = 0; i < 2; i++) SUP.supremeAfterHit(g, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(g.supreme.stacks, 2);
    SUP.tickSupreme(g, 16);
    assert.ok(Math.abs(g.tempTakenMult - (1 - 2 * SUP.DEGELO_TAKEN_PER_LAYER)) < 1e-9);
    for (let i = 0; i < 6; i++) SUP.supremeAfterHit(g, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(g.supreme.stacks, SUP.DEGELO_MAX);
    assert.deepEqual(SUP.supremeHudStacks(g), { current: 4, max: 4, key: 'sup_degelo_hud' });
  });
  it('golpe bloqueado não forma camada; com 4 camadas, apanhar derrete o casco: cura 10% e limpa efeitos ruins', () => {
    const g = fighter('ice_dragon'), d = fighter('dogge');
    SUP.attachSupreme(g, 'degelo_sereno');
    assert.deepEqual(SUP.supremeAfterHit(g, { dealt: 10, blocked: true, forced: false, defender: d }), []);
    assert.equal(g.supreme.stacks, 0);
    for (let i = 0; i < SUP.DEGELO_MAX; i++) SUP.supremeAfterHit(g, { dealt: 10, blocked: false, forced: false, defender: d });
    g.health = g.maxHealth * 0.5;
    g.status = { ...g.status, burn: 3000, poison: 2000 };
    const ev = SUP.supremeAfterDamaged(g, { dealt: 8, blocked: false });
    assert.equal(ev[0].key, 'sup_degelo_hit');
    assert.ok(Math.abs(g.health - g.maxHealth * (0.5 + SUP.DEGELO_HEAL_PCT)) < 1e-6);
    assert.equal(g.supreme.stacks, 0);
    assert.equal(g.tempTakenMult, 1);
    assert.equal(g.status.burn, 0);
    assert.equal(g.status.poison, 0);
  });
  it('com menos de 4 camadas, apanhar não derrete o casco', () => {
    const g = fighter('ice_dragon'), d = fighter('dogge');
    SUP.attachSupreme(g, 'degelo_sereno');
    SUP.supremeAfterHit(g, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.deepEqual(SUP.supremeAfterDamaged(g, { dealt: 8, blocked: false }), []);
    assert.equal(g.supreme.stacks, 1);
  });
});

describe('Convite Aceito (suprema do Dragão Sombrio)', () => {
  it('cada golpe acende uma lanterna (máx 5) e o sexto convida: cura 10%, tira 4% da vida e 15 de energia do oponente', () => {
    const s = fighter('shadow_dragon'), d = fighter('dogge');
    SUP.attachSupreme(s, 'convite_aceito');
    for (let i = 0; i < SUP.CONVITE_MAX; i++) SUP.supremeAfterHit(s, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(s.supreme.stacks, SUP.CONVITE_MAX);
    assert.deepEqual(SUP.supremeHudStacks(s), { current: 5, max: 5, key: 'sup_convite_hud' });
    s.health = s.maxHealth * 0.5;
    d.energy = 40;
    const hp = d.health;
    const ev = SUP.supremeAfterHit(s, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(ev[0].key, 'sup_convite_hit');
    assert.ok(Math.abs(s.health - s.maxHealth * (0.5 + SUP.CONVITE_HEAL_PCT)) < 1e-6);
    assert.ok(Math.abs(d.health - (hp - d.maxHealth * SUP.CONVITE_DRAIN_PCT)) < 1e-6);
    assert.equal(d.energy, 40 - SUP.CONVITE_ENERGY);
    assert.equal(s.supreme.stacks, 0);
  });
  it('golpe bloqueado não acende; apanhar sem bloquear apaga uma lanterna', () => {
    const s = fighter('shadow_dragon'), d = fighter('dogge');
    SUP.attachSupreme(s, 'convite_aceito');
    assert.deepEqual(SUP.supremeAfterHit(s, { dealt: 10, blocked: true, forced: false, defender: d }), []);
    assert.equal(s.supreme.stacks, 0);
    SUP.supremeAfterHit(s, { dealt: 10, blocked: false, forced: false, defender: d });
    SUP.supremeAfterHit(s, { dealt: 10, blocked: false, forced: false, defender: d });
    SUP.supremeAfterDamaged(s, { dealt: 8, blocked: false });
    assert.equal(s.supreme.stacks, 1);
    SUP.supremeAfterDamaged(s, { dealt: 8, blocked: true });
    assert.equal(s.supreme.stacks, 1, 'bloquear não apaga');
  });
});

describe('textos e cutscenes do lote 5', () => {
  it('Dragão de Gelo tem 7 cutscenes (4 de história e 3 finais) e Dragão Sombrio 8 (4 e 4 finais)', () => {
    const ic = CS.CUTSCENES.filter((c) => c.id.startsWith('ic_'));
    const sh = CS.CUTSCENES.filter((c) => c.id.startsWith('sh_'));
    assert.equal(ic.length, 7);
    assert.equal(ic.filter((c) => c.final).length, 3);
    assert.equal(sh.length, 8);
    assert.equal(sh.filter((c) => c.final).length, 4);
  });
  it('as chaves novas (ofertas de luta e HUD das supremas) existem nos 5 idiomas e sem travessão', () => {
    const keys = ['sup_degelo_ready', 'sup_degelo_hit', 'sup_degelo_hud', 'sup_convite_ready', 'sup_convite_hit', 'sup_convite_hud'];
    for (const l of LANGS) for (const k of keys) {
      assert.ok(STRINGS_LOTE3[l][k], `${k} em ${l}`);
      assert.doesNotMatch(STRINGS_LOTE3[l][k], /[\u2013\u2014]/);
    }
    for (const [camp, S] of [[REG.CAMPAIGNS.ice_dragon, STRINGS_ICE_DRAGON], [REG.CAMPAIGNS.shadow_dragon, STRINGS_SHADOW_DRAGON]]) {
      for (const m of camp.missions.filter((x) => x.objective.kind === 'battle')) {
        for (const l of LANGS) {
          const v = S[l][m.objective.offerTitleKey];
          assert.ok(v, `${m.id}: ${m.objective.offerTitleKey} em ${l}`);
          assert.doesNotMatch(v, /[\u2013\u2014]/);
        }
      }
    }
  });
});
