/**
 * Tela de vitória enxuta: os prêmios chegam estruturados (moedas, XP, diamantes, achados, lutadores liberados)
 * e a tela os mostra em fichas curtas, sem uma linha de texto por prêmio.
 * `node tests/unit/combate/vitoria-enxuta.test.mjs`
 */
import { createRequire } from 'node:module';
import Module from 'node:module';
import fs from 'node:fs';
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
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
const BM = require('../../../src/game/battle/battleModes.ts');
const PS = require('../../../src/game/state/playerState.ts');
const SX = require('../../../src/game/state/saveExt.ts');
const Q = require('../../../src/game/state/questState.ts');
const { BOSSES } = require('../../../src/game/state/bossState.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const reset = () => { PS.resetPlayerState(); SX.resetExts(); Q.resetQuestState('dogge'); };

beforeEach(reset);

describe('prêmios estruturados', () => {
  it('chefe: devolve moedas, XP, diamantes e lutadores liberados em campos próprios', () => {
    const boss = BOSSES.find((b) => b.id === 'boss_chill');
    const s = BM.resolveSetup({ bossId: boss.id });
    const c0 = PS.getCoins();
    const g = BM.grantVictory(s, 1, false); // sem "sem um arranhão": essa conquista paga prêmio à parte
    assert.equal(g.coins, boss.reward.coins);
    assert.equal(g.xp, boss.reward.xp);
    assert.equal(PS.getCoins(), c0 + g.coins);
    assert.ok(Number.isInteger(g.gems) && g.gems >= 0);
    assert.ok(Array.isArray(g.unlocks) && g.unlocks.every((n) => typeof n === 'string' && n.length > 0));
  });
  it('as linhas de texto só guardam o que foi achado (nada de diamante nem aviso de lutador)', () => {
    const boss = BOSSES.find((b) => b.reward.items && Object.keys(b.reward.items).length) ?? BOSSES[0];
    const g = BM.grantVictory(BM.resolveSetup({ bossId: boss.id }), 1);
    for (const l of g.lines) assert.doesNotMatch(l, /💎|Diamond Meme|Lutador liberado/);
    if (boss.reward.items) assert.ok(g.lines.length >= Object.keys(boss.reward.items).length);
  });
  it('revanche do mesmo chefe: prêmio pequeno e sem diamante repetido', () => {
    const s = BM.resolveSetup({ bossId: 'boss_chill' });
    const first = BM.grantVictory(s, 1);
    const again = BM.grantVictory(s, 1);
    assert.ok(again.coins < first.coins);
    assert.equal(again.gems, 0);
    assert.deepEqual(again.lines, []);
  });
  it('andar da torre: diamantes só no andar novo', () => {
    const s = BM.resolveSetup({ tower: '1' });
    const g1 = BM.grantVictory(s, 1);
    const g2 = BM.grantVictory(s, 1);
    assert.ok(g1.coins > 0 && g1.xp > 0);
    assert.equal(g2.gems, 0);
  });
});

describe('ligação na tela de vitória', () => {
  const b = read('src/screens/BattleScreen.tsx');
  const chips = read('src/game/ui/RewardChips.tsx');
  it('chefe, torre e rival mostram as fichas, uma vez, com o nome do chefe logo abaixo do título', () => {
    assert.match(b, /<RewardChips coins=\{granted\.coins\} xp=\{granted\.xp\} loot=\{granted\.lines\} unlocks=\{granted\.unlocks\}/);
    assert.match(b, /testID="boss-victory-name"/);
    assert.doesNotMatch(b, /boss_defeated|CHEFE DERROTADO/);
    assert.doesNotMatch(b, /granted\.lines\.map/);
  });
  it('luta da história e versus usam as mesmas fichas', () => {
    assert.match(b, /<RewardChips coins=\{questReward\}/);
    assert.match(b, /<FloatingGain amount=\{versusGain\} testID="versus-diamonds" \/>/);
    assert.match(b, /<FloatingGain amount=\{granted\.gems\} testID="versus-diamonds" \/>/);
    assert.doesNotMatch(b, /Diamond Meme<\/Text>/);
  });
  it('as fichas têm ids para teste e o selo do lutador novo mostra só o nome', () => {
    for (const id of ['reward-coins', 'reward-xp', 'reward-loot', 'reward-unlock']) assert.ok(chips.includes(`testID="${id}"`), id);
    assert.ok(!chips.includes('victory_new_fighter') && !chips.includes('victory_unlock_hint'));
  });
  it('os diamantes aparecem como um "+N" flutuando com o ícone, sem texto de explicação', () => {
    const f = read('src/game/ui/FloatingGain.tsx');
    assert.ok(f.includes('GameIcon') && f.includes('`+${amount}`'));
    assert.ok(!/Diamond Meme/i.test(f));
  });
  it('sem prêmio nenhum a ficha não desenha nada', () => {
    assert.match(chips, /return null/);
  });
  it('as strings da vitória antiga não existem mais', () => {
    assert.ok(!fs.existsSync(new URL('../../../src/game/i18n/stringsVitoria.ts', import.meta.url)));
  });
});
