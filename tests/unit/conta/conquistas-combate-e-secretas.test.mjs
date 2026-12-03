/**
 * Parte 5: conquistas de combate (combo, vitória perfeita, sequência, defesa, ultimate), de missões e as SECRETAS.
 * Lógica pura no Node: `node tests/unit/conta/conquistas-combate-e-secretas.test.mjs`.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const C = require('../../../src/game/account/accountCore.ts');
const D = require('../../../src/game/account/achievementDefs.ts');
const T = require('../../../src/game/account/fightTally.ts');
const X = require('../../../src/game/account/achievementTexts.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');

const NEW_IDS = Object.keys(X.ACH_EXTRA);
const hit = (t, o = {}) => t.hit({ byPlayer: true, dealt: 5, blocked: false, attack: 'flash', ...o });
const taken = (t, o = {}) => t.hit({ byPlayer: false, dealt: 4, blocked: false, ...o });
const win = (t, c = {}) => T.fightStatUpdates(t, { won: true, hpPct: 0.6, kind: 'story', hour: 14, ...c });
const val = (ups, key) => ups.filter((u) => u.key === key).reduce((n, u) => n + u.value, 0);

describe('placar da luta (fightTally)', () => {
  it('sequência de golpes: conta os acertos, quebra ao levar dano e pelo tempo parado', () => {
    const t = new T.FightTally();
    for (let i = 0; i < 6; i++) { hit(t); t.tick(300); }
    assert.equal(t.bestStreak, 6);
    taken(t);
    for (let i = 0; i < 3; i++) hit(t);
    assert.equal(t.bestStreak, 6, 'a sequência nova é menor, o recorde fica');
    t.tick(T.STREAK_GAP_MS + 10);
    hit(t);
    assert.equal(t.hitsLanded, 10);
  });
  it('golpe bloqueado ou sem dano do jogador não conta; bloqueio do jogador soma defesa', () => {
    const t = new T.FightTally();
    hit(t, { blocked: true }); hit(t, { dealt: 0 });
    assert.equal(t.hitsLanded, 0);
    taken(t, { blocked: true, dealt: 0 }); taken(t, { blocked: true, dealt: 0 });
    assert.equal(t.blocks, 2);
    assert.equal(t.perfect, true, 'bloquear tudo ainda é perfeito');
    taken(t);
    assert.equal(t.perfect, false);
  });
  it('vitória perfeita e varrida só quando é verdade', () => {
    const t = new T.FightTally();
    hit(t); t.roundEnded({ playerWon: true, byTime: false }); t.roundEnded({ playerWon: true, byTime: false });
    const u = win(t);
    assert.equal(val(u, 'perfect_wins'), 1);
    assert.equal(val(u, 'sweep_wins'), 1);
    assert.equal(val(u, 'comeback_wins'), 0);
    const t2 = new T.FightTally(); taken(t2); t2.roundEnded({ playerWon: false, byTime: false }); t2.roundEnded({ playerWon: true, byTime: false }); t2.roundEnded({ playerWon: true, byTime: false });
    const u2 = win(t2);
    assert.equal(val(u2, 'perfect_wins'), 0);
    assert.equal(val(u2, 'sweep_wins'), 0);
    assert.equal(val(u2, 'comeback_wins'), 1, 'perdeu o 1º round e ganhou a luta');
  });
  it('derrota não rende vitória perfeita, virada, relâmpago nem fio de vida', () => {
    const t = new T.FightTally(); hit(t); t.tick(5000);
    const u = T.fightStatUpdates(t, { won: false, hpPct: 0, kind: 'story', hour: 14 });
    for (const k of ['perfect_wins', 'sweep_wins', 'comeback_wins', 'clutch_wins', 'clutch_1pct', 'quick_wins', 'ult_finishers']) assert.equal(val(u, k), 0, k);
    assert.equal(val(u, 'hits_landed'), 1, 'os golpes acertados contam mesmo na derrota');
  });
  it('no limite (10%), um fio de vida (2%) e relâmpago (40 s)', () => {
    const t = new T.FightTally(); hit(t); t.tick(30000); t.roundEnded({ playerWon: true, byTime: false });
    assert.equal(val(win(t, { hpPct: 0.08 }), 'clutch_wins'), 1);
    assert.equal(val(win(t, { hpPct: 0.08 }), 'clutch_1pct'), 0);
    assert.equal(val(win(t, { hpPct: 0.015 }), 'clutch_1pct'), 1);
    assert.equal(val(win(t, { hpPct: 0.5 }), 'clutch_wins'), 0);
    assert.equal(val(win(t), 'quick_wins'), 1);
    const slow = new T.FightTally(); hit(slow); slow.tick(T.QUICK_WIN_MS + 1); slow.roundEnded({ playerWon: true, byTime: false });
    assert.equal(val(win(slow), 'quick_wins'), 0);
  });
  it('terminar com ultimate: só se o último golpe foi um ultimate do jogador e o round acabou em nocaute', () => {
    const t = new T.FightTally(); hit(t); hit(t, { attack: 'ultimate' }); t.roundEnded({ playerWon: true, byTime: false });
    const u = win(t);
    assert.equal(val(u, 'ult_finishers'), 1);
    assert.equal(val(u, 'perfect_ult_finishers'), 1);
    assert.equal(val(u, 'ults_landed'), 1);
    const t2 = new T.FightTally(); hit(t2, { attack: 'ultimate' }); hit(t2); t2.roundEnded({ playerWon: true, byTime: false });
    assert.equal(val(win(t2), 'ult_finishers'), 0);
    const t3 = new T.FightTally(); hit(t3, { attack: 'ultimate' }); t3.roundEnded({ playerWon: true, byTime: true });
    assert.equal(val(win(t3), 'ult_finishers'), 0, 'vitória por tempo não é golpe final');
    assert.equal(val(win(t3), 'rounds_won_by_time'), 1);
  });
  it('Hardcore perfeito só no VERSUS; madrugada conta mesmo perdendo', () => {
    const t = new T.FightTally(); hit(t); t.roundEnded({ playerWon: true, byTime: false });
    assert.equal(val(win(t, { kind: 'free', difficulty: 'hardcore' }), 'hardcore_perfect_wins'), 1);
    assert.equal(val(win(t, { kind: 'free', difficulty: 'hard' }), 'hardcore_perfect_wins'), 0);
    assert.equal(val(win(t, { kind: 'boss', difficulty: 'hardcore' }), 'hardcore_perfect_wins'), 0);
    for (const [h, n] of [[0, 1], [4, 1], [5, 0], [23, 0], [14, 0]]) assert.equal(T.isNightHour(h) ? 1 : 0, n, `hora ${h}`);
    assert.equal(val(T.fightStatUpdates(t, { won: false, hpPct: 0, kind: 'story', hour: 2 }), 'night_fights'), 1);
  });
  it('é puro: não importa React nem armazenamento', () => {
    assert.doesNotMatch(read('src/game/account/fightTally.ts'), /from 'react|AsyncStorage|accountState/);
  });
});

describe('contas: contadores e sequência de vitórias', () => {
  it('applyStatUpdates soma (add) e guarda o maior (max)', () => {
    let a = C.emptyAccount();
    a = C.applyStatUpdates(a, [{ key: 'hits_landed', value: 7, mode: 'add' }, { key: 'best_combo', value: 12, mode: 'max' }]);
    a = C.applyStatUpdates(a, [{ key: 'hits_landed', value: 3, mode: 'add' }, { key: 'best_combo', value: 5, mode: 'max' }]);
    assert.equal(a.stats.hits_landed, 10);
    assert.equal(a.stats.best_combo, 12);
  });
  it('winStreak: vitória soma, derrota zera, o recorde fica', () => {
    let a = C.emptyAccount();
    for (let i = 0; i < 5; i++) a = C.winStreak(a, true);
    assert.equal(a.stats.win_streak, 5);
    a = C.winStreak(a, false);
    assert.equal(a.stats.win_streak, 0);
    a = C.winStreak(a, true);
    assert.equal(a.stats.win_streak, 1);
    assert.equal(a.stats.win_streak_best, 5);
  });
  it('as conquistas abrem nos limites certos e só uma vez', () => {
    let a = C.emptyAccount();
    a = C.applyStatUpdates(a, [{ key: 'best_combo', value: 10, mode: 'max' }]);
    let r = C.evaluateAchievements(a);
    assert.ok(r.unlocked.includes('combo_5') && r.unlocked.includes('combo_10'));
    assert.ok(!r.unlocked.includes('combo_20'));
    const again = C.evaluateAchievements(r.account);
    assert.equal(again.unlocked.length, 0);
    r = C.evaluateAchievements(C.applyStatUpdates(r.account, [{ key: 'perfect_wins', value: 1, mode: 'add' }, { key: 'clutch_1pct', value: 1, mode: 'add' }]));
    assert.ok(r.unlocked.includes('perfect_1') && r.unlocked.includes('sec_1hp'));
  });
});

describe('catálogo das conquistas novas', () => {
  const ids = new Set(D.ACHIEVEMENTS.map((a) => a.id));
  it('ao menos 40 novas, 10+ secretas, ids únicos, cada uma com seu ícone', () => {
    assert.ok(NEW_IDS.length >= 40);
    assert.equal(ids.size, D.ACHIEVEMENTS.length);
    const secret = D.ACHIEVEMENTS.filter((a) => a.secret);
    assert.ok(secret.length >= 10, `secretas: ${secret.length}`);
    for (const id of NEW_IDS) {
      assert.ok(ids.has(id), id);
      assert.ok(fs.existsSync(new URL(`../../../assets/achievements/${id}.png`, import.meta.url)), `ícone de ${id}`);
    }
    for (const a of secret) assert.ok(a.id.startsWith('sec_'), a.id);
  });
  it('texto em 5 idiomas, sem travessão, descrições cabem numa linha curta', () => {
    for (const id of NEW_IDS) {
      const a = D.ACH_BY_ID[id];
      for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) {
        const ti = D.achTitle(a, lang), de = D.achDesc(a, lang);
        assert.ok(ti.length > 1 && de.length > 5, `${id}/${lang}`);
        assert.doesNotMatch(ti + de, /[—–]/, `${id}/${lang}`);
      }
      assert.notEqual(D.achTitle(a, 'es'), D.achTitle(a, 'en') + '?', id);
      assert.ok(D.achDesc(a, 'pt').length <= 80, id);
    }
  });
  it('cada contador usado por uma conquista nova é alimentado por alguma parte do jogo', () => {
    const feeders = read('src/game/account/fightTally.ts') + read('src/game/account/accountState.ts') + read('src/game/account/accountCore.ts') + read('src/screens/BattleScreen.tsx') + read('src/screens/OptionsScreen.tsx');
    for (const id of NEW_IDS) {
      const c = D.ACH_BY_ID[id].cond;
      if (!('stat' in c)) continue;
      const k = c.stat;
      const fed = new RegExp(`['"\`]${k.replace(/_sea_beast$/, '')}`).test(feeders) || /^(fights_won|fights_lost|versus_wins|missions_done|diamonds_earned|flawless_bosses)$/.test(k);
      assert.ok(fed, `${id}: contador ${k} sem origem`);
    }
  });
  it('a história do Kuroshio tem conquista própria (sem mexer na lista do "zere com todos")', () => {
    const a = D.ACH_BY_ID.story_poseidon;
    assert.deepEqual(a.cond, { has: 'poseidon', in: 'clears' });
    assert.ok(!D.STORY_CLEAR_ROSTER.includes('poseidon'));
  });
});

describe('secretas: nada vaza antes de conseguir', () => {
  const src = read('src/screens/ProfileScreen.tsx');
  it('a lista esconde título, descrição, ícone e progresso das secretas ainda trancadas', () => {
    assert.match(src, /const hidden = !!a\.secret && !got/);
    assert.match(src, /hidden \? t\('ach_secret_title'\) : achTitle/);
    assert.match(src, /hidden \? t\('ach_secret_hint'\) : achDesc/);
    assert.match(src, /hidden \? <Text style=\{styles\.secretMark\}>\?<\/Text> : <AchievementIcon/);
    assert.match(src, /got \|\| a\.secret \? null : condProgress/);
  });
  it('as chaves de tradução existem nos 5 idiomas', () => {
    const s = read('src/game/i18n/stringsConta.ts');
    assert.equal((s.match(/ach_secret_title:/g) || []).length, 5);
    assert.equal((s.match(/ach_secret_hint:/g) || []).length, 5);
  });
  it('a tela de luta alimenta o placar sem alterar a luta (só uma vez por partida, nunca no treino)', () => {
    const b = read('src/screens/BattleScreen.tsx');
    assert.match(b, /tallyRef\.current\.hit\(/);
    assert.match(b, /tallyRef\.current\.tick\(dt\)/);
    assert.match(b, /!statsDoneRef\.current && !params\.training && \(setup\.kind !== 'free' \|\| p2IsCpu\)/);
    assert.match(b, /noteStat\('rematches'\)/);
    assert.match(b, /noteStat\('pauses'\)/);
  });
});
