/**
 * Bônus dos efeitos juicy: ultimate mais emocionante e com cara de golpe forte (só apresentação).
 *   node tests/unit/combate/ultimate-juicy.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const U = require('../../../src/game/juicy/ultimateJuice.ts');
const FX = require('../../../src/game/battle/combatFx.ts');
const { STRINGS_JUICY } = require('../../../src/game/i18n/stringsJuicy.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

describe('carga do ultimate', () => {
  it('a tela escurece e a energia converge durante o startup; sem ultimate nada é desenhado', () => {
    const u = new U.UltimateJuice(false);
    assert.equal(u.visual().active, false);
    u.beginCharge(600, 400);
    assert.deepEqual(u.drainEvents(), ['charge']);
    u.step(0);
    const v0 = u.visual();
    u.step(150);
    const v1 = u.visual();
    u.step(150);
    const v2 = u.visual();
    assert.ok(v0.dim < v1.dim && v1.dim < v2.dim + 1e-9);
    near(v2.dim, U.UJ.DIM_MAX, 1e-6);
    assert.equal(v1.charge.dots.length, 10);
    const r = (v) => Math.hypot(v.charge.dots[0].dx, v.charge.dots[0].dy);
    assert.ok(r(v0) > r(v1) && r(v1) > r(v2), 'a energia se fecha no personagem');
    assert.ok(v2.charge.glow > v0.charge.glow);
  });
  it('a carga acompanha o startup que já existe (300 ms), sem criar espera nova', () => {
    assert.equal(U.UJ.CHARGE_MS, 300);
    assert.match(read('src/game/battle/Fighter.ts'), /ultimate: \{ startup: 300, active: 180, recovery: 450/);
  });
  it('só um evento de carga por golpe; cancelar apaga a carga sem impacto', () => {
    const u = new U.UltimateJuice(false);
    u.beginCharge(1, 1);
    u.beginCharge(2, 2);
    assert.deepEqual(u.drainEvents(), ['charge']);
    u.cancelCharge();
    assert.equal(u.visual().active, false);
    assert.equal(u.impacts, 0);
  });
  it('modo leve: metade das partículas de energia', () => {
    const u = new U.UltimateJuice(true);
    u.beginCharge(0, 0);
    u.step(100);
    assert.equal(u.visual().charge.dots.length, 5);
  });
});

describe('impacto do ultimate', () => {
  const hit = (light = false) => {
    const u = new U.UltimateJuice(light);
    u.beginCharge(500, 400);
    u.drainEvents();
    u.step(300);
    u.impact(700, 380);
    return u;
  };
  it('flash branco forte que apaga em ~0,18 s', () => {
    const u = hit();
    assert.ok(u.visual().flash > 0.85);
    u.step(U.UJ.FLASH_MS + 5);
    assert.equal(u.visual().flash, 0);
  });
  it('tremor grande e que decai; zoom sobe e volta ao normal', () => {
    const u = hit();
    let maxShake = 0, maxZoom = 1;
    for (let i = 0; i < 80; i++) {
      u.step(5);
      const v = u.visual();
      maxShake = Math.max(maxShake, Math.abs(v.shakeX), Math.abs(v.shakeY));
      maxZoom = Math.max(maxZoom, v.zoom);
    }
    assert.ok(maxShake > 6 && maxShake <= U.UJ.SHAKE_PX, `${maxShake}`);
    assert.ok(maxZoom > 1.04 && maxZoom <= U.UJ.ZOOM_PEAK + 1e-9, `${maxZoom}`);
    u.step(600);
    const v = u.visual();
    assert.equal(v.zoom, 1);
    near(v.shakeX, 0);
  });
  it('ondas de choque saem do ponto do golpe e crescem (2 anéis; 1 no modo leve)', () => {
    const u = hit();
    u.step(150);
    const a = u.visual().rings;
    u.step(200);
    const b = u.visual().rings;
    assert.equal(a.length, 2);
    assert.ok(a[0].x === 700 && a[0].y === 380);
    assert.ok(b[0].radius > a[0].radius && b[0].alpha < a[0].alpha);
    const l = hit(true);
    l.step(150);
    assert.equal(l.visual().rings.length, 1);
  });
  it('ULTIMATE! entra a 220% e assenta em 100%, e some', () => {
    const u = hit();
    near(u.visual().text.scale, 2.2, 1e-6);
    u.step(U.UJ.TEXT_IN_MS + 10);
    near(u.visual().text.scale, 1, 0.02);
    u.step(U.UJ.TEXT_MS);
    assert.equal(u.visual().text, null);
  });
  it('dois baques: impacto e depois o segundo (som e vibração) 110 ms depois, uma vez só', () => {
    const u = hit();
    assert.deepEqual(u.drainEvents(), ['impact']);
    u.step(U.UJ.AFTERSHOCK_MS - 1);
    assert.deepEqual(u.drainEvents(), []);
    u.step(2);
    assert.deepEqual(u.drainEvents(), ['aftershock']);
    u.step(500);
    assert.deepEqual(u.drainEvents(), []);
  });
  it('depois de tudo, volta a desenhar nada (nem camadas montadas)', () => {
    const u = hit();
    u.step(2000);
    assert.equal(u.visual().active, false);
  });
  it('reset limpa tudo (novo round)', () => {
    const u = hit();
    u.reset();
    assert.equal(u.visual().active, false);
    assert.deepEqual(u.drainEvents(), []);
  });
});

describe('número e partículas do ultimate', () => {
  it('o ultimate tem mais faíscas, mais tremor e número maior que o golpe forte e o crítico', () => {
    const k = FX.KIND_STYLE;
    assert.ok(k.ult.sparks > k.crit.sparks && k.ult.shake > k.crit.shake && k.ult.numScale > k.crit.numScale);
    assert.ok(k.ult.numLife > k.strong.numLife);
    assert.ok(FX.damageNumberSize(30, 'ult') > FX.damageNumberSize(30, 'crit'));
    assert.equal(FX.displayDamage(60), 600);
  });
});

describe('integração', () => {
  const b = read('src/screens/BattleScreen.tsx');
  it('só um ultimate que acertou de verdade dispara o impacto (bloqueado não)', () => {
    assert.match(b, /att\.currentAttack\?\.type === 'ultimate' && !h\.blocked && h\.dealt > 0/);
    assert.match(b, /onConfirm: confirmHit/);
  });
  it('a carga vem do startup do ultimate de qualquer lutador e o passo roda em todas as fases', () => {
    assert.match(b, /currentAttack\?\.type === 'ultimate' && f\.currentAttack\.phase === 'startup'/);
    assert.match(b, /stepDrain\(realDt\);\s*stepUltimate\(realDt\);/);
  });
  it('zoom e tremor extra entram no transform da arena; camadas por trás e na frente dos lutadores', () => {
    assert.match(b, /\(shake\.x \+ uv\.shakeX(?: \+ cam\.tx)?\) \* scale/);
    assert.match(b, /scale: scale \* uv\.zoom/);
    assert.ok(b.indexOf('<UltimateBackLayer') < b.indexOf('<FighterSprite fighter={p1} withGear'));
    assert.ok(b.indexOf('<UltimateFrontLayer') > b.indexOf('<FighterSprite fighter={p2}'));
  });
  it('nada do efeito altera vida, dano ou tempos', () => {
    const src = read('src/game/juicy/ultimateJuice.ts') + read('src/game/juicy/UltimateFx.tsx');
    assert.doesNotMatch(src, /\.health|takeHit|damage|startup\s*=|setState/);
    const step = b.slice(b.indexOf('const stepUltimate'), b.indexOf('/** Avança o combo'));
    assert.doesNotMatch(step, /\.health\s*=|Damage\s*=|startAttack/);
  });
  it('camadas não bloqueiam toque e texto em 5 idiomas sem travessões', () => {
    const fx = read('src/game/juicy/UltimateFx.tsx');
    assert.equal((fx.match(/<View pointerEvents="none"/g) || []).length, 2);
    for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) {
      const v = STRINGS_JUICY[lang].ult_impact;
      assert.ok(v && v.length > 0, lang);
      assert.doesNotMatch(v, /[—–]/);
    }
  });
});
