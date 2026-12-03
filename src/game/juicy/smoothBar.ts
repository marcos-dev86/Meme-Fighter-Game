import { easeOutQuint, lerp } from './ease';

/**
 * SMOOTH DRAIN: a barra de vida desenha o valor real já atualizado, mas anda até ele devagar (0,75 s, TRANS_QUINT + EASE_OUT:
 * começa rápido e desacelera). A barra visual e o HP real são independentes: este objeto só LÊ a porcentagem real (`setTarget`)
 * e nunca a altera. Se o alvo muda no meio da animação, a nova animação parte da posição visual atual (sem salto).
 */
export const DRAIN_MS = 750;

export class SmoothBar {
  /** Posição visual atual, de 0 a 1. */
  shown: number;
  private from: number;
  private target: number;
  private age = DRAIN_MS;

  constructor(value = 1) {
    this.shown = this.from = this.target = value;
  }

  /** Alvo (a porcentagem real). Igual ao atual: nada acontece. Diferente: interrompe a animação e parte de onde a barra está. */
  setTarget(value: number) {
    const v = Math.min(1, Math.max(0, value));
    if (v === this.target) return;
    this.from = this.shown;
    this.target = v;
    this.age = 0;
  }

  /** Vai direto ao valor (começo de round, troca de lutador), sem animar. */
  snap(value: number) {
    const v = Math.min(1, Math.max(0, value));
    this.shown = this.from = this.target = v;
    this.age = DRAIN_MS;
  }

  getTarget(): number {
    return this.target;
  }

  /** A barra ainda está andando até o alvo. */
  animating(): boolean {
    return this.age < DRAIN_MS && this.shown !== this.target;
  }

  step(dt: number) {
    if (this.age >= DRAIN_MS) {
      this.shown = this.target;
      return;
    }
    this.age = Math.min(DRAIN_MS, this.age + Math.max(0, dt));
    this.shown = this.age >= DRAIN_MS ? this.target : lerp(this.from, this.target, easeOutQuint(this.age / DRAIN_MS));
  }
}
