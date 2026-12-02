import type { Fighter } from '@/game/battle/Fighter';
import { getLang } from '@/game/i18n/i18n';
import type { IconName } from '@/game/ui/iconRegistry';

/**
 * Habilidade especial EXCLUSIVA de cada personagem jogável do modo história (uma por personagem, nenhuma repetida).
 * Este módulo não importa nenhum estado do jogo: quem sabe qual é o personagem do mundo atual (questState.ts) avisa por
 * setAbilityCharacter(), e cada sistema (luta, cassino, loja, baús, cura, mundo) pergunta aqui o que mudar.
 *
 * Regras de segurança:
 *  - applyAbility só vale uma vez por lutador (abilityId), então recarregar, trocar de tela ou salvar e carregar nunca duplica bônus.
 *  - O efeito nunca é gravado no save: ele é recalculado a partir do personagem do mundo.
 */
type Five = [string, string, string, string, string];

export type AbilityArea = 'combat' | 'casino' | 'shop' | 'loot' | 'heal' | 'world';

export interface AbilityDef {
  /** Id do personagem de história dono da habilidade. */
  characterId: string;
  id: string;
  area: AbilityArea;
  name: Five;
  /** Efeito, em uma frase, com os números reais. */
  effect: Five;
  /** Quando e como vale (automática ou manual, limites). */
  usage: Five;
}

export const ABILITIES: Record<string, AbilityDef> = {
  dogge: {
    characterId: 'dogge', id: 'segundo_folego', area: 'combat',
    name: ['Segundo Fôlego', 'Second Wind', 'Segundo Aliento', 'Second Souffle', '底力'],
    effect: ['Ao cair a 20% de vida ou menos, recupera 25% da vida máxima.', 'When health drops to 20% or less, recovers 25% of max health.', 'Al bajar al 20% de vida o menos, recupera el 25% de la vida máxima.', 'Quand la vie tombe à 20% ou moins, récupère 25% de la vie max.', '体力が20%以下になると、最大体力の25%を回復する。'],
    usage: ['Automática, uma vez por luta.', 'Automatic, once per fight.', 'Automática, una vez por pelea.', 'Automatique, une fois par combat.', '自動発動、1戦に1回。'],
  },
  gadigago: {
    characterId: 'gadigago', id: 'soco_certeiro', area: 'combat',
    name: ['Soco Certeiro', 'Sure Punch', 'Puñetazo Certero', 'Poing Précis', '会心の拳'],
    effect: ['+18 pontos de chance de golpe crítico em todos os ataques.', '+18 points of critical hit chance on every attack.', '+18 puntos de probabilidad de golpe crítico en todos los ataques.', '+18 points de chance de coup critique sur toutes les attaques.', '全ての攻撃でクリティカル率+18ポイント。'],
    usage: ['Automática, sempre ativa nas lutas.', 'Automatic, always on in fights.', 'Automática, siempre activa en las peleas.', 'Automatique, toujours active en combat.', '自動発動、戦闘中は常時有効。'],
  },
  orc: {
    characterId: 'orc', id: 'casca_grossa', area: 'combat',
    name: ['Casca Grossa', 'Thick Hide', 'Piel Gruesa', 'Peau Épaisse', '分厚い皮'],
    effect: ['Recebe 15% menos dano de todos os golpes.', 'Takes 15% less damage from every hit.', 'Recibe un 15% menos de daño de todos los golpes.', 'Subit 15% de dégâts en moins sur chaque coup.', '全ての攻撃から受けるダメージが15%減る。'],
    usage: ['Automática, sempre ativa nas lutas.', 'Automatic, always on in fights.', 'Automática, siempre activa en las peleas.', 'Automatique, toujours active en combat.', '自動発動、戦闘中は常時有効。'],
  },
  soldier: {
    characterId: 'soldier', id: 'disciplina_ferro', area: 'combat',
    name: ['Disciplina de Ferro', 'Iron Discipline', 'Disciplina de Hierro', 'Discipline de Fer', '鉄の規律'],
    effect: ['Começa cada luta com 35 de energia e o escudo gasta 40% menos energia.', 'Starts each fight with 35 energy and the shield costs 40% less energy.', 'Empieza cada pelea con 35 de energía y el escudo gasta un 40% menos.', 'Commence chaque combat avec 35 d’énergie et le bouclier coûte 40% de moins.', '各戦闘をエネルギー35で開始し、シールドの消費が40%減る。'],
    usage: ['Automática, no início de cada luta.', 'Automatic, at the start of each fight.', 'Automática, al inicio de cada pelea.', 'Automatique, au début de chaque combat.', '自動発動、各戦闘の開始時。'],
  },
  dogking: {
    characterId: 'dogking', id: 'uivo_real', area: 'combat',
    name: ['Uivo Real', 'Royal Howl', 'Aullido Real', 'Hurlement Royal', '王の咆哮'],
    effect: ['15% de chance de atordoar o oponente por 0,9 s ao acertar um golpe.', '15% chance to stun the opponent for 0.9 s on hit.', '15% de probabilidad de aturdir al rival 0,9 s al acertar.', '15% de chance d’étourdir l’adversaire 0,9 s en touchant.', '命中時に15%の確率で相手を0.9秒気絶させる。'],
    usage: ['Automática, em todo golpe que acerta.', 'Automatic, on every hit that lands.', 'Automática, en cada golpe que acierta.', 'Automatique, sur chaque coup qui touche.', '自動発動、命中するたびに判定。'],
  },
  tank: {
    characterId: 'tank', id: 'pele_de_rocha', area: 'combat',
    name: ['Pele de Rocha', 'Rock Skin', 'Piel de Roca', 'Peau de Roche', '岩の肌'],
    effect: ['Imune a queimadura e a veneno.', 'Immune to burn and poison.', 'Inmune a quemaduras y veneno.', 'Immunisé à la brûlure et au poison.', '火傷と毒を無効化する。'],
    usage: ['Automática, sempre ativa nas lutas.', 'Automatic, always on in fights.', 'Automática, siempre activa en las peleas.', 'Automatique, toujours active en combat.', '自動発動、戦闘中は常時有効。'],
  },
  ninja: {
    characterId: 'ninja', id: 'mao_leve', area: 'loot',
    name: ['Mão Leve', 'Light Fingers', 'Mano Ligera', 'Doigts Agiles', '軽い手'],
    effect: ['+35% de moedas em tesouros e baús, e 25% de chance de achar um item extra raro em baús.', '+35% coins from treasures and chests, and 25% chance of a rare bonus item from chests.', '+35% de monedas en tesoros y cofres, y 25% de probabilidad de un objeto raro extra en cofres.', '+35% de pièces dans les trésors et coffres, et 25% de chance d’un objet rare bonus dans les coffres.', '宝と宝箱のコイン+35%、宝箱で25%の確率でレアアイテムが追加で出る。'],
    usage: ['Automática, ao coletar tesouros e abrir baús.', 'Automatic, when collecting treasures and opening chests.', 'Automática, al recoger tesoros y abrir cofres.', 'Automatique, en ramassant des trésors et ouvrant des coffres.', '自動発動、宝の回収と宝箱を開けたとき。'],
  },
  mystic: {
    characterId: 'mystic', id: 'mente_aberta', area: 'combat',
    name: ['Mente Aberta', 'Open Mind', 'Mente Abierta', 'Esprit Ouvert', '開かれた心'],
    effect: ['Uma vida extra por luta: ao zerar a vida, revive com 1 de vida e fica imune por 1 s.', 'One extra life per fight: at zero health, revives with 1 health and is immune for 1 s.', 'Una vida extra por pelea: al llegar a cero, revive con 1 de vida e inmune 1 s.', 'Une vie en plus par combat : à zéro, revient avec 1 de vie et immunisé 1 s.', '1戦に1回の追加ライフ。体力0で体力1で復活し、1秒間無敵。'],
    usage: ['Automática, uma vez por luta.', 'Automatic, once per fight.', 'Automática, una vez por pelea.', 'Automatique, une fois par combat.', '自動発動、1戦に1回。'],
  },
  green_dragon: {
    characterId: 'green_dragon', id: 'seiva_viva', area: 'world',
    name: ['Seiva Viva', 'Living Sap', 'Savia Viva', 'Sève Vivante', '生命の樹液'],
    effect: ['Fora de combate, recupera 0,4% da vida máxima por segundo ao andar pelo mundo.', 'Out of combat, recovers 0.4% of max health per second while moving through the world.', 'Fuera de combate, recupera el 0,4% de la vida máxima por segundo al recorrer el mundo.', 'Hors combat, récupère 0,4% de la vie max par seconde en parcourant le monde.', '戦闘外でワールドを歩くと、毎秒最大体力の0.4%を回復する。'],
    usage: ['Automática, só no mundo, nunca passa da vida máxima.', 'Automatic, world only, never exceeds max health.', 'Automática, solo en el mundo, nunca pasa de la vida máxima.', 'Automatique, monde seulement, ne dépasse jamais la vie max.', '自動発動、ワールドのみ、最大体力は超えない。'],
  },
  ice_dragon: {
    characterId: 'ice_dragon', id: 'toque_de_gelo', area: 'combat',
    name: ['Toque de Gelo', 'Frost Touch', 'Toque Helado', 'Toucher de Givre', '氷の接触'],
    effect: ['Ao acertar, 8% (golpe rápido), 14% (forte) ou 30% (ultimate) de chance de congelar o oponente por 2 s.', 'On hit, 8% (flash), 14% (strong) or 30% (ultimate) chance to freeze the opponent for 2 s.', 'Al acertar, 8% (rápido), 14% (fuerte) o 30% (ultimate) de probabilidad de congelar 2 s.', 'En touchant, 8% (rapide), 14% (fort) ou 30% (ultime) de chance de geler 2 s.', '命中時、通常8%・強14%・必殺30%の確率で相手を2秒凍結する。'],
    usage: ['Automática, em todo golpe que acerta.', 'Automatic, on every hit that lands.', 'Automática, en cada golpe que acierta.', 'Automatique, sur chaque coup qui touche.', '自動発動、命中するたびに判定。'],
  },
  shadow_dragon: {
    characterId: 'shadow_dragon', id: 'sede_de_sombra', area: 'combat',
    name: ['Sede de Sombra', 'Shadow Thirst', 'Sed de Sombra', 'Soif d’Ombre', '影の渇き'],
    effect: ['Recupera 7% do dano que causa como vida.', 'Recovers 7% of the damage dealt as health.', 'Recupera el 7% del daño causado como vida.', 'Récupère 7% des dégâts infligés en vie.', '与えたダメージの7%を体力として回復する。'],
    usage: ['Automática, em todo golpe que acerta.', 'Automatic, on every hit that lands.', 'Automática, en cada golpe que acierta.', 'Automatique, sur chaque coup qui touche.', '自動発動、命中するたびに回復。'],
  },
  troll_face: {
    characterId: 'troll_face', id: 'sorte_absurda', area: 'casino',
    name: ['Sorte Absurda', 'Absurd Luck', 'Suerte Absurda', 'Chance Absurde', '異常な幸運'],
    effect: ['No cassino, 4% das rodadas perdidas são sorteadas de novo e vale o novo resultado (a vantagem da casa cai, mas continua existindo).', 'At the casino, 4% of lost rounds are redrawn and the new result counts (the house edge shrinks but never disappears).', 'En el casino, el 4% de las rondas perdidas se vuelven a sortear y vale el nuevo resultado (la ventaja de la casa baja, pero sigue existiendo).', 'Au casino, 4% des manches perdues sont retirées et le nouveau résultat compte (l’avantage de la maison baisse mais subsiste).', 'カジノで負けたラウンドの4%が再抽選され、新しい結果が有効になる（ハウスエッジは下がるが残る）。'],
    usage: ['Automática, em todos os jogos do cassino.', 'Automatic, in every casino game.', 'Automática, en todos los juegos del casino.', 'Automatique, dans tous les jeux du casino.', '自動発動、カジノの全ゲームで有効。'],
  },
  cara_tranquilo: {
    characterId: 'cara_tranquilo', id: 'preco_camarada', area: 'shop',
    name: ['Preço Camarada', 'Friendly Price', 'Precio Amigo', 'Prix d’Ami', '友情価格'],
    effect: ['Tudo nas lojas custa 20% menos (nunca menos de 1 moeda).', 'Everything in shops costs 20% less (never below 1 coin).', 'Todo en las tiendas cuesta un 20% menos (nunca menos de 1 moneda).', 'Tout coûte 20% de moins en boutique (jamais moins de 1 pièce).', '店の商品が20%安くなる（最低1コイン）。'],
    usage: ['Automática, em todas as lojas.', 'Automatic, in every shop.', 'Automática, en todas las tiendas.', 'Automatique, dans toutes les boutiques.', '自動発動、全ての店で有効。'],
  },
  sahur: {
    characterId: 'sahur', id: 'batida_contagiante', area: 'combat',
    name: ['Batida Contagiante', 'Catchy Beat', 'Ritmo Contagioso', 'Rythme Contagieux', 'ノリノリのビート'],
    effect: ['A barra de energia (ultimate) carrega 40% mais rápido, em golpes e na aura.', 'The energy (ultimate) bar fills 40% faster, from hits and aura charging.', 'La barra de energía (ultimate) carga un 40% más rápido, con golpes y aura.', 'La barre d’énergie (ultime) se remplit 40% plus vite, par les coups et l’aura.', 'エネルギー（必殺）ゲージが、攻撃でもオーラでも40%速く溜まる。'],
    usage: ['Automática, sempre ativa nas lutas.', 'Automatic, always on in fights.', 'Automática, siempre activa en las peleas.', 'Automatique, toujours active en combat.', '自動発動、戦闘中は常時有効。'],
  },
  sahur_god: {
    characterId: 'sahur_god', id: 'luz_restauradora', area: 'heal',
    name: ['Luz Restauradora', 'Restoring Light', 'Luz Restauradora', 'Lumière Réparatrice', '癒やしの光'],
    effect: ['Todos os efeitos de cura (poções, comida e regeneração) rendem 40% a mais.', 'Every healing effect (potions, food and regeneration) is 40% stronger.', 'Todos los efectos de curación (pociones, comida y regeneración) rinden un 40% más.', 'Tous les effets de soin (potions, nourriture et régénération) sont 40% plus forts.', '全ての回復効果（ポーション、食べ物、再生）が40%強くなる。'],
    usage: ['Automática, em itens e regeneração.', 'Automatic, on items and regeneration.', 'Automática, en objetos y regeneración.', 'Automatique, sur les objets et la régénération.', '自動発動、アイテムと再生に有効。'],
  },
  poseidon: {
    characterId: 'poseidon', id: 'mare_contraria', area: 'combat',
    name: ["Maré Contrária", "Counter Tide", "Marea Contraria", "Marée Contraire", "逆巻く潮"],
    effect: ["Cada golpe bloqueado devolve 10 de energia: o escudo vira maré e enche a barra de golpes fortes.", "Every blocked hit refunds 10 energy: the shield becomes a tide and fills the strong-attack bar.", "Cada golpe bloqueado devuelve 10 de energía: el escudo se vuelve marea y llena la barra de golpes fuertes.", "Chaque coup bloqué rend 10 d’énergie : le bouclier devient marée et remplit la barre des coups puissants.", "ガードした攻撃のたびにエネルギー10を回復する。盾が潮になり、強攻撃のゲージを満たす。"],
    usage: ["Automática, só em lutas e no Versus, enquanto o escudo estiver ativo e com energia.", "Automatic, only in fights and Versus, while the shield is up and there is energy.", "Automática, solo en peleas y Versus, mientras el escudo esté activo y haya energía.", "Automatique, en combat et en Versus seulement, tant que le bouclier est actif et qu’il reste de l’énergie.", "自動発動、戦闘とVersusのみ。盾が有効でエネルギーがあるときに働く。"],
  },
  sahur_evil: {
    characterId: 'sahur_evil', id: 'brasa_no_calor', area: 'combat',
    name: ['Brasa no Calor', 'Ember in the Heat', 'Brasa en el Calor', 'Braise dans la Chaleur', '熱の燠火'],
    effect: ['25% de chance de queimar ao acertar (60% no ultimate), e a queimadura causa 50% mais dano. Imune a queimadura.', '25% chance to burn on hit (60% on ultimate), and burns deal 50% more damage. Immune to burn.', '25% de probabilidad de quemar al acertar (60% en el ultimate), y las quemaduras hacen un 50% más de daño. Inmune a quemaduras.', '25% de chance de brûler en touchant (60% à l’ultime), et la brûlure inflige 50% de dégâts en plus. Immunisé à la brûlure.', '命中時25%（必殺は60%）で火傷を与え、火傷ダメージが50%増える。火傷無効。'],
    usage: ['Automática, em todo golpe que acerta.', 'Automatic, on every hit that lands.', 'Automática, en cada golpe que acierta.', 'Automatique, sur chaque coup qui touche.', '自動発動、命中するたびに判定。'],
  },
};

/**
 * HABILIDADES PRINCIPAIS DE EXPLORAÇÃO (a 2ª habilidade principal de cada personagem, ao lado da de VERSUS).
 * Regra: Versus mexe só no lutador; Exploração mexe só no mundo (velocidade, peso, baús, cura...). Nenhuma das duas
 * vale no modo do outro. As 16 habilidades originais acima são a principal de UMA das duas categorias (area 'combat' =
 * Versus; as demais = Exploração); a que falta de cada personagem entra neste mapa, lote a lote das campanhas.
 */
export const EXPLORATION_ABILITIES: Record<string, AbilityDef> = {
  gadigago: {
    characterId: 'gadigago', id: 'pe_de_madrugada', area: 'world',
    name: ['Pé de Madrugada', 'Dawn Stride', 'Paso de Madrugada', 'Pas de l’Aube', '夜明けの足取り'],
    effect: ['Caminha e corre 10% mais rápido pelo mundo.', 'Walks and runs 10% faster across the world.', 'Camina y corre un 10% más rápido por el mundo.', 'Marche et court 10% plus vite dans le monde.', 'ワールドでの移動速度が10%上がる。'],
    usage: ['Automática, só no mundo (não vale em lutas nem no Versus).', 'Automatic, world only (does not apply in fights or Versus).', 'Automática, solo en el mundo (no vale en peleas ni en Versus).', 'Automatique, monde seulement (sans effet en combat ni en Versus).', '自動発動、ワールドのみ（戦闘とVersusでは無効）。'],
  },
  orc: {
    characterId: 'orc', id: 'costas_largas', area: 'world',
    name: ['Costas Largas', 'Broad Back', 'Espalda Ancha', 'Dos Large', '広い背中'],
    effect: ['Os itens pesam 30% menos na mochila: dá para carregar cerca de 43% mais peso.', 'Items weigh 30% less in the bag: you can carry about 43% more weight.', 'Los objetos pesan un 30% menos en la mochila: puedes cargar un 43% más de peso.', 'Les objets pèsent 30% de moins dans le sac : environ 43% de poids en plus.', 'バッグ内のアイテムの重さが30%減り、約43%多く運べる。'],
    usage: ['Automática, só no mundo (soma com o efeito da mochila; os espaços não mudam).', 'Automatic, world only (stacks with the bag effect; slots do not change).', 'Automática, solo en el mundo (se suma al efecto de la mochila; los espacios no cambian).', 'Automatique, monde seulement (s’ajoute à l’effet du sac ; les emplacements ne changent pas).', '自動発動、ワールドのみ（バッグ効果と重複、スロット数は変わらない）。'],
  },
  soldier: {
    characterId: 'soldier', id: 'olho_sentinela', area: 'world',
    name: ['Olho de Sentinela', 'Sentinel Eye', 'Ojo de Centinela', 'Œil de Sentinelle', '歩哨の目'],
    effect: ['O alcance para pegar itens e falar com NPCs no mundo aumenta 35%.', 'The reach to pick up items and talk to NPCs in the world grows by 35%.', 'El alcance para recoger objetos y hablar con NPCs en el mundo aumenta un 35%.', 'La portée pour ramasser des objets et parler aux PNJ dans le monde augmente de 35%.', 'ワールドでアイテムを拾う距離とNPCに話しかける距離が35%広がる。'],
    usage: ['Automática, só no mundo (não vale em lutas nem no Versus).', 'Automatic, world only (does not apply in fights or Versus).', 'Automática, solo en el mundo (no vale en peleas ni en Versus).', 'Automatique, monde seulement (sans effet en combat ni en Versus).', '自動発動、ワールドのみ（戦闘とVersusでは無効）。'],
  },
  dogking: {
    characterId: 'dogking', id: 'rota_real', area: 'world',
    name: ['Rota Real', 'Royal Route', 'Ruta Real', 'Route Royale', '王の航路'],
    effect: ['Todas as rotas marítimas entre as ilhas são gratuitas: o Barqueiro não cobra passagem.', 'Every sea route between islands is free: the Ferryman charges no fare.', 'Todas las rutas marítimas entre islas son gratuitas: el Barquero no cobra pasaje.', 'Toutes les routes maritimes entre les îles sont gratuites : le Passeur ne fait pas payer la traversée.', '島から島への航路はすべて無料。船頭は運賃を取らない。'],
    usage: ['Automática, só no mundo (não vale em lutas nem no Versus).', 'Automatic, world only (does not apply in fights or Versus).', 'Automática, solo en el mundo (no vale en peleas ni en Versus).', 'Automatique, monde seulement (sans effet en combat ni en Versus).', '自動発動、ワールドのみ（戦闘とVersusでは無効）。'],
  },
  tank: {
    characterId: 'tank', id: 'posto_firme', area: 'world',
    name: ['Posto Firme', 'Steady Post', 'Puesto Firme', 'Poste Ferme', '不動の持ち場'],
    effect: ['O dano que você sofre no mundo (inimigos, bichos e perigos fora das lutas) cai 35%.', 'Damage you take in the world (enemies, critters and hazards outside fights) drops by 35%.', 'El daño que recibes en el mundo (enemigos, bichos y peligros fuera de las peleas) baja un 35%.', 'Les dégâts subis dans le monde (ennemis, bêtes et dangers hors des combats) baissent de 35%.', 'ワールドで受けるダメージ（敵・生き物・危険、戦闘以外）が35%減る。'],
    usage: ['Automática, só no mundo (não vale em lutas nem no Versus).', 'Automatic, world only (does not apply in fights or Versus).', 'Automática, solo en el mundo (no vale en peleas ni en Versus).', 'Automatique, monde seulement (sans effet en combat ni en Versus).', '自動発動、ワールドのみ（戦闘とVersusでは無効）。'],
  },
  ninja: {
    characterId: 'ninja', id: 'passo_de_sombra', area: 'combat',
    name: ['Passo de Sombra', 'Shadow Step', 'Paso de Sombra', 'Pas d’Ombre', '影の足運び'],
    effect: ['O dash recarrega 50% mais rápido e corre 15% mais.', 'The dash recharges 50% faster and travels 15% faster.', 'El dash se recarga un 50% más rápido y avanza un 15% más.', 'L’esquive se recharge 50% plus vite et va 15% plus vite.', 'ダッシュの再使用が50%速くなり、速度も15%上がる。'],
    usage: ['Automática, só nas lutas (não vale no mundo).', 'Automatic, fights only (does not apply in the world).', 'Automática, solo en las peleas (no vale en el mundo).', 'Automatique, combats seulement (sans effet dans le monde).', '自動発動、戦闘のみ（ワールドでは無効）。'],
  },
  mystic: {
    characterId: 'mystic', id: 'notas_nas_margens', area: 'world',
    name: ['Notas nas Margens', 'Notes in the Margins', 'Notas en los Márgenes', 'Notes en Marge', '余白のメモ'],
    effect: ['Missões da história rendem 30% mais XP: o Místico anota tudo e aprende mais com cada pista.', 'Story missions give 30% more XP: the Mystic notes everything down and learns more from every clue.', 'Las misiones de la historia dan un 30% más de XP: el Místico lo anota todo y aprende más con cada pista.', 'Les missions de l’histoire rapportent 30% d’XP en plus : le Mystique note tout et apprend davantage de chaque indice.', 'ストーリーミッションのXPが30%増える。ミスティックはすべてをメモし、手がかりから多く学ぶ。'],
    usage: ['Automática, só no mundo (ao concluir missões).', 'Automatic, world only (when completing missions).', 'Automática, solo en el mundo (al completar misiones).', 'Automatique, monde seulement (à la fin des missions).', '自動発動、ワールドのみ（ミッション完了時）。'],
  },
  ice_dragon: {
    characterId: 'ice_dragon', id: 'tesouro_do_degelo', area: 'world',
    name: ['Tesouro do Degelo', 'Thaw Treasure', 'Tesoro del Deshielo', 'Trésor du Dégel', '雪解けの宝'],
    effect: ['Os monstros derrotados no mundo soltam 25% mais moedas: o gelo guarda o que cai e o degelo devolve.', 'Monsters defeated in the world drop 25% more coins: the ice keeps what falls and the thaw gives it back.', 'Los monstruos derrotados en el mundo sueltan un 25% más de monedas: el hielo guarda lo que cae y el deshielo lo devuelve.', 'Les monstres vaincus dans le monde lâchent 25% de pièces en plus : la glace garde ce qui tombe et le dégel le rend.', 'ワールドで倒したモンスターが落とすコインが25%増える。氷は落ちた物を守り、雪解けが返してくれる。'],
    usage: ['Automática, só no mundo (ao derrotar monstros; não vale em lutas nem no Versus).', 'Automatic, world only (when defeating monsters; does not apply in fights or Versus).', 'Automática, solo en el mundo (al derrotar monstruos; no vale en peleas ni en Versus).', 'Automatique, monde seulement (en vainquant des monstres ; sans effet en combat ni en Versus).', '自動発動、ワールドのみ（モンスター撃破時。戦闘とVersusでは無効）。'],
  },
  shadow_dragon: {
    characterId: 'shadow_dragon', id: 'banquete_sombrio', area: 'world',
    name: ['Banquete Sombrio', 'Dark Banquet', 'Banquete Sombrío', 'Banquet Sombre', '闇の宴'],
    effect: ['Os monstros derrotados no mundo rendem 25% mais XP: o dragão aprendeu que até o vilão come melhor acompanhado.', 'Monsters defeated in the world give 25% more XP: the dragon learned that even a villain eats better in company.', 'Los monstruos derrotados en el mundo dan un 25% más de XP: el dragón aprendió que hasta el villano come mejor acompañado.', 'Les monstres vaincus dans le monde donnent 25% d’XP en plus : le dragon a appris que même un méchant mange mieux en compagnie.', 'ワールドで倒したモンスターのXPが25%増える。悪役も誰かと一緒のほうが美味しく食べられると、ドラゴンは学んだ。'],
    usage: ['Automática, só no mundo (ao derrotar monstros; não vale em lutas nem no Versus).', 'Automatic, world only (when defeating monsters; does not apply in fights or Versus).', 'Automática, solo en el mundo (al derrotar monstruos; no vale en peleas ni en Versus).', 'Automatique, monde seulement (en vainquant des monstres ; sans effet en combat ni en Versus).', '自動発動、ワールドのみ（モンスター撃破時。戦闘とVersusでは無効）。'],
  },
  troll_face: {
    characterId: 'troll_face', id: 'pegadinha_de_sorte', area: 'combat',
    name: ['Pegadinha de Sorte', 'Lucky Prank', 'Broma de Suerte', 'Farce Chanceuse', '幸運のいたずら'],
    effect: ['12% de chance de esquivar de um golpe que não foi bloqueado: o golpe erra e não causa dano nem efeitos.', '12% chance to dodge an unblocked hit: the hit misses and causes no damage or effects.', '12% de probabilidad de esquivar un golpe sin bloquear: el golpe falla y no causa daño ni efectos.', '12% de chance d’esquiver un coup non bloqué : le coup rate et ne cause ni dégâts ni effets.', 'ガードしていない攻撃を12%の確率で回避する。攻撃は外れ、ダメージも効果もない。'],
    usage: ['Automática, só nas lutas (não vale no mundo).', 'Automatic, fights only (does not apply in the world).', 'Automática, solo en las peleas (no vale en el mundo).', 'Automatique, combats seulement (ne vaut pas dans le monde).', '自動発動、戦闘中のみ（ワールドでは無効）。'],
  },
  cara_tranquilo: {
    characterId: 'cara_tranquilo', id: 'cara_de_paisagem', area: 'combat',
    name: ['Cara de Paisagem', 'Poker Face', 'Cara de Póker', 'Visage de Marbre', 'ポーカーフェイス'],
    effect: ['Sofre 30% menos dano de ultimates (SUPER). Golpes comuns não mudam.', 'Takes 30% less damage from ultimates (SUPER). Regular hits do not change.', 'Sufre un 30% menos de daño de ultimates (SUPER). Los golpes comunes no cambian.', 'Subit 30% de dégâts en moins des ultimates (SUPER). Les coups normaux ne changent pas.', '必殺技（SUPER）から受けるダメージが30%減る。通常の攻撃は変わらない。'],
    usage: ['Automática, só nas lutas (não vale no mundo).', 'Automatic, fights only (does not apply in the world).', 'Automática, solo en las peleas (no vale en el mundo).', 'Automatique, combats seulement (ne vaut pas dans le monde).', '自動発動、戦闘中のみ（ワールドでは無効）。'],
  },
  green_dragon: {
    characterId: 'green_dragon', id: 'raizes_firmes', area: 'combat',
    name: ['Raízes Firmes', 'Firm Roots', 'Raíces Firmes', 'Racines Fermes', '根の踏ん張り'],
    effect: ['Imune a congelamento; atordoamento, queimadura e veneno duram metade do tempo.', 'Immune to freezing; stun, burn and poison last half as long.', 'Inmune a la congelación; aturdimiento, quemadura y veneno duran la mitad.', 'Immunisé au gel ; étourdissement, brûlure et poison durent deux fois moins.', '凍結を無効化し、気絶・火傷・毒の持続時間が半分になる。'],
    usage: ['Automática, só nas lutas (não vale no mundo).', 'Automatic, fights only (does not apply in the world).', 'Automática, solo en las peleas (no vale en el mundo).', 'Automatique, combats seulement (sans effet dans le monde).', '自動発動、戦闘のみ（ワールドでは無効）。'],
  },
  sahur: {
    characterId: 'sahur', id: 'cache_da_festa', area: 'world',
    name: ['Cachê da Festa', 'Party Fee', 'Cachet de la Fiesta', 'Cachet de la Fête', '祭りの出演料'],
    effect: ['As missões da história pagam 40% mais moedas (exceto os prêmios dos duelos): tocar na festa rende um bom cachê.', 'Story missions pay 40% more coins (except duel prizes): playing at the party earns a good fee.', 'Las misiones de la historia pagan un 40% más de monedas (excepto los premios de los duelos): tocar en la fiesta deja un buen cachet.', 'Les missions de l’histoire rapportent 40% de pièces en plus (hors prix des duels) : jouer à la fête rapporte un bon cachet.', 'ストーリーミッションの報酬コインが40%増える（決闘の賞金は除く）。祭りで演奏すれば、いい出演料になる。'],
    usage: ['Automática, só no mundo (ao concluir missões; não vale em lutas nem no Versus).', 'Automatic, world only (when completing missions; does not apply in fights or Versus).', 'Automática, solo en el mundo (al completar misiones; no vale en peleas ni en Versus).', 'Automatique, monde seulement (en terminant des missions ; sans effet en combat ni en Versus).', '自動発動、ワールドのみ（ミッション完了時。戦闘とVersusでは無効）。'],
  },
  poseidon: {
    characterId: 'poseidon', id: 'maior_folego', area: 'world',
    name: ["Maior Fôlego debaixo d’Água", "Deeper Breath Underwater", "Mayor Aliento bajo el Agua", "Plus Grand Souffle sous l’Eau", "水中の大きな息"],
    effect: ["No mergulho: +26 s de ar (de 24 s para 50 s), gasta 30% menos ar e recupera ar 50% mais rápido. Soma com armadura e elixir.", "While diving: +26 s of air (from 24 s to 50 s), spends 30% less air and recovers air 50% faster. Stacks with armor and elixir.", "En el buceo: +26 s de aire (de 24 s a 50 s), gasta un 30% menos aire y recupera aire un 50% más rápido. Se suma a armadura y elixir.", "En plongée : +26 s d’air (de 24 s à 50 s), consomme 30% d’air en moins et récupère l’air 50% plus vite. Se cumule avec l’armure et l’élixir.", "潜水中：空気+26秒（24秒から50秒へ）、消費30%減、回復50%増。防具やエリクサーと重なる。"],
    usage: ["Automática, só no mergulho (não vale em lutas nem no Versus).", "Automatic, only while diving (does not apply in fights or Versus).", "Automática, solo en el buceo (no vale en peleas ni en Versus).", "Automatique, en plongée seulement (sans effet en combat ni en Versus).", "自動発動、潜水中のみ（戦闘とVersusでは無効）。"],
  },
  sahur_evil: {
    characterId: 'sahur_evil', id: 'olhar_de_vilao', area: 'world',
    name: ['Olhar de Vilão', 'Villain’s Glare', 'Mirada de Villano', 'Regard de Méchant', '悪役の眼光'],
    effect: ['Os inimigos do mundo só te notam a 60% da distância normal: dá para passar por quase todos sem briga.', 'World enemies only notice you from 60% of the usual distance: you can slip past most of them without a fight.', 'Los enemigos del mundo solo te notan a el 60% de la distancia normal: puedes pasar junto a casi todos sin pelea.', 'Les ennemis du monde ne te repèrent qu’à 60% de la distance normale : tu passes presque tous sans combat.', 'ワールドの敵は通常の60%の距離まで近づかないと気づかない。ほとんどの敵とは戦わずに通り抜けられる。'],
    usage: ['Automática, só no mundo (não vale em lutas nem no Versus).', 'Automatic, world only (does not apply in fights or Versus).', 'Automática, solo en el mundo (no vale en peleas ni en Versus).', 'Automatique, monde seulement (sans effet en combat ni en Versus).', '自動発動、ワールドのみ（戦闘とVersusでは無効）。'],
  },
  dogge: {
    characterId: 'dogge', id: 'pulo_de_pipa', area: 'world',
    name: ['Pulo de Pipa', 'Kite Jump', 'Salto de Cometa', 'Saut de Cerf-volant', '凧ジャンプ'],
    effect: ['O pulo do mundo dura e sobe 30% mais, e recarrega na metade do tempo: dá para atravessar mais inimigos por cima.', 'The world jump lasts and rises 30% more, and recharges in half the time: you can hop over more enemies.', 'El salto del mundo dura y sube un 30% más, y se recarga en la mitad del tiempo: puedes saltar sobre más enemigos.', 'Le saut du monde dure et monte 30% de plus, et se recharge en deux fois moins de temps : tu enjambes plus d’ennemis.', 'ワールドのジャンプは30%長く高くなり、再使用までの時間も半分になる。より多くの敵を飛び越えられる。'],
    usage: ['Automática, só no mundo (não vale em lutas nem no Versus).', 'Automatic, world only (does not apply in fights or Versus).', 'Automática, solo en el mundo (no vale en peleas ni en Versus).', 'Automatique, monde seulement (sans effet en combat ni en Versus).', '自動発動、ワールドのみ（戦闘とVersusでは無効）。'],
  },
  sahur_god: {
    characterId: 'sahur_god', id: 'halo_radiante', area: 'combat',
    name: ['Halo Radiante', 'Radiant Halo', 'Halo Radiante', 'Halo Rayonnant', '輝く光輪'],
    effect: ['Cada golpe bloqueado com o escudo cura 3% da vida máxima: a luz devolve o que a pancada levou.', 'Every hit blocked with the shield heals 3% of max health: the light returns what the blow took.', 'Cada golpe bloqueado con el escudo cura el 3% de la vida máxima: la luz devuelve lo que el golpe se llevó.', 'Chaque coup bloqué avec le bouclier soigne 3% de la vie max : la lumière rend ce que le coup a pris.', 'シールドで防いだ攻撃のたびに最大体力の3%を回復する。光が、殴られた分を返してくれる。'],
    usage: ['Automática, só nas lutas (não vale no mundo).', 'Automatic, fights only (does not apply in the world).', 'Automática, solo en las peleas (no vale en el mundo).', 'Automatique, combats seulement (ne vaut pas dans le monde).', '自動発動、戦闘中のみ（ワールドでは無効）。'],
  },
};

/** Ícone de cada habilidade principal (assets/icons). As das campanhas ainda não entregues usam ícones provisórios existentes. */
export const ABILITY_ICONS: Record<string, IconName> = {
  segundo_folego: 'heart', soco_certeiro: 'ab_soco_certeiro', casca_grossa: 'ab_casca_grossa', disciplina_ferro: 'ab_disciplina_ferro',
  uivo_real: 'ab_uivo_real', pele_de_rocha: 'ab_pele_de_rocha', mao_leve: 'ab_mao_leve', mente_aberta: 'ab_mente_aberta', seiva_viva: 'ab_seiva_viva',
  sorte_absurda: 'dice', preco_camarada: 'coin',
  batida_contagiante: 'bolt', luz_restauradora: 'sun', brasa_no_calor: 'fire',
  pe_de_madrugada: 'ab_pe_madrugada', costas_largas: 'ab_costas_largas', olho_sentinela: 'ab_olho_sentinela', rota_real: 'ab_rota_real',
  posto_firme: 'ab_posto_firme', passo_de_sombra: 'ab_passo_sombra',
  notas_nas_margens: 'ab_notas_margens', raizes_firmes: 'ab_raizes_firmes',
  tesouro_do_degelo: 'ab_tesouro_degelo', banquete_sombrio: 'ab_banquete', toque_de_gelo: 'ab_toque_gelo', sede_de_sombra: 'ab_sede_sombra',
  pegadinha_de_sorte: 'ab_pegadinha', cara_de_paisagem: 'ab_paisagem',
  cache_da_festa: 'ab_cache_festa', halo_radiante: 'ab_halo',
  olhar_de_vilao: 'ab_olhar_vilao', pulo_de_pipa: 'ab_pulo_pipa',
  mare_contraria: 'ab_mare_contraria', maior_folego: 'ab_maior_folego',
};
export function abilityIcon(a: AbilityDef): IconName {
  return ABILITY_ICONS[a.id] ?? 'star';
}

/** As duas habilidades principais do personagem (null onde a outra ainda não foi entregue). */
export type AbilityKind = 'versus' | 'exploration';
export function abilityKind(a: AbilityDef): AbilityKind {
  return a.area === 'combat' ? 'versus' : 'exploration';
}
export function mainAbilities(characterId: string | null | undefined): { versus: AbilityDef | null; exploration: AbilityDef | null } {
  const out: { versus: AbilityDef | null; exploration: AbilityDef | null } = { versus: null, exploration: null };
  const base = abilityOf(characterId);
  if (base) out[abilityKind(base)] = base;
  const extra = characterId ? EXPLORATION_ABILITIES[characterId] : undefined;
  if (extra) out[abilityKind(extra)] = extra;
  return out;
}

export const ABILITY_CHARACTERS = Object.keys(ABILITIES);

const LANG_INDEX: Record<string, number> = { pt: 0, en: 1, es: 2, fr: 3, ja: 4 };
const li = () => LANG_INDEX[getLang()] ?? 0;

export function abilityOf(characterId: string | null | undefined): AbilityDef | null {
  return (characterId && ABILITIES[characterId]) || null;
}
export function abilityName(a: AbilityDef): string {
  return a.name[li()];
}
export function abilityEffect(a: AbilityDef): string {
  return a.effect[li()];
}
export function abilityUsage(a: AbilityDef): string {
  return a.usage[li()];
}

/* ------------------------------------------------------------------ */
/* Personagem ativo do mundo (quem avisa é questState.ts)              */
/* ------------------------------------------------------------------ */
let activeCharacter = 'dogge';
export function setAbilityCharacter(id: string) {
  activeCharacter = id;
}
export function getAbilityCharacter(): string {
  return activeCharacter;
}
/** A habilidade `id` (ex.: 'sorte_absurda') é a do personagem do mundo atual? */
export function hasAbility(id: string): boolean {
  return ABILITIES[activeCharacter]?.id === id || EXPLORATION_ABILITIES[activeCharacter]?.id === id;
}

/* ------------------------------------------------------------------ */
/* Luta                                                               */
/* ------------------------------------------------------------------ */
/**
 * Aplica a habilidade de combate do personagem num lutador (uma vez só). Habilidades de outras áreas
 * (cassino, loja, baús, mundo) não mexem no lutador: elas são lidas pelos próprios sistemas.
 */
export function applyAbility(f: Fighter, characterId: string): boolean {
  const a = ABILITIES[characterId];
  // 2ª habilidade principal de Versus (quando a principal original é de mundo, como a do Ninja): só mexe no lutador.
  const extra = EXPLORATION_ABILITIES[characterId];
  if (extra && extra.area === 'combat' && !f.abilityExtraApplied) {
    f.abilityExtraApplied = true;
    applyCombatEffect(f, extra.id);
  }
  if (!a || f.abilityId === a.id) return false;
  f.abilityId = a.id;
  applyCombatEffect(f, a.id);
  return true;
}

export const PRANK_DODGE_CHANCE = 0.12;
export const POKER_ULT_TAKEN_MULT = 0.7;
export const HALO_BLOCK_HEAL = 0.03;
export const PARTY_COIN_MULT = 1.4;
export const TIDE_BLOCK_ENERGY = 10;
/** Maior Fôlego debaixo d'Água (Rei Poseidon): ar extra, gasto menor e recuperação maior no mergulho. */
export const DEEP_BREATH = { capacitySec: 26, drainMult: 0.7, regenMult: 1.5 } as const;

function applyCombatEffect(f: Fighter, id: string): void {
  switch (id) {
    case 'segundo_folego':
      f.secondWindPct = 0.25;
      f.secondWindUsed = false;
      break;
    case 'soco_certeiro':
      f.critChance += 0.18;
      break;
    case 'casca_grossa':
      f.damageTakenMult *= 0.85;
      break;
    case 'disciplina_ferro':
      f.startEnergy = Math.max(f.startEnergy, 35);
      f.energy = Math.max(f.energy, 35);
      f.shieldCost *= 0.6;
      break;
    case 'uivo_real':
      f.onHitStatus.push({ kind: 'stun', chance: 0.15, ms: 900, on: ['flash', 'strong', 'ultimate'], src: 'ability' });
      break;
    case 'pele_de_rocha':
      for (const k of ['burn', 'poison'] as const) if (!f.immune.includes(k)) f.immune.push(k);
      break;
    case 'mente_aberta':
      f.extraLives = 1;
      break;
    case 'toque_de_gelo':
      f.onHitStatus.push({ kind: 'freeze', chance: 0.08, ms: 2000, on: ['flash'], src: 'ability' });
      f.onHitStatus.push({ kind: 'freeze', chance: 0.14, ms: 2000, on: ['strong'], src: 'ability' });
      f.onHitStatus.push({ kind: 'freeze', chance: 0.3, ms: 2000, on: ['ultimate'], src: 'ability' });
      break;
    case 'sede_de_sombra':
      f.lifesteal += 0.07;
      break;
    case 'batida_contagiante':
      f.energyGainMult *= 1.4;
      f.chargeRate *= 1.4;
      break;
    case 'luz_restauradora':
      f.regenPerSec *= 1.4;
      break;
    case 'brasa_no_calor':
      f.onHitStatus.push({ kind: 'burn', chance: 0.25, ms: 4000, on: ['flash', 'strong'], src: 'ability' });
      f.onHitStatus.push({ kind: 'burn', chance: 0.6, ms: 4500, on: ['ultimate'], src: 'ability' });
      f.burnDotMult = 1.5;
      if (!f.immune.includes('burn')) f.immune.push('burn');
      break;
    case 'raizes_firmes':
      f.statusDurationMult *= 0.5;
      if (!f.immune.includes('freeze')) f.immune.push('freeze');
      break;
    case 'pegadinha_de_sorte':
      f.luckDodge = PRANK_DODGE_CHANCE;
      break;
    case 'cara_de_paisagem':
      f.ultTakenMult = POKER_ULT_TAKEN_MULT;
      break;
    case 'halo_radiante':
      f.blockHealPct = HALO_BLOCK_HEAL;
      break;
    case 'mare_contraria':
      f.blockEnergy = TIDE_BLOCK_ENERGY;
      break;
    case 'passo_de_sombra':
      f.dashCooldown *= 0.5;
      f.dashSpeed *= 1.15;
      break;
    default:
      break;
  }
}

/* ------------------------------------------------------------------ */
/* Exploração (Gadigago, Orc, Soldier e Rei dos Cães): só o mundo lê isto                    */
/* ------------------------------------------------------------------ */
export const DAWN_STRIDE_SPEED = 1.1;
/** Multiplicador da velocidade de caminhada no mundo (Pé de Madrugada, Gadigago). */
export function worldSpeedMult(): number {
  return hasAbility('pe_de_madrugada') ? DAWN_STRIDE_SPEED : 1;
}
export const VILLAIN_AGGRO_MULT = 0.6;
/** Multiplicador do raio de percepção dos inimigos do mundo (Olhar de Vilão, Sahur Evil). */
export function worldAggroMult(): number {
  return hasAbility('olhar_de_vilao') ? VILLAIN_AGGRO_MULT : 1;
}
export const KITE_JUMP_MULT = 1.3;
/** Multiplicador da duração/altura do pulo no mundo (Pulo de Pipa, Dogge). O recarregamento cai pela metade. */
export function worldJumpMult(): number {
  return hasAbility('pulo_de_pipa') ? KITE_JUMP_MULT : 1;
}
/** Efeitos do Maior Fôlego no mergulho (undefined para os outros personagens). Lido por dive/diveState.ts. */
export function diveBreathAbilityMods(): { capacitySec: number; drainMult: number; regenMult: number } | undefined {
  return hasAbility('maior_folego') ? { ...DEEP_BREATH } : undefined;
}
export const BROAD_BACK_WEIGHT = 0.7;
/** Multiplicador do peso dos itens na mochila (Costas Largas, Orc). Soma com o efeito da mochila equipada. */
export function carryWeightMult(): number {
  return hasAbility('costas_largas') ? BROAD_BACK_WEIGHT : 1;
}

export const SENTINEL_REACH = 1.35;
/** Multiplicador do alcance de coleta e de conversa no mundo (Olho de Sentinela, Soldier). */
export function worldReachMult(): number {
  return hasAbility('olho_sentinela') ? SENTINEL_REACH : 1;
}
/** Preço da passagem de barco: com a Rota Real (Rei dos Cães) toda rota marítima é gratuita. */
export const NOTES_XP_MULT = 1.3;
/** Multiplicador do XP das missões da história (Notas nas Margens, Mystic). */
export function missionXpMult(): number {
  return hasAbility('notas_nas_margens') ? NOTES_XP_MULT : 1;
}

export const THAW_COIN_MULT = 1.25;
/** Multiplicador das moedas dos monstros derrotados no mundo (Tesouro do Degelo, Dragão de Gelo). */
export function killCoinsMult(): number {
  return hasAbility('tesouro_do_degelo') ? THAW_COIN_MULT : 1;
}
export const BANQUET_XP_MULT = 1.25;
/** Multiplicador do XP dos monstros derrotados no mundo (Banquete Sombrio, Dragão Sombrio). */
export function killXpMult(): number {
  return hasAbility('banquete_sombrio') ? BANQUET_XP_MULT : 1;
}

/** Multiplicador das moedas das missões da história que não são duelos (Cachê da Festa, Sahur). */
export function missionCoinsMult(): number {
  return hasAbility('cache_da_festa') ? PARTY_COIN_MULT : 1;
}

export const POST_DAMAGE_MULT = 0.65;
/** Multiplicador do dano sofrido no mundo (Posto Firme, Tank). Nas lutas nada muda. */
export function worldDamageMult(): number {
  return hasAbility('posto_firme') ? POST_DAMAGE_MULT : 1;
}
export function ferryFare(base: number): number {
  return hasAbility('rota_real') ? 0 : base;
}

/* ------------------------------------------------------------------ */
/* Cassino (Troll Face)                                               */
/* ------------------------------------------------------------------ */
/** Calibrado com tools/casino-sim: o retorno ao jogador fica entre 96% e 99,8% (a casa nunca perde no longo prazo). */
export const LUCK_REROLL_CHANCE = 0.04;
export const LUCK_PAYOUT_BONUS = 0;

/**
 * Sorteia um resultado. Com Sorte Absurda, um resultado que paga MENOS que a aposta (perdeu) tem LUCK_REROLL_CHANCE de
 * ser sorteado de novo (vale o novo). `payoutOf` diz quanto o resultado paga (0 = perdeu). `rng` padrão: Math.random.
 */
export function luckyRoll<T>(roll: () => T, payoutOf: (r: T) => number, bet: number, rng: () => number = Math.random, active = hasAbility('sorte_absurda')): T {
  const first = roll();
  if (!active || payoutOf(first) >= bet || rng() >= LUCK_REROLL_CHANCE) return first;
  return roll();
}
/** Prêmio com o bônus da sorte: só quando deu lucro (empate devolve a aposta e não ganha bônus). Moedas inteiras. */
export function luckyPayout(payout: number, bet: number, active = hasAbility('sorte_absurda')): number {
  return active && payout > bet ? Math.round(payout * (1 + LUCK_PAYOUT_BONUS)) : payout;
}

/* ------------------------------------------------------------------ */
/* Lojas (Cara Tranquilo)                                             */
/* ------------------------------------------------------------------ */
export const SHOP_DISCOUNT = 0.2;
/** Preço final numa loja (desconto de Preço Camarada, mínimo 1 moeda). */
export function shopPrice<T extends number | null>(price: T): T {
  if (price === null || !hasAbility('preco_camarada') || price <= 0) return price;
  return Math.max(1, Math.round(price * (1 - SHOP_DISCOUNT))) as T;
}

/* ------------------------------------------------------------------ */
/* Baús e tesouros (Ninja)                                            */
/* ------------------------------------------------------------------ */
export const LOOT_COIN_MULT = 1.35;
export const LOOT_BONUS_CHANCE = 0.25;
export const LOOT_BONUS_POOL = ['potion_hp_l', 'power_brew', 'potion_guard'];
export function lootCoins(coins: number): number {
  return hasAbility('mao_leve') && coins > 0 ? Math.round(coins * LOOT_COIN_MULT) : coins;
}
/** Item raro extra ao abrir um baú (ou null). `rng` serve para testes. */
export function lootBonusItem(rng: () => number = Math.random): string | null {
  if (!hasAbility('mao_leve') || rng() >= LOOT_BONUS_CHANCE) return null;
  return LOOT_BONUS_POOL[Math.floor(rng() * LOOT_BONUS_POOL.length) % LOOT_BONUS_POOL.length];
}

/* ------------------------------------------------------------------ */
/* Cura (Sahur God) e mundo (Dragão Verde)                            */
/* ------------------------------------------------------------------ */
export const HEAL_BONUS = 0.4;
export function healMult(): number {
  return hasAbility('luz_restauradora') ? 1 + HEAL_BONUS : 1;
}
/** Fração da vida máxima recuperada por segundo no mundo (Seiva Viva). 0 se não tiver a habilidade. */
export const SAP_REGEN_PER_SEC = 0.004;
export function worldRegenPerSec(): number {
  return hasAbility('seiva_viva') ? SAP_REGEN_PER_SEC : 0;
}
