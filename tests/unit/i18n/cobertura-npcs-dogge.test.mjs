/**
 * Cobertura de tradução dos NPCs e das escolhas do Dogge: nome, papel e falas de todo NPC do mundo e rótulos, introdução e
 * resultado de cada escolha da história têm en, es, fr e ja (tools/story-i18n/dogge*.json). Também confere que o nome
 * traduzido do NPC é o mesmo que aparece nas dicas das missões.
 * `node tests/unit/i18n/cobertura-npcs-dogge.test.mjs`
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
const { NPCS } = require('../../../src/game/world/npcs.ts');
const { STORY_CHOICES } = require('../../../src/game/story/storyChoices.ts');
const { DOGGE_MISSIONS } = require('../../../src/game/story/missionsDogge.ts');
const { STORY_TEXTS, trStoryIn } = require('../../../src/game/story/storyText.ts');

const CJK = /[぀-ヿ一-鿿]/;
const TEMOS_LETRA = /\p{L}/u;
const NOME_PROPRIO = /^\p{Lu}[\p{L}.’'-]*( \p{Lu}[\p{L}.’'-]*)?$/u;
const nums = (s) => (s.match(/\d+/g) || []).join(',');
const marks = (s) => (s.match(/\{[^}]*\}/g) || []).join('');

const ARQ = ['dogge.json', 'dogge.2.json', 'dogge.3.json'];
const PROPRIOS = new Set(ARQ.flatMap((f) => Object.keys(JSON.parse(fs.readFileSync(new URL(`../../../tools/story-i18n/${f}`, import.meta.url), 'utf8')))));

const precisam = new Set();
const add = (s) => { if (typeof s === 'string' && s.trim()) precisam.add(s); };
const walk = (o, d = 0) => {
  if (d > 6 || o == null) return;
  if (typeof o === 'string') { add(o); return; }
  if (Array.isArray(o)) { o.forEach((x) => walk(x, d + 1)); return; }
  if (typeof o === 'object') for (const [k, v] of Object.entries(o)) {
    if (['id', 'sprite', 'portrait', 'kind', 'npcId', 'color', 'tint', 'facing', 'shop', 'spriteKey'].includes(k)) continue;
    walk(v, d + 1);
  }
};
for (const n of Object.values(NPCS)) for (const k of ['name', 'role', 'dialogue', 'lines', 'greeting', 'after']) walk(n[k]);
for (const c of STORY_CHOICES) { add(c.intro); for (const o of c.options) { add(o.label); walk(o.lines); } }
const TEXTOS = [...precisam];

describe('NPCs e escolhas do Dogge traduzidos', () => {
  it('há NPCs e escolhas para conferir', () => {
    assert.ok(Object.keys(NPCS).length >= 60, String(Object.keys(NPCS).length));
    assert.ok(STORY_CHOICES.length >= 10);
    assert.ok(TEXTOS.length >= 300, String(TEXTOS.length));
  });
  it('nenhum texto de NPC ou de escolha ficou sem tradução', () => {
    const faltam = TEXTOS.filter((t) => !STORY_TEXTS[t]);
    assert.deepEqual(faltam, []);
  });
  it('en, es, fr e ja preenchidos; ja em escrita japonesa', () => {
    for (const t of TEXTOS) {
      const v = STORY_TEXTS[t];
      assert.equal(v.length, 4, t);
      v.forEach((x, i) => assert.ok(typeof x === 'string' && x.trim() !== '', `vazio [${i}]: ${t}`));
      if (TEMOS_LETRA.test(t)) assert.ok(CJK.test(v[3]), `ja sem escrita japonesa: ${t}`);
    }
  });
  it('números, marcadores {…} e travessões dos textos escritos para o Dogge', () => {
    for (const t of TEXTOS) {
      if (!PROPRIOS.has(t)) continue;
      for (const x of STORY_TEXTS[t]) {
        assert.equal(nums(x), nums(t), `números diferentes: ${t} | ${x}`);
        assert.equal(marks(x), marks(t), `marcador diferente: ${t}`);
        assert.ok(!/[—–]/.test(x), `travessão: ${x}`);
      }
    }
  });
  it('só nomes próprios ficam iguais ao português em en; ja nunca fica igual', () => {
    for (const t of TEXTOS) {
      if (!TEMOS_LETRA.test(t)) continue;
      const v = STORY_TEXTS[t];
      if (!NOME_PROPRIO.test(t)) assert.notEqual(v[0], t, `en igual ao pt: ${t}`);
      assert.notEqual(v[3], t, `ja igual ao pt: ${t}`);
    }
  });
  it('trStoryIn em português devolve o texto original', () => {
    for (const t of TEXTOS.slice(0, 60)) assert.equal(trStoryIn(t, 'pt'), t);
  });
  it('o nome do NPC é o mesmo nas dicas das missões (mesma grafia em cada idioma)', () => {
    const dicas = new Set();
    for (const m of DOGGE_MISSIONS) {
      dicas.add(m.hint);
      for (const st of m.objective?.steps ?? []) dicas.add(st.hint);
    }
    const nomes = [...new Set(Object.values(NPCS).map((n) => n.name))].filter((n) => /^\p{Lu}[\p{L}]+$/u.test(n) && STORY_TEXTS[n]);
    let conferidos = 0;
    for (const nome of nomes) {
      const re = new RegExp(`(^|[^\\p{L}])(?<!de )${nome}([^\\p{L}]|$)`, 'u');
      const v = STORY_TEXTS[nome];
      for (const d of dicas) {
        if (!d || !re.test(d) || !STORY_TEXTS[d]) continue;
        const h = STORY_TEXTS[d];
        // en, es e fr mantêm a grafia; ja usa o nome em katakana
        for (const i of [0, 1, 2]) if (v[i] === nome) assert.ok(h[i].includes(nome), `${nome} sumiu da dica (${['en', 'es', 'fr'][i]}): ${d}`);
        assert.ok(h[3].includes(v[3]), `${nome} (${v[3]}) diferente na dica em ja: ${h[3]}`);
        conferidos++;
      }
    }
    assert.ok(conferidos >= 20, `poucos cruzamentos: ${conferidos}`);
  });
  it('os arquivos dogge.json, dogge.2.json e dogge.3.json batem com as tabelas geradas', () => {
    for (const f of ARQ) {
      const j = JSON.parse(fs.readFileSync(new URL(`../../../tools/story-i18n/${f}`, import.meta.url), 'utf8'));
      for (const [k, v] of Object.entries(j)) assert.deepEqual(STORY_TEXTS[k], v, `${f}: ${k}`);
    }
  });
});
