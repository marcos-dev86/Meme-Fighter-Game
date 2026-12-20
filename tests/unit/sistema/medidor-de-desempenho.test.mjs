/**
 * Parte 9: medidor de desempenho. Contas puras sobre os tempos de quadro + ligação nas telas (lida no código-fonte).
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const P = require('../../../src/game/perf/perfStats.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');

const measure = (...frames) => {
  const w = P.createPerfWindow();
  for (const f of frames) P.pushFrame(w, f);
  return P.summarizePerf(w);
};

describe('contas do medidor', () => {
  it('sem quadro medido não mostra número nenhum', () => {
    assert.equal(measure(), null);
  });
  it('quadros de 1/60 s dão 60 FPS; de 1/30 s dão 30 FPS', () => {
    assert.equal(measure(...Array(30).fill(1000 / 60)).fps, 60);
    assert.equal(measure(...Array(15).fill(1000 / 30)).fps, 30);
  });
  it('guarda o pior quadro e conta os lentos', () => {
    const s = measure(16, 16, 80, 16, 40);
    assert.equal(s.worstMs, 80);
    assert.equal(s.slowFrames, 2);
    assert.ok(Math.abs(s.avgMs - 33.6) < 1e-9);
    assert.equal(s.fps, 30);
  });
  it('ignora tempos inválidos', () => {
    assert.equal(measure(0, -5, NaN, Infinity), null);
    assert.equal(measure(NaN, 20).fps, 50);
  });
  it('cor por faixa: bom, atenção, ruim', () => {
    assert.equal(P.perfLevel(60), 'good');
    assert.equal(P.perfLevel(50), 'good');
    assert.equal(P.perfLevel(45), 'warn');
    assert.equal(P.perfLevel(29), 'bad');
  });
});

describe('ligação no jogo', () => {
  const meter = read('src/game/perf/PerfMeter.tsx');
  it('montado uma vez no layout raiz', () => {
    assert.equal(read('src/app/_layout.tsx').split('<PerfMeter />').length, 2);
  });
  it('desligado de fábrica, salvo no aparelho e ligado em Opções', () => {
    const s = read('src/game/state/settingsState.ts');
    assert.match(s, /showPerf: false, /);
    assert.match(s, /showPerf: d\.showPerf === true/);
    assert.match(read('src/screens/OptionsScreen.tsx'), /value=\{settings\.showPerf\} onValueChange=\{setShowPerf\}/);
  });
  it('desligado não roda laço; ligado limpa o rAF e o listener, e não segura o toque', () => {
    assert.match(meter, /settings\.showPerf \? <PerfReadout \/> : null/);
    assert.match(meter, /cancelAnimationFrame\(frame\)/);
    assert.match(meter, /sub\.remove\(\)/);
    assert.match(meter, /pointerEvents="none"/);
  });
});
