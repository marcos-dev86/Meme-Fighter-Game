import { clamp01, easeOutBack, easeOutCubic, lerp, seededRng } from './ease';

/**
 * SUBIR DE NÍVEL JUICY: a linha do tempo da cutscene de Level Up, como função do tempo (PURA). A cutscene que já existia
 * (fundo com as cores do personagem, ele pulando, estrelas, sons) continua; esta sequência desenha POR CIMA, nesta ordem:
 *
 *   Fill the Bar -> Build Up -> (pausa) -> Burst & Shockwave -> Big Text -> Show the Reward -> Numbers Up -> Encerramento
 *
 * Os números mostrados vêm do jogo (`LevelUpInfo` é gravado pelo addXp): nível, pontos de status e XP necessário.
 */
export const LU = {
  FILL_MS: 900,
  BUILD_END: 1500,
  /** Pausa curta antes do impacto: o brilho recua e a tela "respira". */
  BURST_AT: 1700,
  TEXT_AT: 1750,
  TEXT_IN_MS: 380,
  TEXT_OUT_AT: 3500,
  TEXT_OUT_MS: 500,
  REWARD_AT: 2900,
  ROW_GAP_MS: 280,
  ROW_IN_MS: 320,
  NUMBERS_AT: 4000,
  NUMBERS_MS: 1300,
  POP_MS: 350,
  FADE_AT: 6900,
  /** Duração total da cutscene de subir de nível. */
  TOTAL: 7600,
  RING_MS: 700,
  FLASH_MS: 220,
} as const;

export const LEVEL_UP_TEXT_START_SCALE = 1.8;
export const REWARD_ROWS = 3;

export interface LevelUpInfo {
  fromLevel: number;
  toLevel: number;
  /** Pontos de status sem gastar antes e depois (a diferença é o que a subida deu). */
  pointsBefore: number;
  pointsAfter: number;
  /** XP necessário para o próximo nível, no nível antigo e no novo. */
  needFrom: number;
  needTo: number;
  /** Barra de XP (0 a 1) antes de ganhar o XP e depois de subir. */
  xpBefore: number;
  xpAfter: number;
}

export interface LevelUpFrame {
  /** 0 a 1: preenchimento da barra de XP. */
  barPct: number;
  /** 0 a 1: brilho laranja ao redor da barra. */
  glow: number;
  barScale: number;
  /** 0 a 1: flash curto quando a barra chega a 100%. */
  barFlash: number;
  /** ms desde a explosão (-1 antes dela). */
  burstAge: number;
  rings: { p: number; alpha: number }[];
  /** 0 a 1: flash luminoso no personagem. */
  charFlash: number;
  text: { scale: number; alpha: number };
  rows: { alpha: number; dx: number; glint: number }[];
  values: { level: number; points: number; need: number; hi: number; pop: number };
  /** Transparência geral (some no encerramento). */
  alpha: number;
  phase: 'fill' | 'build' | 'pause' | 'burst' | 'text' | 'reward' | 'numbers' | 'end';
}

export function levelUpFrame(t: number, info: LevelUpInfo, light = false): LevelUpFrame {
  const ringCount = light ? 1 : 2;
  // barra de XP: enche até 100% (ease out), fica cheia até a explosão e depois mostra o XP que sobrou no nível novo
  let barPct = t < LU.FILL_MS ? lerp(info.xpBefore, 1, easeOutCubic(t / LU.FILL_MS)) : 1;
  if (t > LU.BURST_AT) barPct = lerp(1, info.xpAfter, easeOutCubic((t - LU.BURST_AT) / 600));
  // brilho: cresce durante o preenchimento, pulsa mais forte no build up, recua na pausa e some depois da explosão
  let glow: number;
  let barScale = 1;
  if (t < LU.FILL_MS) glow = 0.25 + 0.5 * (t / LU.FILL_MS);
  else if (t < LU.BUILD_END) {
    const amp = (t - LU.FILL_MS) / (LU.BUILD_END - LU.FILL_MS);
    const pulse = 0.5 + 0.5 * Math.sin(amp * Math.PI * 2 * 3);
    glow = 0.75 + 0.25 * pulse * amp;
    barScale = 1 + 0.07 * pulse * amp;
  } else if (t < LU.BURST_AT) glow = lerp(1, 0.35, (t - LU.BUILD_END) / (LU.BURST_AT - LU.BUILD_END));
  else glow = Math.max(0, 1 - (t - LU.BURST_AT) / 900);
  const barFlash = t >= LU.FILL_MS && t < LU.FILL_MS + 120 ? 1 - (t - LU.FILL_MS) / 120 : 0;
  const burstAge = t >= LU.BURST_AT ? t - LU.BURST_AT : -1;
  const rings: LevelUpFrame['rings'] = [];
  for (let k = 0; k < ringCount; k++) {
    const age = t - (LU.BURST_AT + k * 140);
    if (age >= 0 && age < LU.RING_MS) {
      const p = age / LU.RING_MS;
      rings.push({ p, alpha: Math.pow(1 - p, 1.5) });
    }
  }
  const charFlash = burstAge >= 0 && burstAge < LU.FLASH_MS ? 1 - burstAge / LU.FLASH_MS : 0;
  // LEVEL UP!: entra a 180% e assenta em 100% com impacto; some suave
  const ta = t - LU.TEXT_AT;
  const tp = clamp01(ta / LU.TEXT_IN_MS);
  const text = {
    scale: ta < 0 ? LEVEL_UP_TEXT_START_SCALE : 1 + (LEVEL_UP_TEXT_START_SCALE - 1) * (1 - easeOutBack(tp, 1.2)),
    alpha: ta < 0 ? 0 : Math.min(1, ta / 120) * (t > LU.TEXT_OUT_AT ? 1 - clamp01((t - LU.TEXT_OUT_AT) / LU.TEXT_OUT_MS) : 1),
  };
  // recompensas: cada atributo entra sozinho (desliza da esquerda) e brilha logo depois
  const rows: LevelUpFrame['rows'] = [];
  for (let i = 0; i < REWARD_ROWS; i++) {
    const start = LU.REWARD_AT + i * LU.ROW_GAP_MS;
    const p = clamp01((t - start) / LU.ROW_IN_MS);
    const g = (t - start - LU.ROW_IN_MS) / 450;
    rows.push({ alpha: easeOutCubic(p), dx: -70 * (1 - easeOutCubic(p)), glint: g > 0 && g < 1 ? Math.sin(Math.PI * g) : 0 });
  }
  // números subindo: do valor antigo ao novo (ease out), destaque durante a contagem e um pulo de escala ao chegar
  const k = easeOutCubic(clamp01((t - LU.NUMBERS_AT) / LU.NUMBERS_MS));
  const endAt = LU.NUMBERS_AT + LU.NUMBERS_MS;
  const counting = t >= LU.NUMBERS_AT && t < endAt;
  const since = t - endAt;
  const hi = counting ? 1 : since >= 0 ? Math.max(0, 1 - since / 700) : 0;
  const pop = since >= 0 && since < LU.POP_MS ? 1 + 0.25 * Math.sin(Math.PI * (since / LU.POP_MS)) : 1;
  const values = {
    level: Math.round(lerp(info.fromLevel, info.toLevel, k)),
    points: Math.round(lerp(info.pointsBefore, info.pointsAfter, k)),
    need: Math.round(lerp(info.needFrom, info.needTo, k)),
    hi,
    pop,
  };
  const alpha = t > LU.FADE_AT ? 1 - clamp01((t - LU.FADE_AT) / (LU.TOTAL - LU.FADE_AT)) : 1;
  const phase: LevelUpFrame['phase'] =
    t >= LU.FADE_AT ? 'end'
    : t >= LU.NUMBERS_AT ? 'numbers'
    : t >= LU.REWARD_AT ? 'reward'
    : t >= LU.TEXT_AT ? 'text'
    : t >= LU.BURST_AT ? 'burst'
    : t >= LU.BUILD_END ? 'pause'
    : t >= LU.FILL_MS ? 'build'
    : 'fill';
  return { barPct, glow, barScale, barFlash, burstAge, rings, charFlash, text, rows, values, alpha, phase };
}

export interface BurstParticle {
  angle: number;
  /** Distância final (px da tela de 720 de altura). */
  reach: number;
  size: number;
  life: number;
}

/** Partículas da explosão ao redor do personagem (metade no modo leve). */
export function burstParticles(light: boolean, seed = 11): BurstParticle[] {
  const n = light ? 14 : 30;
  const rng = seededRng(seed);
  return Array.from({ length: n }, (_, i) => ({ angle: ((i + rng() * 0.8) / n) * Math.PI * 2, reach: 120 + rng() * 200, size: 6 + rng() * 9, life: 650 + rng() * 450 }));
}

/** Onde a partícula está `age` ms depois da explosão (sai rápido, desacelera e some). */
export function burstParticleAt(p: BurstParticle, age: number): { dx: number; dy: number; alpha: number; size: number } {
  const k = clamp01(age / p.life);
  const d = p.reach * easeOutCubic(k);
  return { dx: Math.cos(p.angle) * d, dy: Math.sin(p.angle) * d, alpha: 1 - k, size: p.size * (1 - 0.6 * k) };
}

export interface Sparkle {
  x: number; // -1 a 1, relativo à largura do texto
  y: number; // -1 a 1, relativo à altura do texto
  phase: number;
  size: number;
}

/** Brilhos atrás do LEVEL UP! (menos no modo leve). */
export function textSparkles(light: boolean, seed = 5): Sparkle[] {
  const rng = seededRng(seed);
  return Array.from({ length: light ? 6 : 14 }, () => ({ x: rng() * 2 - 1, y: rng() * 2 - 1, phase: rng(), size: 5 + rng() * 7 }));
}

/** Piscar do brilho: 0 a 1 ao longo do tempo. */
export function sparkleAlpha(s: Sparkle, t: number): number {
  return Math.max(0, Math.sin(((t / 700 + s.phase) % 1) * Math.PI));
}

/** O texto de nível exibido na recompensa no estado final. */
export function infoFromState(level: number, statPoints: number, xp: number, need: number, pointsGained: number, needFrom: number): LevelUpInfo {
  return { fromLevel: Math.max(1, level - 1), toLevel: level, pointsBefore: Math.max(0, statPoints - pointsGained), pointsAfter: statPoints, needFrom, needTo: need, xpBefore: 0.85, xpAfter: need > 0 ? clamp01(xp / need) : 0 };
}
