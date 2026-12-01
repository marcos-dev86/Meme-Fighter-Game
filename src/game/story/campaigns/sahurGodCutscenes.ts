import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do SAHUR GOD (código, sem vídeo). O protagonista usa `me('sahur_god', ...)` e fala como {player} (solene,
 * educado demais, nunca conta uma piada de propósito). Os irmãos = `fig('sahur')` e `fig('sahur_evil')`, o Dragão Sombrio =
 * `fig('shadow_dragon')`. Helga, Sigma Boy e Pipoca falam só por nome. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const HELGA = L('Helga', 'Helga', 'Helga', 'Helga', 'ヘルガ');
const SIGMA = L('Sigma Boy', 'Sigma Boy', 'Sigma Boy', 'Sigma Boy', 'シグマボーイ');
const SAHUR = L('Sahur', 'Sahur', 'Sahur', 'Sahur', 'サフール');
const EVIL = L('Sahur Evil', 'Sahur Evil', 'Sahur Evil', 'Sahur Evil', 'サフール・イービル');
const DRAGAO = L('Dragão Sombrio', 'Shadow Dragon', 'Dragón Sombrío', 'Dragon d’Ombre', '影のドラゴン');

/** Ato 1: a luz que falha, no cume. */
const C1: CodeCutscene = {
  id: 'sg_c1_luz',
  characterId: 'sahur_god',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage6', [me('sahur_god', 0.34, { pose: 'idle' })], L('A LUZ QUE FALHA', 'THE LIGHT THAT FAILS', 'LA LUZ QUE FALLA', 'LA LUMIÈRE QUI VACILLE', '揺らぐ光'), L('O brilho do cume pisca pela primeira vez', 'The summit’s glow flickers for the first time', 'El brillo de la cima parpadea por primera vez', 'L’éclat du sommet vacille pour la première fois', '頂上の輝きが初めて明滅する')),
    say('stage6', [me('sahur_god', 0.34)], HELGA, L('Sahur God, a sua luz piscou duas vezes esta noite. Eu quase pisei em falso na trilha. Desculpe a franqueza: algo está errado.', 'Sahur God, your light flickered twice tonight. I almost missed a step on the trail. Forgive my frankness: something is wrong.', 'Sahur God, tu luz parpadeó dos veces esta noche. Casi doy un mal paso en el sendero. Disculpa la franqueza: algo anda mal.', 'Sahur God, ta lumière a vacillé deux fois cette nuit. J’ai failli faire un faux pas sur le sentier. Pardonne ma franchise : quelque chose ne va pas.', 'サフール・ゴッド、今夜あなたの光が二度ちらつきました。道で危うく足を踏み外すところでした。失礼ですが、何かがおかしいです。')),
    say('stage6', [me('sahur_god', 0.34, { pose: 'idle' })], P, L('Peço desculpas pelo transtorno. Eu sinto o mesmo. As Trevas avançam, e eu acredito que parte da culpa é minha.', 'I apologize for the inconvenience. I feel it too. The Darkness advances, and I believe part of the blame is mine.', 'Pido disculpas por las molestias. Lo siento igual. Las Tinieblas avanzan, y creo que parte de la culpa es mía.', 'Je m’excuse pour le dérangement. Je le sens aussi. Les Ténèbres avancent, et je crois qu’une part de la faute est la mienne.', 'ご迷惑をおかけして申し訳ありません。私も感じています。闇が広がっていて、その責任の一端は私にあると思うのです。')),
    say('stage6', [me('sahur_god', 0.34)], SIGMA, L('Sigma, sigma. A luz é uma de três: luz, ritmo e sombra. Você ficou acima da briga e perdeu o diabo. Desça. Ouça uma batida.', 'Sigma, sigma. The light is one of three: light, rhythm and shadow. You stayed above the fight and lost the devil. Go down. Hear a beat.', 'Sigma, sigma. La luz es una de tres: luz, ritmo y sombra. Te quedaste por encima de la pelea y perdiste al diablo. Baja. Escucha un golpe.', 'Sigma, sigma. La lumière est l’une des trois : lumière, rythme et ombre. Tu es resté au-dessus de la dispute et tu as perdu le diable. Descends. Écoute une frappe.', 'シグマ、シグマ。光は三つのうちのひとつ、光とリズムと影だ。お前は争いの上に立ち、悪魔を失った。降りろ。拍を聞け。')),
    card('stage6', [me('sahur_god', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4600) })], L('DESCER DO CUME', 'DOWN FROM THE SUMMIT', 'BAJAR DE LA CIMA', 'DESCENDRE DU SOMMET', '頂上から降りる'), L('O guardião do equilíbrio procura os irmãos', 'The guardian of the balance seeks his brothers', 'El guardián del equilibrio busca a sus hermanos', 'Le gardien de l’équilibre cherche ses frères', '均衡の守り手は兄弟を探しに行く')),
  ],
};

/** Ato 2: o irmão laranja, na praça. */
const C2: CodeCutscene = {
  id: 'sg_c2_laranja',
  characterId: 'sahur_god',
  music: 'comic_hero',
  beats: [
    card('stage2_dusk', [me('sahur_god', 0.34, { pose: 'idle' })], L('O IRMÃO LARANJA', 'THE ORANGE BROTHER', 'EL HERMANO NARANJA', 'LE FRÈRE ORANGE', 'オレンジの兄弟'), L('Um anjo escuta uma batida pela primeira vez', 'An angel hears a beat for the first time', 'Un ángel escucha un golpe por primera vez', 'Un ange entend une frappe pour la première fois', '天使が初めて拍を聞く')),
    say('stage2_dusk', [me('sahur_god', 0.34), fig('sahur', 0.72, { flip: true })], SAHUR, L('Tum! Irmão God! Você desceu do gelo! Eu achei que a luz só descia no Natal. Treino amigável: vence quem aguenta mais!', 'Tum! Brother God! You came down from the ice! I thought the light only came down at Christmas. Friendly practice: whoever lasts longer wins!', '¡Tum! ¡Hermano God! ¡Bajaste del hielo! Pensé que la luz solo bajaba en Navidad. Entrenamiento amistoso: ¡gana quien aguante más!', 'Toum ! Frère God ! Tu es descendu de la glace ! Je croyais que la lumière ne descendait qu’à Noël. Entraînement amical : gagne celui qui tient le plus longtemps !', 'トン！ゴッド兄さん！氷の島から降りてきたんだね！光はクリスマスにしか降りてこないと思ってた。友だち同士の稽古だよ、長く耐えたほうの勝ち！')),
    say('stage2_dusk', [me('sahur_god', 0.34, { pose: 'idle' }), fig('sahur', 0.72, { flip: true })], P, L('Peço licença, irmão. Eu vim aprender a ouvir uma batida. Perdão desde já se eu bater forte demais. Eu sou muito forte.', 'With your leave, brother. I came to learn to hear a beat. Forgive me in advance if I strike too hard. I am very strong.', 'Con tu permiso, hermano. Vine a aprender a oír un golpe. Perdón de antemano si golpeo demasiado fuerte. Soy muy fuerte.', 'Avec ta permission, frère. Je suis venu apprendre à entendre une frappe. Pardonne-moi d’avance si je frappe trop fort. Je suis très fort.', '失礼します、兄さん。私は拍を聞くことを学びに来ました。強く打ちすぎたら先にお詫びします。私はとても強いので。')),
    act('stage2_dusk', [me('sahur_god', 0.3, { pose: 'idle' }), fig('sahur', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(255,200,90,0.14)', sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 3: o irmão sombrio, no vulcão. */
const C3: CodeCutscene = {
  id: 'sg_c3_sombrio',
  characterId: 'sahur_god',
  music: 'goblin_king',
  beats: [
    card('stage8', [me('sahur_god', 0.34, { pose: 'idle' })], L('DOIS IRMÃOS QUE SE AMAM', 'TWO BROTHERS WHO LOVE EACH OTHER', 'DOS HERMANOS QUE SE QUIEREN', 'DEUX FRÈRES QUI S’AIMENT', '愛し合う二人の兄弟'), L('E que nunca disseram', 'And who never said so', 'Y que nunca lo dijeron', 'Et qui ne se le sont jamais dit', 'それを口にしたことはない')),
    say('stage8', [me('sahur_god', 0.34), fig('sahur_evil', 0.72, { flip: true })], EVIL, L('Olha só quem desceu da nuvem. Não vim conversar, irmão. Conversar nunca resolveu nada entre nós. Um duelo de treino. Em guarda.', 'Look who came down from the cloud. I did not come to talk, brother. Talking never solved anything between us. A practice duel. On guard.', 'Mira quién bajó de la nube. No vine a conversar, hermano. Conversar nunca resolvió nada entre nosotros. Un duelo de entrenamiento. En guardia.', 'Regardez qui est descendu du nuage. Je ne suis pas venu parler, frère. Parler n’a jamais rien réglé entre nous. Un duel d’entraînement. En garde.', '雲から降りてきたのは誰かと思えば。話しに来たんじゃない、兄さん。話し合いで俺たちの間の何かが片づいたことはない。稽古の決闘だ。構えろ。')),
    say('stage8', [me('sahur_god', 0.34, { pose: 'idle' }), fig('sahur_evil', 0.72, { flip: true })], P, L('Eu aceito. E, se me permite, peço perdão por cada golpe que eu der e também pelos anos em que fiquei acima da briga.', 'I accept. And, if you allow me, I ask forgiveness for every blow I deal and also for the years I stayed above the quarrel.', 'Acepto. Y, si me lo permites, pido perdón por cada golpe que dé y también por los años que me quedé por encima de la pelea.', 'J’accepte. Et, si tu me le permets, je demande pardon pour chaque coup que je porte et aussi pour les années où je suis resté au-dessus de la dispute.', '受けます。そして、よろしければ、私が放つ一撃ごとに、そして争いの上に立ち続けた年月について、お詫びさせてください。')),
    act('stage8', [me('sahur_god', 0.3, { pose: 'idle' }), fig('sahur_evil', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(255,90,40,0.18)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 4: o depósito do que sobrou, nas Trevas. */
const C4: CodeCutscene = {
  id: 'sg_c4_deposito',
  characterId: 'sahur_god',
  music: 'goblin_king',
  beats: [
    card('stage11', [me('sahur_god', 0.34, { pose: 'idle' })], L('A SOMBRA QUE CRESCE', 'THE SHADOW THAT GROWS', 'LA SOMBRA QUE CRECE', 'L’OMBRE QUI GRANDIT', '育つ影'), L('O depósito do que sobrou', 'The deposit of what was left over', 'El depósito de lo que sobró', 'Le dépôt de ce qui est resté', '余り物の貯蔵庫')),
    say('stage11', [me('sahur_god', 0.34), fig('shadow_dragon', 0.72, { flip: true })], DRAGAO, L('Eu não sou o vilão. Eu sou o depósito. Cada sombra que o mundo não quis, alguém trouxe para cá. Está tão pesado que eu perdi o controle.', 'I am not the villain. I am the deposit. Every shadow the world did not want, someone brought here. It is so heavy that I lost control.', 'Yo no soy el villano. Soy el depósito. Cada sombra que el mundo no quiso, alguien la trajo aquí. Pesa tanto que perdí el control.', 'Je ne suis pas le méchant. Je suis le dépôt. Chaque ombre dont le monde ne voulait pas, quelqu’un l’a apportée ici. C’est si lourd que j’ai perdu le contrôle.', '俺は悪者じゃない。貯蔵庫だ。世界がいらなかった影は、誰かがここに運んでくる。重すぎて、俺は制御を失った。')),
    say('stage11', [me('sahur_god', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.72, { flip: true })], P, L('Eu não sabia. Ninguém pediu que você carregasse tudo, e ninguém perguntou se você aguentava. Isso também foi culpa minha: eu nunca olhei para baixo.', 'I did not know. Nobody asked you to carry it all, and nobody asked if you could bear it. That was also my fault: I never looked down.', 'No lo sabía. Nadie te pidió que cargaras con todo, y nadie preguntó si aguantabas. Eso también fue culpa mía: nunca miré hacia abajo.', 'Je ne savais pas. Personne ne t’a demandé de tout porter, et personne n’a demandé si tu tenais. C’était aussi ma faute : je n’ai jamais regardé en bas.', '知りませんでした。誰もあなたにすべてを背負うよう頼まず、耐えられるかも誰も尋ねなかった。それも私の落ち度です。私は一度も下を見なかった。')),
    act('stage11', [me('sahur_god', 0.3, { pose: 'idle' }), fig('shadow_dragon', 0.74, { flip: true, pose: 'strong' })], 3600, { tint: 'rgba(40,20,70,0.22)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Final A: os três troncos. */
const END_A: CodeCutscene = {
  id: 'sg_end_a',
  characterId: 'sahur_god',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    act('stage6', [me('sahur_god', 0.34, { pose: 'idle' }), fig('sahur', 0.6, { flip: true }), fig('sahur_evil', 0.72, { flip: true })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('stage6', [me('sahur_god', 0.34), fig('sahur', 0.6, { flip: true }), fig('sahur_evil', 0.72, { flip: true })], SAHUR, L('Tum! Três batidas ao mesmo tempo! Luz, ritmo e sombra! Eu até esqueci de reclamar do calor.', 'Tum! Three beats at once! Light, rhythm and shadow! I even forgot to complain about the heat.', '¡Tum! ¡Tres golpes a la vez! ¡Luz, ritmo y sombra! Hasta olvidé quejarme del calor.', 'Toum ! Trois frappes à la fois ! Lumière, rythme et ombre ! J’en ai même oublié de me plaindre de la chaleur.', 'トン！三つの拍が同時に！光とリズムと影！暑いって文句を言うのも忘れたよ。')),
    say('stage6', [me('sahur_god', 0.34, { pose: 'idle' }), fig('sahur_evil', 0.72, { flip: true })], EVIL, L('Ficou esquisito, essa luz com borda escura. Mas é a nossa. Não conte que eu gostei.', 'It looks weird, this light with a dark edge. But it is ours. Do not tell anyone I liked it.', 'Quedó raro, esta luz con borde oscuro. Pero es la nuestra. No cuentes que me gustó.', 'C’est bizarre, cette lumière au bord sombre. Mais c’est la nôtre. Ne dis à personne que ça m’a plu.', '縁が暗いこの光は変な感じだ。でも俺たちの光だ。気に入ったなんて誰にも言うなよ。')),
    say('stage6', [me('sahur_god', 0.34, { pose: 'idle' })], P, L('Eu sorrio. E é a primeira vez que a minha luz faz sombra. Obrigado, irmãos. Peço desculpas por ter demorado tanto.', 'I smile. And it is the first time my light casts a shadow. Thank you, brothers. I apologize for taking so long.', 'Sonrío. Y es la primera vez que mi luz hace sombra. Gracias, hermanos. Pido disculpas por haber tardado tanto.', 'Je souris. Et c’est la première fois que ma lumière fait de l’ombre. Merci, frères. Je m’excuse d’avoir tant tardé.', '私は微笑んでいます。光が影を落とすのは初めてです。ありがとう、兄弟たち。こんなに遅くなってすみません。')),
    card('stage6', [me('sahur_god', 0.4)], L('OS TRÊS TRONCOS', 'THE THREE TRUNKS', 'LOS TRES TRONCOS', 'LES TROIS TRONCS', '三本の幹'), L('Dourado com uma borda escura', 'Gold with a dark edge', 'Dorado con un borde oscuro', 'Doré avec un bord sombre', '縁の暗い金色')),
  ],
};

/** Final B: a luz absoluta. */
const END_B: CodeCutscene = {
  id: 'sg_end_b',
  characterId: 'sahur_god',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    act('stage11', [me('sahur_god', 0.34, { pose: 'idle' }), fig('sahur_evil', 0.7, { flip: true, pose: 'hurt' })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('stage11', [me('sahur_god', 0.34, { pose: 'idle' })], P, L('As Trevas clarearam. O dragão sumiu. A ilha virou um campo branco. É lindo. E tão vazio.', 'The Darkness cleared. The dragon is gone. The island became a white field. It is beautiful. And so empty.', 'Las Tinieblas se aclararon. El dragón desapareció. La isla se volvió un campo blanco. Es hermoso. Y tan vacío.', 'Les Ténèbres se sont éclaircies. Le dragon a disparu. L’île est devenue un champ blanc. C’est beau. Et si vide.', '闇は晴れました。ドラゴンは消えました。島は白い野原になりました。美しい。そして、とても空っぽです。')),
    say('stage11', [me('sahur_god', 0.34), fig('sahur_evil', 0.7, { flip: true })], EVIL, L('...', '...', '...', '...', '…')),
    say('stage11', [me('sahur_god', 0.34, { pose: 'idle' })], SAHUR, L('Tum... tum. Só dois tuns. Ninguém dançou. Eu fingi que era de propósito.', 'Tum... tum. Only two tums. Nobody danced. I pretended it was on purpose.', 'Tum... tum. Solo dos tums. Nadie bailó. Fingí que era a propósito.', 'Toum... toum. Seulement deux toums. Personne n’a dansé. J’ai fait semblant que c’était exprès.', 'トン…トン。二つだけ。誰も踊らなかった。わざとってことにしたよ。')),
    card('stage11', [me('sahur_god', 0.4)], L('A LUZ ABSOLUTA', 'THE ABSOLUTE LIGHT', 'LA LUZ ABSOLUTA', 'LA LUMIÈRE ABSOLUE', '絶対の光'), L('Pureza, e uma perda que ninguém soube nomear', 'Purity, and a loss nobody knew how to name', 'Pureza, y una pérdida que nadie supo nombrar', 'La pureté, et une perte que personne n’a su nommer', '純粋さと、誰にも名づけられない喪失')),
  ],
};

/** Final C: o anjo caído. */
const END_C: CodeCutscene = {
  id: 'sg_end_c',
  characterId: 'sahur_god',
  music: 'goblin_king',
  ambient: 'wind',
  beats: [
    act('stage11', [me('sahur_god', 0.34, { pose: 'idle' }), fig('sahur', 0.6, { flip: true }), fig('sahur_evil', 0.72, { flip: true })], 3800, { shot: true, tint: 'rgba(60,60,70,0.25)', fx: ['darken'], sfx: [{ key: 'encounter', at: 1000, vol: 0.4 }] }),
    say('stage11', [me('sahur_god', 0.34, { pose: 'idle' })], P, L('A minha luz ficou cinza. Está tudo bem. Peço desculpas pelo susto. Eu só queria poupar vocês do peso.', 'My light turned gray. It is all right. I apologize for the scare. I only wanted to spare you the weight.', 'Mi luz se volvió gris. Está todo bien. Pido disculpas por el susto. Solo quería ahorraros el peso.', 'Ma lumière est devenue grise. Tout va bien. Je m’excuse pour la frayeur. Je voulais seulement vous épargner le poids.', '私の光は灰色になりました。大丈夫です。驚かせてすみません。ただ、みなさんに重みを負わせたくなかっただけなのです。')),
    say('stage11', [me('sahur_god', 0.34), fig('sahur_evil', 0.72, { flip: true })], EVIL, L('Não sem a gente. Nunca mais carregue sozinho, seu anjo teimoso. Tum.', 'Not without us. Never carry it alone again, you stubborn angel. Tum.', 'No sin nosotros. Nunca más cargues solo, ángel testarudo. Tum.', 'Pas sans nous. Ne porte plus jamais seul, ange têtu. Toum.', '俺たち抜きでやるな。二度とひとりで背負うな、頑固な天使め。トン。')),
    say('stage11', [me('sahur_god', 0.34, { pose: 'idle' }), fig('sahur', 0.6, { flip: true })], SIGMA, L('Sigma, sigma. Eu sorri. Ninguém viu. É assim que as lendas começam. O Anjo Cinza.', 'Sigma, sigma. I smiled. Nobody saw. That is how legends begin. The Gray Angel.', 'Sigma, sigma. Sonreí. Nadie lo vio. Así empiezan las leyendas. El Ángel Gris.', 'Sigma, sigma. J’ai souri. Personne n’a vu. C’est ainsi que naissent les légendes. L’Ange Gris.', 'シグマ、シグマ。俺は笑った。誰も見ていない。伝説はそうして始まる。灰色の天使。')),
    card('stage11', [me('sahur_god', 0.4)], L('O ANJO CAÍDO', 'THE FALLEN ANGEL', 'EL ÁNGEL CAÍDO', 'L’ANGE DÉCHU', '堕ちた天使'), L('Sacrifício e irmandade', 'Sacrifice and brotherhood', 'Sacrificio y hermandad', 'Sacrifice et fraternité', '犠牲と兄弟愛')),
  ],
};

export const SAHUR_GOD_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
