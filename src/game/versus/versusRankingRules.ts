import { DIFFICULTIES, type Difficulty } from '@/game/state/difficulty';

/**
 * RANKING LOCAL do VERSUS (só neste aparelho). Funções puras: guardam o resultado REAL de cada partida livre (nunca treino, história,
 * chefe ou torre) e montam a tabela. Contra a CPU conta só o lado humano (P1); entre duas pessoas contam os dois lutadores.
 * Nada aqui mexe em dano, vida ou recompensa: é só um placar.
 */

export interface FighterRecord {
  wins: number;
  losses: number;
  /** vitórias sem perder nenhum round */
  perfect: number;
  /** vitórias contra a CPU em cada nível */
  cpuWins: Partial<Record<Difficulty, number>>;
}

export interface MatchLog {
  p1: string;
  p2: string;
  mode: 'cpu' | '2p';
  difficulty: Difficulty | null;
  winner: 'p1' | 'p2';
  roundsLost: number;
  seconds: number;
  at: number;
}

export interface CpuResult {
  won: boolean;
  difficulty: Difficulty;
}

export interface VersusRanking {
  fighters: Record<string, FighterRecord>;
  bestStreak: number;
  /** vitória mais rápida (segundos de luta), 0 = ainda não há */
  fastestWin: number;
  recent: MatchLog[];
  /** últimas lutas contra a CPU (mais nova no fim), base da dica de dificuldade */
  cpuHistory: CpuResult[];
}

export const RECENT_MAX = 10;
export const CPU_HISTORY_MAX = 12;
export const FIGHTER_KEY_MAX = 40;

export function emptyRanking(): VersusRanking {
  return { fighters: {}, bestStreak: 0, fastestWin: 0, recent: [], cpuHistory: [] };
}

function num(v: unknown, max = 1e6): number {
  return typeof v === 'number' && isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0;
}

export function sanitizeRanking(raw: unknown): VersusRanking {
  const out = emptyRanking();
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  if (r.fighters && typeof r.fighters === 'object') {
    for (const [k, v] of Object.entries(r.fighters as Record<string, unknown>)) {
      if (!k || k.length > FIGHTER_KEY_MAX || !v || typeof v !== 'object') continue;
      const f = v as Record<string, unknown>;
      const cpuWins: Partial<Record<Difficulty, number>> = {};
      if (f.cpuWins && typeof f.cpuWins === 'object') for (const d of DIFFICULTIES) { const n = num((f.cpuWins as Record<string, unknown>)[d]); if (n > 0) cpuWins[d] = n; }
      out.fighters[k] = { wins: num(f.wins), losses: num(f.losses), perfect: num(f.perfect), cpuWins };
    }
  }
  out.bestStreak = num(r.bestStreak, 9999);
  out.fastestWin = num(r.fastestWin, 99999);
  if (Array.isArray(r.recent)) {
    for (const m of r.recent.slice(-RECENT_MAX)) {
      if (!m || typeof m !== 'object') continue;
      const x = m as Record<string, unknown>;
      if (typeof x.p1 !== 'string' || typeof x.p2 !== 'string' || (x.winner !== 'p1' && x.winner !== 'p2')) continue;
      const diff = DIFFICULTIES.includes(x.difficulty as Difficulty) ? (x.difficulty as Difficulty) : null;
      out.recent.push({ p1: x.p1.slice(0, FIGHTER_KEY_MAX), p2: x.p2.slice(0, FIGHTER_KEY_MAX), mode: x.mode === '2p' ? '2p' : 'cpu', difficulty: diff, winner: x.winner, roundsLost: num(x.roundsLost, 9), seconds: num(x.seconds, 99999), at: num(x.at, 1e15) });
    }
  }
  if (Array.isArray(r.cpuHistory)) {
    for (const c of r.cpuHistory.slice(-CPU_HISTORY_MAX)) {
      if (!c || typeof c !== 'object') continue;
      const x = c as Record<string, unknown>;
      if (!DIFFICULTIES.includes(x.difficulty as Difficulty)) continue;
      out.cpuHistory.push({ won: x.won === true, difficulty: x.difficulty as Difficulty });
    }
  }
  return out;
}

function bump(r: VersusRanking, key: string): FighterRecord {
  const cur = r.fighters[key] ?? { wins: 0, losses: 0, perfect: 0, cpuWins: {} };
  r.fighters[key] = cur;
  return cur;
}

export interface MatchInput {
  p1: string;
  p2: string;
  mode: 'cpu' | '2p';
  difficulty?: Difficulty | null;
  winner: 'p1' | 'p2';
  /** rounds que o vencedor perdeu */
  roundsLost: number;
  seconds: number;
  /** sequência de vitórias seguidas do campeão da tela (para o recorde) */
  streak?: number;
  at?: number;
}

/** Soma uma partida ao ranking (devolve uma cópia nova; o original não muda). */
export function recordMatch(prev: VersusRanking, m: MatchInput): VersusRanking {
  const r: VersusRanking = JSON.parse(JSON.stringify(prev));
  const winKey = m.winner === 'p1' ? m.p1 : m.p2;
  const loseKey = m.winner === 'p1' ? m.p2 : m.p1;
  const diff = m.mode === 'cpu' ? (m.difficulty ?? 'medium') : null;
  if (m.mode === 'cpu') {
    // só o humano (P1) entra na tabela; a CPU não ganha nem perde pontos
    const f = bump(r, m.p1);
    if (m.winner === 'p1') {
      f.wins++;
      if (m.roundsLost === 0) f.perfect++;
      if (diff) f.cpuWins[diff] = (f.cpuWins[diff] ?? 0) + 1;
    } else f.losses++;
    r.cpuHistory.push({ won: m.winner === 'p1', difficulty: diff ?? 'medium' });
    if (r.cpuHistory.length > CPU_HISTORY_MAX) r.cpuHistory.splice(0, r.cpuHistory.length - CPU_HISTORY_MAX);
  } else {
    const w = bump(r, winKey);
    w.wins++;
    if (m.roundsLost === 0) w.perfect++;
    bump(r, loseKey).losses++;
  }
  const humanWon = m.mode === '2p' || m.winner === 'p1';
  if (humanWon && m.seconds > 0 && (r.fastestWin === 0 || m.seconds < r.fastestWin)) r.fastestWin = Math.floor(m.seconds);
  if (typeof m.streak === 'number' && m.streak > r.bestStreak) r.bestStreak = Math.min(9999, Math.floor(m.streak));
  r.recent.push({ p1: m.p1, p2: m.p2, mode: m.mode, difficulty: diff, winner: m.winner, roundsLost: Math.max(0, Math.min(9, m.roundsLost)), seconds: Math.max(0, Math.floor(m.seconds)), at: m.at ?? Date.now() });
  if (r.recent.length > RECENT_MAX) r.recent.splice(0, r.recent.length - RECENT_MAX);
  return r;
}

export interface RankRow {
  key: string;
  wins: number;
  losses: number;
  perfect: number;
  /** 0 a 100 */
  winRate: number;
}

/** Tabela: mais vitórias primeiro; empate pelo aproveitamento, depois por vitórias perfeitas, depois pelo nome (estável). */
export function rankFighters(r: VersusRanking): RankRow[] {
  return Object.entries(r.fighters)
    .map(([key, f]) => ({ key, wins: f.wins, losses: f.losses, perfect: f.perfect, winRate: f.wins + f.losses > 0 ? Math.round((f.wins / (f.wins + f.losses)) * 100) : 0 }))
    .filter((x) => x.wins + x.losses > 0)
    .sort((a, b) => b.wins - a.wins || b.winRate - a.winRate || b.perfect - a.perfect || a.key.localeCompare(b.key));
}

export function totals(r: VersusRanking): { matches: number; wins: number; perfect: number } {
  let wins = 0;
  let losses = 0;
  let perfect = 0;
  for (const f of Object.values(r.fighters)) {
    wins += f.wins;
    losses += f.losses;
    perfect += f.perfect;
  }
  // partidas entre pessoas contam duas vezes (uma vitória e uma derrota): usa o histórico para não inflar o total de partidas
  return { matches: Math.max(wins, wins + losses - r.recent.filter((m) => m.mode === '2p').length), wins, perfect };
}
