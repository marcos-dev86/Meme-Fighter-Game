import { COIN_PACKS, SHOP_DIAMOND_GOODS } from '@/game/account/accountConfig';
import { ITEMS } from './itemDefs';
import { GEAR } from './gearDefs';
import { BAGS } from './bags';
import { ARMORS } from './armorDefs';
import type { FlashOffer } from './shopCycle';
import type { SellEntry } from './shopSell';

/**
 * O CATÁLOGO da loja: quais produtos aparecem em cada categoria (aba), em Meme Coins ou em Diamond Meme. Puro (sem React nem
 * estado): a tela só desenha o que vem daqui e as compras reais ficam em shopPurchases.ts. Os preços em moeda vêm das definições
 * dos itens (a tela aplica o desconto de habilidade); os preços em diamante vêm de accountConfig.ts (COIN_PACKS e SHOP_DIAMOND_GOODS).
 */
export type ShopCategory = 'items' | 'weapons' | 'bags' | 'armors' | 'sell' | 'premium';
export const SHOP_CATEGORIES: readonly ShopCategory[] = ['items', 'weapons', 'bags', 'armors', 'sell', 'premium'];

export type ProductKind = 'sell' | 'item' | 'flash' | 'bag' | 'armor' | 'gem_item' | 'gem_bag' | 'gem_armor' | 'pack';
export type Currency = 'coin' | 'gem';

export interface ShopProduct {
  /** Chave única do cartão e da compra (também é o testID: `buy-<key>`). */
  key: string;
  kind: ProductKind;
  /** id do item, mochila, armadura ou pacote. */
  id: string;
  category: ShopCategory;
  currency: Currency;
  /** Só nos produtos de diamante: o preço fixo. Em moeda o preço sai do item (e do desconto) na hora de desenhar. */
  gems?: number;
  /** Só na oferta relâmpago. */
  offer?: FlashOffer;
  /** Só na aba VENDER: quanto o mercador paga por unidade e quantas há na mochila. */
  sell?: { unit: number; count: number };
}

/** Armas, escudo e bomba vão para ARMAS; poções, comidas, ferramentas e itens de mergulho para ITENS. */
export function itemCategory(itemId: string): ShopCategory {
  const g = GEAR[itemId];
  if (g?.kind === 'weapon' || g?.kind === 'shield') return 'weapons';
  if (ITEMS[itemId]?.effects.some((e) => e.kind === 'bomb')) return 'weapons';
  return 'items';
}

export interface CatalogInput {
  /** Itens à venda agora (já com a regra dia/noite aplicada). */
  stock: string[];
  bags: string[];
  armors: string[];
  flash: FlashOffer[];
  /** O que dá para vender da mochila (aba VENDER). Sem a lista, a aba não existe (testes antigos). */
  sellable?: SellEntry[];
}

/**
 * Produtos por categoria, na ordem em que aparecem. Ofertas relâmpago vêm primeiro na categoria do item; categoria sem produto
 * some (a loja de batalha não vende mochila, por exemplo). A aba PREMIUM existe em toda loja: o diamante é da conta.
 */
export function buildShopCatalog(input: CatalogInput): Partial<Record<ShopCategory, ShopProduct[]>> {
  const out: Record<ShopCategory, ShopProduct[]> = { items: [], weapons: [], bags: [], armors: [], sell: [], premium: [] };
  for (const offer of input.flash) {
    const category = itemCategory(offer.itemId);
    out[category].push({ key: `flash_${offer.itemId}`, kind: 'flash', id: offer.itemId, category, currency: 'coin', offer });
  }
  for (const id of input.stock) {
    if (!ITEMS[id] || ITEMS[id].price == null) continue;
    const category = itemCategory(id);
    out[category].push({ key: `item_${id}`, kind: 'item', id, category, currency: 'coin' });
  }
  for (const id of input.bags) if (BAGS[id]?.price != null) out.bags.push({ key: `bag_${id}`, kind: 'bag', id, category: 'bags', currency: 'coin' });
  for (const id of input.armors) if (ARMORS[id]?.price != null) out.armors.push({ key: `armor_${id}`, kind: 'armor', id, category: 'armors', currency: 'coin' });
  for (const e of input.sellable ?? []) out.sell.push({ key: `sell_${e.id}`, kind: 'sell', id: e.id, category: 'sell', currency: 'coin', sell: { unit: e.unit, count: e.count } });
  for (const p of COIN_PACKS) out.premium.push({ key: `pack_${p.id}`, kind: 'pack', id: p.id, category: 'premium', currency: 'gem', gems: p.diamonds });
  for (const g of SHOP_DIAMOND_GOODS) {
    const exists = g.kind === 'item' ? ITEMS[g.id] : g.kind === 'bag' ? BAGS[g.id] : ARMORS[g.id];
    if (!exists) continue;
    out.premium.push({ key: `gem_${g.kind}_${g.id}`, kind: `gem_${g.kind}` as ProductKind, id: g.id, category: 'premium', currency: 'gem', gems: g.diamonds });
  }
  const res: Partial<Record<ShopCategory, ShopProduct[]>> = {};
  for (const c of SHOP_CATEGORIES) if (out[c].length > 0) res[c] = out[c];
  // A aba VENDER existe sempre que a loja a oferece, mesmo com a mochila vazia (a tela mostra "nada para vender").
  if (input.sellable) res.sell = out.sell;
  return res;
}

/** As categorias que existem no catálogo, na ordem das abas. */
export function categoriesOf(catalog: Partial<Record<ShopCategory, ShopProduct[]>>): ShopCategory[] {
  return SHOP_CATEGORIES.filter((c) => (catalog[c]?.length ?? 0) > 0 || (c === 'sell' && !!catalog.sell));
}

/** Procura um produto pela chave. */
export function findProduct(catalog: Partial<Record<ShopCategory, ShopProduct[]>>, key: string): ShopProduct | null {
  for (const c of SHOP_CATEGORIES) {
    const p = catalog[c]?.find((x) => x.key === key);
    if (p) return p;
  }
  return null;
}

/** Raridade mostrada nos pacotes de moedas (só visual): o maior pacote é o mais raro. */
export function packRarity(packId: string): 'common' | 'uncommon' | 'rare' {
  const i = COIN_PACKS.findIndex((p) => p.id === packId);
  return i <= 0 ? 'common' : i === 1 ? 'uncommon' : 'rare';
}
