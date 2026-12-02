import { getLang } from '@/game/i18n/i18n';
import type { Lang } from '@/game/i18n/translations';
import { SKILL_TREES, type SkillDef } from '@/game/items/skills';
import { STORY_CHARACTERS } from './characters';
import { getCampaign } from './campaigns/registry';
import type { Five } from './campaigns/campaignTypes';

/**
 * Dados do PAINEL DE PERSONAGEM (seleção de personagem e tela Status): resumo da história, "título" curto, total de missões e
 * informações da árvore individual. PURO (sem React): os testes conferem os dados e a interface só mostra.
 */
const LANG_INDEX: Record<Lang, number> = { pt: 0, en: 1, es: 2, fr: 3, ja: 4 };
export const pick5 = (f: Five): string => f[LANG_INDEX[getLang()] ?? 0];

const DOGGE_SUMMARY: Five = [
  'Um cachorro meme comum que vira herói da Meme Island. Junta os fragmentos da inscrição antiga, une as ilhas, ganha a confiança dos moradores e enfrenta o Rei das Sombras. No fim, escolhe o destino da ilha: A Ilha Inteira (união), O Verdadeiro Meme Fighter (glória) ou O Rei das Sombras (poder). No Versus tem o Segundo Fôlego, no mundo o Pulo de Pipa, e a Torcida da Praça como suprema.',
  'An ordinary meme dog who becomes the hero of Meme Island. He gathers the fragments of the ancient inscription, unites the islands, earns the villagers’ trust and faces the Shadow King. In the end he chooses the island’s fate: The Whole Island (union), The True Meme Fighter (glory) or The Shadow King (power). In Versus he has Second Wind, in the world the Kite Jump, and the Plaza Crowd as his supreme.',
  'Un perro meme común que se vuelve el héroe de Meme Island. Reúne los fragmentos de la inscripción antigua, une las islas, gana la confianza de los vecinos y enfrenta al Rey de las Sombras. Al final elige el destino de la isla: La Isla Entera (unión), El Verdadero Meme Fighter (gloria) o El Rey de las Sombras (poder). En Versus tiene el Segundo Aliento, en el mundo el Salto de Cometa, y la Hinchada de la Plaza como suprema.',
  'Un chien meme ordinaire qui devient le héros de Meme Island. Il réunit les fragments de l’inscription ancienne, unit les îles, gagne la confiance des habitants et affronte le Roi des Ombres. À la fin, il choisit le destin de l’île : L’Île Entière (union), Le Vrai Meme Fighter (gloire) ou Le Roi des Ombres (pouvoir). En Versus il a le Second Souffle, dans le monde le Saut de Cerf-volant, et la Foule de la Place comme suprême.',
  'ごく普通のミーム犬がミームアイランドの英雄になる。古い碑文の断片を集め、島々をつなぎ、住民の信頼を得て、影の王に挑む。結末では島の運命を選ぶ。島まるごと（絆）、真のミームファイター（栄光）、影の王（力）。Versusでは「セカンドウィンド」、ワールドでは「凧ジャンプ」、究極技は「広場の声援」。',
];
const DOGGE_TAGLINE: Five = ['O Herói da Ilha', 'The Island Hero', 'El Héroe de la Isla', 'Le Héros de l’Île', '島の英雄'];

export function characterSummary(id: string): Five | null {
  if (id === 'dogge') return DOGGE_SUMMARY;
  return getCampaign(id)?.summary ?? null;
}
export function characterTagline(id: string): Five | null {
  if (id === 'dogge') return DOGGE_TAGLINE;
  return getCampaign(id)?.tagline ?? null;
}

/** Total de missões da campanha (as do caminho de escolhas contam só as do caminho feito no jogo; aqui, as sem ramo + 1 final). */
export function campaignMissionTotal(id: string): number {
  const ms = STORY_CHARACTERS[id]?.missions ?? [];
  return ms.filter((m) => !m.branch && !m.secret).length;
}

/** Quantas missões secretas a campanha tem (opcionais, escondidas como "???" até a descoberta). */
export function campaignSecretTotal(id: string): number {
  return (STORY_CHARACTERS[id]?.missions ?? []).filter((m) => m.secret).length;
}

export interface TreeInfo {
  skills: number;
  points: number;
  supreme: SkillDef | null;
}
/** Informações da árvore INDIVIDUAL do personagem (null enquanto ele ainda não tem árvore própria). */
export function treeInfo(id: string): TreeInfo | null {
  const tree = SKILL_TREES[id];
  if (!tree) return null;
  return { skills: tree.skills.length, points: tree.skills.reduce((a, s) => a + s.cost, 0), supreme: tree.skills.find((s) => s.supreme) ?? null };
}
