import { getLang } from '@/game/i18n/i18n';
import type { Lang } from '@/game/i18n/translations';

/**
 * Nomes dos produtos das lojas (itens, armaduras e mochilas) nos 5 idiomas, separados por "|" na ordem pt|en|es|fr|ja.
 * Produto sem entrada aqui mostra o nome que já tem na definição (em português).
 */
const LANGS: Lang[] = ['pt', 'en', 'es', 'fr', 'ja'];

const RAW: Record<string, string> = {
  // poções
  potion_hp_s: 'Poção de Vida P|Small Health Potion|Poción de Vida P|Petite potion de vie|回復ポーション小',
  health_potion: 'Poção de Vida M|Medium Health Potion|Poción de Vida M|Potion de vie moyenne|回復ポーション中',
  potion_hp_l: 'Poção de Vida G|Large Health Potion|Poción de Vida G|Grande potion de vie|回復ポーション大',
  potion_en_s: 'Poção de Energia P|Small Energy Potion|Poción de Energía P|Petite potion d’énergie|エネルギーポーション小',
  energy_shard: 'Poção de Energia M|Medium Energy Potion|Poción de Energía M|Potion d’énergie moyenne|エネルギーポーション中',
  potion_en_l: 'Poção de Energia G|Large Energy Potion|Poción de Energía G|Grande potion d’énergie|エネルギーポーション大',
  energizante: 'Poção de Velocidade|Speed Potion|Poción de Velocidad|Potion de vitesse|スピードポーション',
  potion_guard: 'Poção de Guarda|Guard Potion|Poción de Guardia|Potion de garde|ガードポーション',
  power_brew: 'Poção de Fúria|Fury Potion|Poción de Furia|Potion de fureur|激昂ポーション',
  // comidas
  strawberry: 'Morango|Strawberry|Fresa|Fraise|イチゴ',
  milk: 'Leite|Milk|Leche|Lait|ミルク',
  bread: 'Pão|Bread|Pan|Pain|パン',
  drumstick: 'Coxa de Frango|Chicken Drumstick|Muslo de Pollo|Pilon de poulet|チキンレッグ',
  banana: 'Banana|Banana|Plátano|Banane|バナナ',
  mushroom: 'Cogumelo|Mushroom|Champiñón|Champignon|キノコ',
  chocolate: 'Chocolate|Chocolate|Chocolate|Chocolat|チョコレート',
  honey: 'Mel|Honey|Miel|Miel|ハチミツ',
  chili: 'Pimenta|Chili Pepper|Chile|Piment|唐辛子',
  shield_charm: 'Cerejas da Sorte|Lucky Cherries|Cerezas de la Suerte|Cerises porte-bonheur|幸運のサクランボ',
  pumpkin: 'Abóbora Dura|Tough Pumpkin|Calabaza Dura|Citrouille dure|かたいカボチャ',
  strawberry_basket: 'Cesto de Morangos|Strawberry Basket|Cesto de Fresas|Panier de fraises|イチゴのカゴ',
  chocolate_milk: 'Leite Achocolatado|Chocolate Milk|Leche con Chocolate|Lait chocolaté|チョコミルク',
  stuffed_bread: 'Pão Recheado|Stuffed Bread|Pan Relleno|Pain fourré|具入りパン',
  banana_bunch: 'Cacho de Bananas|Banana Bunch|Racimo de Plátanos|Régime de bananes|バナナの房',
  golden_mushroom: 'Cogumelo Dourado|Golden Mushroom|Champiñón Dorado|Champignon doré|金のキノコ',
  royal_honey: 'Mel Real|Royal Honey|Miel Real|Miel royal|ロイヤルハニー',
  dark_chocolate: 'Chocolate Amargo|Dark Chocolate|Chocolate Amargo|Chocolat noir|ビターチョコ',
  twin_cherries: 'Cerejas Gêmeas|Twin Cherries|Cerezas Gemelas|Cerises jumelles|ふたごサクランボ',
  fire_pepper: 'Pimenta de Fogo|Fire Pepper|Chile de Fuego|Piment de feu|火の唐辛子',
  iron_pumpkin: 'Abóbora de Ferro|Iron Pumpkin|Calabaza de Hierro|Citrouille de fer|鉄のカボチャ',
  soup: 'Sopa Quentinha|Hot Soup|Sopa Calentita|Soupe chaude|あつあつスープ',
  banquet: 'Banquete Individual|Solo Banquet|Banquete Individual|Banquet individuel|ひとりの宴',
  herb_leaf: 'Folha Revigorante|Reviving Leaf|Hoja Revitalizante|Feuille revigorante|元気の葉っぱ',
  bone_snack: 'Osso Crocante|Crunchy Bone|Hueso Crujiente|Os croquant|カリカリの骨',
  frost_flake: 'Floco Gelado|Frost Flake|Copo Helado|Flocon glacé|氷のかけら',
  cocoa_pot: 'Caldeirão de Cacau|Cocoa Cauldron|Caldero de Cacao|Chaudron de cacao|ココアの大鍋',
  ash_tonic: 'Tônico de Cinza|Ash Tonic|Tónico de Ceniza|Tonique de cendre|灰の強壮剤',
  lantern_oil: 'Óleo de Lanterna|Lantern Oil|Aceite de Linterna|Huile de lanterne|ランタンの油',
  focus_tea: 'Chá de Foco|Focus Tea|Té de Enfoque|Thé de concentration|集中のお茶',
  // armas e batalha
  w_dagger: 'Adaga|Dagger|Daga|Dague|ダガー',
  w_cutlass: 'Sabre|Cutlass|Sable|Sabre|カトラス',
  w_club: 'Porrete|Club|Porra|Gourdin|棍棒',
  w_sword: 'Espada|Sword|Espada|Épée|剣',
  w_hammer: 'Martelo|Hammer|Martillo|Marteau|ハンマー',
  w_axe: 'Machado|Axe|Hacha|Hache|斧',
  w_shield: 'Escudo de Madeira|Wooden Shield|Escudo de Madera|Bouclier en bois|木の盾',
  w_bomb: 'Bomba|Bomb|Bomba|Bombe|爆弾',
  w_shuriken: 'Shuriken|Shuriken|Shuriken|Shuriken|手裏剣',
  // noite e ferramentas
  moonshroom: 'Cogumelo Lunar|Moon Mushroom|Champiñón Lunar|Champignon lunaire|月のキノコ',
  moon_elixir: 'Elixir da Lua|Moon Elixir|Elixir de la Luna|Élixir de lune|月のエリクサー',
  night_brew: 'Poção Noturna|Night Brew|Poción Nocturna|Potion nocturne|夜のポーション',
  piolet: 'Piolet|Ice Axe|Piolet|Piolet|ピッケル',
  meme_token: 'Ficha Meme|Meme Token|Ficha Meme|Jeton Meme|ミームトークン',
  // mergulho
  kelp_snack: 'Alga Crocante|Crunchy Kelp|Alga Crujiente|Algue croquante|カリカリ海藻',
  bubble_potion: 'Poção de Bolhas|Bubble Potion|Poción de Burbujas|Potion de bulles|泡のポーション',
  air_flask: 'Frasco de Ar Comprimido|Compressed Air Flask|Frasco de Aire Comprimido|Flacon d’air comprimé|圧縮空気のボトル',
  deep_breath_tea: 'Chá do Fôlego|Deep Breath Tea|Té del Aliento|Thé du souffle|息継ぎのお茶',
  sea_salad: 'Salada do Mar|Sea Salad|Ensalada del Mar|Salade de mer|海のサラダ',
  // armaduras
  armor_leather: 'Colete de Couro|Leather Vest|Chaleco de Cuero|Gilet de cuir|革のベスト',
  armor_iron: 'Armadura de Ferro|Iron Armor|Armadura de Hierro|Armure de fer|鉄の鎧',
  armor_rags: 'Trapos Remendados|Patched Rags|Harapos Remendados|Haillons rapiécés|つぎはぎのボロ布',
  armor_padded: 'Gibão Acolchoado|Padded Jerkin|Jubón Acolchado|Gambison matelassé|詰め物の胴衣',
  armor_chain: 'Cota de Malha|Chain Mail|Cota de Malla|Cotte de mailles|鎖かたびら',
  armor_frost: 'Manto Congelante|Freezing Cloak|Manto Congelante|Manteau gelé|凍てつくマント',
  armor_ember: 'Casaco de Brasa|Ember Coat|Abrigo de Brasa|Manteau de braise|燠火のコート',
  armor_guardian: 'Couraça da Guarda|Guardian Cuirass|Coraza de la Guardia|Cuirasse de la Garde|守護の胸当て',
  armor_scout: 'Colete de Batedor|Scout Vest|Chaleco de Explorador|Gilet d’éclaireur|斥候のベスト',
  armor_pirate: 'Casaco de Pirata|Pirate Coat|Abrigo de Pirata|Manteau de pirate|海賊のコート',
  armor_shell: 'Carapaça de Concha|Shell Carapace|Caparazón de Concha|Carapace de coquillage|貝殻の胸当て',
  armor_lucky: 'Terno da Sorte|Lucky Suit|Traje de la Suerte|Costume porte-bonheur|幸運のスーツ',
  armor_hound: 'Colete Canino|Hound Vest|Chaleco Canino|Gilet canin|猟犬のベスト',
  armor_shadow: 'Manto das Sombras|Shadow Mantle|Manto de las Sombras|Manteau des ombres|影のマント',
  armor_obsidian: 'Couraça de Obsidiana|Obsidian Cuirass|Coraza de Obsidiana|Cuirasse d’obsidienne|黒曜石の胸当て',
  armor_royal: 'Manto Real|Royal Mantle|Manto Real|Manteau royal|王のマント',
  armor_arcane: 'Manto Arcano|Arcane Mantle|Manto Arcano|Manteau arcanique|秘術のマント',
  armor_snorkel: 'Snorkel do Pato|Duck’s Snorkel|Snorkel del Pato|Tuba du Canard|アヒルのシュノーケル',
  armor_wetsuit: 'Traje de Mergulho Meme|Meme Wetsuit|Traje de Buceo Meme|Combinaison Meme|ミームのウェットスーツ',
  // mochilas
  bag_leather: 'Mochila de Couro|Leather Backpack|Mochila de Cuero|Sac à dos en cuir|革のリュック',
  bag_explorer: 'Mochila de Explorador|Explorer’s Backpack|Mochila de Explorador|Sac d’explorateur|探検家のリュック',
  bag_pouch: 'Bolsa de Cinto|Belt Pouch|Bolsa de Cinturón|Pochette de ceinture|ベルトポーチ',
  bag_satchel: 'Bolsa de Mensageiro|Messenger Satchel|Bolso de Mensajero|Sacoche de messager|メッセンジャーバッグ',
  bag_hiker: 'Mochila de Trilha|Trail Backpack|Mochila de Senderismo|Sac de randonnée|トレッキングリュック',
  bag_merchant: 'Mochila do Mercador|Merchant’s Backpack|Mochila del Mercader|Sac du marchand|商人のリュック',
  bag_arcane: 'Mochila Arcana|Arcane Backpack|Mochila Arcana|Sac arcanique|秘術のリュック',
  summit_flag: "Bandeira do Pico|Summit Flag|Bandera de la Cima|Drapeau du sommet|山頂の旗",
  volcano_flag: "Bandeira do Cume|Crater Flag|Bandera de la Cumbre|Drapeau du cratère|火口の旗",
  guild_parcel: "Pacote Lacrado|Sealed Parcel|Paquete Sellado|Colis scellé|封印された小包",
  old_coin: "Moeda Antiga|Old Coin|Moneda Antigua|Pièce ancienne|古いコイン",
  map_fragment: "Fragmento de Mapa|Map Fragment|Fragmento de Mapa|Fragment de carte|地図のかけら",
  diver_elixir: "Elixir do Mergulhador|Diver’s Elixir|Elixir del Buceador|Élixir du plongeur|ダイバーのエリクサー",
  sea_shell: "Concha Cantante|Singing Shell|Concha Cantante|Coquillage chantant|歌う貝殻",
  coral_shard: "Fragmento de Coral|Coral Shard|Fragmento de Coral|Éclat de corail|サンゴのかけら",
  sunken_coin: "Dobrão Naufragado|Sunken Doubloon|Doblón Naufragado|Doublon englouti|沈んだ金貨",
  pearl: "Pérola Brilhante|Shiny Pearl|Perla Brillante|Perle brillante|輝く真珠",
  diver_badge: "Distintivo de Mergulhador|Diver’s Badge|Insignia de Buceador|Insigne de plongeur|ダイバーバッジ",
  wreck_logbook: "Diário do Capitão|Captain’s Logbook|Diario del Capitán|Journal du capitaine|船長の日誌",
  tide_compass: "Bússola das Marés|Tide Compass|Brújula de las Mareas|Boussole des marées|潮の羅針盤",
  whale_song: "Canção da Baleia|Whale Song|Canción de la Ballena|Chant de la baleine|クジラの歌",
  relic_tablet: "Tábua de Atlântida|Atlantis Tablet|Tabla de Atlántida|Tablette d’Atlantide|アトランティスの石板",
  atlantis_key: "Chave de Atlântida|Atlantis Key|Llave de Atlántida|Clé d’Atlantide|アトランティスの鍵",
  beast_tooth: "Dente do Sea Beast|Sea Beast Tooth|Diente del Sea Beast|Dent du Sea Beast|シービーストの牙",
  abyss_pearl: "Pérola do Abismo|Abyss Pearl|Perla del Abismo|Perle de l’abîme|深淵の真珠",
  leviathan_scale: "Escama do Leviatã|Leviathan Scale|Escama del Leviatán|Écaille du Léviathan|リヴァイアサンの鱗",
  midnight_brew: "Poção da Meia-Noite|Midnight Potion|Poción de Medianoche|Potion de minuit|真夜中のポーション",
  rain_elixir: "Elixir da Chuva Eterna|Eternal Rain Elixir|Elixir de la Lluvia Eterna|Élixir de la pluie éternelle|終わらない雨のエリクサー",
  cousin_stew: "Ensopado das Primas|Cousins’ Stew|Estofado de las Primas|Ragoût des cousines|いとこたちのシチュー",
  breno_light: "Poção da Luz do Breno|Breno’s Light Potion|Poción de la Luz de Breno|Potion de la lumière de Breno|ブレノの光のポーション",
  sigma_coin: "Moeda do Respeito Sigma|Sigma Respect Coin|Moneda del Respeto Sigma|Pièce du respect sigma|シグマ敬意のコイン",
  atlantis_heart: "Coração de Atlântida|Heart of Atlantis|Corazón de Atlántida|Cœur d’Atlantide|アトランティスの心臓",
  armor_phoenix: "Armadura da Fênix|Phoenix Armor|Armadura del Fénix|Armure du phénix|フェニックスの鎧",
  armor_coral: "Armadura de Coral|Coral Armor|Armadura de Coral|Armure de corail|サンゴの鎧",
  armor_leviathan: "Couraça do Leviatã|Leviathan Cuirass|Coraza del Leviatán|Cuirasse du Léviathan|リヴァイアサンの胸当て",
  armor_gills: "Brânquias de Atlântida|Gills of Atlantis|Branquias de Atlántida|Branchies d’Atlantide|アトランティスのエラ",
  bag_cloth: "Mochila de Pano|Cloth Backpack|Mochila de Tela|Sac en tissu|布のリュック",
  bag_king: "Mochila do Rei Meme|Meme King’s Backpack|Mochila del Rey Meme|Sac du Roi Meme|ミームキングのリュック",
};

const TABLE: Record<string, string[]> = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, v.split('|')]));

/** Nome do produto no idioma atual; sem tradução devolve `fallback` (o nome que a definição já tem). */
export function localName(id: string, fallback = id, lang: Lang = getLang()): string {
  const v = TABLE[id];
  return v ? v[LANGS.indexOf(lang)] : fallback;
}

export const NAMED_IDS = Object.keys(RAW);
