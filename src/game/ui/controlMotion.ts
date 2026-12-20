/**
 * Movimento dos controles de Opções: o interruptor elástico e o botão de segurar para confirmar.
 * Funções puras (sem React), para o teste e para os dois componentes usarem as mesmas regras.
 * MODO LEVE e REDUZIR TREMOR/CLARÃO (worldJuiceOpts) trocam a mola por uma troca curta e tiram o esticar/crescer.
 */
export interface MotionOpts {
  light: boolean;
  reduce: boolean;
}

/* ───────────────────────── interruptor ───────────────────────── */

export const SWITCH = { W: 58, H: 32, PAD: 3, THUMB: 26 } as const;

/** Quanto a bolinha anda de um lado ao outro. */
export function switchTravel(): number {
  return SWITCH.W - SWITCH.THUMB - SWITCH.PAD * 2;
}

export type SwitchMotion =
  | { kind: 'spring'; stiffness: number; damping: number; mass: number }
  | { kind: 'timing'; duration: number };

/** Mola com folga (a bolinha passa um pouco do fim e volta: o "elástico"). Sem efeitos: troca curta, sem passar do fim. */
export function switchMotion(o: MotionOpts): SwitchMotion {
  if (o.light || o.reduce) return { kind: 'timing', duration: 110 };
  return { kind: 'spring', stiffness: 380, damping: 11, mass: 0.9 };
}

/** A bolinha estica na horizontal enquanto o dedo está sobre ela. */
export function thumbStretch(pressed: boolean, o: MotionOpts): number {
  return pressed && !o.light && !o.reduce ? 1.24 : 1;
}

/** Posição da bolinha para um valor (0 desligado, 1 ligado). */
export function thumbX(on: boolean): number {
  return on ? switchTravel() : 0;
}

/* ───────────────────────── segurar para confirmar ───────────────────────── */

/** Tempo que é preciso segurar. Longo o bastante para não acontecer por acidente, curto o bastante para não cansar. */
export const HOLD_MS = 1400;

/** Progresso de 0 a 1 de quem está segurando há `elapsedMs`. */
export function holdProgress(elapsedMs: number, durationMs: number = HOLD_MS): number {
  if (!(durationMs > 0)) return 1;
  return Math.max(0, Math.min(1, elapsedMs / durationMs));
}

/** O botão cresce um pouco conforme enche (pressão subindo). Sem efeitos: não muda de tamanho. */
export function holdScale(progress: number, o: MotionOpts): number {
  if (o.light || o.reduce) return 1;
  return 1 + 0.05 * Math.max(0, Math.min(1, progress));
}

/** Tempo que o preenchimento leva para esvaziar quando se solta antes do fim. */
export function holdReleaseMs(o: MotionOpts): number {
  return o.light || o.reduce ? 60 : 160;
}
