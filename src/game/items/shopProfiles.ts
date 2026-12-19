import { BATTLE_STOCK, GELO_STOCK, SHOP_STOCK } from './itemDefs';
import { GELO_BAGS, MERCHANT_BAGS, PLAZA_BAGS } from './bags';
import { GELO_ARMORS, PLAZA_ARMORS } from './armorDefs';
import type { Vendor } from './shopCycle';

/**
 * UMA LOJA POR MAPA. Cada loja tem o seu catálogo (as listas abaixo) e, a cada "dia de mercado", sorteia só uma parte dele
 * (ver shopMarket.ts). Para mudar o que uma loja pode vender ou quantos produtos ela mostra, edite só este arquivo.
 *  - items / bags / armors: tudo o que a loja PODE vender.
 *  - *Count: quantos desses ela mostra no dia (se a lista for menor ou igual, mostra todos).
 *  - always: itens que nunca saem do estoque (necessários para missões).
 */
export type ShopMap = 'main' | 'gelo' | 'vulcao' | 'fragments' | 'camp' | 'sea' | 'casino' | 'dogisland' | 'trevas';

export interface ShopProfile {
  id: string;
  map: ShopMap;
  /** Chave de texto do título da loja (`shop_t_*` em stringsLoja.ts). */
  titleKey: string;
  /** Vendedor da praça (define os itens noturnos); as demais lojas usam o estoque noturno completo. */
  vendor?: Vendor;
  items: string[];
  itemCount: number;
  always?: string[];
  bags: string[];
  bagCount: number;
  armors: string[];
  armorCount: number;
}

export const SHOP_PROFILES: Record<string, ShopProfile> = {
  plaza_shop: {
    id: 'plaza_shop', map: 'main', titleKey: 'shop_title', vendor: 'common',
    items: SHOP_STOCK, itemCount: 8, bags: PLAZA_BAGS, bagCount: 1, armors: PLAZA_ARMORS, armorCount: 2,
  },
  plaza_shop_battle: {
    id: 'plaza_shop_battle', map: 'main', titleKey: 'shop_title_battle', vendor: 'battle',
    items: BATTLE_STOCK, itemCount: 8, bags: [], bagCount: 0, armors: ['armor_padded', 'armor_chain', 'armor_scout'], armorCount: 1,
  },
  loja_gelo: {
    id: 'loja_gelo', map: 'gelo', titleKey: 'shop_t_gelo',
    items: GELO_STOCK, itemCount: 7, always: ['piolet'], bags: GELO_BAGS, bagCount: 1, armors: GELO_ARMORS, armorCount: 1,
  },
  loja_vulcao: {
    id: 'loja_vulcao', map: 'vulcao', titleKey: 'shop_t_vulcao',
    items: ['w_dagger', 'w_cutlass', 'w_club', 'w_sword', 'w_hammer', 'w_axe', 'w_bomb', 'chili', 'fire_pepper', 'ash_tonic', 'power_brew', 'potion_hp_s', 'potion_hp_l', 'honey'],
    itemCount: 7, bags: [], bagCount: 0, armors: ['armor_ember', 'armor_obsidian', 'armor_chain', 'armor_iron'], armorCount: 1,
  },
  loja_abandonada: {
    id: 'loja_abandonada', map: 'fragments', titleKey: 'shop_t_abandonada',
    items: ['herb_leaf', 'lantern_oil', 'bone_snack', 'mushroom', 'drumstick', 'soup', 'potion_hp_s', 'potion_en_s', 'strawberry', 'meme_token'],
    itemCount: 6, bags: MERCHANT_BAGS, bagCount: 1, armors: ['armor_rags', 'armor_padded', 'armor_scout'], armorCount: 1,
  },
  salao_camp: {
    id: 'salao_camp', map: 'camp', titleKey: 'shop_t_camp',
    items: ['soup', 'banquet', 'w_shuriken', 'w_shield', 'bread', 'stuffed_bread', 'lantern_oil', 'potion_guard', 'w_bomb', 'energizante', 'honey', 'focus_tea'],
    itemCount: 7, bags: ['bag_hiker', 'bag_satchel'], bagCount: 1, armors: ['armor_guardian', 'armor_chain', 'armor_scout'], armorCount: 1,
  },
  // Cassino da Ilha Misteriosa: balcão de quem passa a noite jogando (sorte, comida boa e o terno que ninguém explica).
  cassino_misterioso: {
    id: 'cassino_misterioso', map: 'casino', titleKey: 'shop_t_cassino',
    items: ['meme_token', 'shield_charm', 'twin_cherries', 'royal_honey', 'golden_mushroom', 'banquet', 'potion_hp_l', 'potion_en_l', 'power_brew', 'energizante', 'dark_chocolate', 'chocolate_milk'],
    itemCount: 7, bags: ['bag_merchant', 'bag_satchel'], bagCount: 1, armors: ['armor_lucky', 'armor_royal'], armorCount: 1,
  },
  // Mercadores ambulantes (NPCs ao ar livre) nos mapas que não têm prédio: ver SHOP_NPCS.
  ilha_dos_caes: {
    id: 'ilha_dos_caes', map: 'dogisland', titleKey: 'shop_t_cachorros',
    items: ['bone_snack', 'drumstick', 'soup', 'bread', 'stuffed_bread', 'potion_hp_s', 'potion_hp_l', 'w_club', 'w_hammer', 'w_shield', 'honey', 'energizante'],
    itemCount: 6, bags: ['bag_satchel', 'bag_pouch'], bagCount: 1, armors: ['armor_hound', 'armor_padded'], armorCount: 1,
  },
  trevas_sombras: {
    id: 'trevas_sombras', map: 'trevas', titleKey: 'shop_t_sombras',
    items: ['dark_chocolate', 'lantern_oil', 'w_shuriken', 'w_dagger', 'potion_guard', 'ash_tonic', 'focus_tea', 'potion_en_s', 'potion_hp_s', 'mushroom'],
    itemCount: 6, bags: [], bagCount: 0, armors: ['armor_shadow', 'armor_chain'], armorCount: 1,
  },
  // Mercadores do fundo do mar (mergulho): o fôlego básico nunca falta.
  dive_mercadora_sirena: {
    id: 'dive_mercadora_sirena', map: 'sea', titleKey: 'shop_t_sirena',
    items: ['kelp_snack', 'bubble_potion', 'air_flask', 'deep_breath_tea', 'sea_salad'], itemCount: 4, always: ['kelp_snack'],
    bags: [], bagCount: 0, armors: ['armor_snorkel', 'armor_wetsuit', 'armor_shell'], armorCount: 2,
  },
  dive_mercador_cardume: {
    id: 'dive_mercador_cardume', map: 'sea', titleKey: 'shop_t_cardume',
    items: ['kelp_snack', 'bubble_potion', 'sea_salad', 'deep_breath_tea'], itemCount: 3, always: ['kelp_snack'],
    bags: [], bagCount: 0, armors: ['armor_snorkel', 'armor_pirate', 'armor_shell'], armorCount: 1,
  },
};

/** Mercadores ao ar livre: NPC (npcs.ts) -> loja (SHOP_PROFILES). Depois da conversa, a loja abre. */
export const SHOP_NPCS: Record<string, string> = {
  mercador_cachorros: 'ilha_dos_caes',
  mercador_sombras: 'trevas_sombras',
};

/** Todo item que alguma loja pode vender (usado pela barra de progresso e pelos testes). */
export function allShopItemIds(): string[] {
  return Array.from(new Set(Object.values(SHOP_PROFILES).flatMap((p) => p.items)));
}
