/**
 * Movimento do letreiro LOJA (puro, sem React): um único relógio de 0 a 1 por letreiro e tabelas de quadros-chave que dizem,
 * para cada parte (flutuar, balançar, moeda girando, brilho passando, faíscas, halo), o valor em cada ponto do ciclo.
 * MODO LEVE e REDUZIR deixam o letreiro parado (só a placa dourada).
 */
export interface SignOpts {
  light: boolean;
  reduce: boolean;
}

/** Duração de um ciclo completo, em ms. */
export const SIGN_CYCLE_MS = 3600;

export const signAnimated = (o: SignOpts): boolean => !o.light && !o.reduce;

/** Tabela { entrada: [0..1], saída } de cada parte. */
export interface Keyframes {
  input: number[];
  output: number[];
}

/** Flutua para cima e para baixo (em fração da altura da placa). */
export const BOB: Keyframes = { input: [0, 0.25, 0.5, 0.75, 1], output: [0, -0.1, 0, 0.1, 0] };
/** Balança nas correntes (graus). */
export const SWAY: Keyframes = { input: [0, 0.25, 0.5, 0.75, 1], output: [0, 1.6, 0, -1.6, 0] };
/** A moeda vira duas vezes por ciclo: o lado de frente some (0.15) e volta. */
export const COIN_SPIN: Keyframes = { input: [0, 0.08, 0.16, 0.5, 0.58, 0.66, 1], output: [1, 0.15, 1, 1, 0.15, 1, 1] };
/** Brilho que cruza a placa da esquerda para a direita (em larguras da placa; fora da placa antes e depois). */
export const SHINE_X: Keyframes = { input: [0, 0.52, 0.78, 1], output: [-0.7, -0.7, 1.2, 1.2] };
/** Halo dourado atrás da placa respira. */
export const GLOW: Keyframes = { input: [0, 0.5, 1], output: [0.35, 0.95, 0.35] };
/** Duas faíscas piscam em momentos diferentes. */
export const SPARK_A: Keyframes = { input: [0, 0.1, 0.2, 0.3, 1], output: [0, 0, 1, 0, 0] };
export const SPARK_B: Keyframes = { input: [0, 0.55, 0.65, 0.75, 1], output: [0, 0, 1, 0, 0] };

/** Cada letreiro começa num ponto diferente do ciclo (sem todos subirem e descerem juntos): fração de 0 a 1 estável pelo nome. */
export function signPhase(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

/** Valor da tabela em `t` (interpolação linear), para o teste e para quem quiser ler sem o Animated. */
export function sample(k: Keyframes, t: number): number {
  const x = ((t % 1) + 1) % 1;
  for (let i = 1; i < k.input.length; i++) {
    if (x <= k.input[i]) {
      const a = k.input[i - 1];
      const b = k.input[i];
      const f = b === a ? 1 : (x - a) / (b - a);
      return k.output[i - 1] + (k.output[i] - k.output[i - 1]) * f;
    }
  }
  return k.output[k.output.length - 1];
}

/** Fração da altura do prédio que o telhado ocupa (de cima até o beiral). Medida nas fachadas do jogo: 0,40 a 0,53. */
export const ROOF_FRACTION = 0.42;

/**
 * Onde o letreiro paira: centrado no prédio, EM CIMA do telhado, com a base da placa (e a setinha) logo acima do beiral, de modo que
 * a placa aparece na tela mesmo quando o jogador está colado na porta (o topo do telhado fica fora da vista num celular deitado).
 * `rect` em tiles (x0..x1, y0..y1 inclusivos); devolve o canto superior esquerdo e a largura em pixels.
 */
export function shopSignPlacement(rect: { x0: number; x1: number; y0: number; y1: number }, tile: number): { left: number; top: number; width: number } {
  const bw = (rect.x1 - rect.x0 + 1) * tile;
  const width = Math.max(84, Math.min(112, Math.round(bw * 0.6)));
  const height = Math.round(width * 0.34) + Math.round(width * 0.34 * 0.3); // placa + setinha
  const bh = (rect.y1 - rect.y0 + 1) * tile;
  return { left: rect.x0 * tile + bw / 2 - width / 2, top: rect.y0 * tile + bh * ROOF_FRACTION - height - 6, width };
}
