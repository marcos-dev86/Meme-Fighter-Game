import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, npc, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do REI DOS CÃES (código, sem vídeo). O protagonista usa `me('dogking', ...)` (skin, chapéu e capa do
 * jogador) e fala como {player}. Footman = `fig('ninja')`, Tank = `fig('tank')`, o Dragão Sombrio = `fig('shadow_dragon')`.
 * Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const FOOTMAN = L('Footman', 'Footman', 'Footman', 'Footman', 'フットマン');
const TANK = L('Tank', 'Tank', 'Tank', 'Tank', 'タンク');
const BARQUEIRO = L('Barqueiro', 'Ferryman', 'Barquero', 'Passeur', '船頭');
const DRAGAO = L('Dragão Sombrio', 'Shadow Dragon', 'Dragón Sombrío', 'Dragon des Ombres', '影のドラゴン');
const BRENO = L('Breno', 'Breno', 'Breno', 'Breno', 'ブレノ');
const VIOLETA = L('Violeta', 'Violeta', 'Violeta', 'Violeta', 'ヴィオレタ');

const BARQUEIRO_NPC = (x: number) => npc('c13', x, { dir: 'left' });

/** Ato 1: a cabeça sem coroa. */
const C1: CodeCutscene = {
  id: 'dk_c1_coroa',
  characterId: 'dogking',
  music: 'open_ocean',
  ambient: 'waves',
  beats: [
    card('stage11', [me('dogking', 0.34, { pose: 'idle' })], L('A CABEÇA SEM COROA', 'A HEAD WITHOUT A CROWN', 'UNA CABEZA SIN CORONA', 'UNE TÊTE SANS COURONNE', '冠のない頭'), L('Uma semana para a Festa do Osso', 'One week until the Bone Feast', 'Una semana para la Fiesta del Hueso', 'Une semaine avant la Fête de l’Os', '骨の祭りまであと一週間')),
    say('stage11', [me('dogking', 0.34), fig('ninja', 0.7, { flip: true })], FOOTMAN, L('Majestade, achei um papel de bala dourado no chão do trono. Quem rouba coroa por doce? Alguém que quer outra coisa.', 'Majesty, I found a golden candy wrapper on the throne floor. Who steals a crown for candy? Someone who wants something else.', 'Majestad, encontré un envoltorio de caramelo dorado en el suelo del trono. ¿Quién roba una corona por un dulce? Alguien que quiere otra cosa.', 'Majesté, j’ai trouvé un papier de bonbon doré par terre devant le trône. Qui vole une couronne pour un bonbon ? Quelqu’un qui veut autre chose.', '陛下、玉座の床に金色の飴の包み紙がありました。飴のために冠を盗む者などいません。別のものが欲しいのでしょう。'), { shot: true, textFor: 7000 }),
    say('stage11', [me('dogking', 0.34), fig('tank', 0.7, { flip: true })], TANK, L('Grrr. Cheiro de metal quente e doce, Majestade. Gente que mexe com brasa, não com ouro.', 'Grrr. A smell of hot metal and sweets, Majesty. Someone who works with embers, not gold.', 'Grrr. Olor a metal caliente y dulce, Majestad. Alguien que trabaja con brasas, no con oro.', 'Grrr. Une odeur de métal chaud et sucré, Majesté. Quelqu’un qui travaille avec la braise, pas avec l’or.', 'グルル。熱い金属と甘い匂いです、陛下。金ではなく、熾火を扱う者でしょう。'), { shot: true, textFor: 6200 }),
    say('stage11', [me('dogking', 0.34, { pose: 'idle' })], P, L('Eu sei mandar. Nunca aprendi a ouvir. Vou sair sem séquito: respeito se ganha ouvindo, não latindo.', 'I know how to command. I never learned to listen. I will leave without a retinue: respect is earned by listening, not barking.', 'Sé mandar. Nunca aprendí a escuchar. Saldré sin séquito: el respeto se gana escuchando, no ladrando.', 'Je sais commander. Je n’ai jamais appris à écouter. Je partirai sans suite : le respect se gagne en écoutant, pas en aboyant.', '命じることは知っている。聞くことは学ばなかった。お供なしで出よう。敬意は吠えるのではなく、聞くことで得られる。'), { shot: true, textFor: 7000 }),
    card('stage11', [me('dogking', 0.5, { pose: 'walk', path: walk(0.2, 0.7, 4400) })], L('SEM COROA E SEM SÉQUITO', 'NO CROWN AND NO RETINUE', 'SIN CORONA Y SIN SÉQUITO', 'SANS COURONNE ET SANS SUITE', '冠もお供もなく'), L('O Rei sai pelo cais', 'The King leaves by the dock', 'El Rey sale por el muelle', 'Le Roi part par le quai', '王は埠頭へ向かう'), { ms: 4800 }),
  ],
};

/** Ato 5: o colecionador só quer ser convidado. */
const C2: CodeCutscene = {
  id: 'dk_c2_convite',
  characterId: 'dogking',
  music: 'mountain_pass',
  beats: [
    card('stage6', [me('dogking', 0.34, { pose: 'idle' }), npc('c03', 0.7, { dir: 'left' })], L('SÓ QUER SER CONVIDADO', 'HE ONLY WANTS AN INVITATION', 'SOLO QUIERE UNA INVITACIÓN', 'IL VEUT SEULEMENT ÊTRE INVITÉ', '招待されたいだけ'), L('A toca do colecionador de brilhos', 'The den of the glitter collector', 'La guarida del coleccionista de brillos', 'L’antre du collectionneur de brillants', '輝きの収集家のねぐら'), { tint: 'rgba(40,10,70,0.3)' }),
    say('stage6', [me('dogking', 0.34), npc('c03', 0.7, { dir: 'left' })], BRENO, L('(cochicha) Ele chorou ano passado porque a Festa do Osso passou e ele só ouviu o barulho do outro lado do mar.', '(whispers) He cried last year because the Bone Feast went by and all he heard was the noise from across the sea.', '(susurra) Lloró el año pasado porque la Fiesta del Hueso pasó y solo oyó el ruido al otro lado del mar.', '(chuchote) Il a pleuré l’an dernier parce que la Fête de l’Os est passée et qu’il n’a entendu que le bruit de l’autre côté de la mer.', '（ささやき）去年、骨の祭りが過ぎても、海の向こうの音しか聞こえなくて、彼は泣いたんだ。'), { shot: true, tint: 'rgba(40,10,70,0.3)', textFor: 7000 }),
    say('stage6', [me('dogking', 0.34)], VIOLETA, L('Ele não quer a coroa, Majestade. Ele quer que alguém o chame para uma festa.', 'He does not want the crown, Majesty. He wants someone to call him to a party.', 'No quiere la corona, Majestad. Quiere que alguien lo llame a una fiesta.', 'Il ne veut pas la couronne, Majesté. Il veut que quelqu’un l’appelle à une fête.', '彼は冠が欲しいんじゃない、陛下。誰かにパーティーへ呼んでほしいだけ。'), { tint: 'rgba(40,10,70,0.3)', textFor: 5600 }),
    say('stage6', [me('dogking', 0.34, { pose: 'idle' })], P, L('Eu quase perdi tudo por não ter ouvido a matilha. E ele perdeu a coroa que não era dele por não ter sido ouvido. Vou escrever o convite à mão.', 'I nearly lost everything for not hearing the pack. And he took a crown that was not his for not being heard. I will write the invitation by hand.', 'Casi lo pierdo todo por no escuchar a la manada. Y él tomó una corona que no era suya por no ser escuchado. Escribiré la invitación a mano.', 'J’ai failli tout perdre pour ne pas avoir écouté la meute. Et lui a pris une couronne qui n’était pas la sienne pour n’avoir pas été écouté. J’écrirai l’invitation à la main.', '私は群れの声を聞かず、すべてを失いかけた。彼は声を聞いてもらえず、自分のものでない冠を取った。招待状は手書きにしよう。'), { shot: true, tint: 'rgba(40,10,70,0.3)', icons: [{ name: 'gift', x: 0.5, y: 0.42, size: 56 }], textFor: 8000 }),
    card('stage6', [me('dogking', 0.5, { pose: 'walk', path: walk(0.2, 0.7, 4400) })], L('UM CONVITE ESCRITO À MÃO', 'A HANDWRITTEN INVITATION', 'UNA INVITACIÓN ESCRITA A MANO', 'UNE INVITATION ÉCRITE À LA MAIN', '手書きの招待状'), L('O Rei volta para a ilha', 'The King returns to the island', 'El Rey vuelve a la isla', 'Le Roi retourne sur l’île', '王は島へ戻る'), { tint: 'rgba(40,10,70,0.3)', ms: 4800 }),
  ],
};

/** Ato 6: a matilha reunida, antes do duelo. */
const C3: CodeCutscene = {
  id: 'dk_c3_festa',
  characterId: 'dogking',
  music: 'comic_hero',
  beats: [
    card('stage11_dusk', [me('dogking', 0.34, { pose: 'idle' }), fig('ninja', 0.18, { h: 0.4 }), fig('tank', 0.84, { flip: true, h: 0.44 })], L('A FESTA DO OSSO', 'THE BONE FEAST', 'LA FIESTA DEL HUESO', 'LA FÊTE DE L’OS', '骨の祭り'), L('A matilha inteira reunida', 'The whole pack together', 'Toda la manada reunida', 'Toute la meute réunie', '群れがすべて揃った'), { tint: 'rgba(255,150,60,0.2)' }),
    say('stage11_dusk', [me('dogking', 0.34), BARQUEIRO_NPC(0.62)], BARQUEIRO, L('Três viagens, Majestade. Trouxe a matilha toda. O passageiro de capuz veio no último barco, olhando o mar de dentro.', 'Three trips, Majesty. I brought the whole pack. The hooded passenger came on the last boat, looking at the sea from the inside.', 'Tres viajes, Majestad. Traje a toda la manada. El pasajero encapuchado vino en el último bote, mirando el mar desde dentro.', 'Trois traversées, Majesté. J’ai amené toute la meute. Le passager encapuchonné est venu sur le dernier bateau, regardant la mer de l’intérieur.', '三往復しました、陛下。群れ全員を連れてきました。フード姿の客は最後の船で、海を内側から眺めていました。'), { shot: true, tint: 'rgba(255,150,60,0.2)', textFor: 7600 }),
    act('stage11_dusk', [me('dogking', 0.34), fig('shadow_dragon', 0.92, { flip: true, opacity: 0.85 })], 4200, { tint: 'rgba(255,150,60,0.2)', sfx: [{ key: 'encounter', at: 1000, vol: 0.4 }] }),
    say('stage11_dusk', [me('dogking', 0.3), fig('shadow_dragon', 0.7, { flip: true })], DRAGAO, L('Vim porque o convite era sincero. Mas a coroa é minha, por direito de colecionador.', 'I came because the invitation was sincere. But the crown is mine, by a collector’s right.', 'Vine porque la invitación era sincera. Pero la corona es mía, por derecho de coleccionista.', 'Je suis venu parce que l’invitation était sincère. Mais la couronne est à moi, par droit de collectionneur.', '招待が誠実だったから来た。だが冠は私のものだ、収集家の権利としてな。'), { shot: true, tint: 'rgba(255,150,60,0.2)', textFor: 6800 }),
    say('stage11_dusk', [me('dogking', 0.3, { pose: 'idle' }), fig('shadow_dragon', 0.7, { flip: true })], P, L('Então prove que ela vale mais para você do que para mim. Depois a gente senta e come.', 'Then prove that she is worth more to you than to me. Then we sit down and eat.', 'Entonces demuestra que vale más para ti que para mí. Después nos sentamos y comemos.', 'Alors prouve qu’elle vaut plus pour toi que pour moi. Ensuite on s’assoit et on mange.', 'なら、冠が私より君にとって価値があると証明してくれ。そのあと座って食べよう。'), { shot: true, tint: 'rgba(255,150,60,0.2)', textFor: 6200 }),
  ],
};

/** Final A: coroação sincera. */
const END_A: CodeCutscene = {
  id: 'dk_end_a',
  characterId: 'dogking',
  music: 'comic_hero',
  beats: [
    act('stage11', [me('dogking', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage11', [me('dogking', 0.34), fig('shadow_dragon', 0.7, { flip: true })], P, L('Você a pegou porque estava sozinho. Eu quase a perdi pelo mesmo motivo. Fica com ela mais um minuto, e depois senta à mesa.', 'You took it because you were alone. I nearly lost it for the same reason. Keep it one more minute, and then sit at the table.', 'La tomaste porque estabas solo. Yo casi la pierdo por lo mismo. Quédate con ella un minuto más, y luego siéntate a la mesa.', 'Tu l’as prise parce que tu étais seul. J’ai failli la perdre pour la même raison. Garde-la encore une minute, puis assieds-toi à table.', '君は一人だったから冠を取った。私も同じ理由で、危うく失うところだった。あと一分だけ持っていて、それから食卓についてくれ。'), { shot: true, textFor: 8000, icons: [{ name: 'crown', x: 0.5, y: 0.4, size: 64 }] }),
    say('stage11_dusk', [me('dogking', 0.34), fig('ninja', 0.66, { flip: true })], FOOTMAN, L('O banquete está servido, Majestade! Carne, ossos de açúcar e três sopas. Tank guarda a porta com orgulho.', 'The banquet is served, Majesty! Meat, sugar bones and three soups. Tank guards the door with pride.', '¡El banquete está servido, Majestad! Carne, huesos de azúcar y tres sopas. Tank guarda la puerta con orgullo.', 'Le banquet est servi, Majesté ! De la viande, des os en sucre et trois soupes. Tank garde la porte avec fierté.', '宴の用意ができました、陛下！ 肉、砂糖の骨、三種類のスープ。タンクが誇らしげに扉を守っています。'), { shot: true, tint: 'rgba(255,150,60,0.2)', icons: [{ name: 'gift', x: 0.5, y: 0.45, size: 60 }], textFor: 7000 }),
    say('stage11_dusk', [me('dogking', 0.34), fig('shadow_dragon', 0.66, { flip: true })], DRAGAO, L('Cheguei atrasado, mas trouxe um osso de ouro novo. Fiz sozinho, em casa, sem ninguém ver.', 'I arrived late, but I brought a brand new golden bone. I made it alone, at home, with nobody watching.', 'Llegué tarde, pero traje un hueso de oro nuevo. Lo hice solo, en casa, sin que nadie viera.', 'Je suis arrivé en retard, mais j’ai apporté un os d’or tout neuf. Je l’ai fait seul, chez moi, sans que personne ne voie.', '遅れてきたが、新しい金の骨を持ってきた。家で一人、誰にも見られずに作ったんだ。'), { tint: 'rgba(255,150,60,0.2)', textFor: 6600 }),
    say('stage11_dusk', [me('dogking', 0.4, { pose: 'idle' })], P, L('Agora a coroa é de todos. Cada um morde uma lasca de osso e cola na borda.', 'Now the crown belongs to everyone. Each one bites off a chip of bone and glues it to the rim.', 'Ahora la corona es de todos. Cada uno muerde una astilla de hueso y la pega en el borde.', 'Maintenant la couronne est à tous. Chacun mord un éclat d’os et le colle sur le bord.', 'これで冠はみんなのものだ。それぞれ骨のかけらをかじり、縁に貼りつけよう。'), { shot: true, tint: 'rgba(255,150,60,0.2)', ms: 6200, icons: [{ name: 'crown', x: 0.5, y: 0.4, size: 64 }] }),
    card('stage11_dusk', [me('dogking', 0.4)], L('COROAÇÃO SINCERA', 'A SINCERE CORONATION', 'CORONACIÓN SINCERA', 'COURONNEMENT SINCÈRE', '誠実な戴冠'), L('O Rei late uma vez e a matilha inteira responde', 'The King barks once and the whole pack answers', 'El Rey ladra una vez y toda la manada responde', 'Le Roi aboie une fois et toute la meute répond', '王が一度吠えると、群れ全体が応える'), { tint: 'rgba(255,150,60,0.2)' }),
  ],
};

/** Final B: o rei sem coroa. */
const END_B: CodeCutscene = {
  id: 'dk_end_b',
  characterId: 'dogking',
  music: 'comic_hero',
  beats: [
    act('stage11', [me('dogking', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage11', [me('dogking', 0.34), fig('shadow_dragon', 0.7, { flip: true })], P, L('Fica com ela. É um presente, e não uma troca. Eu governo melhor sem peso na cabeça.', 'Keep it. It is a gift, not a trade. I rule better without weight on my head.', 'Quédatela. Es un regalo, no un trueque. Gobierno mejor sin peso en la cabeza.', 'Garde-la. C’est un cadeau, pas un échange. Je gouverne mieux sans poids sur la tête.', '持っていってくれ。取引ではなく贈り物だ。頭に重みがない方が、私はうまく治められる。'), { shot: true, textFor: 7000, icons: [{ name: 'crown', x: 0.5, y: 0.4, size: 64 }] }),
    say('stage11_dusk', [me('dogking', 0.34), fig('tank', 0.66, { flip: true })], TANK, L('Grrr. Reunião em roda? O trono virou banco de piquenique? Anotei. Eu gostei.', 'Grrr. A meeting in a circle? The throne became a picnic bench? Noted. I liked it.', 'Grrr. ¿Reunión en círculo? ¿El trono se volvió banco de picnic? Anotado. Me gustó.', 'Grrr. Une réunion en cercle ? Le trône est devenu un banc de pique-nique ? Noté. J’ai aimé.', 'グルル。輪になっての会議？ 玉座がピクニックのベンチに？ 覚えておく。気に入った。'), { shot: true, tint: 'rgba(255,150,60,0.2)', textFor: 6400 }),
    act('stage11_dusk', [me('dogking', 0.34, { pose: 'idle' }), fig('ninja', 0.66, { flip: true })], 4600, { shot: true, tint: 'rgba(255,150,60,0.2)', icons: [{ name: 'gift', x: 0.5, y: 0.6, size: 70 }] }),
    say('stage6', [fig('shadow_dragon', 0.5, { pose: 'idle' })], DRAGAO, L('Eu vou mostrar a coroa a todo mundo que passar pelas Trevas. E vou ser convidado para a festa do ano que vem.', 'I will show the crown to everyone who passes through the Dark Isle. And I will be invited to next year’s feast.', 'Mostraré la corona a todos los que pasen por la Isla de las Tinieblas. Y me invitarán a la fiesta del año que viene.', 'Je montrerai la couronne à tous ceux qui passeront par l’Île des Ténèbres. Et je serai invité à la fête de l’an prochain.', '闇の島を通る誰にでもこの冠を見せるよ。そして来年の祭りにも招待されるんだ。'), { shot: true, tint: 'rgba(40,10,70,0.3)', textFor: 7000 }),
    card('stage11_dusk', [me('dogking', 0.4)], L('O REI SEM COROA', 'THE KING WITHOUT A CROWN', 'EL REY SIN CORONA', 'LE ROI SANS COURONNE', '冠のない王'), L('Nunca foi tão respeitado', 'Never so respected', 'Nunca tan respetado', 'Jamais autant respecté', 'これほど敬われたことはない'), { tint: 'rgba(255,150,60,0.2)' }),
  ],
};

/** Final C: a coroa de ferro. */
const END_C: CodeCutscene = {
  id: 'dk_end_c',
  characterId: 'dogking',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage11_dusk', [me('dogking', 0.5, { pose: 'idle' })], L('A COROA DE FERRO', 'THE IRON CROWN', 'LA CORONA DE HIERRO', 'LA COURONNE DE FER', '鉄の冠'), L('A festa foi perfeita', 'The feast was perfect', 'La fiesta fue perfecta', 'La fête fut parfaite', '宴は完璧だった'), { tint: 'rgba(255,150,60,0.2)', icons: [{ name: 'crown', x: 0.5, y: 0.3, size: 64 }], ms: 5400 }),
    say('stage11_dusk', [me('dogking', 0.34), fig('ninja', 0.66, { flip: true })], FOOTMAN, L('Majestade, as suas piadas continuam ótimas. É que ninguém mais ri. Todos só aplaudem. Au.', 'Majesty, your jokes are still great. It is just that nobody laughs anymore. Everyone only applauds. Woof.', 'Majestad, sus chistes siguen siendo geniales. Es que ya nadie se ríe. Todos solo aplauden. Guau.', 'Majesté, vos blagues sont toujours excellentes. C’est juste que plus personne ne rit. Tout le monde applaudit seulement. Ouaf.', '陛下、冗談は相変わらず最高です。ただ、もう誰も笑いません。みんな拍手するだけです。ワン。'), { shot: true, tint: 'rgba(255,150,60,0.2)', textFor: 7000 }),
    say('stage11_dusk', [me('dogking', 0.34, { pose: 'idle' }), fig('tank', 0.66, { flip: true })], TANK, L('Zzz... Grrr? Ah, Majestade. Eu só descansava os olhos. Em pé.', 'Zzz... Grrr? Ah, Majesty. I was only resting my eyes. Standing up.', 'Zzz... ¿Grrr? Ah, Majestad. Solo descansaba los ojos. De pie.', 'Zzz... Grrr ? Ah, Majesté. Je reposais juste mes yeux. Debout.', 'ぐう… グルル？ ああ、陛下。目を休めていただけです。立ったまま。'), { tint: 'rgba(255,150,60,0.2)', textFor: 5600 }),
    act('stage6', [fig('shadow_dragon', 0.5, { pose: 'idle' })], 4800, { shot: true, tint: 'rgba(40,10,70,0.4)', icons: [{ name: 'skull', x: 0.7, y: 0.7, size: 50 }] }),
    card('stage6', [fig('shadow_dragon', 0.5)], L('A COROA DE FERRO', 'THE IRON CROWN', 'LA CORONA DE HIERRO', 'LA COURONNE DE FER', '鉄の冠'), L('O dragão ficou com uma cadeira vazia na mesa dele', 'The dragon kept an empty chair at his table', 'El dragón se quedó con una silla vacía en su mesa', 'Le dragon a gardé une chaise vide à sa table', 'ドラゴンの食卓には、空いた椅子が一つ残った'), { tint: 'rgba(40,10,70,0.45)', ms: 5600 }),
  ],
};

export const DOGKING_CUTSCENES: CodeCutscene[] = [C1, C2, C3, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
