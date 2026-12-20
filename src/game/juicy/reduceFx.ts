import type { ComboVisual } from './comboManager';
import type { UltVisual } from './ultimateJuice';

/**
 * REDUZIR TREMOR E CLARÃO (acessibilidade). Funções puras que "acalmam" o que as camadas vão desenhar quando a opção está ligada:
 * sem tremor de tela, sem clarão branco forte, sem zoom do ultimate. Só apresentação: a simulação e o resultado não mudam.
 * (O hit-stop, a câmera e os efeitos novos já leem `reduce` em fightJuice.ts e worldJuice.ts.)
 */

/** Teto do clarão branco do golpe no lutador quando a opção está ligada (0 a 1). */
export const REDUCED_HIT_FLASH = 0.22;

export function calmShake(s: { x: number; y: number }, reduce: boolean): { x: number; y: number } {
  return reduce ? { x: 0, y: 0 } : s;
}

export function calmUltimate(v: UltVisual, reduce: boolean): UltVisual {
  if (!reduce) return v;
  return { ...v, shakeX: 0, shakeY: 0, flash: 0, zoom: 1 };
}

export function calmCombo(v: ComboVisual, reduce: boolean): ComboVisual {
  if (!reduce) return v;
  return { ...v, shakeX: 0, whiteness: 0 };
}

export function calmCamera(c: { zoom: number; tx: number; ty: number; roll?: number }, reduce: boolean): { zoom: number; tx: number; ty: number; roll?: number } {
  return reduce ? { zoom: 1, tx: 0, ty: 0 } : c;
}

/** Opacidade do clarão branco do golpe: com a opção ligada fica suave. */
export function calmHitFlash(a: number, reduce: boolean): number {
  return reduce ? Math.min(a, REDUCED_HIT_FLASH) : a;
}

/** O relâmpago da tempestade só pisca com a opção desligada. */
export function lightningAllowed(reduce: boolean): boolean {
  return !reduce;
}
