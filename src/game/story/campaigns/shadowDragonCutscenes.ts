import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do DRAGÃO SOMBRIO (código, sem vídeo). O protagonista usa `me('shadow_dragon', ...)` e fala como {player}.
 * O Encapuzado Misterioso = `fig('mystic')`, o Sahur Evil = `fig('sahur_evil')`, o Gadigago = `fig('gadigago')`, o Tank = `fig('tank')`.
 * Violeta, Breno, Pipoca e os demais falam só por nome. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const VIOLETA = L('Violeta', 'Violeta', 'Violeta', 'Violette', 'ヴィオレタ');
const BRENO = L('Breno', 'Breno', 'Breno', 'Breno', 'ブレノ');
const HOODED = L('Encapuzado Misterioso', 'Mysterious Hooded One', 'Encapuchado Misterioso', 'Capuchonné Mystérieux', '謎の頭巾の男');
const PIPOCA = L('Pipoca', 'Pipoca', 'Pipoca', 'Pipoca', 'ポポカ');
const CORVAO = L('Corvão', 'Corvão', 'Corvão', 'Corvão', 'コルヴァオ');

/** Ato 1: três suspiros antes do café. */
const C1: CodeCutscene = {
  id: 'sh_c1_suspiros',
  characterId: 'shadow_dragon',
  music: 'goblin_king',
  beats: [
    card('stage10', [me('shadow_dragon', 0.34, { pose: 'idle' })], L('O VILÃO CANSADO', 'THE TIRED VILLAIN', 'EL VILLANO CANSADO', 'LE MÉCHANT FATIGUÉ', '疲れた悪役'), L('Três suspiros antes do café', 'Three sighs before coffee', 'Tres suspiros antes del café', 'Trois soupirs avant le café', '朝のコーヒー前の三つのため息')),
    say('stage10', [me('shadow_dragon', 0.34, { pose: 'idle' })], VIOLETA, L('Três suspiros antes do café, majestade. O primeiro é de tédio, o segundo de saudade, e o terceiro eu não sei nomear. O senhor ensaiou o discurso de novo?', 'Three sighs before coffee, majesty. The first is boredom, the second longing, and the third I cannot name. Did you rehearse the speech again?', 'Tres suspiros antes del café, majestad. El primero es de aburrimiento, el segundo de nostalgia, y el tercero no sé nombrarlo. ¿Ensayó el discurso otra vez?', 'Trois soupirs avant le café, majesté. Le premier est d’ennui, le deuxième de nostalgie, et le troisième je ne sais pas le nommer. Vous avez encore répété le discours ?', 'コーヒーの前にため息が三つ、陛下。一つ目は退屈、二つ目は寂しさ、三つ目は名づけられません。また演説の練習を？')),
    say('stage10', [me('shadow_dragon', 0.34), fig('sahur_evil', 0.72, { flip: true, opacity: 0.4 })], P, L('Ensaiei e esqueci no primeiro verso. "Eu sou o terror das ilhas..." e depois, nada. Sempre quis ser convidado para a festa da praça. Nunca disse isso em voz alta. Pronto, disse.', 'I rehearsed and forgot it at the first line. "I am the terror of the islands..." and then, nothing. I always wanted to be invited to the party in the square. I never said that out loud. There, I said it.', 'Ensayé y lo olvidé en el primer verso. "Soy el terror de las islas..." y luego, nada. Siempre quise ser invitado a la fiesta de la plaza. Nunca lo dije en voz alta. Listo, lo dije.', 'J’ai répété et j’ai oublié au premier vers. « Je suis la terreur des îles... » et puis rien. J’ai toujours voulu être invité à la fête de la place. Je ne l’ai jamais dit à voix haute. Voilà, c’est dit.', '練習したけど最初の一行で忘れた。「私は島々の恐怖だ……」その先がない。広場の宴にずっと招かれたかった。声に出したのは初めてだ。ほら、言ったぞ。')),
    say('stage10', [me('shadow_dragon', 0.34, { pose: 'idle' })], BRENO, L('Majestade, o senhor me achou no labirinto e nunca disse nada. Eu também não. Mas eu sei que o senhor está triste. Vá pedir um convite. Eu cuido da casa.', 'Majesty, you found me in the labyrinth and never said anything. Neither did I. But I know you are sad. Go ask for an invitation. I will look after the house.', 'Majestad, usted me encontró en el laberinto y nunca dijo nada. Yo tampoco. Pero sé que está triste. Vaya a pedir una invitación. Yo cuido la casa.', 'Majesté, vous m’avez trouvé dans le labyrinthe et n’avez jamais rien dit. Moi non plus. Mais je sais que vous êtes triste. Allez demander une invitation. Je garde la maison.', '陛下は迷宮で私を見つけて、何も言わなかった。私も言わなかった。でも悲しいのは分かっています。招待を頼みに行ってください。家は私が見ます。')),
    card('stage10', [me('shadow_dragon', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4400) })], L('O CONVITE', 'THE INVITATION', 'LA INVITACIÓN', 'L’INVITATION', '招待状'), L('Um vilão de binóculos decide chegar mais perto', 'A villain with binoculars decides to get closer', 'Un villano con binoculares decide acercarse', 'Un méchant à jumelles décide de s’approcher', '双眼鏡の悪役が近づく決心をする')),
  ],
};

/** Ato 2: a praça não sabe se grita ou aplaude. */
const C2: CodeCutscene = {
  id: 'sh_c2_convite',
  characterId: 'shadow_dragon',
  music: 'comic_hero',
  beats: [
    card('stage2_dusk', [me('shadow_dragon', 0.34, { pose: 'idle' })], L('CONVITE PELO CORREIO', 'INVITATION BY MAIL', 'INVITACIÓN POR CORREO', 'INVITATION PAR COURRIER', '郵便の招待状'), L('Uma praça que não sabe se grita ou aplaude', 'A square that does not know whether to scream or applaud', 'Una plaza que no sabe si gritar o aplaudir', 'Une place qui ne sait pas s’il faut crier ou applaudir', '叫ぶべきか拍手すべきか迷う広場')),
    say('stage2_dusk', [me('shadow_dragon', 0.34)], PIPOCA, L('Você é o dragão do salão escuro! Seus dentes são enormes! Se for à Festa, eu guardo uma cadeira. Eu guardo as cadeiras de todo mundo.', 'You are the dragon of the dark hall! Your teeth are huge! If you come to the Party, I will save you a chair. I save chairs for everyone.', '¡Eres el dragón del salón oscuro! ¡Tus dientes son enormes! Si vas a la Fiesta, te guardo una silla. Guardo las sillas de todos.', 'Tu es le dragon du salon sombre ! Tes dents sont énormes ! Si tu viens à la Fête, je te garde une chaise. Je garde les chaises de tout le monde.', 'あなたは暗い広間のドラゴン！ 歯がすごく大きい！ 宴に来るなら椅子を取っておくね。みんなの椅子を取っておくの。')),
    say('stage2_dusk', [me('shadow_dragon', 0.34, { pose: 'idle' }), fig('gadigago', 0.72, { flip: true })], L('Gadigago', 'Gadigago', 'Gadigago', 'Gadigago', 'ガディゴゴ'), L('Um vilão de verdade na minha praça! Eu esperei a vida inteira. Em guarda, majestade: se eu perder, pago o biscoito.', 'A real villain in my square! I have waited my whole life. On guard, majesty: if I lose, I buy the cookie.', '¡Un villano de verdad en mi plaza! Esperé toda la vida. En guardia, majestad: si pierdo, pago la galleta.', 'Un vrai méchant sur ma place ! J’ai attendu toute ma vie. En garde, majesté : si je perds, je paie le biscuit.', '本物の悪役が俺の広場に！ 一生待ってたぞ。構えろ陛下、負けたらビスケットをおごる。')),
    act('stage2_dusk', [me('shadow_dragon', 0.3, { pose: 'idle' }), fig('gadigago', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(60,20,90,0.25)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 3: aliados improváveis na Ilha dos Cães. */
const C3: CodeCutscene = {
  id: 'sh_c3_aliados',
  characterId: 'shadow_dragon',
  music: 'open_ocean',
  beats: [
    card('stage4', [me('shadow_dragon', 0.34, { pose: 'idle' })], L('ALIADOS IMPROVÁVEIS', 'UNLIKELY ALLIES', 'ALIADOS IMPROBABLES', 'ALLIÉS IMPROBABLES', '意外な味方'), L('Uma banda, um triângulo e um portão de ferro', 'A band, a triangle and an iron gate', 'Una banda, un triángulo y un portón de hierro', 'Un groupe, un triangle et un portail de fer', 'バンドとトライアングルと鉄の門')),
    say('stage4', [me('shadow_dragon', 0.34)], CORVAO, L('Uma banda! Eu na bateria, o senhor nos vocais, o Cara Tranquilo no triângulo. O nome será "Trevas Sem Convite". Vai ser um desastre magnífico!', 'A band! Me on drums, you on vocals, Cara Tranquilo on triangle. The name will be "Shadows Without Invitation". It will be a magnificent disaster!', '¡Una banda! Yo en la batería, usted en la voz, Cara Tranquilo en el triángulo. El nombre será "Tinieblas Sin Invitación". ¡Será un desastre magnífico!', 'Un groupe ! Moi à la batterie, vous au chant, Cara Tranquilo au triangle. Le nom sera « Ténèbres Sans Invitation ». Ce sera un désastre magnifique !', 'バンドだ！ 俺がドラム、陛下がボーカル、カラ・トランキーロがトライアングル。名前は「招待なき闇」。見事な大惨事になるぞ！')),
    say('stage4', [me('shadow_dragon', 0.34, { pose: 'idle' }), fig('tank', 0.72, { flip: true })], L('Tank', 'Tank', 'Tank', 'Tank', 'タンク'), L('Posto fechado. Um dragão sombrio não passa sem ser testado. Eu cumpro o dever. Respeito quem enfrenta de pé.', 'Post closed. A shadow dragon does not pass without being tested. I do my duty. I respect those who face me standing.', 'Puesto cerrado. Un dragón sombrío no pasa sin ser probado. Cumplo mi deber. Respeto a quien me enfrenta de pie.', 'Poste fermé. Un dragon des ombres ne passe pas sans être testé. J’accomplis mon devoir. Je respecte ceux qui me font face debout.', '持ち場は閉鎖中。影のドラゴンは試さずに通せない。私は務めを果たす。立って向かってくる者は敬う。')),
    act('stage4', [me('shadow_dragon', 0.3, { pose: 'idle' }), fig('tank', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(60,20,90,0.2)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 5: a Sombra Maior e o contratante. */
const C4: CodeCutscene = {
  id: 'sh_c4_sombra',
  characterId: 'shadow_dragon',
  music: 'goblin_king',
  beats: [
    card('stage2_night', [me('shadow_dragon', 0.34, { pose: 'idle' })], L('A SOMBRA MAIOR', 'THE GREATER SHADOW', 'LA SOMBRA MAYOR', 'L’OMBRE MAJEURE', '大いなる影'), L('Uma escuridão maior que a dele cobre as ilhas em seu nome', 'A darkness bigger than his covers the islands in his name', 'Una oscuridad mayor que la suya cubre las islas en su nombre', 'Une obscurité plus grande que la sienne couvre les îles en son nom', '彼より大きな闇が彼の名で島々を覆う')),
    say('stage2_night', [me('shadow_dragon', 0.34)], L('Mago Sorte', 'Lucky Wizard', 'Mago Suerte', 'Mage Chance', '幸運の魔法使い'), L('Perguntei às cartas, majestade. Elas mostraram um capuz e um livro com mais margem do que texto. Sombra de verdade não tem assinatura, mas contrato tem.', 'I asked the cards, majesty. They showed a hood and a book with more margin than text. A real shadow has no signature, but a contract does.', 'Pregunté a las cartas, majestad. Mostraron una capucha y un libro con más margen que texto. Una sombra de verdad no tiene firma, pero un contrato sí.', 'J’ai demandé aux cartes, majesté. Elles ont montré une capuche et un livre avec plus de marge que de texte. Une vraie ombre n’a pas de signature, mais un contrat, si.', 'カードに尋ねました、陛下。頭巾と、本文より余白の多い本が出ました。本物の影に署名はないが、契約にはあります。')),
    say('stage2_night', [me('shadow_dragon', 0.34, { pose: 'idle' }), fig('mystic', 0.72, { flip: true, opacity: 0.4 })], P, L('Capuz e livro com muita margem. Eu conheço esse estilo: o Encapuzado Misterioso. Ele me culpou por tudo e agora assina em meu nome. Vou voltar às Trevas e acender a lanterna.', 'A hood and a book with plenty of margin. I know that style: the Mysterious Hooded One. He blamed me for everything and now signs in my name. I will return to the Shadows and light the lantern.', 'Una capucha y un libro con mucho margen. Conozco ese estilo: el Encapuchado Misterioso. Me culpó de todo y ahora firma en mi nombre. Volveré a las Tinieblas y encenderé la linterna.', 'Une capuche et un livre à grandes marges. Je connais ce style : le Capuchonné Mystérieux. Il m’a tout mis sur le dos et signe maintenant en mon nom. Je retourne dans les Ténèbres allumer la lanterne.', '頭巾と余白の多い本。その作風は知っている。謎の頭巾の男だ。私にすべてをなすりつけ、今は私の名で署名している。闇の島へ戻って提灯を灯そう。')),
    card('stage2_night', [me('shadow_dragon', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4200) })], L('O CONTRATANTE', 'THE CONTRACTOR', 'EL CONTRATANTE', 'LE COMMANDITAIRE', '依頼主'), L('Quem assina em nome de um vilão precisa ouvir o próprio vilão', 'Whoever signs in a villain’s name must hear the villain himself', 'Quien firma en nombre de un villano debe escuchar al propio villano', 'Qui signe au nom d’un méchant doit entendre le méchant lui-même', '悪役の名で署名する者は、悪役本人の声を聞くべきだ')),
  ],
};

/** Final A: convidado de honra. */
const END_A: CodeCutscene = {
  id: 'sh_end_a',
  characterId: 'shadow_dragon',
  music: 'open_ocean',
  beats: [
    act('stage10', [me('shadow_dragon', 0.34, { pose: 'idle' }), fig('mystic', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage10', [me('shadow_dragon', 0.34), fig('mystic', 0.7, { flip: true })], HOODED, L('Estudo mal aproveitado. A sombra era minha e eu a pus no seu nome. O senhor me estendeu a mão, e eu... aceito. Obrigado, majestade.', 'Wasted study. The shadow was mine and I put it in your name. You held out your hand, and I... accept. Thank you, majesty.', 'Estudio mal aprovechado. La sombra era mía y la puse a su nombre. Usted me tendió la mano, y yo... acepto. Gracias, majestad.', 'Étude mal employée. L’ombre était la mienne et je l’ai mise à votre nom. Vous m’avez tendu la main, et je... accepte. Merci, majesté.', '無駄にした学びだ。影は私のもので、それをあなたの名にした。手を差し出してくれて、私は……受け取る。ありがとう、陛下。')),
    say('stage10', [me('shadow_dragon', 0.34, { pose: 'idle' })], PIPOCA, L('O cartaz da Festa tem uma linha nova! "Convidado: o Dragão Sombrio. Traga biscoitos." Eu guardei a cadeira. É a cadeira do meio.', 'The Party poster has a new line! "Guest: the Shadow Dragon. Bring cookies." I saved the chair. It is the middle chair.', '¡El cartel de la Fiesta tiene una línea nueva! "Invitado: el Dragón Sombrío. Traiga galletas." Guardé la silla. Es la silla del medio.', 'L’affiche de la Fête a une nouvelle ligne ! « Invité : le Dragon des Ombres. Apportez des biscuits. » J’ai gardé la chaise. C’est la chaise du milieu.', '宴の掲示に新しい一行！「招待客：影のドラゴン。ビスケット持参」。椅子を取っておいたよ。真ん中の椅子。')),
    say('stage10', [me('shadow_dragon', 0.34, { pose: 'idle' })], P, L('A festa foi barulhenta e perfeita. A chuva veio um pouquinho, de propósito. Voltei às Trevas com uma lanterna na mão e a porta aberta.', 'The party was loud and perfect. The rain came a little, on purpose. I returned to the Shadows with a lantern in my hand and the door open.', 'La fiesta fue ruidosa y perfecta. La lluvia vino un poquito, a propósito. Volví a las Tinieblas con una linterna en la mano y la puerta abierta.', 'La fête fut bruyante et parfaite. La pluie est venue un peu, exprès. Je suis rentré dans les Ténèbres avec une lanterne à la main et la porte ouverte.', '宴は賑やかで完璧だった。雨がほんの少し、わざと降った。私は提灯を手に、扉を開けたまま闇の島へ戻った。')),
    card('stage10', [me('shadow_dragon', 0.4)], L('CONVIDADO DE HONRA', 'GUEST OF HONOR', 'INVITADO DE HONOR', 'INVITÉ D’HONNEUR', '名誉ある招待客'), L('O vilão que sempre esperaram, e que nunca convidaram, chegou com biscoitos', 'The villain always awaited and never invited arrived with cookies', 'El villano siempre esperado y nunca invitado llegó con galletas', 'Le méchant toujours attendu et jamais invité est arrivé avec des biscuits', '待たれながら招かれなかった悪役が、ビスケットを手に到着した')),
  ],
};

/** Final B: a primeira festa nas Trevas. */
const END_B: CodeCutscene = {
  id: 'sh_end_b',
  characterId: 'shadow_dragon',
  music: 'comic_hero',
  beats: [
    act('stage10', [me('shadow_dragon', 0.34, { pose: 'idle' })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1200, vol: 0.5 }] }),
    say('stage10', [me('shadow_dragon', 0.34, { pose: 'idle' })], P, L('Obrigado pelo convite, mas hoje o anfitrião sou eu. Violeta, acenda as lanternas. Breno, a sopa. Vermelhão, a etiqueta. Esta é a primeira festa das Trevas.', 'Thank you for the invitation, but today I am the host. Violeta, light the lanterns. Breno, the soup. Vermelhão, the etiquette. This is the first party of the Shadows.', 'Gracias por la invitación, pero hoy el anfitrión soy yo. Violeta, enciende las linternas. Breno, la sopa. Vermelhão, la etiqueta. Esta es la primera fiesta de las Tinieblas.', 'Merci pour l’invitation, mais aujourd’hui l’hôte, c’est moi. Violette, allume les lanternes. Breno, la soupe. Vermelhão, l’étiquette. C’est la première fête des Ténèbres.', '招待に感謝するが、今日の主催は私だ。ヴィオレタ、提灯を。ブレノ、スープを。ヴェルメリャォン、作法を。これが闇の島で初めての宴だ。')),
    say('stage10', [me('shadow_dragon', 0.34)], PIPOCA, L('Eu vim! O Breno, o Cara Tranquilo e a Dona Garoa também. A ilha tem música pela primeira vez. Eu danço, mas só um pouquinho.', 'I came! Breno, Cara Tranquilo and Dona Garoa too. The island has music for the first time. I dance, but just a little.', '¡Vine! Breno, Cara Tranquilo y Doña Garoa también. La isla tiene música por primera vez. Yo bailo, pero solo un poquito.', 'Je suis venue ! Breno, Cara Tranquilo et Dona Garoa aussi. L’île a de la musique pour la première fois. Je danse, mais juste un peu.', '来たよ！ ブレノもカラ・トランキーロもドナ・ガロアも。島に初めて音楽が流れた。私も踊るよ、ちょっとだけ。')),
    card('stage10', [me('shadow_dragon', 0.4)], L('O VILÃO QUE NÃO PRECISOU DE FESTA', 'THE VILLAIN WHO NEEDED NO PARTY', 'EL VILLANO QUE NO NECESITÓ FIESTA', 'LE MÉCHANT QUI N’AVAIT PAS BESOIN DE FÊTE', '宴を必要としなかった悪役'), L('Lanternas, sopa e um discurso que passa do primeiro verso', 'Lanterns, soup and a speech that gets past the first line', 'Linternas, sopa y un discurso que pasa del primer verso', 'Des lanternes, de la soupe et un discours qui dépasse le premier vers', '提灯とスープと、最初の一行を越える演説')),
  ],
};

/** Final C: a Sombra Maior absorvida. */
const END_C: CodeCutscene = {
  id: 'sh_end_c',
  characterId: 'shadow_dragon',
  music: 'goblin_king',
  beats: [
    act('stage2_night', [me('shadow_dragon', 0.34, { pose: 'strong' }), fig('mystic', 0.72, { flip: true, pose: 'hurt' })], 3600, { shot: true, tint: 'rgba(40,0,60,0.35)', fx: ['darken', 'flash'], sfx: [{ key: 'encounter', at: 800, vol: 0.5 }] }),
    say('stage2_night', [me('shadow_dragon', 0.34), fig('mystic', 0.72, { flip: true, pose: 'hurt' })], HOODED, L('O senhor absorveu a sombra em vez de dissipá-la. Seus olhos escureceram e os seus aliados recuaram. Isso é o que o mundo esperava, majestade?', 'You absorbed the shadow instead of dispelling it. Your eyes darkened and your allies stepped back. Is this what the world expected, majesty?', 'Absorbió la sombra en lugar de disiparla. Sus ojos se oscurecieron y sus aliados retrocedieron. ¿Es esto lo que el mundo esperaba, majestad?', 'Vous avez absorbé l’ombre au lieu de la dissiper. Vos yeux se sont assombris et vos alliés ont reculé. Est-ce ce que le monde attendait, majesté ?', '影を消さずに吸収したな。目は暗くなり、味方は後ずさった。世界が期待したのはこれか、陛下？')),
    say('stage2_night', [me('shadow_dragon', 0.34, { pose: 'idle' })], P, L('O mundo me teme de novo, e eu nunca mais como sozinho: ninguém ousa me contrariar. O convite chegou no dia seguinte, assinado por medo.', 'The world fears me again, and I never eat alone: no one dares to contradict me. The invitation arrived the next day, signed by fear.', 'El mundo me teme de nuevo, y nunca más como solo: nadie se atreve a contradecirme. La invitación llegó al día siguiente, firmada por miedo.', 'Le monde me craint de nouveau, et je ne mange plus jamais seul : personne n’ose me contredire. L’invitation est arrivée le lendemain, signée par la peur.', '世界は再び私を恐れ、私は二度とひとりで食べない。誰も逆らわないからだ。招待状は翌日届いた。恐怖の署名つきで。')),
    card('stage2_night', [me('shadow_dragon', 0.4)], L('A SOMBRA MAIOR', 'THE GREATER SHADOW', 'LA SOMBRA MAYOR', 'L’OMBRE MAJEURE', '大いなる影'), L('Um final sombrio e irônico: ele foi convidado, mas por medo', 'A dark and ironic ending: he was invited, but out of fear', 'Un final oscuro e irónico: lo invitaron, pero por miedo', 'Une fin sombre et ironique : il fut invité, mais par peur', '暗く皮肉な結末。招かれたが、それは恐怖ゆえだった')),
  ],
};

/** Final D: o vilão aposentado. */
const END_D: CodeCutscene = {
  id: 'sh_end_d',
  characterId: 'shadow_dragon',
  music: 'comic_hero',
  beats: [
    act('stage2_dusk', [me('shadow_dragon', 0.34, { pose: 'idle' })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1200, vol: 0.5 }] }),
    say('stage2_dusk', [me('shadow_dragon', 0.34, { pose: 'idle' })], VIOLETA, L('Majestade, agora sou eu quem manda nas Trevas. Eu coloquei uma almofada no trono, porque o trono é duro. O senhor vai abrir uma livraria? Que ideia mais bonita.', 'Majesty, now I am the one in charge of the Shadows. I put a cushion on the throne, because the throne is hard. You will open a bookshop? What a lovely idea.', 'Majestad, ahora soy yo quien manda en las Tinieblas. Puse un cojín en el trono, porque el trono es duro. ¿Va a abrir una librería? Qué idea más bonita.', 'Majesté, c’est maintenant moi qui commande les Ténèbres. J’ai mis un coussin sur le trône, parce qu’il est dur. Vous allez ouvrir une librairie ? Quelle belle idée.', '陛下、これからは私が闇の島を治めます。玉座は硬いのでクッションを置きました。本屋を開くのですか？ 素敵な考えですね。')),
    say('stage2_dusk', [me('shadow_dragon', 0.34)], PIPOCA, L('Eu fui a primeira cliente! Comprei um livro de terror e dormi lendo. Dormi bem! O senhor sorri e assusta menos do que antes.', 'I was the first customer! I bought a horror book and fell asleep reading. I slept well! You smile and scare less than before.', '¡Fui la primera clienta! Compré un libro de terror y me dormí leyendo. ¡Dormí bien! Usted sonríe y asusta menos que antes.', 'J’ai été la première cliente ! J’ai acheté un livre d’horreur et je me suis endormie en lisant. J’ai bien dormi ! Vous souriez et faites moins peur qu’avant.', '最初のお客さんは私！ ホラー本を買って、読みながら寝ちゃった。ぐっすり！ 笑顔になって、前より怖くないよ。')),
    card('stage2_dusk', [me('shadow_dragon', 0.4)], L('O VILÃO APOSENTADO', 'THE RETIRED VILLAIN', 'EL VILLANO JUBILADO', 'LE MÉCHANT À LA RETRAITE', '引退した悪役'), L('Uma livraria noturna, e um sorriso que assusta menos que o anterior', 'A night bookshop, and a smile that scares less than the old one', 'Una librería nocturna, y una sonrisa que asusta menos que la anterior', 'Une librairie de nuit, et un sourire qui fait moins peur que l’ancien', '夜の本屋と、以前より怖くない笑顔')),
  ],
};

export const SHADOW_DRAGON_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, lengthen(END_A), lengthen(END_B), lengthen(END_C), lengthen(END_D)];
