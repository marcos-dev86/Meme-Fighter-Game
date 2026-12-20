/**
 * Dinâmica do combate: hit-stop proporcional ao dano, câmera de nocaute que acompanha o corpo e inclina, formas de partícula por
 * tipo de golpe, variação de som e música reativa. Tudo com MODO LEVE e "reduzir efeitos" respeitados.
 *   node tests/unit/combate/dinamica-do-combate.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const D = require('../../../src/game/juicy/combatDynamics.ts');
const J = require('../../../src/game/juicy/fightJuice.ts');
const FX = require('../../../src/game/battle/combatFx.ts');
const R = require('../../../src/game/juicy/reduceFx.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const ON = { light: false, reduce: false };
const LIGHT = { light: true, reduce: false };
const REDUCE = { light: false, reduce: true };

/** Gerador determinístico para os testes de sorteio. */
function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('hit-stop proporcional ao dano', () => {
  it('cresce com a fração de vida tirada e satura', () => {
    const a = D.hitStopForDamage('strong', 0.02, 1, ON);
    const b = D.hitStopForDamage('strong', 0.06, 1, ON);
    const c = D.hitStopForDamage('strong', 0.12, 1, ON);
    const d = D.hitStopForDamage('strong', 0.5, 1, ON);
    assert.ok(a < b && b < c, `${a} < ${b} < ${c}`);
    assert.equal(c, d);
  });
  it('mantém a ordem forte < crítico < ultimate para o mesmo dano', () => {
    const f = 0.08;
    const s = D.hitStopForDamage('strong', f, 1, ON);
    const c = D.hitStopForDamage('crit', f, 1, ON);
    const u = D.hitStopForDamage('ult', f, 1, ON);
    assert.ok(s < c && c < u);
  });
  it('nunca passa do teto do relógio da luta', () => {
    for (const k of ['strong', 'crit', 'ult']) for (const f of [0.01, 0.1, 0.4, 1]) assert.ok(D.hitStopForDamage(k, f, 1, ON) <= J.TS.STOP_CAP);
  });
  it('bloqueio e golpe sem dano não congelam', () => {
    assert.equal(D.hitStopForDamage('block', 0.3, 1, ON), 0);
    assert.equal(D.hitStopForDamage('ult', 0, 1, ON), 0);
    assert.equal(D.hitStopForDamage('crit', NaN, 1, ON), 0);
  });
  it('golpe comum só tem um micro-freio quando o dano é grande', () => {
    assert.equal(D.hitStopForDamage('normal', 0.02, 1, ON), 0);
    assert.equal(D.hitStopForDamage('normal', 0.049, 1, ON), 0);
    const big = D.hitStopForDamage('normal', 0.2, 1, ON);
    assert.ok(big > 0 && big <= D.NORMAL_STOP_MAX_MS);
  });
  it('combo longo encurta o freio', () => {
    const solo = D.hitStopForDamage('strong', 0.12, 1, ON);
    const c8 = D.hitStopForDamage('strong', 0.12, 8, ON);
    assert.ok(c8 < solo);
    assert.ok(c8 >= Math.round(solo * 0.5));
  });
  it('modo leve vale metade e reduzir efeitos zera', () => {
    const on = D.hitStopForDamage('crit', 0.1, 1, ON);
    assert.equal(D.hitStopForDamage('crit', 0.1, 1, LIGHT), Math.round(on / 2));
    assert.equal(D.hitStopForDamage('crit', 0.1, 1, REDUCE), 0);
  });
  it('koPower cresce com o último golpe e fica entre 0,7 e 1,5', () => {
    assert.ok(D.koPower(0.01, 'normal') < D.koPower(0.12, 'normal'));
    assert.ok(D.koPower(0.12, 'normal') < D.koPower(0.12, 'ult'));
    assert.ok(D.koPower(0, 'normal') >= 0.7 && D.koPower(5, 'ult') <= 1.5);
  });
});

describe('câmera do nocaute: acompanha, inclina e desliza ao vencedor', () => {
  const W = 1000;
  const H = 500;
  it('sem foco novo o resultado antigo continua igual (compatível)', () => {
    const c = new J.CameraKick();
    c.koZoom(300, 200, true, ON);
    c.step(200);
    const v = c.visual(W, H);
    assert.ok(v.zoom > 1);
    assert.equal(v.roll, undefined, 'sem direção não há inclinação');
  });
  it('a força do nocaute muda a aproximação', () => {
    const fraca = new J.CameraKick();
    const forte = new J.CameraKick();
    fraca.koZoom(300, 200, false, ON, { power: 0.7 });
    forte.koZoom(300, 200, false, ON, { power: 1.4 });
    fraca.step(200);
    forte.step(200);
    assert.ok(forte.visual(W, H).zoom > fraca.visual(W, H).zoom);
  });
  it('inclina para o lado em que o corpo cai e volta a zero no fim', () => {
    const c = new J.CameraKick();
    c.koZoom(300, 200, true, ON, { power: 1, dir: -1 });
    c.step(200);
    assert.ok(c.visual(W, H).roll < 0);
    const c2 = new J.CameraKick();
    c2.koZoom(300, 200, true, ON, { power: 1, dir: 1 });
    c2.step(200);
    assert.ok(c2.visual(W, H).roll > 0);
    c.step(J.CAM.KO_HOLD_MS + J.CAM.KO_OUT_MS + 400);
    assert.equal(c.visual(W, H).zoom, 1);
    assert.equal(c.visual(W, H).roll, undefined);
  });
  it('a inclinação é limitada e menor em modo leve', () => {
    const a = new J.CameraKick();
    const b = new J.CameraKick();
    a.koZoom(300, 200, true, ON, { power: 1.5, dir: 1 });
    b.koZoom(300, 200, true, LIGHT, { power: 1.5, dir: 1 });
    a.step(200);
    b.step(200);
    assert.ok(a.visual(W, H).roll <= J.KO_ROLL.FINAL * 1.5 + 1e-9);
    assert.ok(b.visual(W, H).roll < a.visual(W, H).roll);
  });
  it('com reduzir efeitos a câmera não faz nada e calmCamera zera a inclinação', () => {
    const c = new J.CameraKick();
    c.koZoom(300, 200, true, REDUCE, { power: 1, dir: 1 });
    c.step(200);
    assert.equal(c.visual(W, H).zoom, 1);
    const calm = R.calmCamera({ zoom: 1.2, tx: 5, ty: 5, roll: 2 }, true);
    assert.deepEqual(calm, { zoom: 1, tx: 0, ty: 0 });
    assert.equal(R.calmCamera({ zoom: 1.2, tx: 5, ty: 5, roll: 2 }, false).roll, 2);
  });
  it('o foco acompanha o corpo que cai (suavizado) e depois desliza para o vencedor', () => {
    const c = new J.CameraKick();
    c.koZoom(300, 200, true, ON, { power: 1, dir: 1 });
    c.step(100);
    const before = c.visual(W, H);
    for (let i = 0; i < 20; i++) c.koTrack(300, 420, { x: 700, y: 420 });
    const after = c.visual(W, H);
    assert.notEqual(after.ty, before.ty, 'o foco desceu com o corpo');
    // a câmera já desliza: o foco fica entre o caído e o vencedor, então tx muda de sinal em relação ao foco só no caído
    const c2 = new J.CameraKick();
    c2.koZoom(300, 200, true, ON, { power: 1, dir: 1 });
    c2.step(400);
    const solo = c2.visual(W, H).tx;
    const c3 = new J.CameraKick();
    c3.koZoom(300, 200, true, ON, { power: 1, dir: 1 });
    c3.koTrack(300, 200, { x: 700, y: 200 });
    c3.step(400);
    assert.ok(c3.visual(W, H).tx < solo, 'foco foi para a direita (vencedor), logo desloca menos para a direita');
  });
  it('koTrack fora do nocaute não faz nada', () => {
    const c = new J.CameraKick();
    c.koTrack(100, 100, { x: 5, y: 5 });
    assert.equal(c.isKoActive(), false);
    assert.equal(c.visual(W, H).zoom, 1);
  });
});

describe('partículas por tipo de golpe', () => {
  const run = (kind, light) => {
    const fx = FX.createFx();
    FX.spawnImpactShapes(fx, { x: 100, y: 100, dir: 1, kind, light, rng: seeded() });
    return fx.particles;
  };
  const count = (ps, shape) => ps.filter((p) => p.shape === shape).length;
  it('golpe comum e bloqueio não ganham formas extras', () => {
    assert.equal(run('normal', false).length, 0);
    assert.equal(run('block', false).length, 0);
  });
  it('FORTE tem um anel; crítico anel + riscos; SUPER anel duplo + riscos + brasas', () => {
    const s = run('strong', false);
    assert.equal(count(s, 'ring'), 1);
    assert.equal(count(s, 'streak'), 0);
    const c = run('crit', false);
    assert.equal(count(c, 'ring'), 1);
    assert.ok(count(c, 'streak') >= 4);
    const u = run('ult', false);
    assert.equal(count(u, 'ring'), 2);
    assert.ok(count(u, 'streak') >= count(c, 'streak'));
    assert.ok(count(u, 'ember') >= 4);
  });
  it('as brasas sobem e os riscos não têm gravidade', () => {
    const u = run('ult', false);
    assert.ok(u.filter((p) => p.shape === 'ember').every((p) => p.vy < 0 && p.gravity > 0));
    assert.ok(u.filter((p) => p.shape === 'streak').every((p) => p.gravity === 0));
  });
  it('em modo leve só sobra o anel', () => {
    for (const k of ['strong', 'crit', 'ult']) {
      const ps = run(k, true);
      assert.ok(ps.length >= 1 && ps.every((p) => p.shape === 'ring'), k);
    }
  });
  it('respeita o teto de partículas', () => {
    const fx = FX.createFx();
    for (let i = 0; i < 20; i++) {
      FX.spawnImpact(fx, { x: 0, y: 0, dir: 1, kind: 'ult' });
      FX.spawnImpactShapes(fx, { x: 0, y: 0, dir: 1, kind: 'ult' });
    }
    assert.ok(fx.particles.length <= FX.MAX_PARTICLES);
    const fl = FX.createFx();
    for (let i = 0; i < 20; i++) {
      FX.spawnImpact(fl, { x: 0, y: 0, dir: 1, kind: 'ult', light: true });
      FX.spawnImpactShapes(fl, { x: 0, y: 0, dir: 1, kind: 'ult', light: true });
    }
    assert.ok(fl.particles.length <= FX.MAX_PARTICLES_LIGHT);
  });
  it('as formas somem sozinhas e o risco aponta na direção do movimento', () => {
    const fx = FX.createFx();
    FX.spawnImpactShapes(fx, { x: 0, y: 0, dir: 1, kind: 'ult', rng: seeded(3) });
    const st = fx.particles.find((p) => p.shape === 'streak');
    const a = FX.streakAngle({ ...st, vx: 0, vy: 1 });
    assert.ok(Math.abs(a - 90) < 1e-6);
    for (let i = 0; i < 120; i++) FX.stepFx(fx, 16, 1);
    assert.equal(fx.particles.length, 0);
  });
  it('spawnImpact não mudou (as faíscas de antes continuam)', () => {
    const fx = FX.createFx();
    FX.spawnImpact(fx, { x: 0, y: 0, dir: 1, kind: 'strong' });
    assert.equal(fx.particles.length, 1 + FX.KIND_STYLE.strong.sparks);
    assert.ok(fx.particles.every((p) => p.shape === undefined));
  });
});

describe('variação de som', () => {
  it('fica dentro da faixa e o volume varia pouco', () => {
    const v = new D.SfxVariator(seeded(11));
    for (let i = 0; i < 200; i++) {
      const r = v.next('hit_flesh', 1, { light: false });
      assert.ok(r.rate >= 1 - D.SFX_VARY.RATE - 1e-9 && r.rate <= 1 + D.SFX_VARY.RATE + 1e-9);
      assert.ok(Math.abs(r.gain - 1) <= D.SFX_VARY.GAIN + 1e-9);
    }
  });
  it('nunca repete praticamente o mesmo tom em sequência', () => {
    const v = new D.SfxVariator(() => 0.5); // sorteio "travado": o pior caso
    let prev = v.next('k', 1, { light: false }).rate;
    for (let i = 0; i < 20; i++) {
      const r = v.next('k', 1, { light: false }).rate;
      assert.ok(Math.abs(r - prev) >= D.SFX_VARY.MIN_DELTA - 1e-9, `${r} vs ${prev}`);
      prev = r;
    }
  });
  it('o combo sobe o tom até o teto', () => {
    assert.equal(D.comboPitch(0), 0);
    assert.equal(D.comboPitch(1), 0);
    assert.ok(D.comboPitch(4) > D.comboPitch(2));
    assert.equal(D.comboPitch(99), D.SFX_VARY.COMBO_MAX);
    const lo = new D.SfxVariator(() => 0.5).next('a', 1, { light: false }).rate;
    const hi = new D.SfxVariator(() => 0.5).next('a', 9, { light: false }).rate;
    assert.ok(hi > lo);
  });
  it('modo leve varia e sobe o tom pela metade', () => {
    const a = new D.SfxVariator(() => 0.5).next('a', 9, { light: false }).rate;
    const b = new D.SfxVariator(() => 0.5).next('a', 9, { light: true }).rate;
    assert.ok(Math.abs(b - 1) < Math.abs(a - 1));
  });
  it('cada som lembra o próprio último tom', () => {
    const v = new D.SfxVariator(() => 0.5);
    const a1 = v.next('a', 1, { light: false }).rate;
    const b1 = v.next('b', 1, { light: false }).rate;
    assert.equal(a1, b1);
  });
});

describe('música reativa', () => {
  const calm = { p1Hp: 1, p2Hp: 1, finalRound: false, combo: 0, koSlow: false, ultimate: false, ended: false };
  it('luta calma = música normal', () => {
    assert.deepEqual(D.musicTarget(calm, false), D.MUSIC_NEUTRAL);
  });
  it('perto do nocaute, no round final e em combo longo acelera', () => {
    const near = D.musicTarget({ ...calm, p2Hp: 0.1 }, false);
    const fin = D.musicTarget({ ...calm, finalRound: true }, false);
    const combo = D.musicTarget({ ...calm, combo: 10 }, false);
    assert.ok(near.rate > 1 && near.gain > 1);
    assert.ok(fin.rate > 1);
    assert.ok(combo.rate > 1);
    assert.ok(D.musicTarget({ ...calm, p1Hp: 0.1, finalRound: true, combo: 10 }, false).rate <= D.MUSIC_DYN.RATE_MAX);
  });
  it('nocaute em câmera lenta desacelera e abaixa; ultimate abaixa', () => {
    const ko = D.musicTarget({ ...calm, p2Hp: 0, koSlow: true }, false);
    assert.ok(ko.rate < 1 && ko.gain < 1);
    const ult = D.musicTarget({ ...calm, ultimate: true }, false);
    assert.ok(ult.gain < 1 && ult.rate === 1);
    assert.ok(ko.rate >= D.MUSIC_DYN.RATE_MIN);
  });
  it('fim da luta volta ao normal', () => {
    assert.deepEqual(D.musicTarget({ ...calm, p2Hp: 0.1, ended: true }, false), D.MUSIC_NEUTRAL);
  });
  it('modo leve nunca muda a velocidade e muda o volume pela metade', () => {
    const full = D.musicTarget({ ...calm, ultimate: true }, false);
    const l = D.musicTarget({ ...calm, ultimate: true }, true);
    assert.equal(l.rate, 1);
    assert.ok(l.gain < 1 && l.gain > full.gain);
    assert.equal(D.musicTarget({ ...calm, p2Hp: 0.1, finalRound: true, combo: 10 }, true).rate, 1);
  });
  it('a suavização vai ao alvo sem saltar, abaixa mais rápido do que sobe e volta ao neutro', () => {
    const m = new D.MusicDynamics();
    const first = m.step(16, { ...calm, p2Hp: 0.1 }, false);
    assert.ok(first.rate < 1.01, 'não salta de uma vez');
    let last = first;
    for (let i = 0; i < 400; i++) last = m.step(16, { ...calm, p2Hp: 0.1 }, false);
    const target = D.musicTarget({ ...calm, p2Hp: 0.1 }, false);
    assert.ok(Math.abs(last.rate - target.rate) < 0.01);
    // descida (ultimate) é mais rápida do que a subida
    const down = new D.MusicDynamics();
    const dn = down.step(100, { ...calm, ultimate: true }, false);
    assert.ok(1 - dn.gain > 0.2, 'o volume já caiu bastante em 100 ms');
    for (let i = 0; i < 600; i++) last = m.step(16, { ...calm, ended: true }, false);
    assert.deepEqual(last, D.MUSIC_NEUTRAL);
    m.reset();
    assert.deepEqual(m.step(0, calm, false), D.MUSIC_NEUTRAL);
  });
});

describe('integração no combate e no áudio', () => {
  const battle = read('src/screens/BattleScreen.tsx');
  const audio = read('src/game/audio/audioManager.ts');
  it('o hit-stop do golpe confirmado usa o dano em relação à vida máxima e o combo', () => {
    assert.match(battle, /hitStopForDamage\(h\.kind, h\.dealt \/ Math\.max\(1, def\.maxHealth\), comboRef\.count, jo\)/);
  });
  it('o nocaute usa a força do último golpe e a câmera acompanha o corpo todo quadro', () => {
    assert.match(battle, /koPower\(lh\.fraction, lh\.kind\)/);
    assert.match(battle, /camRef\.koTrack\(/);
    assert.match(battle, /trackKoCamera\(\);/);
    assert.match(battle, /rotate: `\$\{cam\.roll\.toFixed\(2\)\}deg`/);
  });
  it('as formas de partícula são criadas no acerto e desenhadas na arena', () => {
    assert.match(battle, /spawnImpactShapes\(ctx\.fx/);
    assert.match(battle, /p\.shape === 'ring'/);
    assert.match(battle, /p\.shape === 'streak'/);
  });
  it('o som de golpe varia e a música reativa sai da luta no fim', () => {
    assert.match(battle, /playSfx\(hitSfx, \{ minGapMs: 50, gain: vr\?\.gain, rate: vr\?\.rate \}\)/);
    assert.match(battle, /sfxVarRef\.next\(key, comboRef\.count/);
    assert.match(battle, /stepMusicDynamics\(realDt\)/);
    assert.match(battle, /setMusicDynamics\(MUSIC_NEUTRAL\)/);
  });
  it('o áudio aplica velocidade e volume só na música e devolve o tom original aos efeitos', () => {
    assert.match(audio, /export function setMusicDynamics/);
    assert.match(audio, /duck \* dynGain/);
    assert.match(audio, /player\.playbackRate = opts\?\.rate \?\? 1/);
  });
  it('o jogo não depende de os efeitos existirem (reduzir efeitos zera freio e câmera)', () => {
    assert.match(battle, /if \(jo\.reduce\) return;/);
  });
});
