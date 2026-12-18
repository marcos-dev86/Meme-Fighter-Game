import { getLang } from '@/game/i18n/i18n';
import type { Lang } from '@/game/i18n/translations';

/**
 * Descrições de origem dos produtos das lojas (a "história" do item), nos 5 idiomas.
 * Aparecem só na ficha do produto, ao tocar nele na loja. Os números (efeitos, peso, preço) NÃO ficam aqui:
 * saem das definições reais do item (ver shopEffects.ts), para o texto nunca divergir do que o jogo aplica.
 * Item sem texto aqui cai na descrição que ele já tinha (`description`).
 */
type Five = [pt: string, en: string, es: string, fr: string, ja: string];
const LANGS: Lang[] = ['pt', 'en', 'es', 'fr', 'ja'];

export const SHOP_LORE: Record<string, Five> = {
  // ---- poções de vida
  potion_hp_s: [
    'Engarrafada pela Marina com o resto de uma receita que ela jura ser da avó. Gosto de morango, cheiro de hospital.',
    'Bottled by Marina from the leftovers of a recipe she swears is her grandmother’s. Tastes like strawberry, smells like a hospital.',
    'Embotellada por Marina con lo que sobró de una receta que jura ser de su abuela. Sabe a fresa, huele a hospital.',
    'Mise en bouteille par Marina avec les restes d’une recette qu’elle jure tenir de sa grand-mère. Goût de fraise, odeur d’hôpital.',
    'マリーナが「おばあちゃんの秘伝」だと言い張るレシピの余りを瓶に詰めたもの。味はイチゴ、においは病院。',
  ],
  health_potion: [
    'Versão reforçada da poção pequena. Dizem que o segredo é deixar a garrafa uma noite inteira sob a luz da praça.',
    'A beefed-up version of the small potion. They say the secret is leaving the bottle under the plaza light all night.',
    'Versión reforzada de la poción pequeña. Dicen que el secreto es dejar la botella una noche entera bajo la luz de la plaza.',
    'Une version renforcée de la petite potion. Le secret, paraît-il, est de laisser la bouteille toute une nuit sous la lumière de la place.',
    '小さなポーションの強化版。秘訣は、ひと晩じゅう広場の灯りの下に瓶を置くことだという。',
  ],
  potion_hp_l: [
    'Uma garrafa grande, pesada e vermelha como pôr do sol de vulcão. Quem bebe sente cada machucado pedir desculpas.',
    'A big, heavy bottle, red as a volcano sunset. Whoever drinks it feels every bruise apologize.',
    'Una botella grande, pesada y roja como un atardecer de volcán. Quien la bebe siente cómo cada moretón pide perdón.',
    'Une grande bouteille lourde, rouge comme un coucher de soleil sur un volcan. Celui qui la boit sent chaque bleu s’excuser.',
    '火山の夕焼けのように赤い、大きくて重い瓶。飲むと、すべての傷が謝りだすような気分になる。',
  ],
  // ---- poções de energia
  potion_en_s: [
    'Amarelinha e borbulhante. O Zeca garante que foi a primeira coisa que ele pescou e que não era peixe.',
    'Yellow and fizzy. Zeca swears it was the first thing he ever fished up that wasn’t a fish.',
    'Amarillita y burbujeante. Zeca asegura que fue lo primero que pescó que no era un pez.',
    'Jaunâtre et pétillante. Zeca jure que c’est la première chose qu’il ait pêchée qui n’était pas un poisson.',
    '黄色くて泡立つ飲み物。ゼカいわく、魚じゃないものを初めて釣り上げたのがこれだそうだ。',
  ],
  energy_shard: [
    'Feita com cristais moídos das cavernas. Faz cócegas na língua e um barulhinho de raio dentro da cabeça.',
    'Made from ground cave crystals. It tickles the tongue and makes a tiny thunder sound inside your head.',
    'Hecha con cristales molidos de las cuevas. Hace cosquillas en la lengua y un truenito dentro de la cabeza.',
    'Fabriquée avec des cristaux de grotte broyés. Elle chatouille la langue et fait un petit bruit d’orage dans la tête.',
    '洞窟の水晶を砕いて作る。舌がくすぐったくなり、頭の中で小さな雷が鳴る。',
  ],
  potion_en_l: [
    'A garrafa que o Maximilian guarda embaixo do balcão. Ele diz que é para emergências. Ninguém sabe qual emergência.',
    'The bottle Maximilian keeps under the counter. He says it’s for emergencies. Nobody knows which emergency.',
    'La botella que Maximilian guarda bajo el mostrador. Dice que es para emergencias. Nadie sabe cuál emergencia.',
    'La bouteille que Maximilian garde sous le comptoir. Il dit que c’est pour les urgences. Personne ne sait lesquelles.',
    'マクシミリアンがカウンターの下にしまっている瓶。「緊急用」らしいが、どんな緊急かは誰も知らない。',
  ],
  // ---- poções de buff
  energizante: [
    'Receita de um corredor aposentado: cafeína, mel e uma pitada de teimosia. Dá vontade de correr até o fim do mapa.',
    'A retired runner’s recipe: caffeine, honey and a pinch of stubbornness. Makes you want to run to the edge of the map.',
    'Receta de un corredor retirado: cafeína, miel y una pizca de terquedad. Dan ganas de correr hasta el fin del mapa.',
    'La recette d’un coureur à la retraite : caféine, miel et une pincée d’entêtement. Elle donne envie de courir jusqu’au bout de la carte.',
    '引退したランナーのレシピ。カフェインとハチミツ、それに頑固さをひとつまみ。マップの端まで走りたくなる。',
  ],
  potion_guard: [
    'Roxa e grossa, com gosto de casca de árvore velha. Os guardas da Legião Cinzenta bebem escondido antes do turno.',
    'Purple and thick, tastes like old tree bark. The Gray Legion guards drink it in secret before their shift.',
    'Morada y espesa, con sabor a corteza de árbol viejo. Los guardias de la Legión Gris la beben a escondidas antes del turno.',
    'Violette et épaisse, avec un goût d’écorce de vieil arbre. Les gardes de la Légion Grise en boivent en cachette avant leur service.',
    '紫色でとろりとしていて、古い木の皮の味がする。灰色の軍団の衛兵は、当番の前にこっそり飲んでいる。',
  ],
  power_brew: [
    'Nasceu de um erro: o Maximilian derrubou pimenta numa poção de guarda. A explosão foi pequena. A fúria, não.',
    'Born from a mistake: Maximilian dropped chili into a guard potion. The explosion was small. The fury was not.',
    'Nació de un error: Maximilian dejó caer pimienta en una poción de guardia. La explosión fue pequeña. La furia, no.',
    'Née d’une erreur : Maximilian a laissé tomber du piment dans une potion de garde. L’explosion fut petite. La fureur, non.',
    '失敗から生まれた一品。マクシミリアンがガードポーションに唐辛子を落としてしまった。爆発は小さかったが、怒りは小さくなかった。',
  ],
  // ---- comidas
  strawberry: [
    'Colhida de manhã nos canteiros da Marina. Dura pouco na bolsa e menos ainda na mão de quem está com fome.',
    'Picked in the morning from Marina’s garden beds. It doesn’t last long in a bag, and even less in a hungry hand.',
    'Recogida por la mañana en los canteros de Marina. Dura poco en la bolsa y menos aún en la mano de quien tiene hambre.',
    'Cueillie le matin dans les carrés de Marina. Elle tient peu dans un sac, et encore moins dans la main d’un affamé.',
    '朝、マリーナの畑で摘んだもの。バッグの中ではもたないし、おなかの空いた人の手の中ではもっともたない。',
  ],
  milk: [
    'Leite fresquinho de uma vaca que, segundo a Marina, tem opinião sobre todo mundo que passa pela praça.',
    'Fresh milk from a cow that, according to Marina, has an opinion about everyone who walks through the plaza.',
    'Leche fresquita de una vaca que, según Marina, tiene opinión sobre todo el que pasa por la plaza.',
    'Du lait bien frais d’une vache qui, d’après Marina, a un avis sur tous ceux qui traversent la place.',
    'できたての牛乳。マリーナによると、この牛は広場を通る人全員に意見があるらしい。',
  ],
  bread: [
    'Assado todo dia antes de o sol nascer. A casca estala, o miolo é macio e a fila da padaria nunca acaba.',
    'Baked every day before sunrise. The crust crackles, the inside is soft and the bakery line never ends.',
    'Horneado todos los días antes de que salga el sol. La corteza cruje, la miga es suave y la fila de la panadería nunca acaba.',
    'Cuit chaque jour avant le lever du soleil. La croûte craque, la mie est moelleuse et la file de la boulangerie ne finit jamais.',
    '毎日、夜明け前に焼き上げる。皮はパリッと、中はふんわり。パン屋の行列は終わらない。',
  ],
  drumstick: [
    'Uma coxa grande, dourada e suspeitamente perfeita. O cheiro atravessa a praça e convence até os mais teimosos.',
    'A big, golden and suspiciously perfect drumstick. The smell crosses the plaza and convinces even the most stubborn.',
    'Un muslo grande, dorado y sospechosamente perfecto. El olor cruza la plaza y convence hasta a los más tercos.',
    'Une grosse cuisse dorée et suspectement parfaite. L’odeur traverse la place et convainc même les plus têtus.',
    '大きくて黄金色で、怪しいほど完璧なチキン。香りは広場を横切り、頑固者さえ説得してしまう。',
  ],
  banana: [
    'A fruta oficial dos Meme Fighters. Ninguém lembra por quê, mas toda lenda começa com uma banana.',
    'The official fruit of the Meme Fighters. Nobody remembers why, but every legend starts with a banana.',
    'La fruta oficial de los Meme Fighters. Nadie recuerda por qué, pero toda leyenda empieza con una banana.',
    'Le fruit officiel des Meme Fighters. Personne ne se souvient pourquoi, mais toute légende commence par une banane.',
    'ミームファイターの公式フルーツ。理由は誰も覚えていないが、伝説はいつもバナナから始まる。',
  ],
  mushroom: [
    'Cresce na sombra da floresta e brilha só de leve. Quem come jura ouvir a mata cochichando segredos.',
    'Grows in the forest shade and glows only faintly. Whoever eats it swears they hear the woods whispering secrets.',
    'Crece en la sombra del bosque y brilla apenas. Quien lo come jura oír al monte susurrando secretos.',
    'Il pousse à l’ombre de la forêt et brille à peine. Celui qui en mange jure entendre les bois chuchoter des secrets.',
    '森の日陰に生え、ほのかに光る。食べた人は、森がひそひそ話をしていると言い張る。',
  ],
  chocolate: [
    'Barra amarga, escura e cara. A Dona Iracema diz que só se come um quadradinho por vez. Ninguém obedece.',
    'A bitter, dark and expensive bar. Mrs. Iracema says you should eat one little square at a time. Nobody obeys.',
    'Barra amarga, oscura y cara. Doña Iracema dice que se come un cuadradito por vez. Nadie obedece.',
    'Une tablette amère, sombre et chère. Madame Iracema dit qu’on ne mange qu’un carré à la fois. Personne n’obéit.',
    'ほろ苦くて黒くて、お高いチョコ。イラセマさんは「一度に一かけだけ」と言うが、誰も守らない。',
  ],
  honey: [
    'Mel de abelhas que moram perto da lava. Dizem que por isso ele é quentinho, mesmo guardado na geladeira.',
    'Honey from bees that live near the lava. They say that’s why it stays warm, even in the fridge.',
    'Miel de abejas que viven cerca de la lava. Dicen que por eso sale calentito, incluso guardada en la nevera.',
    'Du miel d’abeilles qui vivent près de la lave. On dit que c’est pour ça qu’il reste tiède, même au frigo.',
    '溶岩のそばに住むミツバチのハチミツ。そのせいか、冷蔵庫に入れてもほんのり温かいと言われている。',
  ],
  chili: [
    'A pimenta mais teimosa da vila de fogo. O Brasa usa uma lasca no café e diz que só assim acorda de verdade.',
    'The most stubborn chili in the fire village. Brasa puts a sliver in his coffee and says that’s the only way he truly wakes up.',
    'El ají más terco de la aldea de fuego. Brasa le pone una astilla al café y dice que solo así se despierta de verdad.',
    'Le piment le plus têtu du village de feu. Brasa en met un copeau dans son café et dit que c’est la seule façon de vraiment se réveiller.',
    '火の村でいちばん頑固な唐辛子。ブラサはコーヒーにひとかけ入れて、「これでやっと目が覚める」と言う。',
  ],
  shield_charm: [
    'Cerejas que o Pedro Gélido jura ter achado dentro de um bloco de gelo. Estão frescas, e ninguém quer saber como.',
    'Cherries that Frosty Pedro swears he found inside a block of ice. They’re fresh, and nobody wants to know how.',
    'Cerezas que Pedro Gélido jura haber encontrado dentro de un bloque de hielo. Están frescas, y nadie quiere saber cómo.',
    'Des cerises que Pedro Glacial jure avoir trouvées dans un bloc de glace. Elles sont fraîches, et personne ne veut savoir comment.',
    '氷のペドロが「氷の塊の中から見つけた」と言い張るサクランボ。新鮮そのもので、理由は誰も聞きたがらない。',
  ],
  pumpkin: [
    'Cresceu tão dura que a Marina precisou de um machado para abrir. Boa para comer, melhor ainda para bater e aguentar.',
    'It grew so hard that Marina needed an axe to open it. Good to eat, even better to take a hit with.',
    'Creció tan dura que Marina necesitó un hacha para abrirla. Buena para comer, mejor aún para aguantar golpes.',
    'Elle a poussé si dure que Marina a eu besoin d’une hache pour l’ouvrir. Bonne à manger, meilleure encore pour encaisser.',
    'あまりに硬く育ったので、マリーナは斧で割るしかなかった。食べておいしく、殴られて耐えるのにもっといい。',
  ],
  // ---- armas e escudo
  w_dagger: [
    'Pequena, rápida e discreta. Foi esquecida num banco da praça e ninguém veio buscar.',
    'Small, quick and discreet. Someone left it on a plaza bench and nobody came back for it.',
    'Pequeña, rápida y discreta. Quedó olvidada en un banco de la plaza y nadie volvió por ella.',
    'Petite, rapide et discrète. On l’a oubliée sur un banc de la place et personne n’est revenu la chercher.',
    '小さくて素早く、目立たない短剣。広場のベンチに忘れられていて、誰も取りに来なかった。',
  ],
  w_cutlass: [
    'Lâmina curva de um pirata que se perdeu na lagoa. Ele nunca pediu de volta, só pediu um mapa.',
    'A curved blade from a pirate who got lost in the lagoon. He never asked for it back, he only asked for a map.',
    'Hoja curva de un pirata que se perdió en la laguna. Nunca la pidió de vuelta, solo pidió un mapa.',
    'La lame courbe d’un pirate qui s’est perdu dans le lagon. Il ne l’a jamais réclamée, il a seulement demandé une carte.',
    'ラグーンで迷子になった海賊の曲刀。返してくれとは一度も言わず、地図だけを頼んできた。',
  ],
  w_club: [
    'Um tronco bem escolhido, lixado com carinho. A Legião Cinzenta tem inveja e não admite.',
    'A well-chosen log, lovingly sanded. The Gray Legion is jealous and won’t admit it.',
    'Un tronco bien elegido, lijado con cariño. La Legión Gris tiene envidia y no lo admite.',
    'Un tronc bien choisi, poncé avec amour. La Légion Grise en est jalouse et ne l’avouera pas.',
    '慎重に選んだ丸太を、愛情をこめて磨いたもの。灰色の軍団はうらやましがっているが、認めようとしない。',
  ],
  w_sword: [
    'Espada reta de ferreiro de verdade. O Brasa assina todas, mas a assinatura é um desenho de chama borrado.',
    'A straight sword by a real blacksmith. Brasa signs every one, but the signature is a smudged drawing of a flame.',
    'Espada recta de herrero de verdad. Brasa firma todas, pero la firma es un dibujo borroso de una llama.',
    'Une épée droite de vrai forgeron. Brasa les signe toutes, mais la signature est un dessin de flamme tout barbouillé.',
    '本物の鍛冶屋が作った直刀。ブラサはどれにも署名するが、その署名はにじんだ炎の絵だ。',
  ],
  w_hammer: [
    'Pesado demais para pregar um prego e perfeito para convencer uma parede. Pergunte ao Rocha.',
    'Too heavy for hammering a nail and perfect for convincing a wall. Ask Rocha.',
    'Demasiado pesado para clavar un clavo y perfecto para convencer a una pared. Pregúntale a Rocha.',
    'Trop lourd pour planter un clou et parfait pour convaincre un mur. Demande à Rocha.',
    '釘を打つには重すぎるが、壁を説得するには最高のハンマー。ロチャに聞いてみるといい。',
  ],
  w_axe: [
    'O machado que abriu a primeira trilha da floresta. O cabo tem marcas de mãos que ninguém mais lembra.',
    'The axe that cut the forest’s first trail. The handle carries marks from hands nobody remembers anymore.',
    'El hacha que abrió el primer sendero del bosque. El mango guarda marcas de manos que ya nadie recuerda.',
    'La hache qui a ouvert le premier sentier de la forêt. Le manche garde la trace de mains dont plus personne ne se souvient.',
    '森に最初の小道を切り開いた斧。柄には、もう誰も覚えていない手の跡が残っている。',
  ],
  w_shield: [
    'Madeira de carvalho com um rosto de meme pintado no meio. Quem ataca fica sem jeito e erra o golpe.',
    'Oak wood with a meme face painted in the middle. Whoever attacks gets flustered and misses.',
    'Madera de roble con una cara de meme pintada en el centro. Quien ataca se desconcierta y falla el golpe.',
    'Du chêne avec un visage de meme peint au milieu. Celui qui attaque se trouble et rate son coup.',
    '中央にミームの顔が描かれたオーク材の盾。攻撃する側は気まずくなって、攻撃を外してしまう。',
  ],
  w_bomb: [
    'Bola preta com pavio curto, vendida com um aviso: "não acenda perto de si mesmo". Ainda assim, vende bem.',
    'A black ball with a short fuse, sold with a warning: “don’t light near yourself”. It still sells well.',
    'Bola negra con mecha corta, vendida con una advertencia: «no la enciendas cerca de ti». Aun así, se vende bien.',
    'Une boule noire à mèche courte, vendue avec un avertissement : « ne l’allumez pas près de vous ». Elle se vend quand même bien.',
    '導火線の短い黒い玉。「自分の近くで火をつけないこと」という注意書き付きで売られているが、よく売れる。',
  ],
  // ---- itens da noite
  moonshroom: [
    'Só abre quando a lua está alta. Brilha em azul-claro e tem gosto de sonho que a gente quase lembra.',
    'It only opens when the moon is high. It glows pale blue and tastes like a dream you almost remember.',
    'Solo se abre cuando la luna está alta. Brilla en azul claro y sabe a un sueño que casi recuerdas.',
    'Il ne s’ouvre que lorsque la lune est haute. Il brille d’un bleu pâle et a le goût d’un rêve dont on se souvient presque.',
    '月が高く昇るときだけ開く。淡い青に光り、思い出せそうで思い出せない夢の味がする。',
  ],
  moon_elixir: [
    'Destilado por um mercador que só aparece de madrugada. Quem pergunta o preço recebe um sorriso e a conta.',
    'Distilled by a merchant who only shows up at dawn. Whoever asks the price gets a smile and the bill.',
    'Destilado por un mercader que solo aparece de madrugada. A quien pregunta el precio le llega una sonrisa y la cuenta.',
    'Distillé par un marchand qui n’apparaît qu’à l’aube. Celui qui demande le prix reçoit un sourire et l’addition.',
    '明け方にしか現れない商人が蒸留したもの。値段を聞くと、笑顔と請求書が返ってくる。',
  ],
  night_brew: [
    'Fermentada na escuridão total, com um ingrediente que ninguém cita em voz alta. Faz as sombras ficarem com medo de você.',
    'Fermented in total darkness, with an ingredient nobody names out loud. It makes the shadows afraid of you.',
    'Fermentada en total oscuridad, con un ingrediente que nadie nombra en voz alta. Hace que las sombras te teman.',
    'Fermentée dans l’obscurité totale, avec un ingrédient que personne ne nomme à voix haute. Elle donne aux ombres peur de toi.',
    '真っ暗闇で発酵させた一杯。材料は、誰も声に出して言わない。影のほうが君を怖がるようになる。',
  ],
  // ---- ferramenta e colecionável
  piolet: [
    'Cabo curto, ponta de aço e muitas cicatrizes. O Pedro Gélido diz que cada arranhão é uma montanha que desistiu.',
    'Short handle, steel tip and plenty of scars. Frosty Pedro says every scratch is a mountain that gave up.',
    'Mango corto, punta de acero y muchas cicatrices. Pedro Gélido dice que cada rasguño es una montaña que se rindió.',
    'Manche court, pointe d’acier et beaucoup de cicatrices. Pedro Glacial dit que chaque éraflure est une montagne qui a abandonné.',
    '短い柄、鋼の先端、そして無数の傷。氷のペドロは「傷一つが、あきらめた山一つ」だと言う。',
  ],
  meme_token: [
    'Ficha de papelão com um rosto sorrindo de um jeito esquisito. Não vale nada e, mesmo assim, todo mundo quer uma.',
    'A cardboard token with a face smiling in a weird way. It’s worth nothing, and yet everybody wants one.',
    'Ficha de cartón con una cara que sonríe de forma rara. No vale nada y, aun así, todos quieren una.',
    'Un jeton en carton avec un visage qui sourit bizarrement. Il ne vaut rien, et pourtant tout le monde en veut un.',
    '変な笑い方をした顔が描かれた、厚紙のコイン。何の価値もないのに、みんなほしがる。',
  ],
  // ---- mergulho
  kelp_snack: [
    'Alga frita e salgada, vendida em cones de papel. As tartarugas torcem o nariz, mas os mergulhadores não largam.',
    'Fried, salty seaweed sold in paper cones. The turtles turn up their noses, but divers can’t put it down.',
    'Alga frita y salada, vendida en conos de papel. A las tortugas no les gusta, pero los buceadores no la sueltan.',
    'Des algues frites et salées vendues en cornets de papier. Les tortues font la moue, mais les plongeurs ne les lâchent pas.',
    '紙のコーンで売られている、塩味の揚げ昆布。ウミガメは鼻を鳴らすが、ダイバーは手放さない。',
  ],
  bubble_potion: [
    'Cada gole solta uma bolha que sobe devagar e estoura com cheiro de brisa marinha. Muito boa para fôlego curto.',
    'Each sip releases a bubble that rises slowly and pops with a scent of sea breeze. Great for short breaths.',
    'Cada trago suelta una burbuja que sube despacio y revienta con olor a brisa marina. Muy buena para quien tiene poco aire.',
    'Chaque gorgée libère une bulle qui monte doucement et éclate avec un parfum de brise marine. Idéale pour les souffles courts.',
    'ひと口ごとに泡が一つ、ゆっくり昇って、潮風の香りとともにはじける。息が短い人にぴったり。',
  ],
  air_flask: [
    'Ar comprimido de uma tubulação esquecida do Instrutor Pato. Ele diz que o pato "sabe respirar por todos nós".',
    'Compressed air from a forgotten pipe of Instructor Duck. He says the duck “knows how to breathe for all of us”.',
    'Aire comprimido de una tubería olvidada del Instructor Pato. Dice que el pato «sabe respirar por todos nosotros».',
    'De l’air comprimé d’un tuyau oublié du Moniteur Canard. Il dit que le canard « sait respirer pour nous tous ».',
    'ダックのインストラクターが忘れていた配管から取った圧縮空気。「ダックは、みんなの代わりに息ができる」と本人は言う。',
  ],
  // ---- armaduras
  armor_leather: [
    'Couro curtido e remendado, cheio de histórias de quem já levou tombo e levantou. Não impressiona, mas cicatriza as bobagens.',
    'Tanned, patched leather full of stories from those who fell and got back up. It doesn’t impress, but it heals the little mistakes.',
    'Cuero curtido y remendado, lleno de historias de quienes cayeron y se levantaron. No impresiona, pero cicatriza las tonterías.',
    'Un cuir tanné et rapiécé, plein d’histoires de ceux qui sont tombés et se sont relevés. Il n’impressionne pas, mais il referme les petites bêtises.',
    'なめして継ぎはぎされた革。転んでは立ち上がった人たちの物語が染みついている。見栄えはしないが、小さな失敗の傷はふさいでくれる。',
  ],
  armor_iron: [
    'Pesada, fria e teimosa. O metal "lembra" o formato do corpo e ajuda a fechar os machucados, devagar, do jeito dele.',
    'Heavy, cold and stubborn. The metal “remembers” the shape of the body and helps close wounds, slowly, in its own way.',
    'Pesada, fría y terca. El metal «recuerda» la forma del cuerpo y ayuda a cerrar las heridas, despacio, a su manera.',
    'Lourde, froide et têtue. Le métal « se souvient » de la forme du corps et aide à refermer les blessures, lentement, à sa façon.',
    '重くて冷たくて頑固な鎧。金属が体の形を「覚えて」いて、傷を自分なりにゆっくりふさいでくれる。',
  ],
  armor_snorkel: [
    'Um tubinho de respirar e uma boia em forma de pato, presente do Instrutor Pato. Não salva ninguém, mas dá uns segundos a mais.',
    'A breathing tube and a duck-shaped float, a gift from Instructor Duck. It saves nobody, but it buys a few extra seconds.',
    'Un tubito para respirar y un flotador con forma de pato, regalo del Instructor Pato. No salva a nadie, pero da unos segundos extra.',
    'Un tuba et une bouée en forme de canard, cadeau du Moniteur Canard. Il ne sauve personne, mais il offre quelques secondes de plus.',
    'ダックのインストラクターがくれた、シュノーケルとアヒル形の浮き輪。誰かを救うわけではないが、数秒の余裕をくれる。',
  ],
  armor_wetsuit: [
    'Neoprene justo com um meme estampado nas costas. Foi desenhado num guardanapo e testado numa banheira. Funciona.',
    'Snug neoprene with a meme printed on the back. It was designed on a napkin and tested in a bathtub. It works.',
    'Neopreno ajustado con un meme estampado en la espalda. Se diseñó en una servilleta y se probó en una bañera. Funciona.',
    'Une combinaison en néoprène ajustée avec un meme imprimé dans le dos. Dessinée sur une serviette en papier et testée dans une baignoire. Elle fonctionne.',
    '背中にミームがプリントされた、ぴったりのネオプレンスーツ。ナプキンの上で設計され、浴槽でテストされた。ちゃんと使える。',
  ],
  armor_arcane: [
    'Tecido com fios de luz tirados do vulcão. Esquenta nas lutas longas e, dizem, sussurra o nome de quem a veste.',
    'Woven with threads of light taken from the volcano. It warms up in long fights and, they say, whispers the name of whoever wears it.',
    'Tejido con hilos de luz sacados del volcán. Se calienta en las peleas largas y, dicen, susurra el nombre de quien la viste.',
    'Tissé avec des fils de lumière pris au volcan. Il chauffe pendant les longs combats et, dit-on, murmure le nom de celui qui le porte.',
    '火山から取った光の糸で織られている。長い戦いでは温かくなり、着る人の名前をささやくと言われている。',
  ],
  bag_arcane: [
    'Por dentro é maior do que por fora. Dizem que um mago a esqueceu na forja e que ela nunca mais ficou cheia.',
    'It’s bigger on the inside than on the outside. They say a wizard forgot it at the forge and it has never been full since.',
    'Por dentro es más grande que por fuera. Dicen que un mago la olvidó en la forja y que nunca más se llenó.',
    'Elle est plus grande à l’intérieur qu’à l’extérieur. On dit qu’un mage l’a oubliée à la forge et qu’elle n’a plus jamais été pleine.',
    '中は外より広い。魔法使いが鍛冶場に忘れていったそうで、それ以来いっぱいになったことがないという。',
  ],
  pack: [
    'Um saquinho de moedas que o câmbio da praça entrega a quem traz diamantes. O cambista conta duas vezes e sorri nas duas.',
    'A little bag of coins the plaza exchange hands over to anyone who brings diamonds. The teller counts twice and smiles both times.',
    'Una bolsita de monedas que el cambio de la plaza entrega a quien trae diamantes. El cambista cuenta dos veces y sonríe en las dos.',
    'Un petit sac de pièces que le bureau de change de la place remet à qui apporte des diamants. Le changeur compte deux fois et sourit les deux fois.',
    'ダイヤを持ってきた人に、広場の両替所が渡すコイン袋。両替商は二度数えて、二度とも笑う。',
  ],
  // ---- mochilas
  bag_leather: [
    'Costurada à mão pela Dona Iracema, com tantos bolsos que ela mesma já esqueceu onde guardou a agulha.',
    'Hand-stitched by Mrs. Iracema, with so many pockets that even she has forgotten where she put her needle.',
    'Cosida a mano por Doña Iracema, con tantos bolsillos que ella misma olvidó dónde guardó la aguja.',
    'Cousu main par Madame Iracema, avec tant de poches qu’elle a elle-même oublié où elle avait rangé son aiguille.',
    'イラセマさんが手縫いした鞄。ポケットが多すぎて、本人でさえ針をどこにしまったか忘れている。',
  ],
  bag_explorer: [
    'Leve, cheia de alças e bolsos escondidos. Pertenceu a alguém que conhecia cada atalho do mapa e nunca contou a ninguém.',
    'Light, full of straps and hidden pockets. It belonged to someone who knew every shortcut on the map and never told anybody.',
    'Ligera, llena de correas y bolsillos escondidos. Perteneció a alguien que conocía cada atajo del mapa y nunca se lo contó a nadie.',
    'Légère, pleine de sangles et de poches cachées. Elle appartenait à quelqu’un qui connaissait chaque raccourci de la carte et ne l’a jamais dit à personne.',
    'ベルトと隠しポケットだらけの軽いバッグ。マップの近道をすべて知っていたのに、誰にも教えなかった人の持ち物だった。',
  ],
};

/** Descrição de origem do produto, no idioma atual; sem texto próprio devolve `fallback` (a descrição que o item já tinha). */
export function shopLore(id: string, fallback = '', lang: Lang = getLang()): string {
  const v = SHOP_LORE[id];
  return v ? v[LANGS.indexOf(lang)] : fallback;
}
