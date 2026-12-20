/**
 * Parte 6: juice da luta (hit-stop, câmera lenta, câmera dinâmica, letreiro, quase-KO, palavras de combo, ultimate pronto,
 * sombras, poeira, pose de carga e paleta do ultimate por personagem). Só apresentação.
 *   node tests/unit/combate/fight-juice.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const J = require('../../../src/game/juicy/fightJuice.ts');
const P = require('../../../src/game/juicy/ultPalettes.ts');
const FX = require('../../../src/game/battle/combatFx.ts');
const { STRINGS_JUICY } = require('../../../src/game/i18n/stringsJuicy.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const ON = { light: false, reduce: false };
const LIGHT = { light: true, reduce: false };
const REDUCE = { light: false, reduce: true };
const KEYS = ['dogge', 'gadigago', 'orc', 'soldier', 'dogking', 'tank', 'ninja', 'mystic', 'green_dragon', 'ice_dragon', 'shadow_dragon', 'troll_face', 'cara_tranquilo', 'sahur', 'sahur_god', 'sahur_evil', 'poseidon', 'sea_beast'];

describe('hit-stop e câmera lenta', () => {
  it('golpe comum e bloqueio não congelam; forte < crítico < ultimate', () => {
    assert.equal(J.hitStopMs('normal', ON), 0);
    assert.equal(J.hitStopMs('block', ON), 0);
    assert.ok(J.hitStopMs('strong', ON) > 0);
    assert.ok(J.hitStopMs('strong', ON) < J.hitStopMs('crit', ON));
    assert.ok(J.hitStopMs('crit', ON) < J.hitStopMs('ult', ON));
  });
  it('modo leve vale metade e a opção de acessibilidade zera', () => {
    assert.equal(J.hitStopMs('ult', LIGHT), Math.round(J.hitStopMs('ult', ON) / 2));
    for (const k of ['normal', 'strong', 'crit', 'ult', 'block']) assert.equal(J.hitStopMs(k, REDUCE), 0);
  });
  it('o relógio congela por ms REAIS e sempre termina', () => {
    const t = new J.TimeScaler();
    assert.equal(t.step(16), 1);
    t.hitStop(60);
    assert.equal(t.isStopped(), true);
    assert.equal(t.step(16), 0);
    assert.equal(t.step(16), 0);
    assert.equal(t.step(16), 0);
    assert.equal(t.step(16), 0);
    assert.equal(t.isStopped(), false);
    assert.equal(t.step(16), 1);
  });
  it('vários hit-stops seguidos não passam do teto', () => {
    const t = new J.TimeScaler();
    for (let i = 0; i < 20; i++) t.hitStop(110);
    let ms = 0;
    while (t.step(10) === 0) ms += 10;
    assert.ok(ms <= J.TS.STOP_CAP + 10, `parou ${ms} ms`);
  });
  it('câmera lenta: escala < 1 durante, volta a 1 e dura o combinado em tempo real', () => {
    const t = new J.TimeScaler();
    t.slowMo(J.TS.SLOW_FINAL.ms, J.TS.SLOW_FINAL.scale);
    const first = t.step(16);
    assert.ok(first < 1 && first >= J.TS.SLOW_FINAL.scale - 1e-9);
    let ms = 16;
    while (t.isSlow() && ms < 5000) {
      t.step(16);
      ms += 16;
    }
    assert.ok(ms >= J.TS.SLOW_FINAL.ms - 16 && ms <= J.TS.SLOW_FINAL.ms + 32, `durou ${ms} ms`);
    assert.equal(t.step(16), 1);
  });
  it('a câmera lenta mais forte não é trocada por uma mais fraca em andamento; reset limpa tudo', () => {
    const t = new J.TimeScaler();
    t.slowMo(900, 0.28);
    t.slowMo(400, 0.55);
    assert.ok(t.step(16) < 0.4);
    t.hitStop(100);
    t.reset();
    assert.equal(t.step(16), 1);
  });
});

describe('câmera dinâmica', () => {
  it('sem pancada fica em 1; a pancada aproxima e volta sozinha', () => {
    const c = new J.CameraKick();
    assert.deepEqual(c.visual(1280, 720), { zoom: 1, tx: 0, ty: 0 });
    c.kick(900, 400, J.CAM.CRIT, ON);
    c.step(J.CAM.KICK_UP_MS);
    const peak = c.visual(1280, 720);
    assert.ok(peak.zoom > 1.02);
    c.step(J.CAM.KICK_MS);
    assert.deepEqual(c.visual(1280, 720), { zoom: 1, tx: 0, ty: 0 });
  });
  it('o foco puxa a câmera para o lado do golpe (a arena desloca para o centro)', () => {
    const c = new J.CameraKick();
    c.kick(1000, 360, J.CAM.CRIT, ON);
    c.step(J.CAM.KICK_UP_MS);
    assert.ok(c.visual(1280, 720).tx < 0, 'golpe à direita desloca a arena para a esquerda');
    const d = new J.CameraKick();
    d.kick(200, 360, J.CAM.CRIT, ON);
    d.step(J.CAM.KICK_UP_MS);
    assert.ok(d.visual(1280, 720).tx > 0);
  });
  it('com acessibilidade ligada não mexe; modo leve é metade', () => {
    const r = new J.CameraKick();
    r.kick(900, 400, J.CAM.CRIT, REDUCE);
    r.koZoom(900, 400, true, REDUCE);
    r.step(J.CAM.KICK_UP_MS);
    assert.equal(r.visual(1280, 720).zoom, 1);
    const a = new J.CameraKick();
    const b = new J.CameraKick();
    a.kick(640, 360, J.CAM.CRIT, ON);
    b.kick(640, 360, J.CAM.CRIT, LIGHT);
    a.step(J.CAM.KICK_UP_MS);
    b.step(J.CAM.KICK_UP_MS);
    assert.ok(Math.abs((b.visual(1280, 720).zoom - 1) * 2 - (a.visual(1280, 720).zoom - 1)) < 1e-9);
  });
  it('nocaute final aproxima mais que o de round e tudo volta ao normal no fim', () => {
    const f = new J.CameraKick();
    const r = new J.CameraKick();
    f.koZoom(640, 360, true, ON);
    r.koZoom(640, 360, false, ON);
    f.step(300);
    r.step(300);
    assert.ok(f.visual(1280, 720).zoom > r.visual(1280, 720).zoom);
    f.step(2000);
    assert.equal(f.visual(1280, 720).zoom, 1);
  });
});

describe('letreiro de round', () => {
  it('round decisivo só quando os dois estão a um round de vencer', () => {
    assert.equal(J.isFinalRound(1, 1, 2), true);
    assert.equal(J.isFinalRound(0, 0, 2), false);
    assert.equal(J.isFinalRound(1, 0, 2), false);
    assert.equal(J.isFinalRound(2, 1, 3), false);
    assert.equal(J.isFinalRound(2, 2, 3), true);
    assert.equal(J.isFinalRound(0, 0, 1), false, 'luta de um round só não tem "final"');
  });
  it('ROUND e FINAL entram grandes e assentam em 1; o LUTE! estoura até ~1,5 e assenta', () => {
    for (const k of ['round', 'final']) {
      const a = J.announceFrame(k, 0, ON);
      const b = J.announceFrame(k, J.AN.ROUND_IN_MS * 3, ON);
      assert.ok(a.scale > 2 && b.scale === 1);
    }
    let peak = 0;
    for (let t = 0; t <= J.AN.FIGHT_IN_MS; t += 8) peak = Math.max(peak, J.announceFrame('fight', t, ON).scale);
    assert.ok(peak > 1.3 && peak <= 1.55);
    assert.ok(Math.abs(J.announceFrame('fight', 1000, ON).scale - 1) < 1e-9);
  });
  it('clarão só no LUTE!, some depressa; sem clarão com acessibilidade', () => {
    assert.ok(J.announceFrame('fight', 0, ON).flash > 0.2);
    assert.equal(J.announceFrame('fight', J.AN.FIGHT_FLASH_MS + 10, ON).flash, 0);
    assert.equal(J.announceFrame('round', 0, ON).flash, 0);
    assert.equal(J.announceFrame('fight', 0, REDUCE).flash, 0);
    assert.equal(J.announceFrame('final', 100, REDUCE).scale, 1);
    assert.equal(J.announceFrame('final', 100, REDUCE).rotate, 0);
  });
  it('a opacidade nunca sai de 0 a 1', () => {
    for (const k of ['round', 'final', 'fight']) for (let t = -50; t < 2000; t += 25) {
      const a = J.announceFrame(k, t, ON).alpha;
      assert.ok(a >= 0 && a <= 1);
    }
  });
});

describe('quase KO', () => {
  it('só liga com vida entre 0 (exclusive) e 20%; fora disso, nada', () => {
    assert.equal(J.nearKoFrame(0.5, 0, ON).active, false);
    assert.equal(J.nearKoFrame(0.21, 0, ON).active, false);
    assert.equal(J.nearKoFrame(0, 0, ON).active, false, 'nocauteado não pulsa');
    assert.equal(J.nearKoFrame(0.1, 0, ON).active, true);
  });
  it('quanto menos vida, mais forte e mais tremor; modo leve atenua; acessibilidade é fixa e sem tremor', () => {
    const peak = (hp, o) => {
      let v = 0;
      let s = 0;
      for (let t = 0; t < 2000; t += 5) {
        const f = J.nearKoFrame(hp, t, o);
        v = Math.max(v, f.vignette);
        s = Math.max(s, Math.abs(f.barShake));
      }
      return { v, s };
    };
    assert.ok(peak(0.03, ON).v > peak(0.18, ON).v);
    assert.ok(peak(0.03, ON).s > peak(0.18, ON).s);
    assert.ok(peak(0.1, LIGHT).v < peak(0.1, ON).v);
    const r = peak(0.05, REDUCE);
    assert.equal(r.s, 0);
    assert.ok(r.v > 0 && r.v < 0.25);
  });
  it('a vinheta pulsa (varia no tempo) e nunca passa de 0,5', () => {
    const vals = new Set();
    for (let t = 0; t < 1500; t += 30) {
      const v = J.nearKoFrame(0.02, t, ON).vignette;
      assert.ok(v >= 0 && v <= 0.5);
      vals.add(v.toFixed(3));
    }
    assert.ok(vals.size > 10);
  });
  it('batida do coração: acontece mais vezes perto do KO e nunca fora da faixa', () => {
    const beats = (hp) => {
      let n = 0;
      for (let t = 0; t < 6000; t += 16) if (J.nearKoBeat(t, t + 16, hp)) n++;
      return n;
    };
    assert.ok(beats(0.02) > beats(0.19));
    assert.equal(beats(0.5), 0);
    assert.equal(beats(0), 0);
  });
});

describe('palavras de combo', () => {
  it('uma palavra por marco atravessado, na ordem, e nenhuma repetida no mesmo combo', () => {
    const w = new J.ComboWords();
    const seen = [];
    for (let c = 1; c <= 55; c++) {
      w.update(c);
      const v = w.visual(ON);
      if (v && (seen.length === 0 || seen[seen.length - 1] !== v.index)) seen.push(v.index);
      w.step(16);
    }
    assert.deepEqual(seen, [0, 1, 2, 3, 4]);
    assert.equal(w.shown, 5);
  });
  it('pular vários marcos de uma vez mostra só a maior; combo quebrado e retomado repete', () => {
    const w = new J.ComboWords();
    w.update(12);
    assert.equal(w.visual(ON).index, 1);
    assert.equal(w.shown, 1);
    w.update(0);
    w.update(5);
    assert.equal(w.shown, 2);
  });
  it('a palavra sai sozinha, aparece e some suavemente, e sobe', () => {
    const w = new J.ComboWords();
    w.update(5);
    w.step(1);
    assert.ok(w.visual(ON).alpha < 1);
    w.step(100);
    const mid = w.visual(ON);
    assert.equal(mid.alpha, 1);
    w.step(J.COMBO_WORD_MS);
    assert.equal(w.visual(ON), null);
    assert.ok(mid.dy <= 0);
  });
  it('cada marco tem cor e palavra nas 5 línguas, sem travessão', () => {
    assert.equal(J.COMBO_MILESTONES.length, J.COMBO_WORD_COLORS.length);
    for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) {
      for (let i = 1; i <= J.COMBO_MILESTONES.length; i++) {
        const s = STRINGS_JUICY[lang][`combo_word_${i}`];
        assert.ok(s && s.length > 1, `${lang} combo_word_${i}`);
        assert.ok(!/[–—]/.test(s), `${lang} travessão`);
      }
      assert.ok(STRINGS_JUICY[lang].battle_final_round);
      assert.ok(!/[–—]/.test(STRINGS_JUICY[lang].battle_final_round));
    }
  });
});

describe('ultimate pronto', () => {
  it('a borda dispara uma vez, só quando a energia ACABA de encher', () => {
    assert.equal(J.ultReadyEdge(false, true), true);
    assert.equal(J.ultReadyEdge(true, true), false);
    assert.equal(J.ultReadyEdge(true, false), false);
    assert.equal(J.ultReadyEdge(false, false), false);
  });
  it('o brilho pulsa entre 0,35 e 1; modo leve cresce menos; acessibilidade não pulsa', () => {
    let lo = 9;
    let hi = 0;
    let sMax = 0;
    for (let t = 0; t < 2000; t += 10) {
      const f = J.ultReadyFrame(t, ON);
      lo = Math.min(lo, f.glow);
      hi = Math.max(hi, f.glow);
      sMax = Math.max(sMax, f.scale);
    }
    assert.ok(lo >= 0.35 - 1e-9 && hi <= 1 + 1e-9 && hi - lo > 0.5);
    assert.ok(sMax > 1.05 && sMax <= 1.11);
    let lMax = 0;
    for (let t = 0; t < 2000; t += 10) lMax = Math.max(lMax, J.ultReadyFrame(t, LIGHT).scale);
    assert.ok(lMax < sMax);
    assert.deepEqual(J.ultReadyFrame(123, REDUCE), J.ultReadyFrame(999, REDUCE));
    assert.equal(J.ultReadyFrame(123, REDUCE).scale, 1);
  });
});

describe('sombra', () => {
  it('no chão é cheia; no alto encolhe e esmaece; nunca some nem passa do corpo', () => {
    const ground = J.shadowFrame(600, 600, 160);
    const air = J.shadowFrame(300, 600, 160);
    assert.ok(air.width < ground.width && air.alpha < ground.alpha);
    assert.ok(ground.width <= 160 && ground.height >= 8 && air.alpha > 0.05);
    const huge = J.shadowFrame(-500, 600, 160);
    assert.ok(huge.width > 0 && huge.alpha > 0);
  });
});

describe('poeira de pouso e arrancada', () => {
  const st = (o) => ({ grounded: true, vy: 0, dashing: false, x: 300, dir: 1, ...o });
  it('pulo e pouso gera UM evento de pouso, com força pela velocidade da queda', () => {
    const m = new J.MotionWatcher();
    assert.equal(m.observe(st()), null);
    assert.equal(m.observe(st({ grounded: false, vy: -12 })), null);
    assert.equal(m.observe(st({ grounded: false, vy: 14 })), null);
    const ev = m.observe(st());
    assert.equal(ev.kind, 'land');
    assert.ok(ev.strength > 0.5 && ev.strength <= 1);
    assert.equal(m.observe(st()), null);
  });
  it('queda minúscula não levanta poeira; arrancada avisa uma vez e com a direção', () => {
    const m = new J.MotionWatcher();
    m.observe(st({ grounded: false, vy: 1 }));
    assert.equal(m.observe(st()), null);
    assert.equal(m.observe(st({ dashing: true, dir: -1 })).dir, -1);
    assert.equal(m.observe(st({ dashing: true, dir: -1 })), null);
    assert.equal(m.observe(st()), null);
  });
  it('spawnDust e spawnBlockSparks criam partículas e respeitam o modo leve', () => {
    const count = (fn, light) => {
      const fx = FX.createFx();
      fn(fx, light);
      return fx.particles.length;
    };
    const dust = (fx, light) => FX.spawnDust(fx, { x: 100, y: 500, strength: 1, dir: 0, light });
    const sp = (fx, light) => FX.spawnBlockSparks(fx, { x: 100, y: 500, dir: 1, light });
    assert.ok(count(dust, false) > count(dust, true) && count(dust, true) >= 3);
    assert.ok(count(sp, false) > count(sp, true) && count(sp, true) > 0);
    const fx = FX.createFx();
    for (let i = 0; i < 200; i++) dust(fx, false);
    assert.ok(fx.particles.length <= 56, 'respeita o teto de partículas');
  });
});

describe('pose de carga por personagem', () => {
  it('os 18 personagens têm pose; sem carga é neutra; acessibilidade é neutra', () => {
    for (const k of KEYS) {
      assert.ok(J.CHARGE_POSE[k], `pose de ${k}`);
      assert.deepEqual(J.chargePoseFrame(k, 0, 100, ON), J.POSE_IDLE);
      assert.deepEqual(J.chargePoseFrame(k, 1, 100, REDUCE), J.POSE_IDLE);
    }
  });
  it('cada tipo tem a sua forma e a pose cresce com o progresso', () => {
    const f = (k, p) => J.chargePoseFrame(k, p, 40, ON);
    assert.ok(f('dogge', 1).scaleY < 1 && f('dogge', 1).scaleX > 1, 'agacha');
    assert.ok(f('gadigago', 1).lift < 0, 'sobe');
    assert.ok(f('orc', 1).scaleX > 1 && f('orc', 1).scaleY > 1, 'expande');
    let shift = 0;
    for (let t = 0; t < 300; t += 7) shift = Math.max(shift, Math.abs(J.chargePoseFrame('tank', 1, t, ON).shiftX));
    assert.ok(shift > 1, 'treme');
    assert.ok(Math.abs(f('dogge', 0.2).scaleY - 1) < Math.abs(f('dogge', 1).scaleY - 1));
  });
  it('a pose nunca deforma além de ~12% nem some com o lutador', () => {
    for (const k of KEYS) for (let p = 0; p <= 1; p += 0.1) {
      const f = J.chargePoseFrame(k, p, 77, ON);
      assert.ok(f.scaleX >= 0.88 && f.scaleX <= 1.12 && f.scaleY >= 0.88 && f.scaleY <= 1.12, `${k} ${p}`);
    }
  });
});

describe('paleta do ultimate por personagem', () => {
  it('todos os 18 têm paleta completa com cores válidas; chave desconhecida cai no padrão', () => {
    const hex = /^#[0-9a-f]{6}$/i;
    for (const k of KEYS) {
      const p = P.ultPaletteFor(k);
      for (const f of ['glow', 'core', 'dotA', 'dotB', 'ring1', 'ring2', 'text', 'textShadow']) assert.match(p[f], hex, `${k}.${f}`);
      assert.match(p.burst, /^\d{1,3},\d{1,3},\d{1,3}$/, `${k}.burst`);
    }
    assert.equal(P.ultPaletteFor('nao_existe'), P.ULT_DEFAULT);
  });
  it('personagens de elementos diferentes não compartilham o brilho principal', () => {
    const glow = (k) => P.ultPaletteFor(k).glow;
    assert.notEqual(glow('ice_dragon'), glow('green_dragon'));
    assert.notEqual(glow('ice_dragon'), glow('tank'));
    assert.notEqual(glow('gadigago'), glow('mystic'));
  });
});

describe('ligação na tela de batalha', () => {
  const src = read('src/screens/BattleScreen.tsx');
  it('o relógio do juice escala só o tempo do quadro e o hit-stop usa tempo real', () => {
    assert.match(src, /useGameLoop\(\(realDt\)/);
    assert.match(src, /timeRef\.step\(realDt\)/);
    assert.match(src, /const dt = realDt \* timeScale/);
    assert.match(src, /if \(dt <= 0\)/);
  });
  it('golpe confirmado dispara hit-stop, câmera e faíscas de bloqueio; nocaute dispara câmera lenta', () => {
    assert.match(src, /timeRef\.hitStop\(hitStopForDamage\(h\.kind, /);
    assert.match(src, /camRef\.kick\(/);
    assert.match(src, /spawnBlockSparks\(/);
    assert.match(src, /timeRef\.slowMo\(sl\.ms, sl\.scale\)/);
    assert.match(src, /camRef\.koZoom\(/);
    assert.match(src, /TS\.SLOW_FINAL/);
  });
  it('desenha sombras, quase KO, palavra de combo, letreiro e usa a paleta por personagem', () => {
    for (const re of [/<FighterShadow/, /<NearKoVignette/, /<ComboWordPop/, /<RoundAnnounce/, /<AnnounceFlash/, /ultPaletteFor\(/, /chargePoseOf\(/, /isFinalRound\(/, /battle_final_round/]) assert.match(src, re);
    assert.match(src, /testID="battle-intro-label"/, 'o rótulo da abertura continua testável');
  });
  it('a pausa congela tudo: o loop sai antes de mexer em qualquer relógio', () => {
    const i = src.indexOf('useGameLoop((realDt)');
    assert.ok(src.slice(i, i + 80).includes('if (paused) return;'));
  });
  it('o transform dos blocos que o juice mexe é sempre um array (nunca some, por causa do Fabric)', () => {
    assert.match(src, /transform: \[\{ translateX: barShake \}\]/);
    assert.match(src, /\{ transform: \[\{ scaleY: glowing/);
    assert.match(src, /charge\.lift/);
  });
  it('não toca em dano, vida nem fórmula: o juice não escreve em health, energy, damage nem roundsWon', () => {
    const fj = read('src/game/juicy/fightJuice.ts') + read('src/game/juicy/FightJuiceFx.tsx') + read('src/game/juicy/ultPalettes.ts');
    assert.doesNotMatch(fj, /\.(health|energy|roundsWon|strongDamage|flashDamage|ultimateDamage)\s*(=|\+=|-=)/);
    assert.doesNotMatch(fj, /Math\.random/);
  });
});
