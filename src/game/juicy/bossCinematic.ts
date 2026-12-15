/**
 * Cena de entrada das lutas de chefe (ZIP 3): só a LINHA DO TEMPO, sem React.
 *
 * A cena roda dentro da fase 'intro' que a luta já tinha, ANTES do "ROUND 1 / LUTE!", e anda com o relógio do loop da luta:
 * pausar congela a cena, sair da tela descarta tudo e não existe timer solto. Nada daqui altera o resultado da luta.
 */
import { clamp01, easeOutCubic } from './ease';

export const BOSS_CINE = {
  /** Duração da cena completa. */
  TOTAL_MS: 2600,
  /** Duração com REDUZIR TREMOR E CLARÃO ligado (sem queda, zoom ou tremor). */
  CALM_TOTAL_MS: 1600,
  FADE_MS: 400,
  BARS_MS: 300,
  DROP_FROM_MS: 350,
  DROP_MS: 400,
  SQUASH_MS: 220,
  /** Quando o painel com o nome entra (cena completa / calma). */
  PANEL_AT_MS: 850,
  CALM_PANEL_AT_MS: 250,
  /** Saída: faixas, escurecimento e zoom voltam ao normal. */
  OUT_MS: 400,
  /** Aproximação extra da câmera no chefe (0,3 = 1,3x). */
  ZOOM: 0.3,
  /** Altura de onde o chefe cai, em px da arena. */
  DROP_PX: 640,
  /** Um toque só pula a cena depois deste tempo (evita pular sem querer no toque que abriu a luta). */
  SKIP_AFTER_MS: 350,
} as const;

export interface BossCineOpts {
  reduce: boolean;
  light: boolean;
}

export interface BossCineFrame {
  /** Véu preto da entrada (1 = tela toda preta). */
  black: number;
  /** Faixas de cinema em cima e embaixo (0 a 1). */
  bars: number;
  /** Aproximação extra da câmera no chefe. */
  zoom: number;
  /** Escurecimento do cenário atrás dos lutadores. */
  dim: number;
  /** Halo atrás do chefe (0 no MODO LEVE). */
  glow: number;
  /** O chefe já está em cena. */
  visible: boolean;
  /** Deslocamento vertical do sprite do chefe (negativo = acima do chão). */
  lift: number;
  scaleX: number;
  scaleY: number;
  /** Idade do painel de nome (para bossIntroFrame); -1 = ainda não apareceu. */
  panelAge: number;
  panelAlpha: number;
  /** Entrada do HUD (vida, tempo e rounds). */
  hud: number;
}

export function bossCineTotal(o: BossCineOpts): number {
  return o.reduce ? BOSS_CINE.CALM_TOTAL_MS : BOSS_CINE.TOTAL_MS;
}

/** Momento em que o chefe toca o chão. */
export const BOSS_LAND_MS = BOSS_CINE.DROP_FROM_MS + BOSS_CINE.DROP_MS;

export function bossCineFrame(age: number, o: BossCineOpts): BossCineFrame {
  const total = bossCineTotal(o);
  const a = Math.max(0, Math.min(total, age));
  const out = clamp01((a - (total - BOSS_CINE.OUT_MS)) / BOSS_CINE.OUT_MS);
  const stay = 1 - easeOutCubic(out);
  const black = 1 - clamp01(a / BOSS_CINE.FADE_MS);
  const bars = (o.reduce ? 1 : easeOutCubic(a / BOSS_CINE.BARS_MS)) * stay;
  const zoom = o.reduce ? 0 : BOSS_CINE.ZOOM * easeOutCubic(a / BOSS_LAND_MS) * stay;
  const dim = clamp01(a / BOSS_CINE.FADE_MS) * stay;

  const dropK = clamp01((a - BOSS_CINE.DROP_FROM_MS) / BOSS_CINE.DROP_MS);
  const visible = o.reduce || a >= BOSS_CINE.DROP_FROM_MS;
  // cai acelerando (quadrático): devagar no alto, pesado ao bater no chão
  const lift = o.reduce ? 0 : -BOSS_CINE.DROP_PX * (1 - dropK * dropK) || 0;
  const sq = o.reduce ? 0 : a >= BOSS_LAND_MS ? 1 - clamp01((a - BOSS_LAND_MS) / BOSS_CINE.SQUASH_MS) : 0;
  const glow = o.light ? 0 : clamp01((a - BOSS_LAND_MS) / 250) * stay;

  const panelAt = o.reduce ? BOSS_CINE.CALM_PANEL_AT_MS : BOSS_CINE.PANEL_AT_MS;
  const panelAge = a >= panelAt ? a - panelAt : -1;

  const hudFrom = total - BOSS_CINE.OUT_MS / 2;
  return {
    black,
    bars,
    zoom,
    dim,
    glow,
    visible,
    lift,
    scaleX: 1 + 0.14 * sq,
    scaleY: 1 - 0.14 * sq,
    panelAge,
    panelAlpha: panelAge < 0 ? 0 : stay,
    hud: clamp01((a - hudFrom) / (BOSS_CINE.OUT_MS / 2)),
  };
}

/** True só no quadro em que o chefe toca o chão (som, poeira e tremor tocam uma única vez). Sem queda na versão calma. */
export function bossCineImpact(prevAge: number, age: number, o: BossCineOpts): boolean {
  if (o.reduce) return false;
  return prevAge < BOSS_LAND_MS && age >= BOSS_LAND_MS;
}

/**
 * Nome grande e linha de apoio do painel: o chefe (se houver) manda no nome; a linha de apoio é o primeiro texto diferente
 * dele entre o título da luta (RIVAL 2/5, ONDA 4/4) e o nome do lutador.
 */
export function bossPresentation(i: { bossName?: string; title?: string; fighterName: string }): { name: string; subtitle?: string } {
  const name = i.bossName || i.fighterName;
  const subtitle = [i.title, i.fighterName].find((x) => !!x && x !== name);
  return subtitle ? { name, subtitle } : { name };
}
