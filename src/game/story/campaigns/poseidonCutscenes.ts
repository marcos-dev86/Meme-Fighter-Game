import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, say } from './cutsceneKit';

/**
 * Cutscenes da campanha do KUROSHIO, o ninja das marés (código, sem vídeo). O protagonista usa `me('poseidon', ...)` e fala como {player}
 * (calmo, de poucas palavras, e um pouco perdido num mar que mudou). O Leviatã é `fig('sea_beast')`. Os aliados do clã (Zeca, Instrutor Pato,
 * capitão fantasma, Dra. Lia, Guardião Tritão, Sereio) falam só por nome. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const ZECA = L('Zeca', 'Zeca', 'Zeca', 'Zeca', 'ゼカ');
const PATO = L('Instrutor Pato', 'Instructor Duck', 'Instructor Pato', 'Moniteur Canard', 'ダックのインストラクター');
const CAPITAO = L('Capitão Meme', 'Captain Meme', 'Capitán Meme', 'Capitaine Meme', 'ミーム船長');
const LIA = L('Dra. Lia', 'Dr. Lia', 'Dra. Lia', 'Dre Lia', 'リア博士');
const TRITAO = L('Guardião Tritão', 'Guardian Triton', 'Guardián Tritón', 'Gardien Triton', '守護者トリトン');
const SEREIO = L('Sereio Gigachad', 'Gigachad Merman', 'Sereio Gigachad', 'Sirène Gigachad', 'ギガチャド人魚');
const LEVIATA = L('Leviatã', 'Leviathan', 'Leviatán', 'Léviathan', 'リヴァイアサン');

/** Ato 1: o ninja acorda no cais. */
const C1: CodeCutscene = {
  id: 'po_c1_despertar',
  characterId: 'poseidon',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('sea', [me('poseidon', 0.34, { pose: 'idle' })], L('O NINJA ACORDA MOLHADO', 'THE NINJA WAKES UP WET', 'EL NINJA DESPIERTA MOJADO', 'LE NINJA SE RÉVEILLE TREMPÉ', '濡れて目覚める忍'), L('Séculos de sono e um cais cheio de gente', 'Centuries of sleep and a dock full of people', 'Siglos de sueño y un muelle lleno de gente', 'Des siècles de sommeil et un quai plein de monde', '何世紀もの眠りと、人でいっぱいの桟橋')),
    say('sea', [me('poseidon', 0.34)], ZECA, L('Mestre! O senhor está de máscara, molhado e no meu cais, e eu nem ouvi chegar. Eu pesco aqui há quarenta anos e nunca vi o senhor. O mar mudou.', 'Master! You are wearing a mask, you are wet and you are on my dock, and I did not even hear you arrive. I have fished here for forty years and never saw you. The sea has changed.', '¡Maestro! Lleva máscara, está mojado y está en mi muelle, y ni lo oí llegar. Pesco aquí hace cuarenta años y nunca lo vi. El mar cambió.', 'Maître ! Vous portez un masque, vous êtes trempé et vous êtes sur mon quai, et je ne vous ai même pas entendu arriver. Je pêche ici depuis quarante ans et je ne vous ai jamais vu. La mer a changé.', '師匠！仮面をつけて、びしょ濡れで、私の桟橋にいらっしゃる。来たのにも気づきませんでした。四十年ここで釣っていますが初めて見ました。海は変わりましたよ。')),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' })], P, L('Dormi um pouco demais. Onde estão as minhas águas-vivas? Quem são esses de máscara e pé de pato? ...Respirem direito, vocês todos. Eu vou ver o que restou do meu clã.', 'I slept a little too long. Where are my jellyfish? Who are these people with masks and flippers? ...Breathe properly, all of you. I will see what is left of my clan.', 'Dormí un poco de más. ¿Dónde están mis medusas? ¿Quiénes son estos con máscara y aletas? ...Respiren bien, todos. Voy a ver qué queda de mi clan.', 'J’ai dormi un peu trop longtemps. Où sont mes méduses ? Qui sont ces gens avec masque et palmes ? ...Respirez correctement, tous. Je vais voir ce qu’il reste de mon clan.', '少し寝すぎたな。わしのクラゲはどこだ？マスクと足ひれの者たちは誰だ？…ちゃんと息をしろ、みな。一族に何が残っているか見てこよう。')),
    say('sea', [me('poseidon', 0.34)], PATO, L('Quá! Um aluno de máscara! Primeira regra do mergulho: respire fundo antes de descer. Ah, o senhor respira mais fundo que eu. Já não sei o que ensinar.', 'Quack! A student with a mask! First rule of diving: breathe deep before going down. Oh, you breathe deeper than I do. I no longer know what to teach.', '¡Cuá! ¡Un alumno con máscara! Primera regla del buceo: respira hondo antes de bajar. Ah, usted respira más hondo que yo. Ya no sé qué enseñar.', 'Coin ! Un élève avec un masque ! Première règle de la plongée : respirez à fond avant de descendre. Ah, vous respirez plus profondément que moi. Je ne sais plus quoi enseigner.', 'ガァ！仮面をつけた生徒だ！潜水の第一の決まりは、潜る前に深く息を吸うこと。おや、あなたのほうが私より深く吸う。もう教えることがないな。')),
    card('sea', [me('poseidon', 0.4)], L('O MAIOR FÔLEGO', 'THE GREATEST BREATH', 'EL MAYOR ALIENTO', 'LE PLUS GRAND SOUFFLE', '最大の肺活量'), L('A trilha do clã começa no Recife do Pato', 'The clan’s trail starts at Duck Reef', 'El sendero del clan empieza en el Arrecife del Pato', 'Le sentier du clan commence au Récif du Canard', '一族の道はアヒルの岩礁から始まる')),
  ],
};

/** Ato 2: o diário e o capitão fantasma. */
const C2: CodeCutscene = {
  id: 'po_c2_capitao',
  characterId: 'poseidon',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('sea', [me('poseidon', 0.34, { pose: 'idle' })], L('O DIÁRIO DO CAPITÃO', 'THE CAPTAIN’S LOGBOOK', 'EL DIARIO DEL CAPITÁN', 'LE JOURNAL DU CAPITAINE', '船長の日誌'), L('Um velho aliado, preso ao próprio navio', 'An old ally, stuck to his own ship', 'Un viejo aliado, atado a su propio barco', 'Un vieil allié, collé à son propre navire', '自分の船に縛られた古い味方')),
    say('sea', [me('poseidon', 0.34)], CAPITAO, L('Mestre! O meu diário! Eu juro que os piratas me enganaram. Eu só queria fazer um cruzeiro com buffet e acabei virando fantasma.', 'Master! My logbook! I swear the pirates fooled me. I only wanted a cruise with a buffet and ended up a ghost.', '¡Maestro! ¡Mi diario! Juro que los piratas me engañaron. Yo solo quería un crucero con buffet y acabé de fantasma.', 'Maître ! Mon journal ! Je jure que les pirates m’ont trompé. Je voulais seulement une croisière avec buffet et je suis devenu fantôme.', '師匠！私の日誌！海賊にだまされたのです。ビュッフェつきのクルーズがしたかっただけで、幽霊になってしまいました。')),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' })], P, L('Capitão, o mar perdoa quem confessa. Está perdoado. Mas o meu clã ainda está disperso. Onde está o resto dos meus?', 'Captain, the sea forgives those who confess. You are forgiven. But my clan is still scattered. Where are the rest of my people?', 'Capitán, el mar perdona a quien confiesa. Está perdonado. Pero mi clan sigue disperso. ¿Dónde está el resto de los míos?', 'Capitaine, la mer pardonne à qui avoue. Vous êtes pardonné. Mais mon clan est encore dispersé. Où sont les autres ?', '船長よ、海は告白する者を許す。そなたは許された。だが一族はまだ散り散りだ。残りの者たちはどこにいる？')),
    say('sea', [me('poseidon', 0.34)], CAPITAO, L('Em Atlântida. O Guardião Tritão ainda está de plantão desde a tempestade. Passe pelas Ruínas e pela caverna das águas-vivas. E leve a tábua para a Dra. Lia.', 'In Atlantis. Guardian Triton is still on duty since the storm. Go through the Ruins and the jellyfish cave. And take the tablet to Dr. Lia.', 'En Atlántida. El Guardián Tritón sigue de guardia desde la tormenta. Pase por las Ruinas y la cueva de las medusas. Y lleve la tablilla a la Dra. Lia.', 'À Atlantis. Le Gardien Triton est toujours de garde depuis la tempête. Passez par les Ruines et la grotte des méduses. Et apportez la tablette à la Dre Lia.', 'アトランティスです。守護者トリトンは嵐のときからずっと当番のまま。遺跡とクラゲの洞窟を通ってください。それと、石板をリア博士に。')),
    card('sea', [me('poseidon', 0.4)], L('O CLÃ DISPERSO', 'THE SCATTERED CLAN', 'EL CLAN DISPERSO', 'LE CLAN DISPERSÉ', '散り散りの一族'), L('Rumo às Ruínas e a Atlântida', 'On to the Ruins and Atlantis', 'Rumbo a las Ruinas y a Atlántida', 'Cap sur les Ruines et Atlantis', '遺跡とアトランティスへ')),
  ],
};

/** Ato 3: Atlântida. */
const C3: CodeCutscene = {
  id: 'po_c3_atlantida',
  characterId: 'poseidon',
  music: 'comic_hero',
  beats: [
    card('sea', [me('poseidon', 0.34, { pose: 'idle' })], L('DE VOLTA A ATLÂNTIDA', 'BACK IN ATLANTIS', 'DE VUELTA EN ATLÁNTIDA', 'DE RETOUR À ATLANTIS', 'アトランティスへ帰還'), L('A capital continua de pé', 'The capital still stands', 'La capital sigue en pie', 'La capitale est toujours debout', '都は今も立っている')),
    say('sea', [me('poseidon', 0.34)], TRITAO, L('Mestre! Eu aguardei três séculos para fazer isto: continência! Pronto. O plantão acabou, a chave é sua. Posso tirar uma soneca?', 'Master! I waited three centuries to do this: salute! There. The shift is over, the key is yours. May I take a nap?', '¡Maestro! Esperé tres siglos para hacer esto: ¡saludo! Listo. La guardia terminó, la llave es suya. ¿Puedo echar una siesta?', 'Maître ! J’ai attendu trois siècles pour faire ça : salut ! Voilà. La garde est finie, la clé est à vous. Puis-je faire une sieste ?', '師匠！三世紀待ってやっとこれができます。敬礼！はい。当番は終わりです、鍵はあなたのものです。昼寝してもいいですか？')),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' })], P, L('Durma, Tritão. O clã te deve três séculos de descanso. ...Eu também sinto falta do silêncio daqui. Era mais fundo, mais azul e menos cheio de pato.', 'Sleep, Triton. The clan owes you three centuries of rest. ...I also miss the silence here. It was deeper, bluer and less full of ducks.', 'Duerme, Tritón. El clan te debe tres siglos de descanso. ...Yo también extraño el silencio de aquí. Era más profundo, más azul y con menos patos.', 'Dors, Triton. Le clan te doit trois siècles de repos. ...Moi aussi, le silence d’ici me manque. Il était plus profond, plus bleu et moins plein de canards.', '眠れ、トリトン。一族はそなたに三世紀の休息を借りている。…わしもここの静けさが恋しい。もっと深く、青く、アヒルも少なかった。')),
    say('sea', [me('poseidon', 0.34)], SEREIO, L('Mestre. Hoje é dia de perna, mas eu abro uma exceção. O Leviatã anda inquieto desde que o senhor acordou. Coincidência bem estranha.', 'Master. Today is leg day, but I will make an exception. The Leviathan has been restless since you woke up. A very strange coincidence.', 'Maestro. Hoy es día de pierna, pero hago una excepción. El Leviatán anda inquieto desde que usted despertó. Coincidencia bien rara.', 'Maître. Aujourd’hui c’est jour de jambes, mais je fais une exception. Le Léviathan est agité depuis votre réveil. Coïncidence bien étrange.', '師匠。今日は脚の日ですが、例外にします。あなたが目覚めてから、リヴァイアサンが落ち着きません。ずいぶん奇妙な偶然です。')),
    card('sea', [me('poseidon', 0.4)], L('O CLÃ REUNIDO', 'THE CLAN REUNITED', 'EL CLAN REUNIDO', 'LE CLAN RÉUNI', '一族の再結集'), L('Faltam os mares extremos', 'Only the extreme seas remain', 'Faltan los mares extremos', 'Il reste les mers extrêmes', '残るは極限の海')),
  ],
};

/** Ato 4: os mares extremos, quente e frio. */
const C4: CodeCutscene = {
  id: 'po_c4_extremos',
  characterId: 'poseidon',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('lava', [me('poseidon', 0.34, { pose: 'idle' })], L('OS MARES EXTREMOS', 'THE EXTREME SEAS', 'LOS MARES EXTREMOS', 'LES MERS EXTRÊMES', '極限の海'), L('O fundo que ferve e a gruta que congela', 'The seabed that boils and the grotto that freezes', 'El fondo que hierve y la gruta que congela', 'Le fond qui bout et la grotte qui gèle', '煮えるような海底と、凍る洞窟')),
    say('lava', [me('poseidon', 0.34, { pose: 'idle' })], P, L('As Fumarolas. A água aqui ferve e o fôlego se gasta rápido, mas o ninja respira devagar. Ninguém pode dizer que o meu caminho acaba onde começa o calor.', 'The Vents. The water boils here and breath is spent fast, but the ninja breathes slowly. Nobody can say my path ends where the heat begins.', 'Las Fumarolas. El agua hierve aquí y el aliento se gasta rápido, pero el ninja respira despacio. Nadie puede decir que mi camino termina donde empieza el calor.', 'Les Fumerolles. L’eau bout ici et le souffle s’épuise vite, mais le ninja respire lentement. Personne ne peut dire que mon chemin s’arrête où commence la chaleur.', '噴気孔だ。ここは水が煮え、息はすぐ減る。だが忍はゆっくり息をする。熱の始まるところで我が道が終わるなどと誰にも言わせん。')),
    say('ice', [me('poseidon', 0.34, { pose: 'idle' })], P, L('E a Gruta de Gelo, do outro lado. Frio, escuro e silencioso. O mesmo fôlego que atravessa o fogo atravessa o gelo. ...Mas eu confesso que deixei a capa na Atlântida.', 'And the Ice Grotto on the other side. Cold, dark and silent. The same breath that crosses fire crosses ice. ...But I admit I left my cape in Atlantis.', 'Y la Gruta de Hielo, del otro lado. Fría, oscura y silenciosa. El mismo aliento que cruza el fuego cruza el hielo. ...Pero confieso que dejé la capa en Atlántida.', 'Et la Grotte de Glace, de l’autre côté. Froide, sombre et silencieuse. Le même souffle qui traverse le feu traverse la glace. ...Mais j’avoue avoir laissé ma cape à Atlantis.', 'そして反対側の氷の洞窟。冷たく、暗く、静かだ。炎を越える息は氷も越える。…ただ、マントはアトランティスに置いてきたようだ。')),
    card('ice', [me('poseidon', 0.4)], L('OS MARES INTEIROS', 'THE WHOLE SEA', 'TODOS LOS MARES', 'TOUTES LES MERS', '海のすべて'), L('Só falta o abismo', 'Only the abyss remains', 'Solo falta el abismo', 'Il ne reste que l’abysse', '残るは深淵だけ')),
  ],
};

/** Ato 5: a descida ao abismo, com a Dra. Lia no rádio. */
const C5: CodeCutscene = {
  id: 'po_c5_abismo',
  characterId: 'poseidon',
  music: 'goblin_king',
  ambient: 'wind',
  beats: [
    card('shadow', [me('poseidon', 0.34, { pose: 'idle' })], L('DESCER AO ABISMO', 'DOWN TO THE ABYSS', 'BAJAR AL ABISMO', 'DESCENDRE À L’ABYSSE', '深淵へ降りる'), L('Onde o mar termina e começa a sombra', 'Where the sea ends and the shadow begins', 'Donde el mar termina y empieza la sombra', 'Là où la mer s’arrête et où l’ombre commence', '海が終わり影が始まる場所')),
    say('shadow', [me('poseidon', 0.34), fig('sea_beast', 0.72, { flip: true, pose: 'idle' })], LIA, L('Mestre, a tábua diz que o Leviatã é a sua sombra. Ele acordou junto com o senhor. Quem briga com a própria sombra costuma cansar, então escolha bem a hora.', 'Master, the tablet says the Leviathan is your shadow. It woke up together with you. Whoever fights their own shadow usually gets tired, so choose the moment well.', 'Maestro, la tablilla dice que el Leviatán es su sombra. Despertó junto con usted. Quien pelea con su propia sombra suele cansarse, así que elija bien el momento.', 'Maître, la tablette dit que le Léviathan est votre ombre. Il s’est réveillé avec vous. Qui se bat contre sa propre ombre finit par se fatiguer, alors choisissez bien le moment.', '師匠、石板によればリヴァイアサンはあなたの影です。あなたと同時に目覚めました。自分の影と戦う者は疲れるもの、時を選んでください。')),
    say('shadow', [me('poseidon', 0.34, { pose: 'idle' }), fig('sea_beast', 0.72, { flip: true })], LEVIATA, L('...', '...', '...', '...', '…')),
    say('shadow', [me('poseidon', 0.34, { pose: 'idle' }), fig('sea_beast', 0.72, { flip: true })], P, L('Eu sei, velho amigo. Você também dormiu demais e acordou com saudade. Mas o mar não cabe nós dois de mau humor. Vamos acertar isso do jeito do clã.', 'I know, old friend. You also slept too long and woke up lonely. But the sea cannot hold both of us in a bad mood. Let us settle this the clan’s way.', 'Lo sé, viejo amigo. Tú también dormiste de más y despertaste con nostalgia. Pero el mar no aguanta a los dos de mal humor. Arreglemos esto a la manera del clan.', 'Je sais, vieil ami. Toi aussi tu as trop dormi et tu t’es réveillé nostalgique. Mais la mer ne peut pas nous contenir tous les deux de mauvaise humeur. Réglons cela à la manière du clan.', '分かっている、旧友よ。おまえも寝すぎて、寂しくて目を覚ましたのだろう。だが海は、機嫌の悪い二人を抱えきれん。一族のやり方で決着をつけよう。')),
    act('shadow', [me('poseidon', 0.3, { pose: 'idle' }), fig('sea_beast', 0.74, { flip: true, pose: 'strong' })], 3600, { tint: 'rgba(10,20,50,0.3)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 5: o Leviatã volta a dormir. */
const C6: CodeCutscene = {
  id: 'po_c6_leviata',
  characterId: 'poseidon',
  music: 'open_ocean',
  beats: [
    card('shadow', [me('poseidon', 0.34, { pose: 'idle' })], L('O LEVIATÃ DORME', 'THE LEVIATHAN SLEEPS', 'EL LEVIATÁN DUERME', 'LE LÉVIATHAN DORT', '眠るリヴァイアサン'), L('A sombra do ninja voltou ao fundo', 'The ninja’s shadow went back to the deep', 'La sombra del ninja volvió al fondo', 'L’ombre du ninja est retournée au fond', '忍の影は深みへ戻った')),
    say('shadow', [me('poseidon', 0.34, { pose: 'idle' }), fig('sea_beast', 0.72, { flip: true, pose: 'ko' })], P, L('Descanse, velho amigo. Eu não venci a minha sombra: eu a aprendi. Se o mar precisar de nós dois de novo, você já sabe onde eu moro.', 'Rest, old friend. I did not beat my shadow: I learned it. If the sea needs us both again, you know where I live.', 'Descansa, viejo amigo. No vencí a mi sombra: la aprendí. Si el mar nos necesita a los dos otra vez, ya sabes dónde vivo.', 'Repose-toi, vieil ami. Je n’ai pas vaincu mon ombre : je l’ai apprise. Si la mer a de nouveau besoin de nous deux, tu sais où j’habite.', '休め、旧友よ。わしは影に勝ったのではない、影を知ったのだ。海がまた二人を必要とするなら、わしの住処は知っているな。')),
    say('shadow', [me('poseidon', 0.34), fig('sea_beast', 0.72, { flip: true, pose: 'ko' })], ZECA, L('Mestre! Subiu de novo! Eu senti o cais tremer e larguei a vara de susto. O senhor decide o que fazer com o mar agora.', 'Master! You came back up! I felt the dock shake and dropped my rod in fright. You decide what to do with the sea now.', '¡Maestro! ¡Subió de nuevo! Sentí temblar el muelle y solté la caña del susto. Usted decide qué hacer con el mar ahora.', 'Maître ! Vous êtes remonté ! J’ai senti le quai trembler et j’ai lâché ma canne de peur. C’est à vous de décider ce qu’on fait de la mer maintenant.', '師匠！戻られた！桟橋が揺れて、驚いて釣り竿を落としました。海をどうするか、これはあなたがお決めになることです。')),
    card('shadow', [me('poseidon', 0.4)], L('O MAR ESTÁ EM PAZ', 'THE SEA IS AT PEACE', 'EL MAR ESTÁ EN PAZ', 'LA MER EST EN PAIX', '海は静まった'), L('Resta decidir o que fazer com ele', 'All that is left is to decide what to do with it', 'Solo resta decidir qué hacer con él', 'Reste à décider ce qu’il en fera', '残るは、海をどうするか')),
  ],
};

/** Final A: o mar de todos. */
const END_A: CodeCutscene = {
  id: 'po_end_a',
  characterId: 'poseidon',
  music: 'comic_hero',
  beats: [
    act('sea', [me('poseidon', 0.34, { pose: 'idle' })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' })], P, L('Tirem a minha máscara e deem uma pérola a cada aprendiz. O mar é de quem respira nele. Mergulhadores, patos, fantasmas: entrem, mas devagar, que o fundo é frágil. Eu ensino a técnica da maré a quem quiser.', 'Take my mask off and give a pearl to each apprentice. The sea belongs to whoever breathes in it. Divers, ducks, ghosts: come in, but slowly, the deep is fragile. I will teach the tide technique to anyone who wants it.', 'Quítenme la máscara y den una perla a cada aprendiz. El mar es de quien respira en él. Buzos, patos, fantasmas: entren, pero despacio, que el fondo es frágil. Enseñaré la técnica de la marea a quien quiera.', 'Ôtez-moi le masque et donnez une perle à chaque apprenti. La mer appartient à qui y respire. Plongeurs, canards, fantômes : entrez, mais doucement, le fond est fragile. J’enseignerai la technique de la marée à qui le veut.', 'わしの仮面を外し、弟子ひとりひとりに真珠を。海はそこで息をする者のものだ。ダイバーもアヒルも幽霊も入ってよい。ただしゆっくり、海の底は繊細だ。潮の技は、望む者すべてに教えよう。')),
    say('sea', [me('poseidon', 0.34)], PATO, L('Quá! Turma lotada! Eu estou chorando de alegria, ou é só água do mar. De qualquer jeito, obrigado, mestre.', 'Quack! A full class! I am crying with joy, or it is just seawater. Either way, thank you, master.', '¡Cuá! ¡Grupo lleno! Estoy llorando de alegría, o es solo agua de mar. De cualquier modo, gracias, maestro.', 'Coin ! Classe pleine ! Je pleure de joie, ou c’est juste de l’eau de mer. Dans tous les cas, merci, maître.', 'ガァ！満員のクラスだ！うれし泣きか、ただの海水か。どちらにせよ、ありがとうございます、師匠。')),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' })], ZECA, L('Uma pérola do Kuroshio no meu bolso. Eu não troco nem por um peixe de ouro. Eu só peço uma coisa: que o senhor nunca mais durma trezentos anos.', 'A pearl from Kuroshio in my pocket. I would not trade it even for a golden fish. I only ask one thing: that you never sleep three hundred years again.', 'Una perla de Kuroshio en mi bolsillo. No la cambio ni por un pez de oro. Solo pido una cosa: que nunca más duerma trescientos años.', 'Une perle de Kuroshio dans ma poche. Je ne l’échangerais pas contre un poisson d’or. Je ne demande qu’une chose : que vous ne dormiez plus jamais trois cents ans.', 'クロシオの真珠がポケットに。金の魚とだって交換しない。お願いはひとつだけ、もう三百年も眠らないでください。')),
    card('sea', [me('poseidon', 0.4)], L('O MAR DE TODOS', 'THE SEA OF EVERYONE', 'EL MAR DE TODOS', 'LA MER DE TOUS', 'みんなの海'), L('O ninja respira fundo, e o mar inteiro com ele', 'The ninja breathes deep, and the whole sea with him', 'El ninja respira hondo, y todo el mar con él', 'Le ninja respire profondément, et toute la mer avec lui', '忍は深く息を吸い、海全体もそれに続く')),
  ],
};

/** Final B: o mar selado. */
const END_B: CodeCutscene = {
  id: 'po_end_b',
  characterId: 'poseidon',
  music: 'goblin_king',
  ambient: 'wind',
  beats: [
    act('sea', [me('poseidon', 0.34, { pose: 'idle' })], 3800, { shot: true, tint: 'rgba(10,20,40,0.35)', fx: ['darken'], sfx: [{ key: 'encounter', at: 1000, vol: 0.4 }] }),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' })], P, L('Daqui ninguém passa. O kunai está cravado na boca do porto. ...Por que ninguém veio hoje? Eu tenho o segredo. Tenho as pérolas. Tenho um porto selado e muito bem cuidado.', 'Nobody passes from here. The kunai is planted at the mouth of the harbor. ...Why did nobody come today? I have the secret. I have the pearls. I have a sealed and very well kept harbor.', 'De aquí nadie pasa. El kunai está clavado en la boca del puerto. ...¿Por qué nadie vino hoy? Tengo el secreto. Tengo las perlas. Tengo un puerto sellado y muy bien cuidado.', 'Ici, personne ne passe. Le kunai est planté à l’entrée du port. ...Pourquoi personne n’est venu aujourd’hui ? J’ai le secret. J’ai les perles. J’ai un port scellé et très bien entretenu.', 'ここから先は誰も通さん。苦無は港の入口に突き立てた。…なぜ今日は誰も来ない？秘密も真珠もある。封じた、よく手入れされた港もある。')),
    say('sea', [me('poseidon', 0.34, { pose: 'hurt' })], TRITAO, L('Eu continuo de plantão, mestre. Ninguém para parar, ninguém para deixar entrar. Posso tirar uma soneca? ...Ou o senhor prefere que eu converse um pouco?', 'I am still on duty, master. Nobody to stop, nobody to let in. May I take a nap? ...Or would you rather I chat for a while?', 'Sigo de guardia, maestro. Nadie a quien detener, nadie a quien dejar pasar. ¿Puedo echar una siesta? ...¿O prefiere que converse un rato?', 'Je suis toujours de garde, maître. Personne à arrêter, personne à laisser entrer. Puis-je faire une sieste ? ...Ou préférez-vous que je bavarde un peu ?', '私はまだ当番です、師匠。止める相手も、通す相手もいません。昼寝をしても？…それとも、少しお話ししましょうか？')),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' })], P, L('...Converse. Fale do tempo, das marés, do que quiser. Conte as ondas comigo até a maré subir. É a única visita que eu tenho.', '...Chat. Talk about the weather, the tides, anything. Count the waves with me until the tide rises. It is the only visitor I have.', '...Conversa. Habla del clima, de las mareas, de lo que quieras. Cuenta las olas conmigo hasta que suba la marea. Es la única visita que tengo.', '...Bavarde. Parle du temps, des marées, de ce que tu veux. Compte les vagues avec moi jusqu’à la marée montante. C’est la seule visite que j’ai.', '…話せ。天気でも潮でも、何でもいい。潮が満ちるまで、いっしょに波を数えよう。わしを訪ねてくるのは潮だけだ。')),
    card('sea', [me('poseidon', 0.4)], L('O MAR SELADO', 'THE SEALED SEA', 'EL MAR SELLADO', 'LA MER SCELLÉE', '封じられた海'), L('Um porto cheio de segredos e vazio de gente', 'A harbor full of secrets and empty of people', 'Un puerto lleno de secretos y vacío de gente', 'Un port plein de secrets et vide de monde', '秘密でいっぱいで、人のいない港')),
  ],
};

/** Final C: o mestre das marés. */
const END_C: CodeCutscene = {
  id: 'po_end_c',
  characterId: 'poseidon',
  music: 'comic_hero',
  beats: [
    act('sea', [me('poseidon', 0.34, { pose: 'idle' }), fig('sea_beast', 0.74, { flip: true })], 3800, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1000, vol: 0.5 }] }),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' }), fig('sea_beast', 0.74, { flip: true })], P, L('Venham todos, um de cada vez, e sem reembolso! Pescador, pato, fantasma ou tubarão: o mestre das marés aceita todos os duelos do mar. Quem vence leva uma pérola. Quem perde leva um conselho.', 'Come one, come all, one at a time, and no refunds! Fisher, duck, ghost or shark: the master of tides accepts every duel of the sea. Whoever wins takes a pearl. Whoever loses takes advice.', '¡Vengan todos, de a uno, y sin reembolso! Pescador, pato, fantasma o tiburón: el maestro de las mareas acepta todos los duelos del mar. Quien gana se lleva una perla. Quien pierde, un consejo.', 'Venez tous, un par un, et sans remboursement ! Pêcheur, canard, fantôme ou requin : le maître des marées accepte tous les duels de la mer. Qui gagne emporte une perle. Qui perd emporte un conseil.', '全員来い、ひとりずつ、返金なしだ！漁師でもアヒルでも幽霊でもサメでもよい。潮の師は海のあらゆる決闘を受ける。勝てば真珠、負ければ助言を持ち帰れ。')),
    say('sea', [me('poseidon', 0.34)], ZECA, L('A fila dobra a esquina do cais! Eu vendo isca para quem espera e o senhor me dá desconto na vitória. Negócio justo.', 'The queue turns the corner of the dock! I sell bait to those waiting and you give me a discount on victory. Fair deal.', '¡La fila dobla la esquina del muelle! Vendo carnada a quien espera y usted me da descuento en la victoria. Trato justo.', 'La file tourne au coin du quai ! Je vends des appâts à ceux qui attendent et vous me faites une remise sur la victoire. Marché honnête.', '行列が桟橋の角を曲がっています！待つ人に餌を売り、師匠は勝利を割引してくれる。公平な取引です。')),
    say('sea', [me('poseidon', 0.34, { pose: 'idle' }), fig('sea_beast', 0.74, { flip: true })], LEVIATA, L('...', '...', '...', '...', '…')),
    card('sea', [me('poseidon', 0.4)], L('O MESTRE DAS MARÉS', 'THE MASTER OF TIDES', 'EL MAESTRO DE LAS MAREAS', 'LE MAÎTRE DES MARÉES', '潮の師'), L('Um mestre, uma fila e muitos troféus molhados', 'A master, a queue and many wet trophies', 'Un maestro, una fila y muchos trofeos mojados', 'Un maître, une file et beaucoup de trophées mouillés', '師と行列と、濡れたトロフィーの山')),
  ],
};

export const POSEIDON_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, C5, C6, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
