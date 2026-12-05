/**
 * REPLAY DO GOLPE FINAL. Guarda os últimos ~2,2 s REAIS da luta (posição, pose e estado visual dos dois lutadores) e depois os reproduz
 * em câmera lenta. Só leitura/desenho: o replay nunca roda a simulação nem muda o resultado; ao terminar, o estado final é restaurado.
 */
export const REPLAY_SPAN_MS = 2200;
export const REPLAY_SPEED = 0.5;
/** depois do nocaute grava só mais este tanto (ms): o replay acaba logo após o golpe final */
export const REPLAY_KO_TAIL_MS = 700;

export interface Timed<T> {
  t: number;
  s: T;
}

export class ReplayBuffer<T> {
  private frames: Timed<T>[] = [];
  private clock = 0;
  constructor(private spanMs = REPLAY_SPAN_MS) {}

  push(dtMs: number, snap: T) {
    this.clock += Math.max(0, dtMs);
    this.frames.push({ t: this.clock, s: snap });
    const minT = this.clock - this.spanMs;
    let drop = 0;
    while (drop < this.frames.length - 1 && this.frames[drop].t < minT) drop++;
    if (drop > 0) this.frames.splice(0, drop);
  }
  clear() {
    this.frames = [];
    this.clock = 0;
  }
  size(): number {
    return this.frames.length;
  }
  /** duração gravada (ms reais) */
  duration(): number {
    return this.frames.length > 1 ? this.frames[this.frames.length - 1].t - this.frames[0].t : 0;
  }
  /** só vale a pena reproduzir com pelo menos meio segundo gravado */
  canReplay(): boolean {
    return this.duration() >= 500;
  }
  /** quadro no instante `playMs` (0 = início da gravação); null se passou do fim */
  at(playMs: number): T | null {
    if (this.frames.length === 0) return null;
    const target = this.frames[0].t + Math.max(0, playMs);
    if (target > this.frames[this.frames.length - 1].t) return null;
    let lo = 0;
    let hi = this.frames.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.frames[mid].t < target) lo = mid + 1;
      else hi = mid;
    }
    return this.frames[lo].s;
  }
  last(): T | null {
    return this.frames.length ? this.frames[this.frames.length - 1].s : null;
  }
}

/** Campos visuais do lutador que o desenho lê (ver `Fighter` em BattleScreen.tsx). */
export const FIGHTER_VISUAL_KEYS = [
  'x', 'y', 'facing', 'state', 'frameIndex', 'isGrounded', 'isKO', 'isShielding', 'isCharging', 'health', 'energy',
  'hitFlashTimer', 'hitFlashPower', 'reactTimer', 'reactPower', 'reactDur', 'reactDir', 'invulnTimer', 'hitstunTimer',
] as const;

export type FighterSnap = Record<string, unknown> & { attack: { type: string; phase: string; timer: number; hasHit: boolean } | null };

export function snapFighter(f: Record<string, any>): FighterSnap {
  const s: Record<string, unknown> = {};
  for (const k of FIGHTER_VISUAL_KEYS) s[k] = f[k];
  const a = f.currentAttack;
  return { ...s, attack: a ? { type: a.type, phase: a.phase, timer: a.timer, hasHit: a.hasHit } : null } as FighterSnap;
}

export function applyFighter(f: Record<string, any>, s: FighterSnap) {
  for (const k of FIGHTER_VISUAL_KEYS) f[k] = s[k];
  if (s.attack) f.currentAttack = f.currentAttack ? Object.assign(f.currentAttack, s.attack) : { ...s.attack };
  else f.currentAttack = null;
}
