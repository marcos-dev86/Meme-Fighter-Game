import type { CharacterKey } from '@/game/battle/Fighter';
import type { MissionDef } from './missionTypes';
import { DOGGE_MISSIONS } from './missionsDogge';
import { GADIGAGO_CAMPAIGN } from './campaigns/gadigago';
import { ORC_CAMPAIGN } from './campaigns/orc';
import { SOLDIER_CAMPAIGN } from './campaigns/soldier';
import { DOGKING_CAMPAIGN } from './campaigns/dogking';
import { TANK_CAMPAIGN, TANK_SPAWN } from './campaigns/tank';
import { NINJA_CAMPAIGN } from './campaigns/ninja';
import { MYSTIC_CAMPAIGN } from './campaigns/mystic';
import { GREEN_DRAGON_CAMPAIGN, GREEN_DRAGON_SPAWN } from './campaigns/greenDragon';
import { ICE_DRAGON_CAMPAIGN, ICE_DRAGON_SPAWN } from './campaigns/iceDragon';
import { SHADOW_DRAGON_CAMPAIGN, SHADOW_DRAGON_SPAWN } from './campaigns/shadowDragon';
import { TROLL_FACE_CAMPAIGN, TROLL_FACE_SPAWN } from './campaigns/trollFace';
import { CARA_TRANQUILO_CAMPAIGN, CARA_TRANQUILO_SPAWN } from './campaigns/caraTranquilo';
import { SAHUR_CAMPAIGN, SAHUR_SPAWN } from './campaigns/sahur';
import { SAHUR_GOD_CAMPAIGN, SAHUR_GOD_SPAWN } from './campaigns/sahurGod';
import { SAHUR_EVIL_CAMPAIGN, SAHUR_EVIL_SPAWN } from './campaigns/sahurEvil';
import { POSEIDON_CAMPAIGN, POSEIDON_SPAWN } from './campaigns/poseidon';

/**
 * Story characters. EVERY system that is part of "the story" (missions,
 * their order/rewards, the player's start point, the unique ability) is
 * keyed by character id, so adding a new playable story character is:
 *   1. write its mission list (copy missionsDogge.ts - the LAST mission of
 *      every character is called FINAL_MISSION_TITLE),
 *   2. add an entry below (fighter, spawn tile, unique ability, who unlocks it),
 *   3. (optional) give it its own save point / start island via `spawn`.
 * A save file remembers which character it was created with. WHO can be picked on "new world" is decided by the same unlock
 * system as the Versus roster (state/rosterState.ts): earned in the story (boss / tower), then bought with diamonds, and a
 * character bought once is playable in BOTH modes. Picking one on "new world" always starts a NEW save.
 */
export const FINAL_MISSION_TITLE = 'Meme Fighter';

export interface CharacterAbility {
  id: string;
  name: string;
  description: string;
}

export interface StoryCharacter {
  id: string;
  name: string;
  /** Which battle fighter this character plays as. */
  fighter: CharacterKey;
  /** Mission list this character's story uses. */
  missions: MissionDef[];
  /** Unique ability (hook: effects are applied by the world/battle code reading `ability.id`). */
  ability: CharacterAbility;
  /** Where a NEW save of this character starts (tile coords); omit = the village spawn. */
  spawn?: { x: number; y: number };
  /** Playable from the very first launch. */
  unlockedByDefault: boolean;
  /** Characters unlocked when this character finishes its final mission. */
  unlocks?: string[];
}

export const STORY_CHARACTERS: Record<string, StoryCharacter> = {
  dogge: {
    id: 'dogge',
    name: 'Dogge',
    fighter: 'dogge',
    missions: DOGGE_MISSIONS,
    ability: { id: 'segundo_folego', name: 'Segundo Fôlego', description: 'Versus: Segundo Fôlego quando a vida baixa. Exploração: Pulo de Pipa, o pulo do mundo dura e sobe mais e recarrega na metade do tempo.' },
    unlockedByDefault: true,
    // Terminar a história do Dogge libera os personagens com campanha (o lote 1 libera Gadigago e Orc; os próximos lotes acrescentam os seus).
    unlocks: [],
  },
  gadigago: {
    id: 'gadigago',
    name: 'Gadigago',
    fighter: 'gadigago',
    missions: GADIGAGO_CAMPAIGN.missions,
    ability: { id: 'soco_certeiro', name: 'Soco Certeiro', description: '+18 pontos de chance de golpe crítico em todos os ataques.' },
    spawn: { x: 879, y: 934 }, // porta da casa do Gadigago
    unlockedByDefault: false,
    unlocks: [],
  },
  orc: {
    id: 'orc',
    name: 'Orc',
    fighter: 'orc',
    missions: ORC_CAMPAIGN.missions,
    ability: { id: 'casca_grossa', name: 'Casca Grossa', description: 'Recebe 15% menos dano de todos os golpes.' },
    spawn: { x: 400, y: 1340 }, // acampamento da Legião Cinzenta
    unlockedByDefault: false,
    unlocks: [],
  },
  soldier: {
    id: 'soldier',
    name: 'Soldier',
    fighter: 'soldier',
    missions: SOLDIER_CAMPAIGN.missions,
    ability: { id: 'disciplina_ferro', name: 'Disciplina de Ferro', description: 'Começa cada luta com 35 de energia e o escudo gasta 40% menos energia.' },
    spawn: { x: 412, y: 1318 }, // acampamento da Legião Cinzenta, perto do salão
    unlockedByDefault: false,
    unlocks: [],
  },
  dogking: {
    id: 'dogking',
    name: 'Rei dos Cães',
    fighter: 'dogking',
    missions: DOGKING_CAMPAIGN.missions,
    ability: { id: 'uivo_real', name: 'Uivo Real', description: '15% de chance de atordoar o oponente por 0,9 s ao acertar um golpe.' },
    spawn: { x: 1276, y: 1296 }, // castelo da Ilha dos Cães
    unlockedByDefault: false,
    unlocks: [],
  },
  tank: {
    id: 'tank',
    name: 'Tank',
    fighter: 'tank',
    missions: TANK_CAMPAIGN.missions,
    ability: { id: 'pele_de_rocha', name: 'Pele de Rocha', description: 'Imune a queimadura e a veneno.' },
    spawn: TANK_SPAWN, // posto do vulcão
    unlockedByDefault: false,
    unlocks: [],
  },
  ninja: {
    id: 'ninja',
    name: 'Ninja',
    fighter: 'ninja',
    missions: NINJA_CAMPAIGN.missions,
    ability: { id: 'mao_leve', name: 'Mão Leve', description: '+35% de moedas em tesouros e baús, e 25% de chance de achar um item extra raro em baús.' },
    spawn: { x: 877, y: 952 }, // telhados da praça
    unlockedByDefault: false,
    unlocks: [],
  },
  mystic: {
    id: 'mystic',
    name: 'Mystic',
    fighter: 'mystic',
    missions: MYSTIC_CAMPAIGN.missions,
    ability: { id: 'mente_aberta', name: 'Mente Aberta', description: 'Uma vida extra por luta: ao zerar a vida, revive com 1 de vida e fica imune por 1 s.' },
    spawn: { x: 1163, y: 336 }, // cais da Ilha Misteriosa
    unlockedByDefault: false,
    unlocks: [],
  },
  green_dragon: {
    id: 'green_dragon',
    name: 'Dragão Verde',
    fighter: 'green_dragon',
    missions: GREEN_DRAGON_CAMPAIGN.missions,
    ability: { id: 'seiva_viva', name: 'Seiva Viva', description: 'Fora de combate, recupera 0,4% da vida máxima por segundo ao andar pelo mundo.' },
    spawn: GREEN_DRAGON_SPAWN, // covil da Ilha dos Fragmentos
    unlockedByDefault: false,
    unlocks: [],
  },
  ice_dragon: {
    id: 'ice_dragon',
    name: 'Dragão de Gelo',
    fighter: 'ice_dragon',
    missions: ICE_DRAGON_CAMPAIGN.missions,
    ability: { id: 'toque_de_gelo', name: 'Toque de Gelo', description: 'Ao acertar, chance de congelar o oponente por 2 s (8% rápido, 14% forte, 30% ultimate).' },
    spawn: ICE_DRAGON_SPAWN, // cume da Ilha Gelada, ao lado da estátua do Sigma Boy
    unlockedByDefault: false,
    unlocks: [],
  },
  shadow_dragon: {
    id: 'shadow_dragon',
    name: 'Dragão Sombrio',
    fighter: 'shadow_dragon',
    missions: SHADOW_DRAGON_CAMPAIGN.missions,
    ability: { id: 'sede_de_sombra', name: 'Sede de Sombra', description: 'Recupera uma pequena parte da vida ao acertar golpes.' },
    spawn: SHADOW_DRAGON_SPAWN, // salão do trono, Ilha das Trevas
    unlockedByDefault: false,
    unlocks: [],
  },
  troll_face: {
    id: 'troll_face',
    name: 'Troll Face',
    fighter: 'troll_face',
    missions: TROLL_FACE_CAMPAIGN.missions,
    ability: { id: 'sorte_absurda', name: 'Sorte Absurda', description: 'No cassino, 4% das rodadas perdidas são sorteadas de novo e vale o novo resultado.' },
    spawn: TROLL_FACE_SPAWN, // na frente do cassino, Ilha Misteriosa
    unlockedByDefault: false,
    unlocks: [],
  },
  cara_tranquilo: {
    id: 'cara_tranquilo',
    name: 'Cara Tranquilo',
    fighter: 'cara_tranquilo',
    missions: CARA_TRANQUILO_CAMPAIGN.missions,
    ability: { id: 'preco_camarada', name: 'Preço Camarada', description: 'Tudo nas lojas custa 20% menos (nunca menos de 1 moeda).' },
    spawn: CARA_TRANQUILO_SPAWN, // em casa, Ilha dos Cães
    unlockedByDefault: false,
    unlocks: [],
  },
  sahur: {
    id: 'sahur',
    name: 'Sahur',
    fighter: 'sahur',
    missions: SAHUR_CAMPAIGN.missions,
    ability: { id: 'batida_contagiante', name: 'Batida Contagiante', description: 'A barra de ultimate carrega 40% mais rápido.' },
    spawn: SAHUR_SPAWN, // na praça, ao lado do palco do tambor
    unlockedByDefault: false,
    unlocks: [],
  },
  sahur_god: {
    id: 'sahur_god',
    name: 'Sahur God',
    fighter: 'sahur_god',
    missions: SAHUR_GOD_CAMPAIGN.missions,
    ability: { id: 'luz_restauradora', name: 'Luz Restauradora', description: 'Efeitos de cura têm 40% mais efeito.' },
    spawn: SAHUR_GOD_SPAWN, // no cume da Ilha Gelada
    unlockedByDefault: false,
    unlocks: [],
  },
  sahur_evil: {
    id: 'sahur_evil',
    name: 'Sahur Evil',
    fighter: 'sahur_evil',
    missions: SAHUR_EVIL_CAMPAIGN.missions,
    ability: { id: 'brasa_no_calor', name: 'Brasa no Calor', description: 'Versus: golpes podem queimar. Exploração: Olhar de Vilão, os inimigos do mundo te notam de menos longe.' },
    spawn: SAHUR_EVIL_SPAWN, // no vulcão, perto do posto do Tank
    unlockedByDefault: false,
    unlocks: [],
  },
  poseidon: {
    id: 'poseidon',
    name: 'Rei Poseidon',
    fighter: 'poseidon',
    missions: POSEIDON_CAMPAIGN.missions,
    ability: { id: 'maior_folego', name: 'Maior Fôlego debaixo d’Água', description: 'Versus: Maré Contrária, bloquear devolve energia. Exploração: Maior Fôlego, o ar do mergulho dura muito mais.' },
    spawn: POSEIDON_SPAWN, // no cais da Ilha Principal, ao lado do Zeca
    unlockedByDefault: false,
    unlocks: [],
  },
};

export const DEFAULT_CHARACTER_ID = 'dogge';

export function getStoryCharacter(id: string | undefined | null): StoryCharacter {
  return (id && STORY_CHARACTERS[id]) || STORY_CHARACTERS[DEFAULT_CHARACTER_ID];
}
