/**
 * Curvas de suavização e utilidades de cor dos efeitos "juicy" (combo, barra de vida, subir de nível, vitória).
 * PURO (sem React): os efeitos são funções do tempo, então pausam e retomam com o loop da luta e os testes conferem os números.
 */
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
/** TRANS_QUINT + EASE_OUT (Godot): começa rápido e desacelera forte. */
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp01(t), 5);
/** Passa um pouco do alvo e volta (impacto). */
export function easeOutBack(t: number, s = 1.70158) {
  const x = clamp01(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

/** '#rrggbb' para [r, g, b]. */
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** Mistura duas cores '#rrggbb' (t = 0 dá `a`, t = 1 dá `b`). */
export function mixColor(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const k = clamp01(t);
  const to2 = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${to2(lerp(ar, br, k))}${to2(lerp(ag, bg, k))}${to2(lerp(ab, bb, k))}`;
}

/** Gerador pseudo-aleatório determinístico (para confetes, fogos e partículas que os testes precisam repetir). */
export function seededRng(seed: number): () => number {
  let s = (seed | 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 100000) / 100000;
  };
}
