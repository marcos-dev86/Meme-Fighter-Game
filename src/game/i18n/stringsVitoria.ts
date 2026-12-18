import type { Lang } from './translations';

/** Tela de vitória enxuta: rótulos curtos das recompensas. Mesclado em extraStrings.ts. */
export const STRINGS_VICTORY_CLEAN: Record<Lang, Record<string, string>> = {
  pt: { victory_new_fighter: 'NOVO LUTADOR', victory_unlock_hint: 'Compre com diamantes no VERSUS e na HISTÓRIA', victory_loot: 'ACHADOS', victory_xp: 'XP' },
  en: { victory_new_fighter: 'NEW FIGHTER', victory_unlock_hint: 'Buy with diamonds in VERSUS and STORY', victory_loot: 'LOOT', victory_xp: 'XP' },
  es: { victory_new_fighter: 'NUEVO LUCHADOR', victory_unlock_hint: 'Cómpralo con diamantes en VERSUS y en HISTORIA', victory_loot: 'BOTÍN', victory_xp: 'XP' },
  fr: { victory_new_fighter: 'NOUVEAU COMBATTANT', victory_unlock_hint: 'À acheter avec des diamants en VERSUS et en HISTOIRE', victory_loot: 'BUTIN', victory_xp: 'XP' },
  ja: { victory_new_fighter: '新ファイター', victory_unlock_hint: 'VERSUSとストーリーでダイヤで購入できます', victory_loot: '戦利品', victory_xp: 'XP' },
};
