import type { CutsceneTexts } from '../cutsceneText';
import { CARA_TRANQUILO_STORY_TEXTS } from './caraTranquilo';
import { DOGGE_STORY_TEXTS } from './dogge';
import { DOGKING_STORY_TEXTS } from './dogking';
import { GADIGAGO_STORY_TEXTS } from './gadigago';
import { GREEN_DRAGON_STORY_TEXTS } from './greenDragon';
import { ICE_DRAGON_STORY_TEXTS } from './iceDragon';
import { MYSTIC_STORY_TEXTS } from './mystic';
import { NINJA_STORY_TEXTS } from './ninja';
import { ORC_STORY_TEXTS } from './orc';
import { POSEIDON_STORY_TEXTS } from './poseidon';
import { SAHUR_STORY_TEXTS } from './sahur';
import { SAHUR_EVIL_STORY_TEXTS } from './sahurEvil';
import { SAHUR_GOD_STORY_TEXTS } from './sahurGod';
import { SHADOW_DRAGON_STORY_TEXTS } from './shadowDragon';
import { SOLDIER_STORY_TEXTS } from './soldier';
import { TANK_STORY_TEXTS } from './tank';
import { TROLL_FACE_STORY_TEXTS } from './trollFace';

/** GERADO por tools/build-story-texts.cjs. Todas as tabelas de tradução das missões e falas, juntas. */
export const STORY_TEXTS: CutsceneTexts = Object.assign(
  {} as CutsceneTexts,
  CARA_TRANQUILO_STORY_TEXTS,
  DOGGE_STORY_TEXTS,
  DOGKING_STORY_TEXTS,
  GADIGAGO_STORY_TEXTS,
  GREEN_DRAGON_STORY_TEXTS,
  ICE_DRAGON_STORY_TEXTS,
  MYSTIC_STORY_TEXTS,
  NINJA_STORY_TEXTS,
  ORC_STORY_TEXTS,
  POSEIDON_STORY_TEXTS,
  SAHUR_STORY_TEXTS,
  SAHUR_EVIL_STORY_TEXTS,
  SAHUR_GOD_STORY_TEXTS,
  SHADOW_DRAGON_STORY_TEXTS,
  SOLDIER_STORY_TEXTS,
  TANK_STORY_TEXTS,
  TROLL_FACE_STORY_TEXTS,
);
