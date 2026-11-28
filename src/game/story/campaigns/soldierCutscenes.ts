import type { CodeCutscene } from '../codeCutscenes';
import { L, act, lengthen, card, fig, me, npc, poses, say, walk } from './cutsceneKit';

/**
 * Cutscenes da campanha do SOLDIER (código, sem vídeo). O protagonista usa `me('soldier', ...)` (skin, chapéu e capa do jogador) e
 * fala como {player}. O Capitão Ferro é `fig('soldier', ..., { flip: true })`; o Major Cinzas é `fig('mystic', ...)`.
 * Todo texto é [pt, en, es, fr, ja]. Sem travessão.
 */
const P = '{player}';
const FERRO = L('Capitão Ferro', 'Captain Ferro', 'Capitán Ferro', 'Capitaine Ferro', 'フェロ隊長');
const MAJOR = L('Major Cinzas', 'Major Cinzas', 'Mayor Cinzas', 'Major Cinzas', 'シンザス少佐');
const GROSH = L('Grosh', 'Grosh', 'Grosh', 'Grosh', 'グロッシュ');
const TICO = L('Irmão Tico', 'Brother Tico', 'Hermano Tico', 'Frère Tico', 'ティコ修道士');

const TICO_NPC = (x: number) => npc('c05', x, { dir: 'left' });

/** Caso 1: a despensa que não fecha. */
const C1: CodeCutscene = {
  id: 'sol_c1_inquerito',
  characterId: 'soldier',
  music: 'mountain_pass',
  beats: [
    card('stage10', [me('soldier', 0.34, { pose: 'idle' }), fig('orc', 0.7, { flip: true })], L('O INVENTÁRIO QUE NÃO FECHA', 'THE INVENTORY THAT WILL NOT CLOSE', 'EL INVENTARIO QUE NO CIERRA', 'L’INVENTAIRE QUI NE BOUCLE PAS', '合わない在庫'), L('Sumiu o arroz, sobrou a assinatura', 'The rice is gone, the signature remains', 'Desapareció el arroz, quedó la firma', 'Le riz a disparu, la signature est restée', '米は消え、署名だけが残った')),
    say('stage10', [me('soldier', 0.34), fig('orc', 0.7, { flip: true })], GROSH, L('A despensa está vazia e a lista diz que está cheia. Você anota tudo nesse caderno, não anota? Então anota isso.', 'The pantry is empty and the list says it is full. You write everything in that notebook, do you not? Then write this down.', 'La despensa está vacía y la lista dice que está llena. Anotas todo en ese cuaderno, ¿no? Pues anota esto.', 'Le garde-manger est vide et la liste dit qu’il est plein. Tu notes tout dans ce carnet, non ? Alors note ça.', '食料庫は空なのに、リストでは満杯だ。そのノートに何でも書くんだろう？ なら、これも書いておけ。'), { shot: true, textFor: 6600 }),
    say('stage10', [me('soldier', 0.34), fig('orc', 0.7, { flip: true })], P, L('Anotado. Inquérito aberto, sem avisar o meu comandante. É a primeira ordem que dou a mim mesmo.', 'Noted. Inquiry opened, without telling my commander. It is the first order I give myself.', 'Anotado. Investigación abierta, sin avisar a mi comandante. Es la primera orden que me doy a mí mismo.', 'Noté. Enquête ouverte, sans prévenir mon commandant. C’est le premier ordre que je me donne à moi-même.', '記録した。調査開始、隊長には知らせない。自分に出す初めての命令だ。'), { icons: [{ name: 'chest_open', x: 0.5, y: 0.5, size: 56 }], textFor: 6200 }),
    say('stage10', [me('soldier', 0.34), TICO_NPC(0.62)], TICO, L('Vi carroças saindo antes do sino da madrugada, meu filho. Com ordem escrita e tudo. Coragem também é disciplina.', 'I saw carts leaving before the dawn bell, my son. With a written order and everything. Courage is discipline too.', 'Vi carretas salir antes de la campana del alba, hijo mío. Con orden escrita y todo. El valor también es disciplina.', 'J’ai vu des charrettes partir avant la cloche de l’aube, mon fils. Avec un ordre écrit et tout. Le courage aussi est une discipline.', '夜明けの鐘の前に荷車が出ていくのを見たよ、我が子よ。命令書つきでね。勇気もまた規律だ。'), { shot: true, textFor: 6800 }),
    card('stage10', [me('soldier', 0.5, { pose: 'walk', path: walk(0.2, 0.62, 4400) })], L('INQUÉRITO NA LEGIÃO', 'INQUIRY IN THE LEGION', 'INVESTIGACIÓN EN LA LEGIÓN', 'ENQUÊTE DANS LA LÉGION', '軍団の調査'), L('Caderno de capa dura e um nome a descobrir', 'A hardcover notebook and a name to find', 'Un cuaderno de tapa dura y un nombre por descubrir', 'Un carnet à couverture rigide et un nom à trouver', '硬い表紙のノートと、突き止めるべき名前'), { ms: 4800 }),
  ],
};

/** Caso 5: a assinatura que sobrou e a ordem de calar. */
const C2: CodeCutscene = {
  id: 'sol_c2_assinatura',
  characterId: 'soldier',
  music: 'open_ocean',
  beats: [
    card('stage10_dusk', [me('soldier', 0.34, { pose: 'idle' }), fig('orc', 0.7, { flip: true })], L('A ASSINATURA QUE SOBROU', 'THE SIGNATURE THAT REMAINED', 'LA FIRMA QUE SOBRÓ', 'LA SIGNATURE QUI RESTE', '残された署名'), L('Ordem ou justiça?', 'Order or justice?', '¿Orden o justicia?', 'Ordre ou justice ?', '秩序か、正義か'), { tint: 'rgba(255,150,60,0.18)' }),
    say('stage10_dusk', [me('soldier', 0.34), fig('orc', 0.7, { flip: true })], GROSH, L('A autorização tem a assinatura de um soldado raso, camarada. A sua. Você assinou sem ler, empilhado entre cem formulários.', 'The authorization bears the signature of a rank-and-file soldier, comrade. Yours. You signed without reading, stacked among a hundred forms.', 'La autorización lleva la firma de un soldado raso, camarada. La tuya. Firmaste sin leer, entre cien formularios.', 'L’autorisation porte la signature d’un simple soldat, camarade. La tienne. Tu as signé sans lire, noyé parmi cent formulaires.', '許可証には下っ端兵士の署名がある、同志。お前のだ。百枚の書類の山に埋もれて、読まずに署名したんだ。'), { shot: true, tint: 'rgba(255,150,60,0.18)', textFor: 7000 }),
    say('stage10_dusk', [me('soldier', 0.34, { pose: 'hurt', poses: poses([0, 'hurt'], [1200, 'idle']) }), fig('orc', 0.7, { flip: true })], P, L('Então o caderno também me acusa. Ordem que ninguém lê não é ordem, é barulho de botas.', 'So the notebook accuses me too. An order nobody reads is not an order, it is the noise of boots.', 'Entonces el cuaderno también me acusa. Una orden que nadie lee no es una orden, es ruido de botas.', 'Alors le carnet m’accuse aussi. Un ordre que personne ne lit n’est pas un ordre, c’est du bruit de bottes.', 'つまりノートは私も告発している。誰も読まない命令は命令ではなく、軍靴の騒音だ。'), { tint: 'rgba(255,150,60,0.18)', textFor: 6600 }),
    act('stage10_dusk', [me('soldier', 0.34), fig('orc', 0.7, { flip: true }), fig('mystic', 0.92, { flip: true, opacity: 0.85 })], 4200, { tint: 'rgba(255,150,60,0.18)', sfx: [{ key: 'encounter', at: 1000, vol: 0.4 }] }),
    say('stage10_dusk', [me('soldier', 0.3), fig('mystic', 0.7, { flip: true })], MAJOR, L('Soldado, o seu inquérito acabou. Ordem do comando: arquive e cale. Em troca, uma medalha e uma sala nova.', 'Soldier, your inquiry is over. Order from command: file it and stay silent. In exchange, a medal and a new office.', 'Soldado, su investigación terminó. Orden del mando: archívela y calle. A cambio, una medalla y una oficina nueva.', 'Soldat, votre enquête est terminée. Ordre du commandement : classez et taisez-vous. En échange, une médaille et un bureau neuf.', '兵士よ、お前の調査は終わりだ。司令部の命令、棚上げして黙れ。引き換えに勲章と新しい部屋をやろう。'), { shot: true, tint: 'rgba(255,150,60,0.18)', textFor: 6600 }),
  ],
};

/** Caso 6: a tropa reunida diante da Corte Marcial. */
const C3: CodeCutscene = {
  id: 'sol_c3_corte',
  characterId: 'soldier',
  music: 'mountain_pass',
  beats: [
    card('stage10', [me('soldier', 0.34, { pose: 'idle' }), fig('orc', 0.18, { h: 0.4 }), TICO_NPC(0.84)], L('CORTE MARCIAL', 'COURT MARTIAL', 'CORTE MARCIAL', 'COUR MARTIALE', '軍法会議'), L('A tropa inteira está olhando', 'The whole troop is watching', 'La tropa entera está mirando', 'Toute la troupe regarde', '部隊全員が見ている')),
    say('stage10', [me('soldier', 0.34), fig('soldier', 0.66, { flip: true })], FERRO, L('Meu soldado, a tropa está formada. Obedecer exige só silêncio. A Corte Marcial exige coragem. O que o seu regulamento diz?', 'My soldier, the troops are in formation. Obeying needs only silence. A court martial needs courage. What do your regulations say?', 'Mi soldado, la tropa está formada. Obedecer solo exige silencio. La corte marcial exige valor. ¿Qué dice su reglamento?', 'Mon soldat, la troupe est formée. Obéir ne demande que du silence. La cour martiale demande du courage. Que dit votre règlement ?', '兵士よ、部隊は整列した。従うには沈黙だけでいい。軍法会議には勇気がいる。お前の規則は何と言っている？'), { shot: true, textFor: 7000 }),
    say('stage10', [me('soldier', 0.34), fig('soldier', 0.66, { flip: true })], P, L('Que ordem sem justiça é só barulho de botas, comandante. Eu vou ler tudo.', 'That order without justice is just the noise of boots, commander. I will read everything.', 'Que orden sin justicia es solo ruido de botas, comandante. Voy a leerlo todo.', 'Que l’ordre sans justice n’est que du bruit de bottes, commandant. Je vais tout lire.', '正義のない秩序は軍靴の騒音にすぎない、と。隊長、私はすべて読み上げます。'), { textFor: 5600 }),
    act('stage10', [me('soldier', 0.34), fig('mystic', 0.7, { flip: true })], 4200, { shot: true, fx: ['flash'], sfx: [{ key: 'landing', at: 1400, vol: 0.6 }], icons: [{ name: 'hat_iron', x: 0.5, y: 0.78, size: 60 }] }),
    say('stage10', [me('soldier', 0.34), fig('mystic', 0.7, { flip: true })], MAJOR, L('Pelo regulamento, um oficial pode exigir duelo diante da tropa. Eu exijo. Se eu ganhar, o inquérito morre.', 'By the regulations, an officer may demand a duel before the troops. I demand it. If I win, the inquiry dies.', 'Por el reglamento, un oficial puede exigir un duelo ante la tropa. Lo exijo. Si gano, la investigación muere.', 'Selon le règlement, un officier peut exiger un duel devant la troupe. Je l’exige. Si je gagne, l’enquête meurt.', '規則により、将校は部隊の前で決闘を要求できる。私は要求する。私が勝てば、調査は終わりだ。'), { shot: true, textFor: 6600 }),
  ],
};

/** Final A: caso encerrado. */
const END_A: CodeCutscene = {
  id: 'sol_end_a',
  characterId: 'soldier',
  music: 'comic_hero',
  beats: [
    act('stage10', [me('soldier', 0.34, { pose: 'idle' }), fig('mystic', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage10', [me('soldier', 0.34), fig('orc', 0.18, { h: 0.4 }), TICO_NPC(0.84)], P, L('Estoque de arroz, quarenta ossos, três recibos e uma assinatura minha. Eu leio tudo, em voz alta, até o fim.', 'Rice stock, forty bones, three receipts and one signature of mine. I read everything, aloud, to the end.', 'Inventario de arroz, cuarenta huesos, tres recibos y una firma mía. Lo leo todo, en voz alta, hasta el final.', 'Stock de riz, quarante os, trois reçus et une signature de moi. Je lis tout, à voix haute, jusqu’au bout.', '米の在庫、四十本の骨、三枚の領収書、そして私の署名。すべてを声に出して、最後まで読み上げる。'), { shot: true, textFor: 6600 }),
    say('stage10', [me('soldier', 0.34), fig('soldier', 0.66, { flip: true })], FERRO, L('É a primeira vez que a Legião ouve a própria lista de estoque sem bocejar. Caso encerrado, soldado.', 'It is the first time the Legion hears its own stock list without yawning. Case closed, soldier.', 'Es la primera vez que la Legión oye su propia lista de inventario sin bostezar. Caso cerrado, soldado.', 'C’est la première fois que la Légion écoute sa propre liste de stock sans bâiller. Affaire classée, soldat.', '軍団が自分たちの在庫表をあくびもせずに聞くのは初めてだ。一件落着だ、兵士よ。'), { shot: true, textFor: 6200 }),
    say('stage10', [me('soldier', 0.34), fig('orc', 0.66, { flip: true })], GROSH, L('Perdi as divisas. Me dá a concha da sopa?', 'I lost my stripes. Will you give me the soup ladle?', 'Perdí los galones. ¿Me das el cucharón de la sopa?', 'J’ai perdu mes galons. Tu me donnes la louche de la soupe ?', '階級章をなくした。スープのお玉をくれないか？'), { icons: [{ name: 'gift', x: 0.5, y: 0.45, size: 56 }], textFor: 4800 }),
    say('stage10', [me('soldier', 0.34), fig('orc', 0.66, { flip: true })], P, L('Negado. Pelo regulamento, concha só para quem não perdeu divisa por omissão. Mas o cadeado da despensa tem duas chaves agora.', 'Denied. By the regulations, the ladle is only for those who did not lose their stripes through omission. But the pantry padlock has two keys now.', 'Negado. Por el reglamento, el cucharón es solo para quien no perdió galones por omisión. Pero el candado de la despensa tiene dos llaves ahora.', 'Refusé. Selon le règlement, la louche est réservée à ceux qui n’ont pas perdu leurs galons par omission. Mais le cadenas du garde-manger a deux clés maintenant.', '却下だ。規則では、お玉は怠慢で階級章を失っていない者だけのものだ。でも、食料庫の南京錠には今や二つの鍵がある。'), { shot: true, textFor: 7400 }),
    say('stage11_dusk', [me('soldier', 0.4, { pose: 'idle' })], P, L('Ordem sem justiça é só barulho de botas. Hoje, pela primeira vez, vou dormir sem formulário.', 'Order without justice is just the noise of boots. Today, for the first time, I will sleep without a form.', 'Orden sin justicia es solo ruido de botas. Hoy, por primera vez, dormiré sin formulario.', 'L’ordre sans justice n’est que du bruit de bottes. Aujourd’hui, pour la première fois, je dormirai sans formulaire.', '正義のない秩序は、ただの軍靴の騒音だ。今日は初めて、書類なしで眠る。'), { shot: true, tint: 'rgba(255,150,60,0.2)', ms: 5600 }),
    card('stage11_dusk', [me('soldier', 0.4)], L('CASO ENCERRADO', 'CASE CLOSED', 'CASO CERRADO', 'AFFAIRE CLASSÉE', '一件落着'), L('Uma cesta de ossos chega da Ilha dos Cães', 'A basket of bones arrives from Dog Island', 'Llega una cesta de huesos de la Isla de los Perros', 'Un panier d’os arrive de l’Île des Chiens', '犬の島から骨の籠が届く'), { tint: 'rgba(255,150,60,0.2)', icons: [{ name: 'gift', x: 0.7, y: 0.78, size: 64 }] }),
  ],
};

/** Final B: nota de rodapé. */
const END_B: CodeCutscene = {
  id: 'sol_end_b',
  characterId: 'soldier',
  music: 'comic_hero',
  beats: [
    act('stage10', [me('soldier', 0.34, { pose: 'idle' }), fig('mystic', 0.7, { flip: true, pose: 'hurt', poses: poses([0, 'hurt'], [1400, 'idle']) })], 3600, { shot: true, fx: ['flash'], sfx: [{ key: 'levelup', at: 1400, vol: 0.5 }] }),
    say('stage10', [me('soldier', 0.34), fig('mystic', 0.7, { flip: true })], P, L('Eu provo tudo, Major. Mas, se o senhor confessar diante da tropa e devolver cada saco, eu poupo o seu nome.', 'I prove everything, Major. But if you confess before the troops and return every sack, I spare your name.', 'Lo pruebo todo, Mayor. Pero si confiesa ante la tropa y devuelve cada saco, perdono su nombre.', 'Je prouve tout, Major. Mais si vous avouez devant la troupe et rendez chaque sac, j’épargne votre nom.', 'すべて証明しました、少佐。ですが、部隊の前で自白し、袋を一つ残らず返すなら、あなたの名は守ります。'), { shot: true, textFor: 7000 }),
    say('stage10', [me('soldier', 0.34), fig('mystic', 0.7, { flip: true })], MAJOR, L('Eu só queria que as contas fechassem. Perdão. Devolvo tudo, até o último osso.', 'I only wanted the accounts to balance. Forgive me. I return everything, down to the last bone.', 'Solo quería que las cuentas cerraran. Perdón. Devuelvo todo, hasta el último hueso.', 'Je voulais seulement que les comptes tombent juste. Pardon. Je rends tout, jusqu’au dernier os.', '帳簿を合わせたかっただけなんだ。すまない。最後の骨まで、すべて返す。'), { shot: true, textFor: 6200 }),
    act('stage10_dusk', [me('soldier', 0.4, { pose: 'idle' })], 4600, { shot: true, tint: 'rgba(255,150,60,0.2)', icons: [{ name: 'chest_open', x: 0.62, y: 0.7, size: 70 }] }),
    say('stage10_dusk', [me('soldier', 0.4, { pose: 'idle' }), fig('soldier', 0.7, { flip: true })], FERRO, L('O que o senhor escreveu no regulamento, soldado?', 'What did you write in the regulations, soldier?', '¿Qué escribió en el reglamento, soldado?', 'Qu’avez-vous écrit dans le règlement, soldat ?', '規則書に何を書いたのだ、兵士よ。'), { shot: true, tint: 'rgba(255,150,60,0.2)', textFor: 4800 }),
    say('stage10_dusk', [me('soldier', 0.4, { pose: 'idle' }), fig('soldier', 0.7, { flip: true })], P, L('Uma nota de rodapé: "exceto quando a ordem machuca quem não pode se defender".', 'A footnote: "except when the order hurts those who cannot defend themselves".', 'Una nota al pie: "excepto cuando la orden hiere a quien no puede defenderse".', 'Une note de bas de page : « sauf quand l’ordre blesse ceux qui ne peuvent se défendre ».', '脚注です。「ただし、命令が身を守れない者を傷つける場合を除く」。'), { tint: 'rgba(255,150,60,0.2)', textFor: 6200 }),
    card('stage10_dusk', [me('soldier', 0.4)], L('O REGULAMENTO TEM NOTA DE RODAPÉ', 'THE REGULATIONS HAVE A FOOTNOTE', 'EL REGLAMENTO TIENE UNA NOTA AL PIE', 'LE RÈGLEMENT A UNE NOTE DE BAS DE PAGE', '規則には脚注がある'), L('A Legião mudou por dentro', 'The Legion changed on the inside', 'La Legión cambió por dentro', 'La Légion a changé à l’intérieur', '軍団は内側から変わった'), { tint: 'rgba(255,150,60,0.2)' }),
  ],
};

/** Final C: arquivado. */
const END_C: CodeCutscene = {
  id: 'sol_end_c',
  characterId: 'soldier',
  music: 'open_ocean',
  ambient: 'wind',
  beats: [
    card('stage9', [me('soldier', 0.5, { pose: 'walk', path: walk(0.1, 0.7, 5200) })], L('ARQUIVADO', 'FILED AWAY', 'ARCHIVADO', 'CLASSÉ SANS SUITE', '棚上げ'), L('A medalha pesa mais do que parece', 'The medal weighs more than it looks', 'La medalla pesa más de lo que parece', 'La médaille pèse plus qu’il n’y paraît', '勲章は見た目より重い'), { ms: 5400 }),
    say('stage9', [me('soldier', 0.4, { pose: 'idle' }), fig('mystic', 0.7, { flip: true })], MAJOR, L('Sábia decisão. A despensa vai encher de novo e ninguém vai perguntar de onde veio.', 'A wise decision. The pantry will fill up again and nobody will ask where it came from.', 'Sabia decisión. La despensa volverá a llenarse y nadie preguntará de dónde viene.', 'Sage décision. Le garde-manger se remplira de nouveau et personne ne demandera d’où cela vient.', '賢明な判断だ。食料庫はまた満たされ、どこから来たのか誰も尋ねない。'), { shot: true, textFor: 6200 }),
    say('stage9', [me('soldier', 0.4, { pose: 'idle' })], P, L('Obedeci. É o mais disciplinado dos finais. Por que ele é o mais triste?', 'I obeyed. It is the most disciplined of the endings. Why is it the saddest?', 'Obedecí. Es el más disciplinado de los finales. ¿Por qué es el más triste?', 'J’ai obéi. C’est la plus disciplinée des fins. Pourquoi est-ce la plus triste ?', '従った。最も規律正しい結末だ。なのにどうして、一番悲しいのだろう。'), { shot: true, textFor: 6200 }),
    act('stage2_dusk', [], 4600, { shot: true, tint: 'rgba(255,150,60,0.18)', icons: [{ name: 'chest_open', x: 0.5, y: 0.7, size: 80 }] }),
    card('stage2_night', [], L('ARQUIVADO', 'FILED AWAY', 'ARCHIVADO', 'CLASSÉ SANS SUITE', '棚上げ'), L('O caderno ficou na gaveta, sem uma página nova', 'The notebook stayed in the drawer, without a new page', 'El cuaderno quedó en el cajón, sin una página nueva', 'Le carnet est resté dans le tiroir, sans une page de plus', 'ノートは引き出しの中。新しいページはないまま'), { tint: 'rgba(10,10,40,0.5)', ms: 5200 }),
  ],
};

export const SOLDIER_CUTSCENES: CodeCutscene[] = [C1, C2, C3, lengthen(END_A), lengthen(END_B), lengthen(END_C)];
