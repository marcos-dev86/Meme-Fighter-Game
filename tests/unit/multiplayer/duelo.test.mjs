/** Convite 1v1: aceitar, recusar, expirar, saída e intrusos. `node tests/unit/multiplayer/duelo.test.mjs` */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const { createDuels, INVITE_MS } = require('../../../src/game/net/duels.ts');

const setup = () => {
  const log = [];
  let t = 0;
  const d = createDuels((to, e) => log.push(`${to}:${e.ev}`), () => true, () => t);
  return { d, log, wait: (ms) => (t += ms) };
};
describe('duelos 1v1', () => {
  it('aceito: começa, bloqueia intrusos e termina com vencedor', () => {
    const { d, log } = setup();
    d.handle('a', 'invite', 'b');
    d.handle('c', 'accept', 'a'); // não foi convidado
    d.handle('b', 'accept', 'a');
    assert.deepEqual(log, ['b:invite', 'b:start', 'a:start']);
    assert.equal(d.rule('a', 'b'), 'duel');
    assert.equal(d.rule('c', 'a'), 'blocked');
    d.handle('b', 'lost', 'a');
    assert.deepEqual(log.slice(3), ['b:lost', 'a:won']);
    assert.equal(d.rule('c', 'a'), 'open');
  });
  it('recusado e expirado', () => {
    const { d, log, wait } = setup();
    d.handle('a', 'invite', 'b');
    d.handle('b', 'decline', 'a');
    d.handle('a', 'invite', 'b');
    wait(INVITE_MS + 1);
    d.tick();
    d.handle('b', 'accept', 'a');
    assert.deepEqual(log, ['b:invite', 'a:declined', 'b:invite', 'a:expired', 'b:expired']);
  });
  it('quem sai encerra o convite ou o duelo', () => {
    const { d, log } = setup();
    d.handle('a', 'invite', 'b');
    d.drop('a');
    d.handle('b', 'invite', 'c');
    d.handle('c', 'accept', 'b');
    d.drop('c');
    assert.deepEqual(log.filter((x) => /cancelled|won/.test(x)), ['b:cancelled', 'b:won']);
  });
});
