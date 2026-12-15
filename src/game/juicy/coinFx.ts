/**
 * Contador de moedas "juicy" (ZIP 4): só as CONTAS do aviso "+N / −N" ao lado do saldo, sem React.
 * O aviso nasce da diferença entre dois valores REAIS do saldo (o mesmo de playerState); não existe saldo paralelo nem valor simulado.
 */
import { clamp01, easeOutBack } from './ease';

/** Mudanças dentro desta janela, contada da anterior, somam no mesmo aviso (compras e ganhos em sequência). */
export const DELTA_WINDOW_MS = 1500;
/** Tempo total do aviso na tela depois da última mudança. */
export const DELTA_SHOW_MS = 1700;
export const DELTA_FADE_MS = 350;
export const DELTA_POP_MS = 220;
export const DELTA_RISE_PX = 8;

export interface DeltaState {
  /** Último saldo visto; null = ainda não viu nenhum (a primeira leitura nunca vira aviso: abrir a tela ou carregar o save não é ganho). */
  last: number | null;
  /** Variação líquida mostrada agora (0 = nada para mostrar). */
  net: number;
  /** Relógio (ms) da última mudança. */
  at: number;
}

export const DELTA_EMPTY: DeltaState = { last: null, net: 0, at: -1e9 };

/** Próximo estado ao ver `value` no instante `now`. Valor igual ao anterior não muda nada (sem aviso duplicado). */
export function nextDelta(s: DeltaState, value: number, now: number): DeltaState {
  if (s.last === null) return { last: value, net: 0, at: -1e9 };
  if (value === s.last) return s;
  const d = value - s.last;
  const joins = s.net !== 0 && now - s.at <= DELTA_WINDOW_MS;
  return { last: value, net: joins ? s.net + d : d, at: now };
}

/** O aviso some sozinho: passado o tempo, a variação mostrada volta a 0 (o saldo `last` continua). */
export function expireDelta(s: DeltaState, now: number): DeltaState {
  return s.net !== 0 && now - s.at >= DELTA_SHOW_MS ? { ...s, net: 0 } : s;
}

export type DeltaKind = 'gain' | 'spend';
export const deltaKind = (net: number): DeltaKind => (net >= 0 ? 'gain' : 'spend');
/** "+25" ou "−30" (sinal de menos de verdade, que não some em fontes de jogo). */
export const deltaText = (net: number): string => (net >= 0 ? `+${net}` : `−${Math.abs(net)}`);

export const DELTA_COLORS: Record<DeltaKind, { text: string; glow: string }> = {
  gain: { text: '#ffe14a', glow: '#fff7b0' },
  spend: { text: '#ff8a80', glow: '#ff5a4a' },
};

export interface DeltaFrame {
  opacity: number;
  scale: number;
  /** Deslocamento vertical (px, negativo = sobe). */
  dy: number;
  /** Destaque do contador (0 a 1): forte logo após a mudança, some com o aviso. */
  glow: number;
}

/** Quadro do aviso `age` ms depois da última mudança. MODO LEVE e REDUZIR TREMOR: sem pulo e sem subida (só aparece e some). */
export function deltaFrame(age: number, o: { light: boolean; reduce: boolean }): DeltaFrame {
  const a = Math.max(0, age);
  if (a >= DELTA_SHOW_MS) return { opacity: 0, scale: 1, dy: 0, glow: 0 };
  const fade = 1 - clamp01((a - (DELTA_SHOW_MS - DELTA_FADE_MS)) / DELTA_FADE_MS);
  const calm = o.light || o.reduce;
  const pop = calm ? 1 : 0.6 + 0.4 * easeOutBack(a / DELTA_POP_MS);
  return { opacity: fade, scale: pop, dy: calm ? 0 : -DELTA_RISE_PX * clamp01(a / DELTA_SHOW_MS), glow: fade * (calm ? 0.6 : 1 - 0.4 * clamp01(a / DELTA_SHOW_MS)) };
}
