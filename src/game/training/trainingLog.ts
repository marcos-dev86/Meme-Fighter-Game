import { displayDamage } from '@/game/battle/combatFx';

/**
 * MODO TREINO: lista ao vivo dos golpes (dano REAL mostrado na tela, tipo, crítico, combo) e resumo. Só leitura: alimentada pela
 * confirmação de golpe que a luta já faz; não muda dano, vida nem energia.
 */
export type TrainingKind = 'flash' | 'strong' | 'ultimate' | 'other';

export interface TrainingHit {
  id: number;
  /** true = golpe do jogador; false = golpe recebido */
  dealt: boolean;
  kind: TrainingKind;
  /** dano mostrado (o mesmo número que sobe na tela) */
  damage: number;
  crit: boolean;
  blocked: boolean;
  /** combo do jogador no momento do golpe */
  combo: number;
}

export interface TrainingSummary {
  hits: number;
  total: number;
  biggest: number;
  bestCombo: number;
  taken: number;
}

export const TRAINING_LIST_MAX = 6;

export class TrainingLog {
  private list: TrainingHit[] = [];
  private nextId = 1;
  private s: TrainingSummary = { hits: 0, total: 0, biggest: 0, bestCombo: 0, taken: 0 };
  version = 0;

  push(h: { dealt: boolean; kind: TrainingKind; rawDamage: number; crit?: boolean; blocked?: boolean; combo?: number }) {
    const damage = h.blocked ? 0 : Math.max(0, displayDamage(h.rawDamage));
    const hit: TrainingHit = { id: this.nextId++, dealt: h.dealt, kind: h.kind, damage, crit: !!h.crit && !h.blocked, blocked: !!h.blocked, combo: Math.max(0, h.combo ?? 0) };
    this.list.push(hit);
    if (this.list.length > TRAINING_LIST_MAX) this.list.shift();
    if (h.dealt) {
      this.s.hits++;
      this.s.total += damage;
      if (damage > this.s.biggest) this.s.biggest = damage;
      if (hit.combo > this.s.bestCombo) this.s.bestCombo = hit.combo;
    } else this.s.taken += damage;
    this.version++;
  }

  /** mais novo primeiro */
  recent(): TrainingHit[] {
    return [...this.list].reverse();
  }
  summary(): TrainingSummary {
    return { ...this.s };
  }
  reset() {
    this.list = [];
    this.s = { hits: 0, total: 0, biggest: 0, bestCombo: 0, taken: 0 };
    this.version++;
  }
}

export function kindOfAttack(t: string | undefined): TrainingKind {
  return t === 'flash' || t === 'strong' || t === 'ultimate' ? t : 'other';
}
