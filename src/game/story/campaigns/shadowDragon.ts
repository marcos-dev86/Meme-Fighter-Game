import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { SHADOW_DRAGON_CUTSCENES } from './shadowDragonCutscenes';

/**
 * CAMPANHA DO DRAGÃO SOMBRIO: "O Vilão Sem Convite". 15 missões principais em 6 atos, a missão final e 3 secretas, com 4 finais.
 * Decisões fixas: o dragão quer ser convidado para a Festa da praça; para conseguir, precisa parar a Sombra Maior que escurece as
 * ilhas em nome dele, e o contratante é o Encapuzado Misterioso (o Mystic, que o culpou por tudo). Começa no salão do trono, na
 * Ilha das Trevas (107, 218). A escolha final é com a Violeta, na frente do salão. As ilhas do vulcão e do gelo abrem por bandeira
 * (reward.flag isl_open_*) nas missões que antecedem a viagem.
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · O Vilão Cansado';
const A2 = 'Ato 2 · Convite pelo Correio';
const A3 = 'Ato 3 · Aliados Improváveis';
const A4 = 'Ato 4 · Luz para Escuros';
const A5 = 'Ato 5 · A Sombra Maior';
const A6 = 'Ato 6 · A Festa';
const SEC = 'Segredos das Trevas';

export const SHADOW_DRAGON_SPAWN = { x: 107, y: 218 };
/** Onde o Sahur Evil espera o título de vilão do ano, na entrada das Trevas (andável, conferido no mapa). */
export const SHADOW_SAHUR_SPOT = { x: 109, y: 232 };
/** Onde o Encapuzado Misterioso espera o duelo final, diante do salão (andável, conferido no mapa). */
export const SHADOW_HOODED_SPOT = { x: 107, y: 226 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'sh_suspiros', title: 'Três Suspiros Antes do Café', hint: 'A Violeta notou três suspiros do dragão antes do café. Fale com ela e com o Breno.', type: 'quest', chapter: A1, reward: { coins: 30, items: { bread: 2 }, xp: 80, flag: 'isl_open_trevas' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'violeta', hint: 'Fale com a Violeta, na frente do salão.', lines: ['Três suspiros antes do café, majestade. Eu contei. O primeiro é de tédio, o segundo de saudade e o terceiro eu não sei nomear.', 'Se quiser conversar, o Breno anda perto. Ele fala pouco, mas escuta com os dois ouvidos.'] },
        { kind: 'talk', npcId: 'garoto_sombrio', hint: 'Fale com o Breno das Trevas.', lines: ['Eu só moro aqui porque o senhor me achou no labirinto. Nunca disse nada, mas eu sei que o senhor está triste.', 'Sorria mais, majestade. Com menos dentes, de preferência.'] },
      ],
    },
  },
  {
    id: 'sh_conselhos', title: 'Conselhos de Sorriso e Etiqueta', hint: 'O Vermelhão e o Cara Tranquilo têm conselhos de etiqueta para um vilão que quer ser convidado.', type: 'quest', chapter: A1, requires: ['sh_suspiros'], reward: { coins: 40, xp: 110 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'vermelhao', hint: 'Fale com o Vermelhão.', lines: ['Primeiro: nunca chegue de surpresa. Segundo: nunca traga trovão. Terceiro: leve biscoito. Eu tenho cara fechada, mas sei de festa.', 'Perdi as fichas, não a etiqueta.'] },
        { kind: 'talk', npcId: 'cara_tranquilo', hint: 'Fale com o Cara Tranquilo.', lines: ['Sorrir é um jeito de falar sem abrir a boca. Experimente. Fica melhor sem as presas.', 'Eu fico tranquilo e você fica tenso. Um dia trocamos.'] },
      ],
    },
  },
  {
    id: 'sh_vilao', title: 'O Vilão do Ano', hint: 'O Sahur Evil quer o título de vilão do ano. Fale com ele: é hora do duelo.', type: 'battle', chapter: A1, requires: ['sh_conselhos'],
    objective: { kind: 'battle', giver: 'sahur_evil_npc', opponent: 'sahur_evil', stageKey: 'stage_11', reward: 120, offerTitleKey: 'quest_sh_vilao_offer' },
    dialogue: {
      unstarted: ['Dragão Sombrio, o senhor está aposentado de vilão, ouvi dizer. Eu venho ocupar a vaga de vilão do ano.', 'Vença-me ou entregue o título. Em guarda.'],
      active: ['O vilão do ano não perde para quem pede convite. Vamos.'],
      completed: ['Perdi o título e o orgulho, no mesmo dia. Hmpf. Pelo menos agora eu sei que um vilão cansado também bate forte.'],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'sh_barco', title: 'Convite pelo Correio', hint: 'O correio não entrega convites nas Trevas. Pegue o barco para a Ilha Principal e peça um pessoalmente.', type: 'discover', chapter: A2, requires: ['sh_vilao'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'main' },
  },
  {
    id: 'sh_praca', title: 'Grito ou Aplauso', hint: 'Na praça, a Marina e a Pipoca não sabem se gritam ou aplaudem. Fale com as duas.', type: 'quest', chapter: A2, requires: ['sh_barco'], reward: { coins: 40, items: { bread: 2 }, xp: 130 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'marina', hint: 'Fale com a Marina, na praça.', lines: ['Um dragão sombrio na minha loja! Eu devia gritar, mas eu aplaudo. Você tem cara de quem veio comprar biscoito.', 'A Festa é no sábado, na praça. O cartaz ainda não tem o seu nome, mas pode ganhar.'] },
        { kind: 'talk', npcId: 'pipoca', hint: 'Fale com a Pipoca.', lines: ['Você é o dragão do salão escuro! Eu queria ver os seus dentes. São enormes! Posso encostar?', 'Se você for à Festa, eu guardo uma cadeira. Eu guardo as cadeiras de todo mundo.'] },
      ],
    },
  },
  {
    id: 'sh_gadigago', title: 'O Desafiante da Praça', hint: 'O Gadigago quer enfrentar um vilão de verdade. Aceite o duelo na praça.', type: 'battle', chapter: A2, requires: ['sh_praca'],
    objective: { kind: 'battle', giver: 'rival', opponent: 'gadigago', stageKey: 'stage_1', reward: 110, offerTitleKey: 'quest_sh_gadigago_offer' },
    dialogue: {
      unstarted: ['Um vilão de verdade na minha praça! Eu esperei a vida inteira por isso. Em guarda, majestade.', 'Se perder, eu pago o biscoito. Se ganhar, eu conto para todo mundo.'],
      active: ['Eu não tenho medo de dragão. Tenho medo de ficar sem luta.'],
      completed: ['Que luta! Eu perdi, mas pelo menos perdi para um vilão de verdade. Pode ir à Festa, eu aviso o pessoal.'],
    },
  },
  {
    id: 'sh_capa', title: 'A Capa de Forro Colorido', hint: 'A Dona Iracema borda uma capa com forro colorido para o convidado. Entre na casa dela e fale com ela.', type: 'quest', chapter: A2, requires: ['sh_gadigago'], reward: { coins: 50, xp: 150 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'casa_iracema', hint: 'Entre na casa da Dona Iracema.' },
        { kind: 'talk', npcId: 'iracema', hint: 'Fale com a Dona Iracema.', lines: ['Uma capa para dragão? Faz tempo que eu não borda tanta lã. Preta por fora, laranja e verde por dentro.', 'Quem usa preto precisa de um forro colorido, meu filho. Assim, na hora de abrir a capa, o susto é bom.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'sh_caes', title: 'A Ilha dos Cães', hint: 'Pegue o barco para a Ilha dos Cães, onde o Cara Tranquilo não se assusta com nada.', type: 'discover', chapter: A3, requires: ['sh_capa'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'dogisland' },
  },
  {
    id: 'sh_banda', title: 'Uma Banda nas Trevas', hint: 'O Corvão quer fazer uma banda com o dragão. Fale com ele e com o Cara Tranquilo.', type: 'quest', chapter: A3, requires: ['sh_caes'], reward: { coins: 50, xp: 170, flag: 'isl_open_vulcao' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'corvao', hint: 'Fale com o Corvão.', lines: ['Uma banda! Eu na bateria, o senhor nos vocais, o Cara Tranquilo no triângulo. Vai ser um desastre magnífico.', 'O nome da banda será "Trevas Sem Convite". Eu já fiz o cartaz, olhe aqui.'] },
        { kind: 'talk', npcId: 'cara_tranquilo', hint: 'Fale com o Cara Tranquilo.', lines: ['Um dragão enorme e sombrio na minha ilha? Tranquilo. Só não pise no gramado.', 'Você é mais manso do que parece. Eu digo isso só para os mansos.'] },
      ],
    },
  },
  {
    id: 'sh_tank', title: 'O Teste do Portão', hint: 'O Tank guarda o portão do vulcão e testa quem quer passar. Aceite o duelo.', type: 'battle', chapter: A3, requires: ['sh_banda'], reward: { flag: 'isl_open_gelo' },
    objective: { kind: 'battle', giver: 'tank_vulcao', opponent: 'tank', stageKey: 'stage_10', reward: 130, offerTitleKey: 'quest_sh_tank_offer' },
    dialogue: {
      unstarted: ['Posto fechado. Um dragão sombrio não passa sem ser testado. Cumpro o dever.', 'Respeito quem enfrenta de pé. Em guarda.'],
      active: ['Eu só cumpro o dever. E o senhor, o que cumpre?'],
      completed: ['Hm. O senhor passou no teste. Não é bem o vilão que a fama diz. Siga em frente.'],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'sh_perdao', title: 'Pedir Perdão, um por Um', hint: 'Peça perdão, um por um: o Capitão Ferro no acampamento, a Helga e a Penumbra.', type: 'quest', chapter: A4, requires: ['sh_tank'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Peça perdão ao Capitão Ferro, no acampamento.', lines: ['Um dragão sombrio pedindo perdão em fila! A Legião nunca viu. Aceito, mas só porque o senhor trouxe biscoito.', 'Disciplina e desculpas não são inimigas, majestade. Só se esquecem de se cumprimentar.'] },
        { kind: 'talk', npcId: 'alpinista', hint: 'Peça perdão à Helga, na Ilha Gelada.', lines: ['O senhor veio até aqui pedir perdão? Eu aceito. A neve também perdoa quem chega de coração aberto.', 'Procure a Penumbra. Ela entende de silêncio, e o senhor também.'] },
        { kind: 'talk', npcId: 'penumbra', hint: 'Peça perdão à Penumbra Parente.', lines: ['Eu sou prima do Fim do Mundo e jamais convidei ninguém. Fico feliz que o senhor tenha tentado.', 'Perdão aceito. Leve o chá que estou fazendo: é para a Festa. Eu vou, mas ninguém sabe ainda.'] },
      ],
    },
  },
  {
    id: 'sh_gelo', title: 'O Dragão que Também É Dragão', hint: 'O Dragão de Gelo quer conhecer o outro dragão antes de perdoar. Fale com o Pedro Gélido e aceite o duelo.', type: 'battle', chapter: A4, requires: ['sh_perdao'],
    objective: { kind: 'battle', giver: 'mercador_gelo', opponent: 'ice_dragon', stageKey: 'stage_6', reward: 140, offerTitleKey: 'quest_sh_gelo_offer' },
    dialogue: {
      unstarted: ['O Dragão de Gelo diz que só perdoa quem o enfrenta de igual para igual. Dragões são assim: orgulhosos.', 'Vença o duelo e o frio ensina o perdão.'],
      active: ['Devagar. O gelo gosta de quem tem paciência para perder.'],
      completed: ['Pronto. O Dragão de Gelo gostou do senhor. Disse que o senhor tem um bom jeito de errar.'],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'sh_cassino', title: 'O Contratante nas Sombras', hint: 'No cassino, o Mago Sorte e o Guardião do Cofre sabem quem contratou a Sombra Maior. Fale com eles e abra o cofre.', type: 'quest', chapter: A5, requires: ['sh_gelo'], reward: { coins: 80, xp: 230 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'mago_sorte', hint: 'Fale com o Mago Sorte, no cassino.', lines: ['Uma sombra cobre as ilhas e dizem que é em seu nome, majestade. Mas sombra de verdade não tem assinatura.', 'Perguntei às cartas. Elas só mostraram um capuz e um livro com mais margem do que texto.'] },
        { kind: 'talk', npcId: 'seguranca_cassino', hint: 'Fale com o Guardião do Cofre.', lines: ['O cofre guarda um contrato assinado com tinta de sombra. O contratante pagou adiantado e saiu sem olhar para trás.', 'Abra com cuidado. O papel morde.'] },
        { kind: 'pickups', ids: ['chest_cassino_cofre'], hint: 'Abra o baú do cofre do cassino: o contrato está lá.' },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 6
  {
    id: 'sh_volta', title: 'De Volta às Trevas', hint: 'Volte às Trevas pelo barco, com a Violeta e o Breno: a Sombra Maior espera no salão.', type: 'discover', chapter: A6, requires: ['sh_cassino'], reward: { coins: 30 },
    objective: { kind: 'visit', island: 'trevas' },
  },
  {
    id: 'sh_duelo', title: 'O Encapuzado e a Sombra Maior', hint: 'O Encapuzado Misterioso espera diante do salão. Fale com ele: é hora do duelo.', type: 'battle', chapter: A6, requires: ['sh_volta'],
    objective: { kind: 'battle', giver: 'encapuzado', opponent: 'mystic', stageKey: 'stage_10', reward: 190, offerTitleKey: 'quest_sh_duelo_offer' },
    dialogue: {
      unstarted: ['Eu só estudei o que o mundo escondia. O senhor ficou com a fama, e eu com a sombra.', 'Se a culpa tem dono, que seja o vilão. Venha, dragão: escureça comigo, ou perca.'],
      active: ['A sombra maior cabe em qualquer salão. Em qualquer coração também.'],
      completed: ['Estudo mal aproveitado. A sombra era minha, e eu a pus no seu nome. Perdi. O que o senhor vai fazer agora?'],
    },
  },
  {
    id: 'sh_final', title: FINAL_TITLE, hint: 'Fale com a Violeta, diante do salão: decida o que será da Festa e do trono das Trevas.', type: 'quest', chapter: A6, final: true, requires: ['sh_duelo'],
    objective: { kind: 'flag', flag: 'sh_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'sh_sec_biscoito', title: 'O Biscoito Esquecido', hint: 'A Pipoca guarda um biscoito que o dragão esqueceu na praça. Derrote monstros e fale com ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sh_praca'], discover: { talk: 'pipoca' }, reward: { coins: 90, xp: 240, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros que andaram roubando biscoitos.' },
        { kind: 'talk', npcId: 'pipoca', hint: 'Volte à Pipoca.', lines: ['Você pegou os ladrões! O biscoito está aqui, ainda crocante. Eu cuidei dele como se fosse meu.', 'Pode ficar com ele. Mas guarde um pedaço para o final da festa.'] },
      ],
    },
  },
  {
    id: 'sh_sec_livro', title: 'O Livro de Terror da Guilda', hint: 'O Mestre Gaspar guardou um livro de terror que o dragão pediu. Abra o baú da guilda e fale com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sh_gadigago'], discover: { talk: 'mestre_guilda' }, reward: { coins: 120, xp: 300, items: { w_dagger: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'pickups', ids: ['chest_guilda'], hint: 'Abra o baú da guilda.' },
        { kind: 'talk', npcId: 'mestre_guilda', hint: 'Mostre o livro ao Mestre Gaspar.', lines: ['Este livro de terror é o único da guilda que nunca ninguém terminou. O senhor leva, mas devolve com uma crítica.', 'Dizem que o final assusta mais que o começo. O senhor, que já assusta, devia gostar.'] },
      ],
    },
  },
  {
    id: 'sh_sec_binoculos', title: 'Os Binóculos da Festa', hint: 'O Cara Tranquilo viu o dragão espiando a festa de binóculos. Chegue ao nível 10 e converse com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sh_banda'], discover: { talk: 'cara_tranquilo' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 10, hint: 'Chegue ao nível 10 para ter coragem de largar os binóculos.' },
        { kind: 'talk', npcId: 'cara_tranquilo', hint: 'Volte ao Cara Tranquilo.', lines: ['Nível dez. Agora o senhor pode largar os binóculos e olhar a festa de perto. Eu empresto uma cadeira.', 'Quem vê de longe não ouve a música. Chegue perto, é gratuito.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'sh_final',
    npcId: 'violeta',
    afterMission: 'sh_duelo',
    intro: [
      '*A Violeta espera diante do salão do trono, com o Breno e o Vermelhão de lanterna na mão. O Encapuzado está caído, e a Sombra Maior ainda pesa no ar.*',
      'Majestade, o convite chegou. Está debaixo da porta, assinado pela praça inteira. Mas a Sombra Maior ainda está aí, e o trono também.',
      'Há quatro jeitos: estender a mão ao Mystic e ir à Festa como convidado de honra; recusar o convite e dar a primeira festa nas Trevas; absorver a Sombra Maior e nunca mais comer sozinho; ou entregar a coroa a mim e abrir uma livraria noturna. Qual é o seu?',
    ],
    options: [
      { id: 'mao', label: 'Estender a mão ao Mystic, dissipar a Sombra Maior e ir à Festa como convidado de honra.', lines: ['O dragão estende a pata ao Encapuzado caído. "Estudo mal aproveitado", murmura o Mystic, e aceita. A Sombra se desfaz como fumaça.'], flags: ['sh_end_a', 'sh_choice_done'], xp: 250 },
      { id: 'festa', label: 'Recusar o primeiro convite e organizar a primeira festa nas Trevas, com lanternas e sopa.', lines: ['O dragão dobra o convite e o devolve com cortesia. "Hoje o anfitrião sou eu." Violeta acende a primeira lanterna.'], flags: ['sh_end_b', 'sh_choice_done'], xp: 250 },
      { id: 'absorver', label: 'Absorver a Sombra Maior em vez de dissipá-la, e voltar a ser temido.', lines: ['O dragão respira fundo e a Sombra Maior entra por seus olhos. Os aliados recuam um passo. O mundo, finalmente, o teme de novo.'], flags: ['sh_end_c', 'sh_choice_done'], xp: 250 },
      { id: 'coroa', label: 'Entregar a coroa das Trevas à Violeta e se mudar para a Ilha Principal para abrir uma livraria noturna.', lines: ['O dragão põe a coroa torta na cabeça da Violeta. "Majestade", diz ela, e o dragão ri pela primeira vez em séculos.'], flags: ['sh_end_d', 'sh_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'sh_end_a', flag: 'sh_end_a', kind: 'union', cutsceneId: 'sh_end_a',
    title: ['CONVIDADO DE HONRA', 'GUEST OF HONOR', 'INVITADO DE HONOR', 'INVITÉ D’HONNEUR', '名誉ある招待客'],
    lines: [
      ['A Sombra Maior se desfez como fumaça. O Mystic murmurou "estudo mal aproveitado", e o dragão lhe deu a mão, sem ironia.', 'The Greater Shadow dissolved like smoke. The Mystic murmured "wasted study", and the dragon gave him his hand, without irony.', 'La Sombra Mayor se deshizo como humo. El Místico murmuró "estudio mal aprovechado", y el dragón le dio la mano, sin ironía.', 'L’Ombre Majeure s’est dissipée comme de la fumée. Le Mystique a murmuré « étude mal employée » et le dragon lui a tendu la main, sans ironie.', '大いなる影は煙のように消えた。ミスティックは「無駄にした学び」とつぶやき、ドラゴンは皮肉なく手を差し出した。'],
      ['Na praça, o cartaz da Festa ganhou uma linha nova: "Convidado: o Dragão Sombrio. Traga biscoitos."', 'In the square, the Party poster gained a new line: "Guest: the Shadow Dragon. Bring cookies."', 'En la plaza, el cartel de la Fiesta ganó una línea nueva: "Invitado: el Dragón Sombrío. Traiga galletas."', 'Sur la place, l’affiche de la Fête a gagné une ligne : « Invité : le Dragon des Ombres. Apportez des biscuits. »', '広場のパーティーの掲示に一行増えた。「招待客：影のドラゴン。ビスケット持参」'],
      ['A festa foi barulhenta e perfeita. A chuva veio um pouquinho, de propósito.', 'The party was loud and perfect. The rain came a little, on purpose.', 'La fiesta fue ruidosa y perfecta. La lluvia vino un poquito, a propósito.', 'La fête fut bruyante et parfaite. La pluie est venue un peu, exprès.', '宴は賑やかで完璧だった。雨がほんの少し、わざと降った。'],
      ['Dona Garoa cantou. A Pipoca dormiu na cadeira que guardou para ele.', 'Dona Garoa sang. Pipoca fell asleep in the chair she saved for him.', 'Doña Garoa cantó. Pipoca se durmió en la silla que guardó para él.', 'Dona Garoa a chanté. Pipoca s’est endormie sur la chaise qu’elle lui avait gardée.', 'ドナ・ガロアが歌った。ポポカは彼のために取っておいた椅子で眠った。'],
      ['O dragão voltou às Trevas com uma lanterna na mão e a porta aberta.', 'The dragon returned to the Shadows with a lantern in his hand and the door open.', 'El dragón volvió a las Tinieblas con una linterna en la mano y la puerta abierta.', 'Le dragon est rentré dans les Ténèbres avec une lanterne à la main et la porte ouverte.', 'ドラゴンは提灯を手に、扉を開けたまま闇の島へ戻った。'],
    ],
  },
  {
    id: 'sh_end_b', flag: 'sh_end_b', kind: 'glory', cutsceneId: 'sh_end_b',
    title: ['O VILÃO QUE NÃO PRECISOU DE FESTA', 'THE VILLAIN WHO NEEDED NO PARTY', 'EL VILLANO QUE NO NECESITÓ FIESTA', 'LE MÉCHANT QUI N’AVAIT PAS BESOIN DE FÊTE', '宴を必要としなかった悪役'],
    lines: [
      ['O dragão recusou o primeiro convite e deu a primeira festa das Trevas.', 'The dragon declined the first invitation and gave the first party of the Shadows.', 'El dragón rechazó la primera invitación y dio la primera fiesta de las Tinieblas.', 'Le dragon a refusé la première invitation et donné la première fête des Ténèbres.', 'ドラゴンは最初の招待を断り、闇の島で初めての宴を開いた。'],
      ['Com lanternas e sopa. Foram a Pipoca, o Breno, o Cara Tranquilo e a Dona Garoa.', 'With lanterns and soup. Pipoca, Breno, Cara Tranquilo and Dona Garoa came.', 'Con linternas y sopa. Fueron Pipoca, Breno, Cara Tranquilo y Doña Garoa.', 'Avec des lanternes et de la soupe. Pipoca, Breno, Cara Tranquilo et Dona Garoa sont venus.', '提灯とスープで。ポポカ、ブレノ、カラ・トランキーロ、ドナ・ガロアが来た。'],
      ['A ilha foi a primeira da história a ter música.', 'The island was the first in history to have music.', 'La isla fue la primera de la historia en tener música.', 'L’île fut la première de l’histoire à avoir de la musique.', 'その島は歴史上初めて音楽が流れた島になった。'],
      ['O dragão virou anfitrião e ensaia um discurso que, desta vez, passa do primeiro verso.', 'The dragon became a host and rehearses a speech that, this time, gets past the first line.', 'El dragón se volvió anfitrión y ensaya un discurso que, esta vez, pasa del primer verso.', 'Le dragon est devenu hôte et répète un discours qui, cette fois, dépasse le premier vers.', 'ドラゴンは主催者になり、今度は最初の一行を越える演説を練習している。'],
      ['Um final doce e original.', 'A sweet and original ending.', 'Un final dulce y original.', 'Une fin douce et originale.', '甘くて独創的な結末。'],
    ],
  },
  {
    id: 'sh_end_c', flag: 'sh_end_c', kind: 'power', cutsceneId: 'sh_end_c',
    title: ['A SOMBRA MAIOR', 'THE GREATER SHADOW', 'LA SOMBRA MAYOR', 'L’OMBRE MAJEURE', '大いなる影'],
    lines: [
      ['O dragão absorveu a Sombra Maior em vez de dissipá-la, e seus olhos escureceram.', 'The dragon absorbed the Greater Shadow instead of dispelling it, and his eyes darkened.', 'El dragón absorbió la Sombra Mayor en vez de disiparla, y sus ojos se oscurecieron.', 'Le dragon a absorbé l’Ombre Majeure au lieu de la dissiper, et ses yeux se sont assombris.', 'ドラゴンは大いなる影を消さずに吸収し、その瞳は暗くなった。'],
      ['Os aliados recuaram. O mundo, finalmente, o temia de novo.', 'His allies stepped back. The world, at last, feared him again.', 'Los aliados retrocedieron. El mundo, por fin, lo temía de nuevo.', 'Ses alliés ont reculé. Le monde, enfin, le craignait de nouveau.', '味方は後ずさった。世界はついに、再び彼を恐れた。'],
      ['Ele nunca mais comeu sozinho: ninguém ousava contrariá-lo.', 'He never ate alone again: no one dared to contradict him.', 'Nunca más comió solo: nadie se atrevía a contradecirlo.', 'Il ne mangea plus jamais seul : personne n’osait le contredire.', '彼は二度とひとりで食べなかった。誰も逆らおうとしなかったから。'],
      ['O convite chegou no dia seguinte, assinado por medo.', 'The invitation arrived the next day, signed by fear.', 'La invitación llegó al día siguiente, firmada por miedo.', 'L’invitation est arrivée le lendemain, signée par la peur.', '招待状は翌日届いた。恐怖の署名つきで。'],
      ['Um final sombrio e irônico.', 'A dark and ironic ending.', 'Un final oscuro e irónico.', 'Une fin sombre et ironique.', '暗く皮肉な結末。'],
    ],
  },
  {
    id: 'sh_end_d', flag: 'sh_end_d', kind: 'glory', cutsceneId: 'sh_end_d',
    title: ['O VILÃO APOSENTADO', 'THE RETIRED VILLAIN', 'EL VILLANO JUBILADO', 'LE MÉCHANT À LA RETRAITE', '引退した悪役'],
    lines: [
      ['A Violeta assumiu as Trevas, e o dragão se mudou para a Ilha Principal.', 'Violeta took over the Shadows, and the dragon moved to the Main Island.', 'Violeta asumió las Tinieblas, y el dragón se mudó a la Isla Principal.', 'Violeta a repris les Ténèbres, et le dragon a déménagé sur l’Île Principale.', 'ヴィオレタが闇の島を継ぎ、ドラゴンは本島へ引っ越した。'],
      ['Ele abriu uma livraria noturna. A Pipoca foi a primeira cliente.', 'He opened a night bookshop. Pipoca was the first customer.', 'Abrió una librería nocturna. Pipoca fue la primera clienta.', 'Il a ouvert une librairie de nuit. Pipoca fut la première cliente.', '彼は夜の本屋を開いた。最初の客はポポカだった。'],
      ['De vez em quando alguém bate na porta para pedir um livro de terror.', 'Every now and then someone knocks on the door to ask for a horror book.', 'De vez en cuando alguien llama a la puerta para pedir un libro de terror.', 'De temps en temps, quelqu’un frappe à la porte pour demander un livre d’horreur.', '時々、誰かが扉を叩いてホラー本を頼む。'],
      ['Ele atende com um sorriso que assusta menos que o anterior.', 'He serves them with a smile that scares less than the old one.', 'Atiende con una sonrisa que asusta menos que la anterior.', 'Il les sert avec un sourire qui fait moins peur que l’ancien.', '以前より怖くない笑顔で応対する。'],
      ['Um final leve e cômico.', 'A light and comic ending.', 'Un final ligero y cómico.', 'Une fin légère et comique.', '軽くて可笑しい結末。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('sh_end_a') || c.flag('sh_end_b') || c.flag('sh_end_c') || c.flag('sh_end_d');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  violeta: {
    kind: 'friendly',
    dialogue: ['Majestade, o café esfria. Eu contei três suspiros hoje. Dois a menos que ontem, já é progresso.', 'O trono é seu. A porta, também.'],
    rules: [
      { when: (c) => c.flag('sh_end_d'), lines: ['Majestade, agora sou eu. É estranho mandar no tio. O trono é duro, mas eu coloquei uma almofada.'] },
      { when: (c) => c.flag('sh_end_c'), lines: ['Eu continuo aqui, majestade. Só peço que mantenha os olhos abertos. Eles estão muito escuros.'] },
      { when: (c) => ENDED(c), lines: ['A porta das Trevas ficou aberta, e a lanterna, acesa. É um começo.'] },
      { when: (c) => c.done('sh_duelo'), lines: ['O Encapuzado está caído. O convite chegou. Falta a sua decisão, majestade.'] },
      { when: (c) => c.done('sh_suspiros'), lines: ['Boa viagem, majestade. Eu cuido da casa até o senhor voltar.'] },
    ],
  },
  garoto_sombrio: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu só moro aqui porque o senhor me achou no labirinto. Hoje o senhor sorriu para mim, e eu não esquecerei.'] },
      { when: (c) => c.done('sh_suspiros'), lines: ['Sorria mais, majestade. Com menos dentes, de preferência.'] },
    ],
  },
  vermelhao: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu continuo de cara fechada, mas hoje foi só pose. Eu chorei por dentro.'] },
      { when: (c) => c.done('sh_conselhos'), lines: ['Biscoito, sorriso e silêncio quando a música começar. Anote.'] },
    ],
  },
  cara_tranquilo: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Tranquilo. Foi tranquilo. Quase um pouco tranquilo demais.'] },
      { when: (c) => c.done('sh_conselhos'), lines: ['Sorrir é falar sem abrir a boca. O senhor está ficando bom nisso.'] },
    ],
  },
  sahur_evil_npc: {
    kind: 'enemy',
    rules: [
      { when: (c) => ENDED(c), lines: ['Fui à festa também. Fiquei no canto, de capuz. O dragão me ofereceu biscoito. Eu aceitei.'] },
      { when: (c) => c.done('sh_vilao'), lines: ['Perdi o título e o orgulho. Hmpf. Mas gosto de vilão que sabe perder.'] },
    ],
  },
  marina: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O cartaz da Festa tem uma linha nova. Eu escrevi com letra bonita, para ninguém duvidar.'] },
      { when: (c) => c.done('sh_praca'), lines: ['A Festa é no sábado. O cartaz ainda não tem o seu nome, mas pode ganhar.'] },
    ],
  },
  pipoca: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('sh_end_d'), lines: ['Eu fui o primeiro cliente da livraria! Comprei um livro de terror e dormi lendo. Dormi bem!'] },
      { when: (c) => ENDED(c), lines: ['Eu guardei a cadeira e o senhor veio. Dormi nela e o senhor me cobriu com a capa. Eu vi.'] },
      { when: (c) => c.done('sh_praca'), lines: ['Se for à Festa, eu guardo uma cadeira. Eu guardo as cadeiras de todo mundo.'] },
    ],
  },
  rival: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu perdi para um vilão de verdade e fui à festa dele. Melhor semana da minha vida.'] },
      { when: (c) => c.done('sh_gadigago'), lines: ['Pode ir à Festa. Eu aviso o pessoal de que o senhor é gente fina.'] },
    ],
  },
  iracema: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A capa ficou linda no dragão. Preta por fora, laranja e verde por dentro. O susto foi bom.'] },
      { when: (c) => c.done('sh_capa'), lines: ['Quem usa preto precisa de forro colorido. Vai ficar ótima.'] },
    ],
  },
  corvao: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A banda "Trevas Sem Convite" tocou na festa. Foi um desastre magnífico. Eu chorei na bateria.'] },
      { when: (c) => c.done('sh_banda'), lines: ['Ensaio na quinta, na ilha. Traga biscoito e paciência.'] },
    ],
  },
  tank_vulcao: {
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu não fui à festa. Cumpro o dever. Mas mandei um bilhete: "Parabéns, majestade."'] },
      { when: (c) => c.done('sh_tank'), lines: ['O senhor passou no teste. Siga em frente, majestade.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A Legião registrou: o dragão sombrio passou no teste da educação. Nota máxima.'] },
      { when: (c) => c.done('sh_perdao'), lines: ['Desculpa aceita, majestade. E o biscoito foi ótimo.'] },
    ],
  },
  alpinista: {
    rules: [
      { when: (c) => ENDED(c), lines: ['A neve ficou mais quieta quando o senhor se foi. Foi bom que tenha vindo.'] },
      { when: (c) => c.done('sh_perdao'), lines: ['Perdoado. A neve também perdoa quem chega de coração aberto.'] },
    ],
  },
  penumbra: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Fui à Festa, de longe. Ninguém me viu, e foi perfeito.'] },
      { when: (c) => c.done('sh_perdao'), lines: ['Perdão aceito. O chá é para a Festa. Eu vou, mas ninguém sabe ainda.'] },
    ],
  },
  mercador_gelo: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O Dragão de Gelo mandou lembranças. Disse que o senhor tem um bom jeito de errar.'] },
      { when: (c) => c.done('sh_gelo'), lines: ['O frio ensinou o perdão. Vale um sorvete de neve por conta da casa.'] },
    ],
  },
  mago_sorte: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['As cartas da última rodada mostraram um dragão de lanterna na mão. Eu avisei: sombra não tem assinatura.'] },
      { when: (c) => c.done('sh_cassino'), lines: ['Capuz e livro: não é mistério, é estudo. Eu só leio as cartas.'] },
    ],
  },
  encapuzado: {
    kind: 'enemy',
    rules: [
      { when: (c) => c.flag('sh_end_c'), lines: ['(O capuz está vazio. Sobrou um bilhete: "O senhor ficou com a sombra. Eu fiquei com os livros.")'] },
      { when: (c) => ENDED(c), lines: ['(Um bilhete preso na pedra: "Estudo mal aproveitado. Mas bem perdoado.")'] },
      { when: (c) => c.done('sh_duelo'), lines: ['Estudo mal aproveitado. O que o senhor vai fazer agora?'] },
    ],
  },
};

export const SHADOW_DRAGON_CAMPAIGN: CampaignDef = {
  id: 'shadow_dragon',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: SHADOW_DRAGON_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [
    { npcId: 'sahur_evil_npc', x: SHADOW_SAHUR_SPOT.x, y: SHADOW_SAHUR_SPOT.y, afterMission: 'sh_conselhos' },
    { npcId: 'encapuzado', x: SHADOW_HOODED_SPOT.x, y: SHADOW_HOODED_SPOT.y, afterMission: 'sh_volta' },
  ],
  summary: [
    'O Dragão Sombrio reina nas Trevas há tanto tempo que esqueceu quando foi a última vez em que alguém o chamou para algo. Cansado de ser o vilão de todas as histórias, ele quer ser convidado para a Festa da praça. Para isso, precisa parar uma sombra maior que escurece as ilhas em nome dele, pedir perdão aos poucos que feriu e descobrir quem o contratou: o Encapuzado Misterioso. No fim, escolhe entre ser convidado de honra, dar a primeira festa das Trevas, absorver a sombra ou se aposentar numa livraria noturna.',
    'The Shadow Dragon has ruled the Shadows for so long he has forgotten when anyone last invited him to anything. Tired of being the villain of every story, he wants to be invited to the Party in the square. To get there he must stop a greater shadow darkening the islands in his name, apologize to the few he hurt and find out who hired it: the Mysterious Hooded One. In the end he chooses between being guest of honor, throwing the first party of the Shadows, absorbing the shadow or retiring to a night bookshop.',
    'El Dragón Sombrío reina en las Tinieblas desde hace tanto que olvidó cuándo fue la última vez que alguien lo invitó a algo. Cansado de ser el villano de todas las historias, quiere ser invitado a la Fiesta de la plaza. Para lograrlo debe detener una sombra mayor que oscurece las islas en su nombre, pedir perdón a los pocos a quienes hirió y descubrir quién la contrató: el Encapuchado Misterioso. Al final elige entre ser invitado de honor, dar la primera fiesta de las Tinieblas, absorber la sombra o jubilarse en una librería nocturna.',
    'Le Dragon des Ombres règne sur les Ténèbres depuis si longtemps qu’il a oublié la dernière fois où quelqu’un l’a invité à quoi que ce soit. Fatigué d’être le méchant de toutes les histoires, il veut être invité à la Fête de la place. Pour cela, il doit arrêter une ombre majeure qui assombrit les îles en son nom, demander pardon aux rares qu’il a blessés et découvrir qui l’a engagée : le Capuchonné Mystérieux. À la fin, il choisit entre être invité d’honneur, donner la première fête des Ténèbres, absorber l’ombre ou prendre sa retraite dans une librairie de nuit.',
    '影のドラゴンは長く闇の島を治め、最後に誰かに何かへ誘われたのがいつか忘れてしまった。あらゆる物語の悪役にうんざりし、広場の宴に招かれたいと願う。そのために、自分の名で島々を暗くする大いなる影を止め、傷つけた数少ない相手に謝り、雇い主である謎の頭巾の男を突き止めねばならない。最後に、名誉ある招待客になるか、闇の島で初の宴を開くか、影を吸収するか、夜の本屋で引退するかを選ぶ。',
  ],
  tagline: ['O Vilão Sem Convite', 'The Villain Without an Invitation', 'El Villano sin Invitación', 'Le Méchant sans Invitation', '招待されない悪役'],
};
