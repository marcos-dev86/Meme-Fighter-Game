import type { CampaignChoice, CampaignDef, CampaignEnding } from './campaignTypes';
import { GADIGAGO_CAMPAIGN } from './gadigago';
import { ORC_CAMPAIGN } from './orc';
import { SOLDIER_CAMPAIGN } from './soldier';
import { DOGKING_CAMPAIGN } from './dogking';
import { TANK_CAMPAIGN } from './tank';
import { NINJA_CAMPAIGN } from './ninja';
import { MYSTIC_CAMPAIGN } from './mystic';
import { GREEN_DRAGON_CAMPAIGN } from './greenDragon';
import { ICE_DRAGON_CAMPAIGN } from './iceDragon';
import { SHADOW_DRAGON_CAMPAIGN } from './shadowDragon';
import { TROLL_FACE_CAMPAIGN } from './trollFace';
import { CARA_TRANQUILO_CAMPAIGN } from './caraTranquilo';
import { SAHUR_CAMPAIGN } from './sahur';
import { SAHUR_GOD_CAMPAIGN } from './sahurGod';
import { SAHUR_EVIL_CAMPAIGN } from './sahurEvil';
import { POSEIDON_CAMPAIGN } from './poseidon';

/**
 * Todas as campanhas além da do Dogge (que tem os próprios arquivos), por id do personagem. PURO.
 * Cada lote novo acrescenta a sua campanha aqui; characters.ts, as cutscenes, as escolhas e os NPCs leem deste mapa.
 */
export const CAMPAIGNS: Record<string, CampaignDef> = {
  gadigago: GADIGAGO_CAMPAIGN,
  orc: ORC_CAMPAIGN,
  soldier: SOLDIER_CAMPAIGN,
  dogking: DOGKING_CAMPAIGN,
  tank: TANK_CAMPAIGN,
  ninja: NINJA_CAMPAIGN,
  mystic: MYSTIC_CAMPAIGN,
  green_dragon: GREEN_DRAGON_CAMPAIGN,
  ice_dragon: ICE_DRAGON_CAMPAIGN,
  shadow_dragon: SHADOW_DRAGON_CAMPAIGN,
  troll_face: TROLL_FACE_CAMPAIGN,
  cara_tranquilo: CARA_TRANQUILO_CAMPAIGN,
  sahur: SAHUR_CAMPAIGN,
  sahur_god: SAHUR_GOD_CAMPAIGN,
  sahur_evil: SAHUR_EVIL_CAMPAIGN,
  poseidon: POSEIDON_CAMPAIGN,
};

export const getCampaign = (id: string | null | undefined): CampaignDef | null => (id && CAMPAIGNS[id]) || null;

export const ALL_CAMPAIGN_CHOICES: CampaignChoice[] = Object.values(CAMPAIGNS).flatMap((c) => c.choices);
export const ALL_CAMPAIGN_ENDINGS: CampaignEnding[] = Object.values(CAMPAIGNS).flatMap((c) => c.endings);

/** O final alcançado numa campanha: o primeiro cuja bandeira está ligada (ou null). */
export function pickCampaignEnding(campaignId: string, hasFlag: (f: string) => boolean): CampaignEnding | null {
  return getCampaign(campaignId)?.endings.find((e) => hasFlag(e.flag)) ?? null;
}
