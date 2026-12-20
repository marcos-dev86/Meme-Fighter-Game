import { clamp01 } from './ease';
import { TS, type HitStopKind, type JuiceOpts } from './fightJuice';

/**
 * DINÂMICA DO COMBATE: três peças puras (sem React, sem áudio, sem armazenamento) que fazem a luta responder à força do que acontece.
 *
 *  1. `hitStopForDamage`: o congelamento do golpe cresce com o dano em relação à vida do atingido (e encurta em combos longos).
 *  2. `SfxVariator`: tom e volume dos sons de golpe mudam um pouco a cada vez, sem repetir, e o tom sobe junto com o combo.
 *  3. `MusicDynamics`: a música da luta acelera e fica mais presente perto do nocaute, abaixa na câmera lenta e no ultimate.
 *
 * Só apresentação: nada aqui mexe em dano, vida ou resultado. Em MODO LEVE tudo vale metade (e a música não muda de velocidade).
 */

/* ───────────── 1. hit-stop proporcional ao dano ───────────── */

/** A partir de que fração da vida máxima o golpe já conta como "pesado" (acima disto o freio não cresce mais). */
export const HIT_FRACTION_FULL = 0.12;
/** Golpe comum só ganha um tremidinho de congelamento quando tira pelo menos isto da vida máxima. */
export const NORMAL_STOP_FROM = 0.05;
export const NORMAL_STOP_MAX_MS = 18;
/** Multiplicador mínimo/máximo do freio base do tipo de golpe. */
export const STOP_MULT_MIN = 0.55;
export const STOP_MULT_MAX = 1.5;

/**
 * Quanto congelar (ms) para um golpe que tirou `fraction` (0 a 1) da vida máxima do atingido.
 * - bloqueio e golpe que não tirou vida: nunca congelam;
 * - FORTE/crítico/SUPER: freio base do tipo × (0,55 a 1,5 conforme o dano), limitado a `TS.STOP_CAP`;
 * - golpe comum: nada, exceto um micro-freio (até 18 ms) quando o dano foi grande;
 * - `combo` alto encurta o freio (a luta não pode ficar travando a cada golpe da sequência);
 * - MODO LEVE vale metade; `reduce` (reduzir efeitos) zera.
 */
export function hitStopForDamage(kind: HitStopKind, fraction: number, combo: number, o: JuiceOpts): number {
  if (o.reduce || kind === 'block' || !(fraction > 0)) return 0;
  const f = clamp01(fraction / HIT_FRACTION_FULL);
  let ms: number;
  if (kind === 'normal') {
    ms = fraction >= NORMAL_STOP_FROM ? NORMAL_STOP_MAX_MS * clamp01((fraction - NORMAL_STOP_FROM) / (HIT_FRACTION_FULL - NORMAL_STOP_FROM)) : 0;
  } else {
    ms = TS.STOP[kind] * (STOP_MULT_MIN + (STOP_MULT_MAX - STOP_MULT_MIN) * f);
  }
  if (combo > 3) ms *= Math.max(0.55, 1 - 0.06 * (combo - 3));
  if (o.light) ms *= 0.5;
  return Math.round(Math.min(TS.STOP_CAP, ms));
}

/** Força (0,7 a 1,5) do nocaute a partir do último golpe: um nocaute por golpe enorme aproxima mais a câmera. */
export function koPower(lastFraction: number, kind: HitStopKind): number {
  const f = clamp01(lastFraction / HIT_FRACTION_FULL);
  const kindBonus = kind === 'ult' ? 0.25 : kind === 'crit' ? 0.15 : kind === 'strong' ? 0.07 : 0;
  return Math.min(1.5, 0.7 + 0.55 * f + kindBonus);
}

/* ───────────── 2. variação de som ───────────── */

export const SFX_VARY = {
  /** Variação aleatória de velocidade (tom) para cada lado. */
  RATE: 0.06,
  /** Variação aleatória do volume para cada lado. */
  GAIN: 0.08,
  /** Quanto o tom sobe por golpe de combo, e o teto. */
  COMBO_STEP: 0.015,
  COMBO_MAX: 0.12,
  /** Diferença mínima de tom entre duas execuções seguidas do mesmo som. */
  MIN_DELTA: 0.02,
} as const;

export interface SfxVariation {
  /** Velocidade de reprodução (1 = original; muda o tom). */
  rate: number;
  /** Multiplicador do volume (1 = original). */
  gain: number;
}

/** Subida de tom do combo: 0 até o segundo golpe, +1,5% por golpe depois, até +12%. */
export function comboPitch(combo: number): number {
  return Math.min(SFX_VARY.COMBO_MAX, Math.max(0, combo - 1) * SFX_VARY.COMBO_STEP);
}

/** Sorteia variações de tom e volume e não deixa o mesmo som se repetir igual ao anterior. */
export class SfxVariator {
  private last = new Map<string, number>();
  constructor(private rand: () => number = Math.random) {}

  next(key: string, combo: number, o: { light: boolean }): SfxVariation {
    const k = o.light ? 0.5 : 1;
    const span = SFX_VARY.RATE * k;
    const boost = comboPitch(combo) * k;
    let jitter = (this.rand() * 2 - 1) * span;
    const prev = this.last.get(key);
    if (prev !== undefined && Math.abs(jitter - prev) < SFX_VARY.MIN_DELTA * k) {
      // repetiu: empurra para o outro lado da faixa
      jitter = prev > 0 ? -Math.abs(jitter) - SFX_VARY.MIN_DELTA * k : Math.abs(jitter) + SFX_VARY.MIN_DELTA * k;
      jitter = Math.max(-span, Math.min(span, jitter));
    }
    this.last.set(key, jitter);
    const gain = 1 + (this.rand() * 2 - 1) * SFX_VARY.GAIN * k;
    return { rate: 1 + jitter + boost, gain };
  }

  reset() {
    this.last.clear();
  }
}

/* ───────────── 3. música reativa ───────────── */

export interface MusicInput {
  /** Vida atual / vida máxima de cada lutador (0 a 1). */
  p1Hp: number;
  p2Hp: number;
  finalRound: boolean;
  /** Golpes seguidos do combo do jogador. */
  combo: number;
  /** Câmera lenta do nocaute em andamento. */
  koSlow: boolean;
  /** Ultimate em carga ou no impacto. */
  ultimate: boolean;
  /** Luta terminou (vitória/derrota): a música volta ao normal. */
  ended: boolean;
}

export interface MusicDyn {
  /** Velocidade da música (1 = normal). */
  rate: number;
  /** Multiplicador do volume da música (1 = normal). */
  gain: number;
}

export const MUSIC_NEUTRAL: MusicDyn = { rate: 1, gain: 1 };

export const MUSIC_DYN = {
  NEAR_KO_HP: 0.25,
  RATE_NEAR_KO: 0.04,
  RATE_FINAL: 0.02,
  RATE_COMBO: 0.02,
  RATE_KO_SLOW: -0.1,
  GAIN_KO_SLOW: 0.65,
  GAIN_ULT: 0.55,
  GAIN_TENSE: 1.08,
  RATE_MAX: 1.08,
  RATE_MIN: 0.88,
} as const;

/** Alvo (sem suavização) da música para o estado da luta. Em modo leve não muda a velocidade (só o volume, pela metade). */
export function musicTarget(s: MusicInput, light: boolean): MusicDyn {
  if (s.ended) return MUSIC_NEUTRAL;
  const low = Math.min(s.p1Hp, s.p2Hp);
  const nearKo = low > 0 && low <= MUSIC_DYN.NEAR_KO_HP;
  let rate = 1;
  let gain = 1;
  if (nearKo) {
    rate += MUSIC_DYN.RATE_NEAR_KO * (1 - low / MUSIC_DYN.NEAR_KO_HP * 0.5);
    gain = MUSIC_DYN.GAIN_TENSE;
  }
  if (s.finalRound) rate += MUSIC_DYN.RATE_FINAL;
  if (s.combo >= 5) rate += MUSIC_DYN.RATE_COMBO * clamp01((s.combo - 4) / 6);
  if (s.koSlow) {
    rate += MUSIC_DYN.RATE_KO_SLOW;
    gain = MUSIC_DYN.GAIN_KO_SLOW;
  }
  if (s.ultimate) gain = Math.min(gain, MUSIC_DYN.GAIN_ULT);
  rate = Math.min(MUSIC_DYN.RATE_MAX, Math.max(MUSIC_DYN.RATE_MIN, rate));
  if (light) return { rate: 1, gain: 1 + (gain - 1) * 0.5 };
  return { rate, gain };
}

/**
 * Suaviza o alvo no tempo (nada de salto brusco): sobe devagar, abaixa rápido (o ultimate precisa "abrir espaço" para o impacto).
 * `step` devolve valores arredondados em passos de 0,005 para o áudio não ser reconfigurado a cada quadro.
 */
export class MusicDynamics {
  private rate = 1;
  private gain = 1;

  step(realDt: number, s: MusicInput, light: boolean): MusicDyn {
    const t = musicTarget(s, light);
    this.rate += (t.rate - this.rate) * (1 - Math.exp(-realDt / 700));
    const tau = t.gain < this.gain ? 90 : 500;
    this.gain += (t.gain - this.gain) * (1 - Math.exp(-realDt / tau));
    return { rate: Math.round(this.rate * 200) / 200, gain: Math.round(this.gain * 200) / 200 };
  }

  reset() {
    this.rate = 1;
    this.gain = 1;
  }
}
