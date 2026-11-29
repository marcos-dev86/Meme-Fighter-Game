import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do NINJA (código, sem vídeo). O protagonista usa `me('ninja', ...)` (skin, chapéu e capa do jogador) e
 * fala como {player}. O impostor e o Troll Face = `fig('troll_face')`, o caçador de recompensa = `fig('gadigago')`, o Capitão Ferro =
 * `fig('soldier')`, o Mago Sorte = `fig('mystic')`. Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const GADIGAGO = L('Gadigago', 'Gadigago', 'Gadigago', 'Gadigago', 'ガディゴゴ');
const TROLL = L('Impostor', 'Impostor', 'Impostor', 'Imposteur', '偽者');
const TROLL_REAL = L('Troll Face', 'Troll Face', 'Troll Face', 'Troll Face', 'トロールフェイス');
const FERRO = L('Capitão Ferro', 'Captain Ferro', 'Capitán Ferro', 'Capitaine Ferro', 'フェロ隊長');

/** Ato 1: os cartazes na praça. */
const C1: CodeCutscene = {
  id: 'nj_c1_cartazes',
  characterId: 'ninja',
  music: 'medieval_library',
  beats: [
    card('stage2_night', [me('ninja', 0.34, { pose: 'idle' })], L('O NOME SUJO', 'THE DIRTY NAME', 'EL NOMBRE SUCIO', 'LE NOM SALI', '汚された名前'), L('Cartazes de PROCURADO com o rosto de quem nunca mostra o rosto', 'WANTED posters with the face of someone who never shows a face', 'Carteles de SE BUSCA con el rostro de quien nunca muestra el rostro', 'Des affiches RECHERCHÉ avec le visage de quelqu’un qui ne le montre jamais', '決して顔を見せない者の顔が描かれた指名手配書')),
    say('stage2_night', [me('ninja', 0.34, { pose: 'idle' })], P, L('Roubei muita coisa nesta vila, mas sempre de quem sobra. Sumiu o doce do Pipoca, a caixa da Iracema, a farinha da Marina. Eu não levei nada disso.', 'I have stolen plenty in this village, but only from those who have too much. The Pipoca’s sweet, Iracema’s box and Marina’s flour are gone. I took none of it.', 'He robado mucho en esta villa, pero siempre a quien le sobra. Desaparecieron el dulce de Pipoca, la caja de Iracema y la harina de Marina. No me llevé nada de eso.', 'J’ai volé beaucoup dans ce village, mais seulement à ceux qui ont trop. Le bonbon de Pipoca, la boîte d’Iracema et la farine de Marina ont disparu. Je n’ai rien pris.', 'この村では盗みをたくさんしたが、余っている者からだけだ。ポピカの菓子もイラセマの箱もマリナの粉も消えた。どれも盗んでいない。')),
    say('stage2_night', [me('ninja', 0.34), fig('gadigago', 0.7, { flip: true })], GADIGAGO, L('Achei! Cartaz com recompensa e um ladrão de capa preta. Eu sou o caçador de recompensa mais honesto da praça, e você vai comigo.', 'Found you! A poster with a reward and a thief in a black cape. I am the most honest bounty hunter in the square, and you are coming with me.', '¡Te encontré! Un cartel con recompensa y un ladrón de capa negra. Soy el cazarrecompensas más honesto de la plaza, y vienes conmigo.', 'Je t’ai trouvé ! Une affiche avec une prime et un voleur à cape noire. Je suis le chasseur de primes le plus honnête de la place, et tu viens avec moi.', '見つけた！ 賞金つきの手配書と黒マントの泥棒。俺は広場一正直な賞金稼ぎだ、一緒に来てもらう。')),
    say('stage2_night', [me('ninja', 0.34, { pose: 'idle' }), fig('gadigago', 0.7, { flip: true })], P, L('Antes de me prender, olhe o bilhete que deixaram. Letra de forma, toda quadradinha. Eu escrevo com laço, em cursiva. Alguém está usando a minha capa.', 'Before you arrest me, look at the note they left. Block letters, all square. I write in loops, in cursive. Someone is wearing my cape.', 'Antes de arrestarme, mira la nota que dejaron. Letra de molde, toda cuadrada. Yo escribo con lazos, en cursiva. Alguien está usando mi capa.', 'Avant de m’arrêter, regarde le mot qu’ils ont laissé. Lettres bâton, toutes carrées. J’écris avec des boucles, en cursive. Quelqu’un porte ma cape.', '捕まえる前に残されたメモを見ろ。四角い楷書の字だ。俺は流れるような筆記体で書く。誰かが俺のマントを着ている。')),
    card('stage2_night', [me('ninja', 0.5, { pose: 'walk', path: walk(0.2, 0.75, 4400) })], L('A CAÇA COMEÇA', 'THE HUNT BEGINS', 'COMIENZA LA CAZA', 'LA CHASSE COMMENCE', '狩りの始まり'), L('Desta vez, o ladrão procura o ladrão', 'This time, the thief hunts the thief', 'Esta vez, el ladrón busca al ladrón', 'Cette fois, le voleur cherche le voleur', '今度は泥棒が泥棒を追う')),
  ],
};

/** Ato 4: a bandeja derretida no vulcão. */
const C2: CodeCutscene = {
  id: 'nj_c2_bandeja',
  characterId: 'ninja',
  music: 'mountain_pass',
  ambient: 'wind',
  beats: [
    card('stage4', [me('ninja', 0.34, { pose: 'idle' })], L('A BANDEJA DERRETIDA', 'THE MELTED TRAY', 'LA BANDEJA DERRETIDA', 'LE PLATEAU FONDU', '溶けた盆'), L('Uma prova que a forja quase engoliu', 'A proof the forge almost swallowed', 'Una prueba que la forja casi se traga', 'Une preuve que la forge a failli avaler', '炉が飲み込みかけた証拠')),
    say('stage4', [me('ninja', 0.34), fig('troll_face', 0.7, { flip: true, opacity: 0.35 })], P, L('Aqui a bandeja do Pipoca derreteu. Quem roubou veio ao vulcão esconder a prova. E deixou uma pegada de bota com salto. Eu nunca uso salto.', 'The Pipoca’s tray melted here. Whoever stole came to the volcano to hide the proof. And left a heeled boot print. I never wear heels.', 'Aquí se derritió la bandeja de Pipoca. Quien robó vino al volcán a esconder la prueba. Y dejó una huella de bota con tacón. Yo nunca uso tacón.', 'Ici, le plateau de Pipoca a fondu. Celui qui a volé est venu au volcan cacher la preuve. Et il a laissé une trace de botte à talon. Je ne porte jamais de talons.', 'ここでポピカの盆が溶けた。盗んだ者は証拠を隠しに火山へ来た。しかもヒールつきのブーツの跡を残した。俺はヒールなど履かない。')),
    say('stage4', [me('ninja', 0.34, { pose: 'idle' }), fig('troll_face', 0.7, { flip: true, opacity: 0.35 })], P, L('Rastro plantado, letra falsa, capa emprestada. O impostor está me copiando, mas copia mal. Quem fez isso ainda quer ser visto.', 'Planted trail, fake handwriting, borrowed cape. The impostor is copying me, but badly. Whoever did this still wants to be seen.', 'Rastro plantado, letra falsa, capa prestada. El impostor me copia, pero mal. Quien hizo esto aún quiere que lo vean.', 'Piste plantée, fausse écriture, cape empruntée. L’imposteur me copie, mais mal. Celui qui a fait ça veut encore être vu.', '偽の足跡、偽の筆跡、借り物のマント。偽者は俺を真似ているが下手だ。やった者はまだ見られたがっている。')),
    card('stage4', [me('ninja', 0.5, { pose: 'walk', path: walk(0.2, 0.7, 4200) })], L('O IMPOSTOR SE DENUNCIA', 'THE IMPOSTOR GIVES HIMSELF AWAY', 'EL IMPOSTOR SE DELATA', 'L’IMPOSTEUR SE TRAHIT', '偽者が正体を現す'), L('Quem quer ser visto sempre deixa pegadas', 'Whoever wants to be seen always leaves footprints', 'Quien quiere ser visto siempre deja huellas', 'Celui qui veut être vu laisse toujours des traces', '見られたがる者は必ず足跡を残す')),
  ],
};

/** Ato 6: máscara contra máscara, antes do duelo. */
const C3: CodeCutscene = {
  id: 'nj_c3_mascara',
  characterId: 'ninja',
  music: 'comic_hero',
  beats: [
    card('stage4_dusk', [me('ninja', 0.34, { pose: 'idle' }), fig('troll_face', 0.7, { flip: true })], L('MÁSCARA CONTRA MÁSCARA', 'MASK AGAINST MASK', 'MÁSCARA CONTRA MÁSCARA', 'MASQUE CONTRE MASQUE', 'マスク対マスク'), L('Sob a lua cheia, dois capuzes iguais', 'Under the full moon, two identical hoods', 'Bajo la luna llena, dos capuchas iguales', 'Sous la pleine lune, deux capuches identiques', '満月の下、同じ頭巾がふたつ')),
    say('stage4_dusk', [me('ninja', 0.34), fig('troll_face', 0.7, { flip: true })], TROLL, L('Você veio. Eu só queria ver como é ser respeitado. Ladrão de capa preta, todo mundo olha, todo mundo teme. Eu fui você por uma semana.', 'You came. I only wanted to see what it feels like to be respected. A thief in a black cape: everyone looks, everyone fears. I was you for a week.', 'Viniste. Solo quería ver cómo se siente que te respeten. Ladrón de capa negra: todos miran, todos temen. Fui tú por una semana.', 'Tu es venu. Je voulais seulement savoir ce que ça fait d’être respecté. Un voleur à cape noire : tout le monde regarde, tout le monde craint. J’ai été toi une semaine.', '来たな。尊敬されるのがどんな気分か知りたかっただけだ。黒マントの泥棒、みんなが見て、みんなが恐れる。一週間だけお前になった。')),
    say('stage4_dusk', [me('ninja', 0.34, { pose: 'idle' }), fig('troll_face', 0.7, { flip: true })], P, L('Respeito não se rouba, Troll Face. Mas eu entendo a vontade. Vamos resolver como se resolve entre mascarados: no silêncio, sem plateia.', 'Respect cannot be stolen, Troll Face. But I understand the urge. Let us settle it the way masked folk do: in silence, without an audience.', 'El respeto no se roba, Troll Face. Pero entiendo las ganas. Resolvámoslo como se resuelve entre enmascarados: en silencio, sin público.', 'Le respect ne se vole pas, Troll Face. Mais je comprends l’envie. Réglons ça comme entre masqués : en silence, sans public.', '尊敬は盗めない、トロールフェイス。だが気持ちは分かる。覆面同士のやり方で、静かに、観客なしで決着をつけよう。')),
    act('stage4_dusk', [me('ninja', 0.3, { pose: 'idle' }), fig('troll_face', 0.74, { flip: true, pose: 'strong' })], 3800, { tint: 'rgba(40,20,80,0.35)', fx: ['darken'], sfx: [{ key: 'encounter', at: 900, vol: 0.4 }] }),
  ],
};

/** Final A: o último furto. */
const END_A: CodeCutscene = {
  id: 'nj_end_a',
  characterId: 'ninja',
  music: 'open_ocean',
  beats: [
    act('stage2_night', [me('ninja', 0.34, { pose: 'idle' }), fig('troll_face', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage2_night', [me('ninja', 0.34), fig('troll_face', 0.7, { flip: true })], TROLL_REAL, L('Eu só queria ver como era ser respeitado. Ficou engraçado, né? A máscara caiu e todo mundo viu o meu riso.', 'I only wanted to see what it felt like to be respected. Funny, right? The mask fell and everyone saw my grin.', 'Solo quería ver cómo se siente que te respeten. Gracioso, ¿no? La máscara cayó y todos vieron mi sonrisa.', 'Je voulais seulement savoir ce que ça fait d’être respecté. Drôle, non ? Le masque est tombé et tout le monde a vu mon sourire.', '尊敬されるのがどんな気分か知りたかっただけだ。笑えるだろ？ マスクが落ちて、みんなが俺の笑顔を見た。')),
    say('stage2_night', [me('ninja', 0.34, { pose: 'idle' })], P, L('Guardei a máscara no bolso para não deixar prova. Devolvi tudo furtado de volta. Quem foi roubado achou um bilhete em cursiva na porta: "Furtado de volta."', 'I pocketed the mask so as to leave no proof. I stole everything back. Those robbed found a note in cursive at the door: "Stolen back."', 'Guardé la máscara en el bolsillo para no dejar pruebas. Hurté todo de vuelta. Quienes fueron robados encontraron una nota en cursiva en la puerta: "Hurtado de vuelta."', 'J’ai gardé le masque en poche pour ne laisser aucune preuve. J’ai tout volé en retour. Les volés ont trouvé un mot en cursive à la porte : « Volé en retour. »', '証拠を残さぬようマスクはポケットにしまった。盗まれた物は全て盗み返した。被害者は戸口に筆記体のメモを見つけた。「盗み返した」。')),
    say('stage2_night', [me('ninja', 0.34), fig('gadigago', 0.7, { flip: true })], GADIGAGO, L('Peço desculpas ao telhado. E a você também. Cartaz arrancado, recompensa cancelada. Eu volto a ser honesto sem ninguém para prender.', 'I apologize to the rooftop. And to you too. Poster torn down, bounty cancelled. I go back to being honest with nobody to arrest.', 'Pido disculpas al tejado. Y a ti también. Cartel arrancado, recompensa cancelada. Vuelvo a ser honesto sin nadie a quien arrestar.', 'Je m’excuse auprès du toit. Et auprès de toi aussi. Affiche arrachée, prime annulée. Je redeviens honnête sans personne à arrêter.', '屋根に謝る。お前にもだ。手配書は剥がし、賞金は取り消し。逮捕する相手もいないまま、俺はまた正直者に戻る。')),
    card('stage2_night', [me('ninja', 0.4)], L('O ÚLTIMO FURTO', 'THE LAST THEFT', 'EL ÚLTIMO HURTO', 'LE DERNIER VOL', '最後の盗み'), L('Caiu uma folha com um polegar desenhado: o último pedaço do silêncio da noite', 'A leaf fell with a thumb drawn on it: the last piece of the night’s silence', 'Cayó una hoja con un pulgar dibujado: el último pedazo del silencio de la noche', 'Une feuille est tombée avec un pouce dessiné : le dernier morceau du silence de la nuit', '親指の絵が描かれた葉が落ちた。夜の静けさの最後のひとかけら')),
  ],
};

/** Final B: o rosto na praça. */
const END_B: CodeCutscene = {
  id: 'nj_end_b',
  characterId: 'ninja',
  music: 'comic_hero',
  beats: [
    act('stage2_night', [me('ninja', 0.34, { pose: 'idle' })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1200, vol: 0.5 }] }),
    say('stage2_night', [me('ninja', 0.34, { pose: 'idle' })], P, L('Moradores da praça: eu sou o Ninja. Roubo de quem sobra e devolvo a quem falta. O que sumiu desta vila, eu já devolvi. Este é o meu rosto.', 'Villagers of the square: I am the Ninja. I steal from those who have plenty and give back to those who lack. What went missing from this village, I have already returned. This is my face.', 'Vecinos de la plaza: soy el Ninja. Robo a quien le sobra y devuelvo a quien le falta. Lo que desapareció de esta villa ya lo devolví. Este es mi rostro.', 'Habitants de la place : je suis le Ninja. Je vole à ceux qui ont trop et rends à ceux qui manquent. Ce qui a disparu de ce village, je l’ai déjà rendu. Voici mon visage.', '広場の皆さん、俺はニンジャだ。余っている者から盗み、足りない者に返す。この村で消えた物はもう返した。これが俺の顔だ。')),
    say('stage2_night', [me('ninja', 0.34), fig('soldier', 0.7, { flip: true })], FERRO, L('Ordem de captura revogada. O regulamento tem nota de rodapé para quem se apresenta de cara limpa. Pode ficar, ladrão.', 'Capture order revoked. The regulations have a footnote for those who come forward bare faced. You may stay, thief.', 'Orden de captura revocada. El reglamento tiene nota al pie para quien se presenta a cara limpia. Puedes quedarte, ladrón.', 'Ordre de capture révoqué. Le règlement a une note de bas de page pour qui se présente à visage découvert. Tu peux rester, voleur.', '逮捕命令は取り消し。素顔で名乗り出た者には規則の脚注がある。ここにいていいぞ、泥棒。')),
    say('stage2_night', [me('ninja', 0.34), fig('gadigago', 0.7, { flip: true })], GADIGAGO, L('Meu cartaz não serve para nada agora. Posso ficar com ele de lembrança? Fica bonito na parede.', 'My poster is useless now. Can I keep it as a souvenir? It looks nice on the wall.', 'Mi cartel ya no sirve. ¿Puedo quedármelo de recuerdo? Queda bonito en la pared.', 'Mon affiche ne sert plus à rien. Je peux la garder en souvenir ? Elle fait joli au mur.', '俺の手配書はもう用済みだ。記念にもらっていいか？ 壁に飾ると映える。')),
    card('stage2_night', [me('ninja', 0.4)], L('O NOME LIMPO, A CAPA ASSUMIDA', 'THE NAME CLEARED, THE CLOAK OWNED', 'EL NOMBRE LIMPIO, LA CAPA ASUMIDA', 'LE NOM BLANCHI, LA CAPE ASSUMÉE', '晴れた名、受け入れたマント'), L('A praça conhece o rosto. Ele continua roubando de quem sobra', 'The square knows the face. He keeps stealing from those who have plenty', 'La plaza conoce el rostro. Sigue robando a quien le sobra', 'La place connaît le visage. Il continue de voler à ceux qui ont trop', '広場は顔を知った。彼は今も余っている者から盗む')),
  ],
};

/** Final C: o impostor com caráter. */
const END_C: CodeCutscene = {
  id: 'nj_end_c',
  characterId: 'ninja',
  music: 'goblin_king',
  beats: [
    act('stage10', [me('ninja', 0.34, { pose: 'idle' }), fig('troll_face', 0.7, { flip: true })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'encounter', at: 800, vol: 0.4 }] }),
    say('stage10', [me('ninja', 0.34), fig('troll_face', 0.7, { flip: true })], TROLL_REAL, L('Você está me deixando ir? E vai levar a culpa por mim? Ninguém faz isso. Estou desconfiado de ter sido bondoso demais com a sua capa.', 'You are letting me go? And you will take the blame for me? Nobody does that. I suspect I was far too kind to your cape.', '¿Me dejas ir? ¿Y cargarás con la culpa por mí? Nadie hace eso. Sospecho que fui demasiado amable con tu capa.', 'Tu me laisses partir ? Et tu prends la faute à ma place ? Personne ne fait ça. Je soupçonne d’avoir été trop gentil avec ta cape.', '俺を逃がすのか？ しかも俺の罪をかぶる？ そんなこと誰もしない。お前のマントに親切すぎた気がする。')),
    say('stage10', [me('ninja', 0.34, { pose: 'idle' })], P, L('Eu levo a culpa dos roubos, e tudo volta para o lugar. Fico preso um dia e saio por falta de provas. Ladrão procurado e feliz. Vá antes que eu mude de ideia.', 'I take the blame for the thefts, and everything returns to its place. I am jailed one day and freed for lack of evidence. A wanted thief, and a happy one. Go before I change my mind.', 'Cargo con la culpa de los robos, y todo vuelve a su lugar. Estoy preso un día y salgo por falta de pruebas. Ladrón buscado y feliz. Vete antes de que cambie de idea.', 'J’endosse la faute des vols, et tout revient à sa place. Je suis emprisonné un jour et libéré faute de preuves. Voleur recherché, et heureux. Pars avant que je change d’avis.', '盗みの罪は俺がかぶり、全てが元に戻る。一日だけ投獄され、証拠不十分で釈放。指名手配の泥棒で、しかも幸せだ。気が変わる前に行け。')),
    say('stage10', [me('ninja', 0.34), fig('soldier', 0.7, { flip: true })], FERRO, L('Cela não consta no regulamento. Um preso que chega sozinho e pede a própria cela. Fica registrado: um dia, por falta de provas.', 'This is not in the regulations. A prisoner who arrives alone and asks for his own cell. Let it be recorded: one day, for lack of evidence.', 'Esto no consta en el reglamento. Un preso que llega solo y pide su propia celda. Que conste: un día, por falta de pruebas.', 'Ce n’est pas dans le règlement. Un prisonnier qui arrive seul et demande sa propre cellule. Qu’il soit consigné : un jour, faute de preuves.', '規則にはない。自ら出頭して独房を求める囚人など。記録しておく、一日、証拠不十分。')),
    card('stage10', [me('ninja', 0.4)], L('O IMPOSTOR COM CARÁTER', 'THE IMPOSTOR WITH CHARACTER', 'EL IMPOSTOR CON CARÁCTER', 'L’IMPOSTEUR DE CARACTÈRE', '気骨のある偽者'), L('A vila devolveu o respeito, pela lenda. O nome continua sujo, e ele não liga', 'The village gave back its respect, for the legend. The name stays dirty, and he does not mind', 'La villa devolvió el respeto, por la leyenda. El nombre sigue sucio, y no le importa', 'Le village a rendu son respect, pour la légende. Le nom reste sali, et il s’en moque', '村は伝説として敬意を返した。名前は汚れたままだが、彼は気にしない')),
  ],
};

export const NINJA_CUTSCENES: CodeCutscene[] = [C1, C2, C3, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
