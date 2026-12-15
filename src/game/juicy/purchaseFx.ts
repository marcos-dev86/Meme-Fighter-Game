/** Animação do feedback de compra (puro): quadros-chave usados pelo PurchaseFeedback.tsx. */
import type { WorldJuiceOpts } from './worldJuice';

export const PURCHASE_FX_MS = 520;

export interface PurchaseCurve {
  input: number[];
  output: number[];
}

/** Tremor de "não deu": vai e volta e termina no lugar. Sem tremor com REDUZIR TREMOR E CLARÃO. */
export function failShake(o: WorldJuiceOpts): PurchaseCurve {
  const k = o.reduce ? 0 : o.light ? 0.6 : 1;
  return { input: [0, 0.15, 0.35, 0.55, 0.75, 1], output: [0, -8, 7, -5, 3, 0].map((v) => v * k || 0) };
}

/** Pulinho de "comprou". */
export function successPop(o: WorldJuiceOpts): PurchaseCurve {
  const peak = o.reduce ? 1 : o.light ? 1.025 : 1.05;
  return { input: [0, 0.35, 1], output: [1, peak, 1] };
}

/** Clarão verde/vermelho sobre a linha. */
export function resultFlash(o: WorldJuiceOpts): PurchaseCurve {
  return { input: [0, 0.15, 1], output: [0, o.reduce ? 0.15 : 0.35, 0] };
}
