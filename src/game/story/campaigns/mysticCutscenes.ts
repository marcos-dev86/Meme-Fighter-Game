import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do MYSTIC (código, sem vídeo). O protagonista usa `me('mystic', ...)` (skin e chapéu do jogador) e fala
 * como {player}. O Discípulo = `fig('ninja')` (capuz), o Dragão Sombrio = `fig('shadow_dragon')`, o Dragão de Gelo = `fig('ice_dragon')`,
 * o Troll Face = `fig('troll_face')`. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const DISCIPLE = L('Discípulo', 'Disciple', 'Discípulo', 'Disciple', '弟子');
const SHADOW = L('Dragão Sombrio', 'Shadow Dragon', 'Dragón Sombrío', 'Dragon des Ombres', '影のドラゴン');
const TOURIST = L('Turista Perdido', 'Lost Tourist', 'Turista Perdido', 'Touriste Perdu', '迷子の旅人');
const BENTO = L('Vovô Bento', 'Grandpa Bento', 'Abuelo Bento', 'Papi Bento', 'ベントじいさん');

/** Ato 1: as margens do livro. */
const C1: CodeCutscene = {
  id: 'my_c1_margens',
  characterId: 'mystic',
  music: 'medieval_library',
  beats: [
    card('stage2_night', [me('mystic', 0.34, { pose: 'idle' })], L('O LIVRO SEM FIM', 'THE ENDLESS BOOK', 'EL LIBRO SIN FIN', 'LE LIVRE SANS FIN', '終わりなき本'), L('Um caderno com mais margem do que texto', 'A notebook with more margin than text', 'Un cuaderno con más margen que texto', 'Un carnet avec plus de marge que de texte', '本文より余白のほうが多いノート')),
    say('stage2_night', [me('mystic', 0.34, { pose: 'idle' })], P, L('O mestre escrevia o essencial nas margens, nunca no centro. Aqui: "A inscrição não é um mapa. É uma frase." Uma frase? Eu passei anos procurando coordenadas.', 'The master wrote the essential in the margins, never in the center. Here: "The inscription is not a map. It is a sentence." A sentence? I spent years searching for coordinates.', 'El maestro escribía lo esencial en los márgenes, nunca en el centro. Aquí: "La inscripción no es un mapa. Es una frase." ¿Una frase? Pasé años buscando coordenadas.', 'Le maître écrivait l’essentiel dans les marges, jamais au centre. Ici : « L’inscription n’est pas une carte. C’est une phrase. » Une phrase ? J’ai cherché des coordonnées pendant des années.', '師匠は大事なことを本文でなく余白に書いた。ここだ。「碑文は地図ではない。一文だ」。一文？ 私は何年も座標を探していた。')),
    say('stage2_night', [me('mystic', 0.34), fig('ninja', 0.72, { flip: true, opacity: 0.4 })], DISCIPLE, L('Quem lê as margens chega mais cedo. Eu li as margens antes de você, professor. E acho que sei a palavra.', 'Whoever reads the margins arrives earlier. I read the margins before you, professor. And I think I know the word.', 'Quien lee los márgenes llega antes. Leí los márgenes antes que tú, profesor. Y creo que sé la palabra.', 'Qui lit les marges arrive plus tôt. J’ai lu les marges avant toi, professeur. Et je crois connaître le mot.', '余白を読む者は早く着く。先生より先に読んだ。言葉も分かった気がする。')),
    say('stage2_night', [me('mystic', 0.34, { pose: 'idle' }), fig('ninja', 0.72, { flip: true, opacity: 0.4 })], P, L('Então o caderno tem dois leitores e uma pergunta só. Eu respondo devagar. Ele, depressa. Vamos ver quem erra primeiro.', 'So the notebook has two readers and one question. I answer slowly. He, quickly. Let us see who errs first.', 'Entonces el cuaderno tiene dos lectores y una sola pregunta. Yo respondo despacio. Él, rápido. Veamos quién se equivoca primero.', 'Alors le carnet a deux lecteurs et une seule question. Moi, je réponds lentement. Lui, vite. Voyons qui se trompe en premier.', 'つまりノートには二人の読者と一つの問いがある。私はゆっくり、彼は速く答える。どちらが先に間違えるか見よう。')),
    card('stage2_night', [me('mystic', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4400) })], L('A LEITURA COMEÇA', 'THE READING BEGINS', 'COMIENZA LA LECTURA', 'LA LECTURE COMMENCE', '読解の始まり'), L('Três pedras, uma frase, nenhuma coordenada', 'Three stones, one sentence, no coordinates', 'Tres piedras, una frase, ninguna coordenada', 'Trois pierres, une phrase, aucune coordonnée', '三つの石、一つの文、座標はなし')),
  ],
};

/** Ato 3: o eco responde. */
const C2: CodeCutscene = {
  id: 'my_c2_eco',
  characterId: 'mystic',
  music: 'mountain_pass',
  ambient: 'wind',
  beats: [
    card('stage10', [me('mystic', 0.34, { pose: 'idle' })], L('O ECO QUE RESPONDE', 'THE ECHO THAT ANSWERS', 'EL ECO QUE RESPONDE', 'L’ÉCHO QUI RÉPOND', '答えるこだま'), L('Uma caverna que devolve mais do que recebe', 'A cave that gives back more than it receives', 'Una cueva que devuelve más de lo que recibe', 'Une grotte qui rend plus qu’elle ne reçoit', '受け取った以上を返す洞窟')),
    say('stage10', [me('mystic', 0.34)], P, L('"Ka!" Ouviu? O eco não repetiu a sílaba. Ele respondeu com outra voz. Duas sílabas, duas vozes. A terceira ainda está longe daqui.', '"Ka!" Did you hear that? The echo did not repeat the syllable. It answered with another voice. Two syllables, two voices. The third is still far from here.', '"¡Ka!" ¿Oíste? El eco no repitió la sílaba. Respondió con otra voz. Dos sílabas, dos voces. La tercera aún está lejos de aquí.', '« Ka ! » Tu as entendu ? L’écho n’a pas répété la syllabe. Il a répondu avec une autre voix. Deux syllabes, deux voix. La troisième est encore loin d’ici.', '「カ！」 聞こえたか？ こだまは音節を繰り返さず、別の声で答えた。二つの音節、二つの声。三つ目はまだ遠い。')),
    say('stage10', [me('mystic', 0.34, { pose: 'idle' }), fig('ninja', 0.72, { flip: true, opacity: 0.35 })], DISCIPLE, L('Você ensina para quem não quer aprender, e eu aprendo sem que me ensinem. Quem chega primeiro vence. Se a Palavra é de todos, é de quem a diz.', 'You teach those who do not want to learn, and I learn without being taught. Whoever arrives first wins. If the Word belongs to all, it belongs to whoever says it.', 'Tú enseñas a quien no quiere aprender, y yo aprendo sin que me enseñen. Quien llega primero gana. Si la Palabra es de todos, es de quien la dice.', 'Tu enseignes à ceux qui ne veulent pas apprendre, et moi j’apprends sans qu’on m’enseigne. Qui arrive le premier gagne. Si le Mot appartient à tous, il appartient à qui le dit.', 'お前は学びたくない者に教え、俺は教わらずに学ぶ。先に着いた者が勝つ。言葉が皆のものなら、唱えた者のものだ。')),
    act('stage10', [me('mystic', 0.3, { pose: 'idle' })], 3200, { tint: 'rgba(40,20,80,0.3)', fx: ['darken'], sfx: [{ key: 'encounter', at: 800, vol: 0.4 }] }),
  ],
};

/** Ato 4: o gelo e a terceira sílaba. */
const C3: CodeCutscene = {
  id: 'my_c3_gelo',
  characterId: 'mystic',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage6', [me('mystic', 0.34, { pose: 'idle' })], L('A SÍLABA NO GELO', 'THE SYLLABLE IN THE ICE', 'LA SÍLABA EN EL HIELO', 'LA SYLLABE DANS LA GLACE', '氷の中の音節'), L('A neve nunca esquece o que cai nela', 'Snow never forgets what falls into it', 'La nieve nunca olvida lo que cae en ella', 'La neige n’oublie jamais ce qui tombe en elle', '雪は落ちてきたものを決して忘れない')),
    say('stage6', [me('mystic', 0.34), fig('ice_dragon', 0.7, { flip: true })], L('Dragão de Gelo', 'Ice Dragon', 'Dragón de Hielo', 'Dragon de Glace', '氷のドラゴン'), L('Você pergunta com o frio nos ossos. Poucos aguentam o silêncio do bloco azul. Quem lê sozinho embaça o gelo. Quem lê com amigos o derrete.', 'You ask with the cold in your bones. Few endure the silence of the blue block. Whoever reads alone fogs the ice. Whoever reads with friends melts it.', 'Preguntas con el frío en los huesos. Pocos soportan el silencio del bloque azul. Quien lee solo empaña el hielo. Quien lee con amigos lo derrite.', 'Tu demandes avec le froid dans les os. Peu supportent le silence du bloc bleu. Qui lit seul embue la glace. Qui lit avec des amis la fait fondre.', '骨まで凍えて問うのだな。青い氷塊の静けさに耐えられる者は少ない。ひとりで読む者は氷を曇らせ、仲間と読む者は氷を溶かす。')),
    say('stage6', [me('mystic', 0.34, { pose: 'idle' }), fig('ice_dragon', 0.7, { flip: true })], P, L('Então eu vou precisar de companhia para ler a terceira sílaba. Mas antes, você quer ver se eu sei perguntar. Tudo bem. Vamos ao duelo.', 'Then I will need company to read the third syllable. But first, you want to see whether I know how to ask. Fine. To the duel.', 'Entonces necesitaré compañía para leer la tercera sílaba. Pero antes, quieres ver si sé preguntar. Bien. Al duelo.', 'Alors j’aurai besoin de compagnie pour lire la troisième syllabe. Mais d’abord, tu veux voir si je sais demander. Très bien. Au duel.', 'では三つ目の音節を読むには仲間が要るな。その前に、私が問えるか試したいのだろう。いいだろう、決闘だ。')),
    act('stage6', [me('mystic', 0.3, { pose: 'idle' }), fig('ice_dragon', 0.74, { flip: true, pose: 'strong' })], 3600, { tint: 'rgba(120,180,255,0.25)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Ato 6: três vozes ensaiam e o Discípulo aparece. */
const C4: CodeCutscene = {
  id: 'my_c4_vozes',
  characterId: 'mystic',
  music: 'comic_hero',
  beats: [
    card('stage4_dusk', [me('mystic', 0.34, { pose: 'idle' })], L('TRÊS VOZES DIFERENTES', 'THREE DIFFERENT VOICES', 'TRES VOCES DISTINTAS', 'TROIS VOIX DIFFÉRENTES', '三つの異なる声'), L('Uma rouca, uma antiga e uma que faz lã', 'One hoarse, one ancient, one that makes wool', 'Una ronca, una antigua y una que hace lana', 'Une rauque, une ancienne et une qui fait de la laine', 'かすれた声、古い声、毛糸を紡ぐ声')),
    say('stage4_dusk', [me('mystic', 0.34)], BENTO, L('Eu digo a primeira sílaba como se chamasse o gato. O Tobias diz a segunda como se perguntasse a hora. A Iracema diz a terceira como se cantasse para dormir.', 'I say the first syllable as if calling the cat. Tobias says the second as if asking the time. Iracema says the third as if singing a lullaby.', 'Yo digo la primera sílaba como si llamara al gato. Tobías dice la segunda como si preguntara la hora. Iracema dice la tercera como si cantara una nana.', 'Je dis la première syllabe comme si j’appelais le chat. Tobias dit la deuxième comme s’il demandait l’heure. Iracema dit la troisième comme si elle chantait une berceuse.', '最初の音節は猫を呼ぶように言う。トビアスは二つ目を時間を尋ねるように、イラセマは三つ目を子守唄のように言う。')),
    say('stage4_dusk', [me('mystic', 0.34, { pose: 'idle' }), fig('ninja', 0.72, { flip: true })], DISCIPLE, L('Três vozes, três risos. Eu digo a Palavra sozinho, de uma vez, no tom certo. Quem a diz primeiro a possui. Você sempre esperou a aula.', 'Three voices, three laughs. I say the Word alone, all at once, in the right tone. Whoever says it first owns it. You always waited for the lesson.', 'Tres voces, tres risas. Yo digo la Palabra solo, de una vez, en el tono justo. Quien la dice primero la posee. Tú siempre esperaste la clase.', 'Trois voix, trois rires. Moi, je dis le Mot seul, d’un coup, sur le bon ton. Qui le dit le premier le possède. Toi, tu as toujours attendu le cours.', '三つの声、三つの笑い。俺は言葉をひとりで、一度に、正しい調子で唱える。先に言った者が手にする。お前はいつも授業を待っていた。')),
    say('stage4_dusk', [me('mystic', 0.34, { pose: 'idle' }), fig('ninja', 0.72, { flip: true })], P, L('Eu esperava a aula porque aula tem pergunta. Mas hoje a pergunta é sua: você vai ouvir antes de dizer? Venha, vamos conversar no cais.', 'I waited for the lesson because lessons have questions. But today the question is yours: will you listen before you speak? Come, let us talk at the dock.', 'Esperaba la clase porque las clases tienen preguntas. Pero hoy la pregunta es tuya: ¿escucharás antes de hablar? Ven, hablemos en el muelle.', 'J’attendais le cours parce que les cours ont des questions. Mais aujourd’hui la question est la tienne : écouteras-tu avant de parler ? Viens, parlons sur le quai.', '授業を待っていたのは、授業には問いがあるからだ。だが今日の問いはお前のものだ。話す前に聞けるか？ 桟橋で話そう。')),
    card('stage4_dusk', [me('mystic', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4200) })], L('A PALAVRA ESTÁ INTEIRA', 'THE WORD IS WHOLE', 'LA PALABRA ESTÁ ENTERA', 'LE MOT EST ENTIER', '言葉は完全だ'), L('Falta só decidir quem a diz', 'All that remains is to decide who says it', 'Solo falta decidir quién la dice', 'Il ne reste qu’à décider qui le dit', '残るのは誰が唱えるかだけ')),
  ],
};

/** Final A: a Palavra inteira, lida em conjunto. */
const END_A: CodeCutscene = {
  id: 'my_end_a',
  characterId: 'mystic',
  music: 'open_ocean',
  beats: [
    act('stage2_night', [me('mystic', 0.34, { pose: 'idle' }), fig('ninja', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage2_night', [me('mystic', 0.34), fig('ninja', 0.7, { flip: true })], DISCIPLE, L('Se eu ler sozinho, a Palavra racha. Eu senti nas pedras. Pode ler com os outros? Posso... perguntar primeiro?', 'If I read alone, the Word cracks. I felt it in the stones. May I read with the others? May I... ask first?', 'Si leo solo, la Palabra se agrieta. Lo sentí en las piedras. ¿Puedo leer con los demás? ¿Puedo... preguntar primero?', 'Si je lis seul, le Mot se fissure. Je l’ai senti dans les pierres. Puis-je lire avec les autres ? Puis-je... demander d’abord ?', 'ひとりで読めば言葉は割れる。石で感じた。皆と読んでもいいか？ 先に……尋ねてもいいか？')),
    say('stage2_night', [me('mystic', 0.34, { pose: 'idle' })], BENTO, L('Pode, rapaz. Sente aqui. O chá ainda está quente. Primeiro a sílaba do gato, depois a da hora, depois a da canção.', 'You may, lad. Sit here. The tea is still warm. First the cat syllable, then the time one, then the lullaby.', 'Puedes, muchacho. Siéntate aquí. El té aún está caliente. Primero la sílaba del gato, luego la de la hora, luego la de la canción.', 'Tu peux, mon garçon. Assieds-toi là. Le thé est encore chaud. D’abord la syllabe du chat, puis celle de l’heure, puis celle de la chanson.', 'いいとも、若いの。ここに座れ。お茶はまだ温かい。まず猫の音節、次に時間の音節、最後に歌の音節だ。')),
    say('stage2_night', [me('mystic', 0.34, { pose: 'idle' })], TOURIST, L('Eu avisei que o final era uma aula, não um tesouro. Anotou? Ótimo. Agora eu vou passear em outra ilha. De chinelos mesmo.', 'I told you the ending was a lesson, not a treasure. Did you note it? Great. Now I will stroll to another island. In sandals, yes.', 'Avisé que el final era una clase, no un tesoro. ¿Lo anotaste? Genial. Ahora voy a pasear a otra isla. En chancletas, sí.', 'Je vous avais prévenu : la fin est une leçon, pas un trésor. Vous l’avez noté ? Parfait. Maintenant je vais me promener sur une autre île. En tongs, oui.', '結末は宝ではなく授業だと言っただろう。メモしたか？ よし。さて別の島へ散歩に行く。サンダルでな。')),
    card('stage2_night', [me('mystic', 0.4)], L('A PALAVRA INTEIRA', 'THE WHOLE WORD', 'LA PALABRA ENTERA', 'LE MOT ENTIER', '完全なる言葉'), L('Pontes de névoa com o desenho das letras ligam as ilhas', 'Bridges of mist shaped like letters join the islands', 'Puentes de niebla con el dibujo de las letras unen las islas', 'Des ponts de brume en forme de lettres relient les îles', '文字の形をした霧の橋が島々をつなぐ')),
  ],
};

/** Final B: a Palavra lida sozinho. */
const END_B: CodeCutscene = {
  id: 'my_end_b',
  characterId: 'mystic',
  music: 'comic_hero',
  beats: [
    act('stage2_night', [me('mystic', 0.34, { pose: 'idle' })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1200, vol: 0.5 }] }),
    say('stage2_night', [me('mystic', 0.34, { pose: 'idle' })], P, L('Li a Palavra inteira, sozinho, para ninguém lê-la errada. E a Palavra se partiu ao meio. Uma voz só não bastou. Eu devia ter pedido ajuda.', 'I read the whole Word alone, so no one could read it wrong. And the Word split in half. One voice was not enough. I should have asked for help.', 'Leí la Palabra entera, solo, para que nadie la leyera mal. Y la Palabra se partió por la mitad. Una voz sola no bastó. Debí pedir ayuda.', 'J’ai lu le Mot entier, seul, pour que personne ne le lise de travers. Et le Mot s’est brisé en deux. Une seule voix n’a pas suffi. J’aurais dû demander de l’aide.', '誰にも間違って読ませないよう、ひとりで言葉を全て読んだ。すると言葉は真っ二つに割れた。ひとりの声では足りなかった。助けを求めるべきだった。')),
    say('stage2_night', [me('mystic', 0.34), fig('ninja', 0.7, { flip: true })], DISCIPLE, L('Uma ilha se afastou. Eu vi do cais. Você foi mais rápido do que eu e fez o que eu faria. E deu errado do mesmo jeito.', 'An island drifted away. I saw it from the dock. You were faster than me and did what I would have done. And it went wrong the same way.', 'Una isla se alejó. Lo vi desde el muelle. Fuiste más rápido que yo e hiciste lo que yo habría hecho. Y salió mal de la misma manera.', 'Une île s’est éloignée. Je l’ai vue depuis le quai. Tu as été plus rapide que moi et tu as fait ce que j’aurais fait. Et ça a mal tourné de la même façon.', '島がひとつ離れていった。桟橋から見た。お前は俺より早く、俺がやったはずのことをやった。同じように失敗した。')),
    say('stage2_night', [me('mystic', 0.34, { pose: 'idle' })], TOURIST, L('Metade do conhecimento, metade da culpa. Anote na margem. Procure as três vozes que faltaram: elas ainda existem, de chinelos.', 'Half the knowledge, half the guilt. Note it in the margin. Look for the three voices that were missing: they still exist, in sandals.', 'La mitad del conocimiento, la mitad de la culpa. Anótalo en el margen. Busca las tres voces que faltaron: aún existen, en chancletas.', 'La moitié du savoir, la moitié de la faute. Note-le en marge. Cherche les trois voix qui manquaient : elles existent encore, en tongs.', '知識は半分、罪も半分。余白に書き留めろ。欠けた三つの声を探せ。まだ存在する、サンダル履きでな。')),
    card('stage2_night', [me('mystic', 0.4)], L('A PALAVRA SOZINHO', 'THE WORD ALONE', 'LA PALABRA SOLA', 'LE MOT SEUL', 'ひとりきりの言葉'), L('Uma ilha ao longe, e um novo caderno aberto na primeira página', 'An island far away, and a new notebook open at the first page', 'Una isla a lo lejos, y un cuaderno nuevo abierto en la primera página', 'Une île au loin, et un nouveau carnet ouvert à la première page', '遠くの島と、最初のページを開いた新しいノート')),
  ],
};

/** Final C: o caderno queimado. */
const END_C: CodeCutscene = {
  id: 'my_end_c',
  characterId: 'mystic',
  music: 'goblin_king',
  beats: [
    act('stage10', [me('mystic', 0.34, { pose: 'idle' }), fig('shadow_dragon', 0.72, { flip: true })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'encounter', at: 800, vol: 0.4 }] }),
    say('stage10', [me('mystic', 0.34), fig('shadow_dragon', 0.72, { flip: true })], SHADOW, L('Você queimou as páginas que eu guardei. Eu li uma antes: dizia "Leia junto". Agora ninguém lê, e eu me pergunto se a gente perdeu a lição junto com o livro.', 'You burned the pages I kept. I read one before: it said "Read together". Now no one reads, and I wonder whether we lost the lesson along with the book.', 'Quemaste las páginas que guardé. Leí una antes: decía "Lee en conjunto". Ahora nadie lee, y me pregunto si perdimos la lección junto con el libro.', 'Tu as brûlé les pages que je gardais. J’en ai lu une avant : elle disait « Lisez ensemble ». Maintenant personne ne lit, et je me demande si nous avons perdu la leçon avec le livre.', 'お前は俺が守った頁を燃やした。前に一枚読んだ。「一緒に読め」と書いてあった。今は誰も読まない。本と一緒に教えも失ったのではないか。')),
    say('stage10', [me('mystic', 0.34, { pose: 'idle' })], P, L('Talvez. Mas a Palavra não vai mais separar ninguém. O Discípulo foi para o mar. O mundo está mais seguro. Eu vou ficar aqui, ensinando o que lembro.', 'Perhaps. But the Word will no longer divide anyone. The Disciple went out to sea. The world is safer. I will stay here, teaching what I remember.', 'Quizá. Pero la Palabra ya no separará a nadie. El Discípulo se fue al mar. El mundo es más seguro. Me quedaré aquí, enseñando lo que recuerdo.', 'Peut-être. Mais le Mot ne séparera plus personne. Le Disciple est parti en mer. Le monde est plus sûr. Je resterai ici à enseigner ce dont je me souviens.', 'たぶんな。だが言葉はもう誰も引き裂かない。弟子は海へ去った。世界は安全になった。私はここに残り、覚えていることを教える。')),
    say('stage10', [me('mystic', 0.34), fig('shadow_dragon', 0.72, { flip: true })], SHADOW, L('Ensinar de memória é o jeito mais antigo de guardar um livro. Vou ouvir. Senta, professor, antes que as crianças perguntem de novo o que era aquilo.', 'Teaching from memory is the oldest way to keep a book. I will listen. Sit, professor, before the children ask again what that was.', 'Enseñar de memoria es la forma más antigua de guardar un libro. Escucharé. Siéntate, profesor, antes de que los niños vuelvan a preguntar qué era aquello.', 'Enseigner de mémoire est la plus ancienne façon de garder un livre. Je vais écouter. Assieds-toi, professeur, avant que les enfants redemandent ce que c’était.', '記憶で教えるのは、本を守る最も古い方法だ。聞こう。先生、座れ。子どもたちがまたあれは何だったのかと聞く前に。')),
    card('stage10', [me('mystic', 0.4)], L('O LIVRO DOS OUTROS', 'THE BOOK OF OTHERS', 'EL LIBRO DE LOS OTROS', 'LE LIVRE DES AUTRES', '他の誰かの本'), L('Um mundo seguro e menos misterioso. Ninguém sabe responder, e todo mundo pergunta', 'A safe and less mysterious world. No one can answer, and everyone asks', 'Un mundo seguro y menos misterioso. Nadie sabe responder, y todos preguntan', 'Un monde sûr et moins mystérieux. Personne ne sait répondre, et tout le monde demande', '安全で不思議の少ない世界。誰も答えられず、誰もが尋ねる')),
  ],
};

export const MYSTIC_CUTSCENES: CodeCutscene[] = [C1, C2, C3, C4, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
