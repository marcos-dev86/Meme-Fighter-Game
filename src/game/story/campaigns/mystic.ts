import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { MYSTIC_CUTSCENES } from './mysticCutscenes';

/**
 * CAMPANHA DO MYSTIC: "O Alfabeto das Ilhas Quebradas". 15 missões principais em 6 atos, mais a missão final e 3 secretas.
 * Decisões fixas: a inscrição é uma Palavra de três sílabas (três vozes); o rival é o Discípulo, que quer dizê-la sozinho; a
 * escolha final é com o Turista Perdido, que "sabe demais". O jogador começa no cais da Ilha Misteriosa (1163, 336). Não há NPC
 * base novo além do Discípulo: o Encapuzado vive nas margens do livro, e o resto reaproveita NPCs com falas trocadas só aqui.
 * A ilha do gelo abre por bandeira (reward.flag isl_open_gelo) na missão que antecede a viagem.
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · O Livro Sem Fim';
const A2 = 'Ato 2 · A Cicatriz de Pedra';
const A3 = 'Ato 3 · O Eremita e o Eco';
const A4 = 'Ato 4 · A Neve que Lembra';
const A5 = 'Ato 5 · Cartas e Sombras';
const A6 = 'Ato 6 · A Palavra Inteira';
const SEC = 'Segredos do Místico';

/** Onde o Discípulo espera para recitar a Palavra, no cais da Ilha Misteriosa (andável, conferido no mapa). */
export const MYSTIC_DISCIPLE_SPOT = { x: 1181, y: 331 };
/** Onde o Dragão Sombrio guarda as páginas roubadas (andável, conferido no mapa). */
export const MYSTIC_SHADOW_SPOT = { x: 1160, y: 322 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'my_livro', title: 'O Livro Sem Fim', hint: 'Reabra o caderno do mestre: fale com o Maximilian e abra o baú do mezanino do cassino, onde o Encapuzado guardava as páginas.', type: 'quest', chapter: A1, reward: { coins: 40, xp: 120 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'maximilian', hint: 'Fale com o Maximilian, na Ilha Misteriosa.', lines: ['O professor voltou! Esqueceu o chá de novo? O Encapuzado deixou um recado para você no mezanino.', 'Ele disse: "As margens falam mais do que o texto." Eu só entendo de dados, mas anotei.'] },
        { kind: 'pickups', ids: ['chest_cassino_mezanino'], hint: 'Abra o baú do mezanino do cassino.' },
      ],
    },
  },
  {
    id: 'my_pedras', title: 'Três Pedras, Uma Frase', hint: 'O Guardião de Pedra conhece as três pedras. Pergunte se elas formam um mapa ou outra coisa.', type: 'quest', chapter: A1, requires: ['my_livro'], reward: { coins: 40, xp: 130 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'guardiao_pedra', hint: 'Fale com o Guardião de Pedra.', lines: ['Pedras não desenham mapas. Pedras repetem. Cada uma guarda um pedaço de som.', 'Você chama de fragmentos. Eu chamo de sílabas. Leia-as em ordem e verá que ninguém pensou em poder.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'my_ilha', title: 'A Ilha da Inscrição', hint: 'A primeira sílaba está na Ilha dos Fragmentos. Pegue o barco.', type: 'discover', chapter: A2, requires: ['my_pedras'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'fragments' },
  },
  {
    id: 'my_pedra', title: 'A Cicatriz de Pedra', hint: 'Entre na casa dos Fragmentos, abra o baú e leia a pedra com a Gemada.', type: 'quest', chapter: A2, requires: ['my_ilha'], reward: { coins: 50, xp: 150 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'casa_fragmentos', hint: 'Entre na casa dos Fragmentos.' },
        { kind: 'pickups', ids: ['chest_casa_fragmentos'], hint: 'Abra o baú da casa.' },
        { kind: 'talk', npcId: 'gemada', hint: 'Leia a pedra com a Gemada.', lines: ['A pedra tem uma cicatriz funda, em forma de sílaba. Passei anos achando que era rachadura.', 'Você disse "Ka"? Eu ouvi "Ka". A pedra também. Um pedaço do mundo acabou de responder.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'my_caverna', title: 'O Eremita e o Eco', hint: 'Na caverna, o eco só responde a quem faz a pergunta certa. Entre, abra o baú das galerias fundas e fale com o Eremita Tobias.', type: 'quest', chapter: A3, requires: ['my_pedra'], reward: { coins: 50, items: { potion_guard: 1 }, xp: 160 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'caverna', hint: 'Entre na caverna perto da praça.' },
        { kind: 'pickups', ids: ['chest_caverna_deep'], hint: 'Desça e abra o baú da galeria funda.' },
        { kind: 'talk', npcId: 'eremita', hint: 'Faça a pergunta certa ao Eremita Tobias.', lines: ['O eco só responde quando você pergunta "de quem é a voz?", e não "o que ele diz?". Tente.', 'Está ouvindo? Não responde com palavra. Responde com mais uma voz. Isso é a segunda sílaba.'] },
      ],
    },
  },
  {
    id: 'my_eco', title: 'A Voz que Responde', hint: 'O Grosh acha que o eco é uma provocação e quer resolver no punho. Aceite o duelo.', type: 'battle', chapter: A3, requires: ['my_caverna'], reward: { flag: 'isl_open_gelo' },
    objective: { kind: 'battle', giver: 'orc_guard', opponent: 'orc', stageKey: 'stage_10', reward: 100, offerTitleKey: 'quest_my_eco_offer' },
    dialogue: {
      unstarted: ['Grosh ouviu alguém gritando "Ka!" na caverna. Grosh não gosta de gritos que não são dele.', 'Grosh luta. Você explica depois, professor.'],
      active: ['Vem. Fala bonito, soca devagar.'],
      completed: ['Grosh entende: o eco não era provocação, era pergunta. Grosh quer aprender a perguntar também. Depois.'],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'my_gelo', title: 'A Neve que Lembra', hint: 'A terceira sílaba está guardada no gelo. Pegue o barco para a Ilha Gelada e fale com a Helga.', type: 'quest', chapter: A4, requires: ['my_eco'], reward: { coins: 50, xp: 170 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'alpinista', hint: 'Fale com a Helga, ao pé do penhasco gelado.', lines: ['A neve nunca esquece o que cai nela. Se uma voz ficou presa aqui, está aqui desde antes de eu subir.', 'Procure o Pedro Gélido e o Sigma Boy: um vende o frio, o outro sabe o que o frio guardou.'] },
      ],
    },
  },
  {
    id: 'my_neve', title: 'A Sílaba no Gelo', hint: 'Converse com o Pedro Gélido e com o Sigma Boy sobre a sílaba presa no gelo.', type: 'quest', chapter: A4, requires: ['my_gelo'], reward: { coins: 60, xp: 190 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'mercador_gelo', hint: 'Fale com o Pedro Gélido, na Ilha Gelada.', lines: ['Vendo gelo, vendo frio, vendo silêncio embalado. Uma sílaba? Isso eu não vendo: eu guardo.', 'Está no bloco azul, atrás da barraca. Só derrete quando alguém a lê em voz alta.'] },
        { kind: 'talk', npcId: 'moai', hint: 'Fale com o Sigma Boy, perto do bloco azul.', lines: ['Sigma, sigma. Eu fico parado e ouço tudo. A terceira sílaba tem a voz mais baixa de todas.', 'Se você ler sozinho, ela só vai embaçar o gelo. Precisa de mais gente por perto.'] },
      ],
    },
  },
  {
    id: 'my_gelada', title: 'O Frio Que Pergunta', hint: 'O Dragão de Gelo, guardião do bloco azul, só deixa o Místico ler depois de um duelo.', type: 'battle', chapter: A4, requires: ['my_neve'],
    objective: { kind: 'battle', giver: 'mercador_gelo', opponent: 'ice_dragon', stageKey: 'stage_6', reward: 120, offerTitleKey: 'quest_my_gelada_offer' },
    dialogue: {
      unstarted: ['O dragão do gelo acorda quando alguém chega perto do bloco azul. Ele quer ver se você sabe perguntar.', 'Vença e a sílaba é sua. Perca e ela fica no gelo mais um século.'],
      active: ['Pergunte bem, professor. O gelo responde.'],
      completed: ['Pronto. O gelo respondeu. Anote a sílaba e vá embora antes que o frio mude de ideia.'],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'my_paginas', title: 'As Páginas Roubadas', hint: 'As páginas do caderno sumiram. O Turista Perdido viu quem passou. Procure por ele.', type: 'quest', chapter: A5, requires: ['my_gelada'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'turista', hint: 'Fale com o Turista Perdido.', lines: ['Eu estava só de passagem e vi um rapaz de capuz carregando um caderno. Parecia o seu. Cara de quem pergunta pouco.', 'Ele foi na direção do cais da Ilha Misteriosa. E disse que tinha a Palavra inteira. Eu não perguntei qual.'] },
      ],
    },
  },
  {
    id: 'my_troll', title: 'O Mensageiro de Cartas', hint: 'O Troll Face entregou cartas falsas em nome do Discípulo. Resolva com um duelo.', type: 'battle', chapter: A5, requires: ['my_paginas'],
    objective: { kind: 'battle', giver: 'troll_trapaceiro', opponent: 'troll_face', stageKey: 'stage_8', reward: 130, offerTitleKey: 'quest_my_troll_offer' },
    dialogue: {
      unstarted: ['Eu só entrego cartas, professor. Se o conteúdo é falso, eu não li. Eu nunca leio.', 'Mas vença-me e eu admito que li uma.'],
      active: ['Carta registrada, remetente anônimo. Vem.'],
      completed: ['Tá bom, tá bom. A carta dizia que o Discípulo vai recitar a Palavra no cais, sozinho, de madrugada.'],
    },
  },
  {
    id: 'my_kuro', title: 'O Aliado das Sombras', hint: 'O Mercador da Madrugada aqui é o Ninja Kuro, que corta caminhos entre as ilhas. Peça ajuda e cruze o cassino.', type: 'quest', chapter: A5, requires: ['my_troll'], reward: { coins: 60, xp: 210 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'mercador_noturno', hint: 'Fale com o Ninja Kuro, que fica a noite inteira na praça.', lines: ['Entrego mensagens onde ninguém vê. O Discípulo contratou o meu silêncio, mas não o meu tempo.', 'As páginas estão com o Dragão Sombrio, no cais da Ilha Misteriosa. Eu aviso: ele não gosta de livros.'] },
        { kind: 'reach', x: MYSTIC_SHADOW_SPOT.x, y: MYSTIC_SHADOW_SPOT.y, r: 14, hint: 'Vá ao cais da Ilha Misteriosa, onde o Dragão Sombrio guarda as páginas.' },
      ],
    },
  },
  {
    id: 'my_sombra', title: 'O Dragão e as Páginas', hint: 'O Dragão Sombrio guarda as páginas do caderno. Fale com ele: é hora de um duelo.', type: 'battle', chapter: A5, requires: ['my_kuro'],
    objective: { kind: 'battle', giver: 'dragao_colecionador', opponent: 'shadow_dragon', stageKey: 'stage_6', reward: 140, offerTitleKey: 'quest_my_sombra_offer' },
    dialogue: {
      unstarted: ['Eu colecionava luz. Agora coleciono páginas. Quem as devolver recebe outra pergunta em troca.', 'Venha, professor. Vença-me e eu devolvo o caderno.'],
      active: ['Cuidado com as margens. As sombras moram nelas.'],
      completed: ['Pegue o caderno. Eu li uma página. Dizia: "Leia junto." Não consegui, estava sozinho.'],
    },
  },
  // ---------------------------------------------------------------- Ato 6
  {
    id: 'my_vozes', title: 'Três Vozes Diferentes', hint: 'A Palavra pede três vozes. Reúna o Vovô Bento, o Eremita Tobias e a Dona Iracema para ensaiar a leitura em conjunto.', type: 'quest', chapter: A6, requires: ['my_sombra'], reward: { coins: 80, items: { bread: 2 }, xp: 230 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'bento', hint: 'Convide o Vovô Bento para a leitura.', lines: ['Uma leitura em voz alta? Eu empresto a minha. É um pouco rouca, mas tem história.', 'Chá para todos depois. E um para o Discípulo, se ele aparecer.'] },
        { kind: 'talk', npcId: 'eremita', hint: 'Convide o Eremita Tobias.', lines: ['Dizer uma sílaba na minha idade é coisa séria. Mas se for com amigos, eu digo duas.', 'O eco vai gostar de ouvir três vozes diferentes ao mesmo tempo.'] },
        { kind: 'talk', npcId: 'iracema', hint: 'Convide a Dona Iracema.', lines: ['Eu não sei ler pedra, mas sei ler lã. Uma frase é um fio. Três vozes é um novelo.', 'Conte comigo. Eu levo o lanche.'] },
      ],
    },
  },
  {
    id: 'my_duelo', title: 'O Discípulo e a Palavra', hint: 'O Discípulo espera no cais da Ilha Misteriosa para recitar a Palavra sozinho. Fale com ele: é hora do duelo.', type: 'battle', chapter: A6, requires: ['my_vozes'],
    objective: { kind: 'battle', giver: 'discipulo', opponent: 'ninja', stageKey: 'stage_4', reward: 170, offerTitleKey: 'quest_my_duelo_offer' },
    dialogue: {
      unstarted: ['Eu aprendia mais depressa e perguntava menos. Agora sei a Palavra inteira e ela é minha.', 'Se quiser impedir, terá que me vencer antes que eu a diga.'],
      active: ['Você sempre esperou o mestre explicar. Eu fui ler sozinho.'],
      completed: ['Perdi. Mas a Palavra ainda está inteira na minha cabeça. Você vai me impedir de dizê-la? Ou vai me ouvir perguntar?'],
    },
  },
  {
    id: 'my_final', title: FINAL_TITLE, hint: 'Fale com o Turista Perdido e decida o que será da Palavra.', type: 'quest', chapter: A6, final: true, requires: ['my_duelo'],
    objective: { kind: 'flag', flag: 'my_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'my_sec_cha', title: 'O Chá que Esfriou', hint: 'O Vovô Bento diz que o Místico esqueceu o chá no banco da praça outra vez. Fale com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['my_livro'], discover: { talk: 'bento' }, reward: { coins: 90, xp: 240, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros enquanto o chá esfria: o professor também aprende pelo caminho.' },
        { kind: 'talk', npcId: 'bento', hint: 'Volte ao Vovô Bento com a xícara vazia.', lines: ['Cinco monstros e nenhuma gota derramada. Você está melhorando, rapaz.', 'Chá gelado é quase uma sopa. Quase. Tome, eu requentei.'] },
      ],
    },
  },
  {
    id: 'my_sec_nota', title: 'A Nota ao Pé da Página', hint: 'O Maximilian achou uma nota sem assinatura no cassino. Procure por ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['my_pedras'], discover: { talk: 'maximilian' }, reward: { coins: 120, xp: 300, items: { w_dagger: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'pickups', ids: ['chest_cassino_cofre'], hint: 'Abra o baú do cofre do cassino: a nota estava dentro.' },
        { kind: 'talk', npcId: 'maximilian', hint: 'Mostre a nota ao Maximilian.', lines: ['"Quem lê sozinho lê pela metade." Em letra miúda, ao pé da página. É a letra do mestre.', 'Anotei por hábito. Dados dizem que a leitura em grupo tem melhor resultado. Prove.'] },
      ],
    },
  },
  {
    id: 'my_sec_pergunta', title: 'A Pergunta do Turista', hint: 'O Turista Perdido deixou uma pergunta sem resposta. Fale com ele depois de aprender mais.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['my_gelo'], discover: { talk: 'turista' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 10, hint: 'Chegue ao nível 10 para entender a pergunta.' },
        { kind: 'talk', npcId: 'turista', hint: 'Volte ao Turista Perdido.', lines: ['Nível dez. Agora você entende que uma boa pergunta vale mais do que uma resposta certa.', 'Eu avisei que o final era uma aula, não um tesouro. Anote isso na margem.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'my_final',
    npcId: 'turista',
    afterMission: 'my_duelo',
    intro: [
      '*O Turista Perdido aparece de chinelos no cais, com um bilhete na mão e uma xícara de chá que ele jura não ter roubado.*',
      'Místico, a Palavra está inteira. O Discípulo está vencido e o caderno está de volta. Falta só dizer o que fazer com ela.',
      'Há três jeitos: ler a Palavra em conjunto, com três vozes e o Discípulo convidado; ler sozinho para impedir que alguém o faça; ou queimar o caderno para que ninguém mais possa ler. Qual é o seu?',
    ],
    options: [
      { id: 'juntos', label: 'Ler a Palavra em conjunto, com três vozes diferentes, e convidar o Discípulo a participar.', lines: ['O Místico abre o caderno diante de todos e estende o livro ao Discípulo. "Leia comigo. Dessa vez, pergunte."'], flags: ['my_end_a', 'my_choice_done'], xp: 250 },
      { id: 'sozinho', label: 'Ler a Palavra sozinho, para impedir que o Discípulo a diga errado.', lines: ['O Místico respira fundo e lê a Palavra inteira, sozinho, em voz alta. O Turista fecha os olhos e abre a boca para dizer algo, mas desiste.'], flags: ['my_end_b', 'my_choice_done'], xp: 250 },
      { id: 'queimar', label: 'Queimar o caderno para que ninguém mais possa lê-lo.', lines: ['O Místico acende uma pequena chama no cais e põe o caderno do mestre sobre ela. As margens queimam por último.'], flags: ['my_end_c', 'my_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'my_end_a', flag: 'my_end_a', kind: 'union', cutsceneId: 'my_end_a',
    title: ['A PALAVRA INTEIRA', 'THE WHOLE WORD', 'LA PALABRA ENTERA', 'LE MOT ENTIER', '完全なる言葉'],
    lines: [
      ['A Palavra não era uma ordem: era um convite, e precisava de três vozes diferentes.', 'The Word was not an order: it was an invitation, and it needed three different voices.', 'La Palabra no era una orden: era una invitación, y necesitaba tres voces distintas.', 'Le Mot n’était pas un ordre : c’était une invitation, et il fallait trois voix différentes.', '言葉は命令ではなく招待であり、三つの異なる声が必要だった。'],
      ['O Discípulo olhou as mãos vazias. Pela primeira vez, perguntou em vez de afirmar.', 'The Disciple looked at his empty hands. For the first time, he asked instead of stating.', 'El Discípulo miró sus manos vacías. Por primera vez, preguntó en vez de afirmar.', 'Le Disciple regarda ses mains vides. Pour la première fois, il a demandé au lieu d’affirmer.', '弟子は空の手を見つめた。初めて、断言する代わりに問いかけた。'],
      ['O Turista de chinelos deixou um bilhete: "Eu avisei que o final era uma aula, não um tesouro."', 'The tourist in sandals left a note: "I told you the ending was a lesson, not a treasure."', 'El turista en chancletas dejó una nota: "Avisé que el final era una clase, no un tesoro."', 'Le touriste en tongs a laissé un mot : « Je vous avais prévenu : la fin est une leçon, pas un trésor. »', 'サンダル履きの旅人はメモを残した。「結末は宝ではなく授業だと言っただろう」'],
      ['As ilhas não voltaram a se juntar, mas pontes de névoa com o desenho das letras apareceram entre elas.', 'The islands did not rejoin, but bridges of mist shaped like the letters appeared between them.', 'Las islas no volvieron a unirse, pero aparecieron puentes de niebla con el dibujo de las letras entre ellas.', 'Les îles ne se sont pas rejointes, mais des ponts de brume dessinant les lettres sont apparus entre elles.', '島々は再び一つにはならなかったが、文字の形をした霧の橋がその間に現れた。'],
      ['O Místico anotou: "Origem: gente lendo junto." E esqueceu o livro na praça, de propósito.', 'The Mystic noted: "Origin: people reading together." And left the book in the square, on purpose.', 'El Místico anotó: "Origen: gente leyendo junta." Y olvidó el libro en la plaza, a propósito.', 'Le Mystique a noté : « Origine : des gens qui lisent ensemble. » Et il a oublié le livre sur la place, exprès.', 'ミスティックは書き留めた。「起源：みんなで一緒に読むこと」。そして本をわざと広場に置き忘れた。'],
    ],
  },
  {
    id: 'my_end_b', flag: 'my_end_b', kind: 'glory', cutsceneId: 'my_end_b',
    title: ['A PALAVRA SOZINHO', 'THE WORD ALONE', 'LA PALABRA SOLA', 'LE MOT SEUL', 'ひとりきりの言葉'],
    lines: [
      ['A voz de uma só pessoa não bastou, e a Palavra se partiu ao meio.', 'The voice of one person was not enough, and the Word split in half.', 'La voz de una sola persona no bastó, y la Palabra se partió por la mitad.', 'La voix d’une seule personne n’a pas suffi, et le Mot s’est brisé en deux.', 'ひとりの声では足りず、言葉は真っ二つに割れた。'],
      ['Uma ilha se afastou do mapa.', 'One island drifted away from the map.', 'Una isla se alejó del mapa.', 'Une île s’est éloignée de la carte.', '島がひとつ、地図から離れていった。'],
      ['O Místico ficou com metade do conhecimento e metade da culpa.', 'The Mystic was left with half the knowledge and half the guilt.', 'El Místico se quedó con la mitad del conocimiento y la mitad de la culpa.', 'Le Mystique est resté avec la moitié du savoir et la moitié de la faute.', 'ミスティックは知識の半分と罪の半分を抱えた。'],
      ['Ele passou a vida procurando as três vozes que faltaram.', 'He spent his life looking for the three voices that were missing.', 'Pasó la vida buscando las tres voces que faltaron.', 'Il a passé sa vie à chercher les trois voix qui manquaient.', '彼は欠けた三つの声を探して生涯を過ごした。'],
      ['Um final trágico, mas leve, com gancho para uma nova leitura.', 'A tragic but light ending, with a hook for a new reading.', 'Un final trágico, pero ligero, con gancho para una nueva lectura.', 'Une fin tragique mais légère, avec une ouverture vers une nouvelle lecture.', '悲劇的だが軽やかな結末。新たな朗読への余韻を残す。'],
    ],
  },
  {
    id: 'my_end_c', flag: 'my_end_c', kind: 'power', cutsceneId: 'my_end_c',
    title: ['O LIVRO DOS OUTROS', 'THE BOOK OF OTHERS', 'EL LIBRO DE LOS OTROS', 'LE LIVRE DES AUTRES', '他の誰かの本'],
    lines: [
      ['O Místico queimou o caderno para que ninguém mais pudesse lê-lo.', 'The Mystic burned the notebook so that no one else could read it.', 'El Místico quemó el cuaderno para que nadie más pudiera leerlo.', 'Le Mystique a brûlé le carnet pour que plus personne ne puisse le lire.', 'ミスティックは誰にも読めないようノートを燃やした。'],
      ['A inscrição sumiu do mundo e não restou poder algum para disputar.', 'The inscription vanished from the world and no power was left to fight over.', 'La inscripción desapareció del mundo y no quedó poder alguno que disputar.', 'L’inscription a disparu du monde et il ne restait plus aucun pouvoir à se disputer.', '碑文は世界から消え、奪い合う力は何も残らなかった。'],
      ['O Discípulo, sem o que buscar, desapareceu nos mares.', 'The Disciple, with nothing left to seek, disappeared into the seas.', 'El Discípulo, sin nada que buscar, desapareció en los mares.', 'Le Disciple, sans plus rien à chercher, a disparu dans les mers.', '弟子は探すものを失い、海の彼方へ消えた。'],
      ['O mundo ficou mais seguro e menos misterioso. As crianças perguntam o que era aquilo e ninguém sabe responder.', 'The world became safer and less mysterious. Children ask what that was, and no one can answer.', 'El mundo quedó más seguro y menos misterioso. Los niños preguntan qué era aquello y nadie sabe responder.', 'Le monde est devenu plus sûr et moins mystérieux. Les enfants demandent ce que c’était et personne ne sait répondre.', '世界は安全になり、不思議は減った。子どもたちはあれは何だったのかと尋ねるが、誰も答えられない。'],
      ['Um final seguro e triste.', 'A safe and sad ending.', 'Un final seguro y triste.', 'Une fin sûre et triste.', '安全で、悲しい結末。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('my_end_a') || c.flag('my_end_b') || c.flag('my_end_c');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  // Aqui o Mercador da Madrugada é o Ninja Kuro, o mensageiro que corta caminho entre as ilhas.
  mercador_noturno: {
    name: 'Ninja Kuro', role: 'Mensageiro das Sombras', kind: 'friendly', fighterSprite: 'ninja',
    dialogue: ['Entrego mensagens onde ninguém vê. Hoje o professor precisa de uma entrega diferente.', 'Fale quando precisar: eu chego antes da pergunta.'],
    rules: [
      { when: (c) => ENDED(c), lines: ['A entrega foi feita. Foi a primeira vez que eu leio a carta antes de entregar.'] },
      { when: (c) => c.done('my_sombra'), lines: ['O Dragão Sombrio devolveu as páginas? Ele nunca devolve nada. O professor é persuasivo.'] },
      { when: (c) => c.done('my_troll'), lines: ['O Discípulo me contratou, mas eu não aceito dinheiro de quem não pergunta.'] },
    ],
  },
  maximilian: {
    kind: 'friendly',
    dialogue: ['Dados dizem que a leitura em grupo funciona melhor. Mas eu não confio em dados que eu mesmo anotei.', 'Se achar o Encapuzado, avise: ele me deve um chá.'],
    rules: [
      { when: (c) => ENDED(c), lines: ['Dados atualizados: gente lendo junto tem 100% de sucesso. Amostra: um.'] },
      { when: (c) => c.done('my_livro'), lines: ['Abriu o baú? O mestre escrevia nas margens, nunca no centro. Prova de que o centro é do leitor.'] },
    ],
  },
  guardiao_pedra: {
    kind: 'friendly',
    dialogue: ['Pedras repetem. Eu escuto.', 'O que dizem: "mais uma vez", sempre.'],
    rules: [
      { when: (c) => ENDED(c), lines: ['A pedra emudeceu de contente. Ou de cansaço. Pedra não explica.'] },
      { when: (c) => c.done('my_pedras'), lines: ['Leia a primeira sílaba, e a segunda aparecerá sozinha. A terceira precisa de mais gente.'] },
    ],
  },
  gemada: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A pedra da minha casa parou de brilhar. Ficou só uma pedra bonita, e eu gosto assim.'] },
      { when: (c) => c.done('my_pedra'), lines: ['Disse "Ka" e a pedra respondeu. Agora toda manhã eu digo bom dia para ela.'] },
    ],
  },
  eremita: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O eco da caverna agora responde com três vozes. Eu mudei de sala, por educação.'] },
      { when: (c) => c.done('my_caverna'), lines: ['Pergunta certa, resposta boa. Pergunta errada, eco chato. Não é muito diferente do mundo lá fora.'] },
    ],
  },
  orc_guard: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.done('my_eco'), lines: ['Grosh aprendeu uma pergunta: "por quê?". Grosh usa em tudo e ninguém aguenta.'] },
    ],
  },
  alpinista: {
    rules: [
      { when: (c) => ENDED(c), lines: ['A neve ficou mais silenciosa. Eu gosto, mas sinto falta do eco.'] },
      { when: (c) => c.done('my_gelo'), lines: ['Procure o Pedro e o Sigma Boy. Cada um guarda um pedaço do frio.'] },
    ],
  },
  mercador_gelo: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O bloco azul derreteu num sussurro. Vendi o gelo restante como "memória líquida".'] },
      { when: (c) => c.done('my_gelada'), lines: ['O dragão gostou de você. Raro. Ele não gosta nem do meu gelo.'] },
    ],
  },
  moai: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Sigma, sigma. A terceira sílaba foi dita. Agora eu só ouço o vento. É bonito.'] },
      { when: (c) => c.done('my_neve'), lines: ['Ler sozinho embaça o gelo. Ler junto, ele derrete. Anote isso, professor.'] },
    ],
  },
  turista: {
    kind: 'friendly',
    dialogue: ['Eu estava só de passagem. Passei muito tempo por aqui, mas é só de passagem.', 'Se alguém perguntar, eu não sei de nada. Se ninguém perguntar, também não.'],
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu avisei que o final era uma aula, não um tesouro. Agora vou passear em outra ilha.'] },
      { when: (c) => c.done('my_duelo'), lines: ['O Discípulo foi vencido, mas a Palavra ainda está inteira. Falta decidir. Posso opinar? Não.'] },
      { when: (c) => c.done('my_paginas'), lines: ['O cais é logo ali. Eu daria uma olhada, de chinelos mesmo.'] },
    ],
  },
  troll_trapaceiro: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Entreguei mais uma carta: "Parabéns". Sem remetente. Foi bom ser mensageiro por um dia.'] },
      { when: (c) => c.done('my_troll'), lines: ['Hehe. Cartas verdadeiras também são difíceis de entregar. Quem diria.'] },
    ],
  },
  dragao_colecionador: {
    name: 'Dragão Sombrio', role: 'Guardião das Páginas', kind: 'enemy', fighterSprite: 'shadow_dragon',
    dialogue: ['Eu colecionava luz. Agora coleciono páginas.', 'Quem as quiser de volta terá que me ganhar.'],
    rules: [
      { when: (c) => ENDED(c), lines: ['Devolvi as páginas. Li uma e entendi: "Leia junto." Estou aprendendo a perguntar.'] },
      { when: (c) => c.done('my_sombra'), lines: ['Pegue o caderno. As margens estão cheias demais para mim.'] },
    ],
  },
  bento: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Chá para todos! A praça inteira leu junto. Faz tempo que não via tanta gente quieta ao mesmo tempo.'] },
      { when: (c) => c.done('my_vozes'), lines: ['Ensaiamos a leitura. A Palavra tem som de chaleira antes de ferver.'] },
    ],
  },
  discipulo: {
    kind: 'enemy',
    rules: [
      { when: (c) => ENDED(c), lines: ['(O cais está vazio. Sobrou um caderno de anotações aberto, com uma pergunta na primeira linha.)'] },
      { when: (c) => c.done('my_duelo'), lines: ['Perdi. Posso... perguntar uma coisa? Não sei mais por onde começar.'] },
    ],
  },
};

export const MYSTIC_CAMPAIGN: CampaignDef = {
  id: 'mystic',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: MYSTIC_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: ['mercador_noturno'],
  extraPlacements: [
    { npcId: 'dragao_colecionador', x: MYSTIC_SHADOW_SPOT.x, y: MYSTIC_SHADOW_SPOT.y, afterMission: 'my_kuro' },
    { npcId: 'discipulo', x: MYSTIC_DISCIPLE_SPOT.x, y: MYSTIC_DISCIPLE_SPOT.y, afterMission: 'my_vozes' },
  ],
  summary: [
    'O Místico só quer saber de onde vieram os fragmentos: quem escreveu a inscrição, por que o mundo se partiu e o que o antigo mestre, o Encapuzado Misterioso, deixou nas margens do livro. Ele descobre que a inscrição é uma Palavra de três sílabas feita para ser lida em voz alta, e que o Discípulo, seu antigo colega, quer pronunciá-la sozinho. Entre eremitas, gelo, cartas falsas e um turista que sabe demais, resta uma escolha: ler junto, ler sozinho ou queimar o caderno.',
    'The Mystic only wants to know where the fragments came from: who wrote the inscription, why the world broke apart and what his old master, the Mysterious Hooded One, left in the margins of the book. He discovers that the inscription is a three-syllable Word meant to be read aloud, and that the Disciple, his former classmate, wants to say it alone. Between hermits, ice, fake letters and a tourist who knows too much, one choice remains: read together, read alone or burn the notebook.',
    'El Místico solo quiere saber de dónde vinieron los fragmentos: quién escribió la inscripción, por qué el mundo se partió y qué dejó su antiguo maestro, el Encapuchado Misterioso, en los márgenes del libro. Descubre que la inscripción es una Palabra de tres sílabas hecha para leerse en voz alta, y que el Discípulo, su antiguo compañero, quiere pronunciarla solo. Entre ermitaños, hielo, cartas falsas y un turista que sabe demasiado, queda una elección: leer juntos, leer solo o quemar el cuaderno.',
    'Le Mystique veut seulement savoir d’où viennent les fragments : qui a écrit l’inscription, pourquoi le monde s’est brisé et ce que son ancien maître, le Capuchonné Mystérieux, a laissé dans les marges du livre. Il découvre que l’inscription est un Mot de trois syllabes fait pour être lu à voix haute, et que le Disciple, son ancien camarade, veut le prononcer seul. Entre ermites, glace, fausses lettres et un touriste qui en sait trop, il reste un choix : lire ensemble, lire seul ou brûler le carnet.',
    'ミスティックはただ、断片の起源を知りたい。誰が碑文を書いたのか、なぜ世界は割れたのか、そして師である謎の頭巾の男が本の余白に何を残したのか。碑文は声に出して読むための三音節の言葉であり、かつての同門の弟子がそれをひとりで唱えようとしていると知る。隠者、氷、偽の手紙、知りすぎた旅人。残された選択は、一緒に読むか、ひとりで読むか、ノートを燃やすかだ。',
  ],
  tagline: ['O Alfabeto das Ilhas Quebradas', 'The Alphabet of the Broken Islands', 'El Alfabeto de las Islas Rotas', 'L’Alphabet des Îles Brisées', '砕けた島々のアルファベット'],
};
