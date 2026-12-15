import type { Lang } from './translations';

/** Feedback de compra das lojas. Mesclado em extraStrings.ts. */
export const STRINGS_SHOP_JUICE: Record<Lang, Record<string, string>> = {
  pt: { shop_missing: 'Faltam {n}', shop_failed: 'A compra falhou. Seu dinheiro voltou.', shop_done: 'COMPRADO' },
  en: { shop_missing: '{n} short', shop_failed: 'Purchase failed. Your money is back.', shop_done: 'BOUGHT' },
  es: { shop_missing: 'Faltan {n}', shop_failed: 'La compra falló. Tu dinero volvió.', shop_done: 'COMPRADO' },
  fr: { shop_missing: 'Il manque {n}', shop_failed: "L'achat a échoué. Votre argent est revenu.", shop_done: 'ACHETÉ' },
  ja: { shop_missing: 'あと{n}足りません', shop_failed: '購入に失敗しました。お金は戻りました。', shop_done: '購入済み' },
};
