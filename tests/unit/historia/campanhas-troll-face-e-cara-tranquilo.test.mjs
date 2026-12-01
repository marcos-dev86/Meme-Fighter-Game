/**
 * Lote 6 das campanhas: Troll Face ("A Casa Nunca Perde") e Cara Tranquilo ("A Soneca do Século").
 * Cobre o que é específico delas: missões, secretas, habilidades de Exploração e Versus, supremas (A Casa Perdeu e Soneca do Século),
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
const TF = require('../../../src/game/story/campaigns/trollFace.ts');
const CT = require('../../../src/game/story/campaigns/caraTranquilo.ts');
const { NPCS } = require('../../../src/game/world/npcs.ts');
const WG = require('../../../src/game/world/worldGen.ts');
const CS = require('../../../src/game/story/cutscenes.ts');
const A = require('../../../src/game/story/abilities.ts');
const SUP = require('../../../src/game/battle/supremes.ts');
const SKI = require('../../../src/game/items/skills.ts');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');
const { STRINGS_LOTE3 } = require('../../../src/game/i18n/stringsLote3.ts');
const { STRINGS_TROLL_FACE } = require('../../../src/game/i18n/stringsTrollFace.ts');
const { STRINGS_CARA_TRANQUILO } = require('../../../src/game/i18n/stringsCaraTranquilo.ts');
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

describe('Troll Face: A Casa Nunca Perde', () => {
  const camp = REG.CAMPAIGNS.troll_face;
  it('tem 15 missões principais, a missão final, 3 secretas e 3 finais', () => {
    assert.equal(mainOf('troll_face').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'power', 'union']);
    assert.equal(camp.choices[0].options.length, 3);
    assert.equal(camp.choices[0].npcId, 'toinho');
  });
  it('começa na frente do cassino, em terreno andável, com a Sorte Absurda registrada', () => {
    assert.ok(walkable(TF.TROLL_FACE_SPAWN.x, TF.TROLL_FACE_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.troll_face.spawn, TF.TROLL_FACE_SPAWN);
    assert.equal(STORY_CHARACTERS.troll_face.ability.id, 'sorte_absurda');
    assert.equal(STORY_CHARACTERS.troll_face.unlockedByDefault, false);
  });
  it('o Guardião do Cofre e o Dragão Sombrio esperam em pontos andáveis; o duelo final é contra o Dragão Sombrio', () => {
    assert.ok(walkable(TF.TROLL_GUARDIAN_SPOT.x, TF.TROLL_GUARDIAN_SPOT.y));
    assert.ok(walkable(TF.TROLL_DRAGON_SPOT.x, TF.TROLL_DRAGON_SPOT.y));
    const d = camp.missions.find((m) => m.id === 'tf_duelo');
    assert.equal(d.objective.opponent, 'shadow_dragon');
    assert.equal(d.objective.giver, 'dragao_colecionador');
    assert.equal(camp.missions.find((m) => m.id === 'tf_guardiao').objective.giver, 'guardiao_cofre');
  });
  it('todos os NPCs citados existem e a luta contra o Capitão Ferro abre a ilha do vulcão', () => {
    for (const id of npcIds(camp)) assert.ok(NPCS[id], `NPC ${id}`);
    assert.equal(camp.missions.find((m) => m.id === 'tf_ferro').reward.flag, 'isl_open_vulcao');
  });
});

describe('Cara Tranquilo: A Soneca do Século', () => {
  const camp = REG.CAMPAIGNS.cara_tranquilo;
  it('tem 15 missões principais, a missão final, 3 secretas e 2 finais', () => {
    assert.equal(mainOf('cara_tranquilo').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.equal(camp.endings.length, 2);
    assert.equal(camp.choices[0].options.length, 2);
    assert.equal(camp.choices[0].npcId, 'moai');
  });
  it('começa em casa na Ilha dos Cães, em terreno andável, com o Preço Camarada registrado', () => {
    assert.ok(walkable(CT.CARA_TRANQUILO_SPAWN.x, CT.CARA_TRANQUILO_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.cara_tranquilo.spawn, CT.CARA_TRANQUILO_SPAWN);
    assert.equal(STORY_CHARACTERS.cara_tranquilo.ability.id, 'preco_camarada');
  });
  it('o Sahur e o Rei dos Cães esperam no cume em pontos andáveis; o duelo final é contra o Rei dos Cães', () => {
    assert.ok(walkable(CT.CARA_SAHUR_SPOT.x, CT.CARA_SAHUR_SPOT.y));
    assert.ok(walkable(CT.CARA_FANFARE_SPOT.x, CT.CARA_FANFARE_SPOT.y));
    const d = camp.missions.find((m) => m.id === 'ct_fanfarra');
    assert.equal(d.objective.opponent, 'dogking');
    assert.equal(camp.missions.find((m) => m.id === 'ct_tambor').objective.opponent, 'sahur');
  });
  it('todos os NPCs citados existem e as ilhas do vulcão e do gelo abrem por bandeira', () => {
    for (const id of npcIds(camp)) assert.ok(NPCS[id], `NPC ${id}`);
    assert.equal(camp.missions.find((m) => m.id === 'ct_alvorada').reward.flag, 'isl_open_vulcao');
    assert.equal(camp.missions.find((m) => m.id === 'ct_martelo').reward.flag, 'isl_open_gelo');
  });
});

describe('habilidades do Troll Face e do Cara Tranquilo', () => {
  it('Troll Face: Sorte Absurda (Exploração) e Pegadinha de Sorte (Versus)', () => {
    const m = A.mainAbilities('troll_face');
    assert.equal(m.exploration.id, 'sorte_absurda');
    assert.equal(m.versus.id, 'pegadinha_de_sorte');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
  });
  it('Cara Tranquilo: Preço Camarada (Exploração) e Cara de Paisagem (Versus)', () => {
    const m = A.mainAbilities('cara_tranquilo');
    assert.equal(m.exploration.id, 'preco_camarada');
    assert.equal(m.versus.id, 'cara_de_paisagem');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
  });
  it('Pegadinha de Sorte: 12% só em luta; esquivar faz o golpe errar sem dano; escudo não esquiva', () => {
    const f = fighter('troll_face');
    assert.equal(f.luckDodge, 0, 'fora da luta não há esquiva');
    A.applyAbility(f, 'troll_face');
    assert.equal(f.luckDodge, A.PRANK_DODGE_CHANCE);
    assert.equal(A.PRANK_DODGE_CHANCE, 0.12);
    const hp = f.health;
    f.takeHit(10, () => 0.5);
    assert.equal(f.dodgedLastHit, false);
    assert.ok(f.health < hp, 'rng alto: leva o golpe');
    const g = fighter('troll_face');
    A.applyAbility(g, 'troll_face');
    g.invulnTimer = 0;
    const hp2 = g.health;
    g.takeHit(10, () => 0.05);
    assert.equal(g.dodgedLastHit, true);
    assert.equal(g.health, hp2, 'rng baixo: esquiva, sem dano');
    const h = fighter('troll_face');
    A.applyAbility(h, 'troll_face');
    h.isShielding = true; h.energy = 100;
    h.takeHit(10, () => 0);
    assert.equal(h.dodgedLastHit, false, 'bloqueando não esquiva (o escudo cuida do golpe)');
  });
  it('Cara de Paisagem: 30% menos dano de ultimates, só em luta', () => {
    const f = fighter('cara_tranquilo');
    assert.equal(f.ultTakenMult, 1);
    A.applyAbility(f, 'cara_tranquilo');
    assert.equal(f.ultTakenMult, A.POKER_ULT_TAKEN_MULT);
    assert.equal(A.POKER_ULT_TAKEN_MULT, 0.7);
  });
});

describe('árvores individuais do Troll Face e do Cara Tranquilo', () => {
  it('cada uma tem 47 pontos, 16 habilidades e a suprema própria', () => {
    for (const [id, sup] of [['troll_face', 'casa_perdeu'], ['cara_tranquilo', 'soneca_do_seculo']]) {
      const t = SKI.SKILL_TREES[id];
      assert.equal(t.skills.length, 16);
      assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 47);
      assert.equal(t.skills.find((s) => s.supreme).effects.find((e) => e.t === 'supreme').id, sup);
    }
  });
});

describe('A Casa Perdeu (suprema do Troll Face)', () => {
  it('golpe levado sem bloquear vira ficha (máx 4); bloqueado ou sem dano não conta', () => {
    const t = fighter('troll_face');
    SUP.attachSupreme(t, 'casa_perdeu');
    assert.deepEqual(SUP.supremeAfterDamaged(t, { dealt: 8, blocked: true }), []);
    assert.deepEqual(SUP.supremeAfterDamaged(t, { dealt: 0, blocked: false }), []);
    assert.equal(t.supreme.stacks, 0);
    for (let i = 0; i < 3; i++) SUP.supremeAfterDamaged(t, { dealt: 8, blocked: false });
    assert.equal(t.supreme.stacks, 3);
    const ev = SUP.supremeAfterDamaged(t, { dealt: 8, blocked: false });
    assert.equal(ev[0].key, 'sup_casa_ready');
    SUP.supremeAfterDamaged(t, { dealt: 8, blocked: false });
    assert.equal(t.supreme.stacks, SUP.CASA_MAX, 'não passa de 4');
    assert.deepEqual(SUP.supremeHudStacks(t), { current: 4, max: 4, key: 'sup_casa_hud' });
  });
  it('com 4 fichas o próximo golpe é o JACKPOT: crítico garantido, +50% de dano crítico e cura de 8%', () => {
    const t = fighter('troll_face'), d = fighter('dogge');
    SUP.attachSupreme(t, 'casa_perdeu');
    assert.equal(SUP.supremeBeforeHit(t, {}).forceCrit ?? false, false, 'sem fichas não força crítico');
    for (let i = 0; i < SUP.CASA_MAX; i++) SUP.supremeAfterDamaged(t, { dealt: 8, blocked: false });
    const pre = SUP.supremeBeforeHit(t, {});
    assert.equal(pre.forceCrit, true);
    assert.equal(pre.critMultBonus, SUP.CASA_CRIT_MULT_BONUS);
    t.health = t.maxHealth * 0.5;
    const ev = SUP.supremeAfterHit(t, { dealt: 12, blocked: false, forced: true, defender: d });
    assert.equal(ev[0].key, 'sup_casa_hit');
    assert.ok(Math.abs(t.health - t.maxHealth * (0.5 + SUP.CASA_HEAL_PCT)) < 1e-6);
    assert.equal(t.supreme.stacks, 0);
  });
});

describe('Soneca do Século (suprema do Cara Tranquilo)', () => {
  it('a cada 2 s sem apanhar soma 1 de calma (máx 5); apanhar sem bloquear zera; bloquear não zera', () => {
    const c = fighter('cara_tranquilo');
    SUP.attachSupreme(c, 'soneca_do_seculo');
    SUP.tickSupreme(c, SUP.SONECA_STEP_MS);
    SUP.tickSupreme(c, SUP.SONECA_STEP_MS);
    assert.equal(c.supreme.stacks, 2);
    SUP.supremeAfterDamaged(c, { dealt: 8, blocked: true });
    assert.equal(c.supreme.stacks, 2);
    SUP.supremeAfterDamaged(c, { dealt: 8, blocked: false });
    assert.equal(c.supreme.stacks, 0);
    let ready = [];
    for (let i = 0; i < SUP.SONECA_MAX; i++) ready = SUP.tickSupreme(c, SUP.SONECA_STEP_MS);
    assert.equal(c.supreme.stacks, SUP.SONECA_MAX);
    assert.equal(ready[0].key, 'sup_soneca_ready');
    SUP.tickSupreme(c, 10000);
    assert.equal(c.supreme.stacks, SUP.SONECA_MAX, 'não passa de 5');
    assert.deepEqual(SUP.supremeHudStacks(c), { current: 5, max: 5, key: 'sup_soneca_hud' });
  });
  it('com 5 de calma, o próximo golpe que acerta faz SILÊNCIO: zera a energia do oponente e dá 20 de energia', () => {
    const c = fighter('cara_tranquilo'), d = fighter('dogge');
    SUP.attachSupreme(c, 'soneca_do_seculo');
    for (let i = 0; i < SUP.SONECA_MAX; i++) SUP.tickSupreme(c, SUP.SONECA_STEP_MS);
    assert.deepEqual(SUP.supremeAfterHit(c, { dealt: 10, blocked: true, forced: false, defender: d }), [], 'bloqueado não dispara');
    d.energy = 70;
    c.energy = 10;
    const ev = SUP.supremeAfterHit(c, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(ev[0].key, 'sup_soneca_hit');
    assert.equal(d.energy, 0);
    assert.ok(c.energy >= 10 + SUP.SONECA_ENERGY - 1e-9);
    assert.equal(c.supreme.stacks, 0);
  });
});

describe('textos e cutscenes do lote 6', () => {
  it('Troll Face tem 7 cutscenes (4 de história e 3 finais) e Cara Tranquilo 6 (4 e 2 finais)', () => {
    const tf = CS.CUTSCENES.filter((c) => c.id.startsWith('tf_'));
    const ct = CS.CUTSCENES.filter((c) => c.id.startsWith('ct_'));
    assert.equal(tf.length, 7);
    assert.equal(tf.filter((c) => c.final).length, 3);
    assert.equal(ct.length, 6);
    assert.equal(ct.filter((c) => c.final).length, 2);
  });
  it('os 6 ícones novos existem e estão registrados', () => {
    const REGI = require('../../../src/game/ui/iconRegistry.ts');
    const names = ['ab_pegadinha', 'ab_paisagem', 'ab_ficha', 'ab_zzz', 'ab_sup_casa', 'ab_sup_soneca'];
    const reg = REGI.ICON_SOURCES;
    for (const n of names) assert.ok(reg[n] !== undefined, n);
  });
  it('as chaves novas (ofertas de luta e HUD das supremas) existem nos 5 idiomas e sem travessão', () => {
    const keys = ['sup_casa_ready', 'sup_casa_hit', 'sup_casa_hud', 'sup_soneca_ready', 'sup_soneca_hit', 'sup_soneca_hud'];
    for (const l of LANGS) for (const k of keys) {
      assert.ok(STRINGS_LOTE3[l][k], `${k} em ${l}`);
      assert.doesNotMatch(STRINGS_LOTE3[l][k], /[–—]/);
    }
    for (const [camp, S] of [[REG.CAMPAIGNS.troll_face, STRINGS_TROLL_FACE], [REG.CAMPAIGNS.cara_tranquilo, STRINGS_CARA_TRANQUILO]]) {
      for (const m of camp.missions.filter((x) => x.objective.kind === 'battle')) {
        for (const l of LANGS) {
          const v = S[l][m.objective.offerTitleKey];
          assert.ok(v, `${m.id}: ${m.objective.offerTitleKey} em ${l}`);
          assert.doesNotMatch(v, /[–—]/);
        }
      }
    }
  });
});
