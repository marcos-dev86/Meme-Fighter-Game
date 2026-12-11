/**
 * Cobertura de i18n da história: todo texto das campanhas (missões, dicas, capítulos, falas, NPCs, escolhas) existe em
 * pt + en, es, fr, ja; as tabelas geradas em src/game/story/texts estão em dia com tools/story-i18n; trStory() traduz na
 * hora de exibir sem alterar o texto-base; e as telas usam trStory. `node tests/unit/i18n/cobertura-historia.test.mjs`
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const root = new URL('../../..', import.meta.url).pathname;
const { collect } = require('../../../tools/extract-story-texts.cjs');
const { CAMPAIGNS } = require('../../../src/game/story/campaigns/registry.ts');
const { STORY_TEXTS, trStoryIn, trStoryLines, registerStoryTexts } = require('../../../src/game/story/storyText.ts');

const IDS = Object.keys(CAMPAIGNS);
const LANGS = ['en', 'es', 'fr', 'ja'];
const CJK = /[぀-ヿ一-鿿]/;

describe('cobertura das campanhas (pt, en, es, fr, ja)', () => {
  it('são 16 campanhas', () => assert.equal(IDS.length, 16));
  for (const id of IDS) {
    it(`${id}: todo texto tem en, es, fr e ja`, () => {
      const need = collect(id);
      assert.ok(need.length > 0, 'campanha sem textos?');
      const missing = need.filter((s) => !Object.prototype.hasOwnProperty.call(STORY_TEXTS, s));
      assert.deepEqual(missing.slice(0, 3), [], `${id}: faltam ${missing.length} traduções`);
      for (const s of need) {
        const v = STORY_TEXTS[s];
        assert.equal(v.length, 4, `${id}: tupla errada para ${JSON.stringify(s)}`);
        v.forEach((x, i) => assert.ok(typeof x === 'string' && x.trim() !== '', `${id}: ${LANGS[i]} vazio para ${JSON.stringify(s)}`));
        assert.ok(CJK.test(v[3]), `${id}: ja sem escrita japonesa para ${JSON.stringify(s)}`);
        assert.ok(v.every((x) => !/[—–]/.test(x)), `${id}: travessão em ${JSON.stringify(s)}`);
        if (/\{/.test(s)) assert.ok(v.every((x) => /\{/.test(x)), `${id}: marcador {…} perdido em ${JSON.stringify(s)}`);
      }
    });
  }
});

describe('tabelas geradas em dia com tools/story-i18n', () => {
  it('cada chave dos JSON está em STORY_TEXTS com o mesmo valor', () => {
    const dir = path.join(root, 'tools/story-i18n');
    let n = 0;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
      const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      for (const [k, v] of Object.entries(data)) {
        assert.deepEqual(STORY_TEXTS[k], v, `${f}: ${JSON.stringify(k)} diferente de src/game/story/texts (rode node tools/build-story-texts.cjs)`);
        n++;
      }
    }
    assert.ok(n > 0);
  });
});

describe('trStory: tradução no momento de exibir', () => {
  const sample = Object.keys(STORY_TEXTS).find((k) => k.length > 12);
  it('pt devolve o texto original', () => assert.equal(trStoryIn(sample, 'pt'), sample));
  it('en/es/fr/ja devolvem a coluna certa', () => {
    LANGS.forEach((l, i) => assert.equal(trStoryIn(sample, l), STORY_TEXTS[sample][i]));
  });
  it('texto sem tradução, vazio ou idioma desconhecido volta igual', () => {
    assert.equal(trStoryIn('texto inexistente xyz', 'en'), 'texto inexistente xyz');
    assert.equal(trStoryIn('', 'en'), '');
    assert.equal(trStoryIn(sample, 'de'), sample);
  });
  it('não confunde com propriedades do Object (constructor, toString)', () => {
    assert.equal(trStoryIn('constructor', 'en'), 'constructor');
    assert.equal(trStoryIn('toString', 'ja'), 'toString');
  });
  it('não altera a tabela nem o texto-base', () => {
    const before = JSON.stringify(STORY_TEXTS[sample]);
    trStoryIn(sample, 'fr');
    assert.equal(JSON.stringify(STORY_TEXTS[sample]), before);
  });
  it('trStoryLines traduz cada linha separadamente', () => {
    const a = sample;
    assert.equal(trStoryLines(`${a}\nlinha sem tabela`), `${trStoryIn(a, 'pt')}\nlinha sem tabela`);
  });
  it('registerStoryTexts acrescenta uma fonte futura e pode ser removida', () => {
    const off = registerStoryTexts({ 'fala de teste do jogo-base': ['test en', 'test es', 'test fr', 'テスト'] });
    assert.equal(trStoryIn('fala de teste do jogo-base', 'en'), 'test en');
    assert.equal(trStoryIn('fala de teste do jogo-base', 'ja'), 'テスト');
    off();
    assert.equal(trStoryIn('fala de teste do jogo-base', 'en'), 'fala de teste do jogo-base');
  });
});

describe('as telas usam trStory nos pontos reais de exibição', () => {
  const src = (p) => fs.readFileSync(path.join(root, p), 'utf8');
  const cases = [
    ['src/game/world/MissionHud.tsx', ['trStory(mission.title)', 'trStory(mission.hint)']],
    ['src/screens/MissionsScreen.tsx', ['trStory(def.title)', 'trStory(hint)', 'trStory(ch.name)']],
    ['src/game/dialogue/DialogueOverlay.tsx', ['trStory(line)', 'trStory(npc.name)', 'trStory(npc.role)']],
    ['src/game/dialogue/ChoiceOverlay.tsx', ['trStory(lines[idx])', 'trStory(o.label)', 'trStory(npc.name)']],
    ['src/game/dialogue/QuestOfferPrompt.tsx', ['trStoryLines(title)']],
    ['src/game/world/CasinoInterior.tsx', ['trStory(nearbyNpc.name)']],
    ['src/screens/WorldScreen.tsx', ['trStory(def.title)', 'trStory(next)']],
  ];
  for (const [file, needles] of cases) {
    it(file, () => {
      const s = src(file);
      for (const n of needles) assert.ok(s.includes(n), `${file} não usa ${n}`);
    });
  }
});
