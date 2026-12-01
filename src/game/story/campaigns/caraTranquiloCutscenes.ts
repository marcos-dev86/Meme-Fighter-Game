import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do CARA TRANQUILO (código, sem vídeo). O protagonista usa `me('cara_tranquilo', ...)` e fala como {player}
 * (poucas palavras, sempre calmo). O Rei dos Cães = `fig('dogking')`, o Capitão Ferro = `fig('soldier')`, o Sahur = `fig('sahur')`.
 * Marina, Toinho, Pipoca, Footman, Brasa e Sigma Boy falam só por nome. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const FOOTMAN = L('Footman', 'Footman', 'Footman', 'Footman', 'フットマン');
const TOINHO = L('Toinho', 'Toinho', 'Toinho', 'Toinho', 'トイーニョ');
const PIPOCA = L('Pipoca', 'Pipoca', 'Pipoca', 'Pipoca', 'ポップコーン');
const FERRO = L('Capitão Ferro', 'Captain Ferro', 'Capitán Ferro', 'Capitaine Ferro', 'フェロ隊長');
const SIGMA = L('Sigma Boy', 'Sigma Boy', 'Sigma Boy', 'Sigma Boy', 'シグマボーイ');
const REI = L('Rei dos Cães', 'Dog King', 'Rey de los Perros', 'Roi des Chiens', '犬の王');
const SAHUR = L('Sahur', 'Sahur', 'Sahur', 'Sahur', 'サフール');

/** Ato 1: o cochilo interrompido, em casa. */
const C1: CodeCutscene = {
  id: 'ct_c1_cochilo',
  characterId: 'cara_tranquilo',
  music: 'comic_hero',
  beats: [
    card('stage10', [me('cara_tranquilo', 0.34, { pose: 'idle' })], L('COCHILO INTERROMPIDO', 'INTERRUPTED NAP', 'COCHILLO INTERRUMPIDO', 'SIESTE INTERROMPUE', '途切れた昼寝'), L('Trombone, vizinhos e latidos', 'Trombone, neighbors and barking', 'Trombón, vecinos y ladridos', 'Trombone, voisins et aboiements', 'トロンボーン、隣人、犬の吠え声')),
    say('stage10', [me('cara_tranquilo', 0.34)], FOOTMAN, L('O trombone começou às seis, como sempre. Eu já parei de contar as notas. Legal, né?', 'The trombone started at six, as always. I stopped counting the notes. Cool, right?', 'El trombón empezó a las seis, como siempre. Ya dejé de contar las notas. Genial, ¿no?', 'Le trombone a commencé à six heures, comme toujours. J’ai arrêté de compter les notes. Cool, non ?', 'トロンボーンは例によって六時に始まった。もう音を数えるのはやめたよ。いいよね？')),
    say('stage10', [me('cara_tranquilo', 0.34, { pose: 'idle' })], P, L('Legal.', 'Cool.', 'Genial.', 'Cool.', 'いいね。')),
    say('stage10', [me('cara_tranquilo', 0.34)], P, L('Preciso de um lugar mais silencioso. Eu só quero dormir. Não precisa ser agora. Pode ser em um minuto.', 'I need a quieter place. I only want to sleep. It does not have to be now. It can be in a minute.', 'Necesito un lugar más silencioso. Solo quiero dormir. No tiene que ser ahora. Puede ser en un minuto.', 'Il me faut un endroit plus calme. Je veux juste dormir. Pas forcément maintenant. Dans une minute, ça ira.', 'もっと静かな場所が必要だ。ただ眠りたいだけ。今すぐじゃなくていい。あと一分後でも。')),
    card('stage10', [me('cara_tranquilo', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4600) })], L('ATRÁS DO SILÊNCIO', 'AFTER THE SILENCE', 'TRAS EL SILENCIO', 'À LA RECHERCHE DU SILENCE', '静寂を探して'), L('Ele sai sem pressa, e sem fechar a porta', 'He leaves without hurry, and without closing the door', 'Sale sin prisa, y sin cerrar la puerta', 'Il part sans hâte, et sans fermer la porte', '急がず、ドアも閉めずに出ていく')),
  ],
};

/** Ato 2: a praça não para. */
const C2: CodeCutscene = {
  id: 'ct_c2_praca',
  characterId: 'cara_tranquilo',
  music: 'comic_hero',
  beats: [
    card('stage2_dusk', [me('cara_tranquilo', 0.34, { pose: 'idle' })], L('A PRAÇA NÃO PARA', 'THE SQUARE NEVER STOPS', 'LA PLAZA NO PARA', 'LA PLACE NE S’ARRÊTE PAS', '止まらない広場'), L('Cada barulho se cansa sozinho', 'Every noise tires itself out', 'Cada ruido se cansa solo', 'Chaque bruit s’épuise tout seul', 'どんな騒音も自分で疲れて止まる')),
    say('stage2_dusk', [me('cara_tranquilo', 0.34)], TOINHO, L('BALAS, BISCOITOS E BOAS OFERTAS! Ah, é você. Se eu falar baixo, vendo menos. Mas fico triste. Escolha.', 'CANDY, COOKIES AND GREAT DEALS! Oh, it is you. If I speak softly I sell less. But I get sad. Choose.', '¡CARAMELOS, GALLETAS Y BUENAS OFERTAS! Ah, eres tú. Si hablo bajo, vendo menos. Pero me pongo triste. Elige.', 'BONBONS, BISCUITS ET BONNES AFFAIRES ! Ah, c’est toi. Si je parle bas, je vends moins. Mais je suis triste. Choisis.', 'あめ、クッキー、お買い得！ ああ、君か。小声で話すと売れ行きが落ちる。でも悲しくなる。選んでくれ。')),
    say('stage2_dusk', [me('cara_tranquilo', 0.34, { pose: 'idle' })], P, L('Legal. Fale do jeito que quiser. Eu só vou ficar aqui, sem fazer nada. É uma habilidade.', 'Cool. Speak however you like. I will just stay here, doing nothing. It is a skill.', 'Genial. Habla como quieras. Yo me quedaré aquí, sin hacer nada. Es una habilidad.', 'Cool. Parle comme tu veux. Je reste là, sans rien faire. C’est un talent.', 'いいね。好きなように話して。僕はここで何もしないでいる。それも特技なんだ。')),
    say('stage2_dusk', [me('cara_tranquilo', 0.34)], PIPOCA, L('A gente brinca de estátua! Quem falar primeiro perde. Você ganhou, você nunca fala nada!', 'We are playing statue! Whoever speaks first loses. You won, you never say anything!', '¡Jugamos a la estatua! Quien hable primero pierde. ¡Ganaste, tú nunca dices nada!', 'On joue à la statue ! Celui qui parle en premier perd. Tu as gagné, tu ne dis jamais rien !', '彫像ごっこをしてるの！ 先にしゃべった人が負け。あなたの勝ち、いつも何も言わないもん！')),
  ],
};

/** Ato 3: a alvorada do Capitão Ferro, no acampamento. */
const C3: CodeCutscene = {
  id: 'ct_c3_alvorada',
  characterId: 'cara_tranquilo',
  music: 'goblin_king',
  beats: [
    card('stage4', [me('cara_tranquilo', 0.34, { pose: 'idle' })], L('A ALVORADA', 'THE REVEILLE', 'LA DIANA', 'LE RÉVEIL', '起床ラッパ'), L('Um corneteiro, um capitão e nenhuma pressa', 'A bugler, a captain and no hurry', 'Un corneta, un capitán y ninguna prisa', 'Un clairon, un capitaine et aucune hâte', 'ラッパ手と隊長、そして急ぐ気はゼロ')),
    say('stage4', [me('cara_tranquilo', 0.34), fig('soldier', 0.72, { flip: true })], FERRO, L('Alvorada às cinco! Descanso é o inimigo do soldado. Em guarda, civil. A disciplina vem antes do cochilo.', 'Reveille at five! Rest is the soldier’s enemy. On guard, civilian. Discipline comes before a nap.', '¡Diana a las cinco! El descanso es el enemigo del soldado. En guardia, civil. La disciplina va antes que la siesta.', 'Réveil à cinq heures ! Le repos est l’ennemi du soldat. En garde, civil. La discipline passe avant la sieste.', '起床は五時！ 休息は兵士の敵だ。構えろ、民間人。規律は昼寝より先だ。')),
    say('stage4', [me('cara_tranquilo', 0.34, { pose: 'idle' }), fig('soldier', 0.72, { flip: true })], P, L('Legal. Eu só quero dormir. Se a alvorada for às sete, a gente fica bem. Se for às cinco, a gente conversa.', 'Cool. I just want to sleep. If the reveille is at seven, we are fine. If it is at five, we talk.', 'Genial. Solo quiero dormir. Si la diana es a las siete, estamos bien. Si es a las cinco, hablamos.', 'Cool. Je veux juste dormir. Si le réveil est à sept heures, ça va. S’il est à cinq, on discute.', 'いいね。ただ眠りたいだけ。起床が七時ならそれでいい。五時なら、話し合おう。')),
    act('stage4', [me('cara_tranquilo', 0.3, { pose: 'idle' }), fig('soldier', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(255,120,60,0.15)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 5: o último barulho, no cume. */
const C4: CodeCutscene = {
  id: 'ct_c4_topo',
  characterId: 'cara_tranquilo',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage6', [me('cara_tranquilo', 0.34, { pose: 'idle' })], L('O TOPO DO MUNDO', 'THE TOP OF THE WORLD', 'LA CIMA DEL MUNDO', 'LE SOMMET DU MONDE', '世界の頂上'), L('O último barulho espera lá em cima', 'The last noise waits up there', 'El último ruido espera allá arriba', 'Le dernier bruit attend là-haut', '最後の騒音がそこで待っている')),
    say('stage6', [me('cara_tranquilo', 0.34), fig('sahur', 0.72, { flip: true })], SAHUR, L('Bum. Bum. Eu te acompanhei o caminho inteiro. Meu tambor gosta mais do vento do que de mim. Ouça: parece batida de coração.', 'Boom. Boom. I followed you the whole way. My drum likes the wind more than me. Listen: it sounds like a heartbeat.', 'Bum. Bum. Te acompañé todo el camino. A mi tambor le gusta más el viento que yo. Escucha: suena a latido.', 'Boum. Boum. Je t’ai accompagné tout le chemin. Mon tambour aime plus le vent que moi. Écoute : on dirait un battement de cœur.', 'ドン、ドン。道中ずっと一緒だった。太鼓は僕より風が好きみたいだ。聞いて、心臓の鼓動みたいだろ。')),
    say('stage6', [me('cara_tranquilo', 0.34, { pose: 'idle' }), fig('dogking', 0.72, { flip: true })], REI, L('O mundo precisa de mais música, e mais alto! Trouxe a minha Grande Fanfarra até o topo do mundo, e você vai ouvir.', 'The world needs more music, and louder! I brought my Grand Fanfare to the top of the world, and you will listen.', '¡El mundo necesita más música, y más alta! Traje mi Gran Fanfarria hasta la cima del mundo, y la vas a oír.', 'Le monde a besoin de plus de musique, et plus fort ! J’ai apporté ma Grande Fanfare au sommet du monde, et tu vas l’écouter.', '世界にはもっと音楽が必要だ、それも大音量で！ 大ファンファーレを世界の頂上まで運んできた。聞いてもらうぞ。')),
    say('stage6', [me('cara_tranquilo', 0.34), fig('dogking', 0.72, { flip: true })], P, L('Legal. Eu vou ouvir. Mas prefiro o vento.', 'Cool. I will listen. But I prefer the wind.', 'Genial. Voy a oír. Pero prefiero el viento.', 'Cool. Je vais écouter. Mais je préfère le vent.', 'いいね。聞くよ。でも僕は風のほうが好きだ。')),
  ],
};

/** Final A: o silêncio que ninguém ouviu. */
const END_A: CodeCutscene = {
  id: 'ct_end_a',
  characterId: 'cara_tranquilo',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    act('stage6', [me('cara_tranquilo', 0.34, { pose: 'idle' }), fig('dogking', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('stage6', [me('cara_tranquilo', 0.34), fig('dogking', 0.7, { flip: true })], REI, L('A Fanfarra parou no meio da primeira nota. Eu ouvi o vento. Pela primeira vez na vida, eu ouvi o vento.', 'The Fanfare stopped in the middle of the first note. I heard the wind. For the first time in my life, I heard the wind.', 'La Fanfarria se detuvo en medio de la primera nota. Oí el viento. Por primera vez en mi vida, oí el viento.', 'La Fanfare s’est arrêtée au milieu de la première note. J’ai entendu le vent. Pour la première fois de ma vie, j’ai entendu le vent.', 'ファンファーレは最初の一音の途中で止まった。風の音が聞こえた。生まれて初めて、風の音を聞いた。')),
    say('stage6', [me('cara_tranquilo', 0.34, { pose: 'idle' })], P, L('Senta. Tem lugar. Dá para dormir aqui. Mas dá também para ficar acordado. É a mesma coisa quando não tem pressa.', 'Sit. There is room. You can sleep here. But you can also stay awake. It is the same thing when there is no hurry.', 'Siéntate. Hay sitio. Se puede dormir aquí. Pero también se puede quedar despierto. Es lo mismo cuando no hay prisa.', 'Assieds-toi. Il y a de la place. On peut dormir ici. Mais on peut aussi rester éveillé. C’est pareil quand on n’est pas pressé.', '座って。場所はあるよ。ここでは眠ることもできるし、起きていることもできる。急がなければ、どちらも同じさ。')),
    say('stage6', [me('cara_tranquilo', 0.34)], SIGMA, L('Sigma, sigma. Embaixo, a praça abaixou o volume sozinha. O tambor virou batida de coração e o trombone do vizinho desafinou de sono.', 'Sigma, sigma. Below, the square turned its volume down by itself. The drum became a heartbeat and the neighbor’s trombone went out of tune from sleepiness.', 'Sigma, sigma. Abajo, la plaza bajó el volumen sola. El tambor se volvió latido y el trombón del vecino se desafinó de sueño.', 'Sigma, sigma. En bas, la place a baissé le volume toute seule. Le tambour est devenu un battement de cœur et le trombone du voisin s’est désaccordé de sommeil.', 'シグマ、シグマ。下では広場が勝手に音量を下げた。太鼓は鼓動になり、隣人のトロンボーンは眠くて音が外れた。')),
    card('stage6', [me('cara_tranquilo', 0.4)], L('O SILÊNCIO QUE NINGUÉM OUVIU', 'THE SILENCE NOBODY HEARD', 'EL SILENCIO QUE NADIE OYÓ', 'LE SILENCE QUE PERSONNE N’A ENTENDU', '誰にも聞こえなかった静寂'), L('Um bilhete preso na pedra: Não acordar. Obrigado.', 'A note pinned to the rock: Do not wake. Thank you.', 'Una nota clavada en la roca: No despertar. Gracias.', 'Un mot épinglé au rocher : Ne pas réveiller. Merci.', '岩に留められたメモ：起こさないでください。ありがとう。')),
  ],
};

/** Final B: a soneca interrompida. */
const END_B: CodeCutscene = {
  id: 'ct_end_b',
  characterId: 'cara_tranquilo',
  music: 'comic_hero',
  beats: [
    act('stage6', [me('cara_tranquilo', 0.34, { pose: 'idle' }), fig('dogking', 0.7, { flip: true, pose: 'hurt' })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'encounter', at: 1200, vol: 0.4 }] }),
    say('stage6', [me('cara_tranquilo', 0.34), fig('dogking', 0.7, { flip: true })], REI, L('Você reclamou do meu barulho! Eu me ofendo! Vou tocar mais alto, em outra ilha, para quem entende de música!', 'You complained about my noise! I am offended! I will play louder, on another island, for those who understand music!', '¡Te quejaste de mi ruido! ¡Me ofendo! ¡Tocaré más alto, en otra isla, para quien entiende de música!', 'Tu t’es plaint de mon bruit ! Je suis vexé ! Je jouerai plus fort, sur une autre île, pour ceux qui comprennent la musique !', '僕の騒音に文句を言ったな！ 気を悪くしたぞ！ 音楽が分かる者のために、別の島でもっと大きく演奏する！')),
    say('stage6', [me('cara_tranquilo', 0.34, { pose: 'idle' })], P, L('Legal. Dois minutos de soneca. É um recorde para mim.', 'Cool. Two minutes of nap. That is a record for me.', 'Genial. Dos minutos de siesta. Es un récord para mí.', 'Cool. Deux minutes de sieste. C’est un record pour moi.', 'いいね。二分の昼寝。僕にとっては新記録だ。')),
    card('stage6', [me('cara_tranquilo', 0.4)], L('A SONECA INTERROMPIDA', 'THE INTERRUPTED NAP', 'LA SIESTA INTERRUMPIDA', 'LA SIESTE INTERROMPUE', '中断された昼寝'), L('Ele olha o horizonte, suspira e diz: Legal. E começa de novo.', 'He looks at the horizon, sighs and says: Cool. And starts over.', 'Mira el horizonte, suspira y dice: Genial. Y empieza de nuevo.', 'Il regarde l’horizon, soupire et dit : Cool. Et recommence.', '彼は水平線を眺め、ため息をついて言う。いいね。そして最初からやり直す。')),
  ],
};

export const CARA_TRANQUILO_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, lengthen(END_A), lengthen(END_B)];
