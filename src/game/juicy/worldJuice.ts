/**
 * Juice do MUNDO e da INTERFACE (Parte 7). Arquivo PURO (sem React e sem estado do jogo): tudo são funções do tempo, listas pequenas
 * e constantes, para os testes conferirem os números e a tela só desenhar. Nenhum efeito aqui altera moedas, XP, diamantes, itens ou
 * qualquer regra: eles só MOSTRAM o que o jogo já decidiu.
 */
import { clamp01, easeInOutSine, easeOutBack, easeOutCubic, lerp, seededRng } from './ease';
import { RARITY_COLOR, RARITY_ORDER, type Rarity } from '@/game/items/rarity';

export interface WorldJuiceOpts {
  /** MODO LEVE: menos partículas e efeitos mais curtos. */
  light: boolean;
  /** Acessibilidade (Parte 8): sem tremor, clarão nem movimento exagerado. */
  reduce: boolean;
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 1. Números flutuantes ao coletar (moedas, XP, diamantes, itens)
 * ---------------------------------------------------------------------------------------------------------------------------- */

export type PopKind = 'coin' | 'xp' | 'gem' | 'item' | 'heal';

export const POP_COLORS: Record<PopKind, string> = { coin: '#ffd23f', xp: '#7dffb0', gem: '#8be9ff', item: '#ffffff', heal: '#ff7a8a' };
export const POP_LIFE_MS = 1100;
export const POP_MAX = 12;

export interface PopFrame {
  /** Deslocamento vertical em px (negativo = sobe). */
  dy: number;
  alpha: number;
  scale: number;
}

/** O número nasce pequeno, estoura até ~1,25 nos primeiros 180 ms, assenta em 1, sobe e some nos últimos 35%. */
export function popFrame(age: number, o: WorldJuiceOpts): PopFrame {
  const life = o.light ? POP_LIFE_MS * 0.7 : POP_LIFE_MS;
  const u = clamp01(age / life);
  const rise = o.reduce ? 24 : o.light ? 34 : 52;
  const dy = -rise * easeOutCubic(u);
  const alpha = u < 0.65 ? 1 : 1 - (u - 0.65) / 0.35;
  let scale = 1;
  if (!o.reduce) {
    const k = clamp01(age / 180);
    scale = k < 1 ? 0.6 + (1.25 - 0.6) * easeOutCubic(k) : 1.25 - 0.25 * clamp01((age - 180) / 160);
  }
  return { dy, alpha: clamp01(alpha), scale: Math.max(0.5, scale) };
}

export interface PopItem {
  id: number;
  x: number;
  y: number;
  text: string;
  kind: PopKind;
  age: number;
  /** Cor própria (item raro usa a cor da raridade). */
  color?: string;
  /** Deslocamento lateral de quem nasceu no mesmo ponto (para não se sobrepor). */
  slot: number;
}

/** Lista de números flutuantes: no máximo POP_MAX, os mais velhos saem primeiro; quem nasce no mesmo ponto sobe lado a lado. */
export class PopList {
  items: PopItem[] = [];
  private nextId = 1;

  add(p: { x: number; y: number; text: string; kind: PopKind; color?: string }): PopItem {
    const near = this.items.filter((i) => Math.hypot(i.x - p.x, i.y - p.y) < 20 && i.age < 400).length;
    const it: PopItem = { id: this.nextId++, x: p.x, y: p.y, text: p.text, kind: p.kind, color: p.color, age: 0, slot: near };
    this.items.push(it);
    if (this.items.length > POP_MAX) this.items.splice(0, this.items.length - POP_MAX);
    return it;
  }

  step(dtMs: number, o: WorldJuiceOpts) {
    const life = o.light ? POP_LIFE_MS * 0.7 : POP_LIFE_MS;
    for (const i of this.items) i.age += dtMs;
    this.items = this.items.filter((i) => i.age < life);
  }

  clear() {
    this.items = [];
  }
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 2. Faixa dourada de MISSÃO CONCLUÍDA (fila: uma de cada vez)
 * ---------------------------------------------------------------------------------------------------------------------------- */

export const BANNER = { IN_MS: 380, HOLD_MS: 2900, OUT_MS: 320, GAP_MS: 160 } as const;
export const BANNER_TOTAL_MS = BANNER.IN_MS + BANNER.HOLD_MS + BANNER.OUT_MS;

export interface BannerFrame {
  /** 0 = escondida acima da tela, 1 = no lugar (passa de 1 e volta no pouso). */
  slide: number;
  alpha: number;
  /** Brilho que varre a faixa, 0 a 1 (negativo = ainda não começou). */
  shine: number;
  scale: number;
}

export function bannerGoldFrame(age: number, o: WorldJuiceOpts): BannerFrame {
  if (age < 0 || age >= BANNER_TOTAL_MS) return { slide: 0, alpha: 0, shine: -1, scale: 1 };
  let slide = 1;
  if (age < BANNER.IN_MS) slide = o.reduce ? easeOutCubic(age / BANNER.IN_MS) : easeOutBack(age / BANNER.IN_MS, 1.3);
  else if (age > BANNER.IN_MS + BANNER.HOLD_MS) slide = 1 - easeInOutSine((age - BANNER.IN_MS - BANNER.HOLD_MS) / BANNER.OUT_MS);
  const sh = (age - BANNER.IN_MS) / 800;
  const shine = o.reduce || o.light ? -1 : sh >= 0 && sh <= 1 ? sh : -1;
  const pop = o.reduce ? 1 : 1 + 0.06 * Math.max(0, 1 - Math.abs(age - BANNER.IN_MS) / 160);
  return { slide: Math.max(0, slide), alpha: slide <= 0 ? 0 : 1, shine, scale: pop };
}

/** Fila simples: um item por vez, com pequena pausa entre eles. `T` é o que a faixa mostra. */
export class BannerQueue<T> {
  current: T | null = null;
  age = 0;
  private waiting: T[] = [];
  private gap = 0;

  push(item: T) {
    this.waiting.push(item);
  }

  get pending(): number {
    return this.waiting.length;
  }

  step(dtMs: number) {
    if (this.current !== null) {
      this.age += dtMs;
      if (this.age >= BANNER_TOTAL_MS) {
        this.current = null;
        this.gap = BANNER.GAP_MS;
      }
      return;
    }
    if (this.gap > 0) {
      this.gap -= dtMs;
      return;
    }
    const n = this.waiting.shift();
    if (n !== undefined) {
      this.current = n;
      this.age = 0;
    }
  }

  clear() {
    this.current = null;
    this.waiting = [];
    this.age = 0;
    this.gap = 0;
  }
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 3. Abertura de baú: estouro colorido pela RARIDADE do que saiu
 * ---------------------------------------------------------------------------------------------------------------------------- */

export interface ChestSpec {
  color: string;
  /** Quantas faíscas saem. */
  count: number;
  /** Raio final do anel, em px. */
  radius: number;
  /** Quantos raios de luz. */
  rays: number;
  /** Duração total em ms. */
  life: number;
}

const CHEST_COUNT: Record<Rarity, number> = { common: 8, uncommon: 11, rare: 14, epic: 18, legendary: 24, secret: 28 };

/** Cor e tamanho do estouro: quanto mais rara, maior e mais longo. Só moedas = dourado simples. */
export function chestSpec(rarity: Rarity | 'coins', o: WorldJuiceOpts): ChestSpec {
  const r: Rarity = rarity === 'coins' ? 'common' : rarity;
  const idx = RARITY_ORDER.indexOf(r);
  const k = o.light ? 0.5 : 1;
  return {
    color: rarity === 'coins' ? '#ffd23f' : RARITY_COLOR[r],
    count: Math.max(4, Math.round(CHEST_COUNT[r] * k)),
    radius: 54 + idx * 9,
    rays: o.light || o.reduce ? 0 : idx >= 3 ? 10 : idx >= 2 ? 6 : 0,
    life: 700 + idx * 90,
  };
}

export interface ChestSpark {
  x: number;
  y: number;
  alpha: number;
  size: number;
}

/** Posição da faísca `i` de `n` no instante `age`: sai em arco com um pouco de gravidade e some. Determinística (mesma semente, mesmo desenho). */
export function chestSpark(i: number, spec: ChestSpec, age: number): ChestSpark {
  const rng = seededRng(7919 * (i + 1));
  const ang = ((i + rng() * 0.6) / spec.count) * Math.PI * 2;
  const speed = 0.7 + rng() * 0.6;
  const u = clamp01(age / spec.life);
  const dist = spec.radius * speed * easeOutCubic(u);
  return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist * 0.85 + 22 * u * u, alpha: clamp01(1 - u * u), size: 3 + rng() * 3 };
}

export interface ChestRing {
  scale: number;
  alpha: number;
}

export function chestRing(age: number, spec: ChestSpec): ChestRing {
  const u = clamp01(age / (spec.life * 0.7));
  return { scale: 0.2 + 0.8 * easeOutCubic(u), alpha: clamp01(0.9 * (1 - u)) };
}

/** Cor do aviso do item pela raridade (comum fica no padrão dourado do aviso). */
export function lootToastColor(rarity: Rarity | undefined): string {
  return rarity && rarity !== 'common' ? RARITY_COLOR[rarity] : '#FFD700';
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 4. Ícone que VOA (comprar e equipar)
 * ---------------------------------------------------------------------------------------------------------------------------- */

export const FLY_MS = 640;

export interface Pt {
  x: number;
  y: number;
}

export interface FlyFrame extends Pt {
  scale: number;
  alpha: number;
}

/** Caminho em arco (curva de Bézier) de `from` até `to`, com o ícone encolhendo ao chegar. `t` em ms. Fora do tempo: alpha 0. */
export function flyFrame(t: number, from: Pt, to: Pt, o: WorldJuiceOpts): FlyFrame {
  const dur = o.reduce ? FLY_MS * 0.6 : FLY_MS;
  if (t < 0 || t >= dur) return { x: to.x, y: to.y, scale: 0.5, alpha: 0 };
  const u = easeInOutSine(t / dur);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const lift = o.reduce ? 0 : Math.min(90, dist * 0.3);
  const cx = (from.x + to.x) / 2;
  const cy = Math.min(from.y, to.y) - lift;
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return {
    x: a * from.x + b * cx + c * to.x,
    y: a * from.y + b * cy + c * to.y,
    scale: lerp(1.25, 0.55, u),
    alpha: t / dur > 0.85 ? clamp01(1 - (t / dur - 0.85) / 0.15) : 1,
  };
}

/** Pulinho do contador quando o ícone chega (0 a 1 em 260 ms). */
export function landPulse(sinceLand: number): number {
  const u = clamp01(sinceLand / 260);
  return u >= 1 ? 0 : Math.sin(u * Math.PI);
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 5. Contador que ROLA (moedas, diamantes, XP)
 * ---------------------------------------------------------------------------------------------------------------------------- */

export const ROLL_TAU_MS = 150;

/**
 * Passo do contador: o número exibido anda até o valor real (sempre inteiro, nunca passa do alvo, sempre termina).
 * MODO LEVE e acessibilidade mostram o valor na hora. O valor REAL nunca é tocado: só o que aparece na tela.
 */
export function rollStep(shown: number, target: number, dtMs: number, o: WorldJuiceOpts): number {
  if (shown === target) return target;
  if (o.light || o.reduce) return target;
  const diff = target - shown;
  const frac = 1 - Math.exp(-Math.max(0, dtMs) / ROLL_TAU_MS);
  let step = Math.ceil(Math.abs(diff) * frac);
  if (step < 1) step = 1;
  if (step > Math.abs(diff)) step = Math.abs(diff);
  return shown + Math.sign(diff) * step;
}

/** Quantos passos de ~16 ms o contador leva para chegar (para testar que termina). */
export function rollDurationMs(from: number, to: number, o: WorldJuiceOpts, dtMs = 16): number {
  let v = from;
  let ms = 0;
  while (v !== to && ms < 10000) {
    v = rollStep(v, to, dtMs, o);
    ms += dtMs;
  }
  return ms;
}

/** Cor do número enquanto rola: dourado subindo, vermelho descendo, normal parado. */
export function rollTint(shown: number, target: number): 'up' | 'down' | null {
  return shown < target ? 'up' : shown > target ? 'down' : null;
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 6. Aviso de conquista: nunca por cima do banner de vitória
 * ---------------------------------------------------------------------------------------------------------------------------- */

export type ToastLane = 'top' | 'corner';

/** Durante a faixa de VITÓRIA o aviso vai para o canto superior direito (fora do banner, das estrelas e dos botões); fora dela fica no alto como sempre. */
export function toastLane(victoryBannerActive: boolean): ToastLane {
  return victoryBannerActive ? 'corner' : 'top';
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 7. Critérios das estrelas na tela de vitória (os mesmos de victoryStars, mostrados com os números reais)
 * ---------------------------------------------------------------------------------------------------------------------------- */

export interface StarCriterion {
  /** Quantas estrelas esta linha vale (1, 2 ou 3). */
  stars: 1 | 2 | 3;
  /** Chave do texto traduzido. */
  key: 'star_rule_1' | 'star_rule_2' | 'star_rule_3';
  met: boolean;
}

export interface StarCriteria {
  rows: StarCriterion[];
  roundsLost: number;
  /** Vida final do vencedor em % inteiro (0 a 100). */
  hpPercent: number;
  clean: boolean;
  healthy: boolean;
}

/** Mesma regra de `victoryStars` (victorySequence.ts): 1 por vencer; 2 se limpou OU vida >= 50%; 3 se as duas coisas. */
export function starCriteria(r: { roundsLost: number; hpPct: number }): StarCriteria {
  const clean = r.roundsLost <= 0;
  const healthy = r.hpPct >= 0.5;
  return {
    rows: [
      { stars: 1, key: 'star_rule_1', met: true },
      { stars: 2, key: 'star_rule_2', met: clean || healthy },
      { stars: 3, key: 'star_rule_3', met: clean && healthy },
    ],
    roundsLost: Math.max(0, r.roundsLost),
    hpPercent: Math.round(clamp01(r.hpPct) * 100),
    clean,
    healthy,
  };
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 8. Abertura de CHEFE: nome, título e barra de vida
 * ---------------------------------------------------------------------------------------------------------------------------- */

export interface BossIntroFrame {
  nameX: number;
  nameAlpha: number;
  titleAlpha: number;
  titleDy: number;
  /** 0 a 1: quanto da barra de vida já "encheu" na abertura (multiplica a vida real do chefe). */
  barFill: number;
  barAlpha: number;
}

export const BOSS_INTRO = { NAME_MS: 450, TITLE_FROM: 300, TITLE_MS: 400, BAR_FROM: 500, BAR_MS: 800 } as const;

export function bossIntroFrame(age: number, o: WorldJuiceOpts): BossIntroFrame {
  const nameK = clamp01(age / BOSS_INTRO.NAME_MS);
  const titleK = clamp01((age - BOSS_INTRO.TITLE_FROM) / BOSS_INTRO.TITLE_MS);
  const barK = clamp01((age - BOSS_INTRO.BAR_FROM) / BOSS_INTRO.BAR_MS);
  return {
    nameX: o.reduce ? 0 : -320 * (1 - easeOutCubic(nameK)) || 0,
    nameAlpha: nameK,
    titleAlpha: titleK,
    titleDy: o.reduce ? 0 : 14 * (1 - easeOutCubic(titleK)),
    barFill: o.reduce || o.light ? (age >= BOSS_INTRO.BAR_FROM ? 1 : 0) : easeOutCubic(barK),
    barAlpha: clamp01((age - BOSS_INTRO.BAR_FROM + 120) / 120),
  };
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 9. REVANCHE em destaque e sequência de vitórias do VERSUS
 * ---------------------------------------------------------------------------------------------------------------------------- */

export interface RematchPulse {
  scale: number;
  /** Brilho do contorno, 0 a 1. */
  glow: number;
}

export const REMATCH_PERIOD_MS = 1000;

/** O botão de revanche respira (escala até 1,05) e brilha; com acessibilidade fica fixo e levemente aceso. */
export function rematchPulse(tMs: number, o: WorldJuiceOpts): RematchPulse {
  if (o.reduce) return { scale: 1, glow: 0.5 };
  const s = (Math.sin((tMs / REMATCH_PERIOD_MS) * Math.PI * 2) + 1) / 2;
  return { scale: 1 + (o.light ? 0.025 : 0.05) * s, glow: 0.35 + 0.65 * s };
}

export interface VersusStreak {
  /** Quem está na sequência (chave do personagem ou "p1"/"p2"). */
  key: string;
  count: number;
}

/** Quem venceu de novo emenda a sequência; outro vencedor recomeça em 1. */
export function nextVersusStreak(prev: VersusStreak | null, winnerKey: string): VersusStreak {
  return prev && prev.key === winnerKey ? { key: winnerKey, count: prev.count + 1 } : { key: winnerKey, count: 1 };
}

/** Só vale mostrar a sequência a partir de 2 vitórias seguidas. */
export function streakVisible(s: VersusStreak | null): boolean {
  return !!s && s.count >= 2;
}

/* ------------------------------------------------------------------------------------------------------------------------------
 * 10. Feedback de TOQUE nos botões
 * ---------------------------------------------------------------------------------------------------------------------------- */

export const PRESS = { DOWN_SCALE: 0.95, DOWN_MS: 70, UP_MS: 140 } as const;

/** Escala alvo do botão: afunda ao apertar e volta ao soltar (sem efeito com acessibilidade ligada). */
export function pressScale(pressed: boolean, o: WorldJuiceOpts): number {
  return pressed && !o.reduce ? PRESS.DOWN_SCALE : 1;
}
