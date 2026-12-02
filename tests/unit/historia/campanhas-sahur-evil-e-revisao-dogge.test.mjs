/**
 * Lote 8 das campanhas: Sahur Evil ("O Trono do Vulcão") e a revisão do Dogge (Pulo de Pipa e Torcida da Praça).
 * Cobre o que é específico: missões, secretas, habilidades de Exploração e Versus, supremas (Coroa de Brasa e Torcida da Praça),
 * árvores, ícones, cutscenes e textos. Os testes genéricos de estrutura rodam em campanhas-gadigago-e-orc.test.mjs.
 *   node tests/unit/historia/campanhas-sahur-evil-e-revisao-dogge.test.mjs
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
const SE = require('../../../src/game/story/campaigns/sahurEvil.ts');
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


describe('Sahur Evil: O Trono do Vulcão', () => {
  const camp = REG.CAMPAIGNS.sahur_evil;
  it('tem 15 missões principais, a missão final, 3 secretas, 2 escolhas e 4 finais', () => {
    assert.equal(mainOf('sahur_evil').length, 14);
    assert.equal(camp.missions.filter((m) => !m.secret && !m.branch).length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.equal(camp.endings.length, 4);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'power', 'union', 'union']);
    assert.equal(camp.choices.length, 2);
    const fin = camp.choices.find((c) => c.id === 'se_final');
    assert.equal(fin.npcId, 'tank_vulcao');
    assert.equal(fin.options.length, 4);
    for (const e of camp.endings) assert.ok(fin.options.some((o) => o.flags.includes(e.flag)), e.flag);
  });
  it('começa no vulcão em terreno andável e registra Brasa no Calor + Olhar de Vilão', () => {
    assert.ok(walkable(SE.SAHUR_EVIL_SPAWN.x, SE.SAHUR_EVIL_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.sahur_evil.spawn, SE.SAHUR_EVIL_SPAWN);
    assert.equal(STORY_CHARACTERS.sahur_evil.unlockedByDefault, false);
    assert.equal(STORY_CHARACTERS.sahur_evil.missions, camp.missions);
    assert.match(STORY_CHARACTERS.sahur_evil.ability.description, /Olhar de Vilão/);
  });
  it('os NPCs extras esperam em pontos andáveis e todos os NPCs citados existem', () => {
    for (const p of [SE.EVIL_GOD_SPOT, SE.EVIL_SAHUR_SPOT]) assert.ok(walkable(p.x, p.y), JSON.stringify(p));
    for (const id of npcIds(camp)) assert.ok(NPCS[id], `NPC ${id}`);
  });
  it('os duelos são contra Troll Face, Sahur God e Tank; as ilhas abrem por bandeira', () => {
    const opp = (id) => camp.missions.find((m) => m.id === id).objective.opponent;
    assert.equal(opp('se_troll'), 'troll_face');
    assert.equal(opp('se_irmao'), 'sahur_god');
    assert.equal(opp('se_tank'), 'tank');
    assert.equal(camp.missions.find((m) => m.id === 'se_espinho').reward.flag, 'isl_open_trevas');
    assert.equal(camp.missions.find((m) => m.id === 'se_coracao').reward.flag, 'isl_open_gelo');
  });
  it('as missões formam uma cadeia sem referências soltas', () => {
    const ids = new Set(camp.missions.map((m) => m.id));
    for (const m of camp.missions) for (const r of m.requires ?? []) assert.ok(ids.has(r), `${m.id} requer ${r}`);
    for (const e of camp.extraPlacements) {
      assert.ok(ids.has(e.afterMission), e.afterMission);
      if (e.hideAfterMission) assert.ok(ids.has(e.hideAfterMission));
    }
    for (const c of camp.choices) assert.ok(ids.has(c.afterMission));
  });
});

describe('habilidades do Sahur Evil e do Dogge', () => {
  it('Sahur Evil: Olhar de Vilão (Exploração) e Brasa no Calor (Versus)', () => {
    const m = A.mainAbilities('sahur_evil');
    assert.equal(m.exploration.id, 'olhar_de_vilao');
    assert.equal(m.versus.id, 'brasa_no_calor');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
  });
  it('Dogge: Pulo de Pipa (Exploração) e Segundo Fôlego (Versus)', () => {
    const m = A.mainAbilities('dogge');
    assert.equal(m.exploration.id, 'pulo_de_pipa');
    assert.equal(m.versus.id, 'segundo_folego');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
  });
  it('Olhar de Vilão: raio de percepção dos inimigos a 60%, só com o Sahur Evil', () => {
    assert.equal(A.VILLAIN_AGGRO_MULT, 0.6);
    A.setAbilityCharacter('dogge');
    assert.equal(A.worldAggroMult(), 1);
    A.setAbilityCharacter('sahur_evil');
    assert.equal(A.worldAggroMult(), 0.6);
    A.setAbilityCharacter('dogge');
  });
  it('Pulo de Pipa: pulo do mundo 30% maior, só com o Dogge, e nada muda em luta', () => {
    assert.equal(A.KITE_JUMP_MULT, 1.3);
    A.setAbilityCharacter('gadigago');
    assert.equal(A.worldJumpMult(), 1);
    A.setAbilityCharacter('dogge');
    assert.equal(A.worldJumpMult(), 1.3);
    const f = fighter('dogge');
    const base = fighter('dogge');
    A.applyAbility(f, 'dogge');
    assert.equal(f.maxHealth, base.maxHealth);
  });
  it('a variável do mundo está ligada no inimigo e no pulo', async () => {
    const fs = await import('node:fs');
    const sim = fs.readFileSync(new URL('../../../src/game/enemies/enemySim.ts', import.meta.url), 'utf8');
    assert.match(sim, /e\.aggro \* this\.aggroMult/);
    const w = fs.readFileSync(new URL('../../../src/screens/WorldScreen.tsx', import.meta.url), 'utf8');
    assert.match(w, /enemies\.aggroMult = worldAggroMult\(\)/);
    assert.match(w, /worldJumpMult\(\)/);
  });
});

describe('árvores e supremas: Sahur Evil e Dogge', () => {
  it('Sahur Evil: 47 pontos, 16 habilidades e a Coroa de Brasa', () => {
    const t = SKI.SKILL_TREES.sahur_evil;
    assert.equal(t.skills.length, 16);
    assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 47);
    assert.equal(t.skills.find((s) => s.supreme).effects.find((e) => e.t === 'supreme').id, 'coroa_de_brasa');
  });
  it('Dogge: árvore antiga intacta (68 pontos) e a Torcida da Praça no último nó', () => {
    const t = SKI.SKILL_TREES.dogge;
    assert.equal(t.skills.length, 29);
    assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 68);
    const f4 = t.skills.find((s) => s.supreme);
    assert.equal(f4.id, 'd_f4');
    assert.equal(f4.effects.find((e) => e.t === 'supreme').id, 'torcida_da_praca');
  });
  it('quem usa a árvore reserva do Dogge não recebe a Torcida da Praça', () => {
    const f = fighter('gadigago');
    SKI.applySkills(f, 'poseidon_sem_arvore', ['d_f4']);
    assert.notEqual(f.supremeId, 'torcida_da_praca');
  });
});

describe('Coroa de Brasa (suprema do Sahur Evil)', () => {
  const hit = (s, d, o = {}) => SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d, ...o });
  it('só acende espinhos em oponente queimando; bloqueado ou sem dano não conta', () => {
    const s = fighter('sahur_evil'), d = fighter('dogge');
    SUP.attachSupreme(s, 'coroa_de_brasa');
    hit(s, d);
    assert.equal(s.supreme.stacks, 0, 'sem queimadura não acende');
    d.status = { ...d.status, burn: 3000 };
    assert.deepEqual(hit(s, d, { blocked: true }), []);
    assert.deepEqual(hit(s, d, { dealt: 0 }), []);
    assert.equal(s.supreme.stacks, 0);
    for (let i = 0; i < SUP.COROA_MAX - 1; i++) hit(s, d);
    const ev = hit(s, d);
    assert.equal(ev[0].key, 'sup_coroa_ready');
    assert.deepEqual(SUP.supremeHudStacks(s), { current: 4, max: 4, key: 'sup_coroa_hud' });
  });
  it('com 4 espinhos o próximo golpe decreta: 7% da vida, queimadura de 5 s e 20 de energia', () => {
    const s = fighter('sahur_evil'), d = fighter('dogge');
    SUP.attachSupreme(s, 'coroa_de_brasa');
    d.status = { ...d.status, burn: 3000 };
    for (let i = 0; i < SUP.COROA_MAX; i++) hit(s, d);
    s.energy = 10;
    const hp = d.health;
    const ev = hit(s, d);
    assert.equal(ev[0].key, 'sup_coroa_hit');
    assert.ok(Math.abs(d.health - (hp - d.maxHealth * SUP.COROA_DRAIN_PCT)) < 1e-6);
    assert.ok(d.status.burn >= SUP.COROA_BURN_MS - 1);
    assert.ok(s.energy >= 10 + SUP.COROA_ENERGY - 1e-9);
    assert.equal(s.supreme.stacks, 0);
  });
  it('4 s sem acender zera os espinhos', () => {
    const s = fighter('sahur_evil'), d = fighter('dogge');
    SUP.attachSupreme(s, 'coroa_de_brasa');
    d.status = { ...d.status, burn: 3000 };
    hit(s, d);
    assert.equal(s.supreme.stacks, 1);
    SUP.tickSupreme(s, SUP.COROA_WINDOW_MS);
    assert.equal(s.supreme.stacks, 0);
  });
});

describe('Torcida da Praça (suprema do Dogge)', () => {
  it('cada golpe levado sem bloquear faz a torcida gritar (máx 4); bloqueado não conta', () => {
    const g = fighter('dogge');
    SUP.attachSupreme(g, 'torcida_da_praca');
    SUP.supremeAfterDamaged(g, { dealt: 5, blocked: true });
    SUP.supremeAfterDamaged(g, { dealt: 0, blocked: false });
    assert.equal(g.supreme.stacks, 0);
    for (let i = 0; i < SUP.TORCIDA_MAX - 1; i++) SUP.supremeAfterDamaged(g, { dealt: 5, blocked: false });
    const ev = SUP.supremeAfterDamaged(g, { dealt: 5, blocked: false });
    assert.equal(ev[0].key, 'sup_torcida_ready');
    assert.deepEqual(SUP.supremeHudStacks(g), { current: 4, max: 4, key: 'sup_torcida_hud' });
    assert.deepEqual(SUP.supremeAfterDamaged(g, { dealt: 5, blocked: false }), [], 'não passa de 4');
  });
  it('com a torcida cheia, o próximo golpe que acerta cura 8% e devolve 20 de energia', () => {
    const g = fighter('dogge'), d = fighter('gadigago');
    SUP.attachSupreme(g, 'torcida_da_praca');
    for (let i = 0; i < SUP.TORCIDA_MAX; i++) SUP.supremeAfterDamaged(g, { dealt: 5, blocked: false });
    g.health = g.maxHealth * 0.5;
    g.energy = 10;
    assert.deepEqual(SUP.supremeAfterHit(g, { dealt: 0, blocked: false, forced: false, defender: d }), []);
    const ev = SUP.supremeAfterHit(g, { dealt: 6, blocked: false, forced: false, defender: d });
    assert.equal(ev[0].key, 'sup_torcida_hit');
    assert.ok(Math.abs(g.health - g.maxHealth * (0.5 + SUP.TORCIDA_HEAL_PCT)) < 1e-6);
    assert.ok(g.energy >= 10 + SUP.TORCIDA_ENERGY - 1e-9);
    assert.equal(g.supreme.stacks, 0);
  });
});

describe('painel, textos e cutscenes do lote 8', () => {
  it('Dogge e Sahur Evil têm resumo e frase nos 5 idiomas, sem travessão', () => {
    const INFO = require('../../../src/game/story/characterInfo.ts');
    for (const id of ['dogge', 'sahur_evil']) {
      for (const f of [INFO.characterSummary(id), INFO.characterTagline(id)]) {
        assert.equal(f.length, 5);
        for (const t of f) { assert.ok(t.length >= 3); assert.doesNotMatch(t, /[–—]/); }
      }
    }
    assert.match(INFO.characterSummary('dogge')[0], /Pulo de Pipa/);
    assert.match(INFO.characterSummary('dogge')[0], /Torcida da Praça/);
  });
  it('Sahur Evil tem 10 cutscenes (6 de história e 4 finais)', () => {
    const se = CS.CUTSCENES.filter((c) => c.id.startsWith('se_'));
    assert.equal(se.length, 10);
    assert.equal(se.filter((c) => c.final).length, 4);
    for (const e of REG.CAMPAIGNS.sahur_evil.endings) assert.ok(se.some((c) => c.trigger.campaignEnding === e.flag));
  });
  it('os 4 ícones novos existem e estão registrados', () => {
    const REGI = require('../../../src/game/ui/iconRegistry.ts');
    for (const n of ['ab_olhar_vilao', 'ab_pulo_pipa', 'ab_sup_coroa', 'ab_sup_torcida']) assert.ok(REGI.ICON_SOURCES[n] !== undefined, n);
  });
  it('as chaves novas existem nos 5 idiomas e sem travessão', () => {
    const keys = ['sup_coroa_ready', 'sup_coroa_hit', 'sup_coroa_hud', 'sup_torcida_ready', 'sup_torcida_hit', 'sup_torcida_hud'];
    for (const l of LANGS) for (const k of keys) {
      assert.ok(STRINGS_LOTE3[l][k], `${k} em ${l}`);
      assert.doesNotMatch(STRINGS_LOTE3[l][k], /[–—]/);
    }
    for (const m of REG.CAMPAIGNS.sahur_evil.missions.filter((x) => x.objective.kind === 'battle')) {
      for (const l of LANGS) {
        const v = STRINGS_SAHUR[l][m.objective.offerTitleKey];
        assert.ok(v, `${m.id}: ${m.objective.offerTitleKey} em ${l}`);
        assert.doesNotMatch(v, /[–—]/);
      }
    }
  });
});
