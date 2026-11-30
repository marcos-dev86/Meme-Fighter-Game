import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do DRAGÃO VERDE (código, sem vídeo). O protagonista usa `me('green_dragon', ...)` e fala como {player}.
 * O Tank = `fig('tank')`, o Capitão Ferro = `fig('soldier')`, o Dragão de Gelo = `fig('ice_dragon')`. A Gemada, a Pólen e os outros
 * NPCs só falam por nome (sem figura). Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const GEMADA = L('Gemada', 'Gemada', 'Gemada', 'Gemada', 'ジェマダ');
const TANK = L('Tank', 'Tank', 'Tank', 'Tank', 'タンク');
const ICE = L('Dragão de Gelo', 'Ice Dragon', 'Dragón de Hielo', 'Dragon de Glace', '氷のドラゴン');

/** Ato 1: o covil silencioso. */
const C1: CodeCutscene = {
  id: 'gr_c1_covil',
  characterId: 'green_dragon',
  music: 'medieval_library',
  beats: [
    card('stage2', [me('green_dragon', 0.34, { pose: 'idle' })], L('O COVIL SILENCIOSO', 'THE SILENT LAIR', 'LA GUARIDA SILENCIOSA', 'LA TANIÈRE SILENCIEUSE', '静かな巣穴'), L('Folhas amarelas por baixo, não por cima', 'Leaves yellow from below, not above', 'Hojas amarillas por debajo, no por arriba', 'Des feuilles jaunes par en dessous, pas par dessus', '葉は上ではなく下から黄ばむ')),
    say('stage2', [me('green_dragon', 0.34, { pose: 'idle' })], GEMADA, L('Tio, a raiz está mole feito pão de ontem. O rio mudou de cor. Você precisa sair do covil, nem que seja para ver de onde vem a água turva.', 'Uncle, the root is soft as yesterday’s bread. The river changed color. You have to leave the lair, even if only to see where the muddy water comes from.', 'Tío, la raíz está blanda como pan de ayer. El río cambió de color. Tienes que salir de la guarida, aunque sea para ver de dónde viene el agua turbia.', 'Tonton, la racine est molle comme du pain d’hier. La rivière a changé de couleur. Il faut que tu sortes de la tanière, ne serait-ce que pour voir d’où vient l’eau trouble.', 'おじさん、根が昨日のパンみたいに柔らかいの。川の色も変わった。巣穴を出て、濁った水がどこから来るのか見てきて。')),
    say('stage2', [me('green_dragon', 0.34, { pose: 'idle' })], P, L('Séculos sem sair, e é a minha sobrinha que me manda. Folha amarela por baixo, rio de outra cor. Quem planta com pressa colhe sem rima. Eu vou.', 'Centuries without leaving, and it is my niece who sends me. Leaf yellow below, river another color. Who plants in haste harvests without rhyme. I will go.', 'Siglos sin salir, y es mi sobrina quien me manda. Hoja amarilla por debajo, río de otro color. Quien planta con prisa cosecha sin rima. Voy.', 'Des siècles sans sortir, et c’est ma nièce qui m’envoie. Feuille jaune dessous, rivière d’une autre couleur. Qui plante à la hâte récolte sans rime. J’y vais.', '何世紀も出なかったのに、姪に送り出されるとはな。下の黄ばんだ葉、色の違う川。急いで植える者は韻なしに刈る。行こう。')),
    card('stage2', [me('green_dragon', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4400) })], L('A PRIMEIRA SAÍDA', 'THE FIRST OUTING', 'LA PRIMERA SALIDA', 'LA PREMIÈRE SORTIE', '最初の外出'), L('Um dragão enorme e desconfortável caminha rumo ao mundo', 'A huge, uncomfortable dragon walks toward the world', 'Un dragón enorme e incómodo camina hacia el mundo', 'Un dragon énorme et mal à l’aise marche vers le monde', '巨大で居心地の悪そうなドラゴンが世界へ歩き出す')),
  ],
};

/** Ato 2: a primeira vez fora, na praça. */
const C2: CodeCutscene = {
  id: 'gr_c2_fora',
  characterId: 'green_dragon',
  music: 'comic_hero',
  beats: [
    card('stage2_dusk', [me('green_dragon', 0.34, { pose: 'idle' })], L('PELA PRIMEIRA VEZ FORA', 'OUT FOR THE FIRST TIME', 'FUERA POR PRIMERA VEZ', 'DEHORS POUR LA PREMIÈRE FOIS', '初めての外出'), L('A praça nunca viu uma sombra tão verde', 'The square has never seen so green a shadow', 'La plaza nunca vio una sombra tan verde', 'La place n’a jamais vu une ombre aussi verte', '広場はこんなに緑の影を見たことがない')),
    say('stage2_dusk', [me('green_dragon', 0.34)], P, L('Que lugar barulhento. Todo mundo anda depressa e ninguém olha para o chão. Se a raiz apodrece aqui também, é por falta de quem escute.', 'What a noisy place. Everyone walks fast and no one looks at the ground. If roots rot here too, it is for lack of someone to listen.', 'Qué lugar ruidoso. Todos andan rápido y nadie mira al suelo. Si las raíces se pudren aquí también, es por falta de quien escuche.', 'Quel endroit bruyant. Tout le monde marche vite et personne ne regarde le sol. Si les racines pourrissent ici aussi, c’est faute de quelqu’un pour écouter.', 'なんて騒がしい場所だ。皆が速足で、誰も地面を見ない。ここでも根が腐るなら、耳を傾ける者がいないからだ。')),
    say('stage2_dusk', [me('green_dragon', 0.34, { pose: 'idle' }), fig('soldier', 0.72, { flip: true })], L('Capitão Ferro', 'Captain Ferro', 'Capitán Ferro', 'Capitaine Ferro', 'フェロ隊長'), L('Dragão fora do posto. A Legião registra, desconfia e observa. O seu rio e a minha cinza não combinam. Quem garante que não é sua culpa?', 'A dragon away from his post. The Legion records, doubts and watches. Your river and my ash do not match. Who guarantees it is not your fault?', 'Dragón fuera del puesto. La Legión anota, desconfía y observa. Tu río y mi ceniza no combinan. ¿Quién garantiza que no es tu culpa?', 'Un dragon hors de son poste. La Légion note, se méfie et observe. Ta rivière et ma cendre ne vont pas ensemble. Qui garantit que ce n’est pas ta faute ?', '持ち場を離れたドラゴンだ。軍団は記録し、疑い、見張る。お前の川と俺の灰は釣り合わない。お前のせいでないと誰が保証する？')),
    act('stage2_dusk', [me('green_dragon', 0.3, { pose: 'idle' }), fig('soldier', 0.74, { flip: true, pose: 'strong' })], 3400, { tint: 'rgba(40,20,80,0.25)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 4: as chaminés fechadas, no vulcão. */
const C3: CodeCutscene = {
  id: 'gr_c3_chamines',
  characterId: 'green_dragon',
  music: 'mountain_pass',
  ambient: 'wind',
  beats: [
    card('stage4', [me('green_dragon', 0.34, { pose: 'idle' })], L('TRÊS CHAMINÉS FECHADAS', 'THREE CLOSED CHIMNEYS', 'TRES CHIMENEAS CERRADAS', 'TROIS CHEMINÉES FERMÉES', '閉じた三つの煙突'), L('A fumaça não sobe: ela desce', 'The smoke does not rise: it falls', 'El humo no sube: baja', 'La fumée ne monte pas : elle descend', '煙は昇らず、降りてくる')),
    say('stage4', [me('green_dragon', 0.34), fig('tank', 0.72, { flip: true })], TANK, L('Cumpri a ordem: três chaminés fechadas. O fogo ameaçava o posto. Eu não pergunto de onde vem a ordem. Só cumpro.', 'I followed the order: three chimneys closed. The fire threatened the post. I do not ask where the order comes from. I only carry it out.', 'Cumplí la orden: tres chimeneas cerradas. El fuego amenazaba el puesto. No pregunto de dónde viene la orden. Solo la cumplo.', 'J’ai suivi l’ordre : trois cheminées fermées. Le feu menaçait le poste. Je ne demande pas d’où vient l’ordre. Je l’exécute.', '命令は果たした。煙突は三つとも塞いだ。火が持ち場を脅かしていた。命令の出所は問わない。ただ果たすだけだ。')),
    say('stage4', [me('green_dragon', 0.34, { pose: 'idle' }), fig('tank', 0.72, { flip: true })], P, L('Eu também só cumpri o meu: guardei a floresta e nunca saí do covil. Dois guardiões, dois postos, um rio doente entre eles. Vamos conversar antes de bater.', 'I too only carried out mine: I guarded the forest and never left the lair. Two guardians, two posts, one sick river between them. Let us talk before we fight.', 'Yo también solo cumplí el mío: guardé el bosque y nunca salí de la guarida. Dos guardianes, dos puestos, un río enfermo entre ellos. Hablemos antes de pelear.', 'Moi aussi, je n’ai fait que le mien : j’ai gardé la forêt et jamais quitté la tanière. Deux gardiens, deux postes, une rivière malade entre eux. Parlons avant de nous battre.', '私も自分の務めを果たしただけだ。森を守り、巣穴を出なかった。二人の守り手、二つの持ち場、その間で病む川。戦う前に話そう。')),
    card('stage4', [me('green_dragon', 0.5, { pose: 'walk', path: walk(0.2, 0.7, 4200) })], L('O PESO DA ORDEM', 'THE WEIGHT OF THE ORDER', 'EL PESO DE LA ORDEN', 'LE POIDS DE L’ORDRE', '命令の重み'), L('Quem só cumpre ordens não escuta o que o chão diz', 'Whoever only follows orders does not hear what the ground says', 'Quien solo cumple órdenes no escucha lo que dice el suelo', 'Celui qui ne fait qu’obéir n’entend pas ce que dit le sol', '命令に従うだけの者は大地の声を聞かない')),
  ],
};

/** Ato 5: a conversa e o duelo. */
const C4: CodeCutscene = {
  id: 'gr_c4_espera',
  characterId: 'green_dragon',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage6', [me('green_dragon', 0.34, { pose: 'idle' }), fig('ice_dragon', 0.72, { flip: true })], L('APRENDER A ESPERAR', 'LEARNING TO WAIT', 'APRENDER A ESPERAR', 'APPRENDRE À ATTENDRE', '待つことを学ぶ'), L('Esperar não é ficar parado: é continuar vivo até a hora certa', 'Waiting is not standing still: it is staying alive until the right time', 'Esperar no es quedarse quieto: es seguir vivo hasta la hora justa', 'Attendre, ce n’est pas rester immobile : c’est rester vivant jusqu’à l’heure juste', '待つとは立ち止まることではなく、時が来るまで生き続けること')),
    say('stage6', [me('green_dragon', 0.34), fig('ice_dragon', 0.72, { flip: true })], ICE, L('Você esperou séculos sozinho. Agora precisa esperar com companhia. Quem espera em dupla chega no mesmo minuto, mas chega mais perto.', 'You waited centuries alone. Now you must wait with company. Whoever waits in pairs arrives the same minute, but arrives closer.', 'Esperaste siglos solo. Ahora debes esperar acompañado. Quien espera en pareja llega el mismo minuto, pero llega más cerca.', 'Tu as attendu des siècles seul. Il faut maintenant attendre accompagné. Qui attend à deux arrive la même minute, mais arrive plus près.', 'お前は何世紀もひとりで待った。今度は誰かと待て。二人で待つ者は同じ分に着くが、より近くに着く。')),
    say('stage6', [me('green_dragon', 0.34, { pose: 'idle' }), fig('ice_dragon', 0.72, { flip: true })], P, L('Esperar com o Tank, então. Dois guardiões, uma chaminé. Se a rima não fechar, eu repito o verso.', 'Wait with the Tank, then. Two guardians, one chimney. If the rhyme does not close, I repeat the verse.', 'Esperar con el Tank, entonces. Dos guardianes, una chimenea. Si la rima no cierra, repito el verso.', 'Attendre avec le Tank, alors. Deux gardiens, une cheminée. Si la rime ne se ferme pas, je répète le vers.', 'ならタンクと一緒に待とう。二人の守り手に煙突がひとつ。韻が閉じなければ、その節を繰り返す。')),
    act('stage6', [me('green_dragon', 0.3, { pose: 'idle' }), fig('ice_dragon', 0.74, { flip: true, pose: 'strong' })], 3600, { tint: 'rgba(120,180,255,0.25)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Final A: o replantio. */
const END_A: CodeCutscene = {
  id: 'gr_end_a',
  characterId: 'green_dragon',
  music: 'open_ocean',
  beats: [
    act('stage10', [me('green_dragon', 0.34, { pose: 'idle' }), fig('tank', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage10', [me('green_dragon', 0.34), fig('tank', 0.7, { flip: true })], TANK, L('Eu só cumpria o dever. Vou abrir a última chaminé com as minhas mãos, não com a ordem de ninguém. A fumaça vai subir reta, e a água vai ficar limpa.', 'I was only doing my duty. I will open the last chimney with my own hands, not on anyone’s order. The smoke will rise straight, and the water will run clean.', 'Solo cumplía mi deber. Abriré la última chimenea con mis manos, no con la orden de nadie. El humo subirá recto y el agua quedará limpia.', 'Je ne faisais que mon devoir. J’ouvrirai la dernière cheminée de mes mains, pas sur l’ordre de quelqu’un. La fumée montera droit et l’eau redeviendra claire.', '私は務めを果たしていただけだ。最後の煙突は誰の命令でもなく、自分の手で開ける。煙はまっすぐ昇り、水は澄むだろう。')),
    say('stage10', [me('green_dragon', 0.34, { pose: 'idle' }), fig('tank', 0.7, { flip: true })], P, L('Eu só cumpria o meu. E agora vou plantar com você a primeira muda no monumento dos fragmentos, onde há séculos nada novo crescia.', 'I was only doing mine. And now I will plant with you the first sapling at the fragments monument, where nothing new had grown for centuries.', 'Yo solo cumplía el mío. Y ahora plantaré contigo el primer retoño en el monumento de los fragmentos, donde hacía siglos no crecía nada nuevo.', 'Moi, je ne faisais que le mien. Et maintenant je vais planter avec toi la première pousse au monument des fragments, où rien de nouveau ne poussait depuis des siècles.', '私も自分の務めを果たしていただけだ。これから断片の記念碑に、何世紀も何も育たなかった場所に、一緒に最初の苗を植えよう。')),
    say('stage10', [me('green_dragon', 0.34)], GEMADA, L('Tio! A primeira muda já tem duas folhas. Chamei de "Tio" para não dar ciúme a ninguém.', 'Uncle! The first sapling already has two leaves. I named it "Uncle" so no one gets jealous.', '¡Tío! El primer retoño ya tiene dos hojas. Lo llamé "Tío" para que nadie se ponga celoso.', 'Tonton ! La première pousse a déjà deux feuilles. Je l’ai appelée « Tonton » pour ne rendre personne jaloux.', 'おじさん！ 最初の苗にもう葉が二枚。誰も妬まないように「おじさん」と名づけたの。')),
    card('stage10', [me('green_dragon', 0.4)], L('O REPLANTIO', 'THE REPLANTING', 'EL REPLANTADO', 'LE REPLANTAGE', '植え直し'), L('Quem cuida do chão não perde a canção', 'Who tends the ground does not lose the song', 'Quien cuida del suelo no pierde la canción', 'Qui soigne le sol ne perd pas la chanson', '大地を世話する者は歌を失わない')),
  ],
};

/** Final B: a floresta sem guardião. */
const END_B: CodeCutscene = {
  id: 'gr_end_b',
  characterId: 'green_dragon',
  music: 'comic_hero',
  beats: [
    act('stage2', [me('green_dragon', 0.34, { pose: 'idle' })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1200, vol: 0.5 }] }),
    say('stage2', [me('green_dragon', 0.34, { pose: 'idle' })], P, L('Eu assumo o peso das cinzas sozinho. O posto fica para trás. Vou plantar em cada ilha, e a floresta vai aprender a crescer sem dono.', 'I take on the weight of the ashes alone. The post stays behind. I will plant on every island, and the forest will learn to grow without an owner.', 'Asumo el peso de las cenizas solo. El puesto queda atrás. Plantaré en cada isla, y el bosque aprenderá a crecer sin dueño.', 'Je prends seul le poids des cendres. Le poste reste derrière. Je planterai sur chaque île et la forêt apprendra à grandir sans maître.', '灰の重みは私がひとりで背負う。持ち場は置いていく。島ごとに植え、森は主なしで育つことを学ぶだろう。')),
    say('stage2', [me('green_dragon', 0.34)], GEMADA, L('A ilha fica comigo, tio. Eu rego todo dia e chamo todo mundo de tio, mesmo sem querer. Volte quando as saudades apertarem. A muda teimosa também vai esperar.', 'The island stays with me, uncle. I water every day and call everyone uncle, even by accident. Come back when the longing grows. The stubborn sapling will wait too.', 'La isla queda conmigo, tío. Riego todos los días y llamo tío a todos, aun sin querer. Vuelve cuando aprieten las ganas. El retoño terco también esperará.', 'L’île reste avec moi, tonton. J’arrose chaque jour et j’appelle tout le monde tonton, même sans le vouloir. Reviens quand la nostalgie sera forte. La pousse têtue attendra aussi.', '島は私が預かるよ、おじさん。毎日水をやって、誰でもつい「おじさん」と呼ぶ。寂しくなったら帰ってきて。頑固な苗も待っているから。')),
    card('stage2', [me('green_dragon', 0.4)], L('A FLORESTA SEM GUARDIÃO', 'THE FOREST WITHOUT A GUARDIAN', 'EL BOSQUE SIN GUARDIÁN', 'LA FORÊT SANS GARDIEN', '守り手のいない森'), L('Um dragão a caminho de outra ilha, e uma floresta que cresce sem dono', 'A dragon on his way to another island, and a forest growing without an owner', 'Un dragón rumbo a otra isla, y un bosque que crece sin dueño', 'Un dragon en route vers une autre île, et une forêt qui grandit sans maître', '別の島へ向かうドラゴンと、主なく育つ森')),
  ],
};

/** Final C: fogo na floresta. */
const END_C: CodeCutscene = {
  id: 'gr_end_c',
  characterId: 'green_dragon',
  music: 'goblin_king',
  beats: [
    act('stage4_dusk', [me('green_dragon', 0.34, { pose: 'idle' }), fig('tank', 0.72, { flip: true, pose: 'hurt' })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'encounter', at: 800, vol: 0.4 }] }),
    say('stage4_dusk', [me('green_dragon', 0.34), fig('tank', 0.72, { flip: true, pose: 'hurt' })], TANK, L('Você abriu as chaminés à força, dragão. A floresta respira, mas o vulcão ruge. Eu cumpria um dever. Você escolheu a pressa.', 'You opened the chimneys by force, dragon. The forest breathes, but the volcano roars. I was carrying out a duty. You chose haste.', 'Abriste las chimeneas por la fuerza, dragón. El bosque respira, pero el volcán ruge. Yo cumplía un deber. Tú elegiste la prisa.', 'Tu as ouvert les cheminées de force, dragon. La forêt respire, mais le volcan gronde. J’accomplissais un devoir. Tu as choisi la hâte.', 'お前は力ずくで煙突を開けたな、ドラゴン。森は息をするが、火山は吠える。私は務めを果たしていた。お前は急ぎを選んだ。')),
    say('stage4_dusk', [me('green_dragon', 0.34, { pose: 'idle' })], P, L('Ganhei a briga e perdi a conversa. As duas margens se evitam agora, e eu fico no meio, com uma floresta salva e uma ilha zangada.', 'I won the fight and lost the conversation. The two shores avoid each other now, and I stand in the middle, with a saved forest and an angry island.', 'Gané la pelea y perdí la conversación. Las dos orillas se evitan ahora, y me quedo en medio, con un bosque salvo y una isla enojada.', 'J’ai gagné le combat et perdu la conversation. Les deux rives s’évitent maintenant, et je reste au milieu, avec une forêt sauvée et une île en colère.', '喧嘩には勝ったが会話に負けた。両岸は互いを避け、私は救われた森と怒った島の間に立つ。')),
    card('stage4_dusk', [me('green_dragon', 0.4)], L('FOGO NA FLORESTA', 'FIRE IN THE FOREST', 'FUEGO EN EL BOSQUE', 'FEU DANS LA FORÊT', '森に火'), L('Um final agridoce: a moral é que dialogar custa menos', 'A bittersweet ending: the moral is that talking costs less', 'Un final agridulce: la moraleja es que dialogar cuesta menos', 'Une fin douce-amère : la morale est que dialoguer coûte moins', 'ほろ苦い結末。教訓は、対話のほうが安くつくということ')),
  ],
};

export const GREEN_DRAGON_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
