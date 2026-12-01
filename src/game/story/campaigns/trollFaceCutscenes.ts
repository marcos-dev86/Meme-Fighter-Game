import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do TROLL FACE (código, sem vídeo). O protagonista usa `me('troll_face', ...)` e fala como {player}.
 * O Dragão Sombrio = `fig('shadow_dragon')`, o Rei dos Cães = `fig('dogking')`, o Gadigago = `fig('gadigago')`. Toinho, Cris, Brutus,
 * Ruy, o Arquivista e o Seu Azarado falam só por nome. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const TOINHO = L('Toinho', 'Toinho', 'Toinho', 'Toinho', 'トイーニョ');
const CRIS = L('Cris', 'Cris', 'Cris', 'Cris', 'クリス');
const BRUTUS = L('Brutus', 'Brutus', 'Brutus', 'Brutus', 'ブルータス');
const RUY = L('Ruy', 'Ruy', 'Ruy', 'Ruy', 'ルイ');
const AZARADO = L('Seu Azarado', 'Seu Azarado', 'Seu Azarado', 'Seu Azarado', 'セウ・アザラード');
const DRAGAO = L('Dragão Sombrio', 'Shadow Dragon', 'Dragón Sombrío', 'Dragon des Ombres', '影のドラゴン');

/** Ato 1: a aposta impossível, no salão do cassino. */
const C1: CodeCutscene = {
  id: 'tf_c1_aposta',
  characterId: 'troll_face',
  music: 'comic_hero',
  beats: [
    card('stage8', [me('troll_face', 0.34, { pose: 'idle' })], L('A APOSTA IMPOSSÍVEL', 'THE IMPOSSIBLE BET', 'LA APUESTA IMPOSIBLE', 'LE PARI IMPOSSIBLE', 'ありえない賭け'), L('A casa nunca perde, e o Troll Face nunca aprende', 'The house never loses, and Troll Face never learns', 'La casa nunca pierde, y Troll Face nunca aprende', 'La maison ne perd jamais, et Troll Face n’apprend jamais', '胴元は負けず、トロールフェイスは懲りない')),
    say('stage8', [me('troll_face', 0.34)], TOINHO, L('Aposto o meu estoque de balas que você nunca arromba o cassino do Crupiê. Se arrombar, eu pago um lanche para a praça inteira.', 'I bet my whole stock of candy that you will never break into the Croupier’s casino. If you do, I buy a snack for the whole square.', 'Apuesto todo mi stock de caramelos a que nunca irrumpes en el casino del Crupier. Si lo logras, pago una merienda para toda la plaza.', 'Je parie tout mon stock de bonbons que tu ne cambrioleras jamais le casino du Croupier. Si tu y arrives, j’offre un goûter à toute la place.', '君がクルピエのカジノに忍び込めない方に、飴の在庫を全部賭ける。もし成功したら、広場の全員におやつをおごるよ。')),
    say('stage8', [me('troll_face', 0.34, { pose: 'idle' })], P, L('Arrombar? Eu vou fazer melhor: vou sair de lá pela porta da frente, de terno novo e com a sorte da casa no bolso. Hehe.', 'Break in? I will do better: I will walk out the front door in a new suit with the house’s luck in my pocket. Hehe.', '¿Irrumpir? Haré algo mejor: saldré por la puerta principal, con traje nuevo y la suerte de la casa en el bolsillo. Je je.', 'Cambrioler ? Je ferai mieux : je sortirai par la grande porte, en costume neuf, avec la chance de la maison dans la poche. Hé hé.', '忍び込む？ もっといい手がある。新しいスーツで正面玄関から出てくるよ、胴元の幸運をポケットに入れてね。へへ。')),
    card('stage8', [me('troll_face', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4200) })], L('O GOLPE COMEÇA', 'THE HEIST BEGINS', 'EMPIEZA EL GOLPE', 'LE COUP COMMENCE', '大仕事の始まり'), L('Um plano, três ilhas e muitos álibis', 'One plan, three islands and many alibis', 'Un plan, tres islas y muchas coartadas', 'Un plan, trois îles et beaucoup d’alibis', '一つの計画、三つの島、たくさんのアリバイ')),
  ],
};

/** Ato 2: olho na casa, com a Cris e o Brutus. */
const C2: CodeCutscene = {
  id: 'tf_c2_olho',
  characterId: 'troll_face',
  music: 'comic_hero',
  beats: [
    card('stage8', [me('troll_face', 0.34, { pose: 'idle' })], L('OLHO NA CASA', 'EYE ON THE HOUSE', 'OJO EN LA CASA', 'L’ŒIL SUR LA MAISON', '胴元を見張れ'), L('Dealers, câmeras e um segurança muito simpático', 'Dealers, cameras and a very friendly guard', 'Crupieres, cámaras y un guardia muy simpático', 'Croupiers, caméras et un garde très sympathique', 'ディーラー、カメラ、そして親切すぎる警備員')),
    say('stage8', [me('troll_face', 0.34)], BRUTUS, L('Brutus, muito prazer! Seu sorriso é lindo. Se me der um abraço, eu esqueço que você estudou as câmeras por uma hora.', 'Brutus, pleased to meet you! Your smile is lovely. Give me a hug and I will forget you studied the cameras for an hour.', '¡Brutus, mucho gusto! Tu sonrisa es preciosa. Si me das un abrazo, olvido que estudiaste las cámaras durante una hora.', 'Brutus, enchanté ! Votre sourire est magnifique. Un câlin et j’oublie que vous avez étudié les caméras pendant une heure.', 'ブルータスです、よろしく！ いい笑顔だね。ハグしてくれたら、君が一時間カメラを調べていたことは忘れるよ。')),
    say('stage8', [me('troll_face', 0.34, { pose: 'idle' })], CRIS, L('A casa nunca perde porque a conta nunca fecha para quem joga. Eu só faço a soma, não a sorte. Mas há algo estranho nos números do subsolo.', 'The house never loses because the numbers never add up for the player. I only do the sums, not the luck. But something is odd in the basement numbers.', 'La casa nunca pierde porque la cuenta nunca cierra para quien juega. Yo solo hago la suma, no la suerte. Pero hay algo raro en los números del sótano.', 'La maison ne perd jamais parce que le compte ne tombe jamais juste pour le joueur. Je fais seulement l’addition, pas la chance. Mais quelque chose cloche dans les chiffres du sous-sol.', '胴元が負けないのは、プレイヤーの計算が決して合わないから。私は足し算をするだけで、運は扱わない。でも地下の数字には何か変なところがある。')),
    say('stage8', [me('troll_face', 0.34)], P, L('Números estranhos no subsolo? Isso é cheiro de golpe, e dos grandes. Pela primeira vez, tenho a sensação de que o golpe é o outro lado.', 'Strange numbers in the basement? That smells like a scam, a big one. For the first time, I feel the scam might be on the other side.', '¿Números raros en el sótano? Eso huele a golpe, y de los grandes. Por primera vez, siento que el golpe está del otro lado.', 'Des chiffres étranges au sous-sol ? Ça sent l’arnaque, et une grosse. Pour la première fois, j’ai l’impression que l’arnaque est de l’autre côté.', '地下の妙な数字？ 大きな詐欺の匂いがする。初めて、詐欺は向こう側にあるんじゃないかと感じた。')),
  ],
};

/** Ato 3: as peças do golpe, no castelo dos cães. */
const C3: CodeCutscene = {
  id: 'tf_c3_pecas',
  characterId: 'troll_face',
  music: 'goblin_king',
  beats: [
    card('stage10', [me('troll_face', 0.34, { pose: 'idle' })], L('PEÇAS DO GOLPE', 'PIECES OF THE HEIST', 'PIEZAS DEL GOLPE', 'LES PIÈCES DU COUP', '大仕事の部品'), L('Um disfarce, um favor e uma coroa de papel', 'A disguise, a favor and a paper crown', 'Un disfraz, un favor y una corona de papel', 'Un déguisement, une faveur et une couronne en papier', '変装、恩、そして紙の王冠')),
    say('stage10', [me('troll_face', 0.34), fig('dogking', 0.72, { flip: true })], L('Rei dos Cães', 'Dog King', 'Rey de los Perros', 'Roi des Chiens', '犬の王'), L('Uma coroa de papel? Fique com ela. A minha, de verdade, pesa mais. Dê o troco da sua vida com cuidado, Troll Face.', 'A paper crown? Keep it. Mine, the real one, weighs more. Handle the change of your life carefully, Troll Face.', '¿Una corona de papel? Quédatela. La mía, la de verdad, pesa más. Cuida el cambio de tu vida, Troll Face.', 'Une couronne en papier ? Gardez-la. La mienne, la vraie, pèse plus lourd. Prenez soin du tournant de votre vie, Troll Face.', '紙の王冠？ 持っていけ。本物の私の冠はもっと重い。人生の転機は慎重に扱え、トロールフェイス。')),
    say('stage10', [me('troll_face', 0.34, { pose: 'idle' }), fig('dogking', 0.72, { flip: true })], P, L('Um disfarce da Legião, um favor do vulcão e uma coroa de papel. Eu tenho tudo para o golpe perfeito, e, de repente, vontade nenhuma de executá-lo.', 'A Legion disguise, a volcano favor and a paper crown. I have everything for the perfect heist and, suddenly, no wish to carry it out.', 'Un disfraz de la Legión, un favor del volcán y una corona de papel. Tengo todo para el golpe perfecto y, de repente, ninguna gana de hacerlo.', 'Un déguisement de la Légion, une faveur du volcan et une couronne en papier. J’ai tout pour le coup parfait et, soudain, plus aucune envie de le faire.', '軍団の変装、火山の恩、紙の王冠。完璧な大仕事の材料はそろったのに、急にやる気がなくなった。')),
    card('stage10', [me('troll_face', 0.5, { pose: 'walk', path: walk(0.2, 0.7, 4200) })], L('LÁ EMBAIXO', 'DOWN BELOW', 'ALLÁ ABAJO', 'EN BAS', '地下へ'), L('O cofre espera no subsolo que não existe', 'The vault waits in the basement that does not exist', 'La bóveda espera en el sótano que no existe', 'Le coffre attend au sous-sol qui n’existe pas', '存在しない地下で金庫が待っている')),
  ],
};

/** Ato 4: o cofre, no subsolo. */
const C4: CodeCutscene = {
  id: 'tf_c4_cofre',
  characterId: 'troll_face',
  music: 'open_ocean',
  beats: [
    card('stage8', [me('troll_face', 0.34, { pose: 'idle' })], L('O COFRE', 'THE VAULT', 'LA BÓVEDA', 'LE COFFRE', '金庫'), L('Milhares de frascos, cada um com um nome', 'Thousands of bottles, each with a name', 'Miles de frascos, cada uno con un nombre', 'Des milliers de flacons, chacun avec un nom', '何千ものびん、それぞれに名前がある'), { tint: 'rgba(40,20,80,0.45)' }),
    say('stage8', [me('troll_face', 0.34)], RUY, L('Você desceu! Eu só vendo a chave inglesa e finjo que nunca vi você. Mas olhe as prateleiras: aquilo ali é a sorte de quem perdeu.', 'You came down! I only sell the wrench and pretend I never saw you. But look at the shelves: that is the luck of everyone who lost.', '¡Bajaste! Yo solo vendo la llave inglesa y finjo que nunca te vi. Pero mira las estanterías: eso es la suerte de todos los que perdieron.', 'Tu es descendu ! Je ne vends que la clé à molette et je fais comme si je ne t’avais jamais vu. Mais regarde les étagères : c’est la chance de tous ceux qui ont perdu.', '降りてきたか！ 俺はレンチを売るだけで、君を見なかったことにする。でも棚を見ろ。あれは負けた連中の幸運だ。'), { tint: 'rgba(40,20,80,0.45)' }),
    say('stage8', [me('troll_face', 0.34, { pose: 'idle' })], P, L('Engarrafada. A casa nunca perde porque engarrafa a sorte de quem perde. E eu vim roubar o cofre de um ladrão pior do que eu.', 'Bottled. The house never loses because it bottles the luck of those who lose. And I came to rob a thief worse than me.', 'Embotellada. La casa nunca pierde porque embotella la suerte de quien pierde. Y yo vine a robar a un ladrón peor que yo.', 'En bouteille. La maison ne perd jamais parce qu’elle met en bouteille la chance de ceux qui perdent. Et moi, je suis venu cambrioler un voleur pire que moi.', '瓶詰め。胴元が負けないのは、負けた人の幸運を瓶に詰めているからだ。僕は自分より悪い泥棒から盗みに来たわけか。'), { tint: 'rgba(40,20,80,0.45)' }),
    act('stage8', [me('troll_face', 0.34, { pose: 'idle' })], 3600, { tint: 'rgba(255,215,90,0.2)', fx: ['flash'], sfx: [{ key: 'levelup', at: 1200, vol: 0.5 }] }),
  ],
};

/** Final A: a casa perdeu. */
const END_A: CodeCutscene = {
  id: 'tf_end_a',
  characterId: 'troll_face',
  music: 'open_ocean',
  beats: [
    act('stage8', [me('troll_face', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('stage8', [me('troll_face', 0.34), fig('shadow_dragon', 0.7, { flip: true })], DRAGAO, L('A casa perdeu. O terno rasgou e eu não sei o que fazer com as mãos. Vou tomar um chá e pensar no que fiz.', 'The house lost. The suit tore and I do not know what to do with my hands. I will have some tea and think about what I did.', 'La casa perdió. El traje se rompió y no sé qué hacer con las manos. Voy a tomar un té y pensar en lo que hice.', 'La maison a perdu. Le costume s’est déchiré et je ne sais pas quoi faire de mes mains. Je vais prendre un thé et réfléchir à ce que j’ai fait.', '胴元が負けた。スーツは破れ、手の置き場がない。お茶でも飲んで、自分のしたことを考えるよ。')),
    say('stage8', [me('troll_face', 0.34, { pose: 'idle' })], AZARADO, L('Ganhei! Ganhei uma rodada de verdade! Meu coração disparou e eu precisei sentar. Troll Face, obrigado. Eu nem sei o que dizer.', 'I won! I won a real round! My heart raced and I had to sit down. Troll Face, thank you. I do not even know what to say.', '¡Gané! ¡Gané una ronda de verdad! Mi corazón se disparó y tuve que sentarme. Troll Face, gracias. Ni sé qué decir.', 'J’ai gagné ! J’ai gagné un vrai tour ! Mon cœur s’est emballé et j’ai dû m’asseoir. Troll Face, merci. Je ne sais même pas quoi dire.', '勝った！ 本物の一勝だ！ 心臓がバクバクして座り込んだよ。トロールフェイス、ありがとう。何を言えばいいか分からない。')),
    say('stage8', [me('troll_face', 0.34)], TOINHO, L('Você ganhou a aposta sem trapacear, e ainda pagou o lanche da praça inteira. Eu vou ter de procurar outro motivo para te cobrar três piadas.', 'You won the bet without cheating and still bought the whole square a snack. I will have to find another reason to charge you three jokes.', 'Ganaste la apuesta sin hacer trampa y encima pagaste la merienda de toda la plaza. Tendré que buscar otro motivo para cobrarte tres chistes.', 'Tu as gagné le pari sans tricher et tu as en plus payé le goûter de toute la place. Il va falloir que je trouve une autre raison de te réclamer trois blagues.', '君はズルせずに賭けに勝って、広場の全員におやつまでおごった。三つの冗談を取り立てる別の理由を探さなきゃな。')),
    card('stage8', [me('troll_face', 0.4)], L('A CASA PERDEU', 'THE HOUSE LOST', 'LA CASA PERDIÓ', 'LA MAISON A PERDU', '胴元の負け'), L('Cassino Misterioso: a casa agora perde de vez em quando. Assinado, um amigo.', 'Mysterious Casino: the house now loses once in a while. Signed, a friend.', 'Casino Misterioso: la casa ahora pierde de vez en cuando. Firmado, un amigo.', 'Casino Mystérieux : la maison perd maintenant de temps en temps. Signé : un ami.', 'ミステリアス・カジノ：胴元はときどき負けます。署名は友より。')),
  ],
};

/** Final B: o golpe perfeito. */
const END_B: CodeCutscene = {
  id: 'tf_end_b',
  characterId: 'troll_face',
  music: 'comic_hero',
  beats: [
    act('stage8', [me('troll_face', 0.34, { pose: 'idle' })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1200, vol: 0.5 }] }),
    say('stage8', [me('troll_face', 0.34, { pose: 'idle' })], P, L('Ganhei tudo. A mesa, o dado, a roleta, a rodada que não existia. Sou o homem mais sortudo do mundo, e mal tenho com quem comemorar.', 'I won everything. The table, the die, the roulette, the round that did not exist. I am the luckiest man in the world and I have almost no one to celebrate with.', 'Lo gané todo. La mesa, el dado, la ruleta, la ronda que no existía. Soy el hombre más afortunado del mundo y casi no tengo con quién celebrar.', 'J’ai tout gagné. La table, le dé, la roulette, le tour qui n’existait pas. Je suis l’homme le plus chanceux du monde et je n’ai presque personne avec qui fêter ça.', 'すべてに勝った。テーブルも、サイコロも、ルーレットも、存在しなかった一勝まで。世界一の幸運な男なのに、祝う相手がほとんどいない。')),
    say('stage8', [me('troll_face', 0.34)], AZARADO, L('Você ficou com a minha sorte. Eu não te perdoo, Troll Face. Mas aprendi a jogar mesmo assim, e é mais divertido do que eu pensava.', 'You kept my luck. I do not forgive you, Troll Face. But I learned to play anyway, and it is more fun than I thought.', 'Te quedaste con mi suerte. No te perdono, Troll Face. Pero aprendí a jugar igual, y es más divertido de lo que pensaba.', 'Tu as gardé ma chance. Je ne te pardonne pas, Troll Face. Mais j’ai appris à jouer quand même, et c’est plus amusant que je le pensais.', '君は僕の幸運を手元に置いた。許さないよ、トロールフェイス。でも運がなくても遊べるようになったし、思ったより楽しいんだ。')),
    say('stage8', [me('troll_face', 0.34, { pose: 'idle' })], CRIS, L('A sorte engarrafada acabou. Os azares voltaram de uma vez: cada frasco que você guardou cobrou juros. Eu anotei, e a conta é grande.', 'The bottled luck ran out. The bad luck came back all at once: each bottle you kept charged interest. I noted it, and the bill is big.', 'La suerte embotellada se acabó. Las desgracias volvieron de golpe: cada frasco que guardaste cobró intereses. Lo anoté, y la cuenta es grande.', 'La chance en bouteille s’est épuisée. La malchance est revenue d’un coup : chaque flacon gardé a pris des intérêts. Je l’ai noté, et la note est salée.', '瓶詰めの幸運は尽きた。不運が一度に戻ってきた。取っておいたびん一本一本が利子を取った。記録したけど、請求書は大きいよ。')),
    card('stage8', [me('troll_face', 0.4)], L('O GOLPE PERFEITO', 'THE PERFECT HEIST', 'EL GOLPE PERFECTO', 'LE COUP PARFAIT', '完璧な大仕事'), L('A casa perdeu, mas ele também', 'The house lost, but so did he', 'La casa perdió, pero él también', 'La maison a perdu, mais lui aussi', '胴元は負けたが、彼も負けた')),
  ],
};

/** Final C: o último troll. */
const END_C: CodeCutscene = {
  id: 'tf_end_c',
  characterId: 'troll_face',
  music: 'goblin_king',
  beats: [
    act('stage8', [me('troll_face', 0.34, { pose: 'idle' })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'encounter', at: 1200, vol: 0.4 }] }),
    say('stage8', [me('troll_face', 0.34)], TOINHO, L('Foi tudo pegadinha? Eu quase acredito. Um troll devolvendo milhares de frascos para os donos... isso só pode ser um truque.', 'It was all a prank? I almost believe it. A troll giving thousands of bottles back to their owners... that can only be a trick.', '¿Todo fue una broma? Casi lo creo. Un troll devolviendo miles de frascos a sus dueños... eso solo puede ser un truco.', 'Tout était une farce ? Je le crois presque. Un troll qui rend des milliers de flacons à leurs propriétaires... ça ne peut être qu’un tour.', '全部いたずらだったの？ ほとんど信じそうだよ。トロールが何千ものびんを持ち主に返すなんて、手品にしか思えない。')),
    say('stage8', [me('troll_face', 0.34, { pose: 'idle' })], P, L('Hehe. É claro que foi pegadinha. Eu sou o troll, não é? Ninguém precisa saber que eu guardei uma ficha, a primeira que ganhei sem trapacear.', 'Hehe. Of course it was a prank. I am the troll, am I not? Nobody needs to know I kept one chip, the first I won without cheating.', 'Je je. Claro que fue una broma. Yo soy el troll, ¿no? Nadie tiene que saber que me guardé una ficha, la primera que gané sin hacer trampa.', 'Hé hé. Bien sûr que c’était une farce. Je suis le troll, non ? Personne n’a besoin de savoir que j’ai gardé un jeton, le premier gagné sans tricher.', 'へへ。もちろんいたずらさ。僕はトロールだからね。ズルせずに勝った初めてのチップを一枚だけ取っておいたことは、誰も知らなくていい。')),
    card('stage8', [me('troll_face', 0.4)], L('O ÚLTIMO TROLL', 'THE LAST TROLL', 'EL ÚLTIMO TROLL', 'LE DERNIER TROLL', '最後のトロール'), L('Continua sendo o troll, mas agora com um segredo bom', 'Still the troll, but now with a good secret', 'Sigue siendo el troll, pero ahora con un secreto bueno', 'Toujours le troll, mais désormais avec un bon secret', 'まだトロールのままだが、今は良い秘密がある')),
  ],
};

export const TROLL_FACE_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
