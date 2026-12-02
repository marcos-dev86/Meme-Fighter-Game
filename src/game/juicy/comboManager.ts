import { clamp01, easeInOutSine, easeOutCubic, lerp, mixColor } from './ease';

/**
 * COMBO JUICY: gerente central do contador de combo da luta (a única fonte de verdade do número).
 *
 * Os 6 efeitos são módulos independentes (`punch`, `shake`, `tiers`, `timer`, `rolling`, `spark`) e os 6 presets de combinação
 * só dizem quais módulos ficam ligados (`COMBO_PRESETS`), então trocar de preset não reescreve nenhum módulo. Tudo é função do
 * tempo (o BattleScreen chama `step(dt)` no loop da luta, que já pausa sozinho), então escala, posição e cor do número vêm de um
 * único cálculo por quadro e nenhuma animação disputa com outra.
 *
 * Regras de integridade:
 *  - o combo sobe UMA vez por golpe confirmado (`confirmHit`): com a faísca ligada o golpe entra numa fila e o número só sobe
 *    quando a faísca chega (cada faísca é consumida uma vez, então nunca soma em dobro);
 *  - o combo acaba quando o tempo zera ou quando o jogador é atingido (`breakCombo`): isso cancela faíscas em voo e os efeitos
 *    temporários (escala, tremor, flash, rolagem);
 *  - a vida, o dano e o balanceamento não são tocados: o gerente só conta e desenha.
 */

export type ComboModule = 'punch' | 'shake' | 'tiers' | 'timer' | 'rolling' | 'spark';

export interface ComboPreset {
  id: number;
  key: string;
  modules: ComboModule[];
}

/** 1 a 6: um efeito cada; 7 a 12: combinações (módulos 3 + 4, 4 + 6, 3 + 4 + 6, 2 + 3 + 4 + 6, 1 + 4, todos). */
export const COMBO_PRESETS: ComboPreset[] = [
  { id: 1, key: 'number_punch', modules: ['punch'] },
  { id: 2, key: 'shake_flash', modules: ['shake'] },
  { id: 3, key: 'color_tiers', modules: ['tiers'] },
  { id: 4, key: 'combo_timer', modules: ['timer'] },
  { id: 5, key: 'rolling_digits', modules: ['rolling'] },
  { id: 6, key: 'spark_feed', modules: ['spark'] },
  { id: 7, key: 'tiers_timer', modules: ['tiers', 'timer'] },
  { id: 8, key: 'timer_spark', modules: ['timer', 'spark'] },
  { id: 9, key: 'tier_timer_spark', modules: ['tiers', 'timer', 'spark'] },
  { id: 10, key: 'four_stack', modules: ['shake', 'tiers', 'timer', 'spark'] },
  { id: 11, key: 'punch_timer', modules: ['punch', 'timer'] },
  { id: 12, key: 'all_six', modules: ['punch', 'shake', 'tiers', 'timer', 'rolling', 'spark'] },
];
export const COMBO_PRESET_DEFAULT = 12;
/** 0 = contador desligado (a luta segue sem combo na tela). */
export const COMBO_PRESET_OFF = 0;

export function presetById(id: number): ComboPreset | null {
  return COMBO_PRESETS.find((p) => p.id === id) ?? null;
}
/** Próximo preset no ciclo das Opções: 12 -> 0 (desligado) -> 1 ... -> 12. */
export function nextComboPreset(id: number): number {
  if (id >= COMBO_PRESETS.length) return COMBO_PRESET_OFF;
  return id + 1;
}

// ---- números da especificação ----
/** Number Punch: sobe a 150% em 0,05 s e volta em 0,3 s. */
export const PUNCH_PEAK = 1.5;
export const PUNCH_UP_MS = 50;
export const PUNCH_DOWN_MS = 300;
/** Shake & Flash: número branco por 0,1 s e tremor horizontal de até 6 px por 0,25 s. */
export const FLASH_MS = 100;
export const SHAKE_PX = 6;
export const SHAKE_MS = 250;
/** Color Tiers: 1 a 4 creme, 5 a 8 dourado, 9 ou mais laranja. */
export const TIER_COLORS = ['#fff1cf', '#ffd23c', '#ff8a1f'] as const;
export const TIER_BUMP = 0.18;
export const TIER_BUMP_MS = 260;
export const TIER_COLOR_MS = 220;
/** Combo Timer: barra cheia a cada golpe, 1 s de contagem regressiva; abaixo de 30% passa de verde a laranja. */
export const TIMER_MS = 1000;
export const TIMER_WARN = 0.3;
export const TIMER_GREEN = '#4cd964';
export const TIMER_ORANGE = '#ff9a28';
/** Rolling Digits: o número velho sobe e some, o novo entra por baixo, em 0,16 s. */
export const ROLL_MS = 160;
/** Spark Feed: faísca dourada do golpe ao contador em 0,22 s. */
export const SPARK_MS = 220;
/** Onde o contador fica na arena (1280 x 720): centro do número. O destino das faíscas. */
export const COMBO_ANCHOR = { x: 132, y: 190 };
/** No modo leve o tremor cai pela metade e a faísca não deixa rastro. */
export const LIGHT_SHAKE_PX = 3;

export function tierOf(count: number): 0 | 1 | 2 {
  if (count >= 9) return 2;
  if (count >= 5) return 1;
  return 0;
}

export interface ComboSpark {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  age: number;
}

export interface SparkVisual {
  x: number;
  y: number;
  /** 0 a 1: andamento do voo. */
  t: number;
  /** Rastro (posições anteriores), vazio no modo leve. */
  trail: { x: number; y: number; a: number }[];
}

/** Posição da faísca no instante `t` (0 a 1): um arco leve até o contador. */
export function sparkPoint(s: Pick<ComboSpark, 'fromX' | 'fromY' | 'toX' | 'toY'>, t: number): { x: number; y: number } {
  const k = easeInOutSine(t);
  return { x: lerp(s.fromX, s.toX, k), y: lerp(s.fromY, s.toY, k) - Math.sin(Math.PI * clamp01(t)) * 26 };
}

export interface ComboVisual {
  /** Há combo para mostrar. */
  visible: boolean;
  count: number;
  /** Escala do número já com o punch e o salto de nível. */
  scale: number;
  shakeX: number;
  /** 0 a 1: quanto o número está branco (Shake & Flash). */
  whiteness: number;
  /** Cor do número já com a transição de nível. */
  color: string;
  tier: 0 | 1 | 2;
  /** Barra do timer, 0 a 1 (null se o módulo está desligado). */
  timerPct: number | null;
  timerColor: string;
  /** Rolagem dos dígitos: null fora da rolagem; t de 0 a 1. */
  roll: { from: number; to: number; t: number } | null;
  sparks: SparkVisual[];
}

export interface ComboEvent {
  kind: 'hit' | 'tier' | 'break';
  count: number;
  tier: 0 | 1 | 2;
}

export class ComboManager {
  /** A única fonte de verdade do combo. */
  count = 0;
  /** Maior combo desde a criação (a tela de vitória pode citar). */
  best = 0;
  timerLeft = 0;
  private modules = new Set<ComboModule>(presetById(COMBO_PRESET_DEFAULT)?.modules ?? []);
  private presetId = COMBO_PRESET_DEFAULT;
  private light = false;
  private sparks: ComboSpark[] = [];
  private punchAge = Infinity;
  private shakeAge = Infinity;
  private flashAge = Infinity;
  private rollAge = Infinity;
  private rollFrom = 0;
  private bumpAge = Infinity;
  private colorAge = Infinity;
  private colorFrom: 0 | 1 | 2 = 0;
  private tier: 0 | 1 | 2 = 0;
  private events: ComboEvent[] = [];
  /** Quantos golpes confirmados já foram registrados no total (para os testes e para o fim do round). */
  confirmed = 0;

  constructor(preset: number = COMBO_PRESET_DEFAULT, light = false) {
    this.setPreset(preset);
    this.light = light;
  }

  /** Troca o preset sem mexer no combo em andamento; presetId 0 desliga o contador. */
  setPreset(id: number) {
    const p = presetById(id);
    this.presetId = p ? id : COMBO_PRESET_OFF;
    this.modules = new Set(p ? p.modules : []);
    if (!p) this.breakCombo(false);
    if (!this.modules.has('spark')) this.sparks = []; // sem o módulo, nenhuma faísca fica pendente
  }
  getPreset(): number {
    return this.presetId;
  }
  setLight(on: boolean) {
    this.light = on;
  }
  isLight(): boolean {
    return this.light;
  }
  has(m: ComboModule): boolean {
    return this.modules.has(m);
  }
  /** Faíscas em voo (cada uma ainda vai somar um golpe). */
  pendingSparks(): number {
    return this.sparks.length;
  }

  /**
   * Um golpe do jogador foi CONFIRMADO (acertou, não foi bloqueado nem desviado). Chame uma vez por golpe.
   * Com o módulo de faísca, o número só sobe quando a faísca chega; sem ele, sobe agora.
   */
  confirmHit(origin: { x: number; y: number }) {
    if (this.presetId === COMBO_PRESET_OFF) return;
    this.confirmed += 1;
    if (this.modules.has('spark')) {
      this.sparks.push({ fromX: origin.x, fromY: origin.y, toX: COMBO_ANCHOR.x, toY: COMBO_ANCHOR.y, age: 0 });
    } else {
      this.applyHit();
    }
  }

  /** Quem acumula combo foi atingido (ou o round acabou): o combo termina e os efeitos temporários são cancelados. */
  breakCombo(emit = true) {
    const had = this.count > 0 || this.sparks.length > 0;
    this.count = 0;
    this.timerLeft = 0;
    this.sparks = [];
    this.punchAge = this.shakeAge = this.flashAge = this.rollAge = this.bumpAge = this.colorAge = Infinity;
    this.tier = 0;
    this.colorFrom = 0;
    if (emit && had) this.events.push({ kind: 'break', count: 0, tier: 0 });
  }

  /** Começo de round / revanche: zera tudo (o maior combo continua). */
  reset() {
    this.breakCombo(false);
    this.events = [];
  }

  /** Eventos desde a última chamada (para o som e os testes); esvazia a fila. */
  drainEvents(): ComboEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  /** `extra` = quanto do quadro já passou depois do golpe (a faísca pode chegar no meio de um quadro longo). */
  private applyHit(extra = 0) {
    this.count += 1;
    if (this.count > this.best) this.best = this.count;
    this.timerLeft = TIMER_MS - extra;
    const newTier = tierOf(this.count);
    if (this.modules.has('punch')) this.punchAge = extra;
    if (this.modules.has('shake')) {
      this.shakeAge = extra;
      this.flashAge = extra;
    }
    if (this.modules.has('rolling')) {
      this.rollFrom = this.count - 1;
      this.rollAge = extra;
    }
    this.events.push({ kind: 'hit', count: this.count, tier: newTier });
    // Mudança de nível detectada UMA vez (dentro do mesmo nível, os golpes seguintes não repetem o salto).
    if (newTier !== this.tier) {
      if (this.modules.has('tiers')) {
        this.colorFrom = this.tier;
        this.colorAge = extra;
        this.bumpAge = extra;
      }
      this.tier = newTier;
      this.events.push({ kind: 'tier', count: this.count, tier: newTier });
    }
  }

  /** Avança `dt` ms (o loop da luta já não chama em pausa). */
  step(dt: number) {
    if (dt <= 0) return;
    this.punchAge += dt;
    this.shakeAge += dt;
    this.flashAge += dt;
    this.rollAge += dt;
    this.bumpAge += dt;
    this.colorAge += dt;
    // faíscas: cada uma chega uma vez e soma uma vez (os efeitos nascem no instante da chegada, mesmo num quadro longo)
    let landedNow = false;
    if (this.sparks.length > 0) {
      const landed: ComboSpark[] = [];
      for (const s of this.sparks) {
        s.age += dt;
        if (s.age >= SPARK_MS) landed.push(s);
      }
      if (landed.length > 0) {
        this.sparks = this.sparks.filter((s) => s.age < SPARK_MS);
        for (const s of landed) this.applyHit(Math.min(s.age - SPARK_MS, dt));
        landedNow = true;
      }
    }
    // o tempo só corre sem faísca em voo (um golpe confirmado a caminho segura o combo); no quadro da chegada ele acabou de encher
    if (this.count > 0 && this.sparks.length === 0 && !landedNow) {
      this.timerLeft -= dt;
      if (this.timerLeft <= 0) this.breakCombo();
    }
  }

  /** Tudo o que a tela precisa para desenhar o quadro atual. */
  visual(): ComboVisual {
    const shakePx = this.light ? LIGHT_SHAKE_PX : SHAKE_PX;
    // escala: punch (sobe a 150% em 50 ms, volta em 300 ms) e salto de nível (curto, não repete dentro do mesmo nível)
    let scale = 1;
    if (this.punchAge < PUNCH_UP_MS + PUNCH_DOWN_MS) {
      const peak = this.light ? 1 + (PUNCH_PEAK - 1) * 0.6 : PUNCH_PEAK;
      scale = this.punchAge < PUNCH_UP_MS ? lerp(1, peak, this.punchAge / PUNCH_UP_MS) : lerp(peak, 1, easeOutCubic((this.punchAge - PUNCH_UP_MS) / PUNCH_DOWN_MS));
    }
    if (this.bumpAge < TIER_BUMP_MS) scale *= 1 + TIER_BUMP * (1 - easeOutCubic(this.bumpAge / TIER_BUMP_MS));
    // tremor horizontal que se acalma (até 6 px em 0,25 s)
    let shakeX = 0;
    if (this.shakeAge < SHAKE_MS) {
      const p = this.shakeAge / SHAKE_MS;
      shakeX = shakePx * (1 - p) * (1 - p) * Math.sin(p * Math.PI * 6);
    }
    // flash branco por 0,1 s (os últimos 30 ms apagam)
    let whiteness = 0;
    if (this.flashAge < FLASH_MS) whiteness = this.flashAge < FLASH_MS * 0.7 ? 1 : 1 - (this.flashAge - FLASH_MS * 0.7) / (FLASH_MS * 0.3);
    // cor do nível, com transição curta
    const target = this.modules.has('tiers') ? TIER_COLORS[this.tier] : TIER_COLORS[0];
    let color: string = target;
    if (this.modules.has('tiers') && this.colorAge < TIER_COLOR_MS) color = mixColor(TIER_COLORS[this.colorFrom], TIER_COLORS[this.tier], this.colorAge / TIER_COLOR_MS);
    // timer
    let timerPct: number | null = null;
    let timerColor = TIMER_GREEN;
    if (this.modules.has('timer')) {
      timerPct = this.count > 0 ? (this.sparks.length > 0 ? 1 : clamp01(this.timerLeft / TIMER_MS)) : 0;
      timerColor = timerPct > TIMER_WARN ? TIMER_GREEN : mixColor(TIMER_ORANGE, TIMER_GREEN, clamp01((timerPct - (TIMER_WARN - 0.04)) / 0.04));
      if (timerPct <= TIMER_WARN - 0.04) timerColor = TIMER_ORANGE;
    }
    const roll = this.modules.has('rolling') && this.rollAge < ROLL_MS ? { from: this.rollFrom, to: this.count, t: this.rollAge / ROLL_MS } : null;
    const sparks: SparkVisual[] = this.sparks.map((s) => {
      const t = clamp01(s.age / SPARK_MS);
      const p = sparkPoint(s, t);
      const trail: SparkVisual['trail'] = [];
      if (!this.light) for (let i = 1; i <= 3; i++) {
        const tt = Math.max(0, t - i * 0.07);
        const q = sparkPoint(s, tt);
        trail.push({ x: q.x, y: q.y, a: 0.5 - i * 0.14 });
      }
      return { x: p.x, y: p.y, t, trail };
    });
    return {
      visible: this.presetId !== COMBO_PRESET_OFF && this.count > 0,
      count: this.count,
      scale,
      shakeX,
      whiteness,
      color,
      tier: this.tier,
      timerPct,
      timerColor,
      roll,
      sparks,
    };
  }
}
