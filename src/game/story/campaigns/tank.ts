import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { TANK_CUTSCENES } from './tankCutscenes';

/**
 * CAMPANHA DO TANK: "O Guardião que Saiu do Posto". 16 missões principais em 6 atos, uma escolha final (2 finais) e 3 secretas.
 * Decisões fixas: o jogador começa no posto, perto do Vulcão (1866, 360); o Tank original do mundo (`tank_vulcao`) vira a Sentinela
 * que fica no posto; o trono do vulcão é do Sahur Evil (NPC `rei_dourado` com o sprite dele); o Dragão de Gelo é o `rocha`; o Dragão
 * Sombrio, coberto de cinza, é o `garoto_sombrio` das Trevas; o antagonista é o `apagao` (NPC novo de npcs.ts, só aparece aqui).
 * Os finais dependem da escolha depois do duelo: ouvir o Dragão Sombrio (A) ou apagar o Apagão pela força (B).
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · O Posto';
const A2 = 'Ato 2 · A Primeira Travessia';
const A3 = 'Ato 3 · Ordens e Latidos';
const A4 = 'Ato 4 · O Frio que Queima';
const A5 = 'Ato 5 · Onde a Luz Termina';
const A6 = 'Ato 6 · O Último Turno';
const SEC = 'Segredos do Tank';

/** O Tank acorda aqui, ao lado do posto (andável, conferido no mapa). */
export const TANK_SPAWN = { x: 1866, y: 360 };
/** Cais do Vulcão (mesmo ponto do Troll Face do cais, andável). */
export const TANK_DOCK = { x: 1536, y: 272 };
/** Onde o Apagão espera junto da Chama-Mãe, e onde o Dragão Sombrio aparece depois do duelo (andáveis, conferidos). */
export const TANK_APAGAO_SPOT = { x: 1898, y: 336 };
export const TANK_DRAGON_SPOT = { x: 1874, y: 336 };

const MISSIONS: MissionDef[] = [
  {
    id: 'tk_posto', title: 'Sem Incidentes', hint: 'A forja do Brasa esfriou de manhã. Entre na forja, fale com o Brasa e com o Espinho.', type: 'quest', chapter: A1, reward: { coins: 30, items: { bread: 2 }, xp: 80 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'fire_house_1', hint: 'Entre na forja do Brasa, perto da lava.' },
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, na forja.', lines: ['Tank! Amigo! A Chama-Mãe esfriou. A forja amanheceu fria pela primeira vez em cem anos.', 'Olha o chão lá fora: uma trilha de cinza fria. Ela sai do vulcão e entra no mar.'] },
        { kind: 'talk', npcId: 'espinho', hint: 'Fale com o Espinho, perto do posto.', lines: ['Fiz uma ronda nas rochas. A trilha é fina, reta e fria. Quem passou por aqui sabia exatamente onde pisar.', 'Você pode seguir, Tank. Eu fico de olho no vulcão. Espinho de verdade nunca dorme.'] },
      ],
    },
  },
  {
    id: 'tk_trono', title: 'O Trono Emprestado', hint: 'O Sahur Evil acha que o trono do vulcão está livre e se sentou nele. Fale com ele, perto do posto.', type: 'battle', chapter: A1, requires: ['tk_posto'],
    objective: { kind: 'battle', giver: 'rei_dourado', opponent: 'sahur_evil', stageKey: 'stage_4', reward: 90, offerTitleKey: 'quest_tk_trono_offer' },
    dialogue: {
      unstarted: ['Ouvi dizer que o guardião vai sair. Eu só vim ver se o trono era confortável. É um pouco duro.', 'Se você vai embora, alguém tem que se sentar. Luta comigo: quem ganhar decide quem fica.'],
      active: ['Calor, Tank! Vem tirar o dono do banco.'],
      completed: ['Sentei uma vez. Uma vez só. Pode ir, eu cuido de não sentar de novo.'],
    },
  },
  {
    id: 'tk_sentinela', title: 'Quem Fica no Posto', hint: 'Antes de sair, passe o posto a alguém. Fale com a Sentinela e vá até o cais do vulcão.', type: 'quest', chapter: A1, requires: ['tk_trono'], reward: { coins: 40, xp: 120 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Fale com a Sentinela, no posto do vulcão.', lines: ['Tank. Dever é ficar. Eu fico. Você vai.', 'Leve o diário. Anotei: "Saída autorizada. Retorno previsto." Ninguém nunca escreveu isso nele.'] },
        { kind: 'reach', x: TANK_DOCK.x, y: TANK_DOCK.y, r: 10, hint: 'Siga até o cais do vulcão. Pela primeira vez, o posto fica para trás.' },
      ],
    },
  },
  {
    id: 'tk_barco', title: 'Primeira Travessia', hint: 'Aprenda a usar o barco com o Barqueiro e ouça o Troll Face, que vende passeios no cais.', type: 'quest', chapter: A2, requires: ['tk_sentinela'], reward: { coins: 50, xp: 140 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'barqueiro', hint: 'Fale com o Barqueiro, no cais do vulcão.', lines: ['Primeira vez num barco? Fique sentado, não pise na água e nunca pergunte "falta muito".', 'Conforme você anda de barco, a água deixa de ser uma parede e vira uma estrada. Eu cobro a passagem, mas é justa.'] },
        { kind: 'talk', npcId: 'troll_trapaceiro', hint: 'Fale com o Troll Face, que vende ingressos no cais.', lines: ['Um ingresso de passeio, grandão! Vista para o mar, cadeira de madeira e uma história para contar.', 'Ah, você não quer passeio. Quer atravessar sem pagar. Hehe. Isso eu vendo mais caro.'] },
      ],
    },
  },
  {
    id: 'tk_ingresso', title: 'O Ingresso do Troll', hint: 'O Troll Face não aceita "negativo" como resposta. Resolva com um duelo.', type: 'battle', chapter: A2, requires: ['tk_barco'], reward: { flag: 'isl_open_vulcao' },
    objective: { kind: 'battle', giver: 'troll_trapaceiro', opponent: 'troll_face', stageKey: 'stage_11', reward: 100, offerTitleKey: 'quest_tk_ingresso_offer' },
    dialogue: {
      unstarted: ['Você leva tudo ao pé da letra, né? Então vamos ao pé da letra: o contrato diz que você luta comigo antes de embarcar.', 'Que contrato? O que eu acabei de escrever na areia. Hehe.'],
      active: ['Vamos, grandão. Rápido, que o barco não espera.'],
      completed: ['Perdi o ingresso e o contrato. Pelo menos o senhor leu as letras miúdas. Boa viagem.'],
    },
  },
  {
    id: 'tk_ilha', title: 'A Ilha dos Latidos', hint: 'A trilha de cinza fria cruza o mar. Pegue o barco para a Ilha dos Cães.', type: 'discover', chapter: A3, requires: ['tk_ingresso'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'dogisland' },
  },
  {
    id: 'tk_conversa', title: 'Aprender a Conversar', hint: 'O Gadigago, na praça da Ilha Principal, jura que ensina qualquer um a conversar. Fale com ele.', type: 'battle', chapter: A3, requires: ['tk_ilha'],
    objective: { kind: 'battle', giver: 'rival', opponent: 'gadigago', stageKey: 'stage_1', reward: 110, offerTitleKey: 'quest_tk_conversa_offer' },
    dialogue: {
      unstarted: ['Tank! Dizem que você só fala em ordem. Eu ensino. Conversa é como luta: um fala, outro responde.', 'Regra um: se alguém diz "ponha fogo na conversa", é figura de linguagem. Não precisa de fósforo.'],
      active: ['Conversa de verdade: ataque, resposta, ataque. Vem!'],
      completed: ['Você respondeu "negativo" para tudo, mas com sentimento. Para mim já conta como bate-papo.'],
    },
  },
  {
    id: 'tk_alistar', title: 'Negativo, Capitão', hint: 'O Capitão Ferro, no acampamento da Legião, quer te alistar. Responda do seu jeito.', type: 'quest', chapter: A3, requires: ['tk_conversa'], reward: { coins: 60, xp: 160, flag: 'isl_open_gelo' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'reach', x: 400, y: 1338, r: 14, hint: 'Pegue o barco e vá ao acampamento da Legião Cinzenta.' },
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Fale com o Capitão Ferro, no portão do acampamento.', lines: ['Um guardião que já sabe ficar de pé! A Legião precisa de gente assim. Alista-se, soldado?', 'Negativo? Negativo é resposta firme. Anotei como "pensando no assunto". O frio do norte tem algo a ver com a sua trilha, Tank.'] },
      ],
    },
  },
  {
    id: 'tk_gelo', title: 'O Frio do Norte', hint: 'A trilha de cinza fria agora vira geada. Pegue o barco para a Ilha Gelada.', type: 'discover', chapter: A4, requires: ['tk_alistar'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'gelo' },
  },
  {
    id: 'tk_frio', title: 'O Mesmo Vazio', hint: 'A Helga, a alpinista, e o Dragão de Gelo, na montanha, sentem o frio estranho. Ouça os dois.', type: 'quest', chapter: A4, requires: ['tk_gelo'], reward: { coins: 70, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'alpinista', hint: 'Fale com a Helga, ao pé do penhasco gelado.', lines: ['Tank! Do vulcão até aqui? A geada ficou torta: onde antes era fria, agora é fria e vazia.', 'Suba até o Dragão de Gelo. Ele sente o mesmo vazio, e não sabe de onde vem.'] },
        { kind: 'talk', npcId: 'rocha', hint: 'Suba até o Dragão de Gelo, na montanha.', lines: ['O frio e o calor são um par, guardião. Quando um some, o outro dói. Eu sinto no peito um buraco do tamanho da sua chama.', 'Há um ladrão que não rouba coisas: rouba calor. Ele deixa essa cinza fria para trás. O nome dele é Apagão.'] },
      ],
    },
  },
  {
    id: 'tk_equilibrio', title: 'Frio Contra Calor', hint: 'O Dragão de Gelo quer saber se o seu calor ainda segura o frio dele. Aceite o duelo.', type: 'battle', chapter: A4, requires: ['tk_frio'], reward: { flag: 'isl_open_trevas' },
    objective: { kind: 'battle', giver: 'rocha', opponent: 'ice_dragon', stageKey: 'stage_5', reward: 140, offerTitleKey: 'quest_tk_equilibrio_offer' },
    dialogue: {
      unstarted: ['Antes de seguir, guardião, deixe eu medir. Se o seu calor perdeu a firmeza, o Apagão vai te apagar sem esforço.', 'Pele de rocha contra gelo antigo. Em guarda.'],
      active: ['Calor contra frio. Sem pressa: o equilíbrio demora.'],
      completed: ['Firme como rocha, mesmo longe do posto. A trilha continua nas Trevas. Boa sorte, guardião.'],
    },
  },
  {
    id: 'tk_trevas', title: 'Onde a Luz Termina', hint: 'A cinza fria termina na Ilha das Trevas. Pegue o barco.', type: 'discover', chapter: A5, requires: ['tk_equilibrio'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'trevas' },
  },
  {
    id: 'tk_sombrio', title: 'O Dragão Coberto de Cinza', hint: 'Fale com a Violeta, limpe 5 monstros da trilha e encontre o Dragão Sombrio, nas Trevas.', type: 'quest', chapter: A5, requires: ['tk_trevas'], reward: { coins: 90, items: { chili: 1 }, xp: 240 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'violeta', hint: 'Fale com a Violeta, no canto das Trevas.', lines: ['Tank? O guardião do vulcão, longe de casa? A cinza fria passou por aqui, e levou a luz da toca do Dragão Sombrio.', 'Ele está coberto dela, envergonhado. Limpe a trilha dos bichos que a seguem, e depois fale com ele.'] },
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros para limpar a trilha de cinza.' },
        { kind: 'talk', npcId: 'garoto_sombrio', hint: 'Fale com o Dragão Sombrio, coberto de cinza.', lines: ['(O dragão tosse uma nuvem de cinza.) Eu estava ocupado. Não sei por quê. Alguém me mandou ficar, e eu fiquei.', 'Era o Apagão. Ele me enfeitiçou para eu esconder a trilha dele, e agora está voltando ao seu vulcão. Vá, guardião. Por favor.'] },
      ],
    },
  },
  {
    id: 'tk_volta', title: 'Volta ao Posto', hint: 'O Apagão vai atrás da Chama-Mãe. Volte ao posto do vulcão e fale com a Sentinela.', type: 'quest', chapter: A6, requires: ['tk_sombrio'], reward: { coins: 80, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'reach', x: TANK_SPAWN.x, y: TANK_SPAWN.y, r: 10, hint: 'Pegue o barco de volta e chegue ao posto do vulcão.' },
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Fale com a Sentinela, no posto.', lines: ['Tank. Voltou antes do previsto. Sem incidentes, exceto um: um vulto parado diante da forja.', 'Ele não ataca. Ele apaga. A chama já está do tamanho de uma vela.'] },
      ],
    },
  },
  {
    id: 'tk_ultimo', title: 'O Último Turno', hint: 'O Apagão está diante da forja, com a Chama-Mãe quase apagada. Fale com ele.', type: 'battle', chapter: A6, requires: ['tk_volta'],
    objective: { kind: 'battle', giver: 'apagao', opponent: 'ice_dragon', stageKey: 'stage_4', reward: 220, offerTitleKey: 'quest_tk_ultimo_offer' },
    dialogue: {
      unstarted: ['Todo posto acaba. Eu só chego primeiro. Você guardou a chama por cem anos e não percebeu que ela sempre quis descansar.', 'Fique, guardião. Ou lute. Dos dois jeitos, o turno acaba.'],
      active: ['O seu turno acaba agora, guardião.'],
      completed: ['(O Apagão recua, cinza e fumaça no ar.) Você aguentou o meu frio. Ninguém antes aguentou.'],
    },
  },
  {
    id: 'tk_final', title: FINAL_TITLE, hint: 'O Apagão recua para dentro da cinza, e o Dragão Sombrio chega ao posto. Fale com ele e decida como termina o turno.', type: 'quest', chapter: A6, final: true, requires: ['tk_ultimo'],
    objective: { kind: 'flag', flag: 'tk_choice_done' },
  },
  // ---- SECRETAS (opcionais: aparecem como "???" até serem descobertas e não são exigidas para o final)
  {
    id: 'tk_sec_pergunta', title: 'Quanto Falta?', hint: 'O Cara Tranquilo, perto do posto, quer perguntar uma coisa que ninguém nunca perguntou ao Tank.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['tk_posto'], discover: { talk: 'cara_tranquilo' }, reward: { coins: 90, xp: 230, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 6, hint: 'Chegue ao nível 6 para aguentar a pergunta.' },
        { kind: 'talk', npcId: 'cara_tranquilo', hint: 'Volte ao Cara Tranquilo, perto do posto.', lines: ['Tank, tranquilo? Posso fazer a pergunta proibida? Quanto falta para o fim do turno?', 'Você não respondeu. Esse é o segredo do posto: ninguém conta os minutos, só os dias. "Sem incidentes."'] },
      ],
    },
  },
  {
    id: 'tk_sec_lustre', title: 'O Lustre da Forja', hint: 'A Marina, da loja da praça, guarda o lustre de uma forja esquecida. Fale com ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['tk_barco'], discover: { talk: 'marina' }, reward: { coins: 120, xp: 280, items: { potion_guard: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 6, hint: 'Derrote 6 monstros para limpar a estrada até a loja.' },
        { kind: 'talk', npcId: 'marina', hint: 'Volte à Marina, na loja da praça.', lines: ['Tank! Um guarda de vulcão na minha loja. Aqui está o lustre, que o Brasa me pediu para guardar: "para quando a Chama-Mãe voltar".', 'Ele escreveu uma carta junto: "Se o Tank ler, a forja está esperando por ele. Não por ordem. Por amizade."'] },
      ],
    },
  },
  {
    id: 'tk_sec_osso', title: 'A Ordem do Gato', hint: 'O Gato Bocão, no acampamento, gritou a noite toda. Leve um agrado a ele, com a ajuda do Capitão.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['tk_alistar'], discover: { talk: 'gato_bocao' }, reward: { coins: 150, xp: 340, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Peça ao Capitão Ferro uma coxa de frango para o Gato Bocão.', give: { drumstick: 1 }, lines: ['Uma coxa para o gato? Eu daria uma ordem, mas ele não obedece a ordens. Obedece a coxas. Tome.', 'Diga a ele que é "ração de reserva". Ele aceita tudo que tem nome oficial.'] },
        { kind: 'talk', npcId: 'gato_bocao', hint: 'Entregue a coxa ao Gato Bocão.', take: { drumstick: 1 }, lines: ['AAAAAH! (ele pega a coxa, olha o Tank, e fica em posição de sentido por um segundo)', 'Ele larga uma moeda no seu pé: "pagamento do guarda da porta". Nunca ninguém o guardou tão bem.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'tk_final',
    npcId: 'dragao_colecionador',
    afterMission: 'tk_ultimo',
    intro: [
      '*O Apagão se desfaz em cinza fria. O Dragão Sombrio chega ao posto, ainda coberto de poeira, e se coloca entre vocês e o vulto que recua.*',
      'Guardião. Ele ainda está em mim, preso na minha sombra. Se você bater de novo com tudo, ele some, mas eu me apago junto.',
      'O que o Tank faz: ouve um dragão que só estava ocupado, ou termina o turno do jeito que um guardião aprendeu?',
    ],
    options: [
      { id: 'ouvir', label: 'Baixar a guarda, ouvir o Dragão Sombrio e deixar o Apagão se desfazer sem ferir ninguém.', lines: ['"Dever não é lugar. É promessa", diz o Tank, e baixa a guarda. O dragão respira fundo, a cinza se solta dele em uma nuvem, e a Chama-Mãe sobe da forja.'], flags: ['tk_end_a', 'tk_choice_done'], xp: 260 },
      { id: 'forca', label: 'Apagar o Apagão pela força, sem ouvir ninguém.', lines: ['O Tank bate com tudo, uma vez só. O Apagão some, a chama volta, mas o dragão cai de lado, sem luz. O Tank o carrega para o posto, em silêncio.'], flags: ['tk_end_b', 'tk_choice_done'], xp: 140 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'tk_end_a', flag: 'tk_end_a', kind: 'union', cutsceneId: 'tk_end_a',
    title: ['A CHAMA QUE VOLTOU', 'THE FLAME THAT RETURNED', 'LA LLAMA QUE VOLVIÓ', 'LA FLAMME QUI EST REVENUE', '帰ってきた炎'],
    lines: [
      ['O Tank baixou a guarda, ouviu o dragão e o Apagão se desfez sem ferir ninguém.', 'Tank lowered his guard, listened to the dragon and the Void dissolved without hurting anyone.', 'Tank bajó la guardia, escuchó al dragón y el Apagón se deshizo sin herir a nadie.', 'Tank a baissé sa garde, a écouté le dragon et le Néant s’est dissous sans blesser personne.', 'タンクは構えを解いてドラゴンの話を聞き、アパゴンは誰も傷つけずに消えていった。'],
      ['A Chama-Mãe subiu da forja e encheu o vulcão de luz laranja. O Brasa chorou de fumaça e o Espinho aplaudiu com os espinhos.', 'The Mother Flame rose from the forge and filled the volcano with orange light. Brasa cried smoke and Espinho applauded with his spikes.', 'La Llama Madre subió de la forja y llenó el volcán de luz naranja. Brasa lloró humo y Espinho aplaudió con sus espinas.', 'La Flamme-Mère est montée de la forge et a rempli le volcan de lumière orange. Brasa a pleuré de la fumée et Espinho a applaudi avec ses épines.', '母なる炎が鍛冶場から立ち上り、火山をオレンジ色の光で満たした。ブラザは煙の涙を流し、エスピーニョは棘で拍手した。'],
      ['O Dragão Sombrio acordou sem a capa de cinza, tossindo, e o Sahur Evil entregou o trono: "Sentei. Uma vez. Perdoado."', 'The Shadow Dragon woke without the ash cloak, coughing, and Sahur Evil gave up the throne: "I sat. Once. Forgiven."', 'El Dragón Sombrío despertó sin la capa de ceniza, tosiendo, y Sahur Evil entregó el trono: "Me senté. Una vez. Perdonado."', 'Le Dragon des Ombres s’est réveillé sans sa cape de cendre, en toussant, et Sahur Evil a rendu le trône : « Je me suis assis. Une fois. Pardonné. »', '影のドラゴンは灰のマントなしで咳をしながら目を覚まし、サフール・イービルは玉座を返した。「座った。一度だけ。許された」。'],
      ['No diário do posto, o Tank escreveu: "Saí. Voltei. Sem incidentes."', 'In the post journal, Tank wrote: "Left. Returned. No incidents."', 'En el diario del puesto, Tank escribió: "Salí. Volví. Sin incidentes."', 'Dans le journal du poste, Tank a écrit : « Parti. Revenu. Sans incident. »', '持ち場の日誌に、タンクは書いた。「出た。戻った。異常なし」。'],
      ['"Dever não é lugar. É promessa. Promessas viajam."', '"Duty is not a place. It is a promise. Promises travel."', '"El deber no es un lugar. Es una promesa. Las promesas viajan."', '« Le devoir n’est pas un lieu. C’est une promesse. Les promesses voyagent. »', '「務めとは場所ではなく、約束だ。約束は旅をする」。'],
    ],
  },
  {
    id: 'tk_end_b', flag: 'tk_end_b', kind: 'glory', cutsceneId: 'tk_end_b',
    title: ['O POSTO ESQUECIDO', 'THE FORGOTTEN POST', 'EL PUESTO OLVIDADO', 'LE POSTE OUBLIÉ', '忘れられた持ち場'],
    lines: [
      ['O Tank apagou o Apagão pela força, com um golpe só, sem ouvir o Dragão Sombrio.', 'Tank put out the Void by force, with a single blow, without listening to the Shadow Dragon.', 'Tank apagó al Apagón por la fuerza, con un solo golpe, sin escuchar al Dragón Sombrío.', 'Tank a éteint le Néant par la force, d’un seul coup, sans écouter le Dragon des Ombres.', 'タンクは一撃で力ずくにアパゴンを消し去り、影のドラゴンの話は聞かなかった。'],
      ['A Chama-Mãe voltou, mas o dragão, ferido, perdeu a luz que o sustentava.', 'The Mother Flame returned, but the wounded dragon lost the light that sustained him.', 'La Llama Madre volvió, pero el dragón, herido, perdió la luz que lo sostenía.', 'La Flamme-Mère est revenue, mais le dragon, blessé, a perdu la lumière qui le soutenait.', '母なる炎は戻ったが、傷ついたドラゴンは自分を支えていた光を失った。'],
      ['O Tank o carregou até o posto e passou a vigiá-lo por dever.', 'Tank carried him to the post and began watching over him out of duty.', 'Tank lo cargó hasta el puesto y empezó a vigilarlo por deber.', 'Tank l’a porté jusqu’au poste et s’est mis à veiller sur lui par devoir.', 'タンクは彼を持ち場まで運び、務めとして見守り始めた。'],
      ['O vulcão tem um guarda e um doente. No diário: "Incidente: um dragão."', 'The volcano has a guard and a patient. In the journal: "Incident: a dragon."', 'El volcán tiene un guardia y un enfermo. En el diario: "Incidente: un dragón."', 'Le volcan a un gardien et un malade. Dans le journal : « Incident : un dragon. »', '火山には番人と病人がいる。日誌には「異常：ドラゴン一頭」とある。'],
      ['Um final de peso e responsabilidade: o dever agora tem nome e febre.', 'An ending of weight and responsibility: duty now has a name and a fever.', 'Un final de peso y responsabilidad: el deber ahora tiene nombre y fiebre.', 'Une fin de poids et de responsabilité : le devoir a désormais un nom et de la fièvre.', '重みと責任の結末。務めには今や名前と熱がある。'],
    ],
  },
];

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  // O Tank original do mundo vira a Sentinela que fica no posto (o Tank é o jogador).
  tank_vulcao: {
    name: 'Sentinela', role: 'Guarda do Posto', fighterSprite: 'orc', kind: 'friendly',
    dialogue: ['Dever é ficar. Eu fico. Sem incidentes.', 'O diário está em dia. Uma linha por dia, como manda o regulamento.'],
    rules: [
      { when: (c) => c.flag('tk_end_a'), lines: ['O posto está de pé, o vulcão aceso e o Tank de volta. Hoje vou escrever duas linhas no diário.'] },
      { when: (c) => c.flag('tk_end_b'), lines: ['O vulcão tem um guarda e um doente. Os dois estão sem incidentes. O diário tem uma linha nova hoje.'] },
      { when: (c) => c.done('tk_sentinela'), lines: ['Fique tranquilo, Tank. O posto está de pé. Vá resolver o que tem que resolver.'] },
    ],
  },
  brasa: {
    dialogue: ['Amigo, a forja amanheceu fria. Eu continuo martelando, por teimosia.', 'Quando a Chama-Mãe voltar, eu faço algo bacana para você. Prometo.'],
    rules: [
      { when: (c) => c.flag('tk_end_a'), lines: ['A chama voltou! Eu chorei fumaça por uma hora. Tank, você vai ganhar o presente mais bonito que eu já forjei.'] },
      { when: (c) => c.flag('tk_end_b'), lines: ['A forja acendeu, mas o clima está pesado. Fiz uma cama de palha para o dragão. Foi o que eu soube fazer.'] },
      { when: (c) => c.done('tk_posto'), lines: ['Siga a trilha, Tank. Eu mantenho o fogo da brasa e as esperanças.'] },
    ],
  },
  espinho: {
    // Aqui o Espinho continua sendo o aliado do deserto.
    rules: [
      { when: (c) => c.flag('tk_end_a'), lines: ['Aplaudi com os espinhos e furei três pessoas. Foi uma festa e tanto.'] },
      { when: (c) => c.done('tk_posto'), lines: ['Vá, Tank. Espinho de verdade nunca dorme. Eu olho o vulcão.'] },
    ],
  },
  rei_dourado: {
    name: 'Sahur Evil', role: 'Pretendente ao Trono do Vulcão', fighterSprite: 'sahur_evil', kind: 'enemy',
    dialogue: ['O trono do vulcão está livre? Eu sento só para testar.', 'Vigiar é entediante. Sentar é bem melhor.'],
    rules: [
      { when: (c) => c.flag('tk_end_a'), lines: ['Sentei uma vez. Uma vez só. O Tank perdoou, e eu ainda estou surpreso.'] },
      { when: (c) => c.done('tk_trono'), lines: ['O trono é do posto. Eu só venho olhar. De longe.'] },
    ],
  },
  barqueiro: {
    rules: [
      { when: (c) => c.done('tk_barco'), lines: ['A água é uma estrada, grandão. Só não pergunte se falta muito.'] },
    ],
  },
  troll_trapaceiro: {
    rules: [
      { when: (c) => c.done('tk_ingresso'), lines: ['Leu as letras miúdas e ainda me venceu. Vou vender "ingressos negativos" para você, só de brincadeira.'] },
    ],
  },
  rival: {
    // Aqui o `rival` continua sendo o Gadigago.
    dialogue: ['Aí, cheguei primeiro de novo!', 'Vim treinar na praça. Se quer lutar, é só falar.'],
    rules: [
      { when: (c) => c.done('tk_conversa'), lines: ['O Tank respondeu "negativo" com sentimento. Eu vou colocar isso nas minhas lições.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.done('tk_alistar'), lines: ['O Tank disse "negativo", e eu anotei como "pensando no assunto". A Legião espera.'] },
    ],
  },
  alpinista: {
    rules: [
      { when: (c) => c.done('tk_frio'), lines: ['Cuidado, Tank. A geada ficou torta, e eu odeio quando o gelo faz isso.'] },
    ],
  },
  // O Dragão de Gelo, na Ilha Gelada, sente o mesmo vazio do vulcão.
  rocha: {
    name: 'Dragão de Gelo', role: 'Guardião do Norte', fighterSprite: 'ice_dragon', kind: 'friendly',
    dialogue: ['Eu sinto o frio vazio, guardião. É como se alguém tivesse roubado o calor do mundo.', 'Você e eu somos o mesmo problema visto de lados opostos.'],
    rules: [
      { when: (c) => c.flag('tk_end_a') || c.flag('tk_end_b'), lines: ['O vazio passou. Eu sinto o seu calor daqui, guardião. É como uma boa lareira.'] },
      { when: (c) => c.done('tk_equilibrio'), lines: ['Firme como rocha, mesmo longe do posto. Vá às Trevas. A trilha termina lá.'] },
    ],
  },
  violeta: {
    rules: [
      { when: (c) => c.done('tk_sombrio'), lines: ['Ele está melhor, Tank. A cinza saiu do dragão como poeira de tapete velho.'] },
    ],
  },
  // O Dragão Sombrio, nas Trevas, coberto de cinza fria e envergonhado.
  garoto_sombrio: {
    name: 'Dragão Sombrio', role: 'Coberto de Cinza', fighterSprite: 'shadow_dragon', kind: 'friendly',
    dialogue: ['(O dragão tosse uma nuvem de cinza.) Desculpe. Eu estava ocupado.', 'Não sei por que fiquei. Alguém mandou, e eu obedeci.'],
    rules: [
      { when: (c) => c.flag('tk_end_a') || c.flag('tk_end_b'), lines: ['(O dragão acena para o Tank, sem a capa de cinza.) Obrigado por vir.'] },
      { when: (c) => c.done('tk_sombrio'), lines: ['Vá ao vulcão, guardião. O Apagão vai atrás da Chama-Mãe.'] },
    ],
  },
  corvao: {
    rules: [
      { when: (c) => c.done('tk_trevas'), lines: ['Crá! Ouvi o dragão tossir a noite inteira. Era um som triste, de quem foi enganado.'] },
    ],
  },
  cara_tranquilo: {
    rules: [
      { when: (c) => c.flag('tk_end_a') || c.flag('tk_end_b'), lines: ['Tranquilo, Tank. Quanto falta? Já faltou. Agora é só viver o turno seguinte.'] },
    ],
  },
  gato_bocao: {
    rules: [
      { when: (c) => c.done('tk_sec_osso'), lines: ['AAAAAH! (ele bate continência com a pata, e logo desmancha a pose)'] },
    ],
  },
  marina: {
    rules: [
      { when: (c) => c.done('tk_sec_lustre'), lines: ['Tank, o lustre vai bem na forja do Brasa. Diga a ele que eu mandei beijo.'] },
    ],
  },
  // O Apagão: antagonista que rouba calor (NPC novo de npcs.ts, só existe nesta campanha).
  apagao: {
    rules: [
      { when: (c) => c.done('tk_ultimo'), lines: ['(O vulto recua para dentro da cinza fria, sem pressa e sem palavras.)'] },
    ],
  },
  dragao_colecionador: {
    // Aqui o antigo "Colecionador de Brilhos" é o Dragão Sombrio que chega ao posto depois do duelo.
    dialogue: ['Guardião. Eu cheguei até o seu posto, mesmo coberto de poeira.', 'Se você me ouvir, o Apagão se desfaz. Se não, ele leva a minha luz junto.'],
    rules: [
      { when: (c) => c.flag('tk_end_b'), lines: ['(O dragão respira baixo, deitado na palha do posto, sem luz nos olhos.)'] },
      { when: (c) => c.flag('tk_end_a'), lines: ['Eu ouvi o fogo voltar. É o som mais bonito do mundo.'] },
    ],
  },
};

export const TANK_CAMPAIGN: CampaignDef = {
  id: 'tank',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: TANK_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [
    { npcId: 'apagao', x: TANK_APAGAO_SPOT.x, y: TANK_APAGAO_SPOT.y, afterMission: 'tk_volta', hideAfterMission: 'tk_ultimo' },
    { npcId: 'dragao_colecionador', x: TANK_DRAGON_SPOT.x, y: TANK_DRAGON_SPOT.y, afterMission: 'tk_ultimo' },
  ],
  summary: [
    'O Tank nunca saiu do Vulcão: dever é ficar. Quando a Chama-Mãe esfria, a única pista é uma trilha de cinza fria que cruza o mar. Pela primeira vez, proteger o posto significa abandoná-lo. Ele aprende a usar um barco, a conversar com o Gadigago, a responder "negativo" ao Capitão Ferro e a sentir o mesmo vazio do Dragão de Gelo. O rastro leva às Trevas, onde o Dragão Sombrio, coberto de cinza, foi enfeitiçado pelo Apagão, o ladrão de calor. De volta ao vulcão, o duelo final decide: ouvir o dragão ou apagar o Apagão pela força. Dois finais.',
    'Tank never left the Volcano: duty is to stay. When the Mother Flame goes cold, the only clue is a trail of cold ash crossing the sea. For the first time, protecting the post means leaving it. He learns to ride a boat, to talk with Gadigago, to answer "negative" to Captain Ferro and to feel the same emptiness as the Ice Dragon. The trail leads to the Dark Isle, where the Shadow Dragon, covered in ash, was bewitched by the Void, the thief of heat. Back at the volcano, the final duel decides: listen to the dragon or put out the Void by force. Two endings.',
    'Tank nunca salió del Volcán: el deber es quedarse. Cuando la Llama Madre se enfría, la única pista es un rastro de ceniza fría que cruza el mar. Por primera vez, proteger el puesto significa abandonarlo. Aprende a usar un barco, a conversar con Gadigago, a responder "negativo" al Capitán Ferro y a sentir el mismo vacío que el Dragón de Hielo. El rastro lleva a las Tinieblas, donde el Dragón Sombrío, cubierto de ceniza, fue hechizado por el Apagón, el ladrón de calor. De vuelta en el volcán, el duelo final decide: escuchar al dragón o apagar al Apagón por la fuerza. Dos finales.',
    'Tank n’a jamais quitté le Volcan : le devoir est de rester. Quand la Flamme-Mère refroidit, le seul indice est une traînée de cendre froide qui traverse la mer. Pour la première fois, protéger le poste signifie l’abandonner. Il apprend à prendre un bateau, à discuter avec Gadigago, à répondre « négatif » au Capitaine Ferro et à ressentir le même vide que le Dragon de Glace. La piste mène à l’Île des Ténèbres, où le Dragon des Ombres, couvert de cendre, a été ensorcelé par le Néant, le voleur de chaleur. De retour au volcan, le duel final tranche : écouter le dragon ou éteindre le Néant par la force. Deux fins.',
    'タンクは火山から一歩も出たことがない。務めとは、そこにいること。母なる炎が冷えたとき、唯一の手がかりは海を越えて続く冷たい灰の道だった。持ち場を守るために、初めて持ち場を離れる。船の乗り方、ガディガゴとの会話、フェロ隊長への「否定」の返事、氷のドラゴンと同じ空虚さを知っていく。道は闇の島へ続き、灰をかぶった影のドラゴンが熱を盗むアパゴンに操られていたと分かる。火山へ戻った最後の決闘で決める。ドラゴンの話を聞くか、力ずくでアパゴンを消すか。エンディングは二つ。',
  ],
  tagline: ['O Guardião que Saiu do Posto', 'The Guardian Who Left the Post', 'El Guardián que Dejó el Puesto', 'Le Gardien qui a Quitté le Poste', '持ち場を離れた番人'],
};
