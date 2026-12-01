/**
 * Lote 7 das campanhas: Sahur ("Tum, Tum, Tum, Sahur!") e Sahur God ("O Peso da Luz").
 * Cobre o que é específico delas: missões, secretas, habilidades de Exploração e Versus, supremas (Tum, Tum, Tum, Sahur! e O Peso da Luz),
 * árvores, ícones, cutscenes e textos. Os testes genéricos de estrutura rodam em campanhas-gadigago-e-orc.test.mjs.
 *   node tests/unit/historia/campanhas-troll-face-e-cara-tranquilo.test.mjs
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
const SA = require('../../../src/game/story/campaigns/sahur.ts');
const SG = require('../../../src/game/story/campaigns/sahurGod.ts');
const { NPCS } = require('../../../src/game/world/npcs.ts');
const WG = require('../../../src/game/world/worldGen.ts');
const CS = require('../../../src/game/story/cutscenes.ts');
const A = require('../../../src/game/story/abilities.ts');
const SUP = require('../../../src/game/battle/supremes.ts');
const SKI = require('../../../src/game/items/skills.ts');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');
const { STRINGS_LOTE3 } = require('../../../src/game/i18n/stringsLote3.ts');
const { STRINGS_SAHUR } = require('../../../src/game/i18n/stringsSahur.ts');
const { STORY_CHARACTERS } = require('../../../src/game/story/characters.ts');

const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];
const SOLID = new Set(['water', 'tree', 'rock', 'wall', 'lava', 'shop', 'house', 'cliff']);
const walkable = (x, y) => {
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) if (SOLID.has(WG.getWorldTile(x + ox, y + oy))) return false;
  return true;
};
const fighter = (k) => createFighter(k, 1);
const mainOf = (id) => REG.CAMPAIGNS[id].missions.filter((m) => !m.secret && !m.branch && !m.final);
const npcIds = (camp) => {
  const ids = new Set();
  for (const m of camp.missions) {
    const o = m.objective;
    if (o.kind === 'battle') ids.add(o.giver);
    if (o.kind === 'chain') for (const st of o.steps) if (st.kind === 'talk') ids.add(st.npcId);
    if (m.discover?.talk) ids.add(m.discover.talk);
  }
  for (const c of camp.choices) ids.add(c.npcId);
  for (const e of camp.extraPlacements) ids.add(e.npcId);
  return [...ids];
};

describe('Sahur: Tum, Tum, Tum, Sahur!', () => {
  const camp = REG.CAMPAIGNS.sahur;
  it('tem 15 missões principais, a missão final, 3 secretas e 2 finais', () => {
    assert.equal(mainOf('sahur').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.equal(camp.endings.length, 2);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'union']);
    assert.equal(camp.choices[0].options.length, 2);
    assert.equal(camp.choices[0].npcId, 'encapuzado');
  });
  it('começa na praça em terreno andável e registra a Batida Contagiante', () => {
    assert.ok(walkable(SA.SAHUR_SPAWN.x, SA.SAHUR_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.sahur.spawn, SA.SAHUR_SPAWN);
    assert.equal(STORY_CHARACTERS.sahur.ability.id, 'batida_contagiante');
    assert.equal(STORY_CHARACTERS.sahur.unlockedByDefault, false);
  });
  it('os NPCs extras esperam em pontos andáveis e o Encapuzado vira o Silêncio (Ninja) só nesta campanha', () => {
    for (const p of [SA.SAHUR_EVIL_SPOT, SA.SAHUR_SINGER_SPOT, SA.SAHUR_SILENCE_SPOT]) assert.ok(walkable(p.x, p.y), JSON.stringify(p));
    const d = camp.missions.find((m) => m.id === 'sa_silencio');
    assert.equal(d.objective.opponent, 'ninja');
    assert.equal(d.objective.giver, 'encapuzado');
    assert.equal(camp.npcOverrides.encapuzado.fighterSprite, 'ninja');
    assert.equal(camp.npcOverrides.encapuzado.name, 'O Silêncio');
    assert.equal(NPCS.encapuzado.fighterSprite, 'mystic', 'o NPC original não muda');
    assert.equal(camp.missions.find((m) => m.id === 'sa_evil').objective.opponent, 'sahur_evil');
  });
  it('todos os NPCs citados existem e as ilhas do vulcão e do gelo abrem por bandeira', () => {
    for (const id of npcIds(camp)) assert.ok(NPCS[id], `NPC ${id}`);
    assert.equal(camp.missions.find((m) => m.id === 'sa_tank').reward.flag, 'isl_open_vulcao');
    assert.equal(camp.missions.find((m) => m.id === 'sa_forja').reward.flag, 'isl_open_gelo');
  });
});

describe('Sahur God: O Peso da Luz', () => {
  const camp = REG.CAMPAIGNS.sahur_god;
  it('tem 15 missões principais, a missão final, 3 secretas e 3 finais', () => {
    assert.equal(mainOf('sahur_god').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'power', 'union']);
    assert.equal(camp.choices[0].options.length, 3);
    assert.equal(camp.choices[0].npcId, 'dragao_colecionador');
  });
  it('começa no cume em terreno andável e registra a Luz Restauradora', () => {
    assert.ok(walkable(SG.SAHUR_GOD_SPAWN.x, SG.SAHUR_GOD_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.sahur_god.spawn, SG.SAHUR_GOD_SPAWN);
    assert.equal(STORY_CHARACTERS.sahur_god.ability.id, 'luz_restauradora');
    assert.equal(STORY_CHARACTERS.sahur_god.unlockedByDefault, false);
  });
  it('os NPCs extras esperam em pontos andáveis; o duelo final é contra o Dragão Sombrio e o do vulcão contra o Sahur Evil', () => {
    for (const p of [SG.GOD_SAHUR_SPOT, SG.GOD_EVIL_SPOT, SG.GOD_DRAGON_SPOT, SG.GOD_TRIO_SPOTS.sahur, SG.GOD_TRIO_SPOTS.evil]) assert.ok(walkable(p.x, p.y), JSON.stringify(p));
    assert.equal(camp.missions.find((m) => m.id === 'sg_dragao').objective.opponent, 'shadow_dragon');
    assert.equal(camp.missions.find((m) => m.id === 'sg_evil').objective.opponent, 'sahur_evil');
    assert.equal(camp.missions.find((m) => m.id === 'sg_tambor').objective.opponent, 'sahur');
  });
  it('todos os NPCs citados existem e as ilhas abrem por bandeira', () => {
    for (const id of npcIds(camp)) assert.ok(NPCS[id], `NPC ${id}`);
    assert.equal(camp.missions.find((m) => m.id === 'sg_tambor').reward.flag, 'isl_open_vulcao');
    assert.equal(camp.missions.find((m) => m.id === 'sg_cratera').reward.flag, 'isl_open_trevas');
  });
});

describe('habilidades do Sahur e do Sahur God', () => {
  it('Sahur: Cachê da Festa (Exploração) e Batida Contagiante (Versus)', () => {
    const m = A.mainAbilities('sahur');
    assert.equal(m.exploration.id, 'cache_da_festa');
    assert.equal(m.versus.id, 'batida_contagiante');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
  });
  it('Sahur God: Luz Restauradora (Exploração) e Halo Radiante (Versus)', () => {
    const m = A.mainAbilities('sahur_god');
    assert.equal(m.exploration.id, 'luz_restauradora');
    assert.equal(m.versus.id, 'halo_radiante');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
  });
  it('Cachê da Festa: +40% de moedas nas missões, só com o Sahur', () => {
    assert.equal(A.PARTY_COIN_MULT, 1.4);
    A.setAbilityCharacter('dogge');
    assert.equal(A.missionCoinsMult(), 1);
    A.setAbilityCharacter('sahur');
    assert.equal(A.missionCoinsMult(), 1.4);
    A.setAbilityCharacter('dogge');
  });
  it('Halo Radiante: golpe bloqueado cura 3% da vida máxima, só em luta; sem escudo não cura', () => {
    const f = fighter('sahur_god');
    assert.equal(f.blockHealPct, 0, 'fora da luta não cura');
    A.applyAbility(f, 'sahur_god');
    assert.equal(f.blockHealPct, A.HALO_BLOCK_HEAL);
    assert.equal(A.HALO_BLOCK_HEAL, 0.03);
    f.health = f.maxHealth * 0.5;
    f.isShielding = true; f.energy = 100; f.invulnTimer = 0;
    const before = f.health;
    f.takeHit(10, () => 0.9);
    const expected = before + f.maxHealth * 0.03 - 10 * (1 - f.shieldReduction);
    assert.ok(Math.abs(f.health - expected) < 1e-6, `${f.health} vs ${expected}`);
    const g = fighter('sahur_god');
    A.applyAbility(g, 'sahur_god');
    g.health = g.maxHealth * 0.5; g.invulnTimer = 0;
    const b2 = g.health;
    g.takeHit(10, () => 0.9);
    assert.ok(g.health < b2, 'sem escudo só leva o golpe');
  });
});

describe('árvores individuais do Sahur e do Sahur God', () => {
  it('cada uma tem 47 pontos, 16 habilidades e a suprema própria', () => {
    for (const [id, sup] of [['sahur', 'tum_tum_sahur'], ['sahur_god', 'peso_da_luz']]) {
      const t = SKI.SKILL_TREES[id];
      assert.equal(t.skills.length, 16);
      assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 47);
      assert.equal(t.skills.find((s) => s.supreme).effects.find((e) => e.t === 'supreme').id, sup);
    }
  });
});

describe('Tum, Tum, Tum, Sahur! (suprema do Sahur)', () => {
  it('cada golpe que acerta marca uma batida (máx 3); bloqueado ou sem dano não conta', () => {
    const s = fighter('sahur'), d = fighter('dogge');
    SUP.attachSupreme(s, 'tum_tum_sahur');
    assert.deepEqual(SUP.supremeAfterHit(s, { dealt: 5, blocked: true, forced: false, defender: d }), []);
    assert.deepEqual(SUP.supremeAfterHit(s, { dealt: 0, blocked: false, forced: false, defender: d }), []);
    assert.equal(s.supreme.stacks, 0);
    SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d });
    SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d });
    const ev = SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d });
    assert.equal(ev[0].key, 'sup_tum_ready');
    assert.deepEqual(SUP.supremeHudStacks(s), { current: 3, max: 3, key: 'sup_tum_hud' });
  });
  it('na 4ª batida solta o SAHUR!: tira 6% da vida do oponente e devolve 25 de energia', () => {
    const s = fighter('sahur'), d = fighter('dogge');
    SUP.attachSupreme(s, 'tum_tum_sahur');
    for (let i = 0; i < SUP.TUM_MAX; i++) SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d });
    s.energy = 10;
    const hp = d.health;
    const ev = SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d });
    assert.equal(ev[0].key, 'sup_tum_hit');
    assert.ok(Math.abs(d.health - (hp - d.maxHealth * SUP.TUM_DRAIN_PCT)) < 1e-6);
    assert.ok(s.energy >= 10 + SUP.TUM_ENERGY - 1e-9);
    assert.equal(s.supreme.stacks, 0);
  });
  it('3 s sem acertar ou apanhar sem bloquear zera o ritmo; bloquear não zera', () => {
    const s = fighter('sahur'), d = fighter('dogge');
    SUP.attachSupreme(s, 'tum_tum_sahur');
    SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d });
    SUP.tickSupreme(s, SUP.TUM_WINDOW_MS);
    assert.equal(s.supreme.stacks, 0);
    SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d });
    SUP.supremeAfterDamaged(s, { dealt: 8, blocked: true });
    assert.equal(s.supreme.stacks, 1);
    SUP.supremeAfterDamaged(s, { dealt: 8, blocked: false });
    assert.equal(s.supreme.stacks, 0);
  });
});

describe('O Peso da Luz (suprema do Sahur God)', () => {
  it('uma vez por luta, ao cair a 30% de vida: cura 20%, limpa status, dá imunidade e reduz o dano por 6 s', () => {
    const g = fighter('sahur_god');
    SUP.attachSupreme(g, 'peso_da_luz');
    assert.deepEqual(SUP.supremeHudStacks(g), { current: 1, max: 1, key: 'sup_peso_hud' });
    g.health = g.maxHealth * 0.6;
    assert.deepEqual(SUP.supremeAfterDamaged(g, { dealt: 5, blocked: false }), [], 'acima de 30% não dispara');
    g.health = g.maxHealth * 0.25;
    g.status = { burn: 3000, freeze: 2000 };
    const ev = SUP.supremeAfterDamaged(g, { dealt: 5, blocked: false });
    assert.equal(ev[0].key, 'sup_peso_hit');
    assert.ok(Math.abs(g.health - g.maxHealth * (0.25 + SUP.PESO_HEAL_PCT)) < 1e-6);
    for (const k of ['burn', 'freeze', 'stun', 'poison']) assert.ok(!((g.status[k] ?? 0) > 0), k);
    assert.ok(g.invulnTimer >= SUP.PESO_INVULN_MS);
    assert.equal(g.tempTakenMult, SUP.PESO_TAKEN_MULT);
    assert.deepEqual(SUP.supremeHudStacks(g), { current: 0, max: 1, key: 'sup_peso_hud' });
    g.health = g.maxHealth * 0.2;
    assert.deepEqual(SUP.supremeAfterDamaged(g, { dealt: 5, blocked: false }), [], 'só uma vez por luta');
    SUP.tickSupreme(g, SUP.PESO_DURATION_MS);
    assert.equal(g.tempTakenMult, 1, 'o efeito acaba depois de 6 s');
  });
  it('um golpe que derruba (vida 0) não dispara', () => {
    const g = fighter('sahur_god');
    SUP.attachSupreme(g, 'peso_da_luz');
    g.health = 0;
    assert.deepEqual(SUP.supremeAfterDamaged(g, { dealt: 50, blocked: false }), []);
  });
});

describe('textos e cutscenes do lote 7', () => {
  it('Sahur tem 7 cutscenes (5 de história e 2 finais) e Sahur God 7 (4 e 3 finais)', () => {
    const sa = CS.CUTSCENES.filter((c) => c.id.startsWith('sa_'));
    const sg = CS.CUTSCENES.filter((c) => c.id.startsWith('sg_'));
    assert.equal(sa.length, 7);
    assert.equal(sa.filter((c) => c.final).length, 2);
    assert.equal(sg.length, 7);
    assert.equal(sg.filter((c) => c.final).length, 3);
  });
  it('os 6 ícones novos existem e estão registrados', () => {
    const REGI = require('../../../src/game/ui/iconRegistry.ts');
    const names = ['ab_tambor', 'ab_cache_festa', 'ab_halo', 'ab_asa', 'ab_sup_tum', 'ab_sup_peso'];
    for (const n of names) assert.ok(REGI.ICON_SOURCES[n] !== undefined, n);
  });
  it('as chaves novas (ofertas de luta e HUD das supremas) existem nos 5 idiomas e sem travessão', () => {
    const keys = ['sup_tum_ready', 'sup_tum_hit', 'sup_tum_hud', 'sup_peso_hit', 'sup_peso_hud'];
    for (const l of LANGS) for (const k of keys) {
      assert.ok(STRINGS_LOTE3[l][k], `${k} em ${l}`);
      assert.doesNotMatch(STRINGS_LOTE3[l][k], /[–—]/);
    }
    for (const camp of [REG.CAMPAIGNS.sahur, REG.CAMPAIGNS.sahur_god]) {
      for (const m of camp.missions.filter((x) => x.objective.kind === 'battle')) {
        for (const l of LANGS) {
          const v = STRINGS_SAHUR[l][m.objective.offerTitleKey];
          assert.ok(v, `${m.id}: ${m.objective.offerTitleKey} em ${l}`);
          assert.doesNotMatch(v, /[–—]/);
        }
      }
    }
  });
});
