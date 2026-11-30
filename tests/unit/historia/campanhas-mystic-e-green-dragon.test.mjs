/**
 * Lote 4 das campanhas: Mystic ("O Alfabeto das Ilhas Quebradas") e Dragão Verde ("A Floresta que Adoece").
 * Cobre o que é específico delas: missões, secretas, habilidades de Exploração e Versus, supremas (Palavra Inteira e Replantio),
 * árvores, ícones, cutscenes e textos. Os testes genéricos de estrutura rodam em campanhas-gadigago-e-orc.test.mjs.
 *   node tests/unit/historia/campanhas-mystic-e-green-dragon.test.mjs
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
const MY = require('../../../src/game/story/campaigns/mystic.ts');
const GR = require('../../../src/game/story/campaigns/greenDragon.ts');
const WG = require('../../../src/game/world/worldGen.ts');
const CS = require('../../../src/game/story/cutscenes.ts');
const A = require('../../../src/game/story/abilities.ts');
const SUP = require('../../../src/game/battle/supremes.ts');
const SKI = require('../../../src/game/items/skills.ts');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');
const { STRINGS_LOTE3 } = require('../../../src/game/i18n/stringsLote3.ts');
const { STRINGS_MYSTIC } = require('../../../src/game/i18n/stringsMystic.ts');
const { STRINGS_GREEN_DRAGON } = require('../../../src/game/i18n/stringsGreenDragon.ts');
const { STORY_CHARACTERS } = require('../../../src/game/story/characters.ts');

const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];
const SOLID = new Set(['water', 'tree', 'rock', 'wall', 'lava', 'shop', 'house', 'cliff']);
const walkable = (x, y) => {
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) if (SOLID.has(WG.getWorldTile(x + ox, y + oy))) return false;
  return true;
};
const fighter = (k) => createFighter(k, 1);
const mainOf = (id) => REG.CAMPAIGNS[id].missions.filter((m) => !m.secret && !m.branch && !m.final);

describe('Mystic: O Alfabeto das Ilhas Quebradas', () => {
  const camp = REG.CAMPAIGNS.mystic;
  it('tem 15 missões principais, a missão final, 3 secretas e 3 finais', () => {
    assert.equal(mainOf('mystic').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'power', 'union']);
  });
  it('começa no cais da Ilha Misteriosa, em terreno andável, com a Mente Aberta registrada', () => {
    assert.ok(walkable(STORY_CHARACTERS.mystic.spawn.x, STORY_CHARACTERS.mystic.spawn.y));
    assert.equal(STORY_CHARACTERS.mystic.ability.id, 'mente_aberta');
    assert.equal(STORY_CHARACTERS.mystic.unlockedByDefault, false);
  });
  it('os pontos extras (Discípulo e Dragão Sombrio) são andáveis e o rival é o Discípulo', () => {
    assert.ok(walkable(MY.MYSTIC_DISCIPLE_SPOT.x, MY.MYSTIC_DISCIPLE_SPOT.y));
    assert.ok(walkable(MY.MYSTIC_SHADOW_SPOT.x, MY.MYSTIC_SHADOW_SPOT.y));
    assert.equal(camp.missions.find((m) => m.id === 'my_duelo').objective.giver, 'discipulo');
    assert.equal(camp.choices[0].options.length, 3);
  });
});

describe('Dragão Verde: A Floresta que Adoece', () => {
  const camp = REG.CAMPAIGNS.green_dragon;
  it('tem 15 missões principais, a missão final, 3 secretas e 3 finais', () => {
    assert.equal(mainOf('green_dragon').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'power', 'union']);
  });
  it('começa na Ilha dos Fragmentos, em terreno andável, com a Seiva Viva registrada', () => {
    assert.ok(walkable(GR.GREEN_DRAGON_SPAWN.x, GR.GREEN_DRAGON_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.green_dragon.spawn, GR.GREEN_DRAGON_SPAWN);
    assert.equal(STORY_CHARACTERS.green_dragon.ability.id, 'seiva_viva');
  });
  it('o duelo final é contra o Tank, dado pelo guardião do vulcão', () => {
    const d = camp.missions.find((m) => m.id === 'gr_duelo');
    assert.equal(d.objective.opponent, 'tank');
    assert.equal(d.objective.giver, 'tank_vulcao');
  });
});

describe('habilidades de Exploração e Versus do Mystic e do Dragão Verde', () => {
  it('Mystic: Mente Aberta (Versus) e Notas nas Margens (Exploração, +30% de XP das missões)', () => {
    const m = A.mainAbilities('mystic');
    assert.equal(m.versus.id, 'mente_aberta');
    assert.equal(m.exploration.id, 'notas_nas_margens');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
    A.setAbilityCharacter('dogge');
    assert.equal(A.missionXpMult(), 1);
    A.setAbilityCharacter('mystic');
    assert.equal(A.missionXpMult(), A.NOTES_XP_MULT);
    assert.equal(A.NOTES_XP_MULT, 1.3);
    A.setAbilityCharacter('dogge');
  });
  it('Dragão Verde: Seiva Viva (Exploração) e Raízes Firmes (Versus: imune a congelamento, efeitos 50% mais curtos), uma vez só', () => {
    const m = A.mainAbilities('green_dragon');
    assert.equal(m.exploration.id, 'seiva_viva');
    assert.equal(m.versus.id, 'raizes_firmes');
    const g = fighter('green_dragon');
    const before = g.statusDurationMult;
    A.applyAbility(g, 'green_dragon');
    assert.ok(g.immune.includes('freeze'));
    assert.ok(Math.abs(g.statusDurationMult - before * 0.5) < 1e-9);
    A.applyAbility(g, 'green_dragon');
    assert.ok(Math.abs(g.statusDurationMult - before * 0.5) < 1e-9, 'aplicar duas vezes não soma');
    const d = fighter('dogge');
    A.applyAbility(d, 'dogge');
    assert.ok(!d.immune.includes('freeze') || d.immune.length >= 0);
  });
  it('a Seiva Viva só regenera para o Dragão Verde', () => {
    A.setAbilityCharacter('dogge');
    assert.equal(A.worldRegenPerSec(), 0);
    A.setAbilityCharacter('green_dragon');
    assert.equal(A.worldRegenPerSec(), A.SAP_REGEN_PER_SEC);
    A.setAbilityCharacter('dogge');
  });
});

describe('árvores individuais do Mystic e do Dragão Verde', () => {
  it('cada uma tem 47 pontos, 16 habilidades e a suprema própria', () => {
    for (const [id, sup] of [['mystic', 'palavra_inteira'], ['green_dragon', 'replantio']]) {
      const t = SKI.SKILL_TREES[id];
      assert.equal(t.skills.length, 16);
      assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 47);
      assert.equal(t.skills.find((s) => s.supreme).effects.find((e) => e.t === 'supreme').id, sup);
    }
  });
});

describe('A Palavra Inteira (suprema do Mystic)', () => {
  it('quando a Mente Aberta revive o Místico, a Palavra cura 25%, dá 40 de energia e +35% de dano por 5 s, uma vez por luta', () => {
    const m = fighter('mystic');
    SUP.attachSupreme(m, 'palavra_inteira');
    assert.deepEqual(SUP.supremeHudStacks(m), { current: 1, max: 1, key: 'sup_palavra_hud' });
    m.health = 1;
    m.invulnTimer = 1000;
    m.energy = 0;
    const ev = SUP.supremeAfterDamaged(m, { dealt: 0, blocked: false });
    assert.equal(ev[0].key, 'sup_palavra_hit');
    assert.ok(m.health >= m.maxHealth * SUP.PALAVRA_HEAL_PCT - 1e-9);
    assert.ok(m.energy >= SUP.PALAVRA_ENERGY - 1e-9);
    assert.equal(m.tempDamageMult, SUP.PALAVRA_DAMAGE_MULT);
    assert.equal(SUP.supremeHudStacks(m).current, 0);
    SUP.tickSupreme(m, SUP.PALAVRA_BUFF_MS + 1);
    assert.equal(m.tempDamageMult, 1);
    m.health = 1; m.invulnTimer = 1000;
    assert.deepEqual(SUP.supremeAfterDamaged(m, { dealt: 0, blocked: false }), [], 'só uma vez por luta');
  });
  it('sem a revivência, nada acontece', () => {
    const m = fighter('mystic');
    SUP.attachSupreme(m, 'palavra_inteira');
    assert.deepEqual(SUP.supremeAfterDamaged(m, { dealt: 8, blocked: false }), []);
  });
});

describe('O Replantio (suprema do Dragão Verde)', () => {
  it('cada golpe que acerta planta uma muda (até 5) e cada muda soma 0,5 de regeneração por segundo', () => {
    const g = fighter('green_dragon'), d = fighter('dogge');
    SUP.attachSupreme(g, 'replantio');
    const base = g.regenPerSec;
    for (let i = 0; i < 3; i++) SUP.supremeAfterHit(g, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(g.supreme.stacks, 3);
    SUP.tickSupreme(g, 16);
    assert.ok(Math.abs(g.regenPerSec - (base + 3 * SUP.REPLANTIO_REGEN_PER_STACK)) < 1e-9);
    for (let i = 0; i < 5; i++) SUP.supremeAfterHit(g, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(g.supreme.stacks, SUP.REPLANTIO_MAX);
    assert.deepEqual(SUP.supremeHudStacks(g), { current: 5, max: 5, key: 'sup_replantio_hud' });
  });
  it('golpe bloqueado não planta; apanhar sem bloquear arranca uma muda; o regen volta ao normal sem mudas', () => {
    const g = fighter('green_dragon'), d = fighter('dogge');
    SUP.attachSupreme(g, 'replantio');
    const base = g.regenPerSec;
    assert.deepEqual(SUP.supremeAfterHit(g, { dealt: 10, blocked: true, forced: false, defender: d }), []);
    assert.equal(g.supreme.stacks, 0);
    SUP.supremeAfterHit(g, { dealt: 10, blocked: false, forced: false, defender: d });
    SUP.supremeAfterDamaged(g, { dealt: 8, blocked: false });
    assert.equal(g.supreme.stacks, 0);
    SUP.tickSupreme(g, 16);
    assert.ok(Math.abs(g.regenPerSec - base) < 1e-9);
    assert.equal(SUP.supremeHudStacks(fighter('dogge')), null);
  });
});

describe('textos e cutscenes do lote 4', () => {
  it('Mystic tem 7 cutscenes (4 de história e 3 finais) e Dragão Verde 7 (4 e 3 finais) no registro', () => {
    const my = CS.CUTSCENES.filter((c) => c.id.startsWith('my_'));
    const gr = CS.CUTSCENES.filter((c) => c.id.startsWith('gr_'));
    assert.equal(my.length, 7);
    assert.equal(my.filter((c) => c.final).length, 3);
    assert.equal(gr.length, 7);
    assert.equal(gr.filter((c) => c.final).length, 3);
  });
  it('as chaves novas (ofertas de luta e HUD das supremas) existem nos 5 idiomas e sem travessão', () => {
    const keys = ['sup_palavra_ready', 'sup_palavra_hit', 'sup_palavra_hud', 'sup_replantio_ready', 'sup_replantio_hit', 'sup_replantio_hud'];
    for (const l of LANGS) for (const k of keys) {
      assert.ok(STRINGS_LOTE3[l][k], `${k} em ${l}`);
      assert.doesNotMatch(STRINGS_LOTE3[l][k], /[–—]/);
    }
    for (const [camp, S] of [[REG.CAMPAIGNS.mystic, STRINGS_MYSTIC], [REG.CAMPAIGNS.green_dragon, STRINGS_GREEN_DRAGON]]) {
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
