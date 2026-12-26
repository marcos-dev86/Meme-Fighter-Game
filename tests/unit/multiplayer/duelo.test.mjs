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
const last = (log, to) => log.filter((x) => x.startsWith(`${to}:`)).at(-1);
const room = (s, ...guests) => guests.forEach((g) => (s.d.handle('a', 'invite', g), s.d.handle(g, 'accept', 'a')));
const ready = (s, ...ids) => ids.forEach((id) => s.d.handle(id, 'ready'));

describe('sala de batalha', () => {
  it('só começa quando todos ficam prontos, e sem dano entre parceiros', () => {
    const s = setup();
    room(s, 'b', 'c'); // times: [a, c] x [b]
    ready(s, 'a', 'b');
    assert.equal(s.d.rule('a', 'b'), 'open');
    ready(s, 'c');
    assert.equal(last(s.log, 'c'), 'c:start');
    assert.equal(s.d.rule('a', 'c'), 'blocked');
    assert.equal(s.d.rule('a', 'b'), 'duel');
    assert.equal(s.d.rule('z', 'a'), 'blocked');
    s.d.handle('b', 'lost');
    assert.deepEqual(s.log.slice(-3), ['b:lost', 'a:won', 'c:won']);
  });
  it('só o líder move e expulsa; mudança de time desfaz o "pronto"', () => {
    const s = setup();
    room(s, 'b', 'c');
    ready(s, 'a', 'b');
    s.d.handle('b', 'kick', 'c');
    s.d.handle('b', 'switch', 'c');
    assert.equal(s.log.filter((x) => /kicked/.test(x)).length, 0);
    s.d.handle('a', 'switch', 'c');
    ready(s, 'c');
    assert.equal(s.log.filter((x) => /start/.test(x)).length, 0);
    s.d.handle('a', 'kick', 'c');
    assert.ok(s.log.includes('c:kicked'));
  });
  it('convite recusado, expirado e líder que sai', () => {
    const s = setup();
    s.d.handle('a', 'invite', 'b');
    s.d.handle('b', 'decline', 'a');
    assert.ok(s.log.includes('a:declined'));
    s.d.handle('a', 'invite', 'b');
    s.wait(INVITE_MS + 1);
    s.d.tick();
    s.d.handle('b', 'accept', 'a');
    assert.ok(s.log.includes('b:expired'));
    room(s, 'c');
    s.d.handle('a', 'leave');
    s.d.handle('c', 'invite', 'b'); // c virou líder
    assert.equal(last(s.log, 'b'), 'b:invite');
  });
});
