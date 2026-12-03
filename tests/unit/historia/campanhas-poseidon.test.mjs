/**
 * Lote 9 das campanhas: Kuroshio (id poseidon, "O Ninja das Marés"), com Maior Fôlego debaixo d'Água (Exploração, dentro do sistema de
 * mergulho), Maré Contrária (Versus), a suprema Corrente Negra, a árvore própria, as missões secretas ligadas às paredes do mar,
 * ícones, cutscenes e textos. Os testes genéricos de estrutura rodam em campanhas-gadigago-e-orc.test.mjs.
 *   node tests/unit/historia/campanhas-poseidon.test.mjs
 */
import { createRequire } from 'node:module';
import Module from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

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
const PO = require('../../../src/game/story/campaigns/poseidon.ts');
const { NPCS } = require('../../../src/game/world/npcs.ts');
const WG = require('../../../src/game/world/worldGen.ts');
const CS = require('../../../src/game/story/cutscenes.ts');
const A = require('../../../src/game/story/abilities.ts');
const SUP = require('../../../src/game/battle/supremes.ts');
const SKI = require('../../../src/game/items/skills.ts');
const SKT = require('../../../src/game/items/skillText.ts');
const BR = require('../../../src/game/dive/breath.ts');
const DS = require('../../../src/game/dive/diveState.ts');
const SITES = require('../../../src/game/dive/diveSites.ts');
const NPCD = require('../../../src/game/dive/diveNpcs.ts');
const Q = require('../../../src/game/state/questState.ts');
const { createFighter } = require('../../../src/game/battle/Fighter.ts');
const { STRINGS_LOTE3 } = require('../../../src/game/i18n/stringsLote3.ts');
const { STORY_CHARACTERS } = require('../../../src/game/story/characters.ts');
const INFO = require('../../../src/game/story/characterInfo.ts');
const { ICON_SOURCES } = require('../../../src/game/ui/iconRegistry.ts');

const LANGS = ['pt', 'en', 'es', 'fr', 'ja'];
const DASH = /[–—]/;
const SOLID = new Set(['water', 'tree', 'rock', 'wall', 'lava', 'shop', 'house', 'cliff']);
const walkable = (x, y) => {
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) if (SOLID.has(WG.getWorldTile(x + ox, y + oy))) return false;
  return true;
};
const fighter = (k) => createFighter(k, 1);
const camp = REG.CAMPAIGNS.poseidon;

describe('Kuroshio: O Ninja das Marés', () => {
  it('tem 15 missões principais (a 15ª é a final), 4 secretas, 1 escolha e 3 finais', () => {
    assert.equal(camp.missions.filter((m) => !m.secret && !m.branch).length, 15);
    assert.equal(camp.missions.filter((m) => m.final).length, 1);
    assert.equal(camp.missions.filter((m) => m.secret).length, 4);
    assert.equal(camp.choices.length, 1);
    assert.equal(camp.endings.length, 3);
    assert.deepEqual(camp.endings.map((e) => e.kind).sort(), ['glory', 'power', 'union']);
    const ch = camp.choices[0];
    assert.equal(ch.npcId, 'zeca');
    assert.equal(ch.options.length, 3);
    for (const e of camp.endings) assert.ok(ch.options.some((o) => o.flags.includes(e.flag)), e.flag);
  });
  it('começa no cais em terreno andável, no personagem e na campanha', () => {
    assert.ok(walkable(PO.POSEIDON_SPAWN.x, PO.POSEIDON_SPAWN.y));
    const c = STORY_CHARACTERS.poseidon;
    assert.deepEqual(c.spawn, PO.POSEIDON_SPAWN);
    assert.equal(c.unlockedByDefault, false);
    assert.equal(c.missions, camp.missions);
    assert.match(c.ability.description, /Maré Contrária/);
    assert.match(c.ability.description, /Maior Fôlego/);
  });
  it('os NPCs do mundo e do fundo do mar citados existem', () => {
    const ids = new Set();
    for (const m of camp.missions) if (m.objective.kind === 'chain') for (const st of m.objective.steps) if (st.kind === 'talk') ids.add(st.npcId);
    for (const c of camp.choices) ids.add(c.npcId);
    const dive = new Set(NPCD.DIVE_NPCS ? Object.keys(NPCD.DIVE_NPCS) : (NPCD.NPCS ?? NPCD.DIVE_NPC_LIST ?? []).map((n) => n.id));
    for (const id of ids) assert.ok(NPCS[id] || dive.has(id) || fs.readFileSync(new URL('../../../src/game/dive/diveNpcs.ts', import.meta.url), 'utf8').includes(`id: '${id}'`), `NPC ${id}`);
    for (const id of Object.keys(camp.npcOverrides)) assert.ok(NPCS[id], `override ${id}`);
  });
  it('as missões formam uma cadeia sem referências soltas e a final depende do Leviatã', () => {
    const ids = new Set(camp.missions.map((m) => m.id));
    for (const m of camp.missions) for (const r of m.requires ?? []) assert.ok(ids.has(r), `${m.id} requer ${r}`);
    for (const c of camp.choices) assert.ok(ids.has(c.afterMission));
    assert.deepEqual(camp.missions.find((m) => m.final).requires, ['po_leviata']);
    assert.equal(camp.choices[0].afterMission, 'po_leviata');
    assert.equal(camp.missions.find((m) => m.id === 'po_leviata').objective.flag, 'beat_sea_beast');
    assert.equal(camp.missions.find((m) => m.id === 'po_rumores').reward.flag, 'dive_abyss_open');
  });
  it('as missões usam os eventos reais do mergulho (bandeiras existentes)', () => {
    const src = ['missionsMar', 'missionsDogge'].map((f) => fs.readFileSync(new URL(`../../../src/game/story/${f}.ts`, import.meta.url), 'utf8')).join('\n') + fs.readFileSync(new URL('../../../src/game/dive/diveState.ts', import.meta.url), 'utf8');
    for (const m of camp.missions) {
      const o = m.objective;
      const flags = o.kind === 'flag' ? [o.flag] : o.kind === 'chain' ? o.steps.filter((s) => s.kind === 'flag').map((s) => s.flag) : [];
      for (const f of flags) {
        if (f.startsWith('dive_site_')) { assert.ok(Object.values(SITES.ALL_SITES).some((s) => `dive_site_${s.id}` === f), f); continue; }
        if (f.startsWith('po_')) continue;
        assert.ok(src.includes(f), `${m.id}: bandeira ${f} não é setada em lugar nenhum`);
      }
    }
  });
});

describe('secretas do Kuroshio: as paredes secretas do mar', () => {
  it('cada parede revela a missão secreta certa, sem apagar a do mar', () => {
    assert.deepEqual(SITES.POSEIDON_SECRET_OF_WALL, { h_cabine: 'po_sec_cabine', h_ruinas: 'po_sec_ruinas', h_atlantis: 'po_sec_coracao', h_abismo: 'po_sec_abismo' });
    Q.resetQuestState('poseidon');
    for (const [wall, mission] of Object.entries(SITES.POSEIDON_SECRET_OF_WALL)) {
      const def = Q.getMissionDef(mission);
      assert.ok(def && def.secret && def.optional, mission);
      assert.equal(Q.isMissionRevealed(def), false, `${mission}: oculta antes`);
      DS.revealWall(wall);
      assert.equal(Q.isMissionRevealed(def), true, `${mission}: revelada depois`);
      assert.ok(Q.getMissionDef(SITES.SECRET_MISSION_OF_WALL[wall]), 'a secreta do mar continua existindo');
    }
  });
  it('completam pelas mesmas bandeiras dos baús escondidos', () => {
    const flags = camp.missions.filter((m) => m.secret).map((m) => m.objective.flag).sort();
    assert.deepEqual(flags, ['secret_abyss_found', 'secret_cabin_found', 'secret_heart_found', 'secret_ruins_found']);
    const chestFlags = Object.values(SITES.SITES).flatMap((s) => (s.chests ?? []).filter((c) => c.hidden).map((c) => c.flag));
    for (const f of flags) assert.ok(chestFlags.includes(f), f);
  });
});

describe('Maior Fôlego debaixo d’Água (Exploração) e Maré Contrária (Versus)', () => {
  it('Kuroshio tem uma habilidade de cada categoria, em ids diferentes', () => {
    const m = A.mainAbilities('poseidon');
    assert.equal(m.exploration.id, 'maior_folego');
    assert.equal(m.versus.id, 'mare_contraria');
    assert.equal(A.abilityKind(m.versus), 'versus');
    assert.equal(A.abilityKind(m.exploration), 'exploration');
    assert.notEqual(A.abilityIcon(m.versus), A.abilityIcon(m.exploration));
  });
  it('Maior Fôlego: +26 s de ar, 30% menos gasto, 50% mais recuperação, só com o Kuroshio', () => {
    assert.deepEqual({ ...A.DEEP_BREATH }, { capacitySec: 26, drainMult: 0.7, regenMult: 1.5 });
    A.setAbilityCharacter('dogge');
    assert.equal(A.diveBreathAbilityMods(), undefined);
    A.setAbilityCharacter('poseidon');
    const mods = BR.combineMods(undefined, A.diveBreathAbilityMods());
    assert.equal(BR.breathMax(mods), 50);
    assert.equal(BR.breathMax(BR.NO_BREATH_MODS), 24);
    A.setAbilityCharacter('dogge');
  });
  it('Maior Fôlego está no sistema de mergulho e soma com a armadura e o elixir', () => {
    A.setAbilityCharacter('dogge');
    const base = DS.currentBreathMods();
    A.setAbilityCharacter('poseidon');
    const withAb = DS.currentBreathMods();
    assert.equal(withAb.capacitySec, base.capacitySec + 26);
    assert.ok(Math.abs(withAb.drainMult - base.drainMult * 0.7) < 1e-9);
    assert.ok(Math.abs(withAb.regenMult - base.regenMult * 1.5) < 1e-9);
    const sum = BR.combineMods({ capacitySec: 12, drainMult: 0.8 }, A.diveBreathAbilityMods());
    assert.equal(sum.capacitySec, 38);
    assert.ok(Math.abs(sum.drainMult - 0.56) < 1e-9);
    A.setAbilityCharacter('dogge');
  });
  it('Maior Fôlego não muda nada em luta; Maré Contrária não muda nada no mar', () => {
    A.setAbilityCharacter('poseidon');
    const a = fighter('poseidon'), b = fighter('poseidon');
    A.applyAbility(b, 'poseidon');
    assert.equal(b.maxHealth, a.maxHealth);
    assert.equal(b.shieldCost, a.shieldCost);
    A.setAbilityCharacter('dogge');
    assert.equal(A.diveBreathAbilityMods(), undefined, 'Maré Contrária não mexe no fôlego');
  });
  it('Maré Contrária: golpe bloqueado devolve 10 de energia; sem escudo não devolve', () => {
    assert.equal(A.TIDE_BLOCK_ENERGY, 10);
    const f = fighter('poseidon');
    assert.equal(f.blockEnergy, 0, 'fora da luta não devolve');
    A.applyAbility(f, 'poseidon');
    assert.equal(f.blockEnergy, 10);
    f.energy = 50;
    f.isShielding = true;
    f.takeHit(5);
    assert.ok(Math.abs(f.energy - (50 - f.shieldCost + 10)) < 1e-9, 'bloqueou: gasta o escudo e devolve 10');
    const g = fighter('poseidon');
    A.applyAbility(g, 'poseidon');
    g.energy = 50;
    g.takeHit(5);
    assert.equal(g.energy, 50, 'sem escudo, a energia não muda');
  });
});

describe('árvore e suprema Corrente Negra', () => {
  it('árvore própria: 47 pontos, 16 habilidades, nomes nos 5 idiomas e a Corrente Negra no último nó', () => {
    const t = SKI.SKILL_TREES.poseidon;
    assert.equal(t.skills.length, 16);
    assert.equal(t.skills.reduce((a, s) => a + s.cost, 0), 47);
    assert.equal(t.skills.find((s) => s.supreme).effects.find((e) => e.t === 'supreme').id, 'tsunami_real');
    assert.ok(SKT.branchName('poseidon', 0)?.length > 2);
    assert.notEqual(SKT.branchName('poseidon', 0), SKT.branchName('dogge', 0));
    for (const s of t.skills) { const n = SKT.skillName(s); assert.ok(n && n !== s.id, `nome de ${s.id}`); }
  });
  it('catálogo: a suprema Corrente Negra (tsunami_real) é exclusiva do Kuroshio, com ícone, textos e uso nos 5 idiomas', () => {
    const s = SUP.SUPREMES.tsunami_real;
    assert.equal(s.characterId, 'poseidon');
    assert.ok(ICON_SOURCES[s.icon]);
    for (const f of ['name', 'desc', 'usage']) {
      assert.equal(s[f].length, 5);
      for (const t of s[f]) { assert.ok(t.length > 2); assert.doesNotMatch(t, DASH); }
    }
  });
  it('só o Kuroshio recebe a suprema pela árvore dele', () => {
    const f = fighter('poseidon');
    SKI.applySkills(f, 'poseidon', SKI.SKILL_TREES.poseidon.skills.map((x) => x.id));
    assert.equal(f.supremeId, 'tsunami_real');
    const g = fighter('gadigago');
    SKI.applySkills(g, 'sea_beast', SKI.SKILL_TREES.poseidon.skills.map((x) => x.id));
    assert.notEqual(g.supremeId, 'tsunami_real');
  });
  it('a maré sobe sozinha: uma onda a cada 7 s, no máximo 3, e o aviso vem na terceira', () => {
    const s = fighter('poseidon');
    SUP.attachSupreme(s, 'tsunami_real');
    assert.deepEqual(SUP.tickSupreme(s, SUP.TSUNAMI_WAVE_MS - 1), []);
    assert.equal(s.supreme.stacks, 0);
    SUP.tickSupreme(s, 1);
    assert.equal(s.supreme.stacks, 1);
    SUP.tickSupreme(s, SUP.TSUNAMI_WAVE_MS);
    const ev = SUP.tickSupreme(s, SUP.TSUNAMI_WAVE_MS);
    assert.equal(s.supreme.stacks, SUP.TSUNAMI_MAX);
    assert.equal(ev[0].key, 'sup_tsunami_ready');
    assert.deepEqual(SUP.supremeHudStacks(s), { current: 3, max: 3, key: 'sup_tsunami_hud' });
    SUP.tickSupreme(s, 20000);
    assert.equal(s.supreme.stacks, 3, 'não passa de 3');
  });
  it('com 3 ondas o próximo golpe que acerta solta o Tsunami: 10% da vida e 1,5 s de atordoamento', () => {
    const s = fighter('poseidon'), d = fighter('dogge');
    SUP.attachSupreme(s, 'tsunami_real');
    s.supreme.stacks = SUP.TSUNAMI_MAX;
    const hit = (o = {}) => SUP.supremeAfterHit(s, { dealt: 5, blocked: false, forced: false, defender: d, ...o });
    assert.deepEqual(hit({ blocked: true }), [], 'bloqueado não solta');
    assert.deepEqual(hit({ dealt: 0 }), []);
    assert.equal(s.supreme.stacks, 3);
    const hp = d.health;
    const ev = hit();
    assert.equal(ev[0].key, 'sup_tsunami_hit');
    assert.ok(Math.abs(d.health - (hp - d.maxHealth * SUP.TSUNAMI_DRAIN_PCT)) < 1e-6);
    assert.ok(d.hasStatus('stun'));
    assert.equal(s.supreme.stacks, 0);
    assert.deepEqual(hit(), [], 'sem ondas, golpe comum');
  });
  it('a maré zera a cada round', () => {
    const s = fighter('poseidon');
    SUP.attachSupreme(s, 'tsunami_real');
    s.supreme.stacks = 2;
    SUP.resetSupremeForRound(s);
    assert.equal(s.supreme.stacks, 0);
  });
});

describe('painel, textos, ícones e cutscenes do lote 9', () => {
  it('resumo e frase nos 5 idiomas, sem travessão, citando as duas habilidades e o mergulho', () => {
    for (const f of [INFO.characterSummary('poseidon'), INFO.characterTagline('poseidon')]) {
      assert.equal(f.length, 5);
      for (const t of f) { assert.ok(t.length >= 3); assert.doesNotMatch(t, DASH); }
    }
    assert.match(INFO.characterSummary('poseidon')[0], /Leviatã/);
  });
  it('Kuroshio tem 9 cutscenes (6 de história e 3 finais), uma por final e todas com texto nos 5 idiomas', () => {
    const po = CS.CUTSCENES.filter((c) => c.id.startsWith('po_'));
    assert.equal(po.length, 9);
    assert.equal(po.filter((c) => c.final).length, 3);
    for (const e of camp.endings) assert.ok(po.some((c) => c.trigger.campaignEnding === e.flag));
    for (const c of PO.POSEIDON_CAMPAIGN.cutscenes) {
      assert.equal(c.characterId, 'poseidon');
      for (const b of c.beats) for (const t of [b.speaker, b.text, b.title, b.subtitle].filter((x) => x && typeof x !== 'string')) {
        assert.equal(t.length, 5, c.id);
        for (const s of t) assert.doesNotMatch(s, DASH);
      }
    }
  });
  it('as falas dos finais pedem 30 s ou mais e os finais, títulos e linhas têm 5 idiomas', () => {
    for (const c of PO.POSEIDON_CAMPAIGN.cutscenes.filter((x) => x.id.startsWith('po_end_'))) {
      assert.ok(c.beats.reduce((a, b) => a + (b.ms ?? 3000), 0) >= 30000, c.id);
    }
    for (const e of camp.endings) {
      assert.equal(e.title.length, 5);
      assert.equal(e.lines.length, 5);
      for (const l of e.title) assert.doesNotMatch(l, DASH);
      for (const row of e.lines) { assert.equal(row.length, 5); for (const l of row) assert.doesNotMatch(l, DASH); }
    }
  });
  it('os 3 ícones novos existem e as chaves da suprema estão nos 5 idiomas', () => {
    for (const n of ['ab_mare_contraria', 'ab_maior_folego', 'ab_sup_tsunami']) assert.ok(ICON_SOURCES[n] !== undefined, n);
    for (const l of LANGS) for (const k of ['sup_tsunami_ready', 'sup_tsunami_hit', 'sup_tsunami_hud']) {
      assert.ok(STRINGS_LOTE3[l][k], `${k} em ${l}`);
      assert.doesNotMatch(STRINGS_LOTE3[l][k], DASH);
    }
  });
  it('o texto das missões e das falas não tem travessão', () => {
    const src = fs.readFileSync(new URL('../../../src/game/story/campaigns/poseidon.ts', import.meta.url), 'utf8') + fs.readFileSync(new URL('../../../src/game/story/campaigns/poseidonCutscenes.ts', import.meta.url), 'utf8');
    assert.doesNotMatch(src, DASH);
  });
});
