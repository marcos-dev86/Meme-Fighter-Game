/**
 * Parte 2 dos efeitos juicy: Smooth Drain da vida, sequência de Level Up, números de dano maiores e pause fora do cronômetro.
 *   node tests/unit/combate/vida-suave-e-levelup.test.mjs
 */
import { createRequire } from 'node:module';
import Module from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
// módulos nativos em stub e AsyncStorage em memória: o playerState roda de verdade no Node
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
const B = require('../../../src/game/juicy/smoothBar.ts');
const L = require('../../../src/game/juicy/levelUpSequence.ts');
const FX = require('../../../src/game/battle/combatFx.ts');
const PS = require('../../../src/game/state/playerState.ts');
const { STRINGS_JUICY } = require('../../../src/game/i18n/stringsJuicy.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

describe('Smooth Drain: barra visual independente da vida real', () => {
  it('dura 0,75 s e chega exatamente ao alvo', () => {
    assert.equal(B.DRAIN_MS, 750);
    const b = new B.SmoothBar(1);
    b.setTarget(0.4);
    b.step(750);
    near(b.shown, 0.4);
    assert.equal(b.animating(), false);
  });
  it('ease out: anda rápido no começo e desacelera', () => {
    const b = new B.SmoothBar(1);
    b.setTarget(0);
    b.step(100);
    const first = 1 - b.shown;
    b.step(100);
    const second = (1 - first) - b.shown;
    assert.ok(first > second && first > 0.2, `${first} ${second}`);
    b.step(1000);
    assert.equal(b.shown, 0);
  });
  it('interrompível: novo alvo no meio parte da posição visual, sem salto', () => {
    const b = new B.SmoothBar(1);
    b.setTarget(0.2);
    b.step(200);
    const mid = b.shown;
    b.setTarget(0.5);
    near(b.shown, mid);
    b.step(0);
    near(b.shown, mid);
    b.step(750);
    near(b.shown, 0.5);
  });
  it('mesmo alvo não reinicia a animação; snap vai direto; valores fora de 0..1 são limitados', () => {
    const b = new B.SmoothBar(1);
    b.setTarget(0.3);
    b.step(100);
    const s = b.shown;
    b.setTarget(0.3);
    b.step(0);
    near(b.shown, s);
    b.snap(0.9);
    assert.equal(b.shown, 0.9);
    b.setTarget(5);
    assert.equal(b.getTarget(), 1);
    b.setTarget(-2);
    assert.equal(b.getTarget(), 0);
  });
  it('a vida também sobe de forma suave (cura/revive)', () => {
    const b = new B.SmoothBar(0.1);
    b.setTarget(0.8);
    b.step(50);
    assert.ok(b.shown > 0.1 && b.shown < 0.8);
    b.step(800);
    near(b.shown, 0.8);
  });
});

describe('sequência de Level Up (função do tempo)', () => {
  const info = { fromLevel: 4, toLevel: 5, pointsBefore: 2, pointsAfter: 3, needFrom: 120, needTo: 150, xpBefore: 0.7, xpAfter: 0.25 };
  it('a ordem obrigatória: barra, build up, pausa, explosão, texto, recompensa, números, fim', () => {
    assert.ok(L.LU.FILL_MS < L.LU.BUILD_END && L.LU.BUILD_END < L.LU.BURST_AT);
    assert.ok(L.LU.BURST_AT < L.LU.TEXT_AT && L.LU.TEXT_AT < L.LU.REWARD_AT && L.LU.REWARD_AT < L.LU.NUMBERS_AT);
    assert.ok(L.LU.NUMBERS_AT + L.LU.NUMBERS_MS < L.LU.FADE_AT && L.LU.FADE_AT < L.LU.TOTAL);
    const ph = [0, 1000, 1600, 1800, 3000, 4200, 7000].map((t) => L.levelUpFrame(t, info).phase);
    assert.deepEqual(ph, ['fill', 'build', 'pause', 'text', 'reward', 'numbers', 'end']);
  });
  it('a barra enche de xpBefore até 100% e fica cheia até a explosão', () => {
    near(L.levelUpFrame(0, info).barPct, 0.7);
    near(L.levelUpFrame(L.LU.FILL_MS, info).barPct, 1);
    near(L.levelUpFrame(L.LU.BURST_AT - 1, info).barPct, 1);
    near(L.levelUpFrame(L.LU.BURST_AT + 2000, info).barPct, 0.25);
  });
  it('Build Up pulsa; a pausa deixa o brilho recuar antes da explosão', () => {
    const peak = Math.max(...Array.from({ length: 60 }, (_, i) => L.levelUpFrame(L.LU.FILL_MS + i * 10, info).barScale));
    assert.ok(peak > 1.02);
    assert.ok(L.levelUpFrame(L.LU.BURST_AT - 1, info).glow < L.levelUpFrame(L.LU.BUILD_END - 1, info).glow);
    assert.equal(L.levelUpFrame(L.LU.BURST_AT - 1, info).burstAge, -1);
    assert.equal(L.levelUpFrame(L.LU.BURST_AT, info).burstAge, 0);
  });
  it('onda de choque e flash existem só depois da explosão (modo leve: 1 anel em vez de 2)', () => {
    assert.equal(L.levelUpFrame(L.LU.BURST_AT - 5, info).rings.length, 0);
    assert.equal(L.levelUpFrame(L.LU.BURST_AT + 300, info, false).rings.length, 2);
    assert.equal(L.levelUpFrame(L.LU.BURST_AT + 300, info, true).rings.length, 1);
    assert.ok(L.levelUpFrame(L.LU.BURST_AT + 10, info).charFlash > 0.5);
    assert.equal(L.levelUpFrame(L.LU.BURST_AT + 400, info).charFlash, 0);
  });
  it('LEVEL UP! entra a 180% e assenta em 100%', () => {
    assert.equal(L.LEVEL_UP_TEXT_START_SCALE, 1.8);
    const a = L.levelUpFrame(L.LU.TEXT_AT, info).text;
    near(a.scale, 1.8, 1e-9);
    near(L.levelUpFrame(L.LU.TEXT_AT + L.LU.TEXT_IN_MS + 50, info).text.scale, 1, 0.02);
    assert.equal(L.levelUpFrame(L.LU.TEXT_AT - 10, info).text.alpha, 0);
  });
  it('as 3 recompensas entram uma de cada vez, em ordem', () => {
    const at = (i) => L.LU.REWARD_AT + i * L.LU.ROW_GAP_MS;
    const f = L.levelUpFrame(at(1) - 1, info);
    assert.ok(f.rows[0].alpha > 0.5 && f.rows[1].alpha === 0 && f.rows[2].alpha === 0);
    const g = L.levelUpFrame(at(2) + L.LU.ROW_IN_MS + 10, info);
    assert.ok(g.rows.every((r) => r.alpha > 0.99));
  });
  it('os números sobem do valor antigo ao novo (dados reais), com destaque e pulo', () => {
    const v0 = L.levelUpFrame(L.LU.NUMBERS_AT, info).values;
    assert.deepEqual([v0.level, v0.points, v0.need], [4, 2, 120]);
    const end = L.LU.NUMBERS_AT + L.LU.NUMBERS_MS;
    const v1 = L.levelUpFrame(end, info).values;
    assert.deepEqual([v1.level, v1.points, v1.need], [5, 3, 150]);
    assert.equal(L.levelUpFrame(L.LU.NUMBERS_AT + 100, info).values.hi, 1);
    assert.ok(L.levelUpFrame(end + L.LU.POP_MS / 2, info).values.pop > 1.1);
    assert.equal(L.levelUpFrame(end + 1500, info).values.pop, 1);
    let prev = -1;
    for (let t = L.LU.NUMBERS_AT; t <= end; t += 20) {
      const n = L.levelUpFrame(t, info).values.need;
      assert.ok(n >= prev, 'só sobe');
      prev = n;
    }
  });
  it('encerramento: some com fade e termina em transparência 0', () => {
    assert.equal(L.levelUpFrame(L.LU.FADE_AT - 1, info).alpha, 1);
    assert.equal(L.levelUpFrame(L.LU.TOTAL, info).alpha, 0);
  });
  it('partículas: 30 normal, 14 no modo leve; nascem no centro e se afastam', () => {
    assert.equal(L.burstParticles(false).length, 30);
    assert.equal(L.burstParticles(true).length, 14);
    const p = L.burstParticles(false)[0];
    assert.equal(L.burstParticleAt(p, 0).dx, 0);
    const far = L.burstParticleAt(p, p.life);
    assert.ok(Math.hypot(far.dx, far.dy) > 100 && far.alpha === 0);
    assert.equal(L.textSparkles(true).length < L.textSparkles(false).length, true);
  });
});

describe('dados reais: o addXp grava o que o Level Up mostra', () => {
  it('registra nível, pontos e XP antes e depois, e entrega uma vez só', () => {
    PS.resetPlayerState();
    PS.takeLevelUpInfo();
    assert.equal(PS.takeLevelUpInfo(), null);
    const before = PS.getXpInfo();
    PS.addXp(before.need);
    const info = PS.takeLevelUpInfo();
    assert.ok(info);
    assert.equal(info.fromLevel, before.level);
    assert.equal(info.toLevel, PS.getLevel());
    assert.equal(info.pointsBefore, before.points);
    assert.equal(info.pointsAfter, PS.getStatPoints());
    assert.ok(info.pointsAfter > info.pointsBefore);
    assert.equal(info.needFrom, before.need);
    assert.equal(info.needTo, PS.getXpInfo().need);
    assert.equal(PS.takeLevelUpInfo(), null);
  });
  it('duas subidas antes do aviso partem do primeiro nível (nada se perde)', () => {
    PS.resetPlayerState();
    PS.addXp(PS.getXpInfo().need);
    const lvl = PS.getLevel();
    PS.addXp(PS.getXpInfo().need);
    const info = PS.takeLevelUpInfo();
    assert.equal(info.fromLevel, 1);
    assert.equal(info.toLevel, PS.getLevel());
    assert.ok(PS.getLevel() > lvl);
  });
  it('ganhar XP sem subir não cria dados de Level Up', () => {
    PS.resetPlayerState();
    PS.addXp(1);
    assert.equal(PS.takeLevelUpInfo(), null);
  });
});

describe('integração na luta e nas cutscenes', () => {
  const b = read('src/screens/BattleScreen.tsx');
  const cp = read('src/game/story/CodeCutscenePlayer.tsx');
  it('a barra de vida desenha a posição suave, a cor vem da vida real, e o passo vem logo após a pausa', () => {
    assert.match(b, /import \{ SmoothBar \}/);
    assert.match(b, /width: `\$\{shown \* 100\}%`, backgroundColor: healthColor/);
    assert.match(b, /useGameLoop\(\(realDt\) => \{\s*if \(paused\) return;[\s\S]*?const frameScale = dt \/ \(1000 \/ 60\);[\s\S]*?stepDrain\(realDt\);/);
    assert.match(b, /snapDrain\(\);\s*setPhase\('intro'\)/);
    const smooth = read('src/game/juicy/smoothBar.ts');
    assert.doesNotMatch(smooth, /\.health\b|takeHit|addXp/);
  });
  it('a vida real nunca é alterada pela barra', () => {
    const fn = b.slice(b.indexOf('const stepDrain'), b.indexOf('const startRoundIntro'));
    assert.doesNotMatch(fn, /\.health\s*=|\.health\s*[-+]=/);
  });
  it('o Level Up desenha por cima da cena existente e esconde o título simples', () => {
    assert.match(cp, /<LevelUpBackdrop/);
    assert.match(cp, /<LevelUpJuice info=\{luInfo\}/);
    assert.match(cp, /title && !beat\.levelUp/);
    assert.match(cp, /setTimeout\([\s\S]*LU\.BURST_AT\)/);
    assert.match(cp, /burstIds\.forEach\(clearTimeout\)/);
    const dogge = read('src/game/story/campaigns/doggeExtraCutscenes.ts');
    assert.match(dogge, /'subiu_de_nivel', 'black', 'SUBIU DE NÍVEL!', LU\.TOTAL/);
    assert.match(read('src/screens/WorldScreen.tsx'), /setLevelUpInfo\(takeLevelUpInfo\(\)\)/);
  });
  it('o componente cancela o próprio relógio e não bloqueia toques', () => {
    const j = read('src/game/juicy/LevelUpJuice.tsx');
    assert.match(j, /cancelAnimationFrame/);
    assert.match(j, /pointerEvents="none"/);
    assert.doesNotMatch(j, /addXp|health|takeLevelUpInfo/);
  });
  it('textos do Level Up em 5 idiomas, sem travessões', () => {
    for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) {
      for (const k of ['levelup_text', 'levelup_level', 'levelup_points', 'levelup_need', 'levelup_xp']) {
        const v = STRINGS_JUICY[lang][k];
        assert.ok(v && v.length > 0, `${lang}.${k}`);
        assert.doesNotMatch(v, /[—–]/);
      }
    }
  });
});

describe('número de dano maior e pause fora do cronômetro', () => {
  it('os números de dano ficaram cerca de 60% maiores e continuam crescendo com o golpe', () => {
    const old = (d, s) => Math.min(60, Math.max(18, (20 + Math.min(d, 40) * 0.7) * s));
    for (const [d, k, s] of [[10, 'normal', 1], [20, 'normal', 1], [20, 'crit', 1.45]]) {
      const now = FX.damageNumberSize(d, k);
      assert.ok(now > old(d, s) * 1.4, `${k}/${d}: ${now} vs ${old(d, s)}`);
      assert.ok(now >= FX.DAMAGE_NUMBER_MIN && now <= FX.DAMAGE_NUMBER_MAX);
    }
    assert.ok(FX.damageNumberSize(30, 'crit') > FX.damageNumberSize(30, 'normal'));
    assert.ok(FX.damageNumberSize(30, 'normal') > FX.damageNumberSize(5, 'normal'));
  });
  it('o número mostra o dano real em escala de RPG (x10) e nunca passa de 999', () => {
    assert.equal(FX.displayDamage(13), 130);
    assert.equal(FX.displayDamage(0.2), 10);
    assert.equal(FX.displayDamage(99.4), 990);
    assert.equal(FX.displayDamage(100), 999);
    assert.equal(FX.displayDamage(50000), 999);
    assert.ok(FX.displayDamage(30) > FX.displayDamage(12), 'mais força, mais dano mostrado');
    const fx = FX.createFx();
    FX.spawnDamageNumber(fx, { x: 0, y: 0, damage: 24, kind: 'crit', targetKey: 'p2' });
    assert.equal(fx.numbers[0].text, '240');
  });
  it('a caixa do número foi alargada para caber o tamanho novo', () => {
    const b = read('src/screens/BattleScreen.tsx');
    assert.match(b, /dmgWrap: \{ position: 'absolute', width: 260/);
    assert.match(b, /left: n\.x - 130/);
  });
  it('o pause da luta sai do centro (cronômetro) para a direita; o mundo continua no centro', () => {
    const c = read('src/game/input/controlsLayout.ts');
    assert.match(c, /pause: \{ cx: W \/ 2, cy: insets\.top \+ 58 \}/);
    const m = c.match(/BATTLE_PAUSE_OFFSET = \{ dx: (\d+), dy: (-?\d+) \}/);
    assert.ok(m && +m[1] >= 70, 'desloca para fora da largura do cronômetro');
    assert.match(read('src/screens/BattleScreen.tsx'), /<PauseButton onPress=\{\(\) => setPaused\(true\)\} offset=\{BATTLE_PAUSE_OFFSET\} \/>/);
    assert.doesNotMatch(read('src/screens/WorldScreen.tsx'), /BATTLE_PAUSE_OFFSET/);
    assert.match(read('src/game/menu/PauseMenu.tsx'), /offset\?: \{ dx: number; dy: number \}/);
  });
});
