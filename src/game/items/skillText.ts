import { getLang } from '@/game/i18n/i18n';
import type { Lang } from '@/game/i18n/translations';
import type { AttackType, StatusKind } from '@/game/battle/Fighter';
import type { SkillDef, SkillEffect } from './skills';
import { SUPREMES } from '@/game/battle/supremes';

/** Nomes, ramos e descrições da árvore de habilidades nos 5 idiomas. As descrições são montadas a partir dos efeitos. */
const LANGS: Lang[] = ['pt', 'en', 'es', 'fr', 'ja'];
type Five = [string, string, string, string, string];
const pick = (v: Five, lang: Lang): string => v[LANGS.indexOf(lang)];

const NAMES: Record<string, Five> = {
  d_a1: ['Mordida Quente', 'Hot Bite', 'Mordida Ardiente', 'Morsure Brûlante', '熱い噛みつき'],
  d_a2: ['Pelagem em Chamas', 'Blazing Fur', 'Pelaje en Llamas', 'Pelage Enflammé', '燃える毛並み'],
  d_a3: ['Combustão', 'Combustion', 'Combustión', 'Combustion', '燃焼'],
  d_a4: ['Fogo Persistente', 'Lingering Fire', 'Fuego Persistente', 'Feu Tenace', 'しつこい炎'],
  d_a5: ['Super Inferno', 'Super Inferno', 'Súper Infierno', 'Super Enfer', 'スーパー業火'],
  d_b1: ['Pele Grossa', 'Thick Skin', 'Piel Gruesa', 'Peau Épaisse', '厚い皮'],
  d_b2: ['Fôlego de Cão', "Dog's Breath", 'Aliento de Perro', 'Souffle de Chien', '犬の息吹'],
  d_b3: ['Muralha', 'Bulwark', 'Muralla', 'Muraille', '防壁'],
  d_b4: ['Coração Grande', 'Big Heart', 'Gran Corazón', 'Grand Cœur', '大きな心臓'],
  d_b5: ['Casca Dura', 'Hard Shell', 'Caparazón Duro', 'Carapace Dure', '堅い殻'],
  d_c1: ['Garra Afiada', 'Sharp Claw', 'Garra Afilada', 'Griffe Aiguisée', '鋭い爪'],
  d_c2: ['Olho de Caçador', "Hunter's Eye", 'Ojo de Cazador', 'Œil de Chasseur', 'ハンターの目'],
  d_c3: ['Dentada Rápida', 'Quick Bite', 'Mordisco Rápido', 'Morsure Rapide', '素早い噛みつき'],
  d_c4: ['Instinto Assassino', 'Killer Instinct', 'Instinto Asesino', 'Instinct Tueur', '殺しの本能'],
  d_c5: ['Fúria Selvagem', 'Wild Fury', 'Furia Salvaje', 'Fureur Sauvage', '野生の怒り'],
  d_d1: ['Patas Leves', 'Light Paws', 'Patas Ligeras', 'Pattes Légères', '軽い足'],
  d_d2: ['Carga Inicial', 'Opening Charge', 'Carga Inicial', 'Charge Initiale', '初期チャージ'],
  d_d3: ['Dash Rápido', 'Quick Dash', 'Dash Rápido', 'Dash Rapide', '高速ダッシュ'],
  d_d4: ['Disparada', 'Sprint', 'Disparada', 'Sprint', '全力疾走'],
  d_d5: ['Aura da Matilha', 'Pack Aura', 'Aura de la Manada', 'Aura de la Meute', '群れのオーラ'],
  d_e1: ['Gosto de Sangue', 'Taste of Blood', 'Sabor a Sangre', 'Goût du Sang', '血の味'],
  d_e2: ['Rosnado', 'Growl', 'Gruñido', 'Grognement', 'うなり声'],
  d_e3: ['Caçador de Feridos', 'Wound Hunter', 'Cazador de Heridos', 'Chasseur de Blessés', '傷を狩る者'],
  d_e4: ['Sede de Sangue', 'Bloodthirst', 'Sed de Sangre', 'Soif de Sang', '血への渇き'],
  d_e5: ['Fome Voraz', 'Ravenous Hunger', 'Hambre Voraz', 'Faim Vorace', '貪欲な飢え'],
  d_f1: ['Muralha de Fogo', 'Wall of Fire', 'Muralla de Fuego', 'Mur de Feu', '炎の壁'],
  d_f2: ['Predador Supremo', 'Apex Predator', 'Depredador Supremo', 'Prédateur Suprême', '頂点捕食者'],
  d_f3: ['Cão do Inferno', 'Hellhound', 'Perro del Infierno', "Chien d'Enfer", '地獄の犬'],
  d_f4: ['Rei da Matilha', 'Pack King', 'Rey de la Manada', 'Roi de la Meute', '群れの王'],
  // GADIGAGO (precisão, críticos e combos)
  gd_a1: ['Olho de Rival', 'Rival’s Eye', 'Ojo de Rival', 'Œil de Rival', 'ライバルの目'],
  gd_a2: ['Soco Calibrado', 'Calibrated Punch', 'Puñetazo Calibrado', 'Poing Calibré', '調整された拳'],
  gd_a3: ['Ponto Fraco', 'Weak Spot', 'Punto Débil', 'Point Faible', '急所'],
  gd_b1: ['Aquecimento', 'Warm-Up', 'Calentamiento', 'Échauffement', 'ウォームアップ'],
  gd_b2: ['Sequência Rápida', 'Quick Sequence', 'Secuencia Rápida', 'Séquence Rapide', '連続攻撃'],
  gd_b3: ['Finalização', 'Finisher', 'Remate', 'Finition', 'フィニッシュ'],
  gd_c1: ['Passada de Madrugada', 'Dawn Step', 'Paso de Madrugada', 'Pas de l’Aube', '夜明けの一歩'],
  gd_c2: ['Finta', 'Feint', 'Finta', 'Feinte', 'フェイント'],
  gd_c3: ['Contra-ataque', 'Counterattack', 'Contraataque', 'Contre-attaque', 'カウンター'],
  gd_d1: ['Caderno de Derrotas', 'Notebook of Defeats', 'Cuaderno de Derrotas', 'Carnet des Défaites', '敗北ノート'],
  gd_d2: ['Não Perco de Novo', 'Never Losing Again', 'No Pierdo Otra Vez', 'Plus Jamais Perdre', '二度と負けない'],
  gd_d3: ['Esforço Vence Talento', 'Effort Beats Talent', 'El Esfuerzo Vence al Talento', 'L’Effort Bat le Talent', '努力は才能に勝つ'],
  gd_f1: ['Mão Pesada', 'Heavy Hand', 'Mano Pesada', 'Main Lourde', '重い一撃'],
  gd_f2: ['Dança do Rival', 'Rival’s Dance', 'Danza del Rival', 'Danse du Rival', 'ライバルの舞'],
  gd_f3: ['Orgulho Ferido', 'Wounded Pride', 'Orgullo Herido', 'Fierté Blessée', '傷ついた誇り'],
  gd_f4: ['Troféu da Revanche', 'Trophy of Revenge', 'Trofeo de la Revancha', 'Trophée de la Revanche', '雪辱のトロフィー'],
  // ORC (força bruta e resistência)
  oc_a1: ['Punho Pesado', 'Heavy Fist', 'Puño Pesado', 'Poing Lourd', '重い拳'],
  oc_a2: ['Machado de Cozinha', 'Kitchen Axe', 'Hacha de Cocina', 'Hache de Cuisine', '厨房の斧'],
  oc_a3: ['Esmagador', 'Crusher', 'Aplastador', 'Écraseur', '粉砕者'],
  oc_b1: ['Farda Remendada', 'Patched Uniform', 'Uniforme Remendado', 'Uniforme Rapiécé', '継ぎ接ぎの軍服'],
  oc_b2: ['Escudo de Panela', 'Pot Shield', 'Escudo de Olla', 'Bouclier Casserole', '鍋の盾'],
  oc_b3: ['Muralha Cinzenta', 'Grey Wall', 'Muralla Gris', 'Muraille Grise', '灰色の壁'],
  oc_c1: ['Sopa Quente', 'Hot Soup', 'Sopa Caliente', 'Soupe Chaude', '熱いスープ'],
  oc_c2: ['Estômago de Ferro', 'Iron Stomach', 'Estómago de Hierro', 'Estomac de Fer', '鉄の胃袋'],
  oc_c3: ['Segunda Porção', 'Second Helping', 'Segunda Ración', 'Deuxième Portion', 'おかわり'],
  oc_d1: ['Bom Humor Teimoso', 'Stubborn Good Mood', 'Buen Humor Terco', 'Bonne Humeur Têtue', '頑固な上機嫌'],
  oc_d2: ['Ronda Noturna', 'Night Watch', 'Ronda Nocturna', 'Ronde de Nuit', '夜警'],
  oc_d3: ['Marcha Pesada', 'Heavy March', 'Marcha Pesada', 'Marche Lourde', '重い行進'],
  oc_f1: ['Quebra-Escudo', 'Shield Breaker', 'Rompescudos', 'Brise-Bouclier', '盾砕き'],
  oc_f2: ['Resistência de Caserna', 'Barracks Endurance', 'Resistencia de Cuartel', 'Endurance de Caserne', '兵舎の粘り強さ'],
  oc_f3: ['Sopa dos Decentes', 'Soup of the Decent', 'Sopa de los Decentes', 'Soupe des Honnêtes', '誠実な者のスープ'],
  oc_f4: ['Ordem Recusada', 'Order Refused', 'Orden Rechazada', 'Ordre Refusé', '拒まれた命令'],
  // SOLDIER (escudo, perícia, marcha e honra) e REI DOS CÃES (uivo, realeza, matilha e banquete)
  sd_a1: ["Guarda Alta", "High Guard", "Guardia Alta", "Garde Haute", "高い構え"],
  sd_a2: ["Escudo Regulamentar", "Regulation Shield", "Escudo Reglamentario", "Bouclier Réglementaire", "規定の盾"],
  sd_a3: ["Formação Fechada", "Closed Formation", "Formación Cerrada", "Formation Serrée", "密集陣形"],
  sd_b1: ["Olhar de Perito", "Expert Eye", "Ojo de Perito", "Œil d’Expert", "鑑定の目"],
  sd_b2: ["Caderno de Provas", "Evidence Notebook", "Cuaderno de Pruebas", "Carnet de Preuves", "証拠ノート"],
  sd_b3: ["Golpe de Veredito", "Verdict Strike", "Golpe de Veredicto", "Coup de Verdict", "判決の一撃"],
  sd_c1: ["Passo Ordenado", "Orderly Step", "Paso Ordenado", "Pas Ordonné", "整然とした歩み"],
  sd_c2: ["Marcha Forçada", "Forced March", "Marcha Forzada", "Marche Forcée", "強行軍"],
  sd_c3: ["Vigília Cinzenta", "Grey Vigil", "Vigilia Gris", "Veille Grise", "灰色の不寝番"],
  sd_d1: ["Brio de Quartel", "Barracks Spirit", "Brío de Cuartel", "Cran de Caserne", "兵舎の気概"],
  sd_d2: ["Medalha ao Mérito", "Medal of Merit", "Medalla al Mérito", "Médaille du Mérite", "功労勲章"],
  sd_d3: ["Honra Intacta", "Intact Honor", "Honor Intacto", "Honneur Intact", "揺るがぬ名誉"],
  sd_f1: ["Ordem de Ataque", "Attack Order", "Orden de Ataque", "Ordre d’Attaque", "攻撃命令"],
  sd_f2: ["Cadência de Marcha", "Marching Cadence", "Cadencia de Marcha", "Cadence de Marche", "行進のリズム"],
  sd_f3: ["Juramento da Legião", "Legion Oath", "Juramento de la Legión", "Serment de la Légion", "軍団の誓い"],
  sd_f4: ["Veredito Marcial", "Martial Verdict", "Veredicto Marcial", "Verdict Martial", "軍法の判決"],
  dk_a1: ["Latido de Aviso", "Warning Bark", "Ladrido de Aviso", "Aboiement d’Alerte", "警告の吠え声"],
  dk_a2: ["Uivo Longo", "Long Howl", "Aullido Largo", "Hurlement Long", "長い遠吠え"],
  dk_a3: ["Chamado da Lua", "Call of the Moon", "Llamado de la Luna", "Appel de la Lune", "月の呼び声"],
  dk_b1: ["Passo de Rei", "King’s Stride", "Paso de Rey", "Pas de Roi", "王の歩み"],
  dk_b2: ["Coroa de Osso", "Bone Crown", "Corona de Hueso", "Couronne d’Os", "骨の冠"],
  dk_b3: ["Decreto Real", "Royal Decree", "Decreto Real", "Décret Royal", "王の勅令"],
  dk_c1: ["Corrida da Matilha", "Pack Run", "Carrera de la Manada", "Course de la Meute", "群れの疾走"],
  dk_c2: ["Faro Apurado", "Keen Nose", "Olfato Agudo", "Flair Aiguisé", "鋭い嗅覚"],
  dk_c3: ["Alcateia Unida", "United Pack", "Manada Unida", "Meute Unie", "結束した群れ"],
  dk_d1: ["Osso Guardado", "Buried Bone", "Hueso Guardado", "Os Enterré", "埋めた骨"],
  dk_d2: ["Banquete Real", "Royal Banquet", "Banquete Real", "Banquet Royal", "王の宴"],
  dk_d3: ["Lealdade dos Súditos", "Subjects’ Loyalty", "Lealtad de los Súbditos", "Loyauté des Sujets", "家臣の忠誠"],
  dk_f1: ["Dente de Rei", "King’s Fang", "Colmillo de Rey", "Croc de Roi", "王の牙"],
  dk_f2: ["Cavalgada da Matilha", "Pack Charge", "Cabalgata de la Manada", "Charge de la Meute", "群れの突撃"],
  dk_f3: ["Festa do Osso", "Bone Feast", "Fiesta del Hueso", "Fête de l’Os", "骨の祭り"],
  dk_f4: ["Chamado da Matilha", "Call of the Pack", "Llamado de la Manada", "Appel de la Meute", "群れの呼び声"],
  tk_a1: ["Escudo de Cinza", "Ash Shield", "Escudo de Ceniza", "Bouclier de Cendre", "灰の盾"],
  tk_a2: ["Pele de Pedra", "Stone Skin", "Piel de Piedra", "Peau de Pierre", "石の肌"],
  tk_a3: ["Muralha do Posto", "Post Wall", "Muralla del Puesto", "Muraille du Poste", "持ち場の城壁"],
  tk_b1: ["Faísca Lenta", "Slow Spark", "Chispa Lenta", "Étincelle Lente", "くすぶる火花"],
  tk_b2: ["Brasa Viva", "Living Ember", "Brasa Viva", "Braise Vive", "生きた熾火"],
  tk_b3: ["Calor Persistente", "Lingering Heat", "Calor Persistente", "Chaleur Tenace", "消えない熱"],
  tk_c1: ["Fôlego de Guarda", "Guard’s Stamina", "Aguante de Guardia", "Souffle de Garde", "衛兵の底力"],
  tk_c2: ["Diário do Posto", "Post Journal", "Diario del Puesto", "Journal du Poste", "持ち場の日誌"],
  tk_c3: ["Vigília Longa", "Long Vigil", "Vigilia Larga", "Longue Veille", "長い不寝番"],
  tk_d1: ["Martelo de Forja", "Forge Hammer", "Martillo de Forja", "Marteau de Forge", "鍛冶のハンマー"],
  tk_d2: ["Calor da Forja", "Forge Heat", "Calor de la Forja", "Chaleur de la Forge", "鍛冶場の熱気"],
  tk_d3: ["Golpe de Bigorna", "Anvil Blow", "Golpe de Yunque", "Coup d’Enclume", "金床の一撃"],
  tk_f1: ["Cinza Que Protege", "Ash That Shields", "Ceniza Que Protege", "Cendre Protectrice", "守りの灰"],
  tk_f2: ["Brasa Que Cura", "Ember That Heals", "Brasa Que Cura", "Braise Qui Soigne", "癒しの熾火"],
  tk_f3: ["Juramento do Posto", "Post Oath", "Juramento del Puesto", "Serment du Poste", "持ち場の誓い"],
  tk_f4: ["Erupção do Posto", "Post Eruption", "Erupción del Puesto", "Éruption du Poste", "持ち場の噴火"],
  nj_a1: ["Lâmina Fina", "Thin Blade", "Hoja Fina", "Lame Fine", "細い刃"],
  nj_a2: ["Olho de Corvo", "Crow’s Eye", "Ojo de Cuervo", "Œil de Corbeau", "カラスの目"],
  nj_a3: ["Golpe do Silêncio", "Silent Strike", "Golpe del Silencio", "Frappe Silencieuse", "無音の一撃"],
  nj_b1: ["Passo Leve", "Light Step", "Paso Ligero", "Pas Léger", "軽い足取り"],
  nj_b2: ["Corrida de Telhado", "Rooftop Run", "Carrera de Tejado", "Course de Toit", "屋根の疾走"],
  nj_b3: ["Vento Noturno", "Night Wind", "Viento Nocturno", "Vent de Nuit", "夜風"],
  nj_c1: ["Mão Ágil", "Nimble Hand", "Mano Ágil", "Main Agile", "素早い手"],
  nj_c2: ["Bolso Fundo", "Deep Pocket", "Bolsillo Hondo", "Poche Profonde", "深い懐"],
  nj_c3: ["Furto de Vida", "Life Theft", "Hurto de Vida", "Vol de Vie", "命の窃盗"],
  nj_d1: ["Manto Escuro", "Dark Cloak", "Manto Oscuro", "Manteau Sombre", "闇の外套"],
  nj_d2: ["Pó de Fumaça", "Smoke Powder", "Polvo de Humo", "Poudre de Fumée", "煙玉"],
  nj_d3: ["Fuga Perfeita", "Perfect Escape", "Huida Perfecta", "Fuite Parfaite", "完璧な退却"],
  nj_f1: ["Dança das Lâminas", "Dance of Blades", "Danza de las Hojas", "Danse des Lames", "刃の舞"],
  nj_f2: ["Passo Sem Rastro", "Trackless Step", "Paso Sin Rastro", "Pas Sans Trace", "跡なき足取り"],
  nj_f3: ["Código do Ninja", "Ninja Code", "Código del Ninja", "Code du Ninja", "忍の掟"],
  nj_f4: ["Sombra Sem Nome", "Nameless Shadow", "Sombra Sin Nombre", "Ombre Sans Nom", "名もなき影"],
  my_a1: ["Primeira Sílaba", "First Syllable", "Primera Sílaba", "Première Syllabe", "最初の音節"],
  my_a2: ["Fôlego do Leitor", "Reader’s Breath", "Aliento del Lector", "Souffle du Lecteur", "読み手の息"],
  my_a3: ["Voz do Livro", "Voice of the Book", "Voz del Libro", "Voix du Livre", "本の声"],
  my_b1: ["Olho de Erudito", "Scholar’s Eye", "Ojo de Erudito", "Œil d’Érudit", "学者の目"],
  my_b2: ["Nota ao Pé da Página", "Footnote", "Nota al Pie", "Note de Bas de Page", "脚注"],
  my_b3: ["Citação Certeira", "Perfect Quote", "Cita Certera", "Citation Parfaite", "的確な引用"],
  my_c1: ["Capuz Grosso", "Thick Hood", "Capucha Gruesa", "Capuche Épaisse", "厚い頭巾"],
  my_c2: ["Pedra de Escrita", "Writing Stone", "Piedra de Escritura", "Pierre d’Écriture", "刻まれた石"],
  my_c3: ["Cicatriz de Pedra", "Stone Scar", "Cicatriz de Piedra", "Cicatrice de Pierre", "石の傷跡"],
  my_d1: ["Chá Esquecido", "Forgotten Tea", "Té Olvidado", "Thé Oublié", "忘れた茶"],
  my_d2: ["Hora do Chá", "Tea Time", "Hora del Té", "Heure du Thé", "お茶の時間"],
  my_d3: ["Mente Tranquila", "Calm Mind", "Mente Tranquila", "Esprit Tranquille", "静かな心"],
  my_f1: ["Segunda Sílaba", "Second Syllable", "Segunda Sílaba", "Deuxième Syllabe", "二番目の音節"],
  my_f2: ["Eco Que Responde", "Echo That Answers", "Eco Que Responde", "Écho Qui Répond", "答える木霊"],
  my_f3: ["Margem do Mestre", "Master’s Margin", "Margen del Maestro", "Marge du Maître", "師匠の余白"],
  my_f4: ["A Palavra Inteira", "The Whole Word", "La Palabra Entera", "Le Mot Entier", "完全なる言葉"],
  gr_a1: ["Raiz Rasa", "Shallow Root", "Raíz Superficial", "Racine Superficielle", "浅い根"],
  gr_a2: ["Raiz Funda", "Deep Root", "Raíz Profunda", "Racine Profonde", "深い根"],
  gr_a3: ["Casca Antiga", "Ancient Bark", "Corteza Antigua", "Écorce Ancienne", "古い樹皮"],
  gr_b1: ["Gota de Seiva", "Drop of Sap", "Gota de Savia", "Goutte de Sève", "樹液のしずく"],
  gr_b2: ["Tronco Largo", "Wide Trunk", "Tronco Ancho", "Large Tronc", "太い幹"],
  gr_b3: ["Rio Limpo", "Clean River", "Río Limpio", "Rivière Claire", "澄んだ川"],
  gr_c1: ["Espinho Verde", "Green Thorn", "Espina Verde", "Épine Verte", "緑の棘"],
  gr_c2: ["Galho Pesado", "Heavy Branch", "Rama Pesada", "Branche Lourde", "重い枝"],
  gr_c3: ["Fruto Amargo", "Bitter Fruit", "Fruto Amargo", "Fruit Amer", "苦い果実"],
  gr_d1: ["Folha ao Vento", "Leaf on the Wind", "Hoja al Viento", "Feuille au Vent", "風に舞う葉"],
  gr_d2: ["Passo de Cipó", "Vine Step", "Paso de Bejuco", "Pas de Liane", "蔓の足取り"],
  gr_d3: ["Chuva Mansa", "Gentle Rain", "Lluvia Mansa", "Pluie Douce", "穏やかな雨"],
  gr_f1: ["Guardião de Raiz", "Root Guardian", "Guardián de Raíz", "Gardien des Racines", "根の番人"],
  gr_f2: ["Canção da Seiva", "Song of Sap", "Canción de la Savia", "Chanson de la Sève", "樹液の歌"],
  gr_f3: ["Floresta Desperta", "Awakened Forest", "Bosque Despierto", "Forêt Éveillée", "目覚めた森"],
  gr_f4: ["O Replantio", "The Replanting", "El Replantío", "Le Repiquage", "植え直し"],
  ic_a1: ["Neve Fofa", "Soft Snow", "Nieve Suave", "Neige Douce", "ふわふわの雪"],
  ic_a2: ["Casaco de Geada", "Frost Coat", "Abrigo de Escarcha", "Manteau de Givre", "霜の外套"],
  ic_a3: ["Muralha de Neve", "Snow Wall", "Muralla de Nieve", "Mur de Neige", "雪の城壁"],
  ic_b1: ["Dedo Frio", "Cold Finger", "Dedo Frío", "Doigt Froid", "冷たい指"],
  ic_b2: ["Cristal Fino", "Fine Crystal", "Cristal Fino", "Cristal Fin", "薄い結晶"],
  ic_b3: ["Geada Profunda", "Deep Frost", "Escarcha Profunda", "Gel Profond", "深い霜"],
  ic_c1: ["Ar do Cume", "Summit Air", "Aire de la Cima", "Air du Sommet", "山頂の空気"],
  ic_c2: ["Chá da Helga", "Helga’s Tea", "Té de Helga", "Thé d’Helga", "ヘルガのお茶"],
  ic_c3: ["Leite Quente na Pedra", "Warm Milk on the Stone", "Leche Caliente en la Piedra", "Lait Chaud sur la Pierre", "石の上の温かいミルク"],
  ic_d1: ["Passo na Trilha", "Step on the Trail", "Paso en el Sendero", "Pas sur le Sentier", "山道の一歩"],
  ic_d2: ["Vento Manso", "Gentle Wind", "Viento Manso", "Vent Doux", "穏やかな風"],
  ic_d3: ["Voz em Voz Alta", "Speaking Aloud", "Voz en Voz Alta", "Parler à Voix Haute", "声に出して"],
  ic_f1: ["Inverno Solitário", "Lonely Winter", "Invierno Solitario", "Hiver Solitaire", "ひとりぼっちの冬"],
  ic_f2: ["Primeiro Degelo", "First Thaw", "Primer Deshielo", "Premier Dégel", "最初の雪解け"],
  ic_f3: ["Lenda do Sigma", "Sigma’s Legend", "Leyenda del Sigma", "Légende du Sigma", "シグマの伝説"],
  ic_f4: ["Degelo Sereno", "Serene Thaw", "Deshielo Sereno", "Dégel Serein", "穏やかな雪解け"],
  sh_a1: ["Sede de Biscoito", "Cookie Thirst", "Sed de Galleta", "Soif de Biscuit", "ビスケットの渇き"],
  sh_a2: ["Presas de Sombra", "Shadow Fangs", "Colmillos de Sombra", "Crocs d’Ombre", "影の牙"],
  sh_a3: ["Capa Longa", "Long Cape", "Capa Larga", "Longue Cape", "長いマント"],
  sh_b1: ["Cartão de Convite", "Invitation Card", "Tarjeta de Invitación", "Carton d’Invitation", "招待状"],
  sh_b2: ["Ensaio de Discurso", "Speech Rehearsal", "Ensayo de Discurso", "Répétition du Discours", "演説の練習"],
  sh_b3: ["Música nas Trevas", "Music in the Dark", "Música en las Tinieblas", "Musique dans les Ténèbres", "闇の音楽"],
  sh_c1: ["Lanterna de Mão", "Hand Lantern", "Linterna de Mano", "Lanterne à Main", "手提げ提灯"],
  sh_c2: ["Capa Forrada", "Lined Cape", "Capa Forrada", "Cape Doublée", "裏地つきマント"],
  sh_c3: ["Portão Aberto", "Open Gate", "Portón Abierto", "Portail Ouvert", "開いた門"],
  sh_d1: ["Coroa Torta", "Crooked Crown", "Corona Torcida", "Couronne de Travers", "曲がった王冠"],
  sh_d2: ["Sopa nas Trevas", "Soup in the Dark", "Sopa en las Tinieblas", "Soupe dans les Ténèbres", "闇のスープ"],
  sh_d3: ["Binóculos de Festa", "Party Binoculars", "Binoculares de Fiesta", "Jumelles de Fête", "パーティーの双眼鏡"],
  sh_f1: ["Vilão Cansado", "Tired Villain", "Villano Cansado", "Méchant Fatigué", "疲れた悪役"],
  sh_f2: ["Aliados Improváveis", "Unlikely Allies", "Aliados Improbables", "Alliés Improbables", "意外な味方"],
  sh_f3: ["Sombra Maior", "Greater Shadow", "Sombra Mayor", "Ombre Majeure", "大いなる影"],
  sh_f4: ["Convite Aceito", "Invitation Accepted", "Invitación Aceptada", "Invitation Acceptée", "受け取った招待"],
  tf_a1: ["Sorriso Largo", "Wide Grin", "Sonrisa Ancha", "Grand Sourire", "満面の笑み"],
  tf_a2: ["Dedo Ligeiro", "Quick Fingers", "Dedo Ligero", "Doigts Agiles", "素早い指"],
  tf_a3: ["Dado Viciado", "Loaded Die", "Dado Cargado", "Dé Pipé", "いかさまサイコロ"],
  tf_b1: ["Ficha Escondida", "Hidden Chip", "Ficha Escondida", "Jeton Caché", "隠しチップ"],
  tf_b2: ["Mão de Cartas", "Hand of Cards", "Mano de Cartas", "Main de Cartes", "手札"],
  tf_b3: ["Banca Aberta", "Open Bank", "Banca Abierta", "Banque Ouverte", "開いた胴元"],
  tf_c1: ["Álibi Pronto", "Ready Alibi", "Coartada Lista", "Alibi Prêt", "準備万端のアリバイ"],
  tf_c2: ["Disfarce da Legião", "Legion Disguise", "Disfraz de la Legión", "Déguisement de la Légion", "軍団の変装"],
  tf_c3: ["Fuga pelo Telhado", "Rooftop Escape", "Fuga por el Tejado", "Fuite par le Toit", "屋根からの逃走"],
  tf_d1: ["Terno Remendado", "Mended Suit", "Traje Remendado", "Costume Rapiécé", "繕ったスーツ"],
  tf_d2: ["Lanche da Praça", "Plaza Snack", "Merienda de la Plaza", "Goûter de la Place", "広場のおやつ"],
  tf_d3: ["Aposta Alta", "High Stakes", "Apuesta Alta", "Grosse Mise", "大きな賭け"],
  tf_f1: ["Frasco de Sorte", "Luck Bottle", "Frasco de Suerte", "Flacon de Chance", "幸運のびん"],
  tf_f2: ["Jogo Limpo", "Fair Play", "Juego Limpio", "Jeu Propre", "フェアプレー"],
  tf_f3: ["Ficha Verdadeira", "True Chip", "Ficha Verdadera", "Vrai Jeton", "本物のチップ"],
  tf_f4: ["A Casa Perdeu", "The House Lost", "La Casa Perdió", "La Maison a Perdu", "胴元の負け"],
  ct_a1: ["Cara de Nada", "Blank Face", "Cara de Nada", "Visage Neutre", "無表情"],
  ct_a2: ["Ombros Soltos", "Loose Shoulders", "Hombros Sueltos", "Épaules Détendues", "力の抜けた肩"],
  ct_a3: ["Legal, Tá Bom", "Cool, Fine", "Genial, Vale", "Cool, Ça Va", "いいね、大丈夫"],
  ct_b1: ["Cochilo", "Nap", "Cabezada", "Petit Somme", "うたた寝"],
  ct_b2: ["Respiração Lenta", "Slow Breathing", "Respiración Lenta", "Respiration Lente", "ゆっくりした呼吸"],
  ct_b3: ["Cama Macia", "Soft Bed", "Cama Blanda", "Lit Moelleux", "ふかふかのベッド"],
  ct_c1: ["Silêncio Pequeno", "Small Silence", "Silencio Pequeño", "Petit Silence", "小さな静寂"],
  ct_c2: ["Fones de Ouvido", "Earmuffs", "Auriculares", "Casque Anti-Bruit", "耳あて"],
  ct_c3: ["Palavra Suave", "Soft Word", "Palabra Suave", "Mot Doux", "やさしい一言"],
  ct_d1: ["Passo Sem Pressa", "Unhurried Step", "Paso Sin Prisa", "Pas Sans Hâte", "急がない足取り"],
  ct_d2: ["Soco Preguiçoso", "Lazy Punch", "Puñetazo Perezoso", "Coup Paresseux", "気だるいパンチ"],
  ct_d3: ["Topo do Mundo", "Top of the World", "Cima del Mundo", "Sommet du Monde", "世界の頂上"],
  ct_f1: ["Calma Natural", "Natural Calm", "Calma Natural", "Calme Naturel", "生まれつきの静けさ"],
  ct_f2: ["Sem Pressa", "No Rush", "Sin Prisa", "Sans Hâte", "急がない"],
  ct_f3: ["Tranquilo Demais", "Too Chill", "Demasiado Tranquilo", "Trop Tranquille", "落ち着きすぎ"],
  ct_f4: ["Soneca do Século", "Nap of the Century", "Siesta del Siglo", "Sieste du Siècle", "世紀の昼寝"],
  sa_a1: ["Primeira Batida", "First Beat", "Primer Golpe", "Première Frappe", "最初の一拍"],
  sa_a2: ["Compasso Quente", "Warm Tempo", "Compás Cálido", "Mesure Chaude", "熱いテンポ"],
  sa_a3: ["Ritmo Contagiante", "Catchy Rhythm", "Ritmo Contagioso", "Rythme Contagieux", "伝染するリズム"],
  sa_b1: ["Baqueta Rápida", "Quick Drumstick", "Baqueta Rápida", "Baguette Rapide", "素早いバチ"],
  sa_b2: ["Rufar de Festa", "Party Roll", "Redoble de Fiesta", "Roulement de Fête", "宴のロール"],
  sa_b3: ["Solo Sem Pausa", "Nonstop Solo", "Solo Sin Pausa", "Solo Sans Pause", "休みなしのソロ"],
  sa_c1: ["Tum Pesado", "Heavy Tum", "Tum Pesado", "Toum Lourd", "重いトン"],
  sa_c2: ["Eco do Tambor", "Drum Echo", "Eco del Tambor", "Écho du Tambour", "太鼓の反響"],
  sa_c3: ["Batida Forte", "Strong Beat", "Golpe Fuerte", "Frappe Forte", "力強い拍"],
  sa_d1: ["Coração de Festa", "Party Heart", "Corazón de Fiesta", "Cœur de Fête", "祭りの心臓"],
  sa_d2: ["Passo de Dança", "Dance Step", "Paso de Baile", "Pas de Danse", "ダンスのステップ"],
  sa_d3: ["Casca de Tronco", "Trunk Bark", "Corteza de Tronco", "Écorce de Tronc", "幹の樹皮"],
  sa_f1: ["Despertador do Mundo", "World Alarm", "Despertador del Mundo", "Réveil du Monde", "世界の目覚まし"],
  sa_f2: ["Grande Festa", "Grand Party", "Gran Fiesta", "Grande Fête", "大宴会"],
  sa_f3: ["Tambor do Pai", "Father’s Drum", "Tambor del Padre", "Tambour du Père", "父の太鼓"],
  sa_f4: ["Tum, Tum, Tum, Sahur!", "Tum, Tum, Tum, Sahur!", "¡Tum, Tum, Tum, Sahur!", "Toum, Toum, Toum, Sahur !", "トン、トン、トン、サフール！"],
  sg_a1: ["Brilho Manso", "Gentle Glow", "Brillo Manso", "Éclat Doux", "やさしい輝き"],
  sg_a2: ["Luz do Cume", "Summit Light", "Luz de la Cumbre", "Lumière du Sommet", "山頂の光"],
  sg_a3: ["Cura Silenciosa", "Silent Healing", "Cura Silenciosa", "Soin Silencieux", "静かな癒やし"],
  sg_b1: ["Escudo Polido", "Polished Shield", "Escudo Pulido", "Bouclier Poli", "磨かれた盾"],
  sg_b2: ["Halo de Guarda", "Guard Halo", "Halo de Guardia", "Halo de Garde", "守りの光輪"],
  sg_b3: ["Penitência Leve", "Light Penance", "Penitencia Leve", "Pénitence Légère", "軽い贖罪"],
  sg_c1: ["Asa Dobrada", "Folded Wing", "Ala Plegada", "Aile Repliée", "たたんだ翼"],
  sg_c2: ["Passo Sem Peso", "Weightless Step", "Paso Sin Peso", "Pas Sans Poids", "重さのない足取り"],
  sg_c3: ["Voo Curto", "Short Flight", "Vuelo Corto", "Vol Court", "短い飛翔"],
  sg_d1: ["Cumprimento Firme", "Firm Greeting", "Saludo Firme", "Salut Ferme", "堅い挨拶"],
  sg_d2: ["Olhar de Juiz", "Judge’s Gaze", "Mirada de Juez", "Regard de Juge", "裁きのまなざし"],
  sg_d3: ["Perdão que Dói", "Forgiveness that Hurts", "Perdón que Duele", "Pardon qui Fait Mal", "痛みを伴う赦し"],
  sg_f1: ["Equilíbrio", "Balance", "Equilibrio", "Équilibre", "均衡"],
  sg_f2: ["Irmão Laranja", "Orange Brother", "Hermano Naranja", "Frère Orange", "オレンジの兄弟"],
  sg_f3: ["Irmão Sombrio", "Dark Brother", "Hermano Sombrío", "Frère Sombre", "闇の兄弟"],
  sg_f4: ["O Peso da Luz", "The Weight of Light", "El Peso de la Luz", "Le Poids de la Lumière", "光の重み"],
  // SAHUR EVIL (coroa de brasa)
  se_a1: ["Faísca de Vilão", "Villain’s Spark", "Chispa de Villano", "Étincelle de Méchant", "悪役の火花"],
  se_a2: ["Calor que Fica", "Lingering Heat", "Calor que se Queda", "Chaleur qui Reste", "消えない熱"],
  se_a3: ["Incêndio de Plantão", "On-Call Blaze", "Incendio de Guardia", "Incendie de Garde", "待機中の大火"],
  se_b1: ["Soco de Rei", "King’s Punch", "Puñetazo de Rey", "Poing de Roi", "王の拳"],
  se_b2: ["Mira de Coroa", "Crown Aim", "Puntería de Corona", "Visée de Couronne", "王冠の狙い"],
  se_b3: ["Decreto Cruel", "Cruel Decree", "Decreto Cruel", "Décret Cruel", "残酷な勅令"],
  se_c1: ["Capa de Cinza", "Ash Cape", "Capa de Ceniza", "Cape de Cendre", "灰のマント"],
  se_c2: ["Trono Firme", "Steady Throne", "Trono Firme", "Trône Ferme", "揺るがぬ玉座"],
  se_c3: ["Pele de Cinzas", "Ashen Skin", "Piel de Cenizas", "Peau de Cendres", "灰の肌"],
  se_d1: ["Pavio Curto", "Short Fuse", "Mecha Corta", "Mèche Courte", "短い導火線"],
  se_d2: ["Raiva Boa", "Good Rage", "Rabia Buena", "Bonne Rage", "良い怒り"],
  se_d3: ["Fuga de Vilão", "Villain’s Exit", "Salida de Villano", "Sortie de Méchant", "悪役の退場"],
  se_f1: ["Reino de Brasa", "Ember Kingdom", "Reino de Brasa", "Royaume de Braise", "燠火の王国"],
  se_f2: ["Rei Sozinho", "Lonely King", "Rey Solitario", "Roi Solitaire", "孤独の王"],
  se_f3: ["Irmão do Meio", "Middle Brother", "Hermano del Medio", "Frère du Milieu", "真ん中の兄弟"],
  se_f4: ["Coroa de Brasa", "Crown of Embers", "Corona de Brasa", "Couronne de Braise", "燠火の王冠"],
  // KUROSHIO (o ninja das marés)
  po_a1: ["Maré Enchendo", "Rising Tide", "Marea Subiendo", "Marée Montante", "満ちる潮"],
  po_a2: ["Escudo de Espuma", "Foam Shield", "Escudo de Espuma", "Bouclier d’Écume", "泡の盾"],
  po_a3: ["Maré Cheia", "Full Tide", "Marea Llena", "Marée Pleine", "満潮"],
  po_b1: ["Golpe de Kunai", "Kunai Strike", "Golpe de Kunai", "Coup de Kunai", "苦無の一撃"],
  po_b2: ["Mira Abissal", "Abyssal Aim", "Puntería Abisal", "Visée Abyssale", "深淵の狙い"],
  po_b3: ["Fúria das Ondas", "Fury of the Waves", "Furia de las Olas", "Fureur des Vagues", "波の怒り"],
  po_c1: ["Coração de Coral", "Coral Heart", "Corazón de Coral", "Cœur de Corail", "珊瑚の心"],
  po_c2: ["Armadura de Escamas", "Scale Armor", "Armadura de Escamas", "Armure d’Écailles", "鱗の鎧"],
  po_c3: ["Pele de Abismo", "Abyss Skin", "Piel de Abismo", "Peau d’Abysse", "深海の肌"],
  po_d1: ["Nado Veloz", "Swift Swim", "Nado Veloz", "Nage Rapide", "速い泳ぎ"],
  po_d2: ["Correnteza", "Current", "Corriente", "Courant", "海流"],
  po_d3: ["Cura da Maré", "Tide Healing", "Sanación de la Marea", "Soin de la Marée", "潮の癒やし"],
  po_f1: ["Bandana de Pérolas", "Pearl Headband", "Bandana de Perlas", "Bandeau de Perles", "真珠の鉢巻"],
  po_f2: ["Toca do Abismo", "Abyss Den", "Guarida del Abismo", "Repaire de l’Abysse", "深淵の隠れ家"],
  po_f3: ["Mestre das Correntes", "Master of Currents", "Maestro de las Corrientes", "Maître des Courants", "海流の師"],
  po_f4: ["Corrente Negra", "Black Current", "Corriente Negra", "Courant Noir", "黒潮の奔流"],
};

const BRANCHES: Record<string, Five[]> = {
  dogge: [
    ['BRASA', 'EMBER', 'BRASA', 'BRAISE', '残り火'],
    ['GUARDIÃO', 'GUARDIAN', 'GUARDIÁN', 'GARDIEN', '守護'],
    ['FEROZ', 'FIERCE', 'FEROZ', 'FÉROCE', '猛獣'],
    ['FÔLEGO', 'STAMINA', 'ALIENTO', 'SOUFFLE', 'スタミナ'],
    ['PRESA', 'FANG', 'COLMILLO', 'CROC', '牙'],
    ['LENDA', 'LEGEND', 'LEYENDA', 'LÉGENDE', '伝説'],
  ],
  gadigago: [
    ['MIRA', 'AIM', 'PUNTERÍA', 'VISÉE', '狙い'],
    ['COMBO', 'COMBO', 'COMBO', 'COMBO', 'コンボ'],
    ['RITMO', 'RHYTHM', 'RITMO', 'RYTHME', 'リズム'],
    ['ORGULHO', 'PRIDE', 'ORGULLO', 'FIERTÉ', '誇り'],
    ['', '', '', '', ''],
    ['PODERES E SUPREMA', 'POWERS & SUPREME', 'PODERES Y SUPREMA', 'POUVOIRS ET SUPRÊME', '特殊技と究極技'],
  ],
  orc: [
    ['FORÇA', 'STRENGTH', 'FUERZA', 'FORCE', '力'],
    ['COURAÇA', 'ARMOR', 'CORAZA', 'CUIRASSE', '鎧'],
    ['VIGOR', 'VIGOR', 'VIGOR', 'VIGUEUR', '活力'],
    ['TEIMOSIA', 'STUBBORNNESS', 'TERQUEDAD', 'ENTÊTEMENT', '頑固'],
    ['', '', '', '', ''],
    ['PODERES E SUPREMA', 'POWERS & SUPREME', 'PODERES Y SUPREMA', 'POUVOIRS ET SUPRÊME', '特殊技と究極技'],
  ],
  soldier: [
    ["ESCUDO", "SHIELD", "ESCUDO", "BOUCLIER", "盾"],
    ["PERÍCIA", "EXPERTISE", "PERICIA", "EXPERTISE", "鑑定"],
    ["MARCHA", "MARCH", "MARCHA", "MARCHE", "行軍"],
    ["HONRA", "HONOR", "HONOR", "HONNEUR", "名誉"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  dogking: [
    ["UIVO", "HOWL", "AULLIDO", "HURLEMENT", "遠吠え"],
    ["REALEZA", "ROYALTY", "REALEZA", "ROYAUTÉ", "王権"],
    ["MATILHA", "PACK", "MANADA", "MEUTE", "群れ"],
    ["BANQUETE", "FEAST", "BANQUETE", "FESTIN", "宴"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  tank: [
    ["MURALHA", "WALL", "MURALLA", "MURAILLE", "城壁"],
    ["BRASA", "EMBER", "BRASA", "BRAISE", "熾火"],
    ["VIGÍLIA", "VIGIL", "VIGILIA", "VEILLE", "不寝番"],
    ["FORJA", "FORGE", "FORJA", "FORGE", "鍛冶"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  ninja: [
    ["LÂMINA", "BLADE", "HOJA", "LAME", "刃"],
    ["SOMBRA", "SHADOW", "SOMBRA", "OMBRE", "影"],
    ["FURTO", "THEFT", "HURTO", "VOL", "窃盗"],
    ["SILÊNCIO", "SILENCE", "SILENCIO", "SILENCE", "静寂"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  mystic: [
    ["LIVRO", "BOOK", "LIBRO", "LIVRE", "書物"],
    ["ECO", "ECHO", "ECO", "ÉCHO", "木霊"],
    ["PEDRA", "STONE", "PIEDRA", "PIERRE", "石"],
    ["CHÁ", "TEA", "TÉ", "THÉ", "茶"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  green_dragon: [
    ["RAIZ", "ROOT", "RAÍZ", "RACINE", "根"],
    ["SEIVA", "SAP", "SAVIA", "SÈVE", "樹液"],
    ["ESPINHO", "THORN", "ESPINA", "ÉPINE", "棘"],
    ["FOLHA", "LEAF", "HOJA", "FEUILLE", "葉"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  ice_dragon: [
    ["NEVE", "SNOW", "NIEVE", "NEIGE", "雪"],
    ["GELO", "ICE", "HIELO", "GLACE", "氷"],
    ["CUME", "SUMMIT", "CIMA", "SOMMET", "山頂"],
    ["TRILHA", "TRAIL", "SENDERO", "SENTIER", "山道"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  shadow_dragon: [
    ["SOMBRA", "SHADOW", "SOMBRA", "OMBRE", "影"],
    ["FESTA", "PARTY", "FIESTA", "FÊTE", "宴"],
    ["LANTERNA", "LANTERN", "LINTERNA", "LANTERNE", "提灯"],
    ["COROA", "CROWN", "CORONA", "COURONNE", "王冠"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  troll_face: [
    ["PEGADINHA", "PRANK", "BROMA", "FARCE", "いたずら"],
    ["FICHAS", "CHIPS", "FICHAS", "JETONS", "チップ"],
    ["ÁLIBI", "ALIBI", "COARTADA", "ALIBI", "アリバイ"],
    ["CASA", "HOUSE", "CASA", "MAISON", "胴元"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  cara_tranquilo: [
    ["CALMA", "CALM", "CALMA", "CALME", "静けさ"],
    ["SONECA", "NAP", "SIESTA", "SIESTE", "昼寝"],
    ["SILÊNCIO", "SILENCE", "SILENCIO", "SILENCE", "静寂"],
    ["PAUSA", "PAUSE", "PAUSA", "PAUSE", "一休み"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  sahur: [
    ["BATIDA", "BEAT", "GOLPE", "BATTEMENT", "ビート"],
    ["FESTA", "PARTY", "FIESTA", "FÊTE", "宴"],
    ["TAMBOR", "DRUM", "TAMBOR", "TAMBOUR", "太鼓"],
    ["FÔLEGO", "BREATH", "ALIENTO", "SOUFFLE", "スタミナ"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  sahur_god: [
    ["LUZ", "LIGHT", "LUZ", "LUMIÈRE", "光"],
    ["HALO", "HALO", "HALO", "HALO", "光輪"],
    ["ASAS", "WINGS", "ALAS", "AILES", "翼"],
    ["JUÍZO", "JUDGMENT", "JUICIO", "JUGEMENT", "裁き"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  sahur_evil: [
    ["BRASA", "EMBER", "BRASA", "BRAISE", "燠火"],
    ["COROA", "CROWN", "CORONA", "COURONNE", "王冠"],
    ["CINZA", "ASH", "CENIZA", "CENDRE", "灰"],
    ["FÚRIA", "RAGE", "FURIA", "FUREUR", "怒り"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
  poseidon: [
    ["MARÉ", "TIDE", "MAREA", "MARÉE", "潮"],
    ["KUNAI", "KUNAI", "KUNAI", "KUNAI", "苦無"],
    ["ABISSAL", "ABYSSAL", "ABISAL", "ABYSSAL", "深淵"],
    ["CORRENTEZA", "CURRENT", "CORRIENTE", "COURANT", "海流"],
    ["", "", "", "", ""],
    ["PODERES E SUPREMA", "POWERS & SUPREME", "PODERES Y SUPREMA", "POUVOIRS ET SUPRÊME", "特殊技と究極技"],
  ],
};

const ON: Record<'flash' | 'strong' | 'ultimate', Five> = {
  flash: ['FLASH', 'FLASH', 'FLASH', 'FLASH', 'フラッシュ'],
  strong: ['FORTE', 'STRONG', 'FUERTE', 'FORT', '強攻撃'],
  ultimate: ['SUPER', 'SUPER', 'SUPER', 'SUPER', '必殺技'],
};
const AND: Five = [' e ', ' and ', ' y ', ' et ', '・'];
const STATUS: Record<'burn' | 'freeze' | 'poison' | 'stun', Five> = {
  burn: ['Queimadura', 'Burn', 'Quemadura', 'Brûlure', '火傷'],
  freeze: ['Congelamento', 'Freeze', 'Congelación', 'Gel', '凍結'],
  poison: ['Veneno', 'Poison', 'Veneno', 'Poison', '毒'],
  stun: ['Atordoamento', 'Stun', 'Aturdimiento', 'Étourdissement', '気絶'],
};

// {p} porcentagem, {n} número, {on} golpes, {st} status, {s} segundos, {m} dano crítico extra
const TPL: Record<string, Five> = {
  proc: ['{on}: {p}% de chance de causar {st} ({s} s).', '{on}: {p}% chance to inflict {st} ({s} s).', '{on}: {p}% de probabilidad de causar {st} ({s} s).', '{on} : {p} % de chance d’infliger {st} ({s} s).', '{on}：{p}%の確率で{st}（{s}秒）。'],
  procAlways: ['{on}: sempre causa {st} ({s} s).', '{on}: always inflicts {st} ({s} s).', '{on}: siempre causa {st} ({s} s).', '{on} : inflige toujours {st} ({s} s).', '{on}：必ず{st}（{s}秒）。'],
  dmg: ['+{p}% de dano em todos os golpes.', '+{p}% damage on all attacks.', '+{p}% de daño en todos los golpes.', '+{p} % de dégâts sur tous les coups.', '全ての攻撃のダメージ+{p}%。'],
  flashdmg: ['+{p}% de dano no FLASH.', '+{p}% damage on FLASH.', '+{p}% de daño en FLASH.', '+{p} % de dégâts sur FLASH.', 'フラッシュのダメージ+{p}%。'],
  strongdmg: ['+{p}% de dano no FORTE.', '+{p}% damage on STRONG.', '+{p}% de daño en FUERTE.', '+{p} % de dégâts sur FORT.', '強攻撃のダメージ+{p}%。'],
  ultdmg: ['+{p}% de dano no SUPER.', '+{p}% damage on SUPER.', '+{p}% de daño en SUPER.', '+{p} % de dégâts sur SUPER.', '必殺技のダメージ+{p}%。'],
  taken: ['Recebe {p}% menos dano.', 'Take {p}% less damage.', 'Recibes {p}% menos daño.', 'Subit {p} % de dégâts en moins.', '受けるダメージ-{p}%。'],
  health: ['+{n} de vida máxima.', '+{n} max health.', '+{n} de vida máxima.', '+{n} de vie max.', '最大HP+{n}。'],
  speed: ['+{p}% de velocidade.', '+{p}% speed.', '+{p}% de velocidad.', '+{p} % de vitesse.', '速度+{p}%。'],
  shieldCost: ['O escudo gasta {p}% menos energia.', 'Shield costs {p}% less energy.', 'El escudo gasta {p}% menos energía.', 'Le bouclier coûte {p} % d’énergie en moins.', 'シールドの消費エネルギー-{p}%。'],
  energyGain: ['+{p}% de energia ao acertar golpes.', '+{p}% energy gained when hitting.', '+{p}% de energía al acertar golpes.', '+{p} % d’énergie en frappant.', '攻撃時のエネルギー獲得+{p}%。'],
  dashCd: ['A recarga do dash cai {p}%.', 'Dash cooldown reduced by {p}%.', 'La recarga del dash baja un {p}%.', 'Le délai du dash baisse de {p} %.', 'ダッシュの待ち時間-{p}%。'],
  statusChance: ['+{p}% de chance de causar status.', '+{p}% status chance.', '+{p}% de probabilidad de estados.', '+{p} % de chance de statut.', '状態異常の確率+{p}%。'],
  resist: ['Status duram {p}% menos em você.', 'Status effects last {p}% shorter on you.', 'Los estados duran {p}% menos en ti.', 'Les statuts durent {p} % moins sur vous.', '自分への状態異常の時間-{p}%。'],
  regen: ['Recupera {n} de vida por segundo.', 'Recover {n} health per second.', 'Recuperas {n} de vida por segundo.', 'Récupère {n} de vie par seconde.', '毎秒HPを{n}回復。'],
  critChance: ['+{p}% de chance de golpe crítico (+75% de dano).', '+{p}% critical hit chance (+75% damage).', '+{p}% de probabilidad de crítico (+75% de daño).', '+{p} % de chance de coup critique (+75 % de dégâts).', 'クリティカル率+{p}%（ダメージ+75%）。'],
  critMult: ['+{m}% de dano nos golpes críticos.', '+{m}% damage on critical hits.', '+{m}% de daño en golpes críticos.', '+{m} % de dégâts sur les coups critiques.', 'クリティカルのダメージ+{m}%。'],
  lifesteal: ['Recupera {p}% do dano causado como vida.', 'Heal {p}% of the damage you deal.', 'Recuperas {p}% del daño causado como vida.', 'Récupère {p} % des dégâts infligés en vie.', '与えたダメージの{p}%をHPで回復。'],
  statusDmg: ['+{p}% de dano em alvos com status.', '+{p}% damage to targets with a status effect.', '+{p}% de daño a objetivos con estado.', '+{p} % de dégâts sur les cibles sous statut.', '状態異常の相手へのダメージ+{p}%。'],
  startEnergy: ['Cada round começa com +{n} de energia.', 'Each round starts with +{n} energy.', 'Cada asalto empieza con +{n} de energía.', 'Chaque round commence avec +{n} d’énergie.', '各ラウンド開始時のエネルギー+{n}。'],
};

function fill(tpl: string, vars: Record<string, string | number>, lang: Lang): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = vars[k];
    const s = String(v);
    return lang === 'pt' || lang === 'es' || lang === 'fr' ? s.replace('.', ',') : s;
  });
}

const pct = (mult: number) => Math.round((mult - 1) * 100);
const less = (mult: number) => Math.round((1 - mult) * 100);
const secs = (ms: number) => String(Math.round(ms / 100) / 10);

function effectText(e: SkillEffect, lang: Lang): string {
  const T = (k: string, vars: Record<string, string | number>) => fill(pick(TPL[k], lang), vars, lang);
  switch (e.t) {
    case 'proc': {
      const on = e.on.map((a) => pick(ON[a], lang)).join(pick(AND, lang));
      const st = pick(STATUS[e.kind], lang);
      return e.chance >= 1 ? T('procAlways', { on, st, s: secs(e.ms) }) : T('proc', { on, st, p: Math.round(e.chance * 100), s: secs(e.ms) });
    }
    case 'dmg': return T('dmg', { p: pct(e.mult) });
    case 'flashdmg': return T('flashdmg', { p: pct(e.mult) });
    case 'strongdmg': return T('strongdmg', { p: pct(e.mult) });
    case 'ultdmg': return T('ultdmg', { p: pct(e.mult) });
    case 'taken': return T('taken', { p: less(e.mult) });
    case 'health': return T('health', { n: e.add });
    case 'speed': return T('speed', { p: pct(e.mult) });
    case 'shieldCost': return T('shieldCost', { p: less(e.mult) });
    case 'energyGain': return T('energyGain', { p: pct(e.mult) });
    case 'dashCd': return T('dashCd', { p: less(e.mult) });
    case 'statusChance': return T('statusChance', { p: pct(e.mult) });
    case 'resist': return T('resist', { p: less(e.mult) });
    case 'regen': return T('regen', { n: e.perSec });
    case 'crit': {
      const parts: string[] = [];
      if (e.chance > 0) parts.push(T('critChance', { p: Math.round(e.chance * 100) }));
      if (e.mult) parts.push(T('critMult', { m: Math.round(e.mult * 100) }));
      return parts.join(' ');
    }
    case 'lifesteal': return T('lifesteal', { p: Math.round(e.pct * 100) });
    case 'statusDmg': return T('statusDmg', { p: pct(e.mult) });
    case 'startEnergy': return T('startEnergy', { n: e.add });
    case 'supreme': return SUPREMES[e.id] ? pick(SUPREMES[e.id].desc, lang) : '';
  }
}

/** Nome do status / do golpe no idioma pedido (padrão: o atual). Reaproveitado pelos textos de bônus de raridade dos itens. */
export function statusLabel(kind: StatusKind, lang: Lang = getLang()): string {
  return pick(STATUS[kind], lang);
}
export function attackLabel(type: AttackType, lang: Lang = getLang()): string {
  return pick(ON[type], lang);
}

export function skillName(sk: SkillDef): string {
  const v = NAMES[sk.id];
  return v ? pick(v, getLang()) : sk.id;
}

export function skillDesc(sk: SkillDef): string {
  const lang = getLang();
  return sk.effects.map((e) => effectText(e, lang)).join(' ');
}

export function branchName(characterId: string, branch: number): string {
  const list = BRANCHES[characterId] ?? BRANCHES.dogge;
  return pick(list[branch], getLang());
}
