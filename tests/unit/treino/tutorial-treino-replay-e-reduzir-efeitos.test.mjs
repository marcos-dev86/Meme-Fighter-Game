/**
 * Parte 8: tutorial da primeira luta, lista ao vivo do modo treino, replay do golpe final e a opção de reduzir tremor e clarão.
 * Tudo é apresentação/orientação; a simulação e o resultado da luta não mudam.
 *   node tests/unit/treino/tutorial-treino-replay-e-reduzir-efeitos.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const T = require('../../../src/game/training/fightTutorial.ts');
const L = require('../../../src/game/training/trainingLog.ts');
const B = require('../../../src/game/training/replayBuffer.ts');
const X = require('../../../src/game/juicy/reduceFx.ts');
const { STRINGS_PARTE8 } = require('../../../src/game/i18n/stringsParte8.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const probe = (o = {}) => ({ state: 'idle', isGrounded: true, isShielding: false, isCharging: false, attackType: null, ...o });

describe('tutorial da primeira luta', () => {
  it('lê as ações do estado real do lutador (toque, teclado ou controle dão no mesmo)', () => {
    assert.deepEqual(T.actionsFrom(probe()), []);
    assert.ok(T.actionsFrom(probe({ state: 'walk' })).includes('move'));
    assert.ok(T.actionsFrom(probe({ isGrounded: false })).includes('jump'));
    assert.ok(T.actionsFrom(probe({ attackType: 'flash' })).includes('flash'));
    assert.ok(T.actionsFrom(probe({ attackType: 'strong' })).includes('strong'));
    assert.ok(T.actionsFrom(probe({ isShielding: true })).includes('shield'));
    assert.ok(T.actionsFrom(probe({ isCharging: true })).includes('aura'));
  });
  it('avança uma dica por vez, só quando a ação é feita, com aviso de "boa!" entre elas', () => {
    const t = new T.FightTutorial();
    assert.equal(t.current(), 'move');
    assert.equal(t.step(16, ['flash']).advanced, false); // ação errada não avança
    assert.equal(t.current(), 'move');
    assert.equal(t.step(16, ['move']).advanced, true);
    assert.equal(t.current(), null);
    assert.ok(t.praising());
    assert.equal(t.step(T.TUTORIAL_PRAISE_MS + 1, ['jump']).advanced, false); // durante o aviso não conta
    assert.equal(t.current(), 'jump');
  });
  it('conclui depois da última dica e some; pular encerra na hora', () => {
    const t = new T.FightTutorial();
    for (const a of T.TUTORIAL_STEPS) {
      assert.equal(t.current(), a);
      t.step(16, [a]);
      t.step(T.TUTORIAL_PRAISE_MS + 1, []);
    }
    assert.ok(t.done && t.completedAll);
    assert.equal(t.current(), null);
    const s = new T.FightTutorial();
    s.skip();
    assert.ok(s.done && !s.completedAll);
    assert.equal(s.step(16, ['move']).advanced, false);
  });
  it('cada dica tem texto nos 5 idiomas e não usa travessão', () => {
    for (const a of T.TUTORIAL_STEPS) for (const l of ['pt', 'en', 'es', 'fr', 'ja']) {
      const v = STRINGS_PARTE8[l][`ft_${a}`];
      assert.ok(v && v.length > 3, `${l} ft_${a}`);
    }
    for (const l of Object.keys(STRINGS_PARTE8)) for (const [k, v] of Object.entries(STRINGS_PARTE8[l])) assert.ok(!/[—–]/.test(v), `${l}.${k} tem travessão`);
  });
  it('só aparece na luta livre contra a CPU e se a opção está ligada; concluir ou pular desliga a opção', () => {
    const b = read('src/screens/BattleScreen.tsx');
    assert.match(b, /isFreeFight && p2IsCpu && getSettings\(\)\.fightTutorial \? new FightTutorial\(\) : null/);
    assert.match(b, /if \(tutorialRef\.current\.done\) setFightTutorial\(false\)/);
    assert.match(b, /tutorialRef\.current\?\.skip\(\); setFightTutorial\(false\)/);
    const s = read('src/game/state/settingsState.ts');
    assert.match(s, /fightTutorial: true/); // instalação nova
    assert.match(s, /fightTutorial: d\.fightTutorial === true/); // jogador antigo não recebe sozinho
  });
});

describe('modo treino: lista ao vivo', () => {
  it('registra o dano mostrado na tela (x10, teto 999), com tipo, crítico e combo', () => {
    const log = new L.TrainingLog();
    log.push({ dealt: true, kind: 'flash', rawDamage: 12, combo: 1 });
    log.push({ dealt: true, kind: 'strong', rawDamage: 20, crit: true, combo: 2 });
    log.push({ dealt: true, kind: 'ultimate', rawDamage: 500, combo: 3 });
    const r = log.recent();
    assert.deepEqual(r.map((x) => x.damage), [999, 200, 120]); // mais novo primeiro
    assert.ok(r[1].crit && !r[0].crit);
    assert.equal(log.summary().total, 999 + 200 + 120);
    assert.equal(log.summary().biggest, 999);
    assert.equal(log.summary().bestCombo, 3);
  });
  it('bloqueio vale 0, golpe recebido vai para o "sofrido" e a lista guarda só os últimos', () => {
    const log = new L.TrainingLog();
    log.push({ dealt: true, kind: 'flash', rawDamage: 10, blocked: true, crit: true });
    log.push({ dealt: false, kind: 'strong', rawDamage: 15 });
    assert.equal(log.recent()[1].damage, 0);
    assert.equal(log.recent()[1].crit, false);
    assert.equal(log.summary().taken, 150);
    assert.equal(log.summary().hits, 1);
    for (let i = 0; i < 20; i++) log.push({ dealt: true, kind: 'flash', rawDamage: 10 });
    assert.equal(log.recent().length, L.TRAINING_LIST_MAX);
  });
  it('zerar limpa tudo e muda a versão', () => {
    const log = new L.TrainingLog();
    log.push({ dealt: true, kind: 'flash', rawDamage: 10 });
    const v = log.version;
    log.reset();
    assert.equal(log.recent().length, 0);
    assert.deepEqual(log.summary(), { hits: 0, total: 0, biggest: 0, bestCombo: 0, taken: 0 });
    assert.ok(log.version > v);
    assert.equal(L.kindOfAttack('strong'), 'strong');
    assert.equal(L.kindOfAttack(undefined), 'other');
  });
  it('a luta só alimenta a lista no treino e o painel só aparece nele; a lista não escreve em nada do jogo', () => {
    const b = read('src/screens/BattleScreen.tsx');
    assert.match(b, /if \(isTraining && \(h\.dealt > 0 \|\| h\.blocked\)\) trainingRef\.push\(/);
    assert.match(b, /\{isTraining && phase !== 'matchEnd' && !paused && <TrainingPanel/);
    assert.doesNotMatch(read('src/game/training/trainingLog.ts'), /health|energy\s*=|\.damage\s*=/);
  });
});

describe('replay do golpe final', () => {
  const snap = (x) => B.snapFighter({ x, y: 0, facing: 1, state: 'idle', frameIndex: 0, isGrounded: true, isKO: false, isShielding: false, isCharging: false, health: 50, energy: 10, hitFlashTimer: 0, hitFlashPower: 1, reactTimer: 0, reactPower: 0, reactDur: 0, reactDir: 1, invulnTimer: 0, hitstunTimer: 0, currentAttack: null });
  it('guarda só a janela dos últimos ~2,2 s reais', () => {
    const buf = new B.ReplayBuffer();
    for (let i = 0; i < 400; i++) buf.push(16, i);
    assert.ok(buf.duration() <= B.REPLAY_SPAN_MS + 20 && buf.duration() >= B.REPLAY_SPAN_MS - 40);
    assert.equal(buf.last(), 399);
    buf.clear();
    assert.equal(buf.size(), 0);
    assert.equal(buf.canReplay(), false);
  });
  it('só reproduz com pelo menos meio segundo gravado; at() percorre do começo ao fim e devolve null depois', () => {
    const buf = new B.ReplayBuffer();
    for (let i = 0; i < 20; i++) buf.push(16, i);
    assert.equal(buf.canReplay(), false);
    for (let i = 20; i < 100; i++) buf.push(16, i);
    assert.ok(buf.canReplay());
    const first = buf.at(0);
    const mid = buf.at(buf.duration() / 2);
    assert.ok(first <= mid);
    assert.equal(buf.at(buf.duration() + 100), null);
    let prev = -1;
    for (let t = 0; t <= buf.duration(); t += 25) { const v = buf.at(t); assert.ok(v >= prev); prev = v; }
  });
  it('tirar e aplicar o retrato do lutador devolve exatamente o estado visual (inclusive o golpe em curso)', () => {
    const a = { ...snap(10).attack };
    const f = { x: 10, y: 5, facing: -1, state: 'flash', frameIndex: 2, isGrounded: false, isKO: true, isShielding: true, isCharging: false, health: 7, energy: 33, hitFlashTimer: 80, hitFlashPower: 0.5, reactTimer: 40, reactPower: 1, reactDur: 120, reactDir: -1, invulnTimer: 9, hitstunTimer: 3, currentAttack: { type: 'strong', phase: 'active', timer: 55, hasHit: true } };
    const s = B.snapFighter(f);
    const g = { currentAttack: null };
    B.applyFighter(g, s);
    for (const k of B.FIGHTER_VISUAL_KEYS) assert.equal(g[k], f[k], k);
    assert.deepEqual(g.currentAttack, f.currentAttack);
    f.x = 999; // o retrato é uma cópia: mexer no lutador depois não muda o que foi gravado
    assert.equal(s.x, 10);
    B.applyFighter(g, snap(1));
    assert.equal(g.currentAttack, null);
  });
  it('a luta não roda a simulação durante o replay, restaura o estado final e esconde a vitória só enquanto passa', () => {
    const b = read('src/screens/BattleScreen.tsx');
    const loop = b.indexOf('if (replayRef.current.active) {');
    const stop = b.indexOf('if (dt <= 0) {');
    assert.ok(loop > 0 && loop < stop, 'o replay é tratado antes da simulação');
    assert.match(b.slice(loop, stop), /return;/);
    assert.match(b, /applyFighter\(p1 as never, r\.final\.p1\)/);
    assert.match(b, /phase === 'matchEnd' && !replaying/);
    assert.match(b, /replayBuf\.clear\(\)/);
    assert.match(b, /if \(!isFreeFight\) return;/);
    assert.match(b, /koTailRef\.current > REPLAY_KO_TAIL_MS\) return;\n    replayBuf\.push\(/);
  });
});

describe('reduzir tremor e clarão', () => {
  const ult = { dim: 0.4, charge: null, flash: 0.9, rings: [], zoom: 1.12, shakeX: 5, shakeY: -4, text: null, active: true, palette: {} };
  const combo = { visible: true, count: 9, scale: 1.4, shakeX: 6, whiteness: 1, color: '#fff', tier: 1, timerPct: 0.5, timerColor: '#fff', roll: null, sparks: [] };
  it('ligado: sem tremor, sem clarão, sem zoom; desligado: devolve exatamente o mesmo objeto', () => {
    assert.deepEqual(X.calmShake({ x: 3, y: 2 }, true), { x: 0, y: 0 });
    const s = { x: 3, y: 2 };
    assert.equal(X.calmShake(s, false), s);
    const u = X.calmUltimate(ult, true);
    assert.equal(u.flash, 0); assert.equal(u.zoom, 1); assert.equal(u.shakeX, 0); assert.equal(u.shakeY, 0);
    assert.equal(u.dim, ult.dim); // o escurecimento (não é clarão) continua
    assert.equal(X.calmUltimate(ult, false), ult);
    const c = X.calmCombo(combo, true);
    assert.equal(c.shakeX, 0); assert.equal(c.whiteness, 0); assert.equal(c.count, 9); // o número do combo continua igual
    assert.equal(X.calmCombo(combo, false), combo);
    assert.deepEqual(X.calmCamera({ zoom: 1.1, tx: 4, ty: 2 }, true), { zoom: 1, tx: 0, ty: 0 });
  });
  it('clarão do golpe fica suave e o relâmpago não pisca', () => {
    assert.equal(X.calmHitFlash(1, true), X.REDUCED_HIT_FLASH);
    assert.equal(X.calmHitFlash(0.1, true), 0.1);
    assert.equal(X.calmHitFlash(1, false), 1);
    assert.equal(X.lightningAllowed(true), false);
    assert.equal(X.lightningAllowed(false), true);
  });
  it('as opções de efeitos de verdade (hit-stop, câmera, mundo) leem a nova opção, e é independente do MODO LEVE', () => {
    const b = read('src/screens/BattleScreen.tsx');
    assert.match(b, /reduce: getSettings\(\)\.reduceFx/);
    assert.match(b, /calmShake\(shakeOffset\(fxRef\.current\), reduceFx\)/);
    assert.match(b, /calmUltimate\(ultRef\.visual\(\), reduceFx\)/);
    assert.match(b, /calmCombo\(comboRef\.visual\(\), reduceFx\)/);
    assert.match(read('src/game/juicy/worldFxStore.ts'), /reduce: !!getSettings\(\)\.reduceFx/);
    assert.match(read('src/screens/WorldScreen.tsx'), /flashKey=\{settings\.reduceFx \? 0 : flashKey\}/);
    const st = read('src/game/state/settingsState.ts');
    assert.match(st, /reduceFx: d\.reduceFx === true/);
    assert.match(st, /export function setReduceFx/);
    assert.match(read('src/screens/OptionsScreen.tsx'), /value=\{settings\.reduceFx\} onValueChange=\{setReduceFx\}/);
  });
  it('hit-stop é zerado com a opção ligada (função real) e o texto da opção existe nos 5 idiomas', () => {
    const F = require('../../../src/game/juicy/fightJuice.ts');
    assert.equal(F.hitStopMs('strong', { light: false, reduce: true }), 0);
    assert.ok(F.hitStopMs('strong', { light: false, reduce: false }) > 0);
    for (const l of ['pt', 'en', 'es', 'fr', 'ja']) assert.ok(STRINGS_PARTE8[l].opt_reduce_fx && STRINGS_PARTE8[l].opt_reduce_fx_note);
  });
});

describe('tela de vitória sem poluição visual', () => {
  const b = read('src/screens/BattleScreen.tsx');
  const W = require('../../../src/game/juicy/worldJuice.ts');
  it('barras de vida, cronômetro, pontos de round, combo e aviso somem enquanto a vitória está na tela (voltam no replay)', () => {
    assert.match(b, /\{vt < 0 && <View style=\{styles\.hudTop\}>/);
    assert.match(b, /\{vt < 0 && <View style=\{styles\.roundPips\}>/);
    assert.match(b, /\{vt < 0 && <ComboCounter/);
    assert.match(b, /\{banner && vt < 0 && \(/);
    assert.match(b, /const vt = phase === 'matchEnd' && victoryOn\.current && !replaying \? victoryT\.current : -1;/);
  });
  it('os critérios das estrelas viram uma linha dentro da coluna da vitória (nada solto no canto) e só aparecem se faltar estrela', () => {
    assert.doesNotMatch(read('src/game/juicy/WorldJuiceFx.tsx'), /position: 'absolute', left: 8, top: 62/);
    const col = b.indexOf("<View style={{ alignItems: 'center', opacity: vInfo }}>");
    const strip = b.indexOf('<StarCriteriaStrip', col);
    assert.ok(col > 0 && strip > col && strip - col < 400, 'a linha é o primeiro item da coluna');
    assert.ok(W.starCriteria({ roundsLost: 0, hpPct: 1 }).rows.every((r) => r.met), 'com 3 estrelas todas as regras são cumpridas e a linha não aparece');
    assert.match(read('src/game/juicy/WorldJuiceFx.tsx'), /if \(!missed\) return null;/);
  });
  it('o nome do campeão não repete o que a faixa VITÓRIA já diz contra a CPU; entre duas pessoas continua', () => {
    assert.match(b, /\{\(vt < 0 \|\| !p2IsCpu\) && <Text style=\{styles\.overlayTitle\}>\{champion\.name/);
  });
  it('o aviso de conquista no canto não mostra a descrição cortada', () => {
    const t = read('src/game/account/AchievementToast.tsx');
    assert.match(t, /lane !== 'corner' && \(/);
    assert.match(t, /lane === 'corner' \? t\('ach_toast'\)/);
  });
});
