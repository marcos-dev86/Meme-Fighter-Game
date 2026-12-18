/**
 * VALORES AJUSTÁVEIS da conta (Diamond Meme, morte, câmbio, perfil). Tudo que é número de balanceamento mora aqui, em um
 * arquivo PURO (sem React nem AsyncStorage): mude um valor e o jogo inteiro (e os testes) acompanha.
 */
import type { Difficulty } from '@/game/state/difficulty';
import type { Rarity } from '@/game/items/rarity';

/** Quanto cada fonte rende em Diamond Meme. */
export const DIAMOND_RATES = {
  /** missão da história concluída */
  mission: 1,
  /** missão FINAL (zerar o modo história) */
  finalMission: 10,
  /** 1ª vez que derrota um chefe do mundo (revanche não rende) */
  bossFirst: 3,
  /** Torre: andar NOVO (acima do melhor andar já alcançado) / andar múltiplo de 5 / andar de chefe (múltiplo de 10) */
  towerFloor: 1,
  towerFloor5: 3,
  towerFloorBoss: 5,
  /** VERSUS contra a CPU: por vitória, conforme a dificuldade (contra pessoa/treino não rende) */
  versusWin: { beginner: 1, easy: 1, medium: 2, hard: 3, hardcore: 5 } as Record<Difficulty, number>,
  /** teto diário de diamantes vindos do VERSUS (impede farmar lutas rápidas) */
  versusDailyCap: 30,
  /** desbloquear uma conquista, por raridade */
  achievement: { common: 1, uncommon: 2, rare: 5, epic: 10, legendary: 25, secret: 50 } as Record<Rarity, number>,
};

/** Morte no mundo/luta de história. */
export const DEATH = {
  /** taxa em Meme Coins = base + level × perLevel, vezes o multiplicador da dificuldade. Pode deixar o saldo NEGATIVO. */
  feeBase: 25,
  feePerLevel: 5,
  feeMult: { beginner: 0.5, easy: 0.75, medium: 1, hard: 1.5, hardcore: 2 } as Record<Difficulty, number>,
  /** custo em Diamond Meme para reviver na hora (volta a lutar com 100% de vida, no mesmo estado) */
  reviveDiamonds: 3,
};

export function deathFee(level: number, difficulty: Difficulty): number {
  const raw = (DEATH.feeBase + Math.max(1, level) * DEATH.feePerLevel) * (DEATH.feeMult[difficulty] ?? 1);
  return Math.max(1, Math.round(raw));
}

/** Câmbio Diamond Meme → Meme Coins (somente compra de moedas; não existe o caminho inverso). */
export interface CoinPack {
  id: string;
  diamonds: number;
  coins: number;
}
export const COIN_PACKS: CoinPack[] = [
  { id: 'pack_1', diamonds: 1, coins: 100 },
  { id: 'pack_5', diamonds: 5, coins: 550 },
  { id: 'pack_20', diamonds: 20, coins: 2400 },
];

/**
 * Compra direta com diamante: todo produto vendido em Meme Coins também pode ser pago em Diamond Meme na ficha do produto.
 * O preço em diamante é o preço base (sem desconto de habilidade) dividido por GEM_COIN_VALUE, arredondado para cima, mínimo 1.
 * Para deixar o diamante mais caro ou mais barato, mude só GEM_COIN_VALUE.
 */
export const GEM_COIN_VALUE = 100;
export function gemPriceFromCoins(baseCoins: number): number {
  return Math.max(1, Math.ceil(baseCoins / GEM_COIN_VALUE));
}

/**
 * PRODUTOS DA LOJA QUE SE COMPRAM SÓ COM DIAMOND MEME (aba PREMIUM). Tudo é item, mochila ou armadura que já existe no jogo:
 * os itens da noite ficam disponíveis a qualquer hora e a mochila e a armadura arcanas (que também saem de recompensa) podem
 * ser compradas. Para mudar o preço, ou tirar um produto da aba, mexa só nesta lista. Os pacotes de moedas estão em COIN_PACKS.
 */
export interface DiamondGood {
  kind: 'item' | 'bag' | 'armor';
  id: string;
  diamonds: number;
}
export const SHOP_DIAMOND_GOODS: readonly DiamondGood[] = [
  { kind: 'item', id: 'moonshroom', diamonds: 1 },
  { kind: 'item', id: 'moon_elixir', diamonds: 2 },
  { kind: 'item', id: 'night_brew', diamonds: 3 },
  { kind: 'bag', id: 'bag_arcane', diamonds: 60 },
  { kind: 'armor', id: 'armor_arcane', diamonds: 60 },
];

/** Preços do perfil, em Diamond Meme. */
export const PROFILE_PRICES = {
  /** Preço base de cada ícone vem de avatarList.ts (gerado por tools/make_avatars.py, tabela SPECS). Para mudar o preço de um
   *  ícone sem regerar nada, ponha o id aqui: avatarOverride: { npc_azulao: 30 }. */
  avatarOverride: {} as Record<string, number>,
  /** fundos com efeito/animação */
  background: { common: 10, uncommon: 20, rare: 35, epic: 60, legendary: 100, secret: 200 } as Record<Rarity, number>,
  frame: { common: 10, uncommon: 20, rare: 35, epic: 60, legendary: 100, secret: 200 } as Record<Rarity, number>,
};

/**
 * SLOTS DE MUNDO EXTRAS (comprados com Diamond Meme, valem para a CONTA inteira). Todo jogador começa com `base` slots grátis
 * (1 a 3). O slot 4 custa 125 e o preço sobe por faixa de slot:
 *   slots 4 a 7:   de 25 em 25   (125, 150, 175, 200)
 *   slots 8 a 13:  de 50 em 50   (250, 300, 350, 400, 450, 500)
 *   slots 14 a 20: de 100 em 100 (600, 700, 800, 900, 1000, 1100, 1200)
 * Para mudar o balanceamento mexa só em FIRST_SLOT_PRICE e SLOT_PRICE_BANDS.
 */
export const FIRST_SLOT_PRICE = 125;
/** `to` = último número de slot da faixa (1 = primeiro slot) e `step` = quanto o preço sobe a cada slot dentro dela. */
export const SLOT_PRICE_BANDS: readonly { to: number; step: number }[] = [
  { to: 7, step: 25 },
  { to: 13, step: 50 },
  { to: 20, step: 100 },
];
const FREE_SLOTS = 3;

/** Preço de cada slot comprado, na ordem (slot 4 = índice 0). */
function buildSlotPrices(): number[] {
  const out: number[] = [];
  let price = FIRST_SLOT_PRICE;
  for (let slot = FREE_SLOTS + 1; slot <= SLOT_PRICE_BANDS[SLOT_PRICE_BANDS.length - 1].to; slot++) {
    if (slot > FREE_SLOTS + 1) price += (SLOT_PRICE_BANDS.find((b) => slot <= b.to) ?? SLOT_PRICE_BANDS[SLOT_PRICE_BANDS.length - 1]).step;
    out.push(price);
  }
  return out;
}

export const SLOT_SHOP = {
  base: FREE_SLOTS,
  /** preço de cada compra, na ordem; o tamanho da lista é o máximo de slots extras (17, até o slot 20) */
  prices: buildSlotPrices() as readonly number[],
};
export const MAX_EXTRA_SLOTS = SLOT_SHOP.prices.length;
export const MAX_SLOTS = SLOT_SHOP.base + MAX_EXTRA_SLOTS;

export const NICK_MAX = 14;
