import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { SAHUR_EVIL_CUTSCENES } from './sahurEvilCutscenes';

/**
 * CAMPANHA DO SAHUR EVIL: "O Trono do Vulcão". 15 missões principais em 6 atos, a missão final e 3 secretas, 2 escolhas e 4 finais.
 * Decisões fixas: o vilão é teatral e inseguro (faz discurso até para abrir uma lata) e o objetivo escondido é ter uma festa de
 * aniversário com gente; o Tank, guardião do trono, tem pena dele. Começa no vulcão. A escolha final é com o Tank, no posto do
 * vulcão; a mão estendida do Sahur God (final C) é uma escolha menor, no Gelo, depois do duelo de treino. Os capangas (Troll Face,
 * Espinho, Violeta e Brasa) já existem no mundo, e o Sahur God e o Sahur aparecem só nesta campanha. As ilhas abrem por bandeira
 * (reward.flag isl_open_*).
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · O Plano Magnífico';
const A2 = 'Ato 2 · Capangas';
const A3 = 'Ato 3 · As Provas do Trono';
const A4 = 'Ato 4 · O Irmão Anjo e o Irmão Laranja';
const A5 = 'Ato 5 · A Rebelião';
const A6 = 'Ato 6 · O Guardião';
const SEC = 'Segredos do Trono';

/** No vulcão, perto do posto do Tank (andável, conferido no mapa). */
export const SAHUR_EVIL_SPAWN = { x: 1895, y: 350 };
/** Onde o Sahur God espera, no cume da Ilha Gelada (andável, conferido no mapa). */
export const EVIL_GOD_SPOT = { x: 180, y: 560 };
/** Onde o Sahur espera, na praça da Ilha Principal (andável, conferido no mapa). */
export const EVIL_SAHUR_SPOT = { x: 848, y: 925 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'se_plano', title: 'O Plano Magnífico', hint: 'Todo vilão precisa de um plano. Fale com o Espinho e com o Tank, no vulcão.', type: 'quest', chapter: A1, reward: { coins: 30, xp: 80, items: { bread: 2 }, flag: 'isl_open_vulcao' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'espinho', hint: 'Fale com o Espinho, o seu primo informante.', lines: ['Primo! Então é verdade: o senhor vai tomar o trono? Eu já tenho um bloquinho de anotações para o plano.', 'Só uma dúvida: o plano tem horário de almoço? Capanga bom é capanga alimentado.'] },
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Fale com o Tank, no posto do vulcão.', lines: ['Evil, de novo? Eu guardo o trono desde antes de você aprender a rir de vilão.', 'Pode ensaiar o discurso à vontade. O trono não aceita carta, nem ameaça, nem figurino. Eu já vi os três.'] },
      ],
    },
  },
  {
    id: 'se_ensaio', title: 'Ensaio da Risada', hint: 'Um vilão sem plateia é só um tronco gritando. Derrote 3 monstros para aquecer a voz e fale com o Cara Tranquilo.', type: 'quest', chapter: A1, requires: ['se_plano'], reward: { coins: 40, xp: 110 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 3, hint: 'Derrote 3 monstros do vulcão, a plateia do ensaio.' },
        { kind: 'talk', npcId: 'cara_tranquilo', hint: 'Fale com o Cara Tranquilo, no vulcão.', lines: ['A risada ficou boa. Meio longa. Quem ri tanto assim costuma estar com fome de outra coisa.', 'Não me leve a mal. Só estou dizendo que o aniversário é na semana que vem, e eu ainda não vi convite.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'se_troll', title: 'Um Capanga de Sorte', hint: 'O Troll Face é o golpe do plano, mas só serve quem vencer a pegadinha dele. Procure-o no cais do vulcão e aceite o duelo.', type: 'battle', chapter: A2, requires: ['se_ensaio'], reward: { coins: 20 },
    objective: { kind: 'battle', giver: 'troll_trapaceiro', opponent: 'troll_face', stageKey: 'stage_8', reward: 120, offerTitleKey: 'quest_se_troll_offer' },
    dialogue: {
      unstarted: ['Um vilão procurando capanga? Eu trabalho sem contrato, sem hora e sem fidelidade. Qual a vantagem?', 'Vamos ver quem engana quem. Se você ganhar, sou seu capanga. Se perder, eu levo o seu figurino.'],
      active: ['Que pose, que capa, que discurso! Isso eu respeito. Agora acerte o golpe.'],
      completed: ['Tá bom, tá bom. Eu me rendo. Seu capanga de aluguel, com tabela de preços e tudo. Primeiro serviço grátis.'],
    },
  },
  {
    id: 'se_espinho', title: 'O Informante da Família', hint: 'O Espinho precisa de uma missão de verdade. Derrote 3 monstros e volte a ele.', type: 'quest', chapter: A2, requires: ['se_troll'], reward: { coins: 50, xp: 140, flag: 'isl_open_trevas' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 3, hint: 'Derrote 3 monstros que rondam o posto, para o Espinho poder anotar o relatório.' },
        { kind: 'talk', npcId: 'espinho', hint: 'Volte ao Espinho.', lines: ['Relatório: o senhor derrotou três monstros, ficou lindo e esqueceu de pagar o primo. Brincadeira. Estou dentro!', 'Ah, e uma dica de informante: lá nas Trevas tem uma sombra elegante que ia gostar do seu figurino. A passagem já está livre.'] },
      ],
    },
  },
  {
    id: 'se_violeta', title: 'A Sombra Elegante', hint: 'A Violeta, nas Trevas, entende de figurino. Pegue o barco para as Trevas e fale com ela.', type: 'quest', chapter: A2, requires: ['se_espinho'], reward: { coins: 60, xp: 170 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'violeta', hint: 'Fale com a Violeta Parente, nas Trevas.', lines: ['Sahur Evil! Esse chifre está torto, e a capa precisa de caimento. Mas a ideia é boa: sombra e teatro combinam.', 'Eu topo. Com uma condição: eu escolho o tecido. Vilão de cor só funciona com acabamento.'] },
      ],
    },
  },
  {
    id: 'se_brasa', title: 'O Ferreiro do Plano', hint: 'O Brasa vai forjar a coroa do plano. Derrote 3 monstros e fale com ele.', type: 'quest', chapter: A2, requires: ['se_violeta'], reward: { coins: 70, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 3, hint: 'Derrote 3 monstros para juntar o carvão da coroa.' },
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro.', lines: ['Uma coroa de brasa? Eu faço, mas só se o senhor prometer não gritar na minha forja. O martelo desafina.', 'Cada capanga quer uma coisa. A minha é simples: no dia do aniversário, o senhor me convida. Combinado?'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'se_forca', title: 'Prova da Força', hint: 'Para sentar no trono é preciso passar por três provas. A primeira é de força: derrote 5 monstros e fale com o Tank.', type: 'quest', chapter: A3, requires: ['se_brasa'], reward: { coins: 80, xp: 230 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros do vulcão, e sem reclamar do calor.' },
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Fale com o Tank, o juiz da prova.', lines: ['Cinco monstros. Cinco. Eu esperava que você desistisse no terceiro e pedisse um copo d’água.', 'Passou na força. Não faça essa cara de herói, a prova era fácil de propósito.'] },
      ],
    },
  },
  {
    id: 'se_sabedoria', title: 'Prova da Sabedoria', hint: 'A segunda prova é de sabedoria: ouvir. Fale com o Cara Tranquilo e com o Espinho.', type: 'quest', chapter: A3, requires: ['se_forca'], reward: { coins: 90, xp: 260 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'cara_tranquilo', hint: 'Fale com o Cara Tranquilo.', lines: ['Sabedoria é saber quando parar de falar. O senhor discursou quarenta minutos para perguntar as horas.', 'Respire. A pergunta era boa. A resposta era "tarde", e o senhor já sabia.'] },
        { kind: 'talk', npcId: 'espinho', hint: 'Fale com o Espinho.', lines: ['O Tank está anotando a prova. Pelo que ouvi, o senhor passou raspando, e eu rezei por você.', 'Nota: sabedoria 6. O senhor acha que isso é bom? Eu acho que é carinhoso.'] },
      ],
    },
  },
  {
    id: 'se_coracao', title: 'Prova do Coração', hint: 'A terceira prova é do coração, e ninguém passa fingindo. Fale com o Rei Dourado e com o Tank.', type: 'quest', chapter: A3, requires: ['se_sabedoria'], reward: { coins: 100, xp: 290, flag: 'isl_open_gelo' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'rei_dourado', hint: 'Fale com o Rei Dourado, no vulcão.', lines: ['Ha! O diabo quer o trono? Eu conheço trono. Trono sem ninguém por perto é só uma cadeira cara.', 'Quem veio à sua última festa de aniversário? Pode contar nos dedos de uma mão, e ainda sobra dedo.'] },
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Volte ao Tank, o juiz da prova.', lines: ['Coração: reprovado. Eu sei, você sabe, e o trono sabe. Mas eu vou escrever "aprovado" na ficha e fingir que não vi.', 'Vá ao Gelo. O seu irmão anjo anda dizendo que quer treinar com você. A passagem está livre.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'se_gelo', title: 'Descer ao Gelo', hint: 'O irmão anjo quer treinar com você no cume. Pegue o barco para a Ilha Gelada.', type: 'discover', chapter: A4, requires: ['se_coracao'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'gelo' },
  },
  {
    id: 'se_irmao', title: 'Duelo de Treino', hint: 'O Sahur God espera no cume, brilhando. Aceite o duelo de treino com o seu irmão.', type: 'battle', chapter: A4, requires: ['se_gelo'], reward: { coins: 30 },
    objective: { kind: 'battle', giver: 'sahur_god_npc', opponent: 'sahur_god', stageKey: 'stage_6', reward: 200, offerTitleKey: 'quest_se_irmao_offer' },
    dialogue: {
      unstarted: ['Irmão. Peço desculpas pela luz forte. Eu sei que ela ofusca. Um duelo de treino, se me permite.', 'Eu bato com delicadeza. Mas bato.'],
      active: ['Você luta como quem quer ser notado. Eu notei. Eu sempre notei.'],
      completed: ['Foi um bom duelo, irmão. Obrigado. Eu estive a vida inteira acima da briga, e esqueci de descer para ver quem brigava.'],
    },
  },
  {
    id: 'se_laranja', title: 'O Irmão Laranja', hint: 'O Sahur, o irmão laranja, bate o tambor na praça. Pegue o barco para a Ilha Principal e fale com ele e com a Pipoca.', type: 'quest', chapter: A4, requires: ['se_irmao'], reward: { coins: 110, xp: 320 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'sahur_npc', hint: 'Fale com o Sahur, o irmão laranja, na praça.', lines: ['Tum! O Evil na praça! Cuidado, ninguém, ele não morde, só discursa.', 'Eu soube do duelo com o God. Tum! A gente podia tocar junto um dia. Eu faço o ritmo, ele ilumina, você incendeia.'] },
        { kind: 'talk', npcId: 'pipoca', hint: 'Fale com a Pipoca, na praça.', lines: ['O diabo do vulcão! Posso encostar no chifre? Ai, esquentou! Eu sou a fã número um do irmão dele, mas posso ser fã dos dois!', 'O senhor vai dar festa? Eu levo pipoca! Eu sempre levo pipoca!'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'se_rebeliao', title: 'A Rebelião dos Capangas', hint: 'Os capangas andam inquietos. Volte ao vulcão e fale com o Troll Face, o Espinho e o Brasa.', type: 'quest', chapter: A5, requires: ['se_laranja'], reward: { coins: 120, xp: 350 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'troll_trapaceiro', hint: 'Fale com o Troll Face, no cais do vulcão.', lines: ['Chefe, preciso ser sincero: eu me demito. O contrato dizia salário, e o chefe me pagou em discurso.', 'Sem rancor, tá? Foi divertido. Mas eu cobro hora extra de ouvinte.'] },
        { kind: 'talk', npcId: 'espinho', hint: 'Fale com o Espinho.', lines: ['Primo, eu amo o senhor, mas capanga sem salário e sem festa é só voluntário. Eu também me demito.', 'Se o senhor mudar de ideia sobre o bolo, me chame. Eu venho de graça.'] },
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro.', lines: ['A coroa está pronta. Mas eu não vou entregar para um vilão que não convida ninguém.', 'Eu vou ficar na forja. Quando o senhor tiver gente para a festa, a coroa estará aqui.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 6
  {
    id: 'se_tank', title: 'O Guardião do Trono', hint: 'Sozinho, o Sahur Evil só tem o trono pela frente, e o Tank no meio do caminho. Aceite o duelo final.', type: 'battle', chapter: A6, requires: ['se_rebeliao'],
    objective: { kind: 'battle', giver: 'tank_vulcao', opponent: 'tank', stageKey: 'stage_8', reward: 260, offerTitleKey: 'quest_se_tank_offer' },
    dialogue: {
      unstarted: ['Chegou a hora, Evil. Você sem capanga, eu sem sono, e o trono atrás de mim.', 'Eu não quero te machucar. Mas eu também não saio daqui. Em guarda.'],
      active: ['Você luta melhor sozinho do que com plateia. Isso me preocupa e me alegra ao mesmo tempo.'],
      completed: ['Você me venceu. O trono está livre, e eu estou cansado. Agora diga o que vai fazer com ele.'],
    },
  },
  {
    id: 'se_final', title: FINAL_TITLE, hint: 'Fale com o Tank, diante do trono, e decida o que fazer com ele.', type: 'quest', chapter: A6, final: true, requires: ['se_tank'],
    objective: { kind: 'flag', flag: 'se_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'se_sec_rei', title: 'O Riso do Rei', hint: 'O Rei Dourado ri do vilão. Derrote 3 monstros para ensaiar uma resposta e volte a ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['se_plano'], discover: { talk: 'rei_dourado' }, reward: { coins: 100, xp: 260, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 3, hint: 'Derrote 3 monstros para ensaiar uma resposta à altura.' },
        { kind: 'talk', npcId: 'rei_dourado', hint: 'Volte ao Rei Dourado.', lines: ['Ora, ora. O diabo ficou mais firme! Eu paro de rir, mas só um pouquinho.', 'Se um dia quiser conselho de quem já teve coroa, eu cobro barato. Cobro em bolo.'] },
      ],
    },
  },
  {
    id: 'se_sec_bolo', title: 'Bolo para Quatro', hint: 'O Cara Tranquilo disse que o aniversário está perto. Ganhe 2 vezes no cassino para pagar o bolo e volte a ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['se_ensaio'], discover: { talk: 'cara_tranquilo' }, reward: { coins: 120, xp: 300, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'casino', wins: 2, hint: 'Chegue a 2 vitórias no total em qualquer jogo do cassino, para pagar o bolo.' },
        { kind: 'talk', npcId: 'cara_tranquilo', hint: 'Volte ao Cara Tranquilo.', lines: ['Dois bolos de chocolate e uma vela torta. Foi o que deu para comprar. Está lindo.', 'Quando a festa chegar, a gente já tem sobremesa. Sem pressa.'] },
      ],
    },
  },
  {
    id: 'se_sec_capitao', title: 'Figurino de Respeito', hint: 'O Capitão Ferro duvida que o figurino seja de verdade. Derrote 4 monstros e volte a ele, no acampamento.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['se_irmao'], discover: { talk: 'soldier_captain' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 4, hint: 'Derrote 4 monstros para provar que o figurino aguenta o campo.' },
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Volte ao Capitão Ferro, no acampamento.', lines: ['Hum. A capa aguentou, o chifre aguentou e a pose aguentou. Respeito o acabamento, vilão.', 'Eu não vou admitir isso em público. Mas o figurino é melhor que o do meu regimento.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'se_mao',
    npcId: 'sahur_god_npc',
    afterMission: 'se_irmao',
    intro: [
      '*O Sahur God abaixa a guarda e estende a mão, no meio do cume. O brilho dele quase não queima.*',
      'Irmão, eu nunca desci para ver quem brigava. Hoje eu desci. Não precisa dizer nada. Só decida o que fazer com a minha mão.',
    ],
    options: [
      { id: 'aceitar', label: 'Aceitar a mão do irmão anjo.', lines: ['O Sahur Evil hesita, resmunga e aperta a mão. A luz esquenta a palma dele, e ele finge que não gostou. "Não conte para ninguém."'], flags: ['se_mao_sim', 'se_mao_done'], xp: 150 },
      { id: 'recusar', label: 'Recusar: o vilão não aperta a mão de anjo.', lines: ['O Sahur Evil cruza os braços e vira o rosto. O Sahur God recolhe a mão devagar, sem insistir. "Eu espero, irmão. Eu sou bom nisso."'], flags: ['se_mao_nao', 'se_mao_done'], xp: 150 },
    ],
  },
  {
    id: 'se_final',
    npcId: 'tank_vulcao',
    afterMission: 'se_tank',
    intro: [
      '*O Tank cruza os braços diante do trono. O Sahur Evil, ofegante, olha o assento vazio e depois para trás, onde os capangas ainda espiam de longe.*',
      'O trono está livre. Eu estou cansado, e você é o único que ainda quer sentar. O que vai fazer com ele, Evil?',
      'Há quatro caminhos: dar uma festa no trono com todo mundo, sentar sozinho e despedir os capangas, chamar os irmãos para tocar juntos ou assumir o meu posto por um tempo. Qual é o seu?',
    ],
    options: [
      { id: 'festa', label: 'Convidar os capangas para uma festa no trono.', lines: ['O Sahur Evil sobe os degraus, vira-se para os capangas e diz: "Hoje é o meu aniversário. Entrem. Tem bolo." O Troll Face é o primeiro a chegar.'], flags: ['se_end_a', 'se_choice_done'], xp: 250 },
      { id: 'sozinho', label: 'Sentar sozinho e despedir os capangas.', lines: ['O Sahur Evil senta no trono e manda todos embora, com um discurso de dez minutos. O vulcão fica quieto e a cadeira, dura. Ninguém responde.'], flags: ['se_end_b', 'se_choice_done'], xp: 250 },
      { id: 'irmaos', label: 'Chamar os irmãos e tocar juntos.', lines: ['O Sahur Evil sobe no trono e grita pelos irmãos. O laranja chega com o tambor, o anjo com a luz, e o vulcão ganha um som que ele nunca ouviu.'], flags: ['se_end_c', 'se_choice_done'], xp: 250 },
      { id: 'plantao', label: 'Assumir o posto de vigia, por brincadeira.', lines: ['O Tank tira o capacete e entrega ao Evil. "Vigie. Eu vou tirar a minha primeira folga." O Sahur Evil veste o uniforme preto de caveira e endireita as costas.'], flags: ['se_end_d', 'se_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'se_end_a', flag: 'se_end_a', kind: 'union', cutsceneId: 'se_end_a',
    title: ['REI POR UM DIA', 'KING FOR A DAY', 'REY POR UN DÍA', 'ROI POUR UN JOUR', '一日だけの王'],
    lines: [
      ['O Sahur Evil sentou no trono por um dia, cercado de capangas que comiam bolo.', 'Sahur Evil sat on the throne for a day, surrounded by henchmen eating cake.', 'Sahur Evil se sentó en el trono por un día, rodeado de secuaces que comían pastel.', 'Sahur Evil s’est assis sur le trône pour un jour, entouré de sbires qui mangeaient du gâteau.', 'サフール・イービルは一日だけ玉座に座り、ケーキを食べる子分たちに囲まれた。'],
      ['O Tank vigiou a porta, de braços cruzados, com um chapéu de festa.', 'Tank watched the door, arms crossed, wearing a party hat.', 'Tank vigiló la puerta, de brazos cruzados, con un gorro de fiesta.', 'Tank a gardé la porte, les bras croisés, avec un chapeau de fête.', 'タンクは腕を組み、パーティー帽をかぶって扉を見張った。'],
      ['No dia seguinte, o vilão desceu do trono e entregou o posto ao Tank.', 'The next day, the villain stepped down from the throne and handed the post back to Tank.', 'Al día siguiente, el villano bajó del trono y devolvió el puesto a Tank.', 'Le lendemain, le méchant est descendu du trône et a rendu le poste à Tank.', '翌日、悪役は玉座を降り、持ち場をタンクに返した。'],
      ['"Sentou. Uma vez. Perdoado", disse o guardião.', '"Sat down. Once. Forgiven", said the guardian.', '"Se sentó. Una vez. Perdonado", dijo el guardián.', '« Il s’est assis. Une fois. Pardonné », a dit le gardien.', '「座った。一度だけ。許す」と守護者は言った。'],
      ['Ganhou o título de Hóspede Permanente do Vulcão e foi o mais feliz dos vilões.', 'He earned the title of Permanent Guest of the Volcano and was the happiest of villains.', 'Ganó el título de Huésped Permanente del Volcán y fue el más feliz de los villanos.', 'Il a gagné le titre d’Hôte Permanent du Volcan et fut le plus heureux des méchants.', '彼は「火山の永住客」の称号を得て、最も幸せな悪役になった。'],
    ],
  },
  {
    id: 'se_end_b', flag: 'se_end_b', kind: 'power', cutsceneId: 'se_end_b',
    title: ['O REI SOZINHO', 'THE LONELY KING', 'EL REY SOLITARIO', 'LE ROI SOLITAIRE', '孤独の王'],
    lines: [
      ['O Sahur Evil sentou no trono e despediu os capangas.', 'Sahur Evil sat on the throne and dismissed his henchmen.', 'Sahur Evil se sentó en el trono y despidió a los secuaces.', 'Sahur Evil s’est assis sur le trône et a renvoyé ses sbires.', 'サフール・イービルは玉座に座り、子分たちを解雇した。'],
      ['Era o rei do vulcão. O vulcão era frio e vazio.', 'He was king of the volcano. The volcano was cold and empty.', 'Era el rey del volcán. El volcán era frío y estaba vacío.', 'Il était le roi du volcan. Le volcan était froid et vide.', '彼は火山の王だった。火山は冷たく、がらんとしていた。'],
      ['Ele fazia discursos para o eco, e o eco concordava com tudo.', 'He gave speeches to the echo, and the echo agreed with everything.', 'Daba discursos al eco, y el eco estaba de acuerdo con todo.', 'Il faisait des discours à l’écho, et l’écho était d’accord avec tout.', '彼はこだまに演説し、こだまはすべてに賛成した。'],
      ['Ninguém o visitou. Nem no aniversário.', 'Nobody visited. Not even on his birthday.', 'Nadie lo visitó. Ni siquiera en su cumpleaños.', 'Personne ne lui a rendu visite. Pas même pour son anniversaire.', '誰も訪ねてこなかった。誕生日でさえも。'],
      ['Uma noite, baixinho, ele pediu o Sahur laranja de volta.', 'One night, softly, he asked for the orange Sahur to come back.', 'Una noche, bajito, pidió que volviera el Sahur naranja.', 'Une nuit, tout bas, il a demandé qu’on lui rende le Sahur orange.', 'ある夜、彼はそっと、オレンジのサフールに戻ってきてほしいと言った。'],
    ],
  },
  {
    id: 'se_end_c', flag: 'se_end_c', kind: 'union', cutsceneId: 'se_end_c',
    title: ['O IRMÃO DO MEIO', 'THE MIDDLE BROTHER', 'EL HERMANO DEL MEDIO', 'LE FRÈRE DU MILIEU', '真ん中の兄弟'],
    lines: [
      ['Os três irmãos se juntaram no vulcão e tocaram juntos.', 'The three brothers gathered on the volcano and played together.', 'Los tres hermanos se juntaron en el volcán y tocaron juntos.', 'Les trois frères se sont retrouvés sur le volcan et ont joué ensemble.', '三兄弟は火山に集まり、いっしょに演奏した。'],
      ['O diabo tocou um solo de bateria em chamas.', 'The devil played a drum solo in flames.', 'El diablo tocó un solo de batería en llamas.', 'Le diable a joué un solo de batterie en flammes.', '悪魔は燃え盛るドラムソロを叩いた。'],
      ['O anjo iluminou a cratera, e o laranja fez o ritmo.', 'The angel lit the crater, and the orange one kept the rhythm.', 'El ángel iluminó el cráter, y el naranja marcó el ritmo.', 'L’ange a éclairé le cratère, et l’orange a tenu le rythme.', '天使は火口を照らし、オレンジの兄はリズムを刻んだ。'],
      ['O Tank deixou a porta aberta pela primeira vez.', 'Tank left the door open for the first time.', 'Tank dejó la puerta abierta por primera vez.', 'Tank a laissé la porte ouverte pour la première fois.', 'タンクは初めて扉を開けっぱなしにした。'],
      ['O vulcão ganhou uma banda, e o Sahur Evil, uma plateia.', 'The volcano got a band, and Sahur Evil got an audience.', 'El volcán ganó una banda, y Sahur Evil, un público.', 'Le volcan a eu un groupe, et Sahur Evil, un public.', '火山にはバンドができ、サフール・イービルには観客ができた。'],
    ],
  },
  {
    id: 'se_end_d', flag: 'se_end_d', kind: 'glory', cutsceneId: 'se_end_d',
    title: ['O VILÃO DE PLANTÃO', 'THE VILLAIN ON DUTY', 'EL VILLANO DE GUARDIA', 'LE MÉCHANT DE GARDE', '当番の悪役'],
    lines: [
      ['O guarda e o vilão trocaram de lugar.', 'The guard and the villain traded places.', 'El guardia y el villano cambiaron de lugar.', 'Le garde et le méchant ont échangé leurs places.', '番人と悪役は立場を入れ替えた。'],
      ['O Tank foi tirar a primeira folga da vida.', 'Tank went to take the first day off of his life.', 'Tank se fue a tomar el primer día libre de su vida.', 'Tank est parti prendre le premier jour de congé de sa vie.', 'タンクは人生で初めての休みを取りに出かけた。'],
      ['O Sahur Evil montou guarda com um uniforme preto de caveira.', 'Sahur Evil stood guard in a black skull uniform.', 'Sahur Evil montó guardia con un uniforme negro de calavera.', 'Sahur Evil montait la garde en uniforme noir à tête de mort.', 'サフール・イービルは黒いドクロの制服で見張りに立った。'],
      ['Apareceu um turista e perguntou onde ficava a lava.', 'A tourist showed up and asked where the lava was.', 'Apareció un turista y preguntó dónde estaba la lava.', 'Un touriste est arrivé et a demandé où se trouvait la lave.', '観光客が現れて、溶岩はどこかと尋ねた。'],
      ['Ele respondeu com um discurso de dez minutos, e o turista ficou até o fim.', 'He answered with a ten-minute speech, and the tourist stayed until the end.', 'Respondió con un discurso de diez minutos, y el turista se quedó hasta el final.', 'Il a répondu par un discours de dix minutes, et le touriste est resté jusqu’au bout.', '彼は十分間の演説で答え、観光客は最後まで聞いていった。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('se_end_a') || c.flag('se_end_b') || c.flag('se_end_c') || c.flag('se_end_d');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  tank_vulcao: {
    rules: [
      { when: (c) => c.flag('se_end_d'), lines: ['(Folga! Eu estou de folga! Isso aqui é um posto de gelo, um copo de suco e uma rede. Quem diria.)'] },
      { when: (c) => c.flag('se_end_c'), lines: ['Deixei a porta aberta. O tambor é alto, o solo é quente e a luz é forte. Eu nunca ouvi o vulcão tão vivo.'] },
      { when: (c) => c.flag('se_end_b'), lines: ['Ele está lá em cima, sozinho. De vez em quando eu subo e levo um copo d’água. Ele diz que não precisa.'] },
      { when: (c) => c.flag('se_end_a'), lines: ['Sentou. Uma vez. Perdoado. E o bolo estava bom, vou admitir.'] },
      { when: (c) => c.done('se_tank'), lines: ['O trono está livre. Agora diga o que vai fazer com ele, Evil.'] },
    ],
  },
  troll_trapaceiro: {
    rules: [
      { when: (c) => c.flag('se_end_d'), lines: ['O chefe de uniforme! Eu pedi para ele me multar só para ver. Ele multou. Respeito.'] },
      { when: (c) => c.flag('se_end_c'), lines: ['Banda no vulcão! Eu vendo ingresso. Quarenta por cento é meu, sem contrato.'] },
      { when: (c) => c.flag('se_end_b'), lines: ['Não me demito de novo, só visito. O chefe fala sozinho e eu aplaudo de longe. Cobro o aplauso.'] },
      { when: (c) => c.flag('se_end_a'), lines: ['A melhor festa em que eu já passei a perna em alguém sem querer. Bolo de graça! Primeira vez!'] },
    ],
  },
  espinho: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('se_end_d'), lines: ['O primo montou guarda e eu levei pipoca. Relatório: ele está feliz e assustador.'] },
      { when: (c) => c.flag('se_end_c'), lines: ['Banda de família! Eu toco o triângulo. Ninguém pediu, mas eu toco.'] },
      { when: (c) => c.flag('se_end_b'), lines: ['Eu visito o primo toda quinta. Ele me chama de relatório e eu finjo que gosto.'] },
      { when: (c) => c.flag('se_end_a'), lines: ['Relatório final: o senhor sentou, comeu bolo e entregou o trono. Parece que o plano era esse mesmo.'] },
      { when: (c) => c.done('se_rebeliao'), lines: ['Primo, eu vim só de visita. De graça. Mas dá para ver que o senhor sente falta de gente.'] },
    ],
  },
  violeta: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Notícias do vulcão chegam até as Trevas. O figurino do Evil melhorou depois de tudo isso. Eu continuo com a tesoura em dia.'] },
      { when: (c) => c.done('se_violeta'), lines: ['Chifre torto, capa sem caimento. Mas teatro é teatro. Eu apoio.'] },
    ],
  },
  brasa: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('se_end_a'), lines: ['A coroa ficou na festa. Pendurada no cabide, como enfeite. Combinado cumprido.'] },
      { when: (c) => ENDED(c), lines: ['A coroa está na forja, polida. Quem quiser, é só pedir e prometer não gritar.'] },
    ],
  },
  rei_dourado: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Soube de tudo. O diabo é um rei melhor sem coroa do que com ela. Eu paro de rir, mas só às quartas.'] },
    ],
  },
  cara_tranquilo: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('se_end_a'), lines: ['Foi uma ótima festa. Eu estava lá no cantinho. Ninguém notou, e foi perfeito.'] },
      { when: (c) => ENDED(c), lines: ['Tudo no seu tempo. O aniversário passou, mas o bolo de chocolate continua em dia.'] },
    ],
  },
  sahur_npc: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('se_end_c'), lines: ['Tum! Uma banda com anjo, diabo e laranja! O vulcão batia no ritmo! Eu até esqueci de reclamar do calor.'] },
      { when: (c) => c.flag('se_end_b'), lines: ['Tum... Eu sei que ele me chamou baixinho. Eu fui ao vulcão e fiquei até a madrugada, só ouvindo.'] },
      { when: (c) => c.done('se_laranja'), lines: ['Tum! O Evil precisa de gente por perto. Eu sei, porque eu também precisava e demorei para perceber.'] },
    ],
  },
  sahur_god_npc: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('se_end_c'), lines: ['Eu iluminei a cratera com muito cuidado. A luz fez sombra. Foi lindo.'] },
      { when: (c) => c.done('se_irmao'), lines: ['Eu espero, irmão. Eu sou bom nisso.'] },
    ],
  },
  pipoca: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O diabo do vulcão deu festa e eu levei pipoca! Eu sempre levo pipoca!'] },
    ],
  },
  soldier_captain: {
    rules: [
      { when: (c) => ENDED(c), lines: ['O vilão do vulcão voltou a ser assunto de conversa. Eu continuo achando o figurino um escândalo, no bom sentido.'] },
    ],
  },
};

export const SAHUR_EVIL_CAMPAIGN: CampaignDef = {
  id: 'sahur_evil',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: SAHUR_EVIL_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [
    { npcId: 'sahur_god_npc', x: EVIL_GOD_SPOT.x, y: EVIL_GOD_SPOT.y, afterMission: 'se_gelo' },
    { npcId: 'sahur_npc', x: EVIL_SAHUR_SPOT.x, y: EVIL_SAHUR_SPOT.y, afterMission: 'se_irmao' },
  ],
  summary: [
    'O Sahur Evil ama ser mau: é ambicioso, teatral e tem um figurino melhor que o de qualquer herói. Quer tomar o Trono do Vulcão, mas descobre que liderança exige aliados e que ser temido não é o mesmo que ser querido. Recruta capangas (Troll Face, Espinho, Violeta e Brasa), passa por três provas do trono, reprova na do coração e finge que passou, treina com o irmão anjo no Gelo e vê os capangas desistirem por falta de salário e de festa. No duelo final contra o Tank, o guardião do trono, escolhe entre uma festa, o trono sozinho, a banda dos irmãos ou o posto de vigia.',
    'Sahur Evil loves being bad: he is ambitious, theatrical and has a better costume than any hero. He wants to seize the Volcano Throne, but finds out that leading takes allies and that being feared is not the same as being liked. He recruits henchmen (Troll Face, Espinho, Violeta and Brasa), goes through the three trials of the throne, fails the one of the heart and pretends he passed, trains with his angel brother on the Ice and watches his henchmen quit for lack of pay and a party. In the final duel against Tank, the throne’s guardian, he chooses between a party, the throne alone, the brothers’ band or the guard post.',
    'Sahur Evil ama ser malo: es ambicioso, teatral y tiene un vestuario mejor que el de cualquier héroe. Quiere tomar el Trono del Volcán, pero descubre que liderar exige aliados y que ser temido no es lo mismo que ser querido. Recluta secuaces (Troll Face, Espinho, Violeta y Brasa), pasa tres pruebas del trono, reprueba la del corazón y finge que aprobó, entrena con su hermano ángel en el Hielo y ve a los secuaces renunciar por falta de sueldo y de fiesta. En el duelo final contra Tank, el guardián del trono, elige entre una fiesta, el trono en soledad, la banda de los hermanos o el puesto de vigía.',
    'Sahur Evil adore être méchant : il est ambitieux, théâtral et a un costume meilleur que celui de n’importe quel héros. Il veut prendre le Trône du Volcan, mais découvre que diriger demande des alliés et qu’être craint n’est pas être aimé. Il recrute des sbires (Troll Face, Espinho, Violeta et Brasa), passe les trois épreuves du trône, échoue à celle du cœur et fait semblant d’avoir réussi, s’entraîne avec son frère ange sur la Glace et voit ses sbires partir faute de salaire et de fête. Dans le duel final contre Tank, le gardien du trône, il choisit entre une fête, le trône en solitaire, le groupe des frères ou le poste de garde.',
    'サフール・イービルは悪役が大好き。野心家で芝居がかっていて、衣装はどんなヒーローよりも立派だ。火山の玉座を奪おうとするが、人を率いるには仲間が要ること、恐れられるのと好かれるのは違うことに気づく。子分（トロールフェイス、エスピーニョ、ヴィオレッタ、ブラーザ）を集め、玉座の三つの試練に挑み、心の試練に落ちたのに合格したふりをし、氷の島で天使の兄と稽古し、給料も祝宴もないと子分たちが去っていくのを見る。玉座の守護者タンクとの最後の決闘のあと、宴、ひとりきりの玉座、兄弟のバンド、見張りの持ち場のどれかを選ぶ。',
  ],
  tagline: ['O Trono do Vulcão', 'The Volcano Throne', 'El Trono del Volcán', 'Le Trône du Volcan', '火山の玉座'],
};
