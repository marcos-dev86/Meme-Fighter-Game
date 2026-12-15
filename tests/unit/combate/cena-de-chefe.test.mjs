/**
 * ZIP 3: cena de entrada das lutas de chefe (linha do tempo, quem ganha cena e ligação com a luta).
 * `node tests/unit/combate/cena-de-chefe.test.mjs`
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import Module from 'node:module';

const require = createRequire(import.meta.url);
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub() });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === '@react-native-async-storage/async-storage') return { __esModule: true, default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} } };
  if (/^(react-native|expo|@expo|react-native-)/.test(req)) return stub();
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const load = (p) => require(`../../../src/${p}`);
const C = load('game/juicy/bossCinematic.ts');
const BM = load('game/battle/battleModes.ts');
const { BOSSES } = load('game/state/bossState.ts');
const { battleDeathCause } = load('game/account/battleDeath.ts');
const { STRINGS_BOSS_CINE } = load('game/i18n/stringsBossCine.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');

const ON = { reduce: false, light: false };
const CALM = { reduce: true, light: false };
const LIGHT = { reduce: false, light: true };

describe('linha do tempo da cena', () => {
  it('começa em tela preta, sem chefe e sem painel; termina limpa, com HUD no lugar', () => {
    const a = C.bossCineFrame(0, ON);
    assert.equal(a.black, 1);
    assert.equal(a.visible, false);
    assert.equal(a.panelAge, -1);
    assert.equal(a.hud, 0);
    const z = C.bossCineFrame(C.bossCineTotal(ON), ON);
    assert.equal(z.black, 0);
    assert.equal(z.bars, 0);
    assert.equal(z.zoom, 0);
    assert.equal(z.dim, 0);
    assert.equal(z.glow, 0);
    assert.equal(z.lift, 0);
    assert.equal(z.panelAlpha, 0);
    assert.equal(z.hud, 1);
    assert.equal(z.scaleX, 1);
    assert.equal(z.scaleY, 1);
  });
  it('o chefe cai, toca o chão no tempo marcado, amassa e volta ao normal', () => {
    assert.ok(C.bossCineFrame(C.BOSS_CINE.DROP_FROM_MS + 10, ON).lift < -500);
    assert.equal(C.bossCineFrame(C.BOSS_LAND_MS, ON).lift, 0);
    assert.ok(C.bossCineFrame(C.BOSS_LAND_MS + 10, ON).scaleY < 0.9);
    assert.equal(C.bossCineFrame(C.BOSS_LAND_MS + C.BOSS_CINE.SQUASH_MS, ON).scaleY, 1);
  });
  it('o impacto dispara uma única vez, em qualquer ritmo de quadros', () => {
    for (const dt of [8, 16.7, 33, 100]) {
      let hits = 0;
      for (let age = 0; age < C.bossCineTotal(ON); age += dt) if (C.bossCineImpact(age, age + dt, ON)) hits++;
      assert.equal(hits, 1, `dt=${dt}`);
    }
  });
  it('o painel entra depois do impacto e a câmera volta antes do fim', () => {
    assert.ok(C.BOSS_CINE.PANEL_AT_MS > C.BOSS_LAND_MS);
    assert.equal(C.bossCineFrame(C.BOSS_CINE.PANEL_AT_MS + 100, ON).panelAge, 100);
    assert.ok(C.bossCineFrame(1500, ON).zoom > 0.29);
    assert.ok(C.bossCineFrame(C.BOSS_CINE.TOTAL_MS - 100, ON).zoom < 0.05);
  });
  it('REDUZIR TREMOR: sem queda, zoom, amasso ou impacto, e mais curta', () => {
    assert.ok(C.bossCineTotal(CALM) < C.bossCineTotal(ON));
    for (let age = 0; age <= C.bossCineTotal(CALM); age += 50) {
      const f = C.bossCineFrame(age, CALM);
      assert.equal(f.zoom, 0);
      assert.equal(f.lift, 0);
      assert.equal(f.scaleY, 1);
      assert.equal(f.visible, true);
      assert.equal(C.bossCineImpact(age, age + 50, CALM), false);
    }
  });
  it('MODO LEVE: sem halo', () => {
    for (let age = 0; age <= C.bossCineTotal(LIGHT); age += 50) assert.equal(C.bossCineFrame(age, LIGHT).glow, 0);
  });
});

describe('quem é apresentado e com que nome', () => {
  it('chefes do mundo, rival e chefes de andar da torre têm cena; luta livre e andar comum não', () => {
    for (const b of BOSSES.filter((x) => x.spot)) assert.equal(BM.resolveSetup({ bossId: b.id }).bossFight, true, b.id);
    assert.equal(BM.resolveSetup({ rival: '1' }).bossFight, true);
    assert.equal(BM.resolveSetup({ tower: '10' }).bossFight, true);
    assert.equal(BM.resolveSetup({ tower: '3' }).bossFight, false);
    assert.equal(BM.resolveSetup({ p2: 'orc' }).bossFight, false);
  });
  it('chefes de história lutados em missão ganham cena, sem virar luta "boss" (prêmios continuam os da missão)', () => {
    for (const [questId, p2, name] of [['island_boss', 'dogking', 'Rei dos Cães'], ['vulcao_boss', 'tank', 'Guardião do Vulcão']]) {
      const s = BM.resolveSetup({ questId, p2 });
      assert.equal(s.kind, 'quest');
      assert.equal(s.bossFight, true);
      assert.equal(s.title, name);
      assert.equal(s.storyBoss.name, name);
      assert.equal(s.boss, undefined);
    }
  });
  it('o cerco do acampamento continua sendo contra orcs (o Capitão Ferro não é o adversário)', () => {
    const s = BM.resolveSetup({ questId: 'camp_showdown', p2: 'orc' });
    assert.equal(s.storyBoss, undefined);
    assert.equal(s.bossFight, false);
  });
  it('o nome grande é o do chefe; a linha de apoio não repete o nome', () => {
    assert.deepEqual(C.bossPresentation({ bossName: 'Guardião do Vulcão', title: 'Guardião do Vulcão', fighterName: 'Tank' }), { name: 'Guardião do Vulcão', subtitle: 'Tank' });
    assert.deepEqual(C.bossPresentation({ bossName: 'Troll Face', title: 'Troll Face', fighterName: 'Troll Face' }), { name: 'Troll Face' });
    assert.deepEqual(C.bossPresentation({ title: 'RIVAL 2/5', fighterName: 'Gadigago' }), { name: 'Gadigago', subtitle: 'RIVAL 2/5' });
  });
  it('derrota para chefe de história diz o nome do chefe', () => {
    const d = battleDeathCause({ kind: 'quest', opponentName: 'Tank', bossName: 'Guardião do Vulcão', role: 'boss' });
    assert.equal(d.name, 'Guardião do Vulcão');
    assert.equal(d.role, 'boss');
  });
});

describe('ligação com a luta', () => {
  const battle = read('src/screens/BattleScreen.tsx');
  it('roda dentro da fase de abertura, com o relógio da luta, sem timers soltos', () => {
    assert.match(battle, /useRef\(INTRO_MS \+ cineTotalRef\.current\)/);
    assert.match(battle, /bossCineImpact\(ageBefore, ageBefore \+ dt, cineOptsRef\.current\)/);
    const fx = read('src/game/juicy/BossCinematicFx.tsx') + read('src/game/juicy/bossCinematic.ts');
    assert.doesNotMatch(fx, /setTimeout|setInterval|requestAnimationFrame|addEventListener/);
  });
  it('golpes, pulo, dash, aura e itens só valem durante a luta', () => {
    assert.match(battle, /const canCommand = \(\) => phaseRef\.current === 'fight' && !paused;/);
    for (const a of ["p1.startAttack('strong')", "p1.startAttack('ultimate')", "p1.startAttack('flash')", 'p1.jump()', 'p1.startCharge()', 'fighter.startDash(dir)']) {
      const total = battle.split(a).length - 1;
      const gated = battle.split(`command(() => ${a})`).length - 1;
      assert.equal(gated, total, a);
    }
    assert.match(battle, /const handleUseItem = \(slot: 0 \| 1\) => \{\s*if \(phaseRef\.current !== 'fight'\) return;/);
  });
  it('o texto de pular existe nos 5 idiomas', () => {
    for (const l of ['pt', 'en', 'es', 'fr', 'ja']) assert.ok(STRINGS_BOSS_CINE[l].boss_cine_skip);
  });
});
