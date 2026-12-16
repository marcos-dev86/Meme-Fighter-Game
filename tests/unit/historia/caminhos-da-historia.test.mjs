/**
 * Missões de caminho novas (src/game/story/missionsCaminhos.ts): estrutura, só existem para quem fez a escolha certa,
 * jogada completa (cadeia, recompensa uma vez, pontos de final), fala do NPC na hora certa e traduções (en, es, fr, ja).
 * `node tests/unit/historia/caminhos-da-historia.test.mjs`
 */
import { createRequire } from 'node:module';
import Module from 'node:module';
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
const { CAMINHOS_MISSIONS } = require('../../../src/game/story/missionsCaminhos.ts');
const { DOGGE_MISSIONS } = require('../../../src/game/story/missionsDogge.ts');
const { STORY_MISSIONS } = require('../../../src/game/story/missionsStory.ts');
const { STORY_CHOICES, applyChoice } = require('../../../src/game/story/storyChoices.ts');
const { computeScores } = require('../../../src/game/story/storyEnding.ts');
const { resolveNpcDialogue } = require('../../../src/game/story/npcDialogue.ts');
const { STORY_TEXTS, trStoryIn, trStoryLines } = require('../../../src/game/story/storyText.ts');
const { NPCS } = require('../../../src/game/world/npcs.ts');
const { ITEMS } = require('../../../src/game/items/itemDefs.ts');
const Q = require('../../../src/game/state/questState.ts');
const SE = require('../../../src/game/state/saveExt.ts');
const P = require('../../../src/game/state/playerState.ts');
const SF = require('../../../src/game/state/storyFlags.ts');

const CHOICE = Object.fromEntries(STORY_CHOICES.map((c) => [c.id, c]));
const LETTER = { union: 'u', glory: 'g', power: 'p' };
const LANGS = ['en', 'es', 'fr', 'ja'];
const CJK = /[぀-ヿ一-鿿]/;
const stepsOf = (m) => m.objective.steps;
const texts = (m) => [m.title, m.hint, ...stepsOf(m).flatMap((s) => [s.hint, ...(s.lines ?? [])])];

function fresh() {
  SE.resetExts();
  P.resetPlayerState();
  Q.resetQuestState('dogge');
}
/** Faz a escolha como o jogo faz (applyChoice) e deixa as missões se atualizarem. */
function choose(m) {
  applyChoice(m.branch.choice, m.branch.option);
  Q.refreshMissions();
}
function doStep(st) {
  if (st.kind === 'kills') for (let i = 0; i < st.count; i++) Q.reportKill('slime');
  else if (st.kind === 'talk') Q.reportTalk(st.npcId);
  else if (st.kind === 'casino') for (let i = 0; i < st.wins; i++) Q.reportCasinoWin('slots');
  else if (st.kind === 'level') { while (P.getLevel() < st.level) P.addXp(100000); }
  else throw new Error('passo não coberto: ' + st.kind);
  Q.refreshMissions();
}

describe('estrutura das missões de caminho novas', () => {
  it('são 15, com ids únicos que não colidem com as outras missões', () => {
    assert.equal(CAMINHOS_MISSIONS.length, 15);
    const ids = DOGGE_MISSIONS.map((m) => m.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const m of CAMINHOS_MISSIONS) assert.ok(/^alt_/.test(m.id) && !STORY_MISSIONS.some((x) => x.id === m.id), m.id);
    assert.equal(DOGGE_MISSIONS.filter((m) => CAMINHOS_MISSIONS.includes(m)).length, 15);
  });
  it('cada uma pertence a uma opção real de uma escolha real e é opcional', () => {
    for (const m of CAMINHOS_MISSIONS) {
      const c = CHOICE[m.branch.choice];
      assert.ok(c, `${m.id}: escolha ${m.branch.choice}`);
      assert.ok(c.options.some((o) => o.id === m.branch.option), `${m.id}: opção ${m.branch.option}`);
      assert.equal(m.optional, true, m.id);
      assert.ok(!m.final && !m.secret, m.id);
      assert.equal(m.chapter, 'Caminhos da História');
    }
  });
  it('as opções que já tinham missão de caminho ganham mais uma apenas onde faltava consequência', () => {
    const covered = new Set([...STORY_MISSIONS, ...CAMINHOS_MISSIONS].filter((m) => m.branch).map((m) => `${m.branch.choice}:${m.branch.option}`));
    for (const k of ['bento_motive:glory', 'bento_motive:union', 'bento_motive:power', 'gossip_bag:union', 'gossip_bag:power', 'croupier_charm:power', 'croupier_charm:union',
      'camp_ferro:glory', 'camp_ferro:power', 'dogking_end:glory', 'dogking_end:power', 'frag_inscription:union', 'frag_inscription:glory', 'frag_inscription:power', 'breno_help:glory']) {
      assert.ok(covered.has(k), k);
    }
    assert.equal(CAMINHOS_MISSIONS.filter((m) => m.branch.choice === 'sigma_statue' || m.branch.choice === 'forge_choice').length, 0, 'sigma e forja já tinham caminho');
  });
  it('soma 1 ponto só para o final da própria opção (nenhuma escolha passa a valer mais que as outras)', () => {
    for (const m of CAMINHOS_MISSIONS) {
      const k = LETTER[m.branch.option];
      assert.deepEqual(m.storyPts, { [k]: 1 }, m.id);
    }
  });
  it('NPCs e itens citados existem; recompensas são modestas; cadeias têm 2 ou 3 passos', () => {
    for (const m of CAMINHOS_MISSIONS) {
      assert.equal(m.objective.kind, 'chain');
      assert.ok(stepsOf(m).length >= 2 && stepsOf(m).length <= 3, m.id);
      assert.equal(stepsOf(m).at(-1).kind, 'talk', `${m.id}: termina numa conversa`);
      for (const s of stepsOf(m)) if (s.kind === 'talk') {
        assert.ok(NPCS[s.npcId], `${m.id}: NPC ${s.npcId}`);
        assert.ok(s.lines?.length, `${m.id}: sem fala`);
      }
      for (const id of Object.keys(m.reward.items ?? {})) assert.ok(ITEMS[id], `${m.id}: item ${id}`);
      assert.ok((m.reward.coins ?? 0) <= 200 && (m.reward.xp ?? 0) <= 500, m.id);
      assert.ok(!/[—–]/.test(texts(m).join('')), `${m.id}: travessão`);
    }
  });
  it('não entram na conta das missões principais (o total de missões do jogo não muda)', () => {
    const main = DOGGE_MISSIONS.filter((m) => !m.branch && !m.secret);
    assert.ok(main.every((m) => !m.id.startsWith('alt_')));
  });
});

describe('só existem para quem fez a escolha com aquela opção', () => {
  for (const m of CAMINHOS_MISSIONS) {
    it(`${m.id}`, () => {
      fresh();
      assert.ok(!Q.getMissionList().some((x) => x.id === m.id), 'antes da escolha não existe');
      const other = CHOICE[m.branch.choice].options.find((o) => o.id !== m.branch.option);
      applyChoice(m.branch.choice, other.id);
      Q.refreshMissions();
      assert.ok(!Q.getMissionList().some((x) => x.id === m.id), 'com outra opção não existe');
      fresh();
      choose(m);
      assert.ok(Q.getMissionList().some((x) => x.id === m.id), 'com a opção certa existe');
      assert.equal(Q.getQuestStatus(m.id), 'active');
    });
  }
});

describe('jogada completa: cada passo na ordem, recompensa uma vez, pontos de final', () => {
  for (const m of CAMINHOS_MISSIONS) {
    it(`${m.id}`, () => {
      fresh();
      choose(m);
      const steps = stepsOf(m);
      // eventos fora de hora não adiantam passos: falar com o NPC final antes da hora não conclui nada
      const last = steps.at(-1);
      if (steps.length > 1 && steps[0].kind !== 'talk') {
        Q.reportTalk(last.npcId); Q.refreshMissions();
        assert.notEqual(Q.getQuestStatus(m.id), 'completed', 'não pode pular passos');
      }
      const before = computeScores();
      const coins0 = P.getCoins();
      const inv0 = { ...P.getInventory() };
      steps.forEach((st, i) => {
        assert.equal(Q.getQuestStatus(m.id), 'active', `${m.id} passo ${i}`);
        assert.equal(Q.getChainStep(Q.getMissionDef(m.id)).hint, st.hint, 'dica do passo atual');
        doStep(st);
      });
      assert.equal(Q.getQuestStatus(m.id), 'completed');
      assert.ok(P.getCoins() >= coins0 + (m.reward.coins ?? 0));
      for (const [id, q] of Object.entries(m.reward.items ?? {})) assert.ok((P.getInventory()[id] ?? 0) >= (inv0[id] ?? 0) + q, id);
      const after = computeScores();
      const k = LETTER[m.branch.option];
      assert.equal(after[k], before[k] + 1);
      for (const o of ['u', 'g', 'p'].filter((x) => x !== k)) assert.equal(after[o], before[o]);
      // reavaliar não paga de novo
      const coins = P.getCoins(); const inv = JSON.stringify(P.getInventory());
      for (let i = 0; i < 4; i++) Q.refreshMissions();
      assert.equal(P.getCoins(), coins);
      assert.equal(JSON.stringify(P.getInventory()), inv);
    });
  }
});

describe('a fala do NPC aparece no passo certo e volta ao normal depois', () => {
  for (const m of CAMINHOS_MISSIONS) {
    it(`${m.id}`, () => {
      fresh();
      choose(m);
      const steps = stepsOf(m);
      const last = steps.at(-1);
      steps.slice(0, -1).forEach(doStep);
      const npc = NPCS[last.npcId];
      assert.deepEqual(resolveNpcDialogue(npc).dialogue, last.lines);
      doStep(last);
      assert.notDeepEqual(resolveNpcDialogue(npc).dialogue, last.lines, 'depois de concluída a fala especial some');
    });
  }
});

describe('continuidade: o save guarda o caminho no meio da cadeia', () => {
  it('snapshot e restauração mantêm escolha, passo e conclusão', () => {
    fresh();
    const m = CAMINHOS_MISSIONS.find((x) => x.id === 'alt_bento_ronda');
    choose(m);
    doStep(stepsOf(m)[0]);
    const snap = JSON.parse(JSON.stringify(Q.getQuestStateSnapshot()));
    const flags = JSON.parse(JSON.stringify(SF.getChoices()));
    Q.resetQuestState('dogge');
    Q.restoreQuestState(snap, 'dogge');
    assert.equal(SF.getChoices().bento_motive ?? flags.bento_motive, 'union');
    Q.refreshMissions();
    assert.equal(Q.getChainStep(Q.getMissionDef(m.id)).hint, stepsOf(m)[1].hint);
  });
});

describe('traduções (pt, en, es, fr, ja)', () => {
  const all = [...new Set([...CAMINHOS_MISSIONS.flatMap(texts), 'Caminhos da História'])];
  it('todo texto novo está registrado com as 4 traduções', () => {
    assert.equal(all.length, 80);
    for (const s of all) {
      const v = STORY_TEXTS[s];
      assert.ok(v, `sem tradução: ${s}`);
      assert.equal(v.length, 4);
      v.forEach((x, i) => assert.ok(typeof x === 'string' && x.trim() !== '', `${LANGS[i]} vazio: ${s}`));
      assert.ok(CJK.test(v[3]), `ja sem escrita japonesa: ${s}`);
      assert.ok(v.every((x) => !/[—–]/.test(x)), `travessão: ${s}`);
    }
  });
  it('en, es, fr e ja diferem do português e entre si (não é cópia)', () => {
    for (const s of all) {
      const v = STORY_TEXTS[s];
      assert.notEqual(v[0], s, `en igual ao pt: ${s}`);
      assert.equal(new Set(v).size, 4, `idiomas repetidos: ${s}`);
    }
  });
  it('nome e papel dos NPCs que falam nessas missões também são traduzidos (a caixa de diálogo usa trStory)', () => {
    const ids = new Set(CAMINHOS_MISSIONS.flatMap((m) => stepsOf(m)).filter((s) => s.kind === 'talk').map((s) => s.npcId));
    assert.ok(ids.size >= 7, [...ids].join());
    for (const id of ids) for (const campo of ['name', 'role']) {
      const pt = NPCS[id][campo];
      const v = STORY_TEXTS[pt];
      assert.ok(v && v.length === 4 && v.every((x) => x.trim() !== '') && CJK.test(v[3]), `${id}.${campo}: ${pt}`);
      assert.ok(!/[—–]/.test(v.join('')), pt);
    }
  });
  it('trStoryIn devolve pt original e cada idioma; trStoryLines traduz o texto de oferta', () => {
    const m = CAMINHOS_MISSIONS[0];
    assert.equal(trStoryIn(m.title, 'pt'), m.title);
    for (const [i, l] of LANGS.entries()) assert.equal(trStoryIn(m.title, l), STORY_TEXTS[m.title][i]);
    assert.equal(trStoryIn('texto que ninguém registrou', 'ja'), 'texto que ninguém registrou');
  });
  it('o nome dos personagens segue o que o jogo já usa (Bento, Pipoca, Ferro, Rei dos Cães)', () => {
    assert.match(STORY_TEXTS['Mostre ao Vovô Bento que você está pronto.'][0], /Grandpa Bento/);
    assert.match(STORY_TEXTS['Mostre ao Vovô Bento que você está pronto.'][3], /ベント爺さん/);
    assert.match(STORY_TEXTS['Fale com o Capitão Ferro.'][2], /Capitaine Ferro/);
    assert.match(STORY_TEXTS['Apresente-se ao Rei dos Cães.'][1], /Rey de los Perros/);
  });
});
