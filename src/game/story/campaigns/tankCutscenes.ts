import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, npc, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do TANK (código, sem vídeo). O protagonista usa `me('tank', ...)` (skin, chapéu e capa do jogador) e
 * fala como {player}. Brasa = `npc('c06')`, Sentinela = `fig('orc')`, Apagão e Dragão de Gelo = `fig('ice_dragon')`, Dragão Sombrio =
 * `fig('shadow_dragon')`. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const BRASA = L('Brasa', 'Brasa', 'Brasa', 'Brasa', 'ブラサ');
const SENTINELA = L('Sentinela', 'Sentinel', 'Centinela', 'Sentinelle', '見張り番');
const APAGAO = L('Apagão', 'The Void', 'El Apagón', 'Le Néant', 'アパゴン');
const DRAGAO = L('Dragão Sombrio', 'Shadow Dragon', 'Dragón Sombrío', 'Dragon des Ombres', '影のドラゴン');
const GELO = L('Dragão de Gelo', 'Ice Dragon', 'Dragón de Hielo', 'Dragon de Glace', '氷のドラゴン');
const ESPINHO = L('Espinho', 'Espinho', 'Espinho', 'Espinho', 'エスピーニョ');
const SAHUR = L('Sahur Evil', 'Sahur Evil', 'Sahur Evil', 'Sahur Evil', 'サフール・イービル');

const BRASA_NPC = (x: number) => npc('c06', x, { dir: 'left' });

/** Ato 1: o posto esfria. */
const C1: CodeCutscene = {
  id: 'tk_c1_posto',
  characterId: 'tank',
  music: 'mountain_pass',
  ambient: 'wind',
  beats: [
    card('stage4', [me('tank', 0.34, { pose: 'idle' })], L('SEM INCIDENTES', 'NO INCIDENTS', 'SIN INCIDENTES', 'SANS INCIDENT', '異常なし'), L('O Vulcão amanhece frio pela primeira vez', 'The Volcano wakes up cold for the first time', 'El Volcán amanece frío por primera vez', 'Le Volcan se réveille froid pour la première fois', '火山は初めて冷たい朝を迎える')),
    say('stage4', [me('tank', 0.34), BRASA_NPC(0.7)], BRASA, L('Tank! A Chama-Mãe esfriou. Olha o chão lá fora: uma trilha de cinza fria que sai do vulcão e entra no mar.', 'Tank! The Mother Flame has gone cold. Look outside: a trail of cold ash leaves the volcano and enters the sea.', '¡Tank! La Llama Madre se enfrió. Mira el suelo afuera: un rastro de ceniza fría sale del volcán y entra en el mar.', 'Tank ! La Flamme-Mère a refroidi. Regarde dehors : une traînée de cendre froide sort du volcan et entre dans la mer.', 'タンク！母なる炎が冷えた。外の地面を見ろ。冷たい灰の道が火山から海へ続いている。')),
    say('stage4', [me('tank', 0.34, { pose: 'idle' })], P, L('Dever é ficar. O posto precisa de mim. Mas a chama é o posto. Se ela some, o que eu guardo?', 'Duty is to stay. The post needs me. But the flame is the post. If it vanishes, what do I guard?', 'El deber es quedarse. El puesto me necesita. Pero la llama es el puesto. Si desaparece, ¿qué guardo?', 'Le devoir est de rester. Le poste a besoin de moi. Mais la flamme est le poste. Si elle disparaît, que garde-je ?', '務めとは、そこにいること。持ち場には私が必要だ。だが炎こそが持ち場だ。炎が消えたら、何を守るのか。')),
    say('stage4', [me('tank', 0.34), fig('orc', 0.7, { flip: true })], SENTINELA, L('Você pode ir, Tank. Eu fico. Dever é ficar, e eu sei ficar. Leve o diário: hoje, pela primeira vez, a linha não vai ser "sem incidentes".', 'You can go, Tank. I stay. Duty is to stay, and I know how to stay. Take the journal: today, for the first time, the line will not be "no incidents".', 'Puedes ir, Tank. Yo me quedo. El deber es quedarse, y yo sé quedarme. Llévate el diario: hoy, por primera vez, la línea no será "sin incidentes".', 'Tu peux partir, Tank. Je reste. Le devoir est de rester, et je sais rester. Prends le journal : aujourd’hui, pour la première fois, la ligne ne sera pas « sans incident ».', '行っていい、タンク。私は残る。務めとは残ることで、私は残れる。日誌を持っていけ。今日、初めて「異常なし」ではなくなる。')),
    card('stage4', [me('tank', 0.5, { pose: 'walk', path: walk(0.2, 0.7, 4400) })], L('A PRIMEIRA SAÍDA', 'THE FIRST DEPARTURE', 'LA PRIMERA SALIDA', 'LE PREMIER DÉPART', '初めての旅立ち'), L('Pela primeira vez, proteger é abandonar', 'For the first time, protecting means leaving', 'Por primera vez, proteger es abandonar', 'Pour la première fois, protéger c’est partir', '初めて、守ることは離れること')),
  ],
};

/** Ato 5: o Dragão Sombrio, coberto de cinza. */
const C2: CodeCutscene = {
  id: 'tk_c2_sombra',
  characterId: 'tank',
  music: 'medieval_library',
  beats: [
    card('stage6', [me('tank', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.7, { flip: true, opacity: 0.8 })], L('ONDE A LUZ TERMINA', 'WHERE THE LIGHT ENDS', 'DONDE LA LUZ TERMINA', 'OÙ LA LUMIÈRE S’ARRÊTE', '光の途切れる場所'), L('A trilha de cinza fria termina nas Trevas', 'The trail of cold ash ends in the Dark Isle', 'El rastro de ceniza fría termina en las Tinieblas', 'La traînée de cendre froide s’arrête dans les Ténèbres', '冷たい灰の道は闇の島で途切れる')),
    say('stage6', [me('tank', 0.34), fig('shadow_dragon', 0.7, { flip: true, opacity: 0.85 })], DRAGAO, L('Eu estava ocupado. Não sei por quê. Alguém mandou ficar, e eu fiquei, coberto dessa cinza. Era o Apagão.', 'I was busy. I do not know why. Someone told me to stay, and I stayed, covered in this ash. It was the Void.', 'Estaba ocupado. No sé por qué. Alguien me mandó quedarme, y me quedé, cubierto de esta ceniza. Era el Apagón.', 'J’étais occupé. Je ne sais pas pourquoi. Quelqu’un m’a dit de rester, et je suis resté, couvert de cette cendre. C’était le Néant.', '忙しかった。理由は分からない。誰かに留まれと言われて、この灰をかぶったまま留まった。アパゴンだった。')),
    say('stage6', [me('tank', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.7, { flip: true })], P, L('Alguém mandou, e você obedeceu. Eu sei como é. Passei a vida obedecendo ao posto. Não é culpa sua.', 'Someone ordered, and you obeyed. I know how that is. I spent my life obeying the post. It is not your fault.', 'Alguien lo ordenó, y obedeciste. Sé cómo es. Pasé la vida obedeciendo al puesto. No es tu culpa.', 'Quelqu’un a ordonné, et tu as obéi. Je sais ce que c’est. J’ai passé ma vie à obéir au poste. Ce n’est pas ta faute.', '誰かに命じられて従った。私にも分かる。私は一生、持ち場に従ってきた。君のせいじゃない。')),
    say('stage6', [me('tank', 0.34), fig('shadow_dragon', 0.7, { flip: true })], DRAGAO, L('Ele agora vai atrás da Chama-Mãe, no vulcão. Vá, guardião. Por favor. Antes que o seu posto se apague.', 'He is going after the Mother Flame now, at the volcano. Go, guardian. Please. Before your post goes out.', 'Ahora va tras la Llama Madre, en el volcán. Ve, guardián. Por favor. Antes de que se apague tu puesto.', 'Il va maintenant chercher la Flamme-Mère, au volcan. Va, gardien. S’il te plaît. Avant que ton poste ne s’éteigne.', '彼は今、火山の母なる炎を追っている。行け、番人。頼む。君の持ち場が消える前に。')),
    card('stage6', [me('tank', 0.5, { pose: 'walk', path: walk(0.2, 0.7, 4400) })], L('DE VOLTA AO POSTO', 'BACK TO THE POST', 'DE VUELTA AL PUESTO', 'RETOUR AU POSTE', '持ち場へ'), L('Dessa vez, a promessa viaja junto', 'This time, the promise travels along', 'Esta vez, la promesa viaja con él', 'Cette fois, la promesse voyage avec lui', '今度は、約束も一緒に旅をする')),
  ],
};

/** Ato 6: o vulto diante da forja, antes do duelo. */
const C3: CodeCutscene = {
  id: 'tk_c3_ultimo',
  characterId: 'tank',
  music: 'comic_hero',
  beats: [
    card('stage4_dusk', [me('tank', 0.34, { pose: 'idle' }), fig('orc', 0.18, { h: 0.42 })], L('O ÚLTIMO TURNO', 'THE LAST SHIFT', 'EL ÚLTIMO TURNO', 'LE DERNIER QUART', '最後の当番'), L('A chama está do tamanho de uma vela', 'The flame is the size of a candle', 'La llama es del tamaño de una vela', 'La flamme a la taille d’une bougie', '炎はろうそくほどに縮んだ')),
    say('stage4_dusk', [me('tank', 0.34), fig('orc', 0.18, { h: 0.42 })], SENTINELA, L('Tank. Voltou antes do previsto. Tem um vulto diante da forja. Ele não ataca. Ele apaga.', 'Tank. You are back sooner than planned. There is a figure in front of the forge. It does not attack. It puts out.', 'Tank. Volviste antes de lo previsto. Hay una silueta frente a la forja. No ataca. Apaga.', 'Tank. Tu es revenu plus tôt que prévu. Il y a une silhouette devant la forge. Elle n’attaque pas. Elle éteint.', 'タンク。予定より早く戻ったな。鍛冶場の前に人影がある。攻撃はしない。消すだけだ。')),
    act('stage4_dusk', [me('tank', 0.3, { pose: 'idle' }), fig('ice_dragon', 0.82, { flip: true, opacity: 0.55 })], 4200, { tint: 'rgba(20,20,40,0.45)', sfx: [{ key: 'encounter', at: 1000, vol: 0.4 }], fx: ['darken'] }),
    say('stage4_dusk', [me('tank', 0.3), fig('ice_dragon', 0.72, { flip: true, opacity: 0.6 })], APAGAO, L('Todo posto acaba. Eu só chego primeiro. Você guardou a chama por cem anos e nunca perguntou se ela queria descansar.', 'Every post ends. I only arrive first. You guarded the flame for a hundred years and never asked if it wanted to rest.', 'Todo puesto termina. Yo solo llego primero. Guardaste la llama cien años y nunca preguntaste si quería descansar.', 'Tout poste finit. J’arrive seulement le premier. Tu as gardé la flamme cent ans sans jamais demander si elle voulait se reposer.', 'どんな持ち場もいつか終わる。私は先に来るだけだ。君は百年炎を守ったが、炎が休みたいかどうか聞いたことはない。')),
    say('stage4_dusk', [me('tank', 0.3, { pose: 'idle' }), fig('ice_dragon', 0.72, { flip: true, opacity: 0.6 })], P, L('Dever não é lugar. É promessa. E eu prometi que a chama volta. Em guarda, Apagão.', 'Duty is not a place. It is a promise. And I promised the flame returns. On guard, Void.', 'El deber no es un lugar. Es una promesa. Y prometí que la llama vuelve. En guardia, Apagón.', 'Le devoir n’est pas un lieu. C’est une promesse. Et j’ai promis que la flamme reviendrait. En garde, Néant.', '務めとは場所ではなく、約束だ。そして私は炎が戻ると約束した。構えろ、アパゴン。')),
  ],
};

/** Final A: a chama que voltou. */
const END_A: CodeCutscene = {
  id: 'tk_end_a',
  characterId: 'tank',
  music: 'comic_hero',
  beats: [
    act('stage4', [me('tank', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage4', [me('tank', 0.34), fig('shadow_dragon', 0.7, { flip: true })], P, L('Eu baixei a guarda e te ouvi. O frio não vence quando ninguém o enfrenta sozinho. A chama volta.', 'I lowered my guard and listened to you. Cold does not win when nobody faces it alone. The flame returns.', 'Bajé la guardia y te escuché. El frío no gana cuando nadie lo enfrenta solo. La llama vuelve.', 'J’ai baissé ma garde et je t’ai écouté. Le froid ne gagne pas quand personne ne l’affronte seul. La flamme revient.', '私は構えを解いて君の話を聞いた。誰もひとりで立ち向かわなければ、寒さは勝てない。炎は戻る。')),
    say('stage4_dusk', [me('tank', 0.34), BRASA_NPC(0.66)], BRASA, L('A Chama-Mãe subiu da forja! O vulcão inteiro está laranja! Eu estou chorando fumaça, Tank, desculpa.', 'The Mother Flame rose from the forge! The whole volcano is orange! I am crying smoke, Tank, sorry.', '¡La Llama Madre subió de la forja! ¡Todo el volcán está naranja! Estoy llorando humo, Tank, perdón.', 'La Flamme-Mère est montée de la forge ! Tout le volcan est orange ! Je pleure de la fumée, Tank, pardon.', '母なる炎が鍛冶場から立ち上った！火山全体がオレンジ色だ！煙の涙が出てるよ、タンク、ごめん。')),
    say('stage4_dusk', [me('tank', 0.34), fig('sahur_evil', 0.66, { flip: true })], SAHUR, L('Sentei no trono uma vez. Uma vez só. Entrego o posto. Pode me castigar.', 'I sat on the throne once. Only once. I hand the post back. You may punish me.', 'Me senté en el trono una vez. Solo una. Devuelvo el puesto. Puedes castigarme.', 'Je me suis assis sur le trône une fois. Une seule. Je rends le poste. Tu peux me punir.', '玉座に一度だけ座った。一度だけだ。持ち場は返す。罰してくれていい。')),
    say('stage4_dusk', [me('tank', 0.4, { pose: 'idle' })], P, L('Sentou. Uma vez. Perdoado. Dever não é lugar. É promessa. Promessas viajam.', 'You sat. Once. Forgiven. Duty is not a place. It is a promise. Promises travel.', 'Te sentaste. Una vez. Perdonado. El deber no es un lugar. Es una promesa. Las promesas viajan.', 'Tu t’es assis. Une fois. Pardonné. Le devoir n’est pas un lieu. C’est une promesse. Les promesses voyagent.', '座った。一度だけ。許す。務めとは場所ではなく、約束だ。約束は旅をする。')),
    card('stage4_dusk', [me('tank', 0.4)], L('A CHAMA QUE VOLTOU', 'THE FLAME THAT RETURNED', 'LA LLAMA QUE VOLVIÓ', 'LA FLAMME QUI EST REVENUE', '帰ってきた炎'), L('No diário: "Saí. Voltei. Sem incidentes."', 'In the journal: "Left. Returned. No incidents."', 'En el diario: "Salí. Volví. Sin incidentes."', 'Dans le journal : « Parti. Revenu. Sans incident. »', '日誌には「出た。戻った。異常なし」')),
  ],
};

/** Final B: o posto esquecido. */
const END_B: CodeCutscene = {
  id: 'tk_end_b',
  characterId: 'tank',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    act('stage4', [me('tank', 0.34, { pose: 'idle' }), fig('ice_dragon', 0.7, { flip: true, opacity: 0.55, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash', 'shake'], sfx: [{ key: 'hit_heavy', at: 400, vol: 0.5 }] }),
    say('stage4', [me('tank', 0.34), fig('shadow_dragon', 0.7, { flip: true, pose: 'hurt' })], DRAGAO, L('Eu tentei avisar. O Apagão estava preso na minha sombra. Agora a luz que me sustentava se apagou junto.', 'I tried to warn you. The Void was trapped in my shadow. Now the light that sustained me went out with it.', 'Intenté avisarte. El Apagón estaba atrapado en mi sombra. Ahora la luz que me sostenía se apagó con él.', 'J’ai essayé de te prévenir. Le Néant était pris dans mon ombre. Maintenant la lumière qui me soutenait s’est éteinte avec lui.', '警告しようとした。アパゴンは私の影に囚われていた。今、私を支えていた光も一緒に消えた。')),
    say('stage4_dusk', [me('tank', 0.34, { pose: 'idle' })], P, L('Eu bati antes de ouvir. A chama voltou, mas o preço foi você. Eu te levo para o posto. Eu cuido de você, por dever.', 'I struck before listening. The flame returned, but the price was you. I will take you to the post. I will look after you, out of duty.', 'Golpeé antes de escuchar. La llama volvió, pero el precio fuiste tú. Te llevo al puesto. Te cuido, por deber.', 'J’ai frappé avant d’écouter. La flamme est revenue, mais le prix, c’est toi. Je t’emmène au poste. Je veille sur toi, par devoir.', '聞く前に殴ってしまった。炎は戻ったが、代償は君だった。持ち場へ連れていく。務めとして、君を看る。')),
    say('stage4_dusk', [me('tank', 0.34), BRASA_NPC(0.66)], BRASA, L('A forja acendeu, mas o clima está pesado. Fiz uma cama de palha para ele. Foi o que eu soube fazer, Tank.', 'The forge is lit, but the mood is heavy. I made him a bed of straw. It was all I knew how to do, Tank.', 'La forja se encendió, pero el ambiente está pesado. Le hice una cama de paja. Fue lo que supe hacer, Tank.', 'La forge est allumée, mais l’ambiance est lourde. Je lui ai fait un lit de paille. C’est tout ce que j’ai su faire, Tank.', '鍛冶場に火は入ったが、空気は重い。藁のベッドを作った。それしかできなかったよ、タンク。')),
    act('stage4_dusk', [me('tank', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.66, { flip: true, opacity: 0.7, pose: 'hurt' })], 4600, { shot: true, tint: 'rgba(255,150,60,0.15)', icons: [{ name: 'fire', x: 0.5, y: 0.6, size: 70 }] }),
    card('stage4_dusk', [me('tank', 0.4)], L('O POSTO ESQUECIDO', 'THE FORGOTTEN POST', 'EL PUESTO OLVIDADO', 'LE POSTE OUBLIÉ', '忘れられた持ち場'), L('No diário: "Incidente: um dragão."', 'In the journal: "Incident: a dragon."', 'En el diario: "Incidente: un dragón."', 'Dans le journal : « Incident : un dragon. »', '日誌には「異常：ドラゴン一頭」')),
  ],
};

export const TANK_CUTSCENES: CodeCutscene[] = [C1, C2, C3, lengthen(END_A), lengthen(END_B)];
