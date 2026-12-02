import type { IconName } from '@/game/ui/iconRegistry';
import type { SkillDef, SkillEffect, SkillTree } from './skills';

/**
 * Árvores INDIVIDUAIS das campanhas (uma por personagem, nada de reaproveitar a do Dogge). Cada árvore tem 5 camadas:
 *  1. Fundamentos        (tier 1 de cada ramo, nível 1, 1 ponto)
 *  2. Especialização     (tier 2 de cada ramo, nível 3, 2 pontos)
 *  3. Técnicas avançadas (tier 3 de cada ramo, nível 5, 3 pontos)
 *  4. Poderes especiais  (3 nós da linha final: cada um exige o FIM de dois ramos vizinhos, nível 7, 5 pontos)
 *  5. Suprema exclusiva  (último nó: exige os 3 poderes especiais, nível 10, 8 pontos; o efeito é uma suprema do
 *     battle/supremes.ts que só existe para aquele personagem)
 * 4 ramos x (1+2+3) + 15 + 8 = 47 pontos por árvore. Ids novos (prefixo próprio) para nunca colidir com saves de outros.
 */
export const CUSTOM_BRANCH_COSTS = [1, 2, 3] as const;
export const CUSTOM_BRANCH_LEVELS = [1, 3, 5] as const;
export const CUSTOM_POWER_COST = 5;
export const CUSTOM_POWER_LEVEL = 7;
export const CUSTOM_SUPREME_COST = 8;
export const CUSTOM_SUPREME_LEVEL = 10;

type Row = { icon: IconName; effects: SkillEffect[] };
interface Spec {
  character: string;
  prefix: string;
  /** 4 ramos de 3 linhas. */
  branches: Row[][];
  /** 3 poderes especiais; `needs` = índices dos dois ramos (0..3) que precisam estar completos. */
  powers: { icon: IconName; needs: [number, number]; effects: SkillEffect[] }[];
  supreme: { icon: IconName; id: string };
}

function buildCustomTree(spec: Spec): SkillTree {
  const skills: SkillDef[] = [];
  const letters = ['a', 'b', 'c', 'd'];
  spec.branches.forEach((rows, b) => {
    rows.forEach((r, i) => {
      skills.push({
        id: `${spec.prefix}_${letters[b]}${i + 1}`,
        icon: r.icon,
        cost: CUSTOM_BRANCH_COSTS[i],
        branch: b,
        tier: i + 1,
        requires: i === 0 ? [] : [`${spec.prefix}_${letters[b]}${i}`],
        effects: r.effects,
        minLevel: CUSTOM_BRANCH_LEVELS[i],
      });
    });
  });
  spec.powers.forEach((p, i) => {
    skills.push({
      id: `${spec.prefix}_f${i + 1}`,
      icon: p.icon,
      cost: CUSTOM_POWER_COST,
      branch: 5,
      tier: i + 1,
      requires: [`${spec.prefix}_${letters[p.needs[0]]}3`, `${spec.prefix}_${letters[p.needs[1]]}3`],
      effects: p.effects,
      minLevel: CUSTOM_POWER_LEVEL,
    });
  });
  skills.push({
    id: `${spec.prefix}_f4`,
    icon: spec.supreme.icon,
    cost: CUSTOM_SUPREME_COST,
    branch: 5,
    tier: 4,
    requires: [`${spec.prefix}_f1`, `${spec.prefix}_f2`, `${spec.prefix}_f3`],
    effects: [{ t: 'supreme', id: spec.supreme.id }],
    minLevel: CUSTOM_SUPREME_LEVEL,
    supreme: true,
  });
  return { character: spec.character, skills, branches: 4 };
}

/** GADIGAGO, Precisão, críticos e combos: A Mira (crítico) · B Combo (golpes e energia) · C Ritmo (velocidade e esquiva) · D Orgulho (resistência de quem não desiste). */
export const GADIGAGO_TREE = buildCustomTree({
  character: 'gadigago',
  prefix: 'gd',
  branches: [
    [
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.06 }] },
      { icon: 'target', effects: [{ t: 'crit', chance: 0.08 }, { t: 'strongdmg', mult: 1.08 }] },
      { icon: 'ab_soco_certeiro', effects: [{ t: 'crit', chance: 0.05, mult: 0.35 }] },
    ],
    [
      { icon: 'fist', effects: [{ t: 'flashdmg', mult: 1.1 }] },
      { icon: 'ab_combo', effects: [{ t: 'flashdmg', mult: 1.1 }, { t: 'energyGain', mult: 1.15 }] },
      { icon: 'swords', effects: [{ t: 'strongdmg', mult: 1.15 }, { t: 'proc', kind: 'stun', chance: 0.12, ms: 700, on: ['strong'] }] },
    ],
    [
      { icon: 'wind', effects: [{ t: 'speed', mult: 1.05 }] },
      { icon: 'ab_pe_madrugada', effects: [{ t: 'dashCd', mult: 0.8 }] },
      { icon: 'tower', effects: [{ t: 'speed', mult: 1.05 }, { t: 'shieldCost', mult: 0.8 }] },
    ],
    [
      { icon: 'ab_notebook', effects: [{ t: 'health', add: 15 }] },
      { icon: 'heart', effects: [{ t: 'taken', mult: 0.94 }, { t: 'startEnergy', add: 15 }] },
      { icon: 'star', effects: [{ t: 'regen', perSec: 0.3 }, { t: 'resist', mult: 0.85 }] },
    ],
  ],
  powers: [
    { icon: 'skull', needs: [0, 1], effects: [{ t: 'crit', chance: 0.08, mult: 0.2 }, { t: 'dmg', mult: 1.06 }] },
    { icon: 'bolt', needs: [1, 2], effects: [{ t: 'flashdmg', mult: 1.1 }, { t: 'speed', mult: 1.06 }, { t: 'energyGain', mult: 1.2 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'lifesteal', pct: 0.04 }, { t: 'taken', mult: 0.92 }, { t: 'startEnergy', add: 20 }] },
  ],
  supreme: { icon: 'ab_sup_trofeu_revanche', id: 'trofeu_revanche' },
});

/** ORC, Força bruta e resistência: A Força (golpes pesados) · B Couraça (defesa) · C Vigor (vida e regeneração) · D Teimosia (energia e marcha). */
export const ORC_TREE = buildCustomTree({
  character: 'orc',
  prefix: 'oc',
  branches: [
    [
      { icon: 'fist', effects: [{ t: 'strongdmg', mult: 1.1 }] },
      { icon: 'ab_club', effects: [{ t: 'dmg', mult: 1.06 }, { t: 'proc', kind: 'stun', chance: 0.15, ms: 700, on: ['strong'] }] },
      { icon: 'skull', effects: [{ t: 'strongdmg', mult: 1.15 }, { t: 'ultdmg', mult: 1.12 }] },
    ],
    [
      { icon: 'tower', effects: [{ t: 'taken', mult: 0.95 }] },
      { icon: 'ab_pot', effects: [{ t: 'shieldCost', mult: 0.7 }, { t: 'taken', mult: 0.97 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'taken', mult: 0.92 }, { t: 'resist', mult: 0.8 }] },
    ],
    [
      { icon: 'ab_soup', effects: [{ t: 'health', add: 25 }] },
      { icon: 'heart', effects: [{ t: 'regen', perSec: 0.35 }] },
      { icon: 'heart', effects: [{ t: 'health', add: 30 }, { t: 'regen', perSec: 0.35 }] },
    ],
    [
      { icon: 'bolt', effects: [{ t: 'startEnergy', add: 15 }] },
      { icon: 'moon', effects: [{ t: 'energyGain', mult: 1.2 }] },
      { icon: 'ab_boot_march', effects: [{ t: 'energyGain', mult: 1.15 }, { t: 'startEnergy', add: 15 }, { t: 'speed', mult: 1.04 }] },
    ],
  ],
  powers: [
    { icon: 'swords', needs: [0, 1], effects: [{ t: 'strongdmg', mult: 1.12 }, { t: 'dmg', mult: 1.05 }, { t: 'proc', kind: 'stun', chance: 0.2, ms: 800, on: ['strong'] }] },
    { icon: 'ab_pot', needs: [1, 2], effects: [{ t: 'taken', mult: 0.9 }, { t: 'health', add: 30 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'regen', perSec: 0.5 }, { t: 'lifesteal', pct: 0.04 }, { t: 'startEnergy', add: 20 }] },
  ],
  supreme: { icon: 'ab_sup_ordem_recusada', id: 'ordem_recusada' },
});

/** SOLDIER, Disciplina e inquérito: A Escudo (defesa e energia do escudo) · B Perícia (críticos e golpes certeiros) · C Marcha (energia) · D Honra (vida e brio). */
export const SOLDIER_TREE = buildCustomTree({
  character: 'soldier',
  prefix: 'sd',
  branches: [
    [
      { icon: 'tower', effects: [{ t: 'taken', mult: 0.95 }] },
      { icon: 'ab_disciplina_ferro', effects: [{ t: 'shieldCost', mult: 0.8 }, { t: 'taken', mult: 0.97 }] },
      { icon: 'tower', effects: [{ t: 'shieldCost', mult: 0.75 }, { t: 'resist', mult: 0.9 }] },
    ],
    [
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.05 }] },
      { icon: 'ab_notebook', effects: [{ t: 'crit', chance: 0.06 }, { t: 'flashdmg', mult: 1.08 }] },
      { icon: 'target', effects: [{ t: 'crit', chance: 0.05, mult: 0.3 }, { t: 'strongdmg', mult: 1.1 }] },
    ],
    [
      { icon: 'bolt', effects: [{ t: 'startEnergy', add: 15 }] },
      { icon: 'ab_boot_march', effects: [{ t: 'energyGain', mult: 1.15 }] },
      { icon: 'moon', effects: [{ t: 'startEnergy', add: 15 }, { t: 'energyGain', mult: 1.1 }, { t: 'speed', mult: 1.04 }] },
    ],
    [
      { icon: 'heart', effects: [{ t: 'health', add: 20 }] },
      { icon: 'ab_medalha', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'star', effects: [{ t: 'health', add: 25 }, { t: 'resist', mult: 0.9 }] },
    ],
  ],
  powers: [
    { icon: 'swords', needs: [0, 1], effects: [{ t: 'strongdmg', mult: 1.1 }, { t: 'crit', chance: 0.05, mult: 0.2 }, { t: 'taken', mult: 0.95 }] },
    { icon: 'ab_combo', needs: [1, 2], effects: [{ t: 'flashdmg', mult: 1.1 }, { t: 'energyGain', mult: 1.15 }, { t: 'startEnergy', add: 10 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'regen', perSec: 0.4 }, { t: 'taken', mult: 0.92 }, { t: 'health', add: 25 }] },
  ],
  supreme: { icon: 'ab_sup_veredito_marcial', id: 'veredito_marcial' },
});

/** REI DOS CÃES, Realeza e matilha: A Uivo (atordoamento) · B Realeza (golpes fortes) · C Matilha (velocidade e energia) · D Banquete (vida e regeneração). */
export const DOGKING_TREE = buildCustomTree({
  character: 'dogking',
  prefix: 'dk',
  branches: [
    [
      { icon: 'ab_uivo_real', effects: [{ t: 'proc', kind: 'stun', chance: 0.06, ms: 600, on: ['flash', 'strong'] }] },
      { icon: 'crown', effects: [{ t: 'proc', kind: 'stun', chance: 0.08, ms: 700, on: ['strong'] }, { t: 'strongdmg', mult: 1.06 }] },
      { icon: 'ab_pata', effects: [{ t: 'proc', kind: 'stun', chance: 0.1, ms: 800, on: ['strong', 'ultimate'] }, { t: 'ultdmg', mult: 1.1 }] },
    ],
    [
      { icon: 'fist', effects: [{ t: 'dmg', mult: 1.05 }] },
      { icon: 'crown', effects: [{ t: 'strongdmg', mult: 1.1 }] },
      { icon: 'swords', effects: [{ t: 'strongdmg', mult: 1.1 }, { t: 'crit', chance: 0.05, mult: 0.2 }] },
    ],
    [
      { icon: 'wind', effects: [{ t: 'speed', mult: 1.05 }] },
      { icon: 'ab_pata', effects: [{ t: 'dashCd', mult: 0.8 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.2 }, { t: 'startEnergy', add: 10 }, { t: 'speed', mult: 1.04 }] },
    ],
    [
      { icon: 'ab_osso', effects: [{ t: 'health', add: 20 }] },
      { icon: 'heart', effects: [{ t: 'regen', perSec: 0.35 }, { t: 'health', add: 10 }] },
      { icon: 'star', effects: [{ t: 'taken', mult: 0.93 }, { t: 'health', add: 20 }] },
    ],
  ],
  powers: [
    { icon: 'skull', needs: [0, 1], effects: [{ t: 'dmg', mult: 1.06 }, { t: 'proc', kind: 'stun', chance: 0.1, ms: 800, on: ['strong'] }] },
    { icon: 'ab_combo', needs: [1, 2], effects: [{ t: 'flashdmg', mult: 1.1 }, { t: 'speed', mult: 1.05 }, { t: 'energyGain', mult: 1.15 }] },
    { icon: 'ab_osso', needs: [2, 3], effects: [{ t: 'lifesteal', pct: 0.04 }, { t: 'regen', perSec: 0.4 }, { t: 'taken', mult: 0.92 }] },
  ],
  supreme: { icon: 'ab_sup_matilha_real', id: 'matilha_real' },
});

/** TANK, Posto e brasa: A Muralha (defesa) · B Brasa (queimadura e dano contra alvos queimados) · C Vigília (vida e regeneração) · D Forja (golpes fortes e energia). */
export const TANK_TREE = buildCustomTree({
  character: 'tank',
  prefix: 'tk',
  branches: [
    [
      { icon: 'tower', effects: [{ t: 'taken', mult: 0.95 }] },
      { icon: 'ab_pele_de_rocha', effects: [{ t: 'resist', mult: 0.9 }, { t: 'shieldCost', mult: 0.85 }] },
      { icon: 'ab_posto_firme', effects: [{ t: 'taken', mult: 0.93 }, { t: 'shieldCost', mult: 0.8 }] },
    ],
    [
      { icon: 'fire', effects: [{ t: 'proc', kind: 'burn', chance: 0.06, ms: 2500, on: ['flash', 'strong'] }] },
      { icon: 'ab_sup_erupcao', effects: [{ t: 'proc', kind: 'burn', chance: 0.08, ms: 3000, on: ['strong'] }, { t: 'statusDmg', mult: 1.08 }] },
      { icon: 'fire', effects: [{ t: 'statusChance', mult: 1.2 }, { t: 'statusDmg', mult: 1.12 }] },
    ],
    [
      { icon: 'heart', effects: [{ t: 'health', add: 25 }] },
      { icon: 'ab_diario', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'star', effects: [{ t: 'health', add: 30 }, { t: 'regen', perSec: 0.2 }] },
    ],
    [
      { icon: 'swords', effects: [{ t: 'strongdmg', mult: 1.06 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.12 }, { t: 'startEnergy', add: 8 }] },
      { icon: 'ab_fury', effects: [{ t: 'strongdmg', mult: 1.1 }, { t: 'ultdmg', mult: 1.1 }] },
    ],
  ],
  powers: [
    { icon: 'tower', needs: [0, 1], effects: [{ t: 'taken', mult: 0.94 }, { t: 'statusDmg', mult: 1.1 }, { t: 'resist', mult: 0.92 }] },
    { icon: 'heart', needs: [1, 2], effects: [{ t: 'regen', perSec: 0.4 }, { t: 'proc', kind: 'burn', chance: 0.08, ms: 3000, on: ['flash', 'strong'] }, { t: 'health', add: 20 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'health', add: 30 }, { t: 'strongdmg', mult: 1.1 }, { t: 'taken', mult: 0.94 }] },
  ],
  supreme: { icon: 'ab_sup_erupcao', id: 'erupcao_do_posto' },
});

/** NINJA, Sombra e furto: A Lâmina (críticos) · B Sombra (velocidade e dash) · C Furto (energia e roubo de vida) · D Silêncio (esquiva de dano e atordoamento). */
export const NINJA_TREE = buildCustomTree({
  character: 'ninja',
  prefix: 'nj',
  branches: [
    [
      { icon: 'ab_shuriken', effects: [{ t: 'crit', chance: 0.05 }] },
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.06 }, { t: 'flashdmg', mult: 1.08 }] },
      { icon: 'target', effects: [{ t: 'crit', chance: 0.05, mult: 0.35 }, { t: 'flashdmg', mult: 1.1 }] },
    ],
    [
      { icon: 'ab_passo_sombra', effects: [{ t: 'speed', mult: 1.04 }] },
      { icon: 'ab_boot_march', effects: [{ t: 'dashCd', mult: 0.85 }, { t: 'speed', mult: 1.03 }] },
      { icon: 'moon', effects: [{ t: 'dashCd', mult: 0.8 }, { t: 'speed', mult: 1.05 }] },
    ],
    [
      { icon: 'ab_mao_leve', effects: [{ t: 'startEnergy', add: 12 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.15 }] },
      { icon: 'heart', effects: [{ t: 'lifesteal', pct: 0.04 }, { t: 'energyGain', mult: 1.1 }] },
    ],
    [
      { icon: 'ab_casca_grossa', effects: [{ t: 'taken', mult: 0.96 }] },
      { icon: 'ab_notebook', effects: [{ t: 'proc', kind: 'stun', chance: 0.05, ms: 500, on: ['flash', 'strong'] }] },
      { icon: 'star', effects: [{ t: 'taken', mult: 0.94 }, { t: 'proc', kind: 'stun', chance: 0.06, ms: 700, on: ['strong'] }] },
    ],
  ],
  powers: [
    { icon: 'swords', needs: [0, 1], effects: [{ t: 'flashdmg', mult: 1.1 }, { t: 'crit', chance: 0.05, mult: 0.2 }, { t: 'speed', mult: 1.03 }] },
    { icon: 'ab_combo', needs: [1, 2], effects: [{ t: 'dashCd', mult: 0.85 }, { t: 'energyGain', mult: 1.12 }, { t: 'startEnergy', add: 10 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'lifesteal', pct: 0.04 }, { t: 'taken', mult: 0.94 }, { t: 'strongdmg', mult: 1.08 }] },
  ],
  supreme: { icon: 'ab_sup_sombra', id: 'sombra_sem_nome' },
});

/** MYSTIC, O alfabeto das ilhas: A Livro (energia) · B Eco (críticos e golpes rápidos) · C Pedra (defesa) · D Chá (vida e regeneração). */
export const MYSTIC_TREE = buildCustomTree({
  character: 'mystic',
  prefix: 'my',
  branches: [
    [
      { icon: 'ab_livro', effects: [{ t: 'startEnergy', add: 10 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.12 }] },
      { icon: 'ab_mente_aberta', effects: [{ t: 'energyGain', mult: 1.1 }, { t: 'startEnergy', add: 10 }, { t: 'ultdmg', mult: 1.1 }] },
    ],
    [
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.05 }] },
      { icon: 'ab_notas_margens', effects: [{ t: 'crit', chance: 0.05 }, { t: 'flashdmg', mult: 1.08 }] },
      { icon: 'target', effects: [{ t: 'crit', chance: 0.05, mult: 0.35 }, { t: 'strongdmg', mult: 1.08 }] },
    ],
    [
      { icon: 'tower', effects: [{ t: 'taken', mult: 0.96 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'resist', mult: 0.9 }, { t: 'shieldCost', mult: 0.9 }] },
      { icon: 'ab_pele_de_rocha', effects: [{ t: 'taken', mult: 0.94 }, { t: 'shieldCost', mult: 0.85 }] },
    ],
    [
      { icon: 'heart', effects: [{ t: 'health', add: 20 }] },
      { icon: 'ab_soup', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'star', effects: [{ t: 'health', add: 25 }, { t: 'regen', perSec: 0.2 }] },
    ],
  ],
  powers: [
    { icon: 'ab_livro', needs: [0, 1], effects: [{ t: 'ultdmg', mult: 1.12 }, { t: 'startEnergy', add: 10 }, { t: 'crit', chance: 0.04 }] },
    { icon: 'tower', needs: [1, 2], effects: [{ t: 'crit', chance: 0.04, mult: 0.25 }, { t: 'taken', mult: 0.94 }, { t: 'statusChance', mult: 1.15 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'health', add: 30 }, { t: 'taken', mult: 0.94 }, { t: 'regen', perSec: 0.3 }] },
  ],
  supreme: { icon: 'ab_sup_palavra', id: 'palavra_inteira' },
});

/** DRAGÃO VERDE, a floresta que adoece: A Raiz (defesa) · B Seiva (vida e regeneração) · C Espinho (veneno e golpes fortes) · D Folha (velocidade e dash). */
export const GREEN_DRAGON_TREE = buildCustomTree({
  character: 'green_dragon',
  prefix: 'gr',
  branches: [
    [
      { icon: 'ab_raizes_firmes', effects: [{ t: 'taken', mult: 0.95 }] },
      { icon: 'tower', effects: [{ t: 'resist', mult: 0.9 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'taken', mult: 0.93 }, { t: 'shieldCost', mult: 0.85 }] },
    ],
    [
      { icon: 'ab_seiva_viva', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'heart', effects: [{ t: 'health', add: 25 }] },
      { icon: 'ab_folha', effects: [{ t: 'regen', perSec: 0.3 }, { t: 'health', add: 25 }] },
    ],
    [
      { icon: 'poison', effects: [{ t: 'proc', kind: 'poison', chance: 0.06, ms: 3000, on: ['flash', 'strong'] }] },
      { icon: 'ab_club', effects: [{ t: 'strongdmg', mult: 1.08 }] },
      { icon: 'poison', effects: [{ t: 'statusChance', mult: 1.2 }, { t: 'statusDmg', mult: 1.12 }] },
    ],
    [
      { icon: 'ab_folha', effects: [{ t: 'speed', mult: 1.03 }] },
      { icon: 'ab_boot_march', effects: [{ t: 'dashCd', mult: 0.88 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.12 }, { t: 'startEnergy', add: 10 }] },
    ],
  ],
  powers: [
    { icon: 'tower', needs: [0, 1], effects: [{ t: 'taken', mult: 0.94 }, { t: 'regen', perSec: 0.3 }, { t: 'resist', mult: 0.92 }] },
    { icon: 'poison', needs: [1, 2], effects: [{ t: 'lifesteal', pct: 0.04 }, { t: 'proc', kind: 'poison', chance: 0.08, ms: 3500, on: ['strong'] }, { t: 'health', add: 20 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'strongdmg', mult: 1.1 }, { t: 'speed', mult: 1.04 }, { t: 'statusDmg', mult: 1.1 }] },
  ],
  supreme: { icon: 'ab_sup_replantio', id: 'replantio' },
});

/** DRAGÃO DE GELO, derreter sem se desfazer: A Neve (defesa) · B Gelo (congelar) · C Cume (vida e regeneração) · D Trilha (velocidade e energia). */
export const ICE_DRAGON_TREE = buildCustomTree({
  character: 'ice_dragon',
  prefix: 'ic',
  branches: [
    [
      { icon: 'ab_floco', effects: [{ t: 'taken', mult: 0.96 }] },
      { icon: 'tower', effects: [{ t: 'resist', mult: 0.9 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'taken', mult: 0.94 }, { t: 'shieldCost', mult: 0.85 }] },
    ],
    [
      { icon: 'ab_toque_gelo', effects: [{ t: 'proc', kind: 'freeze', chance: 0.05, ms: 1500, on: ['flash', 'strong'] }] },
      { icon: 'snow', effects: [{ t: 'statusChance', mult: 1.2 }] },
      { icon: 'ab_floco', effects: [{ t: 'proc', kind: 'freeze', chance: 0.12, ms: 1800, on: ['ultimate'] }, { t: 'statusDmg', mult: 1.1 }] },
    ],
    [
      { icon: 'heart', effects: [{ t: 'health', add: 20 }] },
      { icon: 'ab_soup', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'ab_tesouro_degelo', effects: [{ t: 'health', add: 25 }, { t: 'regen', perSec: 0.2 }] },
    ],
    [
      { icon: 'ab_boot_march', effects: [{ t: 'speed', mult: 1.04 }] },
      { icon: 'wind', effects: [{ t: 'dashCd', mult: 0.88 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.12 }, { t: 'startEnergy', add: 10 }] },
    ],
  ],
  powers: [
    { icon: 'ab_floco', needs: [0, 1], effects: [{ t: 'taken', mult: 0.94 }, { t: 'proc', kind: 'freeze', chance: 0.06, ms: 1800, on: ['strong'] }, { t: 'resist', mult: 0.92 }] },
    { icon: 'snow', needs: [1, 2], effects: [{ t: 'statusChance', mult: 1.15 }, { t: 'health', add: 20 }, { t: 'regen', perSec: 0.3 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'ultdmg', mult: 1.12 }, { t: 'speed', mult: 1.04 }, { t: 'startEnergy', add: 15 }] },
  ],
  supreme: { icon: 'ab_sup_degelo', id: 'degelo_sereno' },
});

/** DRAGÃO SOMBRIO, o vilão sem convite: A Sombra (roubo de vida e crítico) · B Festa (energia) · C Lanterna (defesa) · D Coroa (vida e super). */
export const SHADOW_DRAGON_TREE = buildCustomTree({
  character: 'shadow_dragon',
  prefix: 'sh',
  branches: [
    [
      { icon: 'ab_sede_sombra', effects: [{ t: 'lifesteal', pct: 0.02 }] },
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.05 }] },
      { icon: 'ab_sede_sombra', effects: [{ t: 'lifesteal', pct: 0.03 }, { t: 'crit', chance: 0.04, mult: 0.25 }] },
    ],
    [
      { icon: 'ab_lanterna', effects: [{ t: 'startEnergy', add: 10 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.12 }] },
      { icon: 'ab_banquete', effects: [{ t: 'energyGain', mult: 1.1 }, { t: 'ultdmg', mult: 1.1 }] },
    ],
    [
      { icon: 'ab_lanterna', effects: [{ t: 'taken', mult: 0.96 }] },
      { icon: 'tower', effects: [{ t: 'resist', mult: 0.9 }, { t: 'shieldCost', mult: 0.9 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'taken', mult: 0.94 }, { t: 'shieldCost', mult: 0.85 }] },
    ],
    [
      { icon: 'heart', effects: [{ t: 'health', add: 20 }] },
      { icon: 'ab_soup', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'star', effects: [{ t: 'health', add: 25 }, { t: 'ultdmg', mult: 1.08 }] },
    ],
  ],
  powers: [
    { icon: 'ab_sede_sombra', needs: [0, 1], effects: [{ t: 'lifesteal', pct: 0.03 }, { t: 'flashdmg', mult: 1.08 }, { t: 'energyGain', mult: 1.1 }] },
    { icon: 'ab_lanterna', needs: [1, 2], effects: [{ t: 'taken', mult: 0.94 }, { t: 'startEnergy', add: 15 }, { t: 'strongdmg', mult: 1.08 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'health', add: 30 }, { t: 'regen', perSec: 0.3 }, { t: 'crit', chance: 0.04 }] },
  ],
  supreme: { icon: 'ab_sup_convite', id: 'convite_aceito' },
});

/** TROLL FACE, a casa nunca perde: A Pegadinha (crítico e golpes rápidos) · B Fichas (energia) · C Álibi (defesa e escudo) · D Casa (vida, super e status). */
export const TROLL_FACE_TREE = buildCustomTree({
  character: 'troll_face',
  prefix: 'tf',
  branches: [
    [
      { icon: 'ab_pegadinha', effects: [{ t: 'crit', chance: 0.04 }] },
      { icon: 'ab_crosshair', effects: [{ t: 'flashdmg', mult: 1.06 }] },
      { icon: 'dice', effects: [{ t: 'crit', chance: 0.05, mult: 0.25 }, { t: 'flashdmg', mult: 1.05 }] },
    ],
    [
      { icon: 'ab_ficha', effects: [{ t: 'startEnergy', add: 10 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.12 }] },
      { icon: 'coin', effects: [{ t: 'energyGain', mult: 1.1 }, { t: 'ultdmg', mult: 1.08 }] },
    ],
    [
      { icon: 'wind', effects: [{ t: 'dashCd', mult: 0.88 }] },
      { icon: 'tower', effects: [{ t: 'shieldCost', mult: 0.88 }] },
      { icon: 'ab_boot_march', effects: [{ t: 'taken', mult: 0.95 }, { t: 'speed', mult: 1.04 }] },
    ],
    [
      { icon: 'heart', effects: [{ t: 'health', add: 20 }] },
      { icon: 'ab_soup', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'star', effects: [{ t: 'health', add: 25 }, { t: 'strongdmg', mult: 1.08 }] },
    ],
  ],
  powers: [
    { icon: 'ab_pegadinha', needs: [0, 1], effects: [{ t: 'crit', chance: 0.04 }, { t: 'flashdmg', mult: 1.08 }, { t: 'energyGain', mult: 1.1 }] },
    { icon: 'ab_ficha', needs: [1, 2], effects: [{ t: 'startEnergy', add: 15 }, { t: 'dashCd', mult: 0.9 }, { t: 'taken', mult: 0.95 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'health', add: 30 }, { t: 'ultdmg', mult: 1.1 }, { t: 'speed', mult: 1.03 }] },
  ],
  supreme: { icon: 'ab_sup_casa', id: 'casa_perdeu' },
});

/** CARA TRANQUILO, a soneca do século: A Calma (defesa) · B Soneca (vida e regeneração) · C Silêncio (energia e atordoamento) · D Pausa (dano e passo). */
export const CARA_TRANQUILO_TREE = buildCustomTree({
  character: 'cara_tranquilo',
  prefix: 'ct',
  branches: [
    [
      { icon: 'ab_paisagem', effects: [{ t: 'taken', mult: 0.96 }] },
      { icon: 'tower', effects: [{ t: 'shieldCost', mult: 0.88 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'taken', mult: 0.94 }, { t: 'resist', mult: 0.9 }] },
    ],
    [
      { icon: 'ab_zzz', effects: [{ t: 'health', add: 20 }] },
      { icon: 'ab_soup', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'heart', effects: [{ t: 'health', add: 25 }, { t: 'regen', perSec: 0.2 }] },
    ],
    [
      { icon: 'ab_zzz', effects: [{ t: 'startEnergy', add: 10 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.12 }] },
      { icon: 'ab_paisagem', effects: [{ t: 'proc', kind: 'stun', chance: 0.08, ms: 800, on: ['strong', 'ultimate'] }, { t: 'energyGain', mult: 1.08 }] },
    ],
    [
      { icon: 'ab_boot_march', effects: [{ t: 'speed', mult: 1.03 }] },
      { icon: 'swords', effects: [{ t: 'strongdmg', mult: 1.1 }] },
      { icon: 'star', effects: [{ t: 'ultdmg', mult: 1.12 }, { t: 'dashCd', mult: 0.9 }] },
    ],
  ],
  powers: [
    { icon: 'ab_paisagem', needs: [0, 1], effects: [{ t: 'taken', mult: 0.94 }, { t: 'health', add: 20 }, { t: 'resist', mult: 0.92 }] },
    { icon: 'ab_zzz', needs: [1, 2], effects: [{ t: 'regen', perSec: 0.3 }, { t: 'startEnergy', add: 15 }, { t: 'energyGain', mult: 1.1 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'ultdmg', mult: 1.1 }, { t: 'strongdmg', mult: 1.06 }, { t: 'speed', mult: 1.03 }] },
  ],
  supreme: { icon: 'ab_sup_soneca', id: 'soneca_do_seculo' },
});

/** SAHUR, o tambor da festa: A Batida (energia) · B Festa (golpes rápidos e críticos) · C Tambor (golpes fortes e atordoamento) · D Fôlego (vida e defesa). */
export const SAHUR_TREE = buildCustomTree({
  character: 'sahur',
  prefix: 'sa',
  branches: [
    [
      { icon: 'ab_tambor', effects: [{ t: 'startEnergy', add: 10 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.12 }] },
      { icon: 'ab_cache_festa', effects: [{ t: 'energyGain', mult: 1.1 }, { t: 'ultdmg', mult: 1.08 }] },
    ],
    [
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.04 }] },
      { icon: 'swords', effects: [{ t: 'flashdmg', mult: 1.08 }] },
      { icon: 'ab_combo', effects: [{ t: 'crit', chance: 0.04, mult: 0.2 }, { t: 'flashdmg', mult: 1.05 }] },
    ],
    [
      { icon: 'ab_tambor', effects: [{ t: 'strongdmg', mult: 1.08 }] },
      { icon: 'ab_club', effects: [{ t: 'proc', kind: 'stun', chance: 0.06, ms: 700, on: ['strong', 'ultimate'] }] },
      { icon: 'star', effects: [{ t: 'strongdmg', mult: 1.08 }, { t: 'proc', kind: 'stun', chance: 0.06, ms: 800, on: ['ultimate'] }] },
    ],
    [
      { icon: 'heart', effects: [{ t: 'health', add: 20 }] },
      { icon: 'ab_boot_march', effects: [{ t: 'speed', mult: 1.04 }] },
      { icon: 'tower', effects: [{ t: 'taken', mult: 0.95 }, { t: 'shieldCost', mult: 0.92 }] },
    ],
  ],
  powers: [
    { icon: 'ab_tambor', needs: [0, 1], effects: [{ t: 'energyGain', mult: 1.1 }, { t: 'flashdmg', mult: 1.08 }, { t: 'crit', chance: 0.04 }] },
    { icon: 'ab_cache_festa', needs: [1, 2], effects: [{ t: 'startEnergy', add: 15 }, { t: 'strongdmg', mult: 1.08 }, { t: 'dashCd', mult: 0.9 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'ultdmg', mult: 1.12 }, { t: 'health', add: 25 }, { t: 'taken', mult: 0.95 }] },
  ],
  supreme: { icon: 'ab_sup_tum', id: 'tum_tum_sahur' },
});

/** SAHUR GOD, o peso da luz: A Luz (vida e cura) · B Halo (escudo e defesa) · C Asas (passo e velocidade) · D Juízo (dano e crítico). */
export const SAHUR_GOD_TREE = buildCustomTree({
  character: 'sahur_god',
  prefix: 'sg',
  branches: [
    [
      { icon: 'heart', effects: [{ t: 'health', add: 20 }] },
      { icon: 'sun', effects: [{ t: 'regen', perSec: 0.3 }] },
      { icon: 'ab_halo', effects: [{ t: 'health', add: 25 }, { t: 'regen', perSec: 0.25 }] },
    ],
    [
      { icon: 'tower', effects: [{ t: 'shieldCost', mult: 0.88 }] },
      { icon: 'ab_halo', effects: [{ t: 'taken', mult: 0.95 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'taken', mult: 0.94 }, { t: 'resist', mult: 0.88 }] },
    ],
    [
      { icon: 'ab_asa', effects: [{ t: 'dashCd', mult: 0.88 }] },
      { icon: 'wind', effects: [{ t: 'speed', mult: 1.04 }] },
      { icon: 'ab_asa', effects: [{ t: 'dashCd', mult: 0.92 }, { t: 'startEnergy', add: 10 }] },
    ],
    [
      { icon: 'swords', effects: [{ t: 'strongdmg', mult: 1.08 }] },
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.05 }] },
      { icon: 'star', effects: [{ t: 'ultdmg', mult: 1.1 }, { t: 'lifesteal', pct: 0.02 }] },
    ],
  ],
  powers: [
    { icon: 'sun', needs: [0, 1], effects: [{ t: 'health', add: 25 }, { t: 'regen', perSec: 0.3 }, { t: 'taken', mult: 0.95 }] },
    { icon: 'ab_asa', needs: [1, 2], effects: [{ t: 'shieldCost', mult: 0.9 }, { t: 'speed', mult: 1.03 }, { t: 'startEnergy', add: 15 }] },
    { icon: 'ab_fury', needs: [2, 3], effects: [{ t: 'strongdmg', mult: 1.08 }, { t: 'crit', chance: 0.04 }, { t: 'ultdmg', mult: 1.08 }] },
  ],
  supreme: { icon: 'ab_sup_peso', id: 'peso_da_luz' },
});

/** SAHUR EVIL, a coroa de brasa: A Brasa (fogo e queimadura) · B Coroa (dano e crítico) · C Cinza (vida e defesa) · D Fúria (energia e passo). */
export const SAHUR_EVIL_TREE = buildCustomTree({
  character: 'sahur_evil',
  prefix: 'se',
  branches: [
    [
      { icon: 'fire', effects: [{ t: 'proc', kind: 'burn', chance: 0.2, ms: 3500, on: ['flash'] }] },
      { icon: 'sparkle', effects: [{ t: 'statusDmg', mult: 1.12 }] },
      { icon: 'fire', effects: [{ t: 'proc', kind: 'burn', chance: 0.3, ms: 4500, on: ['strong'] }, { t: 'statusChance', mult: 1.1 }] },
    ],
    [
      { icon: 'swords', effects: [{ t: 'strongdmg', mult: 1.08 }] },
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.06 }] },
      { icon: 'skull', effects: [{ t: 'dmg', mult: 1.06 }, { t: 'crit', chance: 0, mult: 0.2 }] },
    ],
    [
      { icon: 'tower', effects: [{ t: 'taken', mult: 0.95 }] },
      { icon: 'heart', effects: [{ t: 'health', add: 25 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'resist', mult: 0.85 }, { t: 'regen', perSec: 0.25 }] },
    ],
    [
      { icon: 'bolt', effects: [{ t: 'startEnergy', add: 15 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.15 }] },
      { icon: 'wind', effects: [{ t: 'speed', mult: 1.04 }, { t: 'dashCd', mult: 0.9 }] },
    ],
  ],
  powers: [
    { icon: 'fire', needs: [0, 1], effects: [{ t: 'dmg', mult: 1.06 }, { t: 'statusDmg', mult: 1.1 }, { t: 'proc', kind: 'burn', chance: 0.2, ms: 4000, on: ['ultimate'] }] },
    { icon: 'ab_fury', needs: [1, 2], effects: [{ t: 'crit', chance: 0.05 }, { t: 'taken', mult: 0.94 }, { t: 'health', add: 20 }] },
    { icon: 'ab_asa', needs: [2, 3], effects: [{ t: 'energyGain', mult: 1.12 }, { t: 'speed', mult: 1.03 }, { t: 'lifesteal', pct: 0.03 }] },
  ],
  supreme: { icon: 'ab_sup_coroa', id: 'coroa_de_brasa' },
});

/** REI POSEIDON, a maré do rei: A Maré (energia e escudo) · B Tridente (golpes fortes e crítico) · C Abissal (vida e defesa) · D Correnteza (passo e cura). */
export const POSEIDON_TREE = buildCustomTree({
  character: 'poseidon',
  prefix: 'po',
  branches: [
    [
      { icon: 'bolt', effects: [{ t: 'startEnergy', add: 15 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'shieldCost', mult: 0.88 }] },
      { icon: 'bolt', effects: [{ t: 'energyGain', mult: 1.15 }, { t: 'shieldCost', mult: 0.92 }] },
    ],
    [
      { icon: 'swords', effects: [{ t: 'strongdmg', mult: 1.08 }] },
      { icon: 'ab_crosshair', effects: [{ t: 'crit', chance: 0.06 }] },
      { icon: 'swords', effects: [{ t: 'ultdmg', mult: 1.1 }, { t: 'dmg', mult: 1.04 }] },
    ],
    [
      { icon: 'heart', effects: [{ t: 'health', add: 25 }] },
      { icon: 'tower', effects: [{ t: 'taken', mult: 0.95 }] },
      { icon: 'ab_casca_grossa', effects: [{ t: 'resist', mult: 0.85 }, { t: 'regen', perSec: 0.25 }] },
    ],
    [
      { icon: 'wind', effects: [{ t: 'speed', mult: 1.04 }] },
      { icon: 'wind', effects: [{ t: 'dashCd', mult: 0.88 }] },
      { icon: 'heart', effects: [{ t: 'regen', perSec: 0.35 }, { t: 'lifesteal', pct: 0.02 }] },
    ],
  ],
  powers: [
    { icon: 'bolt', needs: [0, 1], effects: [{ t: 'energyGain', mult: 1.12 }, { t: 'strongdmg', mult: 1.06 }, { t: 'startEnergy', add: 10 }] },
    { icon: 'tower', needs: [1, 2], effects: [{ t: 'crit', chance: 0.04 }, { t: 'taken', mult: 0.94 }, { t: 'health', add: 20 }] },
    { icon: 'wind', needs: [2, 3], effects: [{ t: 'speed', mult: 1.03 }, { t: 'regen', perSec: 0.3 }, { t: 'dmg', mult: 1.04 }] },
  ],
  supreme: { icon: 'ab_sup_tsunami', id: 'tsunami_real' },
});

