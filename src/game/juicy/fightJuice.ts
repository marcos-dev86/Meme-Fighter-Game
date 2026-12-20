import { clamp01, easeOutBack, easeOutCubic, lerp } from './ease';

/**
 * JUICE DA LUTA (Parte 6): hit-stop, câmera lenta no golpe final, zoom dinâmico, letreiro de round, quase-KO, palavras de combo,
 * brilho do ultimate pronto, sombras e poeira. Tudo aqui é PURO (sem React, sem armazenamento) e é função do tempo, como combo,
 * vida suave, Level Up, vitória e ultimate. Não altera dano, vida nem fórmula nenhuma: o único efeito sobre a simulação é a ESCALA DE
 * TEMPO (hit-stop e câmera lenta), que freia ou estica o relógio do quadro por frações de segundo, sempre pelo mesmo caminho.
 *
 * Opções de todos os efeitos: `light` (MODO LEVE: menos partículas e metade da intensidade) e `reduce` (acessibilidade: sem
 * tremor, sem flash, sem pulsar e sem freio de tempo; ligada na Parte 8).
 */

export interface JuiceOpts {
  light: boolean;
  reduce: boolean;
}

/* ───────────── escala de tempo: hit-stop e câmera lenta ───────────── */

export type HitStopKind = 'normal' | 'strong' | 'crit' | 'ult' | 'block';

export const TS = {
  /** Congelamento (ms) por tipo de golpe confirmado. Golpe comum e bloqueio não congelam. */
  STOP: { normal: 0, block: 0, strong: 45, crit: 70, ult: 110 } as Record<HitStopKind, number>,
  KO_STOP: 120,
  /** Câmera lenta: no nocaute que decide a luta e no nocaute comum de round. */
  SLOW_FINAL: { ms: 950, scale: 0.28 },
  SLOW_ROUND: { ms: 420, scale: 0.55 },
  /** Nunca deixa o freio passar disto em sequência (vários golpes juntos não travam o jogo). */
  STOP_CAP: 140,
} as const;

/** Quanto tempo congelar para um golpe. Em modo leve vale metade; com `reduce` ligado, nada. */
export function hitStopMs(kind: HitStopKind, o: JuiceOpts): number {
  if (o.reduce) return 0;
  return Math.round(TS.STOP[kind] * (o.light ? 0.5 : 1));
}

/**
 * Relógio da luta: `step(realDt)` devolve a escala (0 a 1) que a luta aplica ao tempo do quadro. 0 = congelado (hit-stop), 0.28 = câmera lenta.
 * O hit-stop sempre termina porque conta em tempo REAL, e a câmera lenta volta ao normal com uma rampa suave no fim.
 */
export class TimeScaler {
  private stopLeft = 0;
  private slowLeft = 0;
  private slowTotal = 0;
  private slowScale = 1;

  hitStop(ms: number) {
    if (ms <= 0) return;
    this.stopLeft = Math.min(TS.STOP_CAP, Math.max(this.stopLeft, ms));
  }

  slowMo(ms: number, scale: number) {
    if (ms <= 0) return;
    if (this.slowLeft <= 0 || scale < this.slowScale) {
      this.slowTotal = ms;
      this.slowLeft = ms;
      this.slowScale = scale;
    }
  }

  reset() {
    this.stopLeft = 0;
    this.slowLeft = 0;
  }

  isStopped(): boolean {
    return this.stopLeft > 0;
  }
  isSlow(): boolean {
    return this.slowLeft > 0;
  }

  step(realDt: number): number {
    if (this.stopLeft > 0) {
      this.stopLeft = Math.max(0, this.stopLeft - realDt);
      return 0;
    }
    if (this.slowLeft > 0) {
      this.slowLeft = Math.max(0, this.slowLeft - realDt);
      // 60% do tempo na velocidade lenta, depois sobe até 1 de forma suave
      const p = 1 - this.slowLeft / this.slowTotal;
      const ramp = clamp01((p - 0.6) / 0.4);
      return lerp(this.slowScale, 1, easeOutCubic(ramp));
    }
    return 1;
  }
}

/* ───────────── câmera dinâmica ───────────── */

export const CAM = {
  KICK_UP_MS: 60,
  KICK_MS: 260,
  STRONG: 0.014,
  CRIT: 0.028,
  KO_ROUND: 0.035,
  KO_FINAL: 0.075,
  KO_HOLD_MS: 520,
  KO_OUT_MS: 420,
} as const;

export interface CameraVisual {
  /** Multiplicador da escala da arena (1 = normal). */
  zoom: number;
  /** Deslocamento em px da arena que mantém o ponto de foco no lugar enquanto aproxima. */
  tx: number;
  ty: number;
  /** Inclinação em graus (só no nocaute: a câmera "cai" junto com o derrubado). Ausente = 0. */
  roll?: number;
}

const CAM_IDLE: CameraVisual = { zoom: 1, tx: 0, ty: 0 };

/** Inclinação máxima da câmera no nocaute (graus): pequena no round, maior na luta decidida. */
export const KO_ROLL = { ROUND: 0.9, FINAL: 1.7 } as const;

export class CameraKick {
  private kickAge = -1;
  private kickAmt = 0;
  private kx = 0;
  private ky = 0;
  private koAge = -1;
  private koAmt = 0;
  private kox = 0;
  private koy = 0;
  private koRoll = 0;
  /** Ponto do vencedor: no fim do nocaute o foco desliza do corpo caído para o meio dos dois. */
  private kwx = 0;
  private kwy = 0;
  private hasWinner = false;

  /** Pancada de câmera num golpe forte ou crítico (aproxima e volta). */
  kick(x: number, y: number, amount: number, o: JuiceOpts) {
    if (o.reduce || amount <= 0) return;
    const amt = amount * (o.light ? 0.5 : 1);
    if (this.kickAge >= 0 && this.kickAge < CAM.KICK_MS && amt < this.kickAmt * (1 - this.kickAge / CAM.KICK_MS)) return;
    this.kickAge = 0;
    this.kickAmt = amt;
    this.kx = x;
    this.ky = y;
  }

  /** Aproximação no nocaute: sobe, segura (durante a câmera lenta) e volta. */
  koZoom(x: number, y: number, final: boolean, o: JuiceOpts, ko?: { power?: number; dir?: 1 | -1 }) {
    if (o.reduce) return;
    const power = Math.min(1.5, Math.max(0.5, ko?.power ?? 1));
    this.koAge = 0;
    this.koAmt = (final ? CAM.KO_FINAL : CAM.KO_ROUND) * power * (o.light ? 0.6 : 1);
    this.koRoll = (final ? KO_ROLL.FINAL : KO_ROLL.ROUND) * power * (ko?.dir ?? 0) * (o.light ? 0.5 : 1);
    this.kox = x;
    this.koy = y;
    this.hasWinner = false;
  }

  /** Durante o nocaute: acompanha o corpo caindo (suavizado) e informa onde está o vencedor. Sem efeito fora do nocaute. */
  koTrack(x: number, y: number, winner?: { x: number; y: number }) {
    if (this.koAge < 0) return;
    const k = 0.25;
    this.kox += (x - this.kox) * k;
    this.koy += (y - this.koy) * k;
    if (winner) {
      this.kwx = winner.x;
      this.kwy = winner.y;
      this.hasWinner = true;
    }
  }

  isKoActive(): boolean {
    return this.koAge >= 0;
  }

  reset() {
    this.kickAge = -1;
    this.koAge = -1;
    this.koRoll = 0;
    this.hasWinner = false;
  }

  step(realDt: number) {
    if (this.kickAge >= 0) {
      this.kickAge += realDt;
      if (this.kickAge > CAM.KICK_MS) this.kickAge = -1;
    }
    if (this.koAge >= 0) {
      this.koAge += realDt;
      if (this.koAge > CAM.KO_HOLD_MS + CAM.KO_OUT_MS + 120) this.koAge = -1;
    }
  }

  visual(arenaW: number, arenaH: number): CameraVisual {
    if (this.kickAge < 0 && this.koAge < 0) return CAM_IDLE;
    let kz = 0;
    if (this.kickAge >= 0) {
      const up = clamp01(this.kickAge / CAM.KICK_UP_MS);
      const down = clamp01((this.kickAge - CAM.KICK_UP_MS) / (CAM.KICK_MS - CAM.KICK_UP_MS));
      kz = this.kickAmt * up * (1 - easeOutCubic(down));
    }
    let oz = 0;
    let roll = 0;
    let kfx = this.kox;
    let kfy = this.koy;
    if (this.koAge >= 0) {
      const up = easeOutCubic(clamp01(this.koAge / 140));
      const out = clamp01((this.koAge - CAM.KO_HOLD_MS) / CAM.KO_OUT_MS);
      const env = up * (1 - easeOutCubic(out));
      oz = this.koAmt * env;
      roll = this.koRoll * env;
      if (this.hasWinner) {
        // na segunda metade da câmera lenta o foco desliza até o meio entre o caído e o vencedor
        const slide = 0.5 * easeOutCubic(clamp01((this.koAge - CAM.KO_HOLD_MS * 0.45) / (CAM.KO_HOLD_MS * 0.8)));
        kfx += (this.kwx - kfx) * slide;
        kfy += (this.kwy - kfy) * slide;
      }
    }
    // foco: o efeito mais forte manda no ponto para onde a câmera se aproxima
    const useKo = oz >= kz;
    const fx = useKo ? kfx : this.kx;
    const fy = useKo ? kfy : this.ky;
    const z = kz + oz;
    const v: CameraVisual = { zoom: 1 + z, tx: (arenaW / 2 - fx) * z, ty: (arenaH / 2 - fy) * z };
    if (roll !== 0) v.roll = roll;
    return v;
  }
}

/* ───────────── letreiro: ROUND n / FINAL ROUND / LUTE! ───────────── */

export type AnnounceKind = 'round' | 'final' | 'fight';

export interface AnnounceFrame {
  scale: number;
  alpha: number;
  rotate: number;
  /** Clarão branco da tela (só no LUTE!). */
  flash: number;
}

export const AN = { ROUND_IN_MS: 280, FIGHT_IN_MS: 240, FIGHT_FLASH_MS: 170 } as const;

/** Round decisivo: os dois estão a UM round de vencer (e a luta tem mais de um round). */
export function isFinalRound(p1Wins: number, p2Wins: number, roundsToWin: number): boolean {
  return roundsToWin >= 2 && p1Wins === roundsToWin - 1 && p2Wins === roundsToWin - 1;
}

/** `age` = ms desde que o letreiro apareceu. */
export function announceFrame(kind: AnnounceKind, age: number, o: JuiceOpts): AnnounceFrame {
  const a = Math.max(0, age);
  if (kind === 'fight') {
    const k = clamp01(a / AN.FIGHT_IN_MS);
    // estoura grande, passa do ponto e assenta: 0.4 -> 1.5 -> 1
    const scale = k < 0.5 ? lerp(0.4, 1.5, easeOutCubic(k / 0.5)) : lerp(1.5, 1, easeOutCubic((k - 0.5) / 0.5));
    return { scale: o.reduce ? 1 : scale, alpha: clamp01(a / 40), rotate: 0, flash: o.reduce ? 0 : (o.light ? 0.25 : 0.45) * (1 - clamp01(a / AN.FIGHT_FLASH_MS)) ** 2 };
  }
  const k = clamp01(a / AN.ROUND_IN_MS);
  const start = kind === 'final' ? 3 : 2.4;
  const scale = lerp(start, 1, easeOutBack(k));
  // FINAL ROUND balança um pouco enquanto fica na tela
  const rotate = kind === 'final' && !o.reduce ? Math.sin(a * 0.02) * 2.2 * (1 - clamp01(a / 900)) : 0;
  return { scale: o.reduce ? 1 : scale, alpha: clamp01(a / 70), rotate, flash: 0 };
}

/* ───────────── quase KO ───────────── */

export const NEAR_KO_HP = 0.2;

export interface NearKoFrame {
  active: boolean;
  /** 0 a 1: quão perto do zero (1 = a vida acabando). */
  severity: number;
  /** Opacidade da borda vermelha (0 a ~0.5). */
  vignette: number;
  /** Tremor horizontal da barra, em px. */
  barShake: number;
}

const NEAR_OFF: NearKoFrame = { active: false, severity: 0, vignette: 0, barShake: 0 };

export function nearKoFrame(hpPct: number, tMs: number, o: JuiceOpts): NearKoFrame {
  if (!(hpPct > 0) || hpPct > NEAR_KO_HP) return NEAR_OFF;
  const sev = clamp01((NEAR_KO_HP - hpPct) / NEAR_KO_HP);
  if (o.reduce) return { active: true, severity: sev, vignette: 0.12 + 0.08 * sev, barShake: 0 };
  const pulse = 0.5 + 0.5 * Math.sin(tMs * (0.006 + 0.006 * sev));
  const vignette = (0.16 + 0.3 * sev) * (0.55 + 0.45 * pulse) * (o.light ? 0.7 : 1);
  const barShake = Math.sin(tMs * 0.09) * (1.2 + 2.2 * sev) * (o.light ? 0.5 : 1);
  return { active: true, severity: sev, vignette, barShake };
}

/** Batida do "coração" (para um pulso extra): true quando o relógio cruza um múltiplo do período (mais rápido quanto mais perto do KO). */
export function nearKoBeat(prevMs: number, nowMs: number, hpPct: number): boolean {
  if (!(hpPct > 0) || hpPct > NEAR_KO_HP) return false;
  const period = lerp(1100, 650, clamp01((NEAR_KO_HP - hpPct) / NEAR_KO_HP));
  return Math.floor(nowMs / period) > Math.floor(prevMs / period);
}

/* ───────────── palavras de combo ───────────── */

/** Marcos do combo e a palavra de cada um (chave de tradução combo_word_<n>). */
export const COMBO_MILESTONES = [5, 10, 20, 30, 50] as const;
export const COMBO_WORD_MS = 950;
export const COMBO_WORD_COLORS = ['#fff3a0', '#ffd23f', '#ff9a2e', '#ff5a3c', '#ff3bd0'] as const;

export interface ComboWordVisual {
  /** Índice do marco (0 a 4). */
  index: number;
  scale: number;
  alpha: number;
  /** Quanto subiu, em px (negativo = para cima). */
  dy: number;
  color: string;
}

export class ComboWords {
  private last = 0;
  private word: { index: number; age: number } | null = null;
  /** Quantas palavras já saíram (teste). */
  shown = 0;

  /** Chame com o tamanho da sequência atual a cada quadro. Dispara UMA palavra por marco atravessado (a maior). */
  update(count: number) {
    if (count < this.last) {
      this.last = count;
      return;
    }
    let hit = -1;
    COMBO_MILESTONES.forEach((m, i) => {
      if (this.last < m && count >= m) hit = i;
    });
    this.last = count;
    if (hit >= 0) {
      this.word = { index: hit, age: 0 };
      this.shown += 1;
    }
  }

  reset() {
    this.last = 0;
    this.word = null;
  }

  step(realDt: number) {
    if (!this.word) return;
    this.word.age += realDt;
    if (this.word.age > COMBO_WORD_MS) this.word = null;
  }

  visual(o: JuiceOpts): ComboWordVisual | null {
    const w = this.word;
    if (!w) return null;
    const inK = clamp01(w.age / 170);
    const outK = clamp01((w.age - (COMBO_WORD_MS - 260)) / 260);
    return {
      index: w.index,
      scale: o.reduce ? 1 : lerp(0.5, 1, easeOutBack(inK)) * (1 + w.index * 0.06),
      alpha: clamp01(w.age / 50) * (1 - outK),
      dy: -40 * easeOutCubic(clamp01(w.age / COMBO_WORD_MS)),
      color: COMBO_WORD_COLORS[w.index],
    };
  }
}

/* ───────────── ultimate pronto ───────────── */

export interface UltReadyFrame {
  /** 0 a 1: brilho pulsando da barra de energia cheia. */
  glow: number;
  /** Escala da barra (1 a ~1.12). */
  scale: number;
}

export function ultReadyFrame(tMs: number, o: JuiceOpts): UltReadyFrame {
  if (o.reduce) return { glow: 0.6, scale: 1 };
  const pulse = 0.5 + 0.5 * Math.sin(tMs * 0.008);
  return { glow: 0.35 + 0.65 * pulse, scale: 1 + 0.1 * pulse * (o.light ? 0.5 : 1) };
}

/** true no quadro em que a energia ACABOU de encher (para o som e a vibração, uma vez). */
export function ultReadyEdge(wasFull: boolean, isFull: boolean): boolean {
  return !wasFull && isFull;
}

/* ───────────── sombras ───────────── */

export interface ShadowFrame {
  /** Largura em px (a sombra encolhe com a altura). */
  width: number;
  height: number;
  alpha: number;
}

/** `feetY` = onde estão os pés do lutador; `groundY` = o chão. Quanto mais alto, menor e mais fraca. */
export function shadowFrame(feetY: number, groundY: number, bodyWidth: number): ShadowFrame {
  const h = Math.max(0, groundY - feetY);
  const k = clamp01(h / 260);
  const width = bodyWidth * lerp(0.95, 0.5, k);
  return { width, height: Math.max(8, width * 0.16), alpha: lerp(0.4, 0.14, k) };
}

/* ───────────── poeira (pouso e arrancada) ───────────── */

export type MotionEvent = { kind: 'land'; x: number; strength: number } | { kind: 'dash'; x: number; dir: 1 | -1 };

/**
 * Observa um lutador por quadro e avisa quando ele POUSOU ou começou uma arrancada, para a poeira. Só lê; nunca mexe no lutador.
 * Um observador por lutador.
 */
export class MotionWatcher {
  private wasGrounded = true;
  private wasDashing = false;
  private fall = 0;

  observe(s: { grounded: boolean; vy: number; dashing: boolean; x: number; dir: 1 | -1 }): MotionEvent | null {
    let ev: MotionEvent | null = null;
    if (!s.grounded) this.fall = Math.max(this.fall, s.vy);
    if (s.grounded && !this.wasGrounded) {
      const strength = clamp01(this.fall / 16);
      if (strength > 0.15) ev = { kind: 'land', x: s.x, strength };
      this.fall = 0;
    } else if (s.dashing && !this.wasDashing) {
      ev = { kind: 'dash', x: s.x, dir: s.dir };
    }
    this.wasGrounded = s.grounded;
    this.wasDashing = s.dashing;
    return ev;
  }

  reset() {
    this.wasGrounded = true;
    this.wasDashing = false;
    this.fall = 0;
  }
}

/* ───────────── pose de carga do ultimate, por personagem ───────────── */

export type ChargePose = 'crouch' | 'rise' | 'shake' | 'expand';

export const CHARGE_POSE: Record<string, ChargePose> = {
  dogge: 'crouch',
  gadigago: 'rise',
  orc: 'expand',
  soldier: 'crouch',
  dogking: 'expand',
  tank: 'shake',
  ninja: 'rise',
  mystic: 'rise',
  green_dragon: 'expand',
  ice_dragon: 'shake',
  shadow_dragon: 'crouch',
  troll_face: 'shake',
  cara_tranquilo: 'crouch',
  sahur: 'shake',
  sahur_god: 'rise',
  sahur_evil: 'crouch',
  poseidon: 'rise',
  sea_beast: 'expand',
};

export interface PoseFrame {
  scaleX: number;
  scaleY: number;
  shiftX: number;
  lift: number;
}

export const POSE_IDLE: PoseFrame = { scaleX: 1, scaleY: 1, shiftX: 0, lift: 0 };

/** `p` = progresso da carga (0 a 1), `tMs` = relógio para o tremor. Só desenho: a posição e a caixa de golpe do lutador não mudam. */
export function chargePoseFrame(key: string, p: number, tMs: number, o: JuiceOpts): PoseFrame {
  if (o.reduce || p <= 0) return POSE_IDLE;
  const k = easeOutCubic(clamp01(p));
  const kind = CHARGE_POSE[key] ?? 'crouch';
  const f = o.light ? 0.6 : 1;
  switch (kind) {
    case 'crouch':
      return { scaleX: 1 + 0.07 * k * f, scaleY: 1 - 0.1 * k * f, shiftX: 0, lift: 0 };
    case 'rise':
      return { scaleX: 1 + 0.03 * k * f, scaleY: 1 + 0.05 * k * f, shiftX: 0, lift: -16 * k * f };
    case 'expand':
      return { scaleX: 1 + 0.1 * k * f, scaleY: 1 + 0.1 * k * f, shiftX: 0, lift: 0 };
    case 'shake':
      return { scaleX: 1 + 0.03 * k * f, scaleY: 1 - 0.03 * k * f, shiftX: Math.sin(tMs * 0.11) * 3.5 * k * f, lift: 0 };
  }
}
