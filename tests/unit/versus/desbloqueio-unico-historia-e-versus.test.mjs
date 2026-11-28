/**
 * Alterações extras 02: o desbloqueio de personagens é UM só (rosterState): liberar na história (chefe ou Torre, em qualquer
 * campanha), depois comprar com diamantes; comprado vale no Versus e no modo história. AsyncStorage EM MEMÓRIA (nenhum save real).
 *   node tests/unit/versus/desbloqueio-unico-historia-e-versus.test.mjs
 */
import { createRequire } from 'node:module';
import Module from 'node:module';
import fs from 'node:fs';
import { describe, it } from 'node:test';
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
const R = require('../../../src/game/state/rosterState.ts');
const A = require('../../../src/game/account/accountState.ts');
const CH = require('../../../src/game/story/characters.ts');
const { STRINGS_EXTRAS01 } = require('../../../src/game/i18n/stringsExtras01.ts');
const { STRINGS_CAMPANHAS } = require('../../../src/game/i18n/stringsCampanhas.ts');

const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];

describe('um único desbloqueio para história e Versus', () => {
  it('todo personagem da história tem regra no elenco (padrão, chefe ou Torre)', () => {
    for (const id of Object.keys(CH.STORY_CHARACTERS)) assert.ok(R.ROSTER.some((r) => r.key === id), id);
  });
  it('o Gadigago já vem liberado (regra padrão) e o Orc só é liberado pela Torre andar 10', () => {
    assert.equal(R.isFighterUnlocked('gadigago'), true);
    assert.equal(R.isFighterUnlocked('orc'), false);
    assert.equal(R.isFighterEarned('orc'), false);
    assert.deepEqual(R.unlockByEvent({ floor: 10 }), ['orc']);
    assert.equal(R.isFighterEarned('orc'), true);
    assert.equal(R.isFighterUnlocked('orc'), false, 'liberado não é comprado');
  });
  it('terminar a história de um personagem não libera ninguém sozinho (qualquer campanha usa o mesmo caminho)', () => {
    for (const c of Object.values(CH.STORY_CHARACTERS)) assert.deepEqual(c.unlocks ?? [], []);
  });
  it('comprar o Orc gasta os diamantes e libera no Versus e no modo história ao mesmo tempo (mesma lista)', () => {
    A.grantDiamonds(500);
    const before = A.getDiamonds();
    const price = require('../../../src/game/state/rosterPricing.ts').fighterPrice('orc');
    assert.deepEqual(R.buyFighter('orc'), { ok: true, price });
    assert.equal(A.getDiamonds(), before - price);
    assert.equal(R.isFighterUnlocked('orc'), true);
    assert.ok(R.getUnlockedFighters().includes('orc'), 'o seletor do Versus e o do Criar mundo leem esta lista');
    assert.deepEqual(R.buyFighter('orc'), { ok: false, reason: 'owned' });
  });
  it('não compra o que a história ainda não liberou, nem sem diamantes', () => {
    assert.deepEqual(R.buyFighter('soldier'), { ok: false, reason: 'not_earned' });
    R.unlockByEvent({ boss: 'boss_camp' });
    const have = A.getDiamonds();
    A.spendDiamonds(have);
    assert.deepEqual(R.buyFighter('soldier'), { ok: false, reason: 'poor' });
    assert.equal(R.isFighterUnlocked('soldier'), false);
  });
});

describe('contas antigas', () => {
  it('quem tinha Gadigago e Orc pelo perfil antigo passa a ter os dois LIBERADOS para compra, sem perder nada', async () => {
    store.clear();
    store.set('meme_fighter_profile_v1', JSON.stringify({ unlocked: ['dogge', 'gadigago', 'orc'] }));
    // módulo novo (estado limpo) para simular a abertura do app
    for (const k of Object.keys(require.cache)) if (/state[\\/]rosterState\.ts$/.test(k)) delete require.cache[k];
    const R2 = require('../../../src/game/state/rosterState.ts');
    await R2.ensureRosterLoaded();
    assert.equal(R2.isFighterEarned('orc'), true);
    assert.equal(R2.isFighterEarned('gadigago'), true);
    assert.equal(R2.isFighterUnlocked('gadigago'), true);
    assert.equal(R2.isFighterUnlocked('orc'), false, 'não é entregue de graça');
    assert.ok(JSON.parse(store.get('meme_fighter_roster_v1')).earned.includes('orc'), 'a migração é gravada');
  });
  it('perfil ilegível ou com ids desconhecidos é ignorado', async () => {
    store.clear();
    store.set('meme_fighter_profile_v1', '{ não é json');
    for (const k of Object.keys(require.cache)) if (/state[\\/]rosterState\.ts$/.test(k)) delete require.cache[k];
    const R3 = require('../../../src/game/state/rosterState.ts');
    await R3.ensureRosterLoaded();
    assert.equal(R3.isFighterEarned('orc'), false);
    store.set('meme_fighter_profile_v1', JSON.stringify({ unlocked: ['nao_existe'] }));
    for (const k of Object.keys(require.cache)) if (/state[\\/]rosterState\.ts$/.test(k)) delete require.cache[k];
    const R4 = require('../../../src/game/state/rosterState.ts');
    await R4.ensureRosterLoaded();
    assert.deepEqual(R4.getEarnedFighters().sort(), ['dogge', 'gadigago']);
  });
});

describe('telas e textos', () => {
  it('o Criar mundo usa o elenco (useRoster, useRosterEarned, compra) e não o perfil antigo', () => {
    const src = read('src/screens/SaveSlotsScreen.tsx');
    for (const w of ['useRoster()', 'useRosterEarned()', 'buyFighter', 'fighterPrice', 'earned=', 'priceOf=', 'onBuy=']) assert.ok(src.includes(w), w);
    assert.ok(!/profileState|useUnlockedCharacters/.test(src));
  });
  it('o painel diz como liberar: chefe, Torre ou preço, em vez do aviso antigo sobre a história do Dogge', () => {
    const src = read('src/game/menu/CharacterInfoPanel.tsx');
    for (const w of ['char_unlock_boss', 'char_unlock_tower', 'char_unlock_buy', 'character-unlock-hint']) assert.ok(src.includes(w), w);
    for (const l of LANGS) assert.equal(STRINGS_CAMPANHAS[l].char_unlock_hint, undefined, `${l}: aviso antigo removido`);
  });
  it('os 3 textos novos existem nos 5 idiomas com os marcadores certos, sem travessão', () => {
    for (const l of LANGS) {
      const x = STRINGS_EXTRAS01[l];
      assert.ok(x.char_unlock_boss.includes('{boss}'), l);
      assert.ok(x.char_unlock_tower.includes('{floor}'), l);
      assert.ok(x.char_unlock_buy.includes('{price}'), l);
      for (const k of ['char_unlock_boss', 'char_unlock_tower', 'char_unlock_buy']) assert.ok(!/[–—]/.test(x[k]), `${l}.${k}`);
    }
  });
});
