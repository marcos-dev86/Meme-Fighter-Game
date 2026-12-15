/**
 * Regras puras de uma compra nas lojas (sem React nem estado do jogo): valida, cobra, entrega e DEVOLVE o dinheiro se a entrega
 * falhar. Quem liga à carteira e à mochila reais é o shopPurchases.ts.
 */
export type PurchaseFail = 'unavailable' | 'owned' | 'soldout' | 'bag_full' | 'insufficient' | 'error';

export type PurchaseResult = { ok: true; paid: number } | { ok: false; reason: PurchaseFail; missing?: number };

export interface Wallet {
  coins: () => number;
  /** Tira do saldo só se houver o bastante. */
  spend: (amount: number) => boolean;
  /** Devolve exatamente o que foi cobrado (sem bônus). */
  refund: (amount: number) => void;
}

export interface PurchaseOrder {
  price: number | null;
  /** Motivo para recusar antes de cobrar (já tem, esgotado, mochila cheia...), ou null. */
  check?: () => PurchaseFail | null;
  /** Entrega o produto; false (ou erro) = nada foi entregue. */
  deliver: () => boolean;
}

export function runPurchase(wallet: Wallet, order: PurchaseOrder): PurchaseResult {
  const { price } = order;
  if (price === null || !Number.isFinite(price) || price < 0) return { ok: false, reason: 'unavailable' };
  const refused = order.check?.() ?? null;
  if (refused) return { ok: false, reason: refused };
  if (!wallet.spend(price)) return { ok: false, reason: 'insufficient', missing: price - wallet.coins() };
  let delivered = false;
  try {
    delivered = order.deliver();
  } catch {
    delivered = false;
  }
  if (!delivered) {
    wallet.refund(price);
    return { ok: false, reason: 'error' };
  }
  return { ok: true, paid: price };
}

/** Janela em que o mesmo botão ignora novos toques: um toque duplo não compra duas vezes. */
export const PURCHASE_LOCK_MS = 600;

export function createPurchaseLock(windowMs: number = PURCHASE_LOCK_MS) {
  const until = new Map<string, number>();
  return {
    /** true = pode comprar agora (e já trava a chave); false = toque repetido. */
    tryAcquire(key: string, now: number): boolean {
      if (now < (until.get(key) ?? 0)) return false;
      until.set(key, now + windowMs);
      return true;
    },
  };
}
