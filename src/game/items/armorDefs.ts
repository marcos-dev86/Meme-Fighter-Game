import type { IconName } from '@/game/ui/iconRegistry';
import type { Rarity } from './rarity';
import { localizeDefs } from './itemLocalize';
import type { BreathMods } from '@/game/dive/breath';

/**
 * ARMADURAS: equipamento que REGENERA VIDA aos poucos, o tempo todo (no mundo E dentro da luta).
 * Uma armadura por vez (slot próprio, separado das armas/escudo e das 2 casas de itens). Você pode ter várias e trocar
 * no inventário. A cura é "por segundo" e soma com a regeneração das habilidades (skills.ts).
 * Os ícones são PROVISÓRIOS (reaproveitam capas/elmo existentes): troque em `icon` quando houver arte nova.
 */
export interface ArmorDef {
  id: string;
  name: string;
  description: string;
  icon: IconName;
  rarity: Rarity;
  /** Vida (em pontos de 100) recuperada por segundo, em qualquer situação (mundo, luta, fora de combate). */
  regenPerSec: number;
  /** Preço em Memecoins; null = não vende (chefe / torre / segredo). */
  price: number | null;
  effectText: string;
  /** Efeito no mergulho (fôlego, pressão). Sem isto a armadura só regenera vida. */
  breath?: Partial<BreathMods>;
}

export const ARMORS: Record<string, ArmorDef> = localizeDefs<ArmorDef>({
  armor_leather: {
    id: 'armor_leather',
    name: 'Colete de Couro',
    description: 'Couro curtido e remendado. Não impressiona, mas cicatriza as bobagens.',
    icon: 'cape_brown',
    rarity: 'uncommon',
    regenPerSec: 0.5,
    price: 320,
    effectText: 'Recupera 0,5 de vida por segundo.',
  },
  armor_iron: {
    id: 'armor_iron',
    name: 'Armadura de Ferro',
    description: 'Pesada, fria e teimosa. O metal "lembra" o formato do corpo e ajuda a fechar os machucados.',
    icon: 'hat_iron',
    rarity: 'rare',
    regenPerSec: 1,
    price: 850,
    effectText: 'Recupera 1 de vida por segundo.',
  },
  armor_rags: {
    id: 'armor_rags',
    name: 'Trapos Remendados',
    description: 'Retalhos costurados por quem tinha mais boa vontade que linha. Ainda assim, ajudam.',
    icon: 'ar_rags',
    rarity: 'common',
    regenPerSec: 0.2,
    price: 120,
    effectText: 'Recupera 0,2 de vida por segundo.',
  },
  armor_padded: {
    id: 'armor_padded',
    name: 'Gibão Acolchoado',
    description: 'Camadas de pano e lã. Parece um sofá vestível, e é quase tão confortável quanto.',
    icon: 'ar_padded',
    rarity: 'uncommon',
    regenPerSec: 0.4,
    price: 240,
    effectText: 'Recupera 0,4 de vida por segundo.',
  },
  armor_chain: {
    id: 'armor_chain',
    name: 'Cota de Malha',
    description: 'Milhares de anéis de ferro que tilintam a cada passo. Impossível andar de fininho.',
    icon: 'ar_chain',
    rarity: 'rare',
    regenPerSec: 0.8,
    price: 620,
    effectText: 'Recupera 0,8 de vida por segundo.',
  },
  armor_frost: {
    id: 'armor_frost',
    name: 'Manto Congelante',
    description: 'Tecido tramado com fios de gelo que nunca derretem. Por dentro, estranhamente quentinho.',
    icon: 'ar_frost',
    rarity: 'rare',
    regenPerSec: 0.9,
    price: 700,
    effectText: 'Recupera 0,9 de vida por segundo.',
  },
  armor_ember: {
    id: 'armor_ember',
    name: 'Casaco de Brasa',
    description: 'Forjado perto da lava e ainda morno ao toque. Cura as feridas como quem as sela com fogo.',
    icon: 'ar_ember',
    rarity: 'rare',
    regenPerSec: 1.1,
    price: 880,
    effectText: 'Recupera 1,1 de vida por segundo.',
  },
  armor_scout: {
    id: 'armor_scout',
    name: 'Colete de Batedor',
    description: 'Cheio de bolsos que ninguém sabe para que servem. Leve, discreto e surpreendentemente útil.',
    icon: 'ar_scout',
    rarity: 'common',
    regenPerSec: 0.3,
    price: 180,
    effectText: 'Recupera 0,3 de vida por segundo.',
  },
  armor_pirate: {
    id: 'armor_pirate',
    name: 'Casaco de Pirata',
    description: 'Botões dourados, gola alta e cheiro de maresia. O mar parece gostar de quem se veste assim.',
    icon: 'ar_pirate',
    rarity: 'uncommon',
    regenPerSec: 0.6,
    price: 480,
    effectText: 'Recupera 0,6 de vida por segundo. Gasta 8% menos ar no mergulho.',
    breath: { drainMult: 0.92 },
  },
  armor_shell: {
    id: 'armor_shell',
    name: 'Carapaça de Concha',
    description: 'Uma concha rosada moldada em peitoral. Guarda um pouco de ar dentro, como um segredo.',
    icon: 'ar_shell',
    rarity: 'uncommon',
    regenPerSec: 0.5,
    price: 520,
    effectText: 'Recupera 0,5 de vida por segundo. +8 segundos de fôlego.',
    breath: { capacitySec: 8 },
  },
  armor_lucky: {
    id: 'armor_lucky',
    name: 'Terno da Sorte',
    description: 'Verde cassino, trevo no peito e nenhuma explicação para as vitórias. Quem veste não admite que é superstição.',
    icon: 'ar_lucky',
    rarity: 'uncommon',
    regenPerSec: 0.7,
    price: 560,
    effectText: 'Recupera 0,7 de vida por segundo.',
  },
  armor_hound: {
    id: 'armor_hound',
    name: 'Colete Canino',
    description: 'Costurado com pelo de verdade e um osso bordado no peito. Os cães da ilha respeitam quem usa.',
    icon: 'ar_hound',
    rarity: 'uncommon',
    regenPerSec: 0.7,
    price: 600,
    effectText: 'Recupera 0,7 de vida por segundo.',
  },
  armor_shadow: {
    id: 'armor_shadow',
    name: 'Manto das Sombras',
    description: 'Tecido que parece engolir a luz ao redor. Quem usa some no escuro e cura as feridas sem ninguém ver.',
    icon: 'ar_shadow',
    rarity: 'rare',
    regenPerSec: 0.9,
    price: 920,
    effectText: 'Recupera 0,9 de vida por segundo.',
  },
  armor_obsidian: {
    id: 'armor_obsidian',
    name: 'Couraça de Obsidiana',
    description: 'Vidro vulcânico lapidado com rachaduras que ainda brilham. Quente ao toque e quase impossível de arranhar.',
    icon: 'ar_obsidian',
    rarity: 'rare',
    regenPerSec: 1.2,
    price: 1050,
    effectText: 'Recupera 1,2 de vida por segundo.',
  },
  armor_royal: {
    id: 'armor_royal',
    name: 'Manto Real',
    description: 'Veludo vermelho com pele branca e botões de ouro. Pertenceu a alguém que mandava em muita gente.',
    icon: 'ar_royal',
    rarity: 'epic',
    regenPerSec: 1.8,
    price: 2400,
    effectText: 'Recupera 1,8 de vida por segundo.',
  },
  armor_guardian: {
    id: 'armor_guardian',
    name: 'Couraça da Guarda',
    description: 'Placas polidas com o brasão da Legião. Quem a veste não é só protegido, é respeitado.',
    icon: 'ar_guardian',
    rarity: 'epic',
    regenPerSec: 1.5,
    price: 1500,
    effectText: 'Recupera 1,5 de vida por segundo.',
  },
  armor_arcane: {
    id: 'armor_arcane',
    name: 'Manto Arcano',
    description: 'Tecido com fios de luz do vulcão. Esquenta nas lutas longas.',
    icon: 'cape_violet',
    rarity: 'epic',
    regenPerSec: 1.7,
    price: null,
    effectText: 'Recupera 1,7 de vida por segundo.',
  },
  armor_phoenix: {
    id: 'armor_phoenix',
    name: 'Armadura da Fênix',
    description: 'Lendária. Quem a veste renasce das cinzas, um pouquinho a cada segundo.',
    icon: 'cape_red',
    rarity: 'legendary',
    regenPerSec: 2.6,
    price: null,
    effectText: 'Recupera 2,6 de vida por segundo.',
  },
  armor_snorkel: {
    id: 'armor_snorkel',
    name: 'Snorkel do Pato',
    description: 'Um tubinho de respirar e uma boia em forma de pato. Não salva ninguém, mas dá uns segundos a mais.',
    icon: 'cape_blue',
    rarity: 'uncommon',
    regenPerSec: 0.3,
    price: 260,
    effectText: 'Recupera 0,3 de vida por segundo. +10 segundos de fôlego.',
    breath: { capacitySec: 10 },
  },
  armor_wetsuit: {
    id: 'armor_wetsuit',
    name: 'Traje de Mergulho Meme',
    description: 'Neoprene justo com um meme estampado nas costas. Quem nada nele gasta o ar mais devagar.',
    icon: 'cape_green',
    rarity: 'rare',
    regenPerSec: 0.6,
    price: 780,
    effectText: 'Recupera 0,6 de vida por segundo. +18 segundos de fôlego e gasta 15% menos ar.',
    breath: { capacitySec: 18, drainMult: 0.85 },
  },
  armor_coral: {
    id: 'armor_coral',
    name: 'Armadura de Coral',
    description: 'Coral vivo trançado em placas. Aguenta a pressão das profundezas como se fosse a própria casa.',
    icon: 'cape_red',
    rarity: 'epic',
    regenPerSec: 1.4,
    price: null,
    effectText: 'Recupera 1,4 de vida por segundo. +22 segundos de fôlego, gasta 25% menos ar e resiste à pressão.',
    breath: { capacitySec: 22, drainMult: 0.75, pressureSafe: true },
  },
  armor_leviathan: {
    id: 'armor_leviathan',
    name: 'Couraça do Leviatã',
    description: 'Escamas do próprio Sea Beast, ainda úmidas. O mar inteiro parece te respeitar.',
    icon: 'cape_violet',
    rarity: 'secret',
    regenPerSec: 3.4,
    price: null,
    effectText: 'Recupera 3,4 de vida por segundo. +20 segundos de fôlego, gasta 30% menos ar e resiste à pressão.',
    breath: { capacitySec: 20, drainMult: 0.7, pressureSafe: true },
  },
  armor_gills: {
    id: 'armor_gills',
    name: 'Brânquias de Atlântida',
    description: 'Relíquia secreta de uma civilização que nunca precisou subir para respirar. Enquanto vestida, o ar nunca acaba.',
    icon: 'cape_gold',
    rarity: 'secret',
    regenPerSec: 0.5,
    price: null,
    effectText: 'Recupera 0,5 de vida por segundo. Fôlego infinito enquanto estiver equipada.',
    breath: { infinite: true },
  },
});

export const PLAZA_ARMORS = ['armor_leather', 'armor_snorkel', 'armor_wetsuit', 'armor_rags', 'armor_padded', 'armor_scout'];
export const GELO_ARMORS = ['armor_iron', 'armor_frost'];

export function armorRegenOf(id: string | null | undefined): number {
  return (id && ARMORS[id]?.regenPerSec) || 0;
}

/** Efeito de mergulho da armadura equipada (nada, se não tiver). */
export function armorBreathOf(id: string | null | undefined): Partial<BreathMods> | undefined {
  return id ? ARMORS[id]?.breath : undefined;
}
