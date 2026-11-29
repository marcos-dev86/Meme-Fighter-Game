import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { NINJA_CUTSCENES } from './ninjaCutscenes';

/**
 * CAMPANHA DO NINJA: "Sombra que Não Roubou". 15 missões principais em 6 atos, mais a missão final e 3 secretas. Decisões fixas:
 * o impostor é o Troll Face (pago pelo Mercador da Madrugada, que aqui é o comprador de silêncios); o Gadigago é o caçador de
 * recompensas; o Arquivista Sombra e o Mago Sorte vivem no cassino; a escolha final é com o Vovô Bento, na praça. O jogador
 * começa nos telhados da praça (877, 952). Não há NPC base novo: tudo usa NPCs que já existem, com falas trocadas só aqui.
 * As ilhas do gelo, do vulcão e das trevas abrem por bandeira (reward.flag isl_open_*) nas missões que antecedem cada viagem.
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · O Nome Sujo';
const A2 = 'Ato 2 · Pegadas Falsas';
const A3 = 'Ato 3 · A Casa Nunca Perde';
const A4 = 'Ato 4 · Fogo, Gelo e Sombra';
const A5 = 'Ato 5 · Máscara Contra Máscara';
const A6 = 'Ato 6 · O Último Furto';
const SEC = 'Segredos do Ninja';

/** Onde o impostor espera sob a lua cheia, no vulcão (andável, conferido no mapa). */
export const NINJA_MOON_SPOT = { x: 1871, y: 336 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'nj_cartazes', title: 'O Nome Sujo', hint: 'Cartazes de PROCURADO com o seu rosto: sumiu o doce do Pipoca, a caixa de costura da Iracema e a farinha da Marina. Ouça as três vítimas.', type: 'quest', chapter: A1, reward: { coins: 30, items: { bread: 2 }, xp: 80 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'pipoca', hint: 'Fale com o Pipoca, na praça: o doce dele sumiu.', lines: ['Sombra! Meu doce sumiu e deixaram um bilhete. Letra de forma, toda quadradinha.', 'Você sempre escreveu em cursiva. Eu sei, eu guardo todos os seus bilhetes numa caixinha.'] },
        { kind: 'talk', npcId: 'iracema', hint: 'Dona Iracema perdeu a caixa de costura. Fale com ela.', lines: ['Levaram a minha caixa de costura, menino. E deixaram um bilhete em letra de forma.', 'Você nunca levou nada de mim sem devolver dobradinho. Aquilo não foi coisa sua.'] },
        { kind: 'talk', npcId: 'marina', hint: 'Marina ficou sem farinha. Ouça o que ela viu.', lines: ['A farinha sumiu na madrugada, e o bilhete estava em letra de forma. Você escreve com laço, eu sei.', 'Há um cartaz com o seu rosto na porta da loja. Eu arranquei. Ele voltou.'] },
      ],
    },
  },
  {
    id: 'nj_cacador', title: 'O Caçador de Recompensa', hint: 'O Gadigago viu o cartaz e quer a recompensa. Ele insiste em resolver isso no punho.', type: 'battle', chapter: A1, requires: ['nj_cartazes'],
    objective: { kind: 'battle', giver: 'rival', opponent: 'gadigago', stageKey: 'stage_1', reward: 80, offerTitleKey: 'quest_nj_cacador_offer' },
    dialogue: {
      unstarted: ['Aí, Sombra! Cartaz novo, recompensa gorda. Vim buscar o que é meu.', 'Se você é inocente, prova no punho. Se não é, prova também.'],
      active: ['Vem. Quero ver essa capa se mexer rápido.'],
      completed: ['Tá bom, tá bom. Você luta limpo demais para quem rouba de verdade. Vou ficar de olho, mas do seu lado.'],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'nj_acampamento', title: 'A Ordem de Captura', hint: 'O Capitão Ferro assinou a ordem de captura. Ouça o Capitão, veja o salão do acampamento e fale com o Grosh sobre as pegadas.', type: 'quest', chapter: A2, requires: ['nj_cacador'], reward: { coins: 40, xp: 120 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Fale com o Capitão Ferro, no acampamento da Legião.', lines: ['Sombra. Tenho uma ordem de captura com o seu nome e um bilhete em letra de forma.', 'Você nunca erra ortografia, eu sei. Isso me incomoda mais do que a ordem.'] },
        { kind: 'enter', buildingId: 'salao_camp', hint: 'Entre no salão do acampamento: dizem que as pegadas terminam ali.' },
        { kind: 'pickups', ids: ['chest_salao_camp'], hint: 'Abra o baú do salão: o ladrão deixou algo para ser achado.' },
        { kind: 'talk', npcId: 'orc_guard', hint: 'Mostre as pegadas ao Grosh.', lines: ['Pegadas fundas, em linha reta, até a porta. Ninguém que se esconde deixa pegada assim.', 'O seu ladrão queria ser achado. Isso eu entendo: eu também só apareço quando é para brigar.'] },
      ],
    },
  },
  {
    id: 'nj_caverna', title: 'Os Rastros Plantados', hint: 'Os rastros seguem para a caverna perto da praça. Entre, abra o baú das galerias fundas e converse com o Eremita Tobias.', type: 'quest', chapter: A2, requires: ['nj_acampamento'], reward: { coins: 40, items: { potion_guard: 1 }, xp: 140 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'caverna', hint: 'Entre na caverna perto da praça.' },
        { kind: 'pickups', ids: ['chest_caverna_deep'], hint: 'Desça até a galeria funda e abra o baú: pode haver outro rastro.' },
        { kind: 'talk', npcId: 'eremita', hint: 'Conte ao Eremita Tobias o que achou.', lines: ['Alguém passou por aqui com bota pesada e fez questão de ser ouvido. Eu ouvi tudo, e não ouvi você.', 'Você anda sem som, rapaz. O que fez barulho aqui carregava um saco e uma risada.'] },
      ],
    },
  },
  {
    id: 'nj_ferro', title: 'Ferro Contra Sombra', hint: 'O Capitão Ferro quer fazer a captura do jeito antigo: no duelo. Aceite para ganhar tempo.', type: 'battle', chapter: A2, requires: ['nj_caverna'], reward: { flag: 'isl_open_gelo' },
    objective: { kind: 'battle', giver: 'soldier_captain', opponent: 'soldier', stageKey: 'stage_10', reward: 100, offerTitleKey: 'quest_nj_ferro_offer' },
    dialogue: {
      unstarted: ['Cumpro ordem de captura do jeito que o regulamento permite: em duelo, com testemunha.', 'Se você vencer, eu escrevo no relatório que não o achei. Hoje, pelo menos.'],
      active: ['Em guarda, Sombra. A Legião está olhando.'],
      completed: ['Não o achei. Escreva isso, soldado. E Sombra: tente não ser achado por outra pessoa antes de limpar o nome.'],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'nj_cassino', title: 'A Casa Nunca Perde', hint: 'No cassino, um jogador de capa preta ganha e perde de propósito. Ganhe duas rodadas, ouça o segurança Brutus e procure o Arquivista Sombra.', type: 'quest', chapter: A3, requires: ['nj_ferro'], reward: { coins: 60, items: { chili: 1 }, xp: 180 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'casino', wins: 2, hint: 'Ganhe 2 rodadas no cassino para ser levado a sério.' },
        { kind: 'talk', npcId: 'seguranca_cassino', hint: 'Pergunte ao Brutus, o segurança, sobre um jogador de capa preta.', lines: ['Capa preta, capuz, perde dinheiro de propósito toda sexta. Ninguém perde assim, só quem lava.', 'Vi o sujeito rindo na saída. Quem rouba de verdade não ri na saída, Sombra.'] },
        { kind: 'talk', npcId: 'arquivista_sombra', hint: 'O Arquivista Sombra guarda os livros do cassino. Peça o nome do comprador.', lines: ['Anoto tudo: as perdas são pagas por uma única conta, e a conta tem dono.', 'O Mercador da Madrugada. Ele compra o que o ladrão leva e paga o ladrão com fichas que parecem perdidas.'] },
      ],
    },
  },
  {
    id: 'nj_mago', title: 'O Mago Sorte', hint: 'O Mago Sorte também lucrava com a lavagem. Ele aceita explicar só depois de um duelo de mesa.', type: 'battle', chapter: A3, requires: ['nj_cassino'], reward: { flag: 'isl_open_vulcao' },
    objective: { kind: 'battle', giver: 'mago_sorte', opponent: 'mystic', stageKey: 'stage_8', reward: 120, offerTitleKey: 'quest_nj_mago_offer' },
    dialogue: {
      unstarted: ['Abracadabra! A ficha sumiu, o ladrão também. Quer saber como? Vença a minha última mágica.', 'Se ganhar, eu conto de onde vem o dinheiro que não tem dono.'],
      active: ['Atenção, atenção: agora você me vê, agora você me perde.'],
      completed: ['Ora, ora. Os pagamentos saem de um cofre que alguém abastece no vulcão, sob a lua cheia. Fornecedor, não ladrão: assim ele diz.'],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'nj_vulcao', title: 'A Bandeja Derretida', hint: 'No vulcão, a bandeja de um roubo derreteu na forja. Fale com o ferreiro Brasa na vila de fogo.', type: 'quest', chapter: A4, requires: ['nj_mago'], reward: { coins: 50, xp: 160 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro da vila de fogo, no vulcão.', lines: ['Veio uma bandeja de prata para derreter, sem dono e sem pergunta. Dava pra ver o cabo, de costura da Iracema.', 'Quem trouxe pagou em fichas do cassino. Pesado, rindo, de capa comprida demais.'] },
      ],
    },
  },
  {
    id: 'nj_gelo', title: 'Pegadas Leves', hint: 'As pegadas leves na Ilha Gelada não são suas. Pegue o barco e fale com a alpinista.', type: 'quest', chapter: A4, requires: ['nj_vulcao'], reward: { coins: 50, xp: 170, flag: 'isl_open_trevas' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'alpinista', hint: 'Procure a alpinista, ao pé do penhasco gelado.', lines: ['Pegadas leves na neve, de alguém que queria parecer silencioso e não sabe como. Isso é cópia, não é o original.', 'O original não deixa pegada nenhuma. Eu sei porque tentei seguir você uma vez.'] },
      ],
    },
  },
  {
    id: 'nj_trevas', title: 'Quem Não Tem Sombra', hint: 'Nas Trevas, alguém que não tem sombra deixou rastros. Ouça a Violeta e o Breno.', type: 'quest', chapter: A4, requires: ['nj_gelo'], reward: { coins: 60, xp: 190 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'violeta', hint: 'Fale com a Violeta, no canto noroeste do mapa.', lines: ['Alguém passou por aqui sem sombra. Quem some sem sombra quer ser lembrado como fantasma.', 'Você tem sombra. Pequena, mas tem. O Breno sabe quem não tem.'] },
        { kind: 'talk', npcId: 'garoto_sombrio', hint: 'Fale com o Breno, nas Trevas.', lines: ['O sujeito de capa comprida tinha uma sombra emprestada, de pano. Eu notei porque eu tenho a minha, de verdade.', 'Ele só quer ser respeitado. Ouvi isso dele, baixinho, no escuro.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'nj_ilha', title: 'A Coroa que Sumiu', hint: 'O Rei dos Cães o acusa de roubar a coroa. Vá à Ilha dos Cães.', type: 'discover', chapter: A5, requires: ['nj_trevas'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'dogisland' },
  },
  {
    id: 'nj_rei', title: 'Acusado Diante do Rei', hint: 'O Rei dos Cães só ouve a sua defesa depois de um duelo diante da matilha.', type: 'battle', chapter: A5, requires: ['nj_ilha'],
    objective: { kind: 'battle', giver: 'dogking', opponent: 'dogking', stageKey: 'stage_11', reward: 130, offerTitleKey: 'quest_nj_rei_offer' },
    dialogue: {
      unstarted: ['Alguém levou um osso de ouro da minha mesa e deixou um bilhete assinado "Sombra". Majestade não gosta de ser roubada.', 'Prove a sua inocência no punho, ladrão.'],
      active: ['Em guarda. A matilha está vendo e não perdoa.'],
      completed: ['Hmpf. Quem rouba não luta olhando nos olhos. Está livre da minha acusação. Vá atrás de quem usou o seu nome.'],
    },
  },
  {
    id: 'nj_mercador', title: 'A Oferta do Mercador', hint: 'O Mercador da Madrugada, na praça, oferece apresentar o fornecedor. Aceite e vá ao encontro, sob a lua cheia, no vulcão.', type: 'quest', chapter: A5, requires: ['nj_rei'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'mercador_noturno', hint: 'Fale com o Mercador da Madrugada, na praça. Ele fica a noite inteira por lá.', lines: ['Sombra, Sombra. Procurado, cansado, com o nome sujo. Posso ajudar: conheço o fornecedor de tudo que sumiu.', 'Na lua cheia, no vulcão. Venha só, sem capa de reserva. Ele é tímido.'] },
        { kind: 'reach', x: NINJA_MOON_SPOT.x, y: NINJA_MOON_SPOT.y, r: 14, hint: 'Vá ao ponto de encontro, no alto do vulcão.' },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 6
  {
    id: 'nj_duelo', title: 'Máscara Contra Máscara', hint: 'O fornecedor está de capa preta, no vulcão, sob a lua cheia. Fale com ele: é hora de arrancar a máscara.', type: 'battle', chapter: A6, requires: ['nj_mercador'],
    objective: { kind: 'battle', giver: 'troll_trapaceiro', opponent: 'troll_face', stageKey: 'stage_4', reward: 160, offerTitleKey: 'quest_nj_duelo_offer' },
    dialogue: {
      unstarted: ['Hehe. Você veio. Sabe o que é ser você? Todo mundo fala o seu nome e ninguém conhece o seu rosto.', 'Eu só quero ver como é. Mas hoje a sua capa fica comigo.'],
      active: ['Vem, Sombra. Agora você vai ver o que é ser respeitado.'],
      completed: ['Tá bom, tá bom... a máscara rolou. Eu só queria ser respeitado por um dia.'],
    },
  },
  {
    id: 'nj_devolver', title: 'Furtado de Volta', hint: 'Devolva tudo em segredo: o doce do Pipoca, a farinha da Marina e a caixa de costura da Iracema. Sem assinar.', type: 'quest', chapter: A6, requires: ['nj_duelo'], reward: { coins: 60, items: { bread: 2 }, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'pipoca', hint: 'Devolva o doce ao Pipoca, na praça.', lines: ['O doce voltou! E não tem bilhete. Mas tem o seu jeito de dobrar o papel.', 'Eu juro que não vi nada. Meus olhos estavam fechados. Muito fechados.'] },
        { kind: 'talk', npcId: 'marina', hint: 'Devolva a farinha à Marina.', lines: ['A farinha apareceu na prateleira, sem ninguém ter entrado. Já arranquei o cartaz da porta.', 'Se encontrar o ladrão, diga que ele esqueceu o saco. Cheio.'] },
        { kind: 'talk', npcId: 'iracema', hint: 'Devolva a caixa de costura à Dona Iracema.', lines: ['A minha caixa, na porta, com um bilhete: "Furtado de volta". Em cursiva, com laço.', 'Você sempre foi um menino bom, mesmo sem mostrar o rosto.'] },
      ],
    },
  },
  {
    id: 'nj_final', title: FINAL_TITLE, hint: 'Fale com o Vovô Bento, na praça, e decida como a história do impostor será contada.', type: 'quest', chapter: A6, final: true, requires: ['nj_devolver'],
    objective: { kind: 'flag', flag: 'nj_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'nj_sec_cursiva', title: 'O Bilhete em Cursiva', hint: 'O Vovô Bento disse que nunca recebeu um bilhete seu. Fale com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['nj_cartazes'], discover: { talk: 'bento' }, reward: { coins: 90, xp: 240, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Treine a mão leve: derrote 5 monstros antes de escrever o bilhete.' },
        { kind: 'talk', npcId: 'bento', hint: 'Entregue ao Vovô Bento o bilhete em cursiva.', lines: ['Um bilhete para mim? "Obrigado pelo chá." Em cursiva! Guardo junto com os outros.', 'Quando um ladrão agradece, a lenda ganha um parágrafo bonito.'] },
      ],
    },
  },
  {
    id: 'nj_sec_regra', title: 'As Duas Regras do Gaspar', hint: 'O Mestre Gaspar, na guilda, quer lembrar duas regras ao seu aluno. Entre na guilda e fale com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['nj_caverna'], discover: { talk: 'mestre_guilda' }, reward: { coins: 120, xp: 300, items: { w_dagger: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'pickups', ids: ['chest_guilda'], hint: 'Abra o baú da guilda: é onde o Mestre guardava o seu primeiro punhal.' },
        { kind: 'talk', npcId: 'mestre_guilda', hint: 'Mostre o punhal ao Mestre Gaspar.', lines: ['Primeira regra: só leve de quem sobra. Segunda: nunca deixe assinatura.', 'Você quebrou a segunda por vaidade e deu certo. Eu quebrei a primeira por fome e não deu.'] },
      ],
    },
  },
  {
    id: 'nj_sec_silencio', title: 'O Último Pedaço de Silêncio', hint: 'O Cara Tranquilo notou que o Ninja nunca faz barulho. Procure por ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['nj_gelo'], discover: { talk: 'cara_tranquilo' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 10, hint: 'Chegue ao nível 10 para ouvir o silêncio com atenção.' },
        { kind: 'talk', npcId: 'cara_tranquilo', hint: 'Volte ao Cara Tranquilo.', lines: ['Nível dez e nenhum barulho. Isso é raro. Vou te contar um segredo bem baixinho.', 'O silêncio da noite sobra. Quem leva um pedaço dele não deixa ninguém sem nada.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'nj_final',
    npcId: 'bento',
    afterMission: 'nj_devolver',
    intro: [
      '*Vovô Bento serve chá na praça e deixa uma xícara vazia na mesa, de frente para o Ninja.*',
      'Sombra, o impostor foi desmascarado e tudo voltou para o lugar. Só falta decidir como essa história vai ser contada.',
      'Há três jeitos: devolver o silêncio à noite e sumir, mostrar o rosto diante de todos, ou deixar o Troll Face ir embora e carregar a culpa. Qual é o seu?',
    ],
    options: [
      { id: 'furto', label: 'Guardar a máscara do impostor, não deixar prova e arrancar os cartazes em silêncio.', lines: ['O Ninja pega a máscara, dobra no bolso e arranca os cartazes um a um. Bento sorri sem dizer nada.'], flags: ['nj_end_a', 'nj_choice_done'], xp: 250 },
      { id: 'rosto', label: 'Provar a inocência em público, na praça, mostrando o rosto.', lines: ['O Ninja sobe no banco da praça e abaixa o capuz. A praça inteira vê o rosto dele pela primeira vez.'], flags: ['nj_end_b', 'nj_choice_done'], xp: 250 },
      { id: 'culpa', label: 'Deixar o Troll Face fugir e assumir a culpa dos roubos em troca da devolução.', lines: ['"Eu levo a culpa", diz o Ninja. Bento fecha os olhos por um instante e serve a xícara mesmo assim.'], flags: ['nj_end_c', 'nj_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'nj_end_a', flag: 'nj_end_a', kind: 'union', cutsceneId: 'nj_end_a',
    title: ['O ÚLTIMO FURTO', 'THE LAST THEFT', 'EL ÚLTIMO HURTO', 'LE DERNIER VOL', '最後の盗み'],
    lines: [
      ['A máscara do impostor rolou: era o Troll Face, rindo. "Eu só queria ver como era ser respeitado."', 'The impostor’s mask rolled off: it was Troll Face, laughing. "I only wanted to see what it felt like to be respected."', 'La máscara del impostor rodó: era Troll Face, riendo. "Solo quería ver cómo era que me respetaran."', 'Le masque de l’imposteur a roulé : c’était Troll Face, en train de rire. « Je voulais juste savoir ce que ça fait d’être respecté. »', '偽者の仮面が転がった。笑っていたのはトロールフェイスだった。「尊敬されるってどんな気分か、知りたかっただけさ」'],
      ['O Ninja guardou a máscara no bolso para não deixar prova.', 'The Ninja kept the mask in his pocket so as to leave no proof.', 'El Ninja guardó la máscara en el bolsillo para no dejar pruebas.', 'Le Ninja a gardé le masque dans sa poche pour ne laisser aucune preuve.', 'ニンジャは証拠を残さないよう、仮面をポケットにしまった。'],
      ['Dona Iracema achou a caixa de costura na porta, com um bilhete: "Furtado de volta."', 'Dona Iracema found her sewing box at the door, with a note: "Stolen back."', 'Doña Iracema encontró su caja de costura en la puerta, con una nota: "Hurtado de vuelta."', 'Dona Iracema a trouvé sa boîte à couture devant la porte, avec un mot : « Volé en retour. »', 'イラセマ婦人は玄関で裁縫箱を見つけた。メモには「盗み返した」とあった。'],
      ['O Mercador da Madrugada fechou a barraca, e Gadigago pediu desculpas ao telhado.', 'The Midnight Merchant closed his stall, and Gadigago apologized to the rooftop.', 'El Mercader de la Madrugada cerró su puesto, y Gadigago le pidió disculpas al tejado.', 'Le Marchand de l’Aube a fermé son étal, et Gadigago a présenté ses excuses au toit.', '夜明けの商人は屋台を畳み、ガディゴゴは屋根に謝った。'],
      ['Caiu uma folha com um polegar desenhado. O Ninja roubou o último pedaço do silêncio da noite e foi embora.', 'A leaf fell with a thumb drawn on it. The Ninja stole the last piece of the night’s silence and left.', 'Cayó una hoja con un pulgar dibujado. El Ninja robó el último pedazo del silencio de la noche y se fue.', 'Une feuille est tombée, un pouce dessiné dessus. Le Ninja a volé le dernier morceau du silence de la nuit et s’en est allé.', '親指の絵が描かれた葉が一枚落ちた。ニンジャは夜の静けさの最後のひとかけらを盗み、去っていった。'],
    ],
  },
  {
    id: 'nj_end_b', flag: 'nj_end_b', kind: 'glory', cutsceneId: 'nj_end_b',
    title: ['O NOME LIMPO, A CAPA ASSUMIDA', 'THE NAME CLEARED, THE CLOAK OWNED', 'EL NOMBRE LIMPIO, LA CAPA ASUMIDA', 'LE NOM BLANCHI, LA CAPE ASSUMÉE', '晴れた名、受け入れたマント'],
    lines: [
      ['O Ninja tirou o capuz diante de todos. A praça nunca tinha visto o rosto dele.', 'The Ninja took off his hood before everyone. The square had never seen his face.', 'El Ninja se quitó la capucha ante todos. La plaza nunca había visto su rostro.', 'Le Ninja a retiré sa capuche devant tout le monde. La place n’avait jamais vu son visage.', 'ニンジャはみんなの前でフードを外した。広場は彼の顔を初めて見た。'],
      ['Dona Iracema o reconheceu: "É o menino que me trouxe lã."', 'Dona Iracema recognized him: "That is the boy who brought me wool."', 'Doña Iracema lo reconoció: "Es el niño que me trajo lana."', 'Dona Iracema l’a reconnu : « C’est le garçon qui m’a apporté de la laine. »', 'イラセマ婦人は気づいた。「毛糸を届けてくれた子じゃないか」'],
      ['Os cartazes foram arrancados diante de todos, um por um.', 'The posters were torn down before everyone, one by one.', 'Los carteles fueron arrancados ante todos, uno por uno.', 'Les affiches ont été arrachées devant tous, une par une.', '手配書は皆の前で一枚ずつ剥がされた。'],
      ['Ele aceitou uma casa na praça, mas continuou roubando de quem sobra.', 'He accepted a house on the square, but kept stealing from those who have plenty.', 'Aceptó una casa en la plaza, pero siguió robando a quien le sobra.', 'Il a accepté une maison sur la place, mais a continué de voler ceux qui ont trop.', '彼は広場に家をもらったが、余っている者から盗み続けた。'],
      ['Um final de aceitação, com a perda do anonimato.', 'An ending of acceptance, at the cost of anonymity.', 'Un final de aceptación, con la pérdida del anonimato.', 'Une fin d’acceptation, au prix de l’anonymat.', '受け入れの結末。ただし匿名性は失われた。'],
    ],
  },
  {
    id: 'nj_end_c', flag: 'nj_end_c', kind: 'power', cutsceneId: 'nj_end_c',
    title: ['O IMPOSTOR COM CARÁTER', 'THE IMPOSTOR WITH CHARACTER', 'EL IMPOSTOR CON CARÁCTER', 'L’IMPOSTEUR DE CARACTÈRE', '気骨のある偽者'],
    lines: [
      ['O Ninja deixou o Troll Face fugir e assumiu a culpa de todos os roubos em troca da devolução.', 'The Ninja let Troll Face escape and took the blame for every theft in exchange for the return of everything.', 'El Ninja dejó escapar a Troll Face y asumió la culpa de todos los robos a cambio de la devolución.', 'Le Ninja a laissé fuir Troll Face et a endossé la faute de tous les vols en échange de la restitution.', 'ニンジャはトロールフェイスを逃がし、返却と引き換えにすべての窃盗の罪を引き受けた。'],
      ['Foi preso por um dia e solto por falta de provas.', 'He was jailed for one day and released for lack of evidence.', 'Estuvo preso un día y fue liberado por falta de pruebas.', 'Il a été emprisonné un jour et libéré faute de preuves.', '一日だけ投獄され、証拠不十分で釈放された。'],
      ['A vila devolveu o respeito, pela lenda.', 'The village gave back its respect, for the legend.', 'La villa le devolvió el respeto, por la leyenda.', 'Le village lui a rendu son respect, pour la légende.', '村は伝説への敬意として、彼に敬意を返した。'],
      ['Ele continua um ladrão procurado e feliz.', 'He remains a wanted thief, and a happy one.', 'Sigue siendo un ladrón buscado y feliz.', 'Il reste un voleur recherché, et heureux.', '彼は今も指名手配中の泥棒で、そして幸せだった。'],
      ['Um final irônico, sem limpeza total do nome.', 'An ironic ending, without a full cleaning of his name.', 'Un final irónico, sin limpieza total del nombre.', 'Une fin ironique, sans nettoyage complet du nom.', '皮肉な結末。名前は完全には晴れなかった。'],
    ],
  },
];

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  // O comprador de silêncios: aqui o Mercador da Madrugada aparece sempre, na praça, e é o vilão discreto.
  mercador_noturno: {
    role: 'Comprador de Silêncios', kind: 'friendly',
    dialogue: ['Psiu... Eu compro o que ninguém quer admitir que viu. E vendo o que ninguém quer admitir que comprou.', 'Sombra, nossa conversa está em aberto. Passe aqui quando o seu nome estiver mais sujo.'],
    rules: [
      { when: (c) => c.flag('nj_end_a') || c.flag('nj_end_b') || c.flag('nj_end_c'), lines: ['(A barraca está fechada. Sobrou um bilhete: "Negócio encerrado".)'] },
      { when: (c) => c.done('nj_duelo'), lines: ['Soube da lua cheia. O meu fornecedor vai precisar de um novo emprego. Eu também.'] },
      { when: (c) => c.done('nj_cassino'), lines: ['Quem anda perguntando por mim? Eu sou apenas um comerciante. Vendo o que me trazem.'] },
    ],
  },
  pipoca: {
    kind: 'friendly',
    dialogue: ['Eu guardo todos os bilhetes do Sombra numa caixinha. São todos em cursiva.', 'Esse com letra de forma eu queimei. Para ninguém achar que foi ele.'],
    rules: [
      { when: (c) => c.flag('nj_end_a') || c.flag('nj_end_b') || c.flag('nj_end_c'), lines: ['Meu doce voltou, e voltou melhor. Não vi nada. Meus olhos estavam fechados.'] },
      { when: (c) => c.done('nj_devolver'), lines: ['O doce voltou! Sem assinatura, mas com dobradura de papel que eu conheço.'] },
      { when: (c) => c.done('nj_cartazes'), lines: ['Se precisar de testemunha, eu aviso que foi um sujeito de capa comprida demais.'] },
    ],
  },
  iracema: {
    rules: [
      { when: (c) => c.flag('nj_end_b'), lines: ['Foi o menino da lã o tempo todo. Eu devia ter adivinhado pelo laço.'] },
      { when: (c) => c.flag('nj_end_a') || c.flag('nj_end_c'), lines: ['Tenho a caixa de costura de volta, e o bilhete: "Furtado de volta". Guardei.'] },
      { when: (c) => c.done('nj_cartazes'), lines: ['Você nunca levou nada de mim sem devolver dobradinho. Alguém usa o seu nome, menino.'] },
    ],
  },
  marina: {
    rules: [
      { when: (c) => c.done('nj_devolver'), lines: ['A farinha voltou para a prateleira. E eu arranquei o cartaz da porta de vez.'] },
      { when: (c) => c.done('nj_cartazes'), lines: ['Quando o Sombra levava farinha, sempre deixava o dobro de moedas. Isso não é dele.'] },
    ],
  },
  bento: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('nj_end_a') || c.flag('nj_end_b') || c.flag('nj_end_c'), lines: ['Hoje a praça dormiu em paz. Um chá para o telhado, também.'] },
      { when: (c) => c.done('nj_devolver'), lines: ['Tudo voltou ao lugar. Falta só decidir como essa história vai ser contada, rapaz.'] },
      { when: (c) => c.done('nj_cartazes'), lines: ['Ouvi dizer que o Sombra anda sumido. Se encontrar, mande lembranças e um bilhete em cursiva.'] },
    ],
  },
  rival: {
    // Aqui o `rival` continua sendo o Gadigago, caçador de recompensa.
    role: 'Caçador de Recompensa',
    dialogue: ['Aí! Cartaz novo, recompensa gorda. Se o Sombra aparecer, me chama.', 'Eu estou de olho em cada telhado desta praça.'],
    rules: [
      { when: (c) => c.flag('nj_end_a') || c.flag('nj_end_b') || c.flag('nj_end_c'), lines: ['Fui pedir desculpas ao telhado. Ele ficou quieto. Interpreto como perdão.'] },
      { when: (c) => c.done('nj_cacador'), lines: ['Tá bom, você luta limpo. Vou procurar o falso Sombra por conta própria. Sem recompensa.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly', role: 'Comandante da Legião Cinzenta',
    dialogue: ['Cumpro ordem de captura, mas não gosto de caçar quem devolve o que leva.', 'Se esbarrar em você, será um acidente de relatório.'],
    rules: [
      { when: (c) => c.flag('nj_end_a') || c.flag('nj_end_b') || c.flag('nj_end_c'), lines: ['A ordem de captura foi arquivada. Disse que não o achei. É a única mentira que me orgulha.'] },
      { when: (c) => c.done('nj_ferro'), lines: ['Não o achei. Foi o que escrevi. Continue sendo difícil de achar.'] },
    ],
  },
  orc_guard: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.done('nj_acampamento'), lines: ['As pegadas pesadas ainda estão ali, até a porta. Ninguém foge assim. Esse queria ser pego.'] },
    ],
  },
  eremita: {
    rules: [
      { when: (c) => c.done('nj_caverna'), lines: ['Quem fez barulho aqui carregava um saco e uma risada. Você nem se ouve respirar, rapaz.'] },
    ],
  },
  mestre_guilda: {
    dialogue: ['Aqui trabalho só entra por boca de quem confia. E eu confio no meu aluno mais teimoso.', 'Lembre das duas regras: só leve de quem sobra, nunca deixe assinatura.'],
    rules: [
      { when: (c) => c.done('nj_cartazes'), lines: ['Soube dos cartazes. Quebrar a segunda regra tem esse preço: alguém copia a sua assinatura.'] },
    ],
  },
  seguranca_cassino: {
    rules: [
      { when: (c) => c.done('nj_cassino'), lines: ['Se achar o jogador de capa preta, não me chame. Eu chamo o Brutus que mora aqui dentro.'] },
    ],
  },
  arquivista_sombra: {
    rules: [
      { when: (c) => c.done('nj_cassino'), lines: ['O livro está certo, mas o dono dele não gosta que eu o leia em voz alta.'] },
    ],
  },
  mago_sorte: {
    rules: [
      { when: (c) => c.done('nj_mago'), lines: ['Perdi a mágica e ganhei respeito. Dizem que é a melhor troca possível.'] },
    ],
  },
  brasa: {
    rules: [
      { when: (c) => c.done('nj_vulcao'), lines: ['A bandeja derreteu. O cabo, não: era a costura de uma senhora. Devolvi para a Iracema.'] },
    ],
  },
  alpinista: {
    rules: [
      { when: (c) => c.done('nj_gelo'), lines: ['As pegadas leves já sumiram na neve. A cópia nunca aprende a ser original.'] },
    ],
  },
  violeta: {
    rules: [
      { when: (c) => c.done('nj_trevas'), lines: ['Quem não tem sombra quer ser fantasma. Quem tem, só quer dormir.'] },
    ],
  },
  garoto_sombrio: {
    rules: [
      { when: (c) => c.done('nj_trevas'), lines: ['Ele só queria ser respeitado. Ouvi isso baixinho, no escuro.'] },
    ],
  },
  dogking: {
    rules: [
      { when: (c) => c.done('nj_rei'), lines: ['Hmpf. Você luta de frente. Ladrão não faria isso. Está livre da minha acusação.'] },
    ],
  },
  troll_trapaceiro: {
    kind: 'friendly', role: 'Trapaceiro do Cais',
    dialogue: ['Hehe. Eu só ando por aí. Quem rouba é gente sem imaginação.', 'Quer apostar? Eu aceito qualquer moeda, menos a falsa.'],
    rules: [
      { when: (c) => c.flag('nj_end_a') || c.flag('nj_end_b'), lines: ['(O Troll Face ri baixinho e some entre os caixotes do cais.)'] },
      { when: (c) => c.flag('nj_end_c'), lines: ['Eu devo uma. Não sei qual, mas devo. Hehe.'] },
      { when: (c) => c.done('nj_duelo'), lines: ['Fala baixo, tá? Eu só queria um dia de respeito. Valeu o nariz roxo.'] },
      { when: (c) => c.done('nj_mercador'), lines: ['Hehe. Você veio sozinho. Gosto de quem entende bilhete.'] },
    ],
  },
};

export const NINJA_CAMPAIGN: CampaignDef = {
  id: 'ninja',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: NINJA_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: ['mercador_noturno'],
  extraPlacements: [{ npcId: 'troll_trapaceiro', x: NINJA_MOON_SPOT.x, y: NINJA_MOON_SPOT.y, afterMission: 'nj_mercador' }],
  summary: [
    'O Sombra Ladra-Memes rouba de quem sobra para devolver a quem falta, e vive nos telhados da praça. Quando cartazes de PROCURADO com o seu rosto aparecem por roubos que ele não cometeu, o Ninja precisa limpar o nome sem quebrar o único código que o sustenta: nunca ferir quem não pode se defender. Das caixas de costura ao cassino, do vulcão às Trevas, ele segue pegadas falsas até a lua cheia, onde é hora de máscara contra máscara.',
    'The Shadow Meme-Thief steals from those who have plenty to give back to those who lack, and lives on the rooftops of the square. When WANTED posters with his face show up for thefts he never committed, the Ninja must clear his name without breaking the only code that holds him up: never hurt those who cannot defend themselves. From sewing boxes to the casino, from the volcano to the Dark Isle, he follows false footprints until the full moon, where it is mask against mask.',
    'El Ladrón de Memes sombrío roba a quien le sobra para devolver a quien le falta, y vive en los tejados de la plaza. Cuando aparecen carteles de SE BUSCA con su rostro por robos que no cometió, el Ninja debe limpiar su nombre sin romper el único código que lo sostiene: nunca herir a quien no puede defenderse. De las cajas de costura al casino, del volcán a las Tinieblas, sigue huellas falsas hasta la luna llena, donde es hora de máscara contra máscara.',
    'Le Voleur de Mèmes de l’ombre prend à ceux qui ont trop pour rendre à ceux qui manquent, et vit sur les toits de la place. Quand des affiches RECHERCHÉ avec son visage apparaissent pour des vols qu’il n’a pas commis, le Ninja doit blanchir son nom sans briser le seul code qui le tient debout : ne jamais blesser ceux qui ne peuvent pas se défendre. Des boîtes à couture au casino, du volcan aux Ténèbres, il suit de fausses empreintes jusqu’à la pleine lune, où c’est masque contre masque.',
    '影のミーム泥棒は、余っている者から盗み、足りない者に返す。広場の屋根の上で暮らしている。やってもいない盗みで自分の顔の手配書が貼られたとき、ニンジャは唯一の掟、「身を守れない者を決して傷つけない」を破らずに、汚された名前を取り戻さなければならない。裁縫箱からカジノ、火山から暗黒の島へ、偽の足跡をたどり、満月の下で仮面と仮面が向き合う。',
  ],
  tagline: ['Sombra que Não Roubou', 'The Shadow Who Did Not Steal', 'La Sombra que No Robó', 'L’Ombre qui n’a pas volé', '盗んでいない影'],
};
