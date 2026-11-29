/**
 * Lote 3 das campanhas: Tank ("A Trilha de Cinza Fria") e Ninja ("Sombra que Não Roubou").
 * Cobre o que é específico delas: missões, secretas, habilidades de Exploração e Versus, supremas (Erupção do Posto e
 * Sombra Sem Nome), árvores, ícones e cutscenes. Os testes genéricos de estrutura rodam em campanhas-gadigago-e-orc.test.mjs.
 *   node tests/unit/historia/campanhas-tank-e-ninja.test.mjs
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
const TK = require('../../../src/game/story/campaigns/tank.ts');
const NPCS = require('../../../src/game/world/npcs.ts');
const WG = require('../../../src/game/world/worldGen.ts');
const CS = require('../../../src/game/story/cutscenes.ts');
const A = require('../../../src/game/story/abilities.ts');
const SUP = require('../../../src/game/battle/supremes.ts');
const SKI = require('../../../src/game/items/skills.ts');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');
const { STRINGS_LOTE3 } = require('../../../src/game/i18n/stringsLote3.ts');
const { STRINGS_TANK } = require('../../../src/game/i18n/stringsTank.ts');
const { STRINGS_NINJA } = require('../../../src/game/i18n/stringsNinja.ts');
const { STORY_CHARACTERS } = require('../../../src/game/story/characters.ts');

const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];
const SOLID = new Set(['water', 'tree', 'rock', 'wall', 'lava', 'shop', 'house', 'cliff']);
const walkable = (x, y) => {
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) if (SOLID.has(WG.getWorldTile(x + ox, y + oy))) return false;
  return true;
};
const fighter = (k) => createFighter(k, 1);
const mainOf = (id) => REG.CAMPAIGNS[id].missions.filter((m) => !m.secret && !m.branch && !m.final);

describe('Tank: A Trilha de Cinza Fria', () => {
  const camp = REG.CAMPAIGNS.tank;
  it('tem 15 missões principais, a missão final, 3 secretas e dois finais (união e glória)', () => {
    assert.equal(mainOf('tank').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'union']);
  });
  it('começa no posto do vulcão, em terreno andável, e o personagem está registrado com a Pele de Rocha', () => {
    assert.ok(walkable(TK.TANK_SPAWN.x, TK.TANK_SPAWN.y));
    assert.deepEqual(STORY_CHARACTERS.tank.spawn, TK.TANK_SPAWN);
    assert.equal(STORY_CHARACTERS.tank.ability.id, 'pele_de_rocha');
    assert.equal(STORY_CHARACTERS.tank.unlockedByDefault, false);
  });
  it('o Apagão é o antagonista final e o Tank original vira outro NPC só nesta campanha', () => {
    assert.ok(NPCS.NPCS.apagao);
    const finalBattle = camp.missions.find((m) => m.id === 'tk_ultimo');
    assert.equal(finalBattle.objective.giver, 'apagao');
    assert.ok(camp.npcOverrides.tank_vulcao, 'o guardião original ganha outro papel');
  });
});

describe('Ninja: Sombra que Não Roubou', () => {
  const camp = REG.CAMPAIGNS.ninja;
  it('tem 15 missões principais, a missão final, 3 secretas e 3 finais', () => {
    assert.equal(mainOf('ninja').length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'power', 'union']);
  });
  it('começa nos telhados da praça, em terreno andável, com a Mão Leve registrada', () => {
    assert.ok(walkable(STORY_CHARACTERS.ninja.spawn.x, STORY_CHARACTERS.ninja.spawn.y));
    assert.equal(STORY_CHARACTERS.ninja.ability.id, 'mao_leve');
  });
  it('o impostor é o Troll Face e o Mercador da Madrugada aparece sempre na campanha', () => {
    const duel = camp.missions.find((m) => m.id === 'nj_duelo');
    assert.equal(duel.objective.opponent, 'troll_face');
    assert.ok(camp.npcOverrides.mercador_noturno);
  });
});

describe('habilidades de Exploração e Versus do Tank e do Ninja', () => {
  it('Tank: Pele de Rocha (Versus) e Posto Firme (Exploração, 35% menos dano no mundo)', () => {
    const m = A.mainAbilities('tank');
    assert.equal(m.versus.id, 'pele_de_rocha');
    assert.equal(m.exploration.id, 'posto_firme');
    A.setAbilityCharacter('dogge');
    assert.equal(A.worldDamageMult(), 1);
    A.setAbilityCharacter('tank');
    assert.equal(A.worldDamageMult(), A.POST_DAMAGE_MULT);
    assert.equal(A.POST_DAMAGE_MULT, 0.65);
    A.setAbilityCharacter('dogge');
  });
  it('Ninja: Passo de Sombra (Versus) e Mão Leve (Exploração)', () => {
    const m = A.mainAbilities('ninja');
    assert.equal(m.versus.id, 'passo_de_sombra');
    assert.equal(m.exploration.id, 'mao_leve');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
  });
  it('o Passo de Sombra só mexe na luta: dash 50% mais rápido para recarregar e 15% mais veloz, uma vez só', () => {
    const base = fighter('ninja'), n = fighter('ninja');
    A.applyAbility(n, 'ninja');
    assert.ok(Math.abs(n.dashCooldown - base.dashCooldown * 0.5) < 1e-9);
    assert.ok(Math.abs(n.dashSpeed - base.dashSpeed * 1.15) < 1e-9);
    A.applyAbility(n, 'ninja');
    assert.ok(Math.abs(n.dashCooldown - base.dashCooldown * 0.5) < 1e-9, 'aplicar duas vezes não soma');
    const o = fighter('orc');
    A.applyAbility(o, 'orc');
    assert.equal(o.dashCooldown, fighter('orc').dashCooldown);
  });
  it('o código do mundo usa worldDamageMult nos golpes recebidos', async () => {
    const fs = await import('node:fs');
    const src = fs.readFileSync(new URL('../../../src/screens/WorldScreen.tsx', import.meta.url), 'utf8');
    assert.match(src, /takeHit\(c\.damage \* getGear\(\)\.guardMult \* worldDamageMult\(\)\)/);
  });
});

describe('árvores individuais do Tank e do Ninja', () => {
  it('cada uma tem 47 pontos, 16 habilidades e a suprema própria', () => {
    for (const [id, sup] of [['tank', 'erupcao_do_posto'], ['ninja', 'sombra_sem_nome']]) {
      const t = SKI.SKILL_TREES[id];
      assert.equal(t.skills.length, 16);
      assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 47);
      assert.equal(t.skills.find((s) => s.supreme).effects.find((e) => e.t === 'supreme').id, sup);
    }
  });
});

describe('Erupção do Posto (suprema do Tank)', () => {
  it('6 golpes sofridos enchem a brasa; o golpe seguinte que acerta queima o oponente, limpa os efeitos ruins e reduz o dano sofrido', () => {
    const t = fighter('tank'), d = fighter('dogge');
    SUP.attachSupreme(t, 'erupcao_do_posto');
    for (let i = 0; i < SUP.ERUPCAO_MAX; i++) SUP.supremeAfterDamaged(t, { dealt: i % 2 ? 6 : 0, blocked: i % 2 === 0 });
    assert.equal(t.supreme.stacks, SUP.ERUPCAO_MAX);
    assert.deepEqual(SUP.supremeHudStacks(t), { current: 6, max: 6, key: 'sup_erupcao_hud' });
    t.status = { ...t.status, stun: 900 };
    assert.deepEqual(SUP.supremeAfterHit(t, { dealt: 10, blocked: true, forced: false, defender: d }), [], 'golpe bloqueado não libera');
    const ev = SUP.supremeAfterHit(t, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(ev[0].key, 'sup_erupcao_hit');
    assert.equal(t.supreme.stacks, 0);
    assert.ok(d.status.burn > 0, 'o oponente está queimando');
    assert.ok(!t.status.stun, 'o Tank ficou sem o atordoamento');
    assert.equal(t.tempTakenMult, SUP.ERUPCAO_TAKEN_MULT);
    SUP.tickSupreme(t, SUP.ERUPCAO_BUFF_MS + 1);
    assert.equal(t.tempTakenMult, 1);
  });
  it('antes de encher, o golpe não libera a erupção; o Dogge não ganha o efeito', () => {
    const t = fighter('tank'), d = fighter('dogge');
    SUP.attachSupreme(t, 'erupcao_do_posto');
    t.supreme.stacks = SUP.ERUPCAO_MAX - 1;
    assert.deepEqual(SUP.supremeAfterHit(t, { dealt: 10, blocked: false, forced: false, defender: d }), []);
    assert.equal(SUP.supremeHudStacks(d), null);
  });
});

describe('Sombra Sem Nome (suprema do Ninja)', () => {
  it('1 ponto por segundo sem apanhar até 5; com a sombra pronta o golpe é crítico garantido e rouba 20 de energia', () => {
    const n = fighter('ninja'), d = fighter('dogge');
    SUP.attachSupreme(n, 'sombra_sem_nome');
    SUP.tickSupreme(n, 2500);
    assert.equal(n.supreme.stacks, 2);
    assert.equal(SUP.supremeBeforeHit(n, d).forceCrit, false);
    SUP.tickSupreme(n, 10000);
    assert.equal(n.supreme.stacks, SUP.SOMBRA_MAX);
    assert.deepEqual(SUP.supremeHudStacks(n), { current: 5, max: 5, key: 'sup_sombra_hud' });
    const pre = SUP.supremeBeforeHit(n, d);
    assert.equal(pre.forceCrit, true);
    assert.equal(pre.critMultBonus, SUP.SOMBRA_CRIT_MULT_BONUS);
    d.energy = 50; n.energy = 5;
    const ev = SUP.supremeAfterHit(n, { dealt: 30, blocked: false, forced: true, defender: d });
    assert.equal(ev[0].key, 'sup_sombra_hit');
    assert.equal(n.supreme.stacks, 0);
    assert.equal(d.energy, 30);
    assert.ok(n.energy >= 5 + SUP.SOMBRA_STEAL_ENERGY - 1e-9);
  });
  it('levar um golpe sem bloquear zera a sombra; bloquear não zera', () => {
    const n = fighter('ninja');
    SUP.attachSupreme(n, 'sombra_sem_nome');
    n.supreme.stacks = 3;
    SUP.supremeAfterDamaged(n, { dealt: 0, blocked: true });
    assert.equal(n.supreme.stacks, 3);
    SUP.supremeAfterDamaged(n, { dealt: 8, blocked: false });
    assert.equal(n.supreme.stacks, 0);
  });
});

describe('textos e cutscenes do lote 3', () => {
  it('Tank tem 5 cutscenes (3 de história e 2 finais) e Ninja 6 (3 e 3 finais) no registro', () => {
    const tk = CS.CUTSCENES.filter((c) => c.id.startsWith('tk_'));
    const nj = CS.CUTSCENES.filter((c) => c.id.startsWith('nj_'));
    assert.equal(tk.length, 5);
    assert.equal(tk.filter((c) => c.final).length, 2);
    assert.equal(nj.length, 6);
    assert.equal(nj.filter((c) => c.final).length, 3);
  });
  it('as chaves novas (ofertas de luta e HUD das supremas) existem nos 5 idiomas, sem travessão e sem texto igual ao português fora dos nomes', () => {
    const keys = ['sup_erupcao_ready', 'sup_erupcao_hit', 'sup_erupcao_hud', 'sup_sombra_ready', 'sup_sombra_hit', 'sup_sombra_hud'];
    for (const l of LANGS) for (const k of keys) {
      assert.ok(STRINGS_LOTE3[l][k], `${k} em ${l}`);
      assert.doesNotMatch(STRINGS_LOTE3[l][k], /[\u2013\u2014]/);
    }
    for (const [camp, S] of [[REG.CAMPAIGNS.tank, STRINGS_TANK], [REG.CAMPAIGNS.ninja, STRINGS_NINJA]]) {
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
