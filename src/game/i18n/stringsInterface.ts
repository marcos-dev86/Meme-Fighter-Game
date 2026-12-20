import type { Lang } from './translations';

/** Textos do botão de segurar para confirmar (apagar mundo). Mesclado em extraStrings.ts. */
export const STRINGS_INTERFACE: Record<Lang, Record<string, string>> = {
  pt: { slots_hold_delete: 'SEGURE PARA APAGAR', slots_hold_going: 'NÃO SOLTE…', slots_hold_hint: 'Segure o botão até encher. Se soltar antes, nada é apagado.' },
  en: { slots_hold_delete: 'HOLD TO DELETE', slots_hold_going: 'KEEP HOLDING…', slots_hold_hint: 'Hold the button until it fills up. If you let go early, nothing is deleted.' },
  es: { slots_hold_delete: 'MANTÉN PARA BORRAR', slots_hold_going: 'NO SUELTES…', slots_hold_hint: 'Mantén el botón hasta que se llene. Si lo sueltas antes, no se borra nada.' },
  fr: { slots_hold_delete: 'MAINTENIR POUR SUPPRIMER', slots_hold_going: 'NE LÂCHEZ PAS…', slots_hold_hint: 'Maintenez le bouton jusqu’à ce qu’il se remplisse. Si vous lâchez avant, rien n’est supprimé.' },
  ja: { slots_hold_delete: '長押しで削除', slots_hold_going: '押し続けて…', slots_hold_hint: 'いっぱいになるまでボタンを押し続けます。途中で離すと何も削除されません。' },
};
