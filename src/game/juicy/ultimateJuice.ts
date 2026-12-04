import { clamp01, easeOutCubic, easeOutQuint, lerp } from './ease';
import { ULT_DEFAULT, type UltPalette } from './ultPalettes';

/**
 * ULTIMATE JUICY: carga com a tela escurecendo e energia convergindo, impacto com flash branco, ondas de choque, zoom,
 * tremor forte e um texto "ULTIMATE!" que estoura na tela. É só apresentação: NÃO muda tempos de golpe, dano nem balanço
 * (a carga acompanha os 300 ms de startup que o ultimate já tem), e é uma função do tempo, como combo, vida e vitória.
 */
export const UJ = {
  CHARGE_MS: 300,
  DIM_MAX: 0.5,
  /** Depois do impacto a tela escura segura um instante e clareia. */
  DIM_HOLD_MS: 140,
  DIM_OUT_MS: 420,
  FLASH_MS: 180,
  RING_MS: 520,
  ZOOM_MS: 340,
  ZOOM_PEAK: 1.08,
  SHAKE_PX: 15,
  SHAKE_MS: 380,
  TEXT_MS: 1100,
  TEXT_START_SCALE: 2.2,
  TEXT_IN_MS: 120,
  /** Segundo "baque" (som e vibração) logo depois do impacto, para dar peso. */
  AFTERSHOCK_MS: 110,
  CONVERGE_DOTS: 10,
  LIGHT_SHAKE_PX: 7,
} as const;

export type UltEvent = 'charge' | 'impact' | 'aftershock';

export interface UltVisual {
  /** 0 a DIM_MAX: escurecimento do cenário atrás dos lutadores. */
  dim: number;
  /** Energia concentrando no personagem durante a carga (null fora dela). */
  charge: { x: number; y: number; progress: number; dots: { dx: number; dy: number; alpha: number }[]; glow: number } | null;
  /** Flash branco da arena inteira: 0 a 1. */
  flash: number;
  /** Ondas de choque a partir do ponto do golpe. */
  rings: { x: number; y: number; radius: number; alpha: number; width: number }[];
  /** Multiplicador da escala da arena (1 = normal). */
  zoom: number;
  /** Tremor extra em px da arena (determinístico, decai). */
  shakeX: number;
  shakeY: number;
  /** "ULTIMATE!" na tela: null fora da janela. */
  text: { scale: number; alpha: number; rotate: number } | null;
  /** Tem algo desenhado agora? (para nem montar as camadas quando não há ultimate). */
  active: boolean;
  /** Cores do elemento de quem está usando o ultimate (ver ultPalettes.ts). */
  palette: UltPalette;
}

const IDLE: UltVisual = { dim: 0, charge: null, flash: 0, rings: [], zoom: 1, shakeX: 0, shakeY: 0, text: null, active: false, palette: ULT_DEFAULT };

export class UltimateJuice {
  private light: boolean;
  private chargeAt: { x: number; y: number; age: number } | null = null;
  private palette: UltPalette = ULT_DEFAULT;
  private impactAge = -1;
  private ix = 0;
  private iy = 0;
  private aftershockSent = true;
  private events: UltEvent[] = [];
  /** Quantos ultimates acertaram (para testes e estatística leve; nunca influencia a luta). */
  impacts = 0;

  constructor(light = false) {
    this.light = light;
  }

  setLight(v: boolean) {
    this.light = v;
  }

  reset() {
    this.chargeAt = null;
    this.impactAge = -1;
    this.aftershockSent = true;
    this.events = [];
  }

  isCharging(): boolean {
    return this.chargeAt !== null;
  }

  /** Um lutador entrou no startup do ultimate: começa a carga (só uma vez por golpe) no ponto dado (centro do personagem). */
  beginCharge(x: number, y: number, palette: UltPalette = ULT_DEFAULT) {
    this.palette = palette;
    if (this.chargeAt) {
      this.chargeAt.x = x;
      this.chargeAt.y = y;
      return;
    }
    this.chargeAt = { x, y, age: 0 };
    this.events.push('charge');
  }

  /** A carga acabou sem acertar (errou, foi interrompida ou virou golpe ativo): some sem impacto. */
  cancelCharge() {
    this.chargeAt = null;
  }

  /** O ultimate acertou de verdade (não bloqueado, com dano): dispara o impacto. */
  impact(x: number, y: number, palette?: UltPalette) {
    if (palette) this.palette = palette;
    this.chargeAt = null;
    this.impactAge = 0;
    this.ix = x;
    this.iy = y;
    this.aftershockSent = false;
    this.impacts++;
    this.events.push('impact');
  }

  drainEvents(): UltEvent[] {
    if (this.events.length === 0) return this.events;
    const e = this.events;
    this.events = [];
    return e;
  }

  step(dt: number) {
    if (this.chargeAt) this.chargeAt.age += dt;
    if (this.impactAge >= 0) {
      this.impactAge += dt;
      if (!this.aftershockSent && this.impactAge >= UJ.AFTERSHOCK_MS) {
        this.aftershockSent = true;
        this.events.push('aftershock');
      }
      if (this.impactAge > UJ.TEXT_MS + 200) this.impactAge = -1;
    }
  }

  visual(): UltVisual {
    const c = this.chargeAt;
    const a = this.impactAge;
    if (!c && a < 0) return IDLE;
    const light = this.light;
    let dim = 0;
    let charge: UltVisual['charge'] = null;
    if (c) {
      const p = clamp01(c.age / UJ.CHARGE_MS);
      dim = UJ.DIM_MAX * easeOutCubic(p);
      const n = light ? Math.ceil(UJ.CONVERGE_DOTS / 2) : UJ.CONVERGE_DOTS;
      const dots = Array.from({ length: n }, (_, i) => {
        const ang = (i / n) * Math.PI * 2 + p * 2.2;
        const r = lerp(190, 18, easeOutQuint(p));
        return { dx: Math.cos(ang) * r, dy: Math.sin(ang) * r * 0.8, alpha: 0.35 + 0.65 * p };
      });
      charge = { x: c.x, y: c.y, progress: p, dots, glow: 0.25 + 0.75 * p };
    }
    let flash = 0;
    let zoom = 1;
    let shakeX = 0;
    let shakeY = 0;
    let text: UltVisual['text'] = null;
    const rings: UltVisual['rings'] = [];
    if (a >= 0) {
      const hold = UJ.DIM_HOLD_MS;
      dim = Math.max(dim, a < hold ? UJ.DIM_MAX : UJ.DIM_MAX * (1 - clamp01((a - hold) / UJ.DIM_OUT_MS)));
      flash = (light ? 0.5 : 0.9) * (1 - clamp01(a / UJ.FLASH_MS)) ** 2;
      // zoom: sobe rápido (60 ms) e volta devagar
      const up = clamp01(a / 60);
      const down = clamp01((a - 60) / (UJ.ZOOM_MS - 60));
      zoom = 1 + (UJ.ZOOM_PEAK - 1) * (light ? 0.5 : 1) * up * (1 - easeOutCubic(down));
      const amp = (light ? UJ.LIGHT_SHAKE_PX : UJ.SHAKE_PX) * (1 - clamp01(a / UJ.SHAKE_MS)) ** 2;
      shakeX = Math.sin(a * 0.11) * amp;
      shakeY = Math.cos(a * 0.17) * amp * 0.8;
      const ringCount = light ? 1 : 2;
      for (let i = 0; i < ringCount; i++) {
        const age = a - i * 90;
        if (age < 0 || age > UJ.RING_MS) continue;
        const k = age / UJ.RING_MS;
        rings.push({ x: this.ix, y: this.iy, radius: 40 + 330 * easeOutCubic(k), alpha: (1 - k) * (i === 0 ? 1 : 0.7), width: Math.max(2, 14 * (1 - k)) });
      }
      if (a < UJ.TEXT_MS) {
        const inK = easeOutCubic(clamp01(a / UJ.TEXT_IN_MS));
        const outK = a > UJ.TEXT_MS - 300 ? (UJ.TEXT_MS - a) / 300 : 1;
        text = { scale: lerp(UJ.TEXT_START_SCALE, 1, inK), alpha: clamp01(a / 30) * clamp01(outK), rotate: -6 };
      }
    }
    return { dim, charge, flash, rings, zoom, shakeX, shakeY, text, active: true, palette: this.palette };
  }
}
