/**
 * PLACAR DA LUTA para as conquistas. Arquivo PURO (sem React, sem armazenamento): a tela de batalha só avisa o que aconteceu
 * (golpe confirmado, round terminado) e, no fim da partida, pede `fightStatUpdates` para saber quais contadores da conta mudam.
 * Nada aqui mexe em dano, vida ou balanceamento: só LÊ o que a luta já resolveu.
 */

export type TallyAttack = 'flash' | 'strong' | 'ultimate';

/** Tempo sem acertar que quebra a sequência de golpes (mesma ordem de grandeza do contador de combo da tela). */
export const STREAK_GAP_MS = 2400;
/** Vitória "relâmpago": tempo total de luta (só o tempo em que dava para bater, sem as aberturas de round). */
export const QUICK_WIN_MS = 40000;
/** "No limite": termina com 10% de vida ou menos. "Um fio de vida": 2% ou menos. */
export const CLUTCH_HP = 0.1;
export const CLUTCH_1PCT_HP = 0.02;
/** Madrugada (hora local): da meia-noite até antes das 5h. */
export const NIGHT_FROM = 0;
export const NIGHT_TO = 5;

export interface StatUpdate {
  key: string;
  value: number;
  mode: 'add' | 'max';
}

export interface FightContext {
  won: boolean;
  /** Vida do jogador no fim da partida (0 a 1). */
  hpPct: number;
  /** 'free' = VERSUS; as outras são luta de história, chefe, rival ou torre. */
  kind: string;
  difficulty?: string;
  /** Hora local 0-23 (injetada para o teste). */
  hour: number;
}

export class FightTally {
  hitsLanded = 0;
  hitsTaken = 0;
  blocks = 0;
  ultsLanded = 0;
  fightMs = 0;
  /** Maior sequência de golpes seguidos (sem levar dano e sem parar mais que STREAK_GAP_MS). */
  bestStreak = 0;
  private streak = 0;
  private sinceHit = 0;
  /** Resultado de cada round, na ordem (true = o jogador ganhou o round). */
  rounds: boolean[] = [];
  roundsWonByTime = 0;
  private lastHitByPlayer = false;
  private lastPlayerAttack: TallyAttack | null = null;
  private lastRoundByKo = false;

  /** Um golpe confirmado (ver `onConfirm` da tela de batalha). */
  hit(h: { byPlayer: boolean; dealt: number; blocked: boolean; attack?: TallyAttack }) {
    if (h.byPlayer) {
      if (h.blocked || h.dealt <= 0) return;
      this.hitsLanded += 1;
      if (h.attack === 'ultimate') this.ultsLanded += 1;
      this.streak += 1;
      this.sinceHit = 0;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      this.lastHitByPlayer = true;
      this.lastPlayerAttack = h.attack ?? null;
    } else {
      if (h.blocked) this.blocks += 1;
      if (h.dealt > 0) {
        this.hitsTaken += 1;
        this.streak = 0;
        this.lastHitByPlayer = false;
      }
    }
  }

  /** Avança o relógio da luta (só na fase de luta). */
  tick(dt: number) {
    this.fightMs += dt;
    this.sinceHit += dt;
    if (this.streak > 0 && this.sinceHit > STREAK_GAP_MS) this.streak = 0;
  }

  roundEnded(r: { playerWon: boolean; byTime: boolean }) {
    this.rounds.push(r.playerWon);
    if (r.playerWon && r.byTime) this.roundsWonByTime += 1;
    this.lastRoundByKo = !r.byTime;
    this.streak = 0;
  }

  get roundsLost(): number {
    return this.rounds.filter((w) => !w).length;
  }
  get perfect(): boolean {
    return this.hitsTaken === 0;
  }
  /** O golpe que decidiu a partida foi um ultimate do jogador (nocaute). */
  get finishedWithUltimate(): boolean {
    return this.lastRoundByKo && this.lastHitByPlayer && this.lastPlayerAttack === 'ultimate';
  }
}

/** Madrugada? */
export function isNightHour(hour: number): boolean {
  return hour >= NIGHT_FROM && hour < NIGHT_TO;
}

/** Contadores da conta que mudam ao fim de uma partida. A sequência de vitórias é tratada à parte (noteFightResult). */
export function fightStatUpdates(t: FightTally, c: FightContext): StatUpdate[] {
  const out: StatUpdate[] = [];
  const add = (key: string, value = 1) => {
    if (value > 0) out.push({ key, value, mode: 'add' });
  };
  const max = (key: string, value: number) => {
    if (value > 0) out.push({ key, value, mode: 'max' });
  };
  add('hits_landed', t.hitsLanded);
  add('blocks_total', t.blocks);
  add('ults_landed', t.ultsLanded);
  add('rounds_won_by_time', t.roundsWonByTime);
  max('best_combo', t.bestStreak);
  max('max_blocks_fight', t.blocks);
  max('max_ults_fight', t.ultsLanded);
  if (isNightHour(c.hour)) add('night_fights');
  if (!c.won) return out;

  if (t.perfect) add('perfect_wins');
  if (t.roundsLost === 0) add('sweep_wins');
  if (t.rounds.length > 0 && t.rounds[0] === false) add('comeback_wins');
  if (c.hpPct <= CLUTCH_HP) add('clutch_wins');
  if (c.hpPct > 0 && c.hpPct <= CLUTCH_1PCT_HP) add('clutch_1pct');
  if (t.fightMs > 0 && t.fightMs <= QUICK_WIN_MS) add('quick_wins');
  if (t.finishedWithUltimate) {
    add('ult_finishers');
    if (t.perfect) add('perfect_ult_finishers');
  }
  if (c.kind === 'free' && c.difficulty === 'hardcore' && t.perfect) add('hardcore_perfect_wins');
  return out;
}
