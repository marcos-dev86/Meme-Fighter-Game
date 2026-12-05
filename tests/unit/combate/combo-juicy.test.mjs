/**
 * Parte 1 dos efeitos juicy: sistema de combo (6 efeitos individuais, 6 presets, gerente central e integração na luta).
 *   node tests/unit/combate/combo-juicy.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const C = require('../../../src/game/juicy/comboManager.ts');
const E = require('../../../src/game/juicy/ease.ts');
const { STRINGS_JUICY } = require('../../../src/game/i18n/stringsJuicy.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);
const O = { x: 600, y: 400 };

/** Gerente com o preset e passos de `ms` até o fim do efeito. */
const hit = (m) => { m.confirmHit(O); if (m.has('spark')) m.step(C.SPARK_MS); };

describe('presets: 6 efeitos individuais e 6 combinações', () => {
  it('os 12 presets existem com os módulos da especificação', () => {
    assert.equal(C.COMBO_PRESETS.length, 12);
    const mods = (id) => [...C.presetById(id).modules].sort();
    assert.deepEqual(mods(1), ['punch']);
    assert.deepEqual(mods(2), ['shake']);
    assert.deepEqual(mods(3), ['tiers']);
    assert.deepEqual(mods(4), ['timer']);
    assert.deepEqual(mods(5), ['rolling']);
    assert.deepEqual(mods(6), ['spark']);
    assert.deepEqual(mods(7), ['tiers', 'timer'], 'Tiers + Timer = 3 + 4');
    assert.deepEqual(mods(8), ['spark', 'timer'], 'Timer + Spark = 4 + 6');
    assert.deepEqual(mods(9), ['spark', 'tiers', 'timer'], 'Tier + Timer + Spark = 3 + 4 + 6');
    assert.deepEqual(mods(10), ['shake', 'spark', 'tiers', 'timer'], 'Four Stack = 2 + 3 + 4 + 6');
    assert.deepEqual(mods(11), ['punch', 'timer'], 'Punch + Timer = 1 + 4');
    assert.deepEqual(mods(12), ['punch', 'rolling', 'shake', 'spark', 'tiers', 'timer'], 'All Six = 1 a 6');
    assert.equal(C.COMBO_PRESET_DEFAULT, 12);
  });
  it('o ciclo das Opções passa por todos e tem o desligado', () => {
    const seen = [];
    let id = 12;
    for (let i = 0; i < 13; i++) { id = C.nextComboPreset(id); seen.push(id); }
    assert.deepEqual(seen.slice(0, 13), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
  it('trocar de preset não mexe no combo em andamento nem nos módulos individuais', () => {
    const m = new C.ComboManager(7);
    hit(m); hit(m); hit(m);
    m.setPreset(1);
    assert.equal(m.count, 3);
    assert.deepEqual([m.has('punch'), m.has('timer'), m.has('spark'), m.has('tiers')], [true, false, false, false]);
    assert.equal(m.visual().timerPct, null, 'sem o módulo Timer não há barra');
  });
});

describe('ID 1 Number Punch', () => {
  it('sobe a 150% em 0,05 s e volta a 100% em 0,3 s, sem passar de 150%', () => {
    const m = new C.ComboManager(1);
    assert.equal(m.visual().scale, 1);
    m.confirmHit(O);
    near(m.visual().scale, 1);
    m.step(50);
    near(m.visual().scale, 1.5);
    let prev = 1.5;
    for (let t = 0; t < 300; t += 20) {
      m.step(20);
      const s = m.visual().scale;
      assert.ok(s <= prev + 1e-9 && s >= 1 - 1e-9 && s <= 1.5 + 1e-9, `t=${t} s=${s}`);
      prev = s;
    }
    m.step(20);
    near(m.visual().scale, 1);
  });
  it('um golpe no meio da animação reinicia o punch (sem acumular escala)', () => {
    const m = new C.ComboManager(1);
    m.confirmHit(O); m.step(30);
    m.confirmHit(O); m.step(50);
    assert.ok(m.visual().scale <= 1.5 + 1e-9);
  });
});

describe('ID 2 Shake & Flash', () => {
  it('número branco por 0,1 s e tremor horizontal de até 6 px por 0,25 s, voltando a 0', () => {
    const m = new C.ComboManager(2);
    m.confirmHit(O);
    assert.equal(m.visual().whiteness, 1);
    m.step(60);
    assert.equal(m.visual().whiteness, 1);
    m.step(40);
    assert.equal(m.visual().whiteness, 0);
    const n = new C.ComboManager(2);
    n.confirmHit(O);
    let maxX = 0;
    for (let t = 0; t < 250; t += 5) { maxX = Math.max(maxX, Math.abs(n.visual().shakeX)); n.step(5); }
    assert.ok(maxX > 2 && maxX <= 6, `tremor ${maxX}`);
    n.step(10);
    assert.equal(n.visual().shakeX, 0);
  });
  it('o tremor só vem junto do golpe confirmado (sem golpe, sem tremor)', () => {
    const m = new C.ComboManager(2);
    m.step(1000);
    assert.equal(m.visual().shakeX, 0);
    assert.equal(m.visual().whiteness, 0);
  });
});

describe('ID 3 Color Tiers', () => {
  it('1 a 4 creme, 5 a 8 dourado, 9 ou mais laranja', () => {
    assert.deepEqual([1, 4, 5, 8, 9, 30].map(C.tierOf), [0, 0, 1, 1, 2, 2]);
    const m = new C.ComboManager(3);
    for (let i = 1; i <= 12; i++) {
      hit(m);
      m.step(C.TIER_COLOR_MS + 1);
      assert.equal(m.visual().color, C.TIER_COLORS[C.tierOf(i)], `golpe ${i}`);
    }
  });
  it('o salto de escala acontece só na mudança de nível, não a cada golpe dentro do nível', () => {
    const m = new C.ComboManager(3);
    for (let i = 1; i <= 4; i++) { hit(m); assert.equal(m.visual().scale, 1, `golpe ${i}`); m.step(C.TIER_BUMP_MS); }
    hit(m); // 5º: novo nível
    assert.ok(m.visual().scale > 1.1, 'subiu de nível: escala maior');
    m.step(C.TIER_BUMP_MS + 5);
    near(m.visual().scale, 1);
    hit(m); // 6º: mesmo nível, nada de salto
    assert.equal(m.visual().scale, 1);
    const evs = m.drainEvents().filter((e) => e.kind === 'tier');
    assert.equal(evs.length, 1, 'um único evento de nível até aqui');
  });
  it('a cor faz uma transição curta entre os níveis', () => {
    const m = new C.ComboManager(3);
    for (let i = 0; i < 4; i++) hit(m);
    m.step(500);
    hit(m);
    const c0 = m.visual().color;
    m.step(C.TIER_COLOR_MS / 2);
    const c1 = m.visual().color;
    assert.notEqual(c1, c0);
    assert.notEqual(c1, C.TIER_COLORS[1]);
    m.step(C.TIER_COLOR_MS);
    assert.equal(m.visual().color, C.TIER_COLORS[1]);
  });
  it('sem o módulo de níveis, a cor é sempre a creme', () => {
    const m = new C.ComboManager(1);
    for (let i = 0; i < 10; i++) hit(m);
    assert.equal(m.visual().color, C.TIER_COLORS[0]);
  });
});

describe('ID 4 Combo Timer', () => {
  it('enche a barra a cada golpe, desce em 1 s, vira laranja em 30% e encerra o combo em 0', () => {
    const m = new C.ComboManager(4);
    m.confirmHit(O);
    let v = m.visual();
    assert.equal(v.timerPct, 1);
    assert.equal(v.timerColor, C.TIMER_GREEN);
    m.step(500);
    near(m.visual().timerPct, 0.5);
    assert.equal(m.visual().timerColor, C.TIMER_GREEN);
    m.step(250);
    near(m.visual().timerPct, 0.25);
    assert.equal(m.visual().timerColor, C.TIMER_ORANGE);
    m.step(251);
    assert.equal(m.count, 0, 'zerou: combo encerrado e contador reiniciado');
    assert.equal(m.visual().visible, false);
  });
  it('um novo golpe enche a barra de novo e o combo continua', () => {
    const m = new C.ComboManager(4);
    m.confirmHit(O); m.step(800);
    m.confirmHit(O);
    assert.equal(m.visual().timerPct, 1);
    m.step(900);
    assert.equal(m.count, 2);
  });
  it('a cor muda por uma transição curta ao cruzar os 30%', () => {
    const m = new C.ComboManager(4);
    m.confirmHit(O);
    m.step(1000 - 0.28 * 1000);
    const mid = m.visual().timerColor;
    assert.ok(mid !== C.TIMER_GREEN && mid !== C.TIMER_ORANGE, `cor intermediária ${mid}`);
  });
  it('sem o módulo Timer o combo ainda acaba pelo mesmo tempo (só a barra some)', () => {
    const m = new C.ComboManager(1);
    m.confirmHit(O);
    assert.equal(m.visual().timerPct, null);
    m.step(C.TIMER_MS + 1);
    assert.equal(m.count, 0);
  });
});

describe('ID 5 Rolling Digits', () => {
  it('o número velho sobe e some, o novo entra por baixo, em 0,16 s', () => {
    const m = new C.ComboManager(5);
    hit(m);
    m.step(300);
    m.confirmHit(O);
    let v = m.visual();
    assert.deepEqual({ from: v.roll.from, to: v.roll.to }, { from: 1, to: 2 });
    assert.equal(v.roll.t, 0);
    m.step(80);
    near(m.visual().roll.t, 0.5);
    m.step(79);
    assert.ok(m.visual().roll);
    m.step(2);
    assert.equal(m.visual().roll, null);
    assert.equal(m.visual().count, 2);
  });
  it('a tela desenha os dois números sem sobrepor (velho para cima, novo de baixo)', () => {
    const src = read('src/game/juicy/ComboCounter.tsx');
    assert.match(src, /top: -v\.roll\.t \* BOX_H/);
    assert.match(src, /top: \(1 - v\.roll\.t\) \* BOX_H/);
    assert.match(src, /overflow: 'hidden'/);
    assert.match(src, /alignItems: 'center'/);
  });
});

describe('ID 6 Spark Feed', () => {
  it('a faísca sai do golpe e chega ao contador em 0,22 s; o número só sobe na chegada', () => {
    const m = new C.ComboManager(6);
    m.confirmHit(O);
    assert.equal(m.count, 0, 'ainda em voo');
    assert.equal(m.pendingSparks(), 1);
    let v = m.visual();
    assert.equal(v.sparks.length, 1);
    near(v.sparks[0].x, O.x);
    near(v.sparks[0].y, O.y);
    m.step(110);
    v = m.visual();
    assert.ok(v.sparks[0].x < O.x && v.sparks[0].x > C.COMBO_ANCHOR.x);
    assert.equal(m.count, 0);
    m.step(111);
    assert.equal(m.count, 1, 'chegou: soma');
    assert.equal(m.pendingSparks(), 0);
    assert.equal(m.visual().sparks.length, 0, 'some ao chegar');
  });
  it('a faísca termina exatamente no contador', () => {
    const p = C.sparkPoint({ fromX: 700, fromY: 300, toX: C.COMBO_ANCHOR.x, toY: C.COMBO_ANCHOR.y }, 1);
    near(p.x, C.COMBO_ANCHOR.x);
    near(p.y, C.COMBO_ANCHOR.y, 1e-6);
  });
  it('cada golpe confirmado soma UMA vez, mesmo com várias faíscas em voo e quadros longos', () => {
    const m = new C.ComboManager(6);
    m.confirmHit(O); m.step(60); m.confirmHit(O); m.step(60); m.confirmHit(O);
    assert.equal(m.confirmed, 3);
    m.step(5000); // um quadro enorme: nenhuma faísca soma duas vezes
    assert.equal(m.count, 3);
    m.step(5000);
    assert.equal(m.count, 0, 'depois o tempo acaba o combo, sem somar nada');
  });
  it('com faísca em voo o tempo do combo espera (a faísca segura o combo)', () => {
    const m = new C.ComboManager(8);
    hit(m);
    m.step(900);
    m.confirmHit(O); // em voo
    m.step(200);
    assert.equal(m.count, 1, 'não zerou durante o voo');
    m.step(30);
    assert.equal(m.count, 2);
    near(m.visual().timerPct, 1, 0.02);
  });
});

describe('encerramento e integridade', () => {
  it('quebrar o combo cancela faíscas em voo e todos os efeitos temporários', () => {
    const m = new C.ComboManager(12);
    for (let i = 0; i < 6; i++) hit(m);
    m.confirmHit(O); // faísca em voo
    m.breakCombo();
    const v = m.visual();
    assert.equal(m.count, 0);
    assert.equal(v.sparks.length, 0);
    assert.equal(v.scale, 1);
    assert.equal(v.shakeX, 0);
    assert.equal(v.whiteness, 0);
    assert.equal(v.roll, null);
    m.step(1000);
    assert.equal(m.count, 0, 'a faísca cancelada não soma depois');
    assert.deepEqual(m.drainEvents().map((e) => e.kind).includes('break'), true);
  });
  it('desligado (preset 0), o combo não conta nem desenha', () => {
    const m = new C.ComboManager(0);
    m.confirmHit(O); m.step(500);
    assert.equal(m.count, 0);
    assert.equal(m.visual().visible, false);
    assert.equal(m.confirmed, 0);
  });
  it('o maior combo é guardado e sobrevive ao reset', () => {
    const m = new C.ComboManager(3);
    for (let i = 0; i < 7; i++) hit(m);
    m.reset();
    assert.equal(m.count, 0);
    assert.equal(m.best, 7);
  });
  it('All Six: os seis efeitos juntos, com uma só fonte de verdade', () => {
    const m = new C.ComboManager(12);
    m.confirmHit(O);
    let v = m.visual();
    assert.equal(v.sparks.length, 1);
    m.step(C.SPARK_MS);
    v = m.visual();
    assert.equal(v.count, 1);
    assert.ok(v.roll && v.timerPct === 1 && v.visible);
    assert.ok(v.scale >= 1 && Math.abs(v.shakeX) <= 6);
    assert.equal(v.whiteness, 1);
  });
  it('um golpe, um incremento: N confirmações dão exatamente N no contador em qualquer preset', () => {
    for (const p of C.COMBO_PRESETS) {
      const m = new C.ComboManager(p.id);
      for (let i = 0; i < 6; i++) { m.confirmHit(O); m.step(p.modules.includes('spark') ? 230 : 10); }
      assert.equal(m.count, 6, `preset ${p.id}`);
      assert.equal(m.confirmed, 6);
    }
  });
});

describe('modo leve', () => {
  it('tremor cai pela metade, punch menor e a faísca não deixa rastro', () => {
    const full = new C.ComboManager(12, false);
    const light = new C.ComboManager(12, true);
    for (const m of [full, light]) m.confirmHit(O);
    assert.ok(full.visual().sparks[0].trail.length === 3);
    assert.equal(light.visual().sparks[0].trail.length, 0);
    for (const m of [full, light]) m.step(C.SPARK_MS);
    let mf = 0, ml = 0;
    for (let t = 0; t < 250; t += 5) { mf = Math.max(mf, Math.abs(full.visual().shakeX)); ml = Math.max(ml, Math.abs(light.visual().shakeX)); full.step(5); light.step(5); }
    assert.ok(ml <= C.LIGHT_SHAKE_PX + 1e-9 && ml < mf);
    const a = new C.ComboManager(1, true), b = new C.ComboManager(1, false);
    a.confirmHit(O); b.confirmHit(O); a.step(50); b.step(50);
    assert.ok(a.visual().scale < b.visual().scale);
  });
});

describe('integração na luta e nas Opções', () => {
  const battle = read('src/screens/BattleScreen.tsx');
  it('o combo só é contado no golpe confirmado do jogador (um único ponto) e quebra quando ele é atingido', () => {
    assert.equal((battle.match(/comboRef\.confirmHit\(/g) ?? []).length, 1);
    assert.match(battle, /ctx\.onConfirm\?\.\(attacker, defender, \{ x: hx, y: hy, dealt, blocked, kind \}\)/);
    assert.match(battle, /if \(h\.blocked \|\| h\.dealt <= 0\) return;/);
    assert.match(battle, /if \(att === p1\) comboRef\.confirmHit/);
    assert.match(battle, /else if \(def === p1\) comboRef\.breakCombo\(\)/);
    // o golpe desviado (Pegadinha de Sorte) retorna antes do onConfirm
    assert.ok(battle.indexOf('if (defender.dodgedLastHit)') < battle.indexOf('ctx.onConfirm?.('));
  });
  it('o combo é zerado no começo e no fim do round e avança no loop (que já pausa)', () => {
    assert.match(battle, /comboRef\.reset\(\);/);
    assert.equal((battle.match(/comboRef\.breakCombo\(\);/g) ?? []).length, 3, 'fim do round (2 caminhos) e jogador atingido');
    assert.match(battle, /stepCombo\(dt\);/);
    assert.ok(battle.indexOf('if (paused) return;') < battle.indexOf('stepCombo(dt);'));
    assert.match(battle, /<ComboCounter v=\{calmCombo\(comboRef\.visual\(\), reduceFx\)\}/);
  });
  it('o combo não altera dano, vida nem balanceamento (só conta e desenha)', () => {
    const src = read('src/game/juicy/comboManager.ts');
    assert.doesNotMatch(src, /health|damage|takeHit|addXp|addCoins/);
  });
  it('a opção salva, tem migração para saves antigos e aparece nas Opções', () => {
    const st = read('src/game/state/settingsState.ts');
    assert.match(st, /comboPreset: 12, reduceFx: false, fightTutorial: true \}/);
    assert.match(st, /d\.comboPreset >= 0 && d\.comboPreset <= 12/);
    assert.match(st, /export function setComboPreset/);
    const op = read('src/screens/OptionsScreen.tsx');
    assert.match(op, /setComboPreset\(nextComboPreset\(settings\.comboPreset\)\)/);
  });
  it('os 12 nomes de preset, o rótulo e a nota existem nos 5 idiomas, sem travessão', () => {
    for (const l of ['pt', 'en', 'es', 'fr', 'ja']) {
      const d = STRINGS_JUICY[l];
      for (let i = 1; i <= 12; i++) { assert.ok(d[`combo_preset_${i}`], `${l} preset ${i}`); assert.doesNotMatch(d[`combo_preset_${i}`], /[–—]/); }
      for (const k of ['opt_combo_fx', 'opt_combo_fx_note', 'combo_label']) { assert.ok(d[k], `${l} ${k}`); assert.doesNotMatch(d[k], /[–—]/); }
    }
  });
});

describe('ease', () => {
  it('curvas e cores', () => {
    near(E.easeOutQuint(0), 0); near(E.easeOutQuint(1), 1);
    assert.ok(E.easeOutQuint(0.2) > 0.6, 'começa rápido');
    assert.equal(E.mixColor('#000000', '#ffffff', 0.5), '#808080');
    const r = E.seededRng(7), r2 = E.seededRng(7);
    assert.equal(r(), r2());
  });
});
