import type { Lang } from './translations';

/** Títulos das lojas de cada mapa e o aviso de renovação do estoque. Mesclado em extraStrings.ts. */
export const STRINGS_SHOP_MAPS: Record<Lang, Record<string, string>> = {
  pt: {
    shop_renews: 'Novo estoque à meia-noite (em {m} min)',
    shop_t_gelo: 'LOJA DO GELO', shop_t_vulcao: 'FORJA DO BRASA', shop_t_abandonada: 'LOJA ABANDONADA',
    shop_t_camp: 'INTENDÊNCIA DO ACAMPAMENTO', shop_t_sirena: 'SIRENA MERCADORA', shop_t_cardume: 'MERCADOR DO CARDUME',
  },
  en: {
    shop_renews: 'New stock at midnight (in {m} min)',
    shop_t_gelo: 'ICE SHOP', shop_t_vulcao: "BRASA'S FORGE", shop_t_abandonada: 'ABANDONED SHOP',
    shop_t_camp: 'CAMP QUARTERMASTER', shop_t_sirena: 'SIREN MERCHANT', shop_t_cardume: 'SCHOOL MERCHANT',
  },
  es: {
    shop_renews: 'Nuevo stock a medianoche (en {m} min)',
    shop_t_gelo: 'TIENDA DEL HIELO', shop_t_vulcao: 'FRAGUA DE BRASA', shop_t_abandonada: 'TIENDA ABANDONADA',
    shop_t_camp: 'INTENDENCIA DEL CAMPAMENTO', shop_t_sirena: 'SIRENA MERCADERA', shop_t_cardume: 'MERCADER DEL CARDUMEN',
  },
  fr: {
    shop_renews: 'Nouveau stock à minuit (dans {m} min)',
    shop_t_gelo: 'BOUTIQUE DU GIVRE', shop_t_vulcao: 'FORGE DE BRASA', shop_t_abandonada: 'BOUTIQUE ABANDONNÉE',
    shop_t_camp: 'INTENDANCE DU CAMP', shop_t_sirena: 'SIRÈNE MARCHANDE', shop_t_cardume: 'MARCHAND DU BANC',
  },
  ja: {
    shop_renews: '真夜中に新しい在庫が入ります（あと{m}分）',
    shop_t_gelo: '氷の店', shop_t_vulcao: 'ブラサの鍛冶場', shop_t_abandonada: '廃れた店',
    shop_t_camp: '野営地の補給所', shop_t_sirena: '人魚の商人', shop_t_cardume: '魚群の商人',
  },
};
