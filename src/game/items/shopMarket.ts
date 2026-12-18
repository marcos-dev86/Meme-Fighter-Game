import { registerSaveExt } from '@/game/state/saveExt';
import { CYCLE_MS } from '@/game/state/timeState';
import type { ShopProfile } from './shopProfiles';

/**
 * ESTOQUE DO DIA. Cada loja sorteia, uma vez por "dia de mercado", uma parte do próprio catálogo (shopProfiles.ts).
 * O sorteio é determinístico (loja + dia + semente do mundo salva no save): sair e voltar à loja não muda o estoque,
 * e ele só muda quando vira o dia de mercado, à meia-noite.
 *
 * Meia-noite: por padrão é a do relógio do jogo (00:00 do relógio mostrado na tela, a cada ciclo de 20 minutos).
 * Para usar a meia-noite do relógio do aparelho, troque SHOP_RENEWAL_MODE para 'real'.
 */
export type RenewalMode = 'game' | 'real';
export const SHOP_RENEWAL_MODE: RenewalMode = 'game';

/** O ciclo do jogo começa às 06:00; 00:00 fica a 18 horas dele, ou 3/4 do ciclo. */
const GAME_MIDNIGHT_OFFSET_MS = CYCLE_MS * 0.25;
const DAY_REAL_MS = 24 * 60 * 60 * 1000;

/** Número do dia de mercado. `totalMs` é o tempo total do jogo (getTotalMs). */
export function marketDayKey(totalMs: number, mode: RenewalMode = SHOP_RENEWAL_MODE, now: Date = new Date()): number {
  if (mode === 'real') {
    const local = now.getTime() - now.getTimezoneOffset() * 60000;
    return Math.floor(local / DAY_REAL_MS);
  }
  return Math.floor((totalMs + GAME_MIDNIGHT_OFFSET_MS) / CYCLE_MS);
}

/** Quanto falta (em ms reais) para o estoque renovar. */
export function msUntilRenewal(totalMs: number, mode: RenewalMode = SHOP_RENEWAL_MODE, now: Date = new Date()): number {
  if (mode === 'real') {
    const local = now.getTime() - now.getTimezoneOffset() * 60000;
    return (Math.floor(local / DAY_REAL_MS) + 1) * DAY_REAL_MS - local;
  }
  const into = (totalMs + GAME_MIDNIGHT_OFFSET_MS) % CYCLE_MS;
  return CYCLE_MS - into;
}

let worldSeed = Math.floor(Math.random() * 2 ** 31);
export function getShopSeed(): number {
  return worldSeed;
}
export function setShopSeed(n: number) {
  worldSeed = n | 0;
}

registerSaveExt({
  key: 'shopMarket',
  snapshot: () => ({ seed: worldSeed }),
  restore: (d) => {
    const s = (d as { seed?: unknown } | undefined)?.seed;
    worldSeed = typeof s === 'number' && Number.isFinite(s) ? s | 0 : Math.floor(Math.random() * 2 ** 31);
  },
  reset: () => {
    worldSeed = Math.floor(Math.random() * 2 ** 31);
  },
});

function strHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Escolhe `count` itens de `pool` (os `always` entram sempre), mantendo a ordem original do catálogo. */
function pick(pool: string[], count: number, always: string[], rnd: () => number): string[] {
  const must = always.filter((id) => pool.includes(id));
  const rest = pool.filter((id) => !must.includes(id));
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const chosen = new Set([...must, ...rest.slice(0, Math.max(0, count - must.length))]);
  return pool.filter((id) => chosen.has(id));
}

export interface DailyStock {
  items: string[];
  bags: string[];
  armors: string[];
}

/** O que a loja vende no dia de mercado `day` (mesma loja + mesmo dia + mesmo mundo = mesmo estoque). */
export function rollShop(profile: ShopProfile, day: number, seed: number = worldSeed): DailyStock {
  const rnd = mulberry32((strHash(profile.id) ^ Math.imul(day, 0x9e3779b1) ^ Math.imul(seed, 0x85ebca6b)) >>> 0);
  return {
    items: pick(profile.items, profile.itemCount, profile.always ?? [], rnd),
    bags: pick(profile.bags, profile.bagCount, [], rnd),
    armors: pick(profile.armors, profile.armorCount, [], rnd),
  };
}
