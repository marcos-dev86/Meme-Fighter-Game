/**
 * Lote 2 das campanhas: Soldier ("Inquérito na Legião Cinzenta") e Rei dos Cães ("A Coroa e a Matilha").
 * Cobre o que é específico delas: missões por caso/ato, secretas, NPCs novos, habilidades de Exploração, supremas (Veredito
 * Marcial e Chamado da Matilha), árvores e cutscenes. Os testes genéricos de estrutura rodam em campanhas-gadigago-e-orc.test.mjs.
 *   node tests/unit/historia/campanhas-soldier-e-dogking.test.mjs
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
const REG = require('../../../src/game/story/campaigns/registry.ts');
const SOL = require('../../../src/game/story/campaigns/soldier.ts');
const DK = require('../../../src/game/story/campaigns/dogking.ts');
const NPCS = require('../../../src/game/world/npcs.ts');
const WG = require('../../../src/game/world/worldGen.ts');
const CS = require('../../../src/game/story/cutscenes.ts');
const A = require('../../../src/game/story/abilities.ts');
const SUP = require('../../../src/game/battle/supremes.ts');
const SKI = require('../../../src/game/items/skills.ts');
const Q = require('../../../src/game/state/questState.ts');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');
const { STRINGS_CAMPANHAS } = require('../../../src/game/i18n/stringsCampanhas.ts');

const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];
const SOLID = new Set(['water', 'tree', 'rock', 'wall', 'lava', 'shop', 'house', 'cliff']);
const walkable = (x, y) => {
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) if (SOLID.has(WG.getWorldTile(x + ox, y + oy))) return false;
  return true;
};
const fighter = (k) => createFighter(k, 1);
const mainOf = (id) => REG.CAMPAIGNS[id].missions.filter((m) => !m.secret && !m.branch && !m.final);

describe('Soldier: Inquérito na Legião Cinzenta', () => {
  const camp = REG.CAMPAIGNS.soldier;
  it('tem 13 missões principais em 6 casos, mais as de caminho e 3 secretas', () => {
    assert.equal(mainOf('soldier').length, 13);
    const chapters = new Set(camp.missions.filter((m) => !m.secret).map((m) => m.chapter));
    assert.equal(chapters.size, 6);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    assert.equal(camp.endings.length, 3);
  });
  it('a trama segue a ordem: despensa, assinatura, Ilha dos Cães, atravessador, provas, ordem de calar, decisão', () => {
    const order = ['sol_despensa', 'sol_sparring', 'sol_pericia', 'sol_assinatura', 'sol_ilha', 'sol_ossos', 'sol_rei', 'sol_vulcao', 'sol_cassino', 'sol_atravessador', 'sol_provas', 'sol_calar', 'sol_decisao'];
    assert.deepEqual(mainOf('soldier').map((m) => m.id), order);
    for (let i = 1; i < order.length; i++) assert.deepEqual(camp.missions.find((m) => m.id === order[i]).requires, [order[i - 1]]);
  });
  it('a decisão abre dois caminhos: a Corte Marcial (duelo + final A ou B) e o arquivamento (final C)', () => {
    const c = camp.choices.find((x) => x.id === 'sol_decisao');
    assert.deepEqual(c.options.map((o) => o.id).sort(), ['calar', 'seguir']);
    assert.ok(c.options.find((o) => o.id === 'calar').flags.includes('sol_end_c'));
    const seguir = camp.missions.filter((m) => m.branch?.option === 'seguir').map((m) => m.id);
    assert.deepEqual(seguir, ['sol_tropa', 'sol_duelo', 'sol_final']);
    assert.deepEqual(camp.missions.filter((m) => m.branch?.option === 'calar').map((m) => m.id), ['sol_arquivado']);
    const fin = camp.choices.find((x) => x.id === 'sol_final');
    assert.equal(fin.afterMission, 'sol_duelo');
    assert.deepEqual(new Set(fin.options.flatMap((o) => o.flags)).has('sol_end_a') && new Set(fin.options.flatMap((o) => o.flags)).has('sol_end_b'), true);
  });
  it('o Major Cinzas é um NPC novo que só aparece na campanha (depois das provas) e fica num ponto andável', () => {
    assert.ok(NPCS.NPCS.major_cinzas);
    assert.deepEqual(camp.extraPlacements.map((p) => p.npcId), ['major_cinzas']);
    assert.equal(camp.extraPlacements[0].afterMission, 'sol_provas');
    assert.ok(walkable(SOL.SOLDIER_MAJOR_SPOT.x, SOL.SOLDIER_MAJOR_SPOT.y));
    const mine = NPCS.OUTDOOR_NPCS.filter((n) => n.npcId === 'major_cinzas');
    assert.ok(mine.length === 1 && mine.every((n) => n.campaign === 'soldier'), 'só existe no mundo do Soldier');
  });
  it('o Ninja testemunha é o Mercador Noturno, sempre ativo e com o sprite do Ninja', () => {
    assert.equal(camp.npcOverrides.mercador_noturno.fighterSprite, 'ninja');
    assert.ok(camp.alwaysActive.includes('mercador_noturno'));
  });
  it('as 3 secretas pedem uma missão principal, são descobertas por conversa e não são exigidas', () => {
    for (const m of camp.missions.filter((x) => x.secret)) {
      assert.equal(m.optional, true, m.id);
      assert.ok(m.requires?.length && m.discover?.talk, m.id);
      assert.ok(NPCS.NPCS[m.discover.talk], `${m.id}: NPC ${m.discover.talk}`);
    }
    assert.ok(!camp.missions.filter((m) => m.final).some((m) => m.requires.some((r) => r.startsWith('sol_sec'))));
  });
});

describe('Rei dos Cães: A Coroa e a Matilha', () => {
  const camp = REG.CAMPAIGNS.dogking;
  it('tem 16 missões principais em 6 atos (a final incluída), 3 secretas e 3 finais pela mesma escolha', () => {
    assert.equal(mainOf('dogking').length + camp.missions.filter((m) => m.final).length, 16);
    const chapters = new Set(camp.missions.filter((m) => !m.secret).map((m) => m.chapter));
    assert.equal(chapters.size, 6);
    assert.equal(camp.missions.filter((m) => m.secret).length, 3);
    const c = camp.choices[0];
    assert.equal(c.id, 'dk_final');
    assert.deepEqual(c.options.map((o) => o.id), ['convidar', 'presente', 'forca']);
    assert.equal(c.afterMission, 'dk_festa');
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
  });
  it('os atos têm de 2 a 4 missões principais, como pede o modelo de campanha', () => {
    const by = {};
    for (const m of camp.missions.filter((x) => !x.secret)) by[m.chapter] = (by[m.chapter] ?? 0) + 1;
    for (const [ch, n] of Object.entries(by)) assert.ok(n >= 2 && n <= 4, `${ch}: ${n}`);
  });
  it('o trono vazio, o pedágio do vulcão e o dragão: Mordomo Real, Sahur Evil e o Dragão Sombrio só da campanha', () => {
    assert.equal(camp.npcOverrides.dogking.name, 'Mordomo Real');
    assert.equal(camp.npcOverrides.espinho.fighterSprite, 'sahur_evil');
    assert.ok(NPCS.NPCS.dragao_colecionador);
    assert.equal(camp.extraPlacements[0].npcId, 'dragao_colecionador');
    assert.equal(camp.extraPlacements[0].afterMission, 'dk_convites');
    assert.ok(walkable(DK.DOGKING_DRAGON_SPOT.x, DK.DOGKING_DRAGON_SPOT.y));
    const mine = NPCS.OUTDOOR_NPCS.filter((n) => n.npcId === 'dragao_colecionador');
    assert.ok(mine.some((n) => n.campaign === 'dogking'), 'existe no mundo do Rei dos Cães');
    assert.ok(mine.every((n) => n.campaign !== undefined), 'nunca aparece fora de uma campanha');
  });
  it('as lutas usam o lutador certo: Tank, Gadigago, Ferro, Troll Face, Sahur Evil e o Dragão Sombrio', () => {
    const opp = Object.fromEntries(camp.missions.filter((m) => m.objective.kind === 'battle').map((m) => [m.id, m.objective.opponent]));
    assert.deepEqual(opp, { dk_treino: 'tank', dk_favor: 'gadigago', dk_honra: 'soldier', dk_aposta: 'troll_face', dk_vulcao: 'sahur_evil', dk_festa: 'shadow_dragon' });
  });
});

describe('habilidades de Exploração e Versus', () => {
  it('Soldier: Disciplina de Ferro (Versus) e Olho de Sentinela (Exploração, alcance 35% maior só no mundo)', () => {
    const m = A.mainAbilities('soldier');
    assert.equal(m.versus.id, 'disciplina_ferro');
    assert.equal(m.exploration.id, 'olho_sentinela');
    A.setAbilityCharacter('dogge');
    assert.equal(A.worldReachMult(), 1);
    A.setAbilityCharacter('soldier');
    assert.equal(A.worldReachMult(), A.SENTINEL_REACH);
    assert.equal(A.SENTINEL_REACH, 1.35);
    assert.equal(A.ferryFare(7), 7);
    A.setAbilityCharacter('dogge');
  });
  it('Rei dos Cães: Uivo Real (Versus) e Rota Real (Exploração, todas as rotas marítimas gratuitas só no mundo)', () => {
    const m = A.mainAbilities('dogking');
    assert.equal(m.versus.id, 'uivo_real');
    assert.equal(m.exploration.id, 'rota_real');
    A.setAbilityCharacter('dogking');
    for (const f of [0, 4, 7, 11, 17, 21, 28]) assert.equal(A.ferryFare(f), 0);
    assert.equal(A.worldReachMult(), 1);
    A.setAbilityCharacter('dogge');
    assert.equal(A.ferryFare(28), 28);
  });
  it('a Exploração não mexe no lutador (a velocidade de luta segue igual com a Versus aplicada)', () => {
    for (const id of ['soldier', 'dogking']) {
      A.setAbilityCharacter(id);
      const a = fighter(id), b = fighter(id);
      A.applyAbility(b, id);
      assert.equal(b.speed, a.speed, id);
    }
    A.setAbilityCharacter('dogge');
  });
});

describe('árvores individuais do Soldier e do Rei dos Cães', () => {
  it('cada uma tem 47 pontos, 16 habilidades e a suprema própria', () => {
    for (const [id, sup] of [['soldier', 'veredito_marcial'], ['dogking', 'matilha_real']]) {
      const t = SKI.SKILL_TREES[id];
      assert.equal(t.skills.length, 16);
      assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 47);
      assert.equal(t.skills.find((s) => s.supreme).effects.find((e) => e.t === 'supreme').id, sup);
    }
  });
  it('as habilidades da árvore do Soldier mexem no escudo e na energia, a do Rei dos Cães no atordoamento', () => {
    const kinds = (id) => new Set(SKI.SKILL_TREES[id].skills.flatMap((s) => s.effects.map((e) => e.t)));
    assert.ok(kinds('soldier').has('shieldCost') && kinds('soldier').has('startEnergy'));
    assert.ok(kinds('dogking').has('proc'));
  });
});

describe('Veredito Marcial (suprema do Soldier)', () => {
  it('3 bloqueios enchem os autos; o golpe seguinte é crítico garantido, atordoa 1,2 s e devolve 15 de energia', () => {
    const s = fighter('soldier'), d = fighter('dogge');
    SUP.attachSupreme(s, 'veredito_marcial');
    for (let i = 0; i < SUP.VEREDITO_MAX; i++) {
      assert.equal(SUP.supremeBeforeHit(s, d).forceCrit, false);
      SUP.supremeAfterDamaged(s, { dealt: 5, blocked: true });
    }
    assert.equal(s.supreme.stacks, SUP.VEREDITO_MAX);
    assert.deepEqual(SUP.supremeHudStacks(s), { current: 3, max: 3, key: 'sup_veredito_hud' });
    const pre = SUP.supremeBeforeHit(s, d);
    assert.equal(pre.forceCrit, true);
    assert.equal(pre.critMultBonus, SUP.VEREDITO_CRIT_MULT_BONUS);
    s.energy = 10;
    const ev = SUP.supremeAfterHit(s, { dealt: 30, blocked: false, forced: true, defender: d });
    assert.equal(ev[0].key, 'sup_veredito_hit');
    assert.equal(s.supreme.stacks, 0);
    assert.ok(s.energy >= 10 + SUP.VEREDITO_ENERGY_REFUND - 1e-9);
    assert.ok(d.status.stun > 0, 'o oponente ficou atordoado');
  });
  it('levar um golpe sem bloquear tira 1 autos; golpe comum não gasta os autos', () => {
    const s = fighter('soldier');
    SUP.attachSupreme(s, 'veredito_marcial');
    SUP.supremeAfterDamaged(s, { dealt: 5, blocked: true });
    SUP.supremeAfterDamaged(s, { dealt: 5, blocked: true });
    assert.equal(s.supreme.stacks, 2);
    SUP.supremeAfterDamaged(s, { dealt: 5, blocked: false });
    assert.equal(s.supreme.stacks, 1);
    SUP.supremeAfterHit(s, { dealt: 10, blocked: false, forced: false });
    assert.equal(s.supreme.stacks, 1);
  });
  it('só funciona no Soldier que aprendeu a suprema: o Dogge não ganha o efeito', () => {
    const d = fighter('dogge'), o = fighter('orc');
    assert.equal(SUP.supremeBeforeHit(d, o).forceCrit, false);
    assert.equal(SUP.supremeHudStacks(d), null);
  });
});

describe('Chamado da Matilha (suprema do Rei dos Cães)', () => {
  it('a matilha carrega 1 ponto por segundo até 10 e mostra o contador no HUD', () => {
    const k = fighter('dogking');
    SUP.attachSupreme(k, 'matilha_real');
    SUP.tickSupreme(k, 3500);
    assert.equal(k.supreme.stacks, 3);
    SUP.tickSupreme(k, 20000);
    assert.equal(k.supreme.stacks, SUP.MATILHA_MAX);
    assert.deepEqual(SUP.supremeHudStacks(k), { current: 10, max: 10, key: 'sup_matilha_hud' });
  });
  it('com a matilha pronta, o próximo golpe que acerta a chama: cura 5%, atordoa e dá +20% de dano por 4 s; depois recomeça do zero', () => {
    const k = fighter('dogking'), d = fighter('orc');
    SUP.attachSupreme(k, 'matilha_real');
    k.supreme.stacks = SUP.MATILHA_MAX;
    k.health = k.maxHealth * 0.5;
    const before = k.health;
    // golpe bloqueado não chama a matilha
    assert.deepEqual(SUP.supremeAfterHit(k, { dealt: 10, blocked: true, forced: false, defender: d }), []);
    assert.equal(k.supreme.stacks, SUP.MATILHA_MAX);
    const ev = SUP.supremeAfterHit(k, { dealt: 10, blocked: false, forced: false, defender: d });
    assert.equal(ev[0].key, 'sup_matilha_hit');
    assert.equal(k.supreme.stacks, 0);
    assert.ok(Math.abs(k.health - (before + k.maxHealth * SUP.MATILHA_HEAL_PCT)) < 1e-6);
    assert.equal(k.tempDamageMult, SUP.MATILHA_DAMAGE_MULT);
    SUP.tickSupreme(k, SUP.MATILHA_BUFF_MS + 1);
    assert.equal(k.tempDamageMult, 1);
  });
  it('antes de carregar, o golpe não chama a matilha', () => {
    const k = fighter('dogking'), d = fighter('orc');
    SUP.attachSupreme(k, 'matilha_real');
    k.supreme.stacks = SUP.MATILHA_MAX - 1;
    assert.deepEqual(SUP.supremeAfterHit(k, { dealt: 10, blocked: false, forced: false, defender: d }), []);
  });
});

describe('textos e cutscenes do lote 2', () => {
  it('as 6 cutscenes de cada campanha existem no registro (3 de história e 3 finais)', () => {
    for (const p of ['sol_', 'dk_']) {
      const list = CS.CUTSCENES.filter((c) => c.id.startsWith(p) && !c.id.includes('sec'));
      assert.equal(list.length, 6, p);
      assert.equal(list.filter((c) => c.final).length, 3, p);
    }
  });
  it('as chaves novas de interface (ofertas de luta e HUD das supremas) existem nos 5 idiomas', () => {
    const keys = ['sup_veredito_ready', 'sup_veredito_hit', 'sup_veredito_hud', 'sup_matilha_ready', 'sup_matilha_hit', 'sup_matilha_hud'];
    for (const camp of [REG.CAMPAIGNS.soldier, REG.CAMPAIGNS.dogking]) for (const m of camp.missions.filter((x) => x.objective.kind === 'battle')) keys.push(m.objective.offerTitleKey);
    for (const l of LANGS) for (const k of keys) assert.ok(STRINGS_CAMPANHAS[l][k], `${l}.${k}`);
  });
  it('o personagem sem campanha (Tank) continua usando a árvore do Dogge e o save antigo segue válido', () => {
    assert.equal(SKI.treeFor('sahur_evil').character, 'dogge');
    Q.resetQuestState('dogge');
    assert.ok(Q.getMissionList().every((m) => !m.id.startsWith('sol_') && !m.id.startsWith('dk_')));
  });
});
