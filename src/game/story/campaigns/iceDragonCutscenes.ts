import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do DRAGÃO DE GELO (código, sem vídeo). O protagonista usa `me('ice_dragon', ...)` e fala como {player}.
 * O Sahur Evil = `fig('sahur_evil')`, o Troll Face = `fig('troll_face')`, o Gadigago = `fig('gadigago')`. Helga, Rocha, Pedro Gélido
 * e o Sigma Boy falam só por nome. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const HELGA = L('Helga', 'Helga', 'Helga', 'Helga', 'ヘルガ');
const PEDRO = L('Pedro Gélido', 'Pedro Gélido', 'Pedro Gélido', 'Pedro Gélido', 'ペドロ・ジェリド');
const SIGMA = L('Sigma Boy', 'Sigma Boy', 'Sigma Boy', 'Sigma Boy', 'シグマボーイ');
const SAHUR = L('Sahur Evil', 'Sahur Evil', 'Sahur Evil', 'Sahur Evil', 'サフール・イービル');

/** Ato 1: o inverno solitário no cume. */
const C1: CodeCutscene = {
  id: 'ic_c1_inverno',
  characterId: 'ice_dragon',
  music: 'mountain_pass',
  ambient: 'wind',
  beats: [
    card('stage6', [me('ice_dragon', 0.34, { pose: 'idle' })], L('INVERNO SOLITÁRIO', 'LONELY WINTER', 'INVIERNO SOLITARIO', 'HIVER SOLITAIRE', 'ひとりぼっちの冬'), L('Uma neve que amolece sem explicação', 'Snow that softens without explanation', 'Una nieve que se ablanda sin explicación', 'Une neige qui ramollit sans explication', '理由もなく緩んでいく雪')),
    say('stage6', [me('ice_dragon', 0.34, { pose: 'idle' })], P, L('A neve virou pudim e eu ainda não sei dizer "me ajude". Sempre achei a solidão um jeito educado de proteger os outros do frio. Agora o frio é que precisa de proteção.', 'The snow turned to pudding and I still cannot say "help me". I always thought solitude was a polite way to shield others from the cold. Now the cold itself needs shielding.', 'La nieve se volvió pudín y aún no sé decir "ayúdame". Siempre pensé que la soledad era una forma educada de proteger a otros del frío. Ahora es el frío quien necesita protección.', 'La neige est devenue du flan et je ne sais toujours pas dire « aide-moi ». J’ai toujours cru que la solitude était une façon polie de protéger les autres du froid. Maintenant, c’est le froid qui a besoin d’être protégé.', '雪はプリンのようになったのに、まだ「助けて」と言えない。孤独は他人を寒さから守る礼儀だと思っていた。今は寒さのほうが守られる必要がある。')),
    say('stage6', [me('ice_dragon', 0.34)], HELGA, L('Eu subo todo dia, dragão, e sei que você nos observa de longe. Se quiser ajuda, é só descer. Pedir ajuda não derrete ninguém.', 'I climb every day, dragon, and I know you watch us from afar. If you want help, just come down. Asking for help melts no one.', 'Subo todos los días, dragón, y sé que nos observas de lejos. Si quieres ayuda, solo baja. Pedir ayuda no derrite a nadie.', 'Je monte chaque jour, dragon, et je sais que tu nous observes de loin. Si tu veux de l’aide, descends. Demander de l’aide ne fait fondre personne.', '毎日登っているわ、ドラゴン。あなたが遠くから見ていることも知ってる。助けが欲しければ降りてくるだけでいい。助けを求めても誰も溶けない。')),
    card('stage6', [me('ice_dragon', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4400) })], L('A PRIMEIRA DESCIDA', 'THE FIRST DESCENT', 'EL PRIMER DESCENSO', 'LA PREMIÈRE DESCENTE', '初めての下山'), L('Um dragão de poucas palavras aprende a pedir', 'A dragon of few words learns to ask', 'Un dragón de pocas palabras aprende a pedir', 'Un dragon de peu de mots apprend à demander', '口数の少ないドラゴンが頼ることを学ぶ')),
  ],
};

/** Ato 2: o primeiro degelo, na praça. */
const C2: CodeCutscene = {
  id: 'ic_c2_degelo',
  characterId: 'ice_dragon',
  music: 'comic_hero',
  beats: [
    card('stage2_dusk', [me('ice_dragon', 0.34, { pose: 'idle' })], L('PRIMEIRO DEGELO', 'FIRST THAW', 'PRIMER DESHIELO', 'PREMIER DÉGEL', '最初の雪解け'), L('Um sorvete, um sol e uma gota que cai da asa', 'An ice cream, a sun and a drop falling from the wing', 'Un helado, un sol y una gota que cae del ala', 'Une glace, un soleil et une goutte qui tombe de l’aile', 'アイス、太陽、そして翼から落ちる一滴')),
    say('stage2_dusk', [me('ice_dragon', 0.34)], P, L('O sorvete derrete e ninguém chora. Interessante. Se eu derreter um pouco, será que continuo sendo eu? Preciso testar isso com cuidado e sem plateia.', 'The ice cream melts and nobody cries. Interesting. If I melt a little, will I still be me? I need to test that carefully and without an audience.', 'El helado se derrite y nadie llora. Interesante. Si me derrito un poco, ¿seguiré siendo yo? Necesito probarlo con cuidado y sin público.', 'La glace fond et personne ne pleure. Intéressant. Si je fonds un peu, resterai-je moi ? Je dois tester ça avec soin et sans public.', 'アイスは溶けても誰も泣かない。興味深い。少し溶けても私は私のままだろうか。観客なしで慎重に試さなくては。')),
    say('stage2_dusk', [me('ice_dragon', 0.34, { pose: 'idle' }), fig('gadigago', 0.72, { flip: true })], L('Gadigago', 'Gadigago', 'Gadigago', 'Gadigago', 'ガディゴゴ'), L('Um dragão de gelo na praça! Eu serei o primeiro a te desafiar. Se aguentar o meu punho no calor do meio-dia, eu pago um sorvete.', 'An ice dragon in the square! I will be the first to challenge you. If you hold up against my fist in the noon heat, I will buy you an ice cream.', '¡Un dragón de hielo en la plaza! Seré el primero en desafiarte. Si aguantas mi puño bajo el calor del mediodía, te invito a un helado.', 'Un dragon de glace sur la place ! Je serai le premier à te défier. Si tu tiens face à mon poing sous la chaleur de midi, je t’offre une glace.', '広場に氷のドラゴン！ 一番に挑戦するぞ。真昼の暑さで俺の拳に耐えられたら、アイスをおごる。')),
    act('stage2_dusk', [me('ice_dragon', 0.3, { pose: 'idle' }), fig('gadigago', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(120,180,255,0.2)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 4: o vendedor da fornalha. */
const C3: CodeCutscene = {
  id: 'ic_c3_fornalha',
  characterId: 'ice_dragon',
  music: 'mountain_pass',
  ambient: 'wind',
  beats: [
    card('stage4', [me('ice_dragon', 0.34, { pose: 'idle' })], L('FOGO NA FORNALHA', 'FIRE IN THE FURNACE', 'FUEGO EN EL HORNO', 'FEU DANS LA FOURNAISE', '炉の火'), L('Uma fornalha do tamanho de um continente', 'A furnace the size of a continent', 'Un horno del tamaño de un continente', 'Une fournaise de la taille d’un continent', '大陸ほどもある炉')),
    say('stage4', [me('ice_dragon', 0.34), fig('troll_face', 0.72, { flip: true })], L('Troll Face', 'Troll Face', 'Troll Face', 'Troll Face', 'トロールフェイス'), L('Fornalha? Eu vendo muita coisa. O comprador era alguém todo de tronco, rindo baixinho. Eu fiz um desconto de amizade, hehe.', 'Furnace? I sell many things. The buyer was someone all tree-trunk, giggling softly. I gave a friendship discount, hehe.', '¿Horno? Vendo muchas cosas. El comprador era alguien todo de tronco, riendo bajito. Hice un descuento de amistad, jeje.', 'Une fournaise ? Je vends beaucoup de choses. L’acheteur était tout en tronc, riant doucement. J’ai fait une remise d’amitié, hé hé.', '炉？ いろいろ売ってるからな。買い手は全身丸太の誰かで、ひそひそ笑ってた。友情割引をしたぞ、へへ。')),
    say('stage4', [me('ice_dragon', 0.34, { pose: 'idle' }), fig('troll_face', 0.72, { flip: true })], P, L('Tronco que ri baixinho, fornalha que liga à noite e uma neve que amolece sozinha. Obrigado pela pista, Troll Face. Vou apagar isso sem me desfazer.', 'Trunk that giggles softly, furnace that starts at night and snow that softens by itself. Thanks for the lead, Troll Face. I will put that out without undoing myself.', 'Tronco que ríe bajito, horno que se enciende de noche y nieve que se ablanda sola. Gracias por la pista, Troll Face. Lo apagaré sin deshacerme.', 'Un tronc qui rit doucement, une fournaise qui s’allume la nuit et une neige qui ramollit seule. Merci pour l’indice, Troll Face. Je vais éteindre ça sans me défaire.', 'そっと笑う丸太、夜に点く炉、ひとりでに緩む雪。手がかりをありがとう、トロールフェイス。私は消えずにそれを消す。')),
    card('stage4', [me('ice_dragon', 0.5, { pose: 'walk', path: walk(0.2, 0.7, 4200) })], L('O COMPRADOR É CONHECIDO', 'THE BUYER IS KNOWN', 'EL COMPRADOR ES CONOCIDO', 'L’ACHETEUR EST CONNU', '買い手は分かった'), L('Todo calor tem um dono, e todo dono tem um horário', 'Every heat has an owner, and every owner has a schedule', 'Todo calor tiene un dueño, y todo dueño tiene un horario', 'Toute chaleur a un propriétaire, et tout propriétaire a un horaire', 'どんな熱にも持ち主がいて、持ち主には時間割がある')),
  ],
};

/** Ato 5: o espelho do frio, no cume. */
const C4: CodeCutscene = {
  id: 'ic_c4_espelho',
  characterId: 'ice_dragon',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage6', [me('ice_dragon', 0.34, { pose: 'idle' }), fig('ice_dragon', 0.72, { flip: true, opacity: 0.55 })], L('O ESPELHO DO FRIO', 'THE MIRROR OF THE COLD', 'EL ESPEJO DEL FRÍO', 'LE MIROIR DU FROID', '冷気の鏡'), L('Quem você era antes de pedir ajuda', 'Who you were before asking for help', 'Quien eras antes de pedir ayuda', 'Qui tu étais avant de demander de l’aide', '助けを求める前の自分')),
    say('stage6', [me('ice_dragon', 0.34), fig('ice_dragon', 0.72, { flip: true, opacity: 0.55 })], SIGMA, L('Sigma, sigma. O espelho mostra o dragão sozinho e seco. Ele não é inimigo: é só o que você foi. Ouça antes de golpear.', 'Sigma, sigma. The mirror shows the lonely, dry dragon. He is no enemy: he is only who you were. Listen before you strike.', 'Sigma, sigma. El espejo muestra al dragón solo y seco. No es un enemigo: es solo quien fuiste. Escucha antes de golpear.', 'Sigma, sigma. Le miroir montre le dragon seul et sec. Ce n’est pas un ennemi : c’est seulement ce que tu étais. Écoute avant de frapper.', 'シグマ、シグマ。鏡は孤独で乾いたドラゴンを映す。敵ではなく、かつての自分だ。打つ前に聞け。')),
    say('stage6', [me('ice_dragon', 0.34, { pose: 'idle' }), fig('ice_dragon', 0.72, { flip: true, opacity: 0.55 })], P, L('Eu venho do alto, reflexo. Você me ensinou a esperar. Hoje eu desço para ensinar você a pedir. Vamos ao duelo sem pressa.', 'I come from the heights, reflection. You taught me to wait. Today I come down to teach you to ask. Let us duel without haste.', 'Vengo de lo alto, reflejo. Me enseñaste a esperar. Hoy bajo para enseñarte a pedir. Vamos al duelo sin prisa.', 'Je viens des hauteurs, reflet. Tu m’as appris à attendre. Aujourd’hui, je descends pour t’apprendre à demander. Allons au duel sans hâte.', '高みから来たぞ、影よ。お前は私に待つことを教えた。今日は私が頼ることを教える。急がず決闘しよう。')),
    act('stage6', [me('ice_dragon', 0.3, { pose: 'idle' }), fig('ice_dragon', 0.74, { flip: true, pose: 'strong', opacity: 0.7 })], 3600, { tint: 'rgba(120,180,255,0.25)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Final A: derreter sem se desfazer. */
const END_A: CodeCutscene = {
  id: 'ic_end_a',
  characterId: 'ice_dragon',
  music: 'open_ocean',
  beats: [
    act('stage6', [me('ice_dragon', 0.34, { pose: 'idle' }), fig('sahur_evil', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage6', [me('ice_dragon', 0.34), fig('sahur_evil', 0.7, { flip: true })], SAHUR, L('A Grande Fornalha se apagou com um estalo seco. Eu só queria um verão de verdade, dragão. Você me deixou um bilhete? Foi com neve fina?', 'The Great Furnace went out with a dry crack. I only wanted a real summer, dragon. Did you leave me a note? Was it in fine snow?', 'El Gran Horno se apagó con un chasquido seco. Solo quería un verano de verdad, dragón. ¿Me dejaste una nota? ¿Fue con nieve fina?', 'La Grande Fournaise s’est éteinte dans un claquement sec. Je voulais juste un vrai été, dragon. Tu m’as laissé un mot ? C’était en neige fine ?', '大炉は乾いた音を立てて消えた。俺は本物の夏が欲しかっただけだ、ドラゴン。メモを残してくれたのか？ 粉雪で？')),
    say('stage6', [me('ice_dragon', 0.34, { pose: 'idle' })], PEDRO, L('Trouxe um sorvete de neve que derrete rápido. Faz parte, dragão. Quem derrete devagar também volta a ser água, e a água sempre chega ao mar.', 'I brought a snow ice cream that melts fast. It is part of it, dragon. Whoever melts slowly also returns to water, and water always reaches the sea.', 'Traje un helado de nieve que se derrite rápido. Es parte de esto, dragón. Quien se derrite despacio también vuelve a ser agua, y el agua siempre llega al mar.', 'J’ai apporté une glace à la neige qui fond vite. Ça fait partie du jeu, dragon. Qui fond lentement redevient aussi de l’eau, et l’eau finit toujours à la mer.', '溶けやすい雪のアイスを持ってきた。それも込みさ、ドラゴン。ゆっくり溶ける者も水に戻り、水はいつか海に着く。')),
    say('stage6', [me('ice_dragon', 0.34)], HELGA, L('O jantar é às oito. Sente-se ao lado da estátua do Sigma Boy e fale em voz alta, dragão. A montanha deixou de ser refúgio e virou casa.', 'Dinner is at eight. Sit beside the Sigma Boy statue and speak aloud, dragon. The mountain stopped being a refuge and became home.', 'La cena es a las ocho. Siéntate junto a la estatua de Sigma Boy y habla en voz alta, dragón. La montaña dejó de ser refugio y pasó a ser hogar.', 'Le dîner est à huit heures. Assieds-toi près de la statue de Sigma Boy et parle à voix haute, dragon. La montagne a cessé d’être un refuge et est devenue un foyer.', '夕食は八時よ。シグマボーイの像の隣に座って、声に出して話して、ドラゴン。山は隠れ家をやめて家になったの。')),
    card('stage6', [me('ice_dragon', 0.4)], L('DERRETER SEM SE DESFAZER', 'TO MELT WITHOUT UNDOING', 'DERRETIRSE SIN DESHACERSE', 'FONDRE SANS SE DÉFAIRE', '溶けても消えない'), L('Uma rachadura bonita no sorriso da estátua, e um dragão que fala em voz alta', 'A lovely crack in the statue’s smile, and a dragon who speaks aloud', 'Una grieta hermosa en la sonrisa de la estatua, y un dragón que habla en voz alta', 'Une jolie fissure dans le sourire de la statue, et un dragon qui parle à voix haute', '像の笑顔に入った美しいひびと、声に出して語るドラゴン')),
  ],
};

/** Final B: o inverno eterno. */
const END_B: CodeCutscene = {
  id: 'ic_end_b',
  characterId: 'ice_dragon',
  music: 'comic_hero',
  beats: [
    act('stage4', [me('ice_dragon', 0.34, { pose: 'idle' })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1200, vol: 0.5 }] }),
    say('stage4', [me('ice_dragon', 0.34, { pose: 'idle' })], P, L('O vulcão virou cristal e o inverno voltou ao normal. Venci a fornalha. O mundo esfria como deveria, e eu tenho a montanha só para mim.', 'The volcano turned to crystal and winter went back to normal. I beat the furnace. The world cools as it should, and I have the mountain all to myself.', 'El volcán se volvió cristal y el invierno volvió a la normalidad. Vencí al horno. El mundo se enfría como debe, y tengo la montaña solo para mí.', 'Le volcan est devenu cristal et l’hiver est revenu à la normale. J’ai vaincu la fournaise. Le monde se refroidit comme il se doit, et j’ai la montagne pour moi seul.', '火山は水晶になり、冬は元に戻った。炉に勝った。世界は本来どおり冷え、山は私だけのものだ。')),
    say('stage4', [me('ice_dragon', 0.34)], L('Brasa', 'Brasa', 'Brasa', 'Brasa', 'ブラサ'), L('Eu e o Espinho vamos nos mudar para a Ilha Principal, dragão. Minha forja virou gelo. Sem rancor: o martelo esquenta em outro lugar.', 'Espinho and I are moving to the Main Island, dragon. My forge turned to ice. No hard feelings: the hammer warms up elsewhere.', 'Espinho y yo nos mudamos a la Isla Principal, dragón. Mi fragua se volvió hielo. Sin rencor: el martillo se calienta en otro lugar.', 'Espinho et moi déménageons sur l’Île Principale, dragon. Ma forge est devenue glace. Sans rancune : le marteau chauffe ailleurs.', '俺とエスピーニョは本島へ引っ越すぞ、ドラゴン。俺の鍛冶場は氷になった。恨みはない。槌は別の場所で熱くなる。')),
    card('stage4', [me('ice_dragon', 0.4)], L('O INVERNO ETERNO', 'THE ETERNAL WINTER', 'EL INVIERNO ETERNO', 'L’HIVER ÉTERNEL', '終わらない冬'), L('Uma vitória solitária, e muito espaço na montanha', 'A lonely victory, and plenty of room on the mountain', 'Una victoria solitaria, y mucho espacio en la montaña', 'Une victoire solitaire, et beaucoup de place sur la montagne', '孤独な勝利と、山に広がる余白')),
  ],
};

/** Final C: a primavera do Sigma. */
const END_C: CodeCutscene = {
  id: 'ic_end_c',
  characterId: 'ice_dragon',
  music: 'goblin_king',
  beats: [
    act('stage6', [me('ice_dragon', 0.34, { pose: 'idle' }), fig('ice_dragon', 0.72, { flip: true, opacity: 0.5 })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'encounter', at: 800, vol: 0.4 }] }),
    say('stage6', [me('ice_dragon', 0.34), fig('ice_dragon', 0.72, { flip: true, opacity: 0.5 })], SIGMA, L('Sigma, sigma. Você aceitou o espelho. Derreter de propósito é a lição mais rara. Um dia por ano, o cume vira verão. O resto do tempo, o inverno é teu.', 'Sigma, sigma. You accepted the mirror. Melting on purpose is the rarest lesson. One day a year, the summit becomes summer. The rest of the time, winter is yours.', 'Sigma, sigma. Aceptaste el espejo. Derretirse a propósito es la lección más rara. Un día al año, la cima se vuelve verano. El resto del tiempo, el invierno es tuyo.', 'Sigma, sigma. Tu as accepté le miroir. Fondre exprès est la leçon la plus rare. Un jour par an, le sommet devient été. Le reste du temps, l’hiver est à toi.', 'シグマ、シグマ。お前は鏡を受け入れた。わざと溶けるのは最も珍しい教えだ。年に一日、山頂は夏になる。残りの日々は冬がお前のものだ。')),
    say('stage6', [me('ice_dragon', 0.34, { pose: 'idle' })], HELGA, L('Hoje é o dia do verão no cume! Rocha, traga a toalha. Dragão, derreta devagar, que o chão está florescendo ao seu redor.', 'Today is summer day on the summit! Rocha, bring the towel. Dragon, melt slowly, the ground is blooming around you.', '¡Hoy es el día del verano en la cima! Rocha, trae la toalla. Dragón, derrítete despacio, el suelo florece a tu alrededor.', 'Aujourd’hui, c’est le jour de l’été au sommet ! Rocha, apporte la serviette. Dragon, fonds doucement, le sol fleurit autour de toi.', '今日は山頂の夏の日よ！ ロシャ、タオルを持ってきて。ドラゴン、ゆっくり溶けて。足元の地面が花開いてる。')),
    card('stage6', [me('ice_dragon', 0.4)], L('A PRIMAVERA DO SIGMA', 'SIGMA’S SPRING', 'LA PRIMAVERA DE SIGMA', 'LE PRINTEMPS DE SIGMA', 'シグマの春'), L('O Dragão das Duas Estações: um dia de verão, o resto de inverno', 'The Dragon of Two Seasons: one day of summer, the rest winter', 'El Dragón de las Dos Estaciones: un día de verano, el resto invierno', 'Le Dragon des Deux Saisons : un jour d’été, le reste de l’hiver', '二つの季節のドラゴン。夏は一日、残りは冬')),
  ],
};

export const ICE_DRAGON_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
