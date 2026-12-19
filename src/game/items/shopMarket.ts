import { registerSaveExt } from '@/game/state/saveExt';
import { CYCLE_MS } from '@/game/state/timeState';
import { SHOP_PROFILES, type ShopProfile } from './shopProfiles';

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

/* ───────────── Evento de mercado: uma loja por dia ───────────── */

/**
 * A cada dia de mercado, UMA loja (entre todas) tem um evento, sorteado do mesmo jeito do estoque (mesmo dia + mesmo mundo =
 * mesmo evento). Os eventos só mexem no que a loja mostra ou no preço normal; ofertas relâmpago e preço em diamante não mudam.
 *  - sale: liquidação, itens, mochilas e armaduras do estoque 25% mais baratos em moeda.
 *  - full_shelves: prateleiras cheias, 3 itens a mais no estoque.
 *  - gear_fair: feira de equipamento, 1 armadura e 1 mochila a mais (quando a loja tem de onde tirar).
 */
export type MarketEventKind = 'sale' | 'full_shelves' | 'gear_fair';
export interface MarketEvent {
  shopId: string;
  kind: MarketEventKind;
}
export const SALE_DISCOUNT = 0.25;
export const FULL_SHELVES_EXTRA = 3;

/** Preço de tabela já com a liquidação (o desconto de habilidade vem depois, na loja). */
export function salePrice(base: number): number {
  return Math.max(1, Math.round(base * (1 - SALE_DISCOUNT)));
}

/** Quais eventos fazem sentido para a loja (não adianta "prateleiras cheias" numa loja que já mostra tudo). */
export function allowedEvents(p: ShopProfile): MarketEventKind[] {
  const out: MarketEventKind[] = ['sale'];
  if (p.items.length > p.itemCount) out.push('full_shelves');
  if (p.armors.length > p.armorCount || p.bags.length > p.bagCount) out.push('gear_fair');
  return out;
}

/** O evento do dia: qual loja e qual tipo. Sempre existe exatamente um. */
export function marketEvent(day: number, seed: number = worldSeed): MarketEvent {
  const ids = Object.keys(SHOP_PROFILES).sort();
  const rnd = mulberry32((Math.imul(day, 0x27d4eb2f) ^ Math.imul(seed, 0x165667b1) ^ 0x51ed270b) >>> 0);
  const shopId = ids[Math.floor(rnd() * ids.length)];
  const kinds = allowedEvents(SHOP_PROFILES[shopId]);
  return { shopId, kind: kinds[Math.floor(rnd() * kinds.length)] };
}

/** Sorteia `n` ids de `pool` que ainda não estão em `chosen` e devolve a lista final na ordem do catálogo. */
function addMore(pool: string[], chosen: string[], n: number, rnd: () => number): string[] {
  const rest = pool.filter((id) => !chosen.includes(id));
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const all = new Set([...chosen, ...rest.slice(0, n)]);
  return pool.filter((id) => all.has(id));
}

export interface DailyStockEvent extends DailyStock {
  /** O evento do dia, só quando ele é desta loja. */
  event: MarketEvent | null;
}

/** O estoque do dia já com o evento (se houver) aplicado. `rollShop` continua sendo o estoque base, sem evento. */
export function rollShopWithEvent(profile: ShopProfile, day: number, seed: number = worldSeed): DailyStockEvent {
  const base = rollShop(profile, day, seed);
  const ev = marketEvent(day, seed);
  if (ev.shopId !== profile.id) return { ...base, event: null };
  const rnd = mulberry32((strHash(profile.id) ^ Math.imul(day, 0x7feb352d) ^ Math.imul(seed, 0x846ca68b)) >>> 0);
  if (ev.kind === 'full_shelves') return { ...base, items: addMore(profile.items, base.items, FULL_SHELVES_EXTRA, rnd), event: ev };
  if (ev.kind === 'gear_fair') return { ...base, armors: addMore(profile.armors, base.armors, 1, rnd), bags: addMore(profile.bags, base.bags, 1, rnd), event: ev };
  return { ...base, event: ev };
}
