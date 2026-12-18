/**
 * As compras das lojas do mundo, sobre o sistema que já existe (playerState: moedas, mochila, mochilas novas e armaduras).
 */
import { ITEMS } from './itemDefs';
import { BAGS } from './bags';
import { ARMORS } from './armorDefs';
import { flashOffers, FLASH_SLOT_MS, markFlashBought, type FlashOffer } from './shopCycle';
import { runPurchase, type PurchaseResult, type Wallet } from './purchaseRules';
import { shopPrice } from '@/game/story/abilities';
import { addCoins, addItem, bagRoomFor, getCoins, getOwnedArmors, getOwnedBags, giveArmor, giveBag, spendCoins } from '@/game/state/playerState';
import { reportPurchase } from '@/game/state/questState';
import { getDiamonds, grantDiamonds, spendDiamonds } from '@/game/account/accountState';
import { exchangeForCoins } from '@/game/account/exchange';
import { COIN_PACKS, SHOP_DIAMOND_GOODS, gemPriceFromCoins } from '@/game/account/accountConfig';

export const coinWallet: Wallet = { coins: getCoins, spend: spendCoins, refund: (n) => addCoins(n, false) };

const room = (itemId: string) => (bagRoomFor(itemId, 1) < 1 ? 'bag_full' : null);
const priceOf = (base: number | null | undefined) => (base === null || base === undefined ? null : shopPrice(base));

export function purchaseItem(itemId: string): PurchaseResult {
  const r = runPurchase(coinWallet, {
    price: priceOf(ITEMS[itemId]?.price),
    check: () => room(itemId),
    deliver: () => addItem(itemId, 1) === 1,
  });
  if (r.ok) reportPurchase(itemId);
  return r;
}

export function purchaseFlash(shopKey: string, stock: string[], offer: FlashOffer): PurchaseResult {
  const r = runPurchase(coinWallet, {
    price: priceOf(offer.price),
    check: () => {
      // Relê as unidades agora: a oferta na tela pode ser de antes do último toque.
      const now = flashOffers(shopKey, stock, offer.slot * FLASH_SLOT_MS).find((o) => o.itemId === offer.itemId);
      return !now || now.left <= 0 ? 'soldout' : room(offer.itemId);
    },
    deliver: () => {
      if (addItem(offer.itemId, 1) !== 1) return false;
      markFlashBought(shopKey, offer);
      return true;
    },
  });
  if (r.ok) reportPurchase(offer.itemId);
  return r;
}

export function purchaseBag(bagId: string): PurchaseResult {
  return runPurchase(coinWallet, {
    price: priceOf(BAGS[bagId]?.price),
    check: () => (getOwnedBags().includes(bagId) ? 'owned' : null),
    deliver: () => giveBag(bagId),
  });
}

export function purchaseArmor(armorId: string): PurchaseResult {
  return runPurchase(coinWallet, {
    price: priceOf(ARMORS[armorId]?.price),
    check: () => (getOwnedArmors().includes(armorId) ? 'owned' : null),
    deliver: () => giveArmor(armorId),
  });
}

/* ───────────── Compras com Diamond Meme (aba PREMIUM) ───────────── */

/** A carteira de diamantes é a da CONTA (vale em qualquer mundo). Mesma regra de cobrança e devolução das moedas. */
export const gemWallet: Wallet = { coins: getDiamonds, spend: spendDiamonds, refund: grantDiamonds };

/**
 * Preço em Diamond Meme de um produto: o da lista de exclusivos (SHOP_DIAMOND_GOODS) ou, para os demais, o preço em moedas
 * convertido (gemPriceFromCoins). null = não é vendido (item sem preço, id desconhecido).
 */
export function gemPriceOf(kind: 'item' | 'bag' | 'armor', id: string): number | null {
  const fixed = SHOP_DIAMOND_GOODS.find((g) => g.kind === kind && g.id === id);
  if (fixed) return fixed.diamonds;
  const base = kind === 'item' ? ITEMS[id]?.price : kind === 'bag' ? BAGS[id]?.price : ARMORS[id]?.price;
  return typeof base === 'number' && base > 0 ? gemPriceFromCoins(base) : null;
}
const goodPrice = gemPriceOf;

export function purchaseGemItem(itemId: string): PurchaseResult {
  const r = runPurchase(gemWallet, {
    price: goodPrice('item', itemId),
    check: () => room(itemId),
    deliver: () => addItem(itemId, 1) === 1,
  });
  if (r.ok) reportPurchase(itemId);
  return r;
}

export function purchaseGemBag(bagId: string): PurchaseResult {
  return runPurchase(gemWallet, {
    price: goodPrice('bag', bagId),
    check: () => (getOwnedBags().includes(bagId) ? 'owned' : null),
    deliver: () => giveBag(bagId),
  });
}

export function purchaseGemArmor(armorId: string): PurchaseResult {
  return runPurchase(gemWallet, {
    price: goodPrice('armor', armorId),
    check: () => (getOwnedArmors().includes(armorId) ? 'owned' : null),
    deliver: () => giveArmor(armorId),
  });
}

/** Pacote de moedas: usa o câmbio da conta (exchange.ts), que também conta a troca para as conquistas. As moedas entram sem o bônus da mochila. */
export function purchaseCoinPack(packId: string): PurchaseResult {
  const pack = COIN_PACKS.find((p) => p.id === packId);
  if (!pack) return { ok: false, reason: 'unavailable' };
  const have = getDiamonds();
  if (have < pack.diamonds) return { ok: false, reason: 'insufficient', missing: pack.diamonds - have };
  return exchangeForCoins(packId) > 0 ? { ok: true, paid: pack.diamonds } : { ok: false, reason: 'error' };
}
