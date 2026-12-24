/** Núcleo do host: limite, reconexão, ações sem perda nem repetição. `node tests/unit/multiplayer/host.test.mjs` */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const { createHost, createOutbox, interpolate } = require('../../../src/game/net/hostCore.ts');

describe('host como mini servidor', () => {
  it('aceita 4 convidados, recusa o 5º e libera a vaga na saída', () => {
    const h = createHost('host', () => {});
    for (const id of ['a', 'b', 'c', 'd']) assert.equal(h.join(id, id).ok, true);
    assert.deepEqual(h.join('e', 'e'), { ok: false, reason: 'full' });
    h.leave('a');
    assert.equal(h.join('e', 'e').ok, true);
    assert.deepEqual(h.join('a', 'a'), { ok: false, reason: 'full' });
    assert.deepEqual(h.join('b', 'errado'), { ok: false, reason: 'denied' });
  });

  it('com pacote perdido, repetido e fora de ordem, cada golpe vale uma vez', () => {
    const feitos = [];
    const h = createHost('host', (_, a) => feitos.push(a.kind));
    h.join('a', 's');
    const out = createOutbox();
    const um = out.push('soco');
    const dois = out.push('chute');
    h.receive('a', dois); // o primeiro se perdeu
    assert.deepEqual(feitos, []);
    for (const a of [um, um, dois, um]) out.ack(h.receive('a', a));
    assert.deepEqual(feitos, ['soco', 'chute']);
    assert.equal(out.pending().length, 0);
  });

  it('reconecta continuando a numeração, mesmo se o app reiniciou', () => {
    const feitos = [];
    const h = createHost('host', (_, a) => feitos.push(a.kind));
    h.join('a', 's');
    h.receive('a', createOutbox().push('soco'));
    h.leave('a');
    const volta = h.join('a', 's');
    const novo = createOutbox();
    novo.resume(volta.lastSeq);
    h.receive('a', novo.push('chute'));
    assert.deepEqual(feitos, ['soco', 'chute']);
  });

  it('suaviza o movimento entre duas atualizações', () => {
    assert.deepEqual(interpolate([{ x: 0, y: 0, t: 0 }, { x: 10, y: 20, t: 100 }], 50), { x: 5, y: 10, t: 50 });
  });
});
