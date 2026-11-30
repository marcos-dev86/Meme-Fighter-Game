import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { GREEN_DRAGON_CUTSCENES } from './greenDragonCutscenes';
import { TANK_DOCK } from './tank';

/**
 * CAMPANHA DO DRAGÃO VERDE: "A Floresta que Adoece". 15 missões principais em 5 atos mais a final, e 3 secretas.
 * Decisões fixas: a floresta adoece porque o Tank fechou três chaminés do vulcão (a cinza vem do mar, do leste); o dragão, que nunca
 * saiu do posto, precisa conversar com o outro guardião que também nunca saiu. A escolha final é com a Gemada (a "sobrinha"),
 * no monumento dos fragmentos. As ilhas do vulcão e do gelo abrem por bandeira (reward.flag isl_open_*) nas missões que antecedem a viagem.
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · O Covil Silencioso';
const A2 = 'Ato 2 · Pela Primeira Vez Fora';
const A3 = 'Ato 3 · O Fumo do Acampamento';
const A4 = 'Ato 4 · Cinzas e Gelo';
const A5 = 'Ato 5 · Guardião e Dragão';
const SEC = 'Segredos da Floresta';

export const GREEN_DRAGON_SPAWN = { x: 1673, y: 1053 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'gr_raiz', title: 'Folhas Amarelas por Baixo', hint: 'As folhas amarelam por baixo, não por cima: a raiz apodrece. Entre na casa dos Fragmentos, abra o baú e fale com a Gemada.', type: 'quest', chapter: A1, reward: { coins: 30, items: { bread: 2 }, xp: 80 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'casa_fragmentos', hint: 'Entre na casa dos Fragmentos, onde a Gemada guarda as mudas.' },
        { kind: 'pickups', ids: ['chest_casa_fragmentos'], hint: 'Abra o baú da casa: as sementes ficam lá.' },
        { kind: 'talk', npcId: 'gemada', hint: 'Fale com a Gemada.', lines: ['Tio, olhe as folhas: amarelas por baixo, e a raiz mole feito pão de ontem. Isso não é praga de folha.', 'O rio mudou de cor desde ontem. Alguém precisa ir ver de onde vem. E o único que tem tempo para isso é você.'] },
      ],
    },
  },
  {
    id: 'gr_rio', title: 'O Rio que Muda de Cor', hint: 'A Pólen sobrevoa o rio todos os dias. Pergunte a ela de onde a água vem turva.', type: 'quest', chapter: A1, requires: ['gr_raiz'], reward: { coins: 40, xp: 110 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'polen', hint: 'Fale com a Pólen.', lines: ['Do alto, o rio é marrom desde a nascente, e a cor vem com o vento do leste. Cheira a cinza.', 'Você vai sair do covil, tio? Pela primeira vez em séculos? Então leve um guarda-chuva e uma rima. O mundo lá fora anda ríspido.'] },
      ],
    },
  },
  {
    id: 'gr_nascente', title: 'A Nascente Suja', hint: 'Antes de sair, limpe a nascente da ilha: derrote 4 monstros que sujam a água e conte à Gemada.', type: 'quest', chapter: A1, requires: ['gr_rio'], reward: { coins: 40, xp: 120 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 4, hint: 'Derrote 4 monstros que sujam a nascente.' },
        { kind: 'talk', npcId: 'gemada', hint: 'Conte à Gemada o que viu na nascente.', lines: ['Quatro a menos, e a água continua turva. Então o problema não nasce aqui. Vem de fora, tio.', 'Pegue o barco. Eu cuido das mudas até você voltar.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'gr_barco', title: 'Pela Primeira Vez Fora', hint: 'Um dragão do tamanho de uma casa, de barco, é um espetáculo. Pegue a travessia para a Ilha Principal.', type: 'discover', chapter: A2, requires: ['gr_nascente'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'main' },
  },
  {
    id: 'gr_marina', title: 'Chá de Hortelã', hint: 'A Marina vende chá de hortelã e conhece todos os ventos. Fale com ela.', type: 'quest', chapter: A2, requires: ['gr_barco'], reward: { coins: 40, items: { bread: 2 }, xp: 130 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'marina', hint: 'Fale com a Marina, na praça.', lines: ['Um dragão verde na minha porta! Hortelã ou camomila? A camomila acalma, a hortelã desperta. Você parece precisar das duas.', 'O vento mudou faz uns dias: vem do leste e traz pó. Os pescadores falam de cinza no mar. Pergunte à Iara.'] },
      ],
    },
  },
  {
    id: 'gr_iara', title: 'A Acusação da Guarda-Florestal', hint: 'A Iara acha que você secou o continente. Escute a acusação e depois a rima do Vovô Bento.', type: 'quest', chapter: A2, requires: ['gr_marina'], reward: { coins: 50, xp: 150 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'iara', hint: 'Fale com a Iara, a Guarda-Florestal.', lines: ['Um dragão verde saindo de uma ilha onde as árvores morrem? Eu não sou boba: ou você ajudou ou deixou acontecer.', 'Mas se for mentira, olho no olho. Dragão que cheira a hortelã não tem cara de vilão.'] },
        { kind: 'talk', npcId: 'bento', hint: 'Fale com o Vovô Bento.', lines: ['Rio que muda de cor tem fonte que muda de mão. Era o que a minha avó dizia, e ela nunca errou sobre rios.', 'Anote isso, grandalhão. Quem muda de mão é quem guarda a fonte. Procure quem deixou o posto, ou quem o fechou.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'gr_tico', title: 'A Cinza Vem de Longe', hint: 'O Irmão Tico viaja muito e diz que a cinza não é da lenha do acampamento. Procure por ele.', type: 'quest', chapter: A3, requires: ['gr_iara'], reward: { coins: 50, xp: 160 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'tico', hint: 'Fale com o Irmão Tico.', lines: ['A Legião corta lenha, sim, mas lenha verde faz fumaça branca. Esta é cinza escura, de pedra queimada. Vem de longe.', 'Para o leste, onde o mar fica quente. Lá existe um vulcão com três chaminés. Dizem que duas estão tapadas.'] },
      ],
    },
  },
  {
    id: 'gr_acampamento', title: 'Lenha Verde, Fumaça Branca', hint: 'Entre no salão do acampamento, abra o baú e compare a fumaça da lenha com a cinza do mar.', type: 'quest', chapter: A3, requires: ['gr_tico'], reward: { coins: 50, xp: 170 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'salao_camp', hint: 'Entre no salão do acampamento.' },
        { kind: 'pickups', ids: ['chest_salao_camp'], hint: 'Abra o baú do salão: os diários de lenha estão lá.' },
      ],
    },
  },
  {
    id: 'gr_ferro', title: 'A Desconfiança do Capitão', hint: 'O Capitão Ferro desconfia de um dragão fora do posto. Aceite o duelo para provar que sua cinza não é a do acampamento.', type: 'battle', chapter: A3, requires: ['gr_acampamento'], reward: { flag: 'isl_open_vulcao' },
    objective: { kind: 'battle', giver: 'soldier_captain', opponent: 'soldier', stageKey: 'stage_4', reward: 110, offerTitleKey: 'quest_gr_ferro_offer' },
    dialogue: {
      unstarted: ['Um dragão fora do posto levanta dúvida. A Legião não confia em quem abandona o dever.', 'Prove que a cinza não é sua. Em guarda.'],
      active: ['Disciplina, dragão. Respire fundo e feche as asas.'],
      completed: ['Cinza de acampamento não é. Aceito. O caminho para o vulcão está livre, e o meu respeito, também.'],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'gr_brasa', title: 'Três Chaminés Fechadas', hint: 'No vulcão, o Brasa e o Espinho contam do posto do Tank. Pegue o barco e fale com os dois.', type: 'quest', chapter: A4, requires: ['gr_ferro'], reward: { coins: 60, xp: 190, flag: 'isl_open_gelo' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro do vulcão.', lines: ['O Tank fechou três chaminés porque disseram que o fogo estava saindo do posto. Ele só cumpre o dever, e ordem é ordem.', 'Só que o vulcão tem que respirar por algum lado. Cinza vem do mar porque a fumaça não sobe: ela desce.'] },
        { kind: 'talk', npcId: 'espinho', hint: 'Fale com o Espinho.', lines: ['No deserto, planta que não respira morre. Aqui, é igual com vulcão. Duas chaminés tapadas, uma meio fechada.', 'O Tank é de rocha, não de má vontade. Fale com ele devagar. Rápido, ele só ouve ordens.'] },
      ],
    },
  },
  {
    id: 'gr_helga', title: 'Aprender a Esperar', hint: 'A Helga sabe esperar o degelo. Vá à Ilha Gelada e peça uma aula de paciência.', type: 'quest', chapter: A4, requires: ['gr_brasa'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'alpinista', hint: 'Fale com a Helga, na Ilha Gelada.', lines: ['Esperar não é ficar parado. É continuar vivo até a hora certa. A neve cai o inverno inteiro e derrete uma vez.', 'Você esperou séculos no covil. Agora só falta esperar com os outros. Fale com o Dragão de Gelo: ele ensina isso melhor do que eu.'] },
      ],
    },
  },
  {
    id: 'gr_gelo', title: 'A Lição do Dragão de Gelo', hint: 'O Dragão de Gelo ensina a esperar com um duelo. Fale com o Pedro Gélido e aceite.', type: 'battle', chapter: A4, requires: ['gr_helga'],
    objective: { kind: 'battle', giver: 'mercador_gelo', opponent: 'ice_dragon', stageKey: 'stage_6', reward: 130, offerTitleKey: 'quest_gr_gelo_offer' },
    dialogue: {
      unstarted: ['O Dragão de Gelo acha que você só sabe esperar sozinho. Ele quer ver se aguenta esperar com companhia.', 'Vença o duelo, e o frio ensina a hora certa.'],
      active: ['Devagar. Quem é paciente, ganha de graça.'],
      completed: ['Pronto. Você aprendeu a esperar com alguém. Volte ao vulcão antes que o Tank feche mais uma.'],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'gr_cais', title: 'De Volta ao Cais do Vulcão', hint: 'Pegue o barco de volta e chegue ao cais do vulcão, onde o Tank espera sem ordens novas.', type: 'quest', chapter: A5, requires: ['gr_gelo'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'reach', x: TANK_DOCK.x, y: TANK_DOCK.y, r: 10, hint: 'Chegue ao cais do vulcão.' },
      ],
    },
  },
  {
    id: 'gr_espera', title: 'A Conversa Antes do Duelo', hint: 'Antes do duelo, converse com a Violeta e o Rocha: duas visões sobre os guardiões que nunca saíram do posto.', type: 'quest', chapter: A5, requires: ['gr_cais'], reward: { coins: 70, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'rocha', hint: 'Fale com o Rocha, o alpinista.', lines: ['O Tank não é vilão. É teimoso. Ele fechou as chaminés porque lhe mandaram, e ninguém mandou abrir de novo.', 'Quem ouve ordens não escuta o que o chão diz. Você é bom de escutar o chão, dragão.'] },
        { kind: 'talk', npcId: 'violeta', hint: 'Fale com a Violeta.', lines: ['Guardiões são parecidos: dedicados, fechados, com medo de largar o posto. Vocês dois vão se entender na rima.', 'Não ganhe só a briga. Ganhe a conversa. A briga acaba sozinha.'] },
      ],
    },
  },
  {
    id: 'gr_duelo', title: 'Guardião e Dragão', hint: 'O Tank, no posto do vulcão, só abre as chaminés depois de um duelo. Fale com ele.', type: 'battle', chapter: A5, requires: ['gr_espera'],
    objective: { kind: 'battle', giver: 'tank_vulcao', opponent: 'tank', stageKey: 'stage_10', reward: 170, offerTitleKey: 'quest_gr_duelo_offer' },
    dialogue: {
      unstarted: ['Posto fechado. Cumpro o dever. Se quer passar, passe por mim.', 'Respeito quem enfrenta de pé. Em guarda.'],
      active: ['Eu só cumpro o dever. E você, o que cumpre?'],
      completed: ['Hm. Você me venceu sem me ferir de verdade. Fale. Eu escuto. Não sei fazer outra coisa.'],
    },
  },
  {
    id: 'gr_final', title: FINAL_TITLE, hint: 'Volte à Ilha dos Fragmentos e fale com a Gemada: decida o que será da floresta e do vulcão.', type: 'quest', chapter: A5, final: true, requires: ['gr_duelo'],
    objective: { kind: 'flag', flag: 'gr_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'gr_sec_muda', title: 'A Muda Teimosa', hint: 'A Gemada guarda uma muda que não quer crescer. Fale com ela depois de limpar a trilha.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['gr_raiz'], discover: { talk: 'gemada' }, reward: { coins: 90, xp: 240, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros que pisam as mudas.' },
        { kind: 'talk', npcId: 'gemada', hint: 'Volte à Gemada.', lines: ['Cinco a menos pisando as mudas! A teimosa mexeu uma folha. Uma só, mas mexeu.', 'Tio, planta teimosa é a que vira árvore grande. Eu aposto nela.'] },
      ],
    },
  },
  {
    id: 'gr_sec_rima', title: 'A Rima Sem Querer', hint: 'O Vovô Bento diz que o dragão rima sem perceber. Fale com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['gr_marina'], discover: { talk: 'bento' }, reward: { coins: 120, xp: 300, items: { w_dagger: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'pickups', ids: ['chest_cassino_cofre'], hint: 'Abra o baú do cofre do cassino: o Bento escondeu uma rima lá.' },
        { kind: 'talk', npcId: 'bento', hint: 'Mostre a rima ao Vovô Bento.', lines: ['"Quem cuida do chão não perde a canção." Está escrito aqui, na letra da minha avó. E você disse a mesma coisa sem ler.', 'Rima sem querer é a melhor. Fica de herança.'] },
      ],
    },
  },
  {
    id: 'gr_sec_gato', title: 'O Gato Arco-Íris', hint: 'A Pólen jura que viu um gato colorido rir na floresta. Chegue ao nível 10 e conte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['gr_ferro'], discover: { talk: 'polen' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 10, hint: 'Chegue ao nível 10 para ter paciência de esperar o gato.' },
        { kind: 'talk', npcId: 'polen', hint: 'Volte à Pólen.', lines: ['Ele passou por aqui de novo e fez o dragão rir. Rir de verdade, daquele jeito de terremoto pequeno.', 'Se alguém perguntar, a floresta riu junto. Ficou melhor.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'gr_final',
    npcId: 'gemada',
    afterMission: 'gr_duelo',
    intro: [
      '*A Gemada espera no monumento dos fragmentos, com um regador e uma muda nas mãos. O vento do leste já cheira menos a cinza.*',
      'Tio, o Tank está parado na porta da última chaminé. Ele só espera alguém dizer o que fazer. E você sabe que as duas ilhas olham para o que você disser.',
      'Há três jeitos: replantar com ele, lado a lado; assumir sozinho o peso das cinzas e largar o posto; ou deixar o vulcão pagar a conta. Qual é o seu?',
    ],
    options: [
      { id: 'replantio', label: 'Propor ao Tank um replantio conjunto: ele abre a chaminé e os dois plantam a primeira muda no monumento.', lines: ['O dragão estende a pata ao Tank e uma muda entre os dois. "Eu só cumpria o dever." "Eu só cumpria o meu." Os dois sorriem sem jeito.'], flags: ['gr_end_a', 'gr_choice_done'], xp: 250 },
      { id: 'sozinho', label: 'Assumir sozinho o peso das cinzas, abrir mão do posto e viver plantando entre as ilhas.', lines: ['O dragão deixa a ilha com a Gemada e parte com uma sacola de sementes. "Eu volto, mas a floresta vai ter que aprender sem dono."'], flags: ['gr_end_b', 'gr_choice_done'], xp: 250 },
      { id: 'fogo', label: 'Culpar o vulcão e vencer o Tank pela força, abrindo as chaminés de uma vez.', lines: ['O dragão sopra um vento contra o posto e as chaminés se abrem num estrondo. A floresta respira. O vulcão, ofendido, ruge.'], flags: ['gr_end_c', 'gr_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'gr_end_a', flag: 'gr_end_a', kind: 'union', cutsceneId: 'gr_end_a',
    title: ['O REPLANTIO', 'THE REPLANTING', 'EL REPLANTADO', 'LE REPLANTAGE', '植え直し'],
    lines: [
      ['O Tank abriu a última chaminé com as próprias mãos, e a fumaça subiu reta.', 'The Tank opened the last chimney with his own hands, and the smoke rose straight.', 'El Tank abrió la última chimenea con sus propias manos, y el humo subió recto.', 'Le Tank a ouvert la dernière cheminée de ses propres mains, et la fumée est montée droit.', 'タンクは最後の煙突を自らの手で開け、煙はまっすぐ立ちのぼった。'],
      ['"Eu só cumpria o dever." "Eu só cumpria o meu." A água do rio ficou limpa em três dias.', '"I was only doing my duty." "I was only doing mine." The river ran clean in three days.', '"Yo solo cumplía mi deber." "Yo solo cumplía el mío." El agua del río quedó limpia en tres días.', '« Je ne faisais que mon devoir. » « Moi, que le mien. » L’eau de la rivière est redevenue claire en trois jours.', '「私は務めを果たしていただけだ」「私も自分の務めを」。川の水は三日で澄んだ。'],
      ['Plantaram a primeira muda no monumento dos fragmentos, onde havia séculos nada novo crescia.', 'They planted the first sapling at the fragments monument, where nothing new had grown for centuries.', 'Plantaron el primer retoño en el monumento de los fragmentos, donde hacía siglos que no crecía nada nuevo.', 'Ils ont planté la première pousse au monument des fragments, où rien de nouveau ne poussait depuis des siècles.', '何世紀も何も育たなかった断片の記念碑に、最初の苗を植えた。'],
      ['O dragão regou com a pata e disse: "Quem cuida do chão não perde a canção."', 'The dragon watered it with his paw and said: "Who tends the ground does not lose the song."', 'El dragón lo regó con la pata y dijo: "Quien cuida del suelo no pierde la canción."', 'Le dragon l’a arrosé de la patte et a dit : « Qui soigne le sol ne perd pas la chanson. »', 'ドラゴンは前足で水をやり、言った。「大地を世話する者は歌を失わない」。'],
      ['Guardar também é sair, perguntar, voltar e plantar.', 'Guarding is also leaving, asking, returning and planting.', 'Guardar también es salir, preguntar, volver y plantar.', 'Garder, c’est aussi partir, demander, revenir et planter.', '守ることは、出かけ、尋ね、戻り、植えることでもある。'],
    ],
  },
  {
    id: 'gr_end_b', flag: 'gr_end_b', kind: 'glory', cutsceneId: 'gr_end_b',
    title: ['A FLORESTA SEM GUARDIÃO', 'THE FOREST WITHOUT A GUARDIAN', 'EL BOSQUE SIN GUARDIÁN', 'LA FORÊT SANS GARDIEN', '守り手のいない森'],
    lines: [
      ['O Dragão Verde assumiu sozinho o peso das cinzas e abriu mão do posto.', 'The Green Dragon took the weight of the ashes alone and gave up his post.', 'El Dragón Verde asumió solo el peso de las cenizas y renunció a su puesto.', 'Le Dragon Vert a assumé seul le poids des cendres et renoncé à son poste.', '緑のドラゴンは灰の重みをひとりで背負い、持ち場を手放した。'],
      ['Passou a viver entre as ilhas, plantando em cada uma delas.', 'He began to live between the islands, planting on each of them.', 'Pasó a vivir entre las islas, plantando en cada una.', 'Il s’est mis à vivre entre les îles, plantant sur chacune.', '島々のあいだで暮らし、それぞれの島に植えて回るようになった。'],
      ['A Ilha dos Fragmentos ficou com a Gemada, que chama todo mundo de tio.', 'The Fragments Island stayed with Gemada, who calls everyone "uncle".', 'La Isla de los Fragmentos quedó con Gemada, que llama a todos "tío".', 'L’Île des Fragments est restée à Gemada, qui appelle tout le monde « tonton ».', '断片の島はジェマダに任された。彼女は誰でも「おじさん」と呼ぶ。'],
      ['A floresta cresceu sem dono, e o vento do leste trazia a saudade.', 'The forest grew without an owner, and the east wind carried the longing.', 'El bosque creció sin dueño, y el viento del este traía la nostalgia.', 'La forêt a grandi sans maître, et le vent d’est portait la nostalgie.', '森は主なく育ち、東風が懐かしさを運んだ。'],
      ['Um final de desapego, com um pouco de saudade.', 'An ending of letting go, with a little longing.', 'Un final de desapego, con un poco de nostalgia.', 'Une fin de détachement, avec un peu de nostalgie.', '手放す結末。少しの寂しさとともに。'],
    ],
  },
  {
    id: 'gr_end_c', flag: 'gr_end_c', kind: 'power', cutsceneId: 'gr_end_c',
    title: ['FOGO NA FLORESTA', 'FIRE IN THE FOREST', 'FUEGO EN EL BOSQUE', 'FEU DANS LA FORÊT', '森に火'],
    lines: [
      ['O Tank caiu e as chaminés se abriram de uma vez.', 'The Tank fell and the chimneys opened all at once.', 'El Tank cayó y las chimeneas se abrieron de golpe.', 'Le Tank est tombé et les cheminées se sont ouvertes d’un coup.', 'タンクは倒れ、煙突が一斉に開いた。'],
      ['A floresta foi salva, mas o vulcão explodiu em fúria.', 'The forest was saved, but the volcano burst into fury.', 'El bosque se salvó, pero el volcán estalló de furia.', 'La forêt a été sauvée, mais le volcan a explosé de fureur.', '森は救われたが、火山は怒りを爆発させた。'],
      ['As duas ilhas passaram a se evitar.', 'The two islands began to avoid each other.', 'Las dos islas empezaron a evitarse.', 'Les deux îles se sont mises à s’éviter.', '二つの島は互いを避けるようになった。'],
      ['O dragão olhou as duas margens e entendeu que ganhou a briga e perdeu a conversa.', 'The dragon looked at both shores and understood he had won the fight and lost the conversation.', 'El dragón miró las dos orillas y entendió que ganó la pelea y perdió la conversación.', 'Le dragon a regardé les deux rives et compris qu’il avait gagné le combat et perdu la conversation.', 'ドラゴンは両岸を見渡し、喧嘩に勝って会話に負けたと悟った。'],
      ['Um final agridoce, com moral sobre o diálogo.', 'A bittersweet ending, with a moral about dialogue.', 'Un final agridulce, con moraleja sobre el diálogo.', 'Une fin douce-amère, avec une morale sur le dialogue.', 'ほろ苦い結末。対話についての教訓つき。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('gr_end_a') || c.flag('gr_end_b') || c.flag('gr_end_c');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  gemada: {
    kind: 'friendly',
    dialogue: ['Tio! As mudas estão tristes, mas eu estou aqui. Se precisar de uma ajudante informal, a vaga é minha.', 'Eu cuido das folhas, você cuida do mundo.'],
    rules: [
      { when: (c) => c.flag('gr_end_b'), lines: ['A ilha ficou comigo. Eu rego, converso com as mudas e chamo todo mundo de tio, mesmo sem querer.'] },
      { when: (c) => c.flag('gr_end_c'), lines: ['Salvamos a floresta, mas o vulcão não fala mais com a gente. Eu queria ter pedido um chá antes.'] },
      { when: (c) => ENDED(c), lines: ['A primeira muda do monumento já tem duas folhas! Chama-se "Tio". Ele não sabe ainda.'] },
      { when: (c) => c.done('gr_duelo'), lines: ['O Tank está na porta da última chaminé. Fale comigo no monumento quando decidir.'] },
      { when: (c) => c.done('gr_raiz'), lines: ['A raiz está mole e o rio muda de cor. Você precisa investigar, tio.'] },
    ],
  },
  polen: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Do alto, o rio é azul de novo. Ou quase. Eu sobrevoo todo dia para conferir.'] },
      { when: (c) => c.done('gr_rio'), lines: ['O vento do leste traz cinza. Leve um guarda-chuva e uma rima, tio.'] },
    ],
  },
  marina: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O vento voltou a cheirar a hortelã. Um dragão na praça ficou normal, e agora ele pede chá com mel.'] },
      { when: (c) => c.done('gr_marina'), lines: ['Pergunte à Iara. Ela acusa primeiro e ouve depois, mas ouve.'] },
    ],
  },
  iara: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Retiro a acusação por escrito. Dragão que cheira a hortelã e planta muda não pode ser vilão.'] },
      { when: (c) => c.done('gr_iara'), lines: ['Tá bom, tá bom. Não foi você. Mas se o rio não limpar em uma semana, eu volto a desconfiar.'] },
    ],
  },
  bento: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Rio que muda de cor tem fonte que muda de mão. Hoje a mão era grande, verde e cheirava a hortelã.'] },
      { when: (c) => c.done('gr_iara'), lines: ['Procure quem deixou o posto, ou quem o fechou. É sempre um dos dois.'] },
    ],
  },
  tico: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Viajei até o vulcão para ver. A fumaça sobe reta. Nenhum sermão valeu tanto quanto esse espetáculo.'] },
      { when: (c) => c.done('gr_tico'), lines: ['A cinza vem do leste. O dragão, do oeste. Os dois se encontram no meio.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A cinza parou de chegar ao acampamento. Registrado no diário: um dragão com disciplina de rima.'] },
      { when: (c) => c.done('gr_ferro'), lines: ['Cinza de acampamento não era. Retiro a desconfiança, mas mantenho a vigilância.'] },
    ],
  },
  brasa: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('gr_end_c'), lines: ['As chaminés abriram na marra. O fogo está bravo, e eu também. Mas a floresta respira.'] },
      { when: (c) => ENDED(c), lines: ['Três chaminés abertas e o ar do forno nunca esteve tão limpo. Obrigado, dragão.'] },
      { when: (c) => c.done('gr_brasa'), lines: ['O Tank cumpre o dever, não o carinho. Fale devagar com ele.'] },
    ],
  },
  espinho: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Vulcão que respira e planta que cresce: assim é o deserto no fim do dia.'] },
      { when: (c) => c.done('gr_brasa'), lines: ['Duas chaminés tapadas, uma meio fechada. O resto é conversa.'] },
    ],
  },
  alpinista: {
    rules: [
      { when: (c) => ENDED(c), lines: ['A neve está mais lenta e mais limpa. Alguém aprendeu a esperar.'] },
      { when: (c) => c.done('gr_helga'), lines: ['Esperar com os outros é o dobro da paciência. E o dobro da graça.'] },
    ],
  },
  mercador_gelo: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Gelo e hortelã vendem bem juntos. Agradeça ao dragão pelo marketing.'] },
      { when: (c) => c.done('gr_gelo'), lines: ['O dragão de gelo gostou de você. Disse que você espera bem.'] },
    ],
  },
  rocha: {
    rules: [
      { when: (c) => ENDED(c), lines: ['O Tank e o dragão foram vistos plantando juntos. Eu não acredito até ver. E vi.'] },
      { when: (c) => c.done('gr_espera'), lines: ['Escute o chão antes de bater. É o que eu digo para todo mundo, e quase ninguém escuta.'] },
    ],
  },
  violeta: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Duas chaminés abertas e dois guardiões conversando. Eu disse que se entenderiam na rima.'] },
      { when: (c) => c.done('gr_espera'), lines: ['Ganhe a conversa. A briga acaba sozinha.'] },
    ],
  },
  tank_vulcao: {
    rules: [
      { when: (c) => c.flag('gr_end_c'), lines: ['Cumpri o dever e perdi o resto. As chaminés estão abertas, mas ninguém mais vem ao posto.'] },
      { when: (c) => c.flag('gr_end_b'), lines: ['O dragão foi embora. Eu abri as chaminés sozinho depois. Foi mais fácil do que eu pensava.'] },
      { when: (c) => ENDED(c), lines: ['Duas mãos, uma muda, uma chaminé aberta. Eu só cumpria o dever. Agora cumpro outro.'] },
      { when: (c) => c.done('gr_duelo'), lines: ['Fale. Eu escuto. Não sei fazer outra coisa, mas aprendo.'] },
    ],
  },
};

export const GREEN_DRAGON_CAMPAIGN: CampaignDef = {
  id: 'green_dragon',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: GREEN_DRAGON_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [],
  summary: [
    'O guardião da primeira parte da inscrição nunca saiu da ilha em séculos. Quando as folhas amarelam por baixo e o rio muda de cor, o Dragão Verde deixa o covil pela primeira vez, atravessa o mundo como um turista enorme e desconfortável e descobre que a culpa não é de um vilão, mas de dois guardiões que nunca saíram do posto. No fim, escolhe entre replantar ao lado do Tank, largar o posto para plantar entre as ilhas ou vencer pela força.',
    'The guardian of the first part of the inscription has not left his island in centuries. When the leaves yellow from below and the river changes color, the Green Dragon leaves his lair for the first time, crosses the world like a huge, uncomfortable tourist and discovers the fault lies not with a villain but with two guardians who never left their posts. In the end he chooses between replanting beside the Tank, leaving his post to plant among the islands, or winning by force.',
    'El guardián de la primera parte de la inscripción no ha salido de su isla en siglos. Cuando las hojas amarillean por debajo y el río cambia de color, el Dragón Verde deja su guarida por primera vez, cruza el mundo como un turista enorme e incómodo y descubre que la culpa no es de un villano, sino de dos guardianes que nunca dejaron su puesto. Al final elige entre replantar junto al Tank, dejar su puesto para plantar entre las islas o vencer por la fuerza.',
    'Le gardien de la première partie de l’inscription n’a pas quitté son île depuis des siècles. Quand les feuilles jaunissent par en dessous et que la rivière change de couleur, le Dragon Vert quitte sa tanière pour la première fois, traverse le monde comme un touriste énorme et mal à l’aise et découvre que la faute n’est pas celle d’un méchant, mais de deux gardiens qui n’ont jamais quitté leur poste. À la fin, il choisit entre replanter aux côtés du Tank, quitter son poste pour planter entre les îles ou vaincre par la force.',
    '碑文の最初の部分を守る者は、何世紀も島を出たことがなかった。葉が下から黄ばみ、川の色が変わったとき、緑のドラゴンは初めて巣を出て、巨大で居心地の悪そうな旅行者として世界を渡り、悪者ではなく、持ち場を離れなかった二人の守り手のせいだと知る。最後に、タンクと並んで植え直すか、持ち場を捨てて島々に植えて回るか、力で勝つかを選ぶ。',
  ],
  tagline: ['A Floresta que Adoece', 'The Forest That Sickens', 'El Bosque que Enferma', 'La Forêt qui Dépérit', '病んでゆく森'],
};
