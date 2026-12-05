import { DIFFICULTIES, type Difficulty } from '@/game/state/difficulty';
import type { CpuResult } from './versusRankingRules';

/**
 * DICA DE DIFICULDADE ADAPTATIVA. Só SUGERE: nunca troca o nível sozinha e nunca muda a CPU. Olha as últimas lutas contra a CPU no mesmo
 * nível, contando a partir da mais nova: derrotas seguidas sugerem um nível abaixo; vitórias seguidas, um acima.
 */
export const LOSS_STREAK_FOR_EASIER = 3;
export const WIN_STREAK_FOR_HARDER = 4;

export interface DifficultyHint {
  kind: 'easier' | 'harder';
  suggested: Difficulty;
  /** quantas lutas seguidas sustentam a dica */
  streak: number;
}

export function adaptiveHint(history: CpuResult[], current: Difficulty): DifficultyHint | null {
  let wins = 0;
  let losses = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    if (h.difficulty !== current) break; // só vale a sequência no nível atual
    if (h.won) {
      if (losses > 0) break;
      wins++;
    } else {
      if (wins > 0) break;
      losses++;
    }
  }
  const idx = DIFFICULTIES.indexOf(current);
  if (losses >= LOSS_STREAK_FOR_EASIER && idx > 0) return { kind: 'easier', suggested: DIFFICULTIES[idx - 1], streak: losses };
  if (wins >= WIN_STREAK_FOR_HARDER && idx < DIFFICULTIES.length - 1) return { kind: 'harder', suggested: DIFFICULTIES[idx + 1], streak: wins };
  return null;
}
