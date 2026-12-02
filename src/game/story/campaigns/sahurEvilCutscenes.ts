import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, say } from './cutsceneKit';

/**
 * Cutscenes da campanha do SAHUR EVIL (código, sem vídeo). O protagonista usa `me('sahur_evil', ...)` e fala como {player}
 * (teatral, faz discurso até para abrir uma lata, esconde que só quer uma festa). Troll Face = `fig('troll_face')`, Tank =
 * `fig('tank')`, os irmãos = `fig('sahur_god')` e `fig('sahur')`. Espinho e Violeta falam só por nome. Todo texto é
 * [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const TROLL = L('Troll Face', 'Troll Face', 'Troll Face', 'Troll Face', 'トロールフェイス');
const TANK = L('Tank', 'Tank', 'Tank', 'Tank', 'タンク');
const ESPINHO = L('Espinho', 'Espinho', 'Espinho', 'Espinho', 'エスピーニョ');
const VIOLETA = L('Violeta', 'Violeta', 'Violeta', 'Violeta', 'ヴィオレッタ');
const GOD = L('Sahur God', 'Sahur God', 'Sahur God', 'Sahur God', 'サフール・ゴッド');
const SAHUR = L('Sahur', 'Sahur', 'Sahur', 'Sahur', 'サフール');

/** Ato 1: o plano magnífico, no vulcão. */
const C1: CodeCutscene = {
  id: 'se_c1_plano',
  characterId: 'sahur_evil',
  music: 'goblin_king',
  beats: [
    card('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], L('O PLANO MAGNÍFICO', 'THE MAGNIFICENT PLAN', 'EL PLAN MAGNÍFICO', 'LE PLAN MAGNIFIQUE', '壮大な計画'), L('Todo vilão precisa de um plano', 'Every villain needs a plan', 'Todo villano necesita un plan', 'Tout méchant a besoin d’un plan', '悪役には計画が必要だ')),
    say('stage8', [me('sahur_evil', 0.34), fig('tank', 0.72, { flip: true })], TANK, L('Evil, de novo? Eu guardo o trono desde antes de você aprender a rir de vilão. O trono não aceita carta, nem ameaça, nem figurino.', 'Evil, again? I have guarded the throne since before you learned to laugh like a villain. The throne accepts no letters, no threats and no costumes.', 'Evil, ¿otra vez? Guardo el trono desde antes de que aprendieras a reír como villano. El trono no acepta cartas, ni amenazas, ni vestuario.', 'Evil, encore ? Je garde le trône depuis avant que tu apprennes à rire en méchant. Le trône n’accepte ni lettre, ni menace, ni costume.', 'イービル、またか？お前が悪役の笑い方を覚える前から、俺は玉座を守っている。玉座は手紙も脅しも衣装も受けつけない。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('tank', 0.72, { flip: true })], P, L('Mwahaha! Escute o meu plano magnífico, em doze partes, com intervalo! Eu vou tomar o Trono do Vulcão e ninguém vai me impedir!', 'Mwahaha! Hear my magnificent plan, in twelve parts, with an intermission! I will seize the Volcano Throne and nobody will stop me!', '¡Mwahaha! ¡Escucha mi plan magnífico, en doce partes, con intermedio! ¡Tomaré el Trono del Volcán y nadie me detendrá!', 'Mouahaha ! Écoute mon plan magnifique, en douze parties, avec entracte ! Je prendrai le Trône du Volcan et personne ne m’arrêtera !', 'ムハハハ！十二部構成、休憩つきの壮大な計画を聞け！俺は火山の玉座を奪う、誰にも止められん！')),
    say('stage8', [me('sahur_evil', 0.34), fig('tank', 0.72, { flip: true })], TANK, L('Boa sorte. Eu vou ficar aqui, com cadeira. Me chame quando chegar na parte doze.', 'Good luck. I will stay here, with a chair. Call me when you reach part twelve.', 'Buena suerte. Me quedaré aquí, con silla. Llámame cuando llegues a la parte doce.', 'Bonne chance. Je reste ici, avec une chaise. Appelle-moi quand tu arriveras à la partie douze.', '幸運を祈る。俺は椅子を持ってここにいる。十二部目に着いたら呼んでくれ。')),
    card('stage8', [me('sahur_evil', 0.4)], L('A VOZ DE VILÃO', 'THE VILLAIN’S VOICE', 'LA VOZ DEL VILLANO', 'LA VOIX DU MÉCHANT', '悪役の声'), L('Primeiro, uma plateia para o ensaio', 'First, an audience for the rehearsal', 'Primero, un público para el ensayo', 'D’abord, un public pour la répétition', 'まずは稽古の観客から')),
  ],
};

/** Ato 2: o primeiro capanga. */
const C2: CodeCutscene = {
  id: 'se_c2_capangas',
  characterId: 'sahur_evil',
  music: 'comic_hero',
  beats: [
    card('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], L('CAPANGAS', 'HENCHMEN', 'SECUACES', 'SBIRES', '子分たち'), L('Ninguém tem plano sem gente', 'Nobody has a plan without people', 'Nadie tiene plan sin gente', 'Personne n’a de plan sans monde', '人がいなければ計画も立たない')),
    say('stage8', [me('sahur_evil', 0.34), fig('troll_face', 0.72, { flip: true })], TROLL, L('Um vilão procurando capanga? Eu trabalho sem contrato, sem hora e sem fidelidade. Qual a vantagem? Vamos ver quem engana quem.', 'A villain looking for a henchman? I work with no contract, no hours and no loyalty. What is the upside? Let us see who fools who.', '¿Un villano buscando secuaz? Trabajo sin contrato, sin horario y sin lealtad. ¿Qué ventaja hay? Veamos quién engaña a quién.', 'Un méchant qui cherche un sbire ? Je travaille sans contrat, sans horaires et sans fidélité. Où est l’avantage ? Voyons qui trompe qui.', '子分を探してる悪役？俺は契約なし、時間なし、忠誠なしで働く。何の得がある？どっちがだますか見ようぜ。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('troll_face', 0.72, { flip: true })], P, L('A vantagem é o figurino! E o discurso! E, quem sabe, bolo no fim. Eu nunca disse bolo. Esqueça o bolo.', 'The upside is the costume! And the speech! And, who knows, cake at the end. I never said cake. Forget the cake.', '¡La ventaja es el vestuario! ¡Y el discurso! Y, quién sabe, pastel al final. Nunca dije pastel. Olvida el pastel.', 'L’avantage, c’est le costume ! Et le discours ! Et, qui sait, du gâteau à la fin. Je n’ai jamais dit gâteau. Oublie le gâteau.', '得なのは衣装だ！それに演説も！ひょっとしたら最後にケーキも。ケーキとは言ってない。ケーキは忘れろ。')),
    say('stage8', [me('sahur_evil', 0.34), fig('troll_face', 0.72, { flip: true })], ESPINHO, L('Anotado. Primo, o senhor acabou de dizer bolo duas vezes. Eu estou dentro. E a Violeta e o Brasa também estão, é só chamar.', 'Noted. Cousin, you just said cake twice. I am in. And Violeta and Brasa are too, just call them.', 'Anotado. Primo, acabas de decir pastel dos veces. Estoy dentro. Y Violeta y Brasa también, solo llámalos.', 'Noté. Cousin, tu viens de dire gâteau deux fois. Je suis partant. Et Violeta et Brasa aussi, il suffit de les appeler.', 'メモした。兄さん、今ケーキって二回言ったよ。俺は乗る。ヴィオレッタもブラーザも乗るから、呼べばいい。')),
    act('stage8', [me('sahur_evil', 0.3, { pose: 'idle' }), fig('troll_face', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(255,90,40,0.18)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 3: as provas do trono. */
const C3: CodeCutscene = {
  id: 'se_c3_provas',
  characterId: 'sahur_evil',
  music: 'goblin_king',
  beats: [
    card('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], L('AS PROVAS DO TRONO', 'THE TRIALS OF THE THRONE', 'LAS PRUEBAS DEL TRONO', 'LES ÉPREUVES DU TRÔNE', '玉座の試練'), L('Força, sabedoria e coração', 'Strength, wisdom and heart', 'Fuerza, sabiduría y corazón', 'Force, sagesse et cœur', '力、知恵、そして心')),
    say('stage8', [me('sahur_evil', 0.34), fig('tank', 0.72, { flip: true })], TANK, L('Passou na força. Passou raspando na sabedoria. No coração, reprovado. Eu sei, você sabe, e o trono sabe.', 'Passed strength. Barely passed wisdom. Heart: failed. I know it, you know it, and the throne knows it.', 'Aprobó la fuerza. Aprobó raspando la sabiduría. En el corazón, reprobado. Yo lo sé, tú lo sabes y el trono lo sabe.', 'Réussi en force. De justesse en sagesse. Au cœur : échoué. Je le sais, tu le sais, et le trône le sait.', '力は合格。知恵はぎりぎり合格。心は不合格だ。俺も、お前も、玉座も知っている。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('tank', 0.72, { flip: true })], P, L('Reprovado? Eu? Que absurdo! Que ultraje! Eu exijo uma segunda chamada! ...Pode ser a terceira.', 'Failed? Me? Absurd! Outrageous! I demand a retake! ...A third one will do.', '¿Reprobado? ¿Yo? ¡Absurdo! ¡Qué ultraje! ¡Exijo una segunda convocatoria! ...Puede ser la tercera.', 'Échoué ? Moi ? Absurde ! Scandaleux ! J’exige un rattrapage ! ...Un troisième fera l’affaire.', '不合格？この俺が？ばかな！無礼だ！追試を要求する！…三回目でもいいぞ。')),
    say('stage8', [me('sahur_evil', 0.34), fig('tank', 0.72, { flip: true })], TANK, L('Vou escrever aprovado na ficha e fingir que não vi. Vá ao Gelo. O seu irmão anjo anda dizendo que quer treinar com você.', 'I will write passed on the sheet and pretend I did not see. Go to the Ice. Your angel brother keeps saying he wants to train with you.', 'Escribiré aprobado en la ficha y fingiré que no vi. Ve al Hielo. Tu hermano ángel dice que quiere entrenar contigo.', 'J’écrirai réussi sur la fiche et je ferai comme si je n’avais rien vu. Va sur la Glace. Ton frère ange dit qu’il veut s’entraîner avec toi.', '合格と書いて、見なかったことにしてやる。氷の島へ行け。天使の兄がお前と稽古したいと言っている。')),
    card('stage8', [me('sahur_evil', 0.4)], L('REPROVADO, MAS APROVADO', 'FAILED, BUT PASSED', 'REPROBADO, PERO APROBADO', 'ÉCHOUÉ, MAIS RÉUSSI', '不合格、だが合格')),
  ],
};

/** Ato 4: o irmão anjo, no cume do Gelo. */
const C4: CodeCutscene = {
  id: 'se_c4_anjo',
  characterId: 'sahur_evil',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage6', [me('sahur_evil', 0.34, { pose: 'idle' })], L('O IRMÃO ANJO', 'THE ANGEL BROTHER', 'EL HERMANO ÁNGEL', 'LE FRÈRE ANGE', '天使の兄'), L('Uma mão estendida no cume', 'A hand held out on the summit', 'Una mano extendida en la cima', 'Une main tendue au sommet', '頂上で差し出された手')),
    say('stage6', [me('sahur_evil', 0.34), fig('sahur_god', 0.72, { flip: true })], GOD, L('Irmão. Peço desculpas pela luz forte. Eu sei que ela ofusca. Eu estive a vida inteira acima da briga e esqueci de descer para ver quem brigava.', 'Brother. I apologize for the strong light. I know it dazzles. I spent my whole life above the quarrel and forgot to come down to see who was quarreling.', 'Hermano. Pido disculpas por la luz fuerte. Sé que ofusca. Estuve toda la vida por encima de la pelea y olvidé bajar a ver quién peleaba.', 'Frère. Je m’excuse pour la lumière trop forte. Je sais qu’elle éblouit. J’ai passé ma vie au-dessus de la dispute et j’ai oublié de descendre voir qui se disputait.', '兄弟。光が強くてすみません。まぶしいのは分かっています。私は一生を争いの上で過ごし、誰が争っているのか見に降りるのを忘れていました。')),
    say('stage6', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('sahur_god', 0.72, { flip: true })], P, L('...Você está brilhando mais fraco do que eu lembrava. Ou eu estou menos ofuscado. Tanto faz. Eu não vim conversar. Em guarda.', '...You are glowing dimmer than I remembered. Or I am less dazzled. Whatever. I did not come to talk. On guard.', '...Estás brillando más débil de lo que recordaba. O yo estoy menos ofuscado. Da igual. No vine a conversar. En guardia.', '...Tu brilles moins fort que dans mon souvenir. Ou je suis moins ébloui. Peu importe. Je ne suis pas venu parler. En garde.', '…思い出よりも光が弱いな。それとも俺が慣れたのか。まあいい。話しに来たんじゃない。構えろ。')),
    act('stage6', [me('sahur_evil', 0.3, { pose: 'idle' }), fig('sahur_god', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(255,200,90,0.14)', sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
    say('stage6', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('sahur', 0.6, { flip: true })], SAHUR, L('Tum! Eu cheguei atrasado, mas a batida estava boa! A gente podia tocar junto um dia. Eu faço o ritmo, o God ilumina, você incendeia!', 'Tum! I arrived late, but the beat was good! We could play together one day. I keep the rhythm, God lights it up, you set it on fire!', '¡Tum! ¡Llegué tarde, pero el golpe estuvo bueno! Podríamos tocar juntos algún día. ¡Yo marco el ritmo, God ilumina, tú incendias!', 'Toum ! Je suis arrivé en retard, mais la frappe était bonne ! On pourrait jouer ensemble un jour. Moi le rythme, God éclaire, toi tu enflammes !', 'トン！遅れて着いたけど、いい拍だったね！いつかいっしょに演奏しようよ。僕がリズム、ゴッドが照らして、君が燃やす！')),
  ],
};

/** Ato 5: a rebelião dos capangas, no vulcão. */
const C5: CodeCutscene = {
  id: 'se_c5_rebeliao',
  characterId: 'sahur_evil',
  music: 'goblin_king',
  beats: [
    card('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], L('A REBELIÃO', 'THE REBELLION', 'LA REBELIÓN', 'LA RÉBELLION', '子分の反乱'), L('Sem salário e sem festa, ninguém fica', 'With no pay and no party, nobody stays', 'Sin sueldo y sin fiesta, nadie se queda', 'Sans salaire et sans fête, personne ne reste', '給料も宴もなければ誰も残らない')),
    say('stage8', [me('sahur_evil', 0.34), fig('troll_face', 0.72, { flip: true })], TROLL, L('Chefe, preciso ser sincero: eu me demito. O contrato dizia salário, e o chefe me pagou em discurso. Sem rancor, tá?', 'Boss, I have to be honest: I quit. The contract said salary, and you paid me in speeches. No hard feelings, okay?', 'Jefe, debo ser sincero: renuncio. El contrato decía sueldo, y me pagó con discursos. Sin rencor, ¿vale?', 'Patron, je dois être honnête : je démissionne. Le contrat disait salaire, et vous m’avez payé en discours. Sans rancune, d’accord ?', 'ボス、正直に言う。俺は辞める。契約には給料とあったのに、払われたのは演説だった。恨みはないぜ？')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('troll_face', 0.72, { flip: true })], VIOLETA, L('Eu também vou. O tecido que eu escolhi continua no seu armário, de graça. Mas um vilão que não convida ninguém é só um cabide de capa.', 'I am leaving too. The fabric I chose stays in your closet, free. But a villain who invites nobody is just a cape hanger.', 'Yo también me voy. La tela que elegí se queda en tu armario, gratis. Pero un villano que no invita a nadie es solo un perchero de capa.', 'Je pars aussi. Le tissu que j’ai choisi reste dans ton placard, gratuit. Mais un méchant qui n’invite personne n’est qu’un cintre à cape.', '私も行くわ。選んだ生地はタダでクローゼットに残しておく。でも誰も招かない悪役は、マントの衣紋掛けにすぎないのよ。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'hurt' })], P, L('...Todos? Até a Violeta? Eu só queria... Esqueçam. Eu não quero mais capanga. Eu quero o trono, e vou ficar com ele sozinho. Mwahaha. Mwa. Ha.', '...All of you? Even Violeta? I only wanted... Forget it. I do not want henchmen anymore. I want the throne, and I will keep it alone. Mwahaha. Mwa. Ha.', '...¿Todos? ¿Hasta Violeta? Yo solo quería... Olvídenlo. Ya no quiero secuaces. Quiero el trono, y me lo quedaré solo. Mwahaha. Mwa. Ha.', '...Tous ? Même Violeta ? Je voulais seulement... Oubliez. Je ne veux plus de sbires. Je veux le trône, et je le garderai seul. Mouahaha. Mou. Ha.', '…全員？ヴィオレッタまで？俺はただ…もういい。子分はいらん。玉座だけでいい、ひとりで手に入れる。ムハハハ。ム。ハ。')),
    card('stage8', [me('sahur_evil', 0.4)], L('SÓ ELE E O TRONO', 'ONLY HIM AND THE THRONE', 'SOLO ÉL Y EL TRONO', 'LUI ET LE TRÔNE SEULEMENT', '彼と玉座だけ'), L('O último passo é o Tank', 'The last step is Tank', 'El último paso es Tank', 'La dernière étape, c’est Tank', '最後の関門はタンクだ')),
  ],
};

/** Ato 6: o guardião do trono. */
const C6: CodeCutscene = {
  id: 'se_c6_guardiao',
  characterId: 'sahur_evil',
  music: 'goblin_king',
  beats: [
    card('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], L('O GUARDIÃO DO TRONO', 'THE THRONE’S GUARDIAN', 'EL GUARDIÁN DEL TRONO', 'LE GARDIEN DU TRÔNE', '玉座の守護者'), L('Sem plateia, só o trono e o Tank', 'No audience, just the throne and Tank', 'Sin público, solo el trono y Tank', 'Sans public, seulement le trône et Tank', '観客なし、玉座とタンクだけ')),
    say('stage8', [me('sahur_evil', 0.34), fig('tank', 0.72, { flip: true })], TANK, L('Chegou a hora, Evil. Você sem capanga, eu sem sono, e o trono atrás de mim. Eu não quero te machucar. Mas eu também não saio daqui.', 'The time has come, Evil. You with no henchmen, me with no sleep, and the throne behind me. I do not want to hurt you. But I am not leaving either.', 'Llegó la hora, Evil. Tú sin secuaces, yo sin sueño, y el trono detrás de mí. No quiero lastimarte. Pero tampoco me voy de aquí.', 'L’heure est venue, Evil. Toi sans sbires, moi sans sommeil, et le trône derrière moi. Je ne veux pas te blesser. Mais je ne bouge pas d’ici non plus.', '時が来たな、イービル。お前は子分なし、俺は睡眠なし、背後には玉座。傷つけたくはない。だが俺もここを動かん。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('tank', 0.72, { flip: true })], P, L('Sem discurso. Sem plateia. Só eu e você. Eu acho que... eu prefiro assim, por mais estranho que seja. Em guarda, Tank.', 'No speech. No audience. Just you and me. I think... I prefer it this way, as strange as that is. On guard, Tank.', 'Sin discurso. Sin público. Solo tú y yo. Creo que... lo prefiero así, por raro que parezca. En guardia, Tank.', 'Pas de discours. Pas de public. Juste toi et moi. Je crois que... je préfère ainsi, aussi étrange que ce soit. En garde, Tank.', '演説なし。観客なし。お前と俺だけ。…案外このほうがいい、変な話だがな。構えろ、タンク。')),
    act('stage8', [me('sahur_evil', 0.3, { pose: 'idle' }), fig('tank', 0.74, { flip: true, pose: 'strong' })], 3600, { tint: 'rgba(255,60,20,0.22)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Final A: rei por um dia. */
const END_A: CodeCutscene = {
  id: 'se_end_a',
  characterId: 'sahur_evil',
  music: 'comic_hero',
  beats: [
    act('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('troll_face', 0.6, { flip: true }), fig('tank', 0.72, { flip: true })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('troll_face', 0.6, { flip: true })], P, L('Hoje é o meu aniversário. Entrem. Tem bolo. Eu nunca disse que queria festa. Eu só queria... gente. Obrigado por virem.', 'Today is my birthday. Come in. There is cake. I never said I wanted a party. I only wanted... people. Thank you for coming.', 'Hoy es mi cumpleaños. Pasen. Hay pastel. Nunca dije que quería fiesta. Solo quería... gente. Gracias por venir.', 'Aujourd’hui c’est mon anniversaire. Entrez. Il y a du gâteau. Je n’ai jamais dit que je voulais une fête. Je voulais seulement... du monde. Merci d’être venus.', '今日は俺の誕生日だ。入れ。ケーキがある。宴がしたいとは言ってない。ただ…人がほしかった。来てくれてありがとう。')),
    say('stage8', [me('sahur_evil', 0.34), fig('troll_face', 0.6, { flip: true })], TROLL, L('Bolo de graça! Primeira vez que eu sou enganado por uma coisa boa. Feliz aniversário, chefe.', 'Free cake! First time I got tricked by something good. Happy birthday, boss.', '¡Pastel gratis! Primera vez que me engañan con algo bueno. Feliz cumpleaños, jefe.', 'Du gâteau gratuit ! La première fois que je me fais avoir par quelque chose de bien. Joyeux anniversaire, patron.', 'タダのケーキ！いいことでだまされたのは初めてだ。誕生日おめでとう、ボス。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], TANK, L('Sentou. Uma vez. Perdoado. Amanhã o posto volta para mim, e o chapéu de festa fica aqui na parede.', 'Sat down. Once. Forgiven. Tomorrow the post comes back to me, and the party hat stays on the wall.', 'Se sentó. Una vez. Perdonado. Mañana el puesto vuelve a mí, y el gorro de fiesta se queda en la pared.', 'Il s’est assis. Une fois. Pardonné. Demain le poste me revient, et le chapeau de fête reste au mur.', '座った。一度だけ。許す。明日は持ち場が俺に戻り、パーティー帽は壁にかけておく。')),
    card('stage8', [me('sahur_evil', 0.4)], L('REI POR UM DIA', 'KING FOR A DAY', 'REY POR UN DÍA', 'ROI POUR UN JOUR', '一日だけの王'), L('O vilão mais feliz do vulcão', 'The happiest villain in the volcano', 'El villano más feliz del volcán', 'Le méchant le plus heureux du volcan', '火山でいちばん幸せな悪役')),
  ],
};

/** Final B: o rei sozinho. */
const END_B: CodeCutscene = {
  id: 'se_end_b',
  characterId: 'sahur_evil',
  music: 'goblin_king',
  ambient: 'wind',
  beats: [
    act('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], 3800, { shot: true, tint: 'rgba(40,20,20,0.3)', fx: ['darken'], sfx: [{ key: 'encounter', at: 1000, vol: 0.4 }] }),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], P, L('Eu sou o rei do vulcão. Ouçam o meu discurso. ...Eco, você concorda comigo? Obrigado. Você é o único que sempre concorda.', 'I am the king of the volcano. Hear my speech. ...Echo, do you agree with me? Thank you. You are the only one who always agrees.', 'Soy el rey del volcán. Escuchen mi discurso. ...Eco, ¿estás de acuerdo conmigo? Gracias. Eres el único que siempre está de acuerdo.', 'Je suis le roi du volcan. Écoutez mon discours. ...Écho, tu es d’accord avec moi ? Merci. Tu es le seul qui soit toujours d’accord.', '俺は火山の王だ。演説を聞け。…こだま、お前は賛成か？ありがとう。いつも賛成してくれるのはお前だけだ。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'hurt' })], TANK, L('Eu subo toda noite e levo um copo d’água. Ele diz que não precisa. Eu deixo o copo, de qualquer jeito.', 'I climb up every night and bring a glass of water. He says he does not need it. I leave the glass anyway.', 'Subo todas las noches y llevo un vaso de agua. Dice que no lo necesita. Dejo el vaso de todos modos.', 'Je monte chaque nuit et j’apporte un verre d’eau. Il dit qu’il n’en a pas besoin. Je laisse le verre quand même.', '俺は毎晩登って水を一杯持っていく。要らんと言うが、とにかくグラスは置いていく。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], P, L('...Sahur laranja, se você estiver ouvindo de algum lugar: eu não estou triste. Só estou... com o trono frio. Tum. Volte quando puder.', '...Orange Sahur, if you are listening from somewhere: I am not sad. I just have a cold throne. Tum. Come back when you can.', '...Sahur naranja, si estás escuchando desde algún lugar: no estoy triste. Solo tengo el trono frío. Tum. Vuelve cuando puedas.', '...Sahur orange, si tu m’entends de quelque part : je ne suis pas triste. J’ai juste un trône froid. Toum. Reviens quand tu peux.', '…オレンジのサフール、どこかで聞いているなら。悲しいわけじゃない。ただ玉座が冷たいだけだ。トン。来られるときに戻ってこい。')),
    card('stage8', [me('sahur_evil', 0.4)], L('O REI SOZINHO', 'THE LONELY KING', 'EL REY SOLITARIO', 'LE ROI SOLITAIRE', '孤独の王'), L('Um trono, um eco e um copo d’água', 'A throne, an echo and a glass of water', 'Un trono, un eco y un vaso de agua', 'Un trône, un écho et un verre d’eau', '玉座とこだまと一杯の水')),
  ],
};

/** Final C: o irmão do meio. */
const END_C: CodeCutscene = {
  id: 'se_end_c',
  characterId: 'sahur_evil',
  music: 'open_ocean',
  beats: [
    act('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('sahur', 0.6, { flip: true }), fig('sahur_god', 0.72, { flip: true })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('sahur', 0.6, { flip: true })], SAHUR, L('Tum! Uma banda com anjo, diabo e laranja! O vulcão bate no ritmo! Eu até esqueci de reclamar do calor.', 'Tum! A band with an angel, a devil and an orange one! The volcano beats in rhythm! I even forgot to complain about the heat.', '¡Tum! ¡Una banda con ángel, diablo y naranja! ¡El volcán late al ritmo! Hasta olvidé quejarme del calor.', 'Toum ! Un groupe avec un ange, un diable et un orange ! Le volcan bat en rythme ! J’en ai même oublié de me plaindre de la chaleur.', 'トン！天使と悪魔とオレンジのバンドだ！火山がリズムを刻んでる！暑いって文句を言うのも忘れたよ。')),
    say('stage8', [me('sahur_evil', 0.34), fig('sahur_god', 0.72, { flip: true })], GOD, L('Eu iluminei a cratera com muito cuidado. A luz fez sombra. Peço desculpas, irmão, por ter demorado tanto para descer.', 'I lit the crater with great care. The light cast a shadow. I apologize, brother, for taking so long to come down.', 'Iluminé el cráter con mucho cuidado. La luz hizo sombra. Pido disculpas, hermano, por haber tardado tanto en bajar.', 'J’ai éclairé le cratère avec beaucoup de soin. La lumière a fait de l’ombre. Je m’excuse, frère, d’avoir tant tardé à descendre.', '火口をとても慎重に照らしました。光が影を落としました。兄弟、降りてくるのが遅くなって申し訳ありません。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], P, L('Cale a boca, anjo. Toque. Tum! Eu sou o irmão do meio, e o meio é o lugar de onde se ouve os dois lados. Mwahaha! ...Foi uma boa risada, não foi?', 'Hush, angel. Play. Tum! I am the middle brother, and the middle is where you hear both sides. Mwahaha! ...That was a good laugh, was it not?', 'Cállate, ángel. Toca. ¡Tum! Soy el hermano del medio, y el medio es el lugar desde donde se oyen los dos lados. ¡Mwahaha! ...Fue una buena risa, ¿no?', 'Tais-toi, ange. Joue. Toum ! Je suis le frère du milieu, et le milieu est l’endroit d’où l’on entend les deux côtés. Mouahaha ! ...C’était un bon rire, non ?', '黙れ、天使。弾け。トン！俺は真ん中の兄弟だ、真ん中は両側の音が聞こえる場所だ。ムハハハ！…いい笑いだっただろ？')),
    card('stage8', [me('sahur_evil', 0.4)], L('O IRMÃO DO MEIO', 'THE MIDDLE BROTHER', 'EL HERMANO DEL MEDIO', 'LE FRÈRE DU MILIEU', '真ん中の兄弟'), L('Luz, ritmo e fogo no mesmo palco', 'Light, rhythm and fire on the same stage', 'Luz, ritmo y fuego en el mismo escenario', 'Lumière, rythme et feu sur la même scène', '光とリズムと炎が同じ舞台に')),
  ],
};

/** Final D: o vilão de plantão. */
const END_D: CodeCutscene = {
  id: 'se_end_d',
  characterId: 'sahur_evil',
  music: 'comic_hero',
  beats: [
    act('stage8', [me('sahur_evil', 0.34, { pose: 'idle' }), fig('tank', 0.72, { flip: true })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('stage8', [me('sahur_evil', 0.34), fig('tank', 0.72, { flip: true })], TANK, L('Vigie. Eu vou tirar a minha primeira folga. Rede, suco e nenhum trono por perto. Se aparecer turista, seja gentil.', 'Keep watch. I am going to take my first day off. Hammock, juice and no throne around. If a tourist shows up, be nice.', 'Vigila. Me tomaré mi primer día libre. Hamaca, jugo y ningún trono cerca. Si aparece un turista, sé amable.', 'Surveille. Je vais prendre mon premier jour de congé. Hamac, jus de fruit et aucun trône à l’horizon. Si un touriste arrive, sois gentil.', '見張りを頼む。俺は人生初の休みを取る。ハンモックとジュース、玉座は近くになし。観光客が来たら、親切にな。')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], P, L('Gentil? Eu? Mwahaha! ...Claro. Vilão de plantão atende, explica e, se pedirem, discursa. Em guarda, turista imaginário!', 'Nice? Me? Mwahaha! ...Of course. A villain on duty answers, explains and, if asked, gives a speech. On guard, imaginary tourist!', '¿Amable? ¿Yo? ¡Mwahaha! ...Claro. El villano de guardia atiende, explica y, si le piden, da un discurso. ¡En guardia, turista imaginario!', 'Gentil ? Moi ? Mouahaha ! ...Bien sûr. Un méchant de garde répond, explique et, si on le demande, fait un discours. En garde, touriste imaginaire !', '親切？俺が？ムハハハ！…もちろんだ。当番の悪役は答えて、説明して、頼まれれば演説する。構えろ、想像上の観光客め！')),
    say('stage8', [me('sahur_evil', 0.34, { pose: 'idle' })], ESPINHO, L('Relatório: o primo está feliz e assustador. Eu trouxe pipoca. O turista chegou. Ele ficou até o fim do discurso.', 'Report: my cousin is happy and scary. I brought popcorn. The tourist arrived. He stayed until the end of the speech.', 'Informe: el primo está feliz y da miedo. Traje palomitas. El turista llegó. Se quedó hasta el final del discurso.', 'Rapport : le cousin est heureux et effrayant. J’ai apporté du pop-corn. Le touriste est arrivé. Il est resté jusqu’à la fin du discours.', '報告：兄さんは幸せそうで、そして怖い。ポップコーンを持ってきた。観光客が来て、演説を最後まで聞いていった。')),
    card('stage8', [me('sahur_evil', 0.4)], L('O VILÃO DE PLANTÃO', 'THE VILLAIN ON DUTY', 'EL VILLANO DE GUARDIA', 'LE MÉCHANT DE GARDE', '当番の悪役'), L('Uniforme preto de caveira e muita paciência', 'A black skull uniform and lots of patience', 'Uniforme negro de calavera y mucha paciencia', 'Un uniforme noir à tête de mort et beaucoup de patience', '黒いドクロの制服と大きな忍耐')),
  ],
};

export const SAHUR_EVIL_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, C5, C6, lengthen(END_A), lengthen(END_B), lengthen(END_C), lengthen(END_D)];
