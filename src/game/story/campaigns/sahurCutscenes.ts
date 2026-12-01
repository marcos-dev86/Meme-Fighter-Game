import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do SAHUR (código, sem vídeo). O protagonista usa `me('sahur', ...)` e fala como {player} (alegre, cheio de
 * onomatopeias). O irmão = `fig('sahur_evil')`, o Silêncio = `fig('ninja')`, o Tank = `fig('tank')`. Pipoca, Marina, Toinho, Zeca e
 * Sigma Boy falam só por nome. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const PIPOCA = L('Pipoca', 'Pipoca', 'Pipoca', 'Pipoca', 'ポップコーン');
const MARINA = L('Marina', 'Marina', 'Marina', 'Marina', 'マリーナ');
const ZECA = L('Zeca', 'Zeca', 'Zeca', 'Zeca', 'ゼカ');
const TANK = L('Tank', 'Tank', 'Tank', 'Tank', 'タンク');
const EVIL = L('Sahur Evil', 'Sahur Evil', 'Sahur Evil', 'Sahur Evil', 'サフール・イービル');
const SIGMA = L('Sigma Boy', 'Sigma Boy', 'Sigma Boy', 'Sigma Boy', 'シグマボーイ');
const SILENCIO = L('O Silêncio', 'The Silence', 'El Silencio', 'Le Silence', '静寂');

/** Ato 1: o tambor mudo, na praça. */
const C1: CodeCutscene = {
  id: 'sa_c1_mudo',
  characterId: 'sahur',
  music: 'comic_hero',
  beats: [
    card('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' })], L('TUM SEM TUM', 'TUM WITHOUT TUM', 'TUM SIN TUM', 'TOUM SANS TOUM', 'トンのないトン'), L('O despertador do mundo ficou mudo', 'The world’s alarm clock went silent', 'El despertador del mundo se quedó mudo', 'Le réveil du monde est resté muet', '世界の目覚ましが沈黙した')),
    say('stage2_dusk', [me('sahur', 0.34)], PIPOCA, L('TUM! TUM! Cadê o tum? Hoje eu acordei sozinha e foi muito estranho! Conserta, Sahur!', 'TUM! TUM! Where is the tum? Today I woke up on my own and it was very strange! Fix it, Sahur!', '¡TUM! ¡TUM! ¿Dónde está el tum? ¡Hoy desperté sola y fue muy raro! ¡Arréglalo, Sahur!', 'TOUM ! TOUM ! Où est le toum ? Aujourd’hui je me suis réveillée toute seule et c’était très bizarre ! Répare ça, Sahur !', 'トン！トン！トンはどこ？今日はひとりで起きて、すごく変な感じだったよ！直して、サフール！')),
    say('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' })], P, L('Tum... tum? Nada! O tambor soa mudo, Pipoca! Mas eu vou achar as três batidas que se perderam, a da Terra, a do Fogo e a do Gelo!', 'Tum... tum? Nothing! The drum sounds mute, Pipoca! But I will find the three beats that were lost, the Earth’s, the Fire’s and the Ice’s!', '¿Tum... tum? ¡Nada! ¡El tambor suena mudo, Pipoca! ¡Pero voy a encontrar los tres golpes perdidos, el de la Tierra, el del Fuego y el del Hielo!', 'Toum... toum ? Rien ! Le tambour sonne muet, Pipoca ! Mais je vais retrouver les trois frappes perdues, celle de la Terre, celle du Feu et celle de la Glace !', 'トン…トン？何も鳴らない！太鼓が無音だよ、ポップコーン！でも失くした三つの拍、大地と炎と氷の拍を見つけるよ！')),
    say('stage2_dusk', [me('sahur', 0.34)], MARINA, L('Abri a loja às dez! Às dez! Sem o seu tambor, até a campainha ficou sem graça. Traga o tum de volta!', 'I opened the shop at ten! At ten! Without your drum, even the doorbell lost its charm. Bring the tum back!', '¡Abrí la tienda a las diez! ¡A las diez! Sin tu tambor, hasta el timbre perdió la gracia. ¡Trae el tum de vuelta!', 'J’ai ouvert la boutique à dix heures ! À dix heures ! Sans ton tambour, même la sonnette a perdu son charme. Ramène le toum !', '店を10時に開けたのよ！10時に！太鼓がないと呼び鈴もつまらないの。トンを取り戻して！')),
    card('stage2_dusk', [me('sahur', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4600) })], L('AS TRÊS BATIDAS', 'THE THREE BEATS', 'LOS TRES GOLPES', 'LES TROIS FRAPPES', '三つの拍'), L('Terra, Fogo e Gelo. A Grande Festa não espera', 'Earth, Fire and Ice. The Grand Party will not wait', 'Tierra, Fuego y Hielo. La Gran Fiesta no espera', 'Terre, Feu et Glace. La Grande Fête n’attend pas', '大地、炎、氷。大宴会は待ってくれない')),
  ],
};

/** Ato 2: a batida da Terra, no portão da Ilha dos Cães. */
const C2: CodeCutscene = {
  id: 'sa_c2_terra',
  characterId: 'sahur',
  music: 'goblin_king',
  beats: [
    card('stage10', [me('sahur', 0.34, { pose: 'idle' })], L('A BATIDA DA TERRA', 'THE BEAT OF THE EARTH', 'EL GOLPE DE LA TIERRA', 'LA FRAPPE DE LA TERRE', '大地の拍'), L('Nas patas do Tank, o tempo de quem nunca sai do passo', 'In the Tank’s paws, the time of one who never leaves the step', 'En las patas del Tank, el tiempo de quien nunca se sale del paso', 'Dans les pattes du Tank, le temps de celui qui ne quitte jamais le pas', 'タンクの足元に、歩調を決して外さない者の時間')),
    say('stage10', [me('sahur', 0.34), fig('tank', 0.72, { flip: true })], TANK, L('Uma batida só: pé esquerdo, pé direito, posto, dever. Quer a batida da Terra? Prove que o seu ritmo aguenta o meu peso.', 'One beat only: left foot, right foot, post, duty. Want the beat of the Earth? Prove your rhythm can hold my weight.', 'Un solo golpe: pie izquierdo, pie derecho, puesto, deber. ¿Quieres el golpe de la Tierra? Demuestra que tu ritmo aguanta mi peso.', 'Une seule frappe : pied gauche, pied droit, poste, devoir. Tu veux la frappe de la Terre ? Prouve que ton rythme supporte mon poids.', '拍はひとつだけ。左足、右足、持ち場、務め。大地の拍がほしいか？お前のリズムが俺の重さに耐えられると証明してみろ。')),
    say('stage10', [me('sahur', 0.34, { pose: 'idle' }), fig('tank', 0.72, { flip: true })], P, L('Tum, tum! Eu aceito! Meu ritmo é de festa, mas o meu coração é de tronco, firme como a terra!', 'Tum, tum! I accept! My rhythm is party, but my heart is trunk, firm as the earth!', '¡Tum, tum! ¡Acepto! Mi ritmo es de fiesta, pero mi corazón es de tronco, firme como la tierra.', 'Toum, toum ! J’accepte ! Mon rythme est celui de la fête, mais mon cœur est un tronc, ferme comme la terre !', 'トン、トン！受けて立つよ！僕のリズムはお祭りだけど、心は幹、大地みたいに揺るがない！')),
    act('stage10', [me('sahur', 0.3, { pose: 'idle' }), fig('tank', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(255,170,60,0.14)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 3: o irmão desafinado, no vulcão. */
const C3: CodeCutscene = {
  id: 'sa_c3_irmao',
  characterId: 'sahur',
  music: 'goblin_king',
  beats: [
    card('stage8', [me('sahur', 0.34, { pose: 'idle' })], L('IRMÃO DESAFINADO', 'OUT-OF-TUNE BROTHER', 'HERMANO DESAFINADO', 'FRÈRE DÉSACCORDÉ', '調子外れの兄弟'), L('A batida do Fogo tem dois donos', 'The beat of Fire has two owners', 'El golpe del Fuego tiene dos dueños', 'La frappe du Feu a deux propriétaires', '炎の拍には持ち主が二人いる')),
    say('stage8', [me('sahur', 0.34), fig('sahur_evil', 0.72, { flip: true })], EVIL, L('Tum, tum, tum... e nada soa certo, irmão. Você bate bonito, eu bato torto, e a batida do Fogo é minha. Não estou com raiva. Só estou desafinado.', 'Tum, tum, tum... and nothing sounds right, brother. You beat pretty, I beat crooked, and the beat of Fire is mine. I am not angry. I am just out of tune.', 'Tum, tum, tum... y nada suena bien, hermano. Tú tocas bonito, yo toco torcido, y el golpe del Fuego es mío. No estoy enojado. Solo estoy desafinado.', 'Toum, toum, toum... et rien ne sonne juste, frère. Toi tu frappes joliment, moi de travers, et la frappe du Feu est à moi. Je ne suis pas en colère. Je suis juste désaccordé.', 'トン、トン、トン…何も合わないんだ、兄弟。お前は綺麗に叩き、俺は歪に叩く。炎の拍は俺のものだ。怒ってるんじゃない。ただ調子が外れてるだけさ。')),
    say('stage8', [me('sahur', 0.34, { pose: 'idle' }), fig('sahur_evil', 0.72, { flip: true })], P, L('Tum! Então vamos tocar juntos, na briga mesmo! Eu bato, você bate, e a batida escolhe quem fica com ela!', 'Tum! Then let us play together, in the fight itself! I beat, you beat, and the beat chooses who keeps it!', '¡Tum! ¡Entonces toquemos juntos, en plena pelea! Yo toco, tú tocas, y el golpe elige quién se lo queda.', 'Toum ! Alors jouons ensemble, en plein combat ! Je frappe, tu frappes, et la frappe choisit qui la garde !', 'トン！じゃあ戦いながら一緒に演奏しよう！僕が叩いて、君が叩いて、拍が持ち主を選ぶんだ！')),
    act('stage8', [me('sahur', 0.3, { pose: 'idle' }), fig('sahur_evil', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(255,90,40,0.18)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 4: a batida do Gelo, no cume. */
const C4: CodeCutscene = {
  id: 'sa_c4_escuta',
  characterId: 'sahur',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage6', [me('sahur', 0.34, { pose: 'idle' })], L('APRENDER A ESCUTAR', 'LEARNING TO LISTEN', 'APRENDER A ESCUCHAR', 'APPRENDRE À ÉCOUTER', '耳を澄ますことを学ぶ'), L('Uma batida lenta, de uma vez por século', 'A slow beat, once in a century', 'Un golpe lento, una vez por siglo', 'Une frappe lente, une fois par siècle', '百年に一度の、ゆっくりした拍')),
    say('stage6', [me('sahur', 0.34)], SIGMA, L('Sigma, sigma. A terceira batida não se toca: se escuta. Fique quieto por um instante. Ela já está dentro de você.', 'Sigma, sigma. The third beat is not played: it is heard. Be still for a moment. It is already inside you.', 'Sigma, sigma. El tercer golpe no se toca: se escucha. Quédate quieto un instante. Ya está dentro de ti.', 'Sigma, sigma. La troisième frappe ne se joue pas : elle s’écoute. Reste immobile un instant. Elle est déjà en toi.', 'シグマ、シグマ。三つ目の拍は演奏するものじゃない、聞くものだ。しばらく静かにしていろ。もうお前の中にある。')),
    say('stage6', [me('sahur', 0.34, { pose: 'idle' })], P, L('Tum... Eu escuto. É devagar, é lento, é quase um suspiro. Parece o meu coração quando eu paro de correr.', 'Tum... I hear it. It is slow, it is gentle, it is almost a sigh. It sounds like my heart when I stop running.', 'Tum... Lo escucho. Es despacio, es lento, es casi un suspiro. Suena como mi corazón cuando dejo de correr.', 'Toum... Je l’entends. C’est lent, doux, presque un soupir. On dirait mon cœur quand je cesse de courir.', 'トン…聞こえる。ゆっくりで、穏やかで、ほとんどため息みたい。走るのをやめたときの僕の心臓みたいだ。')),
    act('stage6', [me('sahur', 0.34, { pose: 'idle' })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
  ],
};

/** Ato 5: o ladrão de sons, na praça. */
const C5: CodeCutscene = {
  id: 'sa_c5_silencio',
  characterId: 'sahur',
  music: 'goblin_king',
  beats: [
    card('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' })], L('O SILÊNCIO', 'THE SILENCE', 'EL SILENCIO', 'LE SILENCE', '静寂'), L('Um ladrão de sons quer a festa muda', 'A sound thief wants the party mute', 'Un ladrón de sonidos quiere la fiesta muda', 'Un voleur de sons veut la fête muette', '音の泥棒は宴を無音にしたい')),
    say('stage2_dusk', [me('sahur', 0.34), fig('ninja', 0.72, { flip: true })], SILENCIO, L('...Eu levo os sons. O seu tambor, o mar, a praça. Ninguém me deu um som, então eu levo o dos outros. Entregue o tambor, Sahur.', '...I take the sounds. Your drum, the sea, the square. Nobody gave me a sound, so I take other people’s. Hand over the drum, Sahur.', '...Yo me llevo los sonidos. Tu tambor, el mar, la plaza. Nadie me dio un sonido, así que me llevo los de los demás. Entrega el tambor, Sahur.', '...Je prends les sons. Ton tambour, la mer, la place. Personne ne m’a donné de son, alors je prends ceux des autres. Rends le tambour, Sahur.', '…俺は音を奪う。お前の太鼓、海、広場。誰も俺に音をくれなかったから、他人の音をもらう。太鼓を渡せ、サフール。')),
    say('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' }), fig('ninja', 0.72, { flip: true })], P, L('Tum, tum! O tambor não é meu, é da festa. Mas eu aceito o duelo. As três batidas estão comigo!', 'Tum, tum! The drum is not mine, it belongs to the party. But I accept the duel. The three beats are with me!', '¡Tum, tum! El tambor no es mío, es de la fiesta. Pero acepto el duelo. ¡Los tres golpes están conmigo!', 'Toum, toum ! Le tambour n’est pas à moi, il est à la fête. Mais j’accepte le duel. Les trois frappes sont avec moi !', 'トン、トン！太鼓は僕のものじゃない、宴のものだ。でも決闘は受けるよ。三つの拍は僕と一緒だ！')),
    act('stage2_dusk', [me('sahur', 0.3, { pose: 'idle' }), fig('ninja', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(40,30,80,0.2)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Final A: a batida que faltava. */
const END_A: CodeCutscene = {
  id: 'sa_end_a',
  characterId: 'sahur',
  music: 'comic_hero',
  beats: [
    act('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' }), fig('ninja', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('stage2_dusk', [me('sahur', 0.34), fig('ninja', 0.7, { flip: true })], SILENCIO, L('Mas eu não sei tocar nada.', 'But I cannot play anything.', 'Pero yo no sé tocar nada.', 'Mais je ne sais rien jouer.', 'でも僕は何も弾けない。')),
    say('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' }), fig('ninja', 0.7, { flip: true })], P, L('Tum. Esse você sabe. Vem! A Grande Festa começa com as três batidas ao mesmo tempo, e a sua é a que faltava!', 'Tum. That one you know. Come on! The Grand Party starts with all three beats at once, and yours is the one that was missing!', 'Tum. Ese sí lo sabes. ¡Ven! La Gran Fiesta empieza con los tres golpes a la vez, ¡y el tuyo es el que faltaba!', 'Toum. Celui-là, tu le sais. Viens ! La Grande Fête commence avec les trois frappes à la fois, et la tienne est celle qui manquait !', 'トン。それなら知っているだろう。おいで！大宴会は三つの拍が同時に鳴って始まる、そして君の拍が足りなかったものだ！')),
    say('stage2_dusk', [me('sahur', 0.34), fig('sahur_evil', 0.72, { flip: true })], EVIL, L('Eu estava só passando por aqui. Não foi de propósito que o tambor me acompanhou. Tum.', 'I was just passing by. It was not on purpose that the drum followed me. Tum.', 'Solo pasaba por aquí. No fue a propósito que el tambor me acompañó. Tum.', 'Je passais juste par là. Ce n’est pas exprès si le tambour m’a suivi. Toum.', 'たまたま通りかかっただけだ。太鼓がついてきたのはわざとじゃない。トン。')),
    card('stage2_dusk', [me('sahur', 0.4)], L('A BATIDA QUE FALTAVA', 'THE MISSING BEAT', 'EL GOLPE QUE FALTABA', 'LA FRAPPE QUI MANQUAIT', '足りなかった一拍'), L('A quarta batida era a de quem escuta', 'The fourth beat was the one of whoever listens', 'El cuarto golpe era el de quien escucha', 'La quatrième frappe était celle de celui qui écoute', '四つ目の拍は、耳を澄ます者の拍だった')),
  ],
};

/** Final B: a festa sem o tum. */
const END_B: CodeCutscene = {
  id: 'sa_end_b',
  characterId: 'sahur',
  music: 'comic_hero',
  beats: [
    act('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' }), fig('ninja', 0.7, { flip: true, pose: 'hurt' })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'encounter', at: 1200, vol: 0.4 }] }),
    say('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' })], P, L('Tum... tum. Só duas batidas. O tambor ressoou quebrado, mas a praça dança igual!', 'Tum... tum. Only two beats. The drum rang out broken, but the square dances all the same!', 'Tum... tum. Solo dos golpes. El tambor resonó quebrado, ¡pero la plaza baila igual!', 'Toum... toum. Seulement deux frappes. Le tambour a résonné de travers, mais la place danse quand même !', 'トン…トン。二つの拍だけ。太鼓は欠けた音で響いたけど、広場はそれでも踊ってる！')),
    say('stage2_dusk', [me('sahur', 0.34)], PIPOCA, L('Todo mundo dança torto igual! É a festa mais engraçada do mundo! Mas ainda falta o terceiro tum, né?', 'Everybody dances crooked the same way! It is the funniest party in the world! But the third tum is still missing, right?', '¡Todos bailan torcido igual! ¡Es la fiesta más graciosa del mundo! Pero todavía falta el tercer tum, ¿no?', 'Tout le monde danse de travers pareil ! C’est la fête la plus drôle du monde ! Mais il manque encore le troisième toum, non ?', 'みんな同じようにぎこちなく踊ってる！世界一おかしな宴だよ！でも三つ目のトンがまだ足りないよね？')),
    say('stage2_dusk', [me('sahur', 0.34, { pose: 'idle' })], P, L('Tum! Ano que vem eu procuro. Prometo. Tum, tum, tum, Sahur!', 'Tum! Next year I will look for it. I promise. Tum, tum, tum, Sahur!', '¡Tum! El año que viene lo busco. Lo prometo. ¡Tum, tum, tum, Sahur!', 'Toum ! L’année prochaine, je le cherche. Promis. Toum, toum, toum, Sahur !', 'トン！来年、探すよ。約束する。トン、トン、トン、サフール！')),
    card('stage2_dusk', [me('sahur', 0.4)], L('A FESTA SEM O TUM', 'THE PARTY WITHOUT THE TUM', 'LA FIESTA SIN EL TUM', 'LA FÊTE SANS LE TOUM', 'トンのない宴'), L('Um final leve, com gancho para o ano seguinte', 'A light ending, with a hook for the following year', 'Un final ligero, con gancho para el año siguiente', 'Une fin légère, avec un crochet pour l’année suivante', '来年へ続く、軽やかな結末')),
  ],
};

export const SAHUR_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, C5, lengthen(END_A), lengthen(END_B)];
