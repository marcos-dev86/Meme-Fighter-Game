/**
 * Cobertura de tradução da campanha base do Dogge: todo texto de missão mostrado ao jogador (capítulo, título, dica, falas
 * da missão e dos passos da cadeia) tem en, es, fr e ja em tools/story-i18n/dogge.json e dogge.2.json.
 * `node tests/unit/i18n/cobertura-dogge.test.mjs`
 */
import { createRequire } from 'node:module';
import Module from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub() });
const AS = { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} };
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (/^(react-native|expo|@expo|react-native-)/.test(req)) return stub();
  if (req === '@react-native-async-storage/async-storage') return { __esModule: true, default: AS };
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const { DOGGE_MISSIONS } = require('../../../src/game/story/missionsDogge.ts');
const { STORY_TEXTS, trStoryIn } = require('../../../src/game/story/storyText.ts');

const LANGS = ['en', 'es', 'fr', 'ja'];
const CJK = /[぀-ヿ一-鿿]/;
const TEMOS_LETRA = /\p{L}/u;
const nums = (s) => (s.match(/\d+/g) || []).join(',');
const marks = (s) => (s.match(/\{[^}]*\}/g) || []).join('');

function textosDasMissoes() {
  const out = new Set();
  const add = (s) => { if (typeof s === 'string' && s.trim()) out.add(s); };
  for (const m of DOGGE_MISSIONS) {
    add(m.title); add(m.hint); add(m.chapter);
    if (m.dialogue) for (const v of Object.values(m.dialogue)) (Array.isArray(v) ? v : [v]).forEach(add);
    const o = m.objective ?? {};
    add(o.hint);
    for (const st of o.steps ?? []) { add(st.hint); (st.lines ?? []).forEach(add); }
  }
  return [...out];
}

const TEXTOS = textosDasMissoes();

const PROPRIOS = new Set(['dogge.json', 'dogge.2.json'].flatMap((f) =>
  Object.keys(JSON.parse(fs.readFileSync(new URL(`../../../tools/story-i18n/${f}`, import.meta.url), 'utf8')))));
const NOMES_IGUAIS = new Set(['Meme Fighter']);

describe('campanha base do Dogge: textos das missões traduzidos', () => {
  it('há textos para cobrir (as 124 missões)', () => {
    assert.equal(DOGGE_MISSIONS.length, 124);
    assert.ok(TEXTOS.length > 500, String(TEXTOS.length));
  });
  it('nenhum texto de missão fica sem tradução', () => {
    const faltam = TEXTOS.filter((t) => !STORY_TEXTS[t]);
    assert.deepEqual(faltam, []);
  });
  it('cada texto tem en, es, fr e ja preenchidos', () => {
    for (const t of TEXTOS) {
      const v = STORY_TEXTS[t];
      assert.equal(v.length, 4, t);
      v.forEach((x, i) => assert.ok(typeof x === 'string' && x.trim() !== '', `${LANGS[i]} vazio: ${t}`));
    }
  });
  it('ja usa escrita japonesa; números e marcadores {…} batem com o original; sem travessão', () => {
    for (const t of TEXTOS) {
      const v = STORY_TEXTS[t];
      if (TEMOS_LETRA.test(t)) assert.ok(CJK.test(v[3]), `ja sem escrita japonesa: ${t}`);
      for (const x of v) {
        // textos herdados de outras campanhas (ex.: Poseidon) usam "1" no lugar de "uma"; só confere os escritos para o Dogge
        if (PROPRIOS.has(t)) assert.equal(nums(x), nums(t), `números diferentes: ${t} | ${x}`);
        assert.equal(marks(x), marks(t), `marcador diferente: ${t}`);
        assert.ok(!/[—–]/.test(x), `travessão: ${x}`);
      }
    }
  });
  it('en, es, fr e ja não são cópia do português (salvo "...", nomes e sinais)', () => {
    for (const t of TEXTOS) {
      if (!TEMOS_LETRA.test(t)) continue;
      const v = STORY_TEXTS[t];
      if (!NOMES_IGUAIS.has(t)) assert.notEqual(v[0], t, `en igual ao pt: ${t}`);
      assert.notEqual(v[3], t, `ja igual ao pt: ${t}`);
    }
  });
  it('as missões já existentes mantêm o texto em português como chave (trStoryIn pt devolve o original)', () => {
    for (const t of TEXTOS.slice(0, 40)) assert.equal(trStoryIn(t, 'pt'), t);
  });
  it('capítulos aparecem nos 5 idiomas', () => {
    const caps = [...new Set(DOGGE_MISSIONS.map((m) => m.chapter))];
    assert.ok(caps.length >= 8, caps.join());
    for (const c of caps) for (const l of ['en', 'es', 'fr', 'ja']) assert.notEqual(trStoryIn(c, l), c, `${l}: ${c}`);
  });
  it('os arquivos de tradução têm as mesmas chaves que as tabelas geradas', () => {
    for (const f of ['dogge.json', 'dogge.2.json']) {
      const j = JSON.parse(fs.readFileSync(new URL(`../../../tools/story-i18n/${f}`, import.meta.url), 'utf8'));
      for (const [k, v] of Object.entries(j)) assert.deepEqual(STORY_TEXTS[k], v, `${f}: ${k}`);
    }
  });
});
