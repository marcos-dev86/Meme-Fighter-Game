/**
 * Parte 3 dos efeitos juicy: sequência de vitória (flip, banner, confete, fogos, estrelas reais, raios) na tela de fim de partida.
 *   node tests/unit/combate/vitoria-juicy.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const V = require('../../../src/game/juicy/victorySequence.ts');
const { STRINGS_JUICY } = require('../../../src/game/i18n/stringsJuicy.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

describe('ordem obrigatória da sequência', () => {
  it('confirmar, flip, banner, confete e fogos, estrelas, raios, tela final', () => {
    const S = V.VS;
    assert.ok(S.CONFIRM_MS > 0 && S.FLIP_AT >= S.CONFIRM_MS);
    assert.ok(S.FLIP_AT + S.FLIP_MS <= S.BANNER_AT, 'o banner entra quando o flip pousa (o assentar termina por baixo dele)');
    assert.ok(S.BANNER_AT < S.CONFETTI_AT && S.CONFETTI_AT === S.FIREWORKS_AT);
    assert.ok(S.CONFETTI_AT < S.STARS_AT && S.STARS_AT < S.RAYS_AT);
    assert.ok(S.INFO_AT >= S.STARS_AT, 'a tela final só aparece junto das estrelas, nunca antes do banner');
  });
  it('os sons de cada marco tocam uma vez só ao atravessar o tempo', () => {
    const all = V.victoryCues(-1, 10000, 3);
    assert.deepEqual(all, ['flip', 'banner', 'confetti', 'star0', 'star1', 'star2', 'rays']);
    assert.deepEqual(V.victoryCues(10000, 20000, 3), []);
    assert.deepEqual(V.victoryCues(V.VS.FLIP_AT, V.VS.FLIP_AT + 1, 3), []);
    assert.deepEqual(V.victoryCues(V.VS.FLIP_AT - 1, V.VS.FLIP_AT, 3), ['flip']);
    assert.deepEqual(V.victoryCues(-1, 10000, 1).filter((c) => c.startsWith('star')), ['star0'], 'só toca estrela conquistada');
  });
});

describe('Victory Flip', () => {
  it('gira 360 graus com squash e stretch e volta ao normal', () => {
    assert.deepEqual(V.flipFrame(0), { rotate: 0, lift: 0, scaleX: 1, scaleY: 1 });
    const crouch = V.flipFrame(V.VS.FLIP_AT + 110);
    assert.ok(crouch.scaleY < 0.85 && crouch.scaleX > 1.1, 'agacha (squash)');
    const rise = V.flipFrame(V.VS.FLIP_AT + 160);
    assert.ok(rise.scaleY > 1 && rise.scaleX < 1, 'estica na subida (stretch)');
    let maxLift = 0, maxRot = 0;
    for (let t = 0; t <= V.VS.FLIP_MS + V.VS.SETTLE_MS; t += 5) {
      const f = V.flipFrame(V.VS.FLIP_AT + t);
      maxLift = Math.max(maxLift, -f.lift);
      maxRot = Math.max(maxRot, Math.abs(f.rotate));
    }
    assert.ok(maxLift > 100 && maxLift <= V.FLIP_LIFT_PX + 1);
    near(maxRot, 360, 1);
    const land = V.flipFrame(V.VS.FLIP_AT + 120 + 480 + 40);
    assert.ok(land.scaleY < 1 && land.scaleX > 1, 'amassa ao pousar');
    const end = V.flipFrame(V.VS.FLIP_AT + V.VS.FLIP_MS + V.VS.SETTLE_MS);
    near(end.scaleX, 1, 1e-9);
    near(end.scaleY, 1, 1e-9);
    assert.equal(end.rotate, 0);
  });
  it('a direção do giro segue a direção do personagem', () => {
    const t = V.VS.FLIP_AT + 300;
    assert.ok(V.flipFrame(t, 1).rotate > 0 && V.flipFrame(t, -1).rotate < 0);
  });
});

describe('Win Banner', () => {
  it('240% para 100% em cerca de 0,1 s, com tremor de no máximo 6 px', () => {
    assert.equal(V.BANNER_START_SCALE, 2.4);
    assert.equal(V.VS.BANNER_IN_MS, 100);
    near(V.bannerFrame(V.VS.BANNER_AT).scale, 2.4, 1e-9);
    near(V.bannerFrame(V.VS.BANNER_AT + 100).scale, 1, 1e-9);
    assert.equal(V.bannerFrame(V.VS.BANNER_AT - 1).alpha, 0);
    let maxShake = 0;
    for (let a = 0; a < 800; a += 3) {
      const b = V.bannerFrame(V.VS.BANNER_AT + a);
      maxShake = Math.max(maxShake, Math.abs(b.shakeX), Math.abs(b.shakeY));
    }
    assert.ok(maxShake > 1 && maxShake <= 6, `${maxShake}`);
    const calm = V.bannerFrame(V.VS.BANNER_AT + V.VS.BANNER_SHAKE_MS + 10);
    assert.equal(calm.shakeX, 0);
    assert.equal(calm.shakeY, 0);
  });
});

describe('Confetti Pop e Fireworks', () => {
  it('36 peças (18 no modo leve), metade de cada lado, indo para dentro e depois caindo', () => {
    const c = V.confettiPieces(1280, 720, false);
    assert.equal(c.length, 36);
    assert.equal(V.confettiPieces(1280, 720, true).length, 18);
    assert.equal(c.filter((p) => p.fromLeft).length, 18);
    for (const p of c) assert.ok(p.fromLeft ? p.vx > 0 : p.vx < 0);
    const p = c[0];
    const a = V.confettiAt(p, p.delay + 100);
    assert.ok(a.x > p.x0 && a.y < p.y0, 'sobe para dentro');
    const late = V.confettiAt(p, p.delay + 1800);
    assert.ok(late.y > a.y, 'a gravidade traz de volta');
    assert.equal(V.confettiAt(p, p.delay - 1), null);
    assert.equal(V.confettiAt(p, p.delay + p.life + 5), null);
  });
  it('fogos: 12 faíscas por explosão (6 no leve), uma explosão a cada ~0,12 s', () => {
    const f = V.fireworkSparks(1280, 720, false);
    const bursts = V.fireworkBursts(false);
    assert.equal(f.length, bursts * 12);
    assert.equal(V.fireworkSparks(1280, 720, true).length, V.fireworkBursts(true) * 6);
    assert.ok(V.fireworkBursts(true) < bursts);
    const born = [...new Set(f.map((s) => s.born))];
    assert.equal(born[1] - born[0], 120);
    const s = f[0];
    assert.equal(V.fireworkAt(s, s.born - 1), null);
    assert.equal(V.fireworkAt(s, s.born + s.life + 1), null);
    assert.ok(V.fireworkAt(s, s.born + 200).alpha > 0);
  });
  it('é determinístico (mesma semente, mesmo resultado)', () => {
    assert.deepEqual(V.confettiPieces(1280, 720, false), V.confettiPieces(1280, 720, false));
    assert.deepEqual(V.fireworkSparks(1280, 720, false), V.fireworkSparks(1280, 720, false));
  });
});

describe('Star Rating (resultado real)', () => {
  it('estrelas pelo resultado: derrota 0, vitória 1, sem perder round OU vida 50%+ 2, as duas coisas 3', () => {
    assert.equal(V.victoryStars({ won: false, hpPct: 1, roundsLost: 0 }), 0);
    assert.equal(V.victoryStars({ won: true, hpPct: 0.2, roundsLost: 1 }), 1);
    assert.equal(V.victoryStars({ won: true, hpPct: 0.2, roundsLost: 0 }), 2);
    assert.equal(V.victoryStars({ won: true, hpPct: 0.8, roundsLost: 1 }), 2);
    assert.equal(V.victoryStars({ won: true, hpPct: 0.5, roundsLost: 0 }), 3);
    assert.equal(V.victoryStars({ won: true, hpPct: 1, roundsLost: 0 }), 3);
  });
  it('as estrelas entram com 0,12 s de diferença; as não conquistadas ficam apagadas', () => {
    const at = (i) => V.starFrames(10000, 3)[i].at;
    assert.equal(at(1) - at(0), 120);
    assert.equal(at(2) - at(1), 120);
    const mid = V.starFrames(V.VS.STARS_AT + 130, 3);
    assert.ok(mid[0].scale > 0 && mid[1].scale > 0 && mid[2].scale === 0, 'a terceira ainda não entrou');
    const fin = V.starFrames(10000, 2);
    assert.equal(fin.filter((s) => s.earned).length, 2);
    near(fin[0].scale, 1, 1e-6);
    assert.ok(fin[2].alpha < 0.4 && !fin[2].earned);
    assert.ok(Math.max(...Array.from({ length: 40 }, (_, i) => V.starFrames(V.VS.STARS_AT + i * 10, 3)[0].scale)) > 1.05, 'pulo de escala no impacto');
  });
});

describe('Light Rays e flash', () => {
  it('só depois das estrelas, giram sem parar e dão flash branco no personagem', () => {
    assert.equal(V.RAY_COUNT, 10);
    assert.equal(V.raysFrame(V.VS.RAYS_AT - 1).alpha, 0);
    assert.ok(V.raysFrame(V.VS.RAYS_AT + 10).flash > 0.9);
    assert.equal(V.raysFrame(V.VS.RAYS_AT + V.VS.FLASH_MS + 5).flash, 0);
    assert.ok(V.raysFrame(V.VS.RAYS_AT + 5000).angle > V.raysFrame(V.VS.RAYS_AT + 1000).angle);
    near(V.raysFrame(V.VS.RAYS_AT + 1000).alpha, 0.5, 1e-9);
  });
  it('a tela final fica visível depois da sequência', () => {
    assert.equal(V.infoAlpha(0), 0);
    assert.equal(V.infoAlpha(V.VS.INFO_AT + V.VS.INFO_IN_MS), 1);
    assert.equal(V.infoAlpha(60000), 1);
  });
});

describe('integração na luta', () => {
  const b = read('src/screens/BattleScreen.tsx');
  const fx = read('src/game/juicy/VictoryFx.tsx');
  it('a vitória é processada uma vez e as estrelas vêm do resultado real', () => {
    assert.match(b, /if \(\(p1\.roundsWon > p2\.roundsWon \|\| humanVersus\) && !victoryOn\.current\)/);
    assert.match(b, /victoryStars\(\{ won: true, hpPct: Math\.max\(0, win\.health \/ win\.maxHealth\), roundsLost: lose\.roundsWon \}\)/);
    assert.match(b, /victoryOn\.current = false; \/\/ revanche/);
  });
  it('o relógio só anda no fim da partida e fora da pausa (o loop já sai antes se pausado)', () => {
    assert.match(b, /else if \(phaseRef\.current === 'matchEnd' && victoryOn\.current\)/);
    assert.match(b, /useGameLoop\(\(realDt\) => \{\s*if \(paused\) return;/);
  });
  it('os efeitos só desenham: nenhum acesso a vida, dano, XP ou moedas', () => {
    assert.doesNotMatch(fx, /\.health|takeHit|addXp|addCoins|setPhase/);
    assert.doesNotMatch(read('src/game/juicy/victorySequence.ts'), /\.health|addXp|addCoins/);
  });
  it('flip no vencedor, raios e fogos atrás, confete e flash na frente, banner e estrelas por cima', () => {
    const iBack = b.indexOf('<VictoryBackLayer');
    const iP1 = b.indexOf('<FighterSprite fighter={p1} withGear victory=');
    const iFront = b.indexOf('<VictoryFrontLayer');
    const iHeader = b.indexOf('<VictoryHeader');
    const iOverlay = b.indexOf("{phase === 'matchEnd' && (");
    assert.ok(iBack > 0 && iBack < iP1 && iP1 < iFront);
    assert.ok(iOverlay < iHeader, 'banner e estrelas ficam por cima da tela final');
    assert.match(b, /victory=\{champion === p2 \? vFlip : null\}/);
    assert.match(b, /transform: \[\{ translateY: \(victory \? victory\.lift : 0\) \+ charge\.lift \}, \{ rotate:/);
  });
  it('a tela final (título, recompensas, botões) continua lá e clicável depois da sequência', () => {
    assert.match(b, /pointerEvents=\{vt >= 0 && vInfo < 0.5 \? 'none' : 'auto'\}/);
    assert.match(b, /t\('battle_rematch'\)/);
    assert.match(b, /t\('battle_continue'\)/);
  });
  it('modo leve simplifica; camadas não bloqueiam toque', () => {
    assert.match(fx, /light \? 6 : RAY_COUNT/);
    assert.equal((fx.match(/<View pointerEvents="none"/g) || []).length, 3);
  });
  it('banner em 5 idiomas, sem travessões', () => {
    for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) {
      const v = STRINGS_JUICY[lang].victory_banner;
      assert.ok(v && v.length > 0, lang);
      assert.doesNotMatch(v, /[—–]/);
    }
  });
});
