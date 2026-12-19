import { ITEMS } from './itemDefs';

/**
 * VENDA PARA O MERCADOR. O mercador compra de volta por METADE do preço de tabela do item (o `price` da definição, sem desconto
 * de habilidade, sem oferta relâmpago e sem liquidação). Como a compra mais barata possível (relâmpago -30% com Preço Camarada
 * -20%) ainda custa mais de 50% do preço de tabela, comprar e revender nunca dá lucro.
 * Só itens com preço de loja podem ser vendidos. Ficam de fora a ficha do cassino (é moeda de lá) e o piolet (a ferramenta que
 * a história exige para escalar).
 */
export const SELL_RATE = 0.5;
export const SELL_BLOCKED: readonly string[] = ['meme_token', 'piolet'];

/** Quanto o mercador paga por UMA unidade, ou null se o item não pode ser vendido. */
export function sellPriceOf(itemId: string): number | null {
  const base = ITEMS[itemId]?.price;
  if (typeof base !== 'number' || base <= 0 || SELL_BLOCKED.includes(itemId)) return null;
  const v = Math.floor(base * SELL_RATE);
  return v >= 1 ? v : null;
}

export interface SellEntry {
  id: string;
  count: number;
  /** Valor de uma unidade. */
  unit: number;
}

/** O que dá para vender da mochila, na ordem do catálogo de itens. */
export function sellableEntries(inventory: Record<string, number>): SellEntry[] {
  const out: SellEntry[] = [];
  for (const id of Object.keys(ITEMS)) {
    const count = inventory[id] ?? 0;
    const unit = sellPriceOf(id);
    if (count > 0 && unit !== null) out.push({ id, count, unit });
  }
  return out;
}
