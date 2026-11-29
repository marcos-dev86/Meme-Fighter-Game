import type { Lang } from './translations';

/** Lote 3 (Tank e Ninja): avisos das supremas. Mesclado em extraStrings.ts. */
export const STRINGS_LOTE3: Record<Lang, Record<string, string>> = {
  pt: {
    sup_erupcao_ready: "BRASA CHEIA! Próximo golpe libera a erupção",
    sup_erupcao_hit: "ERUPÇÃO DO POSTO!",
    sup_erupcao_hud: "BRASA {n}/{max}",
    sup_sombra_ready: "SOMBRA PRONTA! Próximo golpe é o furto",
    sup_sombra_hit: "SOMBRA SEM NOME!",
    sup_sombra_hud: "SOMBRA {n}/{max}",
  },
  en: {
    sup_erupcao_ready: "EMBER FULL! Next hit releases the eruption",
    sup_erupcao_hit: "POST ERUPTION!",
    sup_erupcao_hud: "EMBER {n}/{max}",
    sup_sombra_ready: "SHADOW READY! Next hit is the theft",
    sup_sombra_hit: "NAMELESS SHADOW!",
    sup_sombra_hud: "SHADOW {n}/{max}",
  },
  es: {
    sup_erupcao_ready: "¡BRASA LLENA! El próximo golpe libera la erupción",
    sup_erupcao_hit: "¡ERUPCIÓN DEL PUESTO!",
    sup_erupcao_hud: "ASCUA {n}/{max}",
    sup_sombra_ready: "¡SOMBRA LISTA! El próximo golpe es el hurto",
    sup_sombra_hit: "¡SOMBRA SIN NOMBRE!",
    sup_sombra_hud: "SIGILO {n}/{max}",
  },
  fr: {
    sup_erupcao_ready: "BRAISE PLEINE ! Le prochain coup libère l’éruption",
    sup_erupcao_hit: "ÉRUPTION DU POSTE !",
    sup_erupcao_hud: "BRAISE {n}/{max}",
    sup_sombra_ready: "OMBRE PRÊTE ! Le prochain coup est le vol",
    sup_sombra_hit: "OMBRE SANS NOM !",
    sup_sombra_hud: "OMBRE {n}/{max}",
  },
  ja: {
    sup_erupcao_ready: "熾火が満タン！ 次の一撃で噴火する",
    sup_erupcao_hit: "持ち場の噴火！",
    sup_erupcao_hud: "熾火 {n}/{max}",
    sup_sombra_ready: "影の準備完了！ 次の一撃が盗みになる",
    sup_sombra_hit: "名もなき影！",
    sup_sombra_hud: "影 {n}/{max}",
  },
};
