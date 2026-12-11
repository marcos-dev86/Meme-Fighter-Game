/**
 * Tradução dos textos de história no MOMENTO DE EXIBIÇÃO (títulos e dicas de missão, falas e nomes de NPC, escolhas, avisos).
 * O texto-base continua em português e nunca é alterado: ele é a chave da tabela { pt: [en, es, fr, ja] } gerada por
 * tools/build-story-texts.cjs. Sem tradução (ou em português), devolve o próprio texto, então nada quebra se faltar uma entrada.
 *
 * Fontes futuras (falas do Dogge, do Mar, do Cassino e dos NPCs de npcs.ts, hoje só em português): registre a tabela com
 * registerStoryTexts() e os mesmos pontos de exibição passam a traduzi-las, sem mexer nas telas.
 */
import { getLang } from '@/game/i18n/i18n';
import type { CutsceneTexts } from './cutsceneText';
import { STORY_TEXTS } from './texts';

export { STORY_TEXTS };

/** Índice na tupla [en, es, fr, ja]. */
const IDX: Record<string, number> = { en: 0, es: 1, fr: 2, ja: 3 };

const extraTables: CutsceneTexts[] = [];

/** Acrescenta uma tabela de tradução (chave = texto em português). Devolve uma função que a remove. */
export function registerStoryTexts(table: CutsceneTexts): () => void {
  extraTables.push(table);
  return () => {
    const i = extraTables.indexOf(table);
    if (i >= 0) extraTables.splice(i, 1);
  };
}

const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** Versão pura: traduz `textPt` para `lang` (pt devolve o original). Útil em testes e fora de componentes. */
export function trStoryIn(textPt: string, lang: string): string {
  if (!textPt || lang === 'pt') return textPt;
  const i = IDX[lang];
  if (i === undefined) return textPt;
  if (has(STORY_TEXTS, textPt)) return STORY_TEXTS[textPt][i];
  for (const table of extraTables) if (has(table, textPt)) return table[textPt][i];
  return textPt;
}

/** Traduz um texto de história para o idioma atual do jogo. */
export function trStory(textPt: string): string {
  return trStoryIn(textPt, getLang());
}

/** Traduz cada linha de um texto de várias linhas (ex.: título composto de um convite de chefe). */
export function trStoryLines(textPt: string): string {
  return textPt.split('\n').map(trStory).join('\n');
}
