/**
 * Parte 8: ranking local do VERSUS e dica de dificuldade adaptativa (só sugere). Funções puras + ligação nas telas.
 *   node tests/unit/versus/ranking-local-e-dica-de-dificuldade.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const R = require('../../../src/game/versus/versusRankingRules.ts');
const H = require('../../../src/game/versus/adaptiveHint.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');

const cpuMatch = (winner, extra = {}) => ({ p1: 'dogge', p2: 'orc', mode: 'cpu', difficulty: 'medium', winner, roundsLost: 0, seconds: 60, ...extra });

describe('ranking: registro das partidas', () => {
  it('contra a CPU conta só o lado humano (P1); a CPU não entra na tabela', () => {
    let r = R.emptyRanking();
    r = R.recordMatch(r, cpuMatch('p1'));
    r = R.recordMatch(r, cpuMatch('p2'));
    assert.deepEqual(Object.keys(r.fighters), ['dogge']);
    assert.equal(r.fighters.dogge.wins, 1);
    assert.equal(r.fighters.dogge.losses, 1);
    assert.equal(r.fighters.orc, undefined);
  });
  it('entre duas pessoas contam os dois lutadores (vitória e derrota)', () => {
    const r = R.recordMatch(R.emptyRanking(), { p1: 'dogge', p2: 'ninja', mode: '2p', winner: 'p2', roundsLost: 1, seconds: 80 });
    assert.equal(r.fighters.ninja.wins, 1);
    assert.equal(r.fighters.dogge.losses, 1);
    assert.equal(r.fighters.ninja.perfect, 0);
  });
  it('vitória perfeita só quando não perdeu round; vitórias por nível contam', () => {
    let r = R.recordMatch(R.emptyRanking(), cpuMatch('p1', { roundsLost: 0, difficulty: 'hard' }));
    r = R.recordMatch(r, cpuMatch('p1', { roundsLost: 1, difficulty: 'hard' }));
    assert.equal(r.fighters.dogge.perfect, 1);
    assert.equal(r.fighters.dogge.cpuWins.hard, 2);
  });
  it('vitória mais rápida e maior sequência só melhoram; derrota para a CPU não conta como vitória rápida', () => {
    let r = R.recordMatch(R.emptyRanking(), cpuMatch('p1', { seconds: 70, streak: 2 }));
    r = R.recordMatch(r, cpuMatch('p1', { seconds: 90, streak: 1 }));
    r = R.recordMatch(r, cpuMatch('p2', { seconds: 20 }));
    assert.equal(r.fastestWin, 70);
    assert.equal(r.bestStreak, 2);
  });
  it('não altera o ranking anterior (devolve cópia) e limita o histórico', () => {
    const base = R.emptyRanking();
    const next = R.recordMatch(base, cpuMatch('p1'));
    assert.equal(Object.keys(base.fighters).length, 0);
    assert.notEqual(base, next);
    let r = base;
    for (let i = 0; i < 40; i++) r = R.recordMatch(r, cpuMatch(i % 2 ? 'p1' : 'p2'));
    assert.equal(r.recent.length, R.RECENT_MAX);
    assert.equal(r.cpuHistory.length, R.CPU_HISTORY_MAX);
  });
});

describe('ranking: tabela e dados salvos', () => {
  it('ordena por vitórias, depois aproveitamento, perfeitas e nome; esconde quem não jogou', () => {
    const r = R.emptyRanking();
    r.fighters = {
      b: { wins: 5, losses: 5, perfect: 0, cpuWins: {} },
      a: { wins: 5, losses: 1, perfect: 0, cpuWins: {} },
      c: { wins: 9, losses: 9, perfect: 0, cpuWins: {} },
      z: { wins: 0, losses: 0, perfect: 0, cpuWins: {} },
    };
    const rows = R.rankFighters(r);
    assert.deepEqual(rows.map((x) => x.key), ['c', 'a', 'b']);
    assert.equal(rows[1].winRate, 83);
  });
  it('sanitizeRanking aceita lixo e devolve um ranking válido', () => {
    for (const bad of [null, undefined, 5, 'x', [], { fighters: 7 }, { fighters: { a: 3 }, recent: [1, { p1: 4 }], cpuHistory: [{ difficulty: 'xx' }] }]) {
      const r = R.sanitizeRanking(bad);
      assert.ok(typeof r.bestStreak === 'number' && Array.isArray(r.recent) && Array.isArray(r.cpuHistory));
      assert.equal(Object.keys(r.fighters).length, 0);
    }
    const ok = R.sanitizeRanking({ fighters: { dogge: { wins: 3, losses: -4, perfect: 'x', cpuWins: { easy: 2, bogus: 9 } } } });
    assert.equal(ok.fighters.dogge.wins, 3);
    assert.equal(ok.fighters.dogge.losses, 0);
    assert.deepEqual(ok.fighters.dogge.cpuWins, { easy: 2 });
  });
  it('totais não contam duas vezes a partida entre pessoas', () => {
    let r = R.recordMatch(R.emptyRanking(), { p1: 'dogge', p2: 'orc', mode: '2p', winner: 'p1', roundsLost: 0, seconds: 50 });
    r = R.recordMatch(r, cpuMatch('p1'));
    assert.equal(R.totals(r).matches, 2);
  });
});

describe('dica de dificuldade adaptativa', () => {
  const L = (d) => ({ won: false, difficulty: d });
  const W = (d) => ({ won: true, difficulty: d });
  it('3 derrotas seguidas no nível sugerem o nível abaixo; no mais fácil não sugere', () => {
    assert.deepEqual(H.adaptiveHint([L('hard'), L('hard'), L('hard')], 'hard'), { kind: 'easier', suggested: 'medium', streak: 3 });
    assert.equal(H.adaptiveHint([L('beginner'), L('beginner'), L('beginner')], 'beginner'), null);
    assert.equal(H.adaptiveHint([L('hard'), L('hard')], 'hard'), null);
  });
  it('4 vitórias seguidas sugerem o nível acima; no mais difícil não sugere', () => {
    assert.equal(H.adaptiveHint([W('medium'), W('medium'), W('medium'), W('medium')], 'medium').suggested, 'hard');
    assert.equal(H.adaptiveHint([W('hardcore'), W('hardcore'), W('hardcore'), W('hardcore')], 'hardcore'), null);
    assert.equal(H.adaptiveHint([W('medium'), W('medium'), W('medium')], 'medium'), null);
  });
  it('só vale a sequência no nível atual e a mais recente: misturar resultados ou níveis zera', () => {
    assert.equal(H.adaptiveHint([L('hard'), L('hard'), W('hard'), L('hard')], 'hard'), null);
    assert.equal(H.adaptiveHint([L('hard'), L('hard'), L('hard'), W('medium')], 'hard'), null);
    assert.equal(H.adaptiveHint([L('easy'), L('hard'), L('hard'), L('hard')], 'hard').kind, 'easier');
    assert.equal(H.adaptiveHint([], 'medium'), null);
  });
});

describe('ligação nas telas (leitura do código-fonte)', () => {
  const battle = read('src/screens/BattleScreen.tsx');
  const versus = read('src/screens/VersusScreen.tsx');
  it('a luta grava o ranking só em partida livre que não é treino, uma vez por partida', () => {
    assert.match(battle, /isFreeFight && !params\.training && !rankDoneRef\.current/);
    assert.match(battle, /noteVersusMatch\(/);
    assert.match(battle, /rankDoneRef\.current = false/);
  });
  it('a dica só sugere: aceitar é um toque do jogador; nada troca o nível sozinho', () => {
    assert.match(versus, /onPress=\{\(\) => setDifficulty\(diffHint\.suggested\)\}/);
    assert.match(battle, /testID="difficulty-hint"/);
    assert.doesNotMatch(read('src/game/versus/adaptiveHint.ts'), /setDifficulty|router/);
  });
  it('tela do ranking, rota e botão na escolha de modo do VERSUS existem', () => {
    assert.ok(fs.existsSync(new URL('../../../src/screens/VersusRankingScreen.tsx', import.meta.url)));
    assert.match(read('src/app/_layout.tsx'), /name="versus-ranking"/);
    assert.match(versus, /\/versus-ranking/); // botão na escolha de modo do VERSUS (o menu JOGAR já está cheio em 844x390)
  });
});
