import { clamp01, easeInOutSine, easeOutBack, easeOutCubic, lerp, seededRng } from './ease';

/**
 * VITÓRIA JUICY: a linha do tempo da tela de fim de partida, como função do tempo (PURA, sem React). A ordem é obrigatória:
 *
 *   confirmar -> Victory Flip -> Win Banner -> Confetti Pop + Fireworks -> Star Rating -> Light Rays + flash -> tela final
 *
 * `t` é o tempo em ms desde que a partida terminou (a luta avança o relógio só fora da pausa). A vitória é processada UMA vez:
 * quem chama só começa o relógio na primeira vez que a partida termina com vitória (ver `victoryStars`, que lê o resultado real).
 */
export const VS = {
  /** Confirmação: o resultado já é vitória; um respiro curto antes do giro. */
  CONFIRM_MS: 150,
  FLIP_AT: 150,
  FLIP_MS: 700,
  /** Depois do pouso o personagem se assenta sozinho (squash que volta ao normal). */
  SETTLE_MS: 150,
  BANNER_AT: 850,
  BANNER_IN_MS: 100,
  BANNER_SHAKE_MS: 300,
  CONFETTI_AT: 1000,
  FIREWORKS_AT: 1000,
  FIREWORKS_MS: 2400,
  FIREWORK_EVERY_MS: 120,
  STARS_AT: 1500,
  STAR_GAP_MS: 120,
  STAR_IN_MS: 320,
  RAYS_AT: 1900,
  RAYS_IN_MS: 300,
  FLASH_MS: 220,
  /** A tela final (título, recompensas e botões) aparece aqui e fica. */
  INFO_AT: 1500,
  INFO_IN_MS: 300,
  /** Fim da parte que só toca uma vez (os raios continuam girando de fundo). */
  END_MS: 3600,
} as const;

export const BANNER_START_SCALE = 2.4;
export const BANNER_SHAKE_PX = 6;
export const STAR_COUNT = 3;
export const CONFETTI_COUNT = 36;
export const FIREWORK_BURST_SIZE = 12;
export const RAY_COUNT = 10;
export const FLIP_LIFT_PX = 150;

export interface VictoryResult {
  won: boolean;
  /** Vida do vencedor no fim (0 a 1). */
  hpPct: number;
  /** Rounds que o vencedor perdeu na partida. */
  roundsLost: number;
}

/**
 * Estrelas pelo resultado REAL: 1 por vencer; 2 se não perdeu nenhum round OU terminou com pelo menos metade da vida;
 * 3 se não perdeu nenhum round E terminou com pelo menos metade da vida. Derrota: 0.
 */
export function victoryStars(r: VictoryResult): number {
  if (!r.won) return 0;
  const clean = r.roundsLost <= 0;
  const healthy = r.hpPct >= 0.5;
  return 1 + (clean || healthy ? 1 : 0) + (clean && healthy ? 1 : 0);
}

export interface FlipFrame {
  /** Graus (0 a 360), já multiplicado pela direção do personagem. */
  rotate: number;
  /** Altura do pulo em px (negativo = para cima). */
  lift: number;
  scaleX: number;
  scaleY: number;
}

/** Victory Flip: agacha (squash), salta esticando (stretch), gira 360 graus, pousa amassando e se assenta. */
export function flipFrame(t: number, dir: 1 | -1 = 1): FlipFrame {
  const a = t - VS.FLIP_AT;
  const idle: FlipFrame = { rotate: 0, lift: 0, scaleX: 1, scaleY: 1 };
  if (a <= 0) return idle;
  const antic = 120; // agacha
  const air = 480; // no ar
  const land = VS.FLIP_MS - antic - air; // amassa ao pousar
  if (a < antic) {
    const k = easeOutCubic(a / antic);
    return { rotate: 0, lift: 0, scaleX: lerp(1, 1.15, k), scaleY: lerp(1, 0.8, k) };
  }
  if (a < antic + air) {
    const p = (a - antic) / air;
    // sobe e desce em parábola; estica no começo da subida e volta ao normal no topo; gira o tempo todo (ease in out)
    const lift = -FLIP_LIFT_PX * 4 * p * (1 - p);
    const stretch = 1 - clamp01(p * 2.2);
    return { rotate: 360 * easeInOutSine(p) * dir, lift, scaleX: lerp(1, 0.88, stretch), scaleY: lerp(1, 1.2, stretch) };
  }
  if (a < VS.FLIP_MS) {
    const k = (a - antic - air) / land;
    const sq = Math.sin(Math.PI * clamp01(k));
    return { rotate: 0, lift: 0, scaleX: 1 + 0.12 * sq, scaleY: 1 - 0.15 * sq };
  }
  const s = clamp01((a - VS.FLIP_MS) / VS.SETTLE_MS);
  const wob = (1 - s) * Math.sin(s * Math.PI * 2) * 0.05;
  return { rotate: 0, lift: 0, scaleX: 1 - wob, scaleY: 1 + wob };
}

export interface BannerFrame {
  scale: number;
  alpha: number;
  shakeX: number;
  shakeY: number;
}

/** Win Banner: entra a 240% e vai a 100% em ~0,1 s (ease out) com um tremor de no máximo 6 px que se apaga. */
export function bannerFrame(t: number): BannerFrame {
  const a = t - VS.BANNER_AT;
  if (a < 0) return { scale: BANNER_START_SCALE, alpha: 0, shakeX: 0, shakeY: 0 };
  const k = easeOutCubic(clamp01(a / VS.BANNER_IN_MS));
  const decay = a < VS.BANNER_SHAKE_MS ? 1 - a / VS.BANNER_SHAKE_MS : 0;
  const amp = BANNER_SHAKE_PX * decay;
  return { scale: lerp(BANNER_START_SCALE, 1, k), alpha: Math.min(1, a / 40), shakeX: Math.sin(a * 0.9) * amp, shakeY: Math.cos(a * 1.3) * amp };
}

export interface StarFrame {
  earned: boolean;
  /** 0 antes de entrar; passa de 1 no impacto e assenta em 1. */
  scale: number;
  rotate: number;
  alpha: number;
  /** ms em que esta estrela entra (para o som). */
  at: number;
}

/** Star Rating: as estrelas entram com 0,12 s de diferença; as não conquistadas aparecem apagadas. */
export function starFrames(t: number, stars: number): StarFrame[] {
  return Array.from({ length: STAR_COUNT }, (_, i) => {
    const at = VS.STARS_AT + i * VS.STAR_GAP_MS;
    const earned = i < stars;
    const p = clamp01((t - at) / VS.STAR_IN_MS);
    if (!earned) return { earned, scale: p > 0 ? 1 : 0, rotate: 0, alpha: p > 0 ? 0.28 * p : 0, at };
    return { earned, scale: p <= 0 ? 0 : easeOutBack(p, 1.7), rotate: (1 - easeOutCubic(p)) * -120, alpha: Math.min(1, p * 3), at };
  });
}

export interface RaysFrame {
  alpha: number;
  /** Rotação total em graus. */
  angle: number;
  /** Flash branco no personagem: 0 a 1. */
  flash: number;
}

/** Light Rays: aparecem depois das estrelas, giram sem parar e dão um flash branco no personagem. */
export function raysFrame(t: number): RaysFrame {
  const a = t - VS.RAYS_AT;
  if (a < 0) return { alpha: 0, angle: 0, flash: 0 };
  return { alpha: 0.5 * easeOutCubic(clamp01(a / VS.RAYS_IN_MS)), angle: a * 0.03, flash: a < VS.FLASH_MS ? 1 - a / VS.FLASH_MS : 0 };
}

/** Quanto da tela final (título, recompensas, botões) já apareceu: 0 a 1. */
export function infoAlpha(t: number): number {
  return easeOutCubic(clamp01((t - VS.INFO_AT) / VS.INFO_IN_MS));
}

export const CONFETTI_COLORS = ['#ff4d6d', '#ffd23f', '#4dd2ff', '#7bed9f', '#c39bff', '#ff9a2e'];

export interface Confetti {
  fromLeft: boolean;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  rot0: number;
  spin: number;
  w: number;
  h: number;
  color: string;
  delay: number;
  life: number;
}

const GRAVITY = 1500; // px/s^2 (arena 1280 x 720)

/** Confetti Pop: metade sai de cada lado da arena, para cima e para dentro (metade das peças no modo leve). */
export function confettiPieces(arenaW: number, arenaH: number, light: boolean, seed = 21): Confetti[] {
  const n = light ? Math.round(CONFETTI_COUNT / 2) : CONFETTI_COUNT;
  const rng = seededRng(seed);
  return Array.from({ length: n }, (_, i) => {
    const fromLeft = i % 2 === 0;
    return {
      fromLeft,
      x0: fromLeft ? -10 : arenaW + 10,
      y0: arenaH * (0.62 + rng() * 0.1),
      vx: (fromLeft ? 1 : -1) * (320 + rng() * 520),
      vy: -(620 + rng() * 520),
      rot0: rng() * 360,
      spin: (rng() - 0.5) * 900,
      w: 8 + rng() * 8,
      h: 12 + rng() * 10,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: Math.floor(i / 2) * 14,
      life: 2300 + rng() * 500,
    };
  });
}

export interface ConfettiPose {
  x: number;
  y: number;
  rotate: number;
  alpha: number;
}

/** Posição da peça `age` ms depois da explosão de confete (null fora da vida dela). */
export function confettiAt(c: Confetti, age: number): ConfettiPose | null {
  const a = (age - c.delay) / 1000;
  if (a < 0 || a * 1000 > c.life) return null;
  const drag = Math.exp(-a * 0.9); // o vento tira velocidade lateral
  const x = c.x0 + (c.vx * (1 - drag)) / 0.9;
  const y = c.y0 + c.vy * a + 0.5 * GRAVITY * a * a;
  const k = (a * 1000) / c.life;
  return { x, y, rotate: c.rot0 + c.spin * a, alpha: k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1 };
}

export interface FireworkSpark {
  burst: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  born: number;
  life: number;
  cx: number;
  cy: number;
}

/** Quantas explosões de fogos existem (uma a cada ~0,12 s; modo leve: metade das explosões). */
export function fireworkBursts(light: boolean): number {
  const every = light ? VS.FIREWORK_EVERY_MS * 2 : VS.FIREWORK_EVERY_MS;
  return Math.floor(VS.FIREWORKS_MS / every);
}

/** Fogos de fundo: ~12 faíscas por explosão (6 no modo leve), explosões no alto da arena, cores variadas. */
export function fireworkSparks(arenaW: number, arenaH: number, light: boolean, seed = 33): FireworkSpark[] {
  const rng = seededRng(seed);
  const every = light ? VS.FIREWORK_EVERY_MS * 2 : VS.FIREWORK_EVERY_MS;
  const per = light ? FIREWORK_BURST_SIZE / 2 : FIREWORK_BURST_SIZE;
  const bursts = fireworkBursts(light);
  const out: FireworkSpark[] = [];
  for (let b = 0; b < bursts; b++) {
    const cx = arenaW * (0.12 + rng() * 0.76);
    const cy = arenaH * (0.1 + rng() * 0.32);
    const color = CONFETTI_COLORS[Math.floor(rng() * CONFETTI_COLORS.length)];
    const reach = 70 + rng() * 80;
    for (let k = 0; k < per; k++) {
      const ang = ((k + rng() * 0.5) / per) * Math.PI * 2;
      out.push({ burst: b, dx: Math.cos(ang) * reach, dy: Math.sin(ang) * reach, size: 5 + rng() * 4, color, born: VS.FIREWORKS_AT + b * every, life: 650, cx, cy });
    }
  }
  return out;
}

/** Onde a faísca está no instante t (null antes de nascer ou depois de apagar): sai rápido, desacelera e cai um pouco. */
export function fireworkAt(s: FireworkSpark, t: number): { x: number; y: number; alpha: number; size: number } | null {
  const a = t - s.born;
  if (a < 0 || a > s.life) return null;
  const k = a / s.life;
  const d = easeOutCubic(k);
  return { x: s.cx + s.dx * d, y: s.cy + s.dy * d + 40 * k * k, alpha: 1 - k * k, size: s.size * (1 - 0.5 * k) };
}

/** Marcos da sequência que tocam som uma única vez: devolve os que passaram de `prev` (exclusivo) até `now` (inclusivo). */
export type VictoryCue = 'flip' | 'banner' | 'confetti' | 'star0' | 'star1' | 'star2' | 'rays';
export function victoryCues(prev: number, now: number, stars: number): VictoryCue[] {
  const at: [VictoryCue, number][] = [
    ['flip', VS.FLIP_AT],
    ['banner', VS.BANNER_AT],
    ['confetti', VS.CONFETTI_AT],
    ['star0', VS.STARS_AT],
    ['star1', VS.STARS_AT + VS.STAR_GAP_MS],
    ['star2', VS.STARS_AT + 2 * VS.STAR_GAP_MS],
    ['rays', VS.RAYS_AT],
  ];
  return at.filter(([cue, ms]) => ms > prev && ms <= now && !(cue.startsWith('star') && Number(cue[4]) >= stars)).map(([c]) => c);
}
