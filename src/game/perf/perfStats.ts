/**
 * MEDIDOR DE DESEMPENHO: contas puras sobre os tempos de quadro medidos (sem React nem relógio próprio, testável no Node).
 * Quem mede é o PerfMeter.tsx, com requestAnimationFrame; aqui só se acumula e resume o que foi medido.
 */

/** De quanto em quanto tempo o número na tela muda (ms). Curto o bastante para reagir, longo o bastante para dar para ler. */
export const PERF_PUBLISH_MS = 500;
/** Quadro "lento": mais demorado que isto equivale a menos de 30 FPS naquele instante. */
export const PERF_SLOW_FRAME_MS = 34;

export interface PerfWindow {
  frames: number;
  totalMs: number;
  worstMs: number;
  slowFrames: number;
}

export interface PerfSnapshot {
  fps: number;
  avgMs: number;
  worstMs: number;
  slowFrames: number;
}

export type PerfLevel = 'good' | 'warn' | 'bad';

export function createPerfWindow(): PerfWindow {
  return { frames: 0, totalMs: 0, worstMs: 0, slowFrames: 0 };
}

/** Soma um quadro na janela. Tempos inválidos (zero, negativo, NaN) são ignorados. */
export function pushFrame(w: PerfWindow, dtMs: number): void {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return;
  w.frames += 1;
  w.totalMs += dtMs;
  if (dtMs > w.worstMs) w.worstMs = dtMs;
  if (dtMs > PERF_SLOW_FRAME_MS) w.slowFrames += 1;
}

/** Resumo da janela, ou null enquanto nenhum quadro foi medido. */
export function summarizePerf(w: PerfWindow): PerfSnapshot | null {
  if (w.frames === 0 || w.totalMs <= 0) return null;
  return {
    fps: Math.round((w.frames * 1000) / w.totalMs),
    avgMs: w.totalMs / w.frames,
    worstMs: w.worstMs,
    slowFrames: w.slowFrames,
  };
}

export function perfLevel(fps: number): PerfLevel {
  if (fps >= 50) return 'good';
  return fps >= 30 ? 'warn' : 'bad';
}
