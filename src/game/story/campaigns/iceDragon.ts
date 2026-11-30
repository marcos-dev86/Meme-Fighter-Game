import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { ICE_DRAGON_CUTSCENES } from './iceDragonCutscenes';
import { TANK_DOCK } from './tank';

/**
 * CAMPANHA DO DRAGÃO DE GELO: "Derreter sem se Desfazer". 15 missões principais em 6 atos, a missão final e 3 secretas.
 * Decisões fixas: a neve amolece porque a Grande Fornalha, escondida no fundo do vulcão, foi comprada do Troll Face pelo
 * Sahur Evil e roda à noite; o dragão aprende a pedir ajuda e a derreter sem desaparecer. O jogador começa no cume da Ilha
 * Gelada, ao lado da estátua do Sigma Boy (172, 552). A escolha final é com a Helga, no cume. As ilhas do gelo e do vulcão
 * abrem por bandeira (reward.flag isl_open_*) nas missões que antecedem a viagem.
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · Inverno Solitário';
const A2 = 'Ato 2 · Primeiro Degelo';
const A3 = 'Ato 3 · O Calor Alheio';
const A4 = 'Ato 4 · Fogo na Fornalha';
const A5 = 'Ato 5 · A Lenda do Sigma';
const A6 = 'Ato 6 · A Grande Fornalha';
const SEC = 'Segredos do Cume';

export const ICE_DRAGON_SPAWN = { x: 172, y: 552 };
/** Onde o Sahur Evil guarda a Grande Fornalha, na borda do vulcão (andável, conferido no mapa). */
export const ICE_FORNALHA_SPOT = { x: 1886, y: 336 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'ic_trilha', title: 'A Neve que Amolece', hint: 'A trilha virou lama. Fale com a Helga e com o Rocha, que sobem a montanha todo dia.', type: 'quest', chapter: A1, reward: { coins: 30, items: { bread: 2 }, xp: 80, flag: 'isl_open_gelo' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'alpinista', hint: 'Fale com a Helga, ao pé do penhasco gelado.', lines: ['A neve do cume está mole feito pudim. Eu subo todo dia e hoje afundei até o joelho.', 'Eu sei que você nos observa de longe, dragão. Se quiser ajudar, desça. Pedir ajuda não derrete ninguém.'] },
        { kind: 'talk', npcId: 'rocha', hint: 'Fale com o Rocha, que mora perto do iglu.', lines: ['A trilha vira lama às duas da tarde. Antes, o gelo aguentava até a noite.', 'Alguém está esquentando o mundo. Eu não sei quem, mas cheira a fumaça de forja.'] },
      ],
    },
  },
  {
    id: 'ic_leite', title: 'Leite Quente na Pedra', hint: 'Alguém deixa leite quente na pedra do caminho. Entre no refúgio do pico, abra o baú e fale com o Pedro Gélido.', type: 'quest', chapter: A1, requires: ['ic_trilha'], reward: { coins: 40, xp: 110 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'casa_pico', hint: 'Entre no refúgio do pico.' },
        { kind: 'pickups', ids: ['chest_casa_pico'], hint: 'Abra o baú do refúgio.' },
        { kind: 'talk', npcId: 'mercador_gelo', hint: 'Fale com o Pedro Gélido.', lines: ['Leite quente na pedra? Eu nunca deixei. Quem deixa é um mercador distraído, e quem bebe é alguém que eu nunca vi.', 'Aliás, o leite sempre some até meio-dia. Alguém está com sede de companhia.'] },
      ],
    },
  },
  {
    id: 'ic_bichos', title: 'Os Bichos do Degelo', hint: 'Os bichos do degelo acordaram cedo demais. Derrote 5 deles e conte ao Rocha.', type: 'quest', chapter: A1, requires: ['ic_leite'], reward: { coins: 40, xp: 120 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 bichos do degelo perto da trilha.' },
        { kind: 'talk', npcId: 'rocha', hint: 'Conte ao Rocha.', lines: ['Cinco a menos e a trilha ficou mais segura. Mas o frio não voltou, e isso é o que me preocupa.', 'Eu não entendo de vulcão. Mas a Helga disse que você deveria conhecer a Ilha Principal. Tem sorvete lá.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'ic_barco', title: 'Descendo a Montanha', hint: 'Pela primeira vez, desça a montanha e pegue o barco para a Ilha Principal.', type: 'discover', chapter: A2, requires: ['ic_bichos'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'main' },
  },
  {
    id: 'ic_sorvete', title: 'O Gosto do Verão', hint: 'A Marina e o Toinho vendem sorvete. Prove o que é o calor sem se desfazer.', type: 'quest', chapter: A2, requires: ['ic_barco'], reward: { coins: 40, items: { bread: 2 }, xp: 130 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'marina', hint: 'Fale com a Marina, na praça.', lines: ['Um dragão de gelo na minha loja! Cuidado com a vitrine: o sorvete tem medo de você.', 'Experimente o de morango. Não derreta no balcão, por favor, que eu limpei hoje.'] },
        { kind: 'talk', npcId: 'toinho', hint: 'Fale com o Toinho.', lines: ['Sorvete de coco, sorvete de limão, sorvete de neve? Neve eu não vendo, é com você.', 'O sorvete derrete e ninguém chora. Faz parte, dragão. Faz parte.'] },
      ],
    },
  },
  {
    id: 'ic_gadigago', title: 'O Primeiro Desafiante', hint: 'O Gadigago quer testar o dragão do frio. Aceite o duelo na praça.', type: 'battle', chapter: A2, requires: ['ic_sorvete'],
    objective: { kind: 'battle', giver: 'rival', opponent: 'gadigago', stageKey: 'stage_1', reward: 100, offerTitleKey: 'quest_ic_gadigago_offer' },
    dialogue: {
      unstarted: ['Um dragão de gelo na praça! Eu preciso ver se aguenta a pressão do verão e do meu punho.', 'Em guarda, Cume. Quero ser o primeiro a te desafiar.'],
      active: ['Frio ou calor, não importa: vamos ver quem derrete primeiro.'],
      completed: ['Você derreteu um pouco e continuou de pé. Isso é raro. Pode contar comigo se precisar.'],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'ic_sopa', title: 'A Sopa que Ferve Sozinha', hint: 'No acampamento, a sopa ferve sozinha. Entre no salão, abra o baú e fale com o Irmão Tico.', type: 'quest', chapter: A3, requires: ['ic_gadigago'], reward: { coins: 50, xp: 170 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'salao_camp', hint: 'Entre no salão do acampamento.' },
        { kind: 'pickups', ids: ['chest_salao_camp'], hint: 'Abra o baú do salão.' },
        { kind: 'talk', npcId: 'tico', hint: 'Fale com o Irmão Tico.', lines: ['A sopa ferve sozinha desde a madrugada. Eu não toquei no fogo, juro pela minha túnica.', 'O calor vem de baixo da terra, do lado leste. Do vulcão, dizem. Não é natural.'] },
      ],
    },
  },
  {
    id: 'ic_ferro', title: 'Testando o Frio', hint: 'O Capitão Ferro quer testar o frio do dragão num duelo. Aceite.', type: 'battle', chapter: A3, requires: ['ic_sopa'], reward: { flag: 'isl_open_vulcao' },
    objective: { kind: 'battle', giver: 'soldier_captain', opponent: 'soldier', stageKey: 'stage_4', reward: 110, offerTitleKey: 'quest_ic_ferro_offer' },
    dialogue: {
      unstarted: ['Um dragão de gelo e uma sopa que ferve sozinha: eu desconfio de coincidência. Prove o seu frio.', 'Em guarda. A Legião mede o inverno em golpes.'],
      active: ['Disciplina de neve, dragão. Respire fundo e segure o gelo.'],
      completed: ['O frio é verdadeiro. Peço desculpas e liberto a passagem para o vulcão: se a sopa ferve, o problema está lá.'],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'ic_horario', title: 'O Horário da Fornalha', hint: 'No vulcão, o Tank sabe o horário em que a Grande Fornalha liga. Fale com ele e com o Brasa.', type: 'quest', chapter: A4, requires: ['ic_ferro'], reward: { coins: 60, xp: 190 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Fale com o Tank, no posto do vulcão.', lines: ['Fornalha? Existe uma, no fundo, sim. Liga à noite e desliga de manhã. Eu não perguntei de quem é.', 'Meu posto é a passagem, não o fogo. Mas o horário eu sei: as dez da noite, em ponto.'] },
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro.', lines: ['A Grande Fornalha é de outro tamanho. Meu fogo aquece uma casa, o dela esquenta um continente.', 'Alguém comprou o projeto de um vendedor sorridente. Ouvi falar que se chama Troll Face.'] },
      ],
    },
  },
  {
    id: 'ic_troll', title: 'O Vendedor Sorridente', hint: 'O Troll Face vendeu a fornalha. Ele só confessa depois de um duelo. Aceite.', type: 'battle', chapter: A4, requires: ['ic_horario'],
    objective: { kind: 'battle', giver: 'troll_trapaceiro', opponent: 'troll_face', stageKey: 'stage_8', reward: 130, offerTitleKey: 'quest_ic_troll_offer' },
    dialogue: {
      unstarted: ['Fornalha? Eu vendo muita coisa, dragão. Um tijolo, um mapa, uma fornalha. Eu esqueço o comprador.', 'Mas vença-me e a memória volta, hehe.'],
      active: ['Um dragão gelado não pode perder para um troll quente. Em guarda.'],
      completed: ['Tá bom, tá bom. O comprador foi o Sahur Evil. Ele liga a fornalha toda noite. Não me denuncie, eu só vendo.'],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'ic_volta', title: 'De Volta ao Cume', hint: 'Volte à Ilha Gelada pelo barco: o Pedro Gélido e o Sigma Boy têm a versão gentil da lenda.', type: 'discover', chapter: A5, requires: ['ic_troll'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'gelo' },
  },
  {
    id: 'ic_lenda', title: 'A Versão Gentil da Lenda', hint: 'Converse com o Pedro Gélido e com o Sigma Boy: a lenda sempre foi outra.', type: 'quest', chapter: A5, requires: ['ic_volta'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'mercador_gelo', hint: 'Fale com o Pedro Gélido, no refúgio do pico.', lines: ['A versão gentil: o alpinista não precisava de coragem nem de corda. Só precisava que alguém sentasse perto.', 'E o leite? Fui eu, sim. Deixei na pedra porque sabia que alguém estava com sede.'] },
        { kind: 'talk', npcId: 'moai', hint: 'Fale com o Sigma Boy, na estátua.', lines: ['Sigma, sigma. A lenda diz que derreter não é desaparecer. É mudar de estado e continuar presente.', 'Você é feito de neve, não de pedra. Pode mudar sem deixar de ser você. Olhe no espelho do frio.'] },
      ],
    },
  },
  {
    id: 'ic_reflexo', title: 'O Espelho do Frio', hint: 'No espelho do frio, o dragão enfrenta o próprio reflexo. Fale com o Sigma Boy e aceite.', type: 'battle', chapter: A5, requires: ['ic_lenda'],
    objective: { kind: 'battle', giver: 'moai', opponent: 'ice_dragon', stageKey: 'stage_6', reward: 140, offerTitleKey: 'quest_ic_reflexo_offer' },
    dialogue: {
      unstarted: ['Sigma, sigma. O espelho do frio mostra quem você era antes de pedir ajuda: sozinho e seco.', 'Enfrente-o sem fugir. Ele só quer ser ouvido.'],
      active: ['O reflexo copia seu golpe. Aprenda a golpear diferente.'],
      completed: ['Você venceu o espelho sem quebrá-lo. Isso é sabedoria, mesmo que seja só um reflexo.'],
    },
  },
  // ---------------------------------------------------------------- Ato 6
  {
    id: 'ic_noite', title: 'A Vizinha do Fim do Mundo', hint: 'A Penumbra Parente entende o silêncio. Fale com ela e siga ao cais do vulcão antes das dez da noite.', type: 'quest', chapter: A6, requires: ['ic_reflexo'], reward: { coins: 70, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'penumbra', hint: 'Fale com a Penumbra Parente, no canto sudoeste do mapa.', lines: ['Você veio. Fez bem. Eu entendo o silêncio, mas ele nunca me abraçou.', 'A fornalha liga às dez, no fundo do vulcão. Vá. Eu aqueço o chá para quando voltar.'] },
        { kind: 'reach', x: TANK_DOCK.x, y: TANK_DOCK.y, r: 10, hint: 'Chegue ao cais do vulcão.' },
      ],
    },
  },
  {
    id: 'ic_fornalha', title: 'A Grande Fornalha', hint: 'O Sahur Evil guarda a Grande Fornalha na borda do vulcão. Fale com ele: é hora do duelo.', type: 'battle', chapter: A6, requires: ['ic_noite'],
    objective: { kind: 'battle', giver: 'sahur_evil_npc', opponent: 'sahur_evil', stageKey: 'stage_11', reward: 180, offerTitleKey: 'quest_ic_fornalha_offer' },
    dialogue: {
      unstarted: ['Eu comprei a Grande Fornalha com o meu dinheiro. Ninguém me disse que o inverno era de ninguém.', 'Se quiser apagá-la, enfrente o calor do tronco diabo.'],
      active: ['Gelo contra brasa, dragão. Vamos ver quem esfria primeiro.'],
      completed: ['Perdi. A fornalha é sua para apagar ou congelar. Eu só queria que o mundo ficasse quente de verdade.'],
    },
  },
  {
    id: 'ic_final', title: FINAL_TITLE, hint: 'Volte ao cume e fale com a Helga: decida o que será da fornalha e da montanha.', type: 'quest', chapter: A6, final: true, requires: ['ic_fornalha'],
    objective: { kind: 'flag', flag: 'ic_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'ic_sec_leite', title: 'O Leite Sempre Some', hint: 'O Pedro Gélido jura que o leite some todo dia até meio-dia. Fale com ele depois de limpar a trilha.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['ic_leite'], discover: { talk: 'mercador_gelo' }, reward: { coins: 90, xp: 240, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros para vigiar a pedra do leite.' },
        { kind: 'talk', npcId: 'mercador_gelo', hint: 'Volte ao Pedro Gélido.', lines: ['Cinco monstros e ninguém tocou no leite! Ou o bebedor sumiu, ou já te conhece de vista.', 'Hoje deixo dois copos. Um é seu, dragão.'] },
      ],
    },
  },
  {
    id: 'ic_sec_sigma', title: 'O Sorriso da Estátua', hint: 'O Sigma Boy diz que a estátua tem um segredo no sorriso. Chegue ao nível 10 e volte a ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['ic_lenda'], discover: { talk: 'moai' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 10, hint: 'Chegue ao nível 10 para entender a rachadura do sorriso.' },
        { kind: 'talk', npcId: 'moai', hint: 'Volte ao Sigma Boy.', lines: ['Sigma, sigma. Uma rachadura no sorriso não é defeito: é por onde a luz entra.', 'Se um dia a estátua rachar, não conserte. Sente ao lado dela e fale em voz alta.'] },
      ],
    },
  },
  {
    id: 'ic_sec_penumbra', title: 'O Chá da Penumbra', hint: 'A Penumbra guardou um chá especial no baú da casa da montanha. Abra o baú e leve a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['ic_horario'], discover: { talk: 'penumbra' }, reward: { coins: 120, xp: 300, items: { w_dagger: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'pickups', ids: ['chest_casa_montanha'], hint: 'Abra o baú da casa da montanha: o chá está lá.' },
        { kind: 'talk', npcId: 'penumbra', hint: 'Leve o chá à Penumbra.', lines: ['Chá de hortelã gelada! Eu tinha esquecido do gosto. É estranho: é doce e frio, como você.', 'A solidão é um jeito educado de proteger os outros do frio, mas companhia também é. Obrigada.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'ic_final',
    npcId: 'alpinista',
    afterMission: 'ic_fornalha',
    intro: [
      '*A Helga espera no cume, ao lado do Rocha e da estátua do Sigma Boy, com uma panela de sopa que ferve só porque está no fogo.*',
      'A Grande Fornalha está parada, dragão. O Sahur Evil foi vencido e o vulcão suspira. O convite para o jantar é seu, mas a decisão sobre a fornalha ainda é sua também.',
      'Há três jeitos: apagar a fornalha e vir jantar conosco; congelar o vulcão inteiro para o inverno nunca mais acabar; ou abrir o cume ao verão um dia por ano, como o Sigma ensinou. Qual é o seu?',
    ],
    options: [
      { id: 'apagar', label: 'Apagar a Grande Fornalha e aceitar o convite para o jantar da Helga e do Rocha.', lines: ['O dragão sopra uma neve fina sobre a fornalha, que se apaga com um estalo seco. O vulcão suspira. Depois sobe ao cume com a Helga, a pé, para o jantar.'], flags: ['ic_end_a', 'ic_choice_done'], xp: 250 },
      { id: 'congelar', label: 'Congelar a Grande Fornalha e o vulcão inteiro para o inverno nunca mais acabar.', lines: ['O dragão respira fundo e o gelo corre pelo vulcão como um rio ao contrário. A fornalha para, o fogo vira cristal e a ilha amanhece branca.'], flags: ['ic_end_b', 'ic_choice_done'], xp: 250 },
      { id: 'sigma', label: 'Aceitar a Sabedoria do Sigma Boy no espelho do frio e derreter de propósito, um dia por ano.', lines: ['O dragão olha o espelho do frio, sorri e deixa uma gota correr da asa. "Um dia por ano. O resto do tempo, inverno."'], flags: ['ic_end_c', 'ic_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'ic_end_a', flag: 'ic_end_a', kind: 'union', cutsceneId: 'ic_end_a',
    title: ['DERRETER SEM SE DESFAZER', 'TO MELT WITHOUT UNDOING', 'DERRETIRSE SIN DESHACERSE', 'FONDRE SANS SE DÉFAIRE', '溶けても消えない'],
    lines: [
      ['A Grande Fornalha se apagou com um estalo seco, e o vulcão suspirou.', 'The Great Furnace went out with a dry crack, and the volcano sighed.', 'El Gran Horno se apagó con un chasquido seco, y el volcán suspiró.', 'La Grande Fournaise s’est éteinte dans un claquement sec, et le volcan a soupiré.', '大炉は乾いた音を立てて消え、火山はため息をついた。'],
      ['A neve endureceu em uma noite.', 'The snow hardened in one night.', 'La nieve se endureció en una noche.', 'La neige a durci en une nuit.', '雪は一晩で固くなった。'],
      ['Pedro Gélido trouxe um sorvete de neve que derrete rápido. "Faz parte."', 'Pedro Gélido brought a snow ice cream that melts fast. "It is part of it."', 'Pedro Gélido trajo un helado de nieve que se derrite rápido. "Es parte de esto."', 'Pedro Gélido a apporté une glace à la neige qui fond vite. « Ça fait partie du jeu. »', 'ペドロ・ジェリドは溶けやすい雪のアイスを持ってきた。「それも込みさ」'],
      ['A estátua do Sigma Boy ganhou uma rachadura bonita no sorriso. O dragão sentou ao lado dela e passou a tarde falando em voz alta.', 'The Sigma Boy statue gained a lovely crack in its smile. The dragon sat beside it and spent the afternoon speaking aloud.', 'La estatua de Sigma Boy ganó una grieta hermosa en la sonrisa. El dragón se sentó a su lado y pasó la tarde hablando en voz alta.', 'La statue de Sigma Boy a gagné une jolie fissure dans son sourire. Le dragon s’est assis à côté et a passé l’après-midi à parler à voix haute.', 'シグマボーイの像の笑顔に美しいひびが入った。ドラゴンはその隣に座り、午後ずっと声に出して語った。'],
      ['A montanha deixou de parecer refúgio e passou a ser casa.', 'The mountain stopped feeling like a refuge and became home.', 'La montaña dejó de parecer refugio y pasó a ser hogar.', 'La montagne a cessé d’être un refuge et est devenue un foyer.', '山は隠れ家ではなく、家になった。'],
    ],
  },
  {
    id: 'ic_end_b', flag: 'ic_end_b', kind: 'glory', cutsceneId: 'ic_end_b',
    title: ['O INVERNO ETERNO', 'THE ETERNAL WINTER', 'EL INVIERNO ETERNO', 'L’HIVER ÉTERNEL', '終わらない冬'],
    lines: [
      ['O mundo esfriou e o inverno voltou ao normal.', 'The world cooled and winter returned to normal.', 'El mundo se enfrió y el invierno volvió a la normalidad.', 'Le monde s’est refroidi et l’hiver est revenu à la normale.', '世界は冷え、冬は元に戻った。'],
      ['Mas a Ilha do Vulcão ficou sob gelo.', 'But the Volcano Island stayed under ice.', 'Pero la Isla del Volcán quedó bajo hielo.', 'Mais l’Île du Volcan est restée sous la glace.', 'だが火山の島は氷に閉ざされた。'],
      ['Brasa e Espinho se mudaram para a Ilha Principal.', 'Brasa and Espinho moved to the Main Island.', 'Brasa y Espinho se mudaron a la Isla Principal.', 'Brasa et Espinho ont déménagé sur l’Île Principale.', 'ブラサとエスピーニョは本島へ引っ越した。'],
      ['O dragão tinha a montanha para si e ninguém para dividir.', 'The dragon had the mountain to himself and no one to share it with.', 'El dragón tenía la montaña para sí y nadie con quien compartirla.', 'Le dragon avait la montagne pour lui seul et personne avec qui la partager.', 'ドラゴンは山を独り占めしたが、分かち合う相手はいなかった。'],
      ['Um final de vitória solitária.', 'An ending of lonely victory.', 'Un final de victoria solitaria.', 'Une fin de victoire solitaire.', '孤独な勝利の結末。'],
    ],
  },
  {
    id: 'ic_end_c', flag: 'ic_end_c', kind: 'power', cutsceneId: 'ic_end_c',
    title: ['A PRIMAVERA DO SIGMA', 'SIGMA’S SPRING', 'LA PRIMAVERA DE SIGMA', 'LE PRINTEMPS DE SIGMA', 'シグマの春'],
    lines: [
      ['O dragão aceitou a Sabedoria do Sigma Boy no espelho do frio.', 'The dragon accepted Sigma Boy’s Wisdom in the mirror of the cold.', 'El dragón aceptó la Sabiduría de Sigma Boy en el espejo del frío.', 'Le dragon a accepté la Sagesse de Sigma Boy dans le miroir du froid.', 'ドラゴンは冷気の鏡の中でシグマボーイの知恵を受け入れた。'],
      ['Passou a derreter de propósito: um dia por ano abre o cume ao verão.', 'He began to melt on purpose: one day a year he opens the summit to summer.', 'Empezó a derretirse a propósito: un día al año abre la cima al verano.', 'Il s’est mis à fondre exprès : un jour par an, il ouvre le sommet à l’été.', '彼はわざと溶けるようになった。年に一日、山頂に夏を迎える。'],
      ['A ilha floresce nesse dia, e o resto do ano volta o inverno.', 'The island blooms that day, and the rest of the year winter returns.', 'La isla florece ese día, y el resto del año vuelve el invierno.', 'L’île fleurit ce jour-là, et le reste de l’année l’hiver revient.', 'その日、島は花開き、残りの日々は冬に戻る。'],
      ['Helga e Rocha o chamam de "o Dragão das Duas Estações".', 'Helga and Rocha call him "the Dragon of Two Seasons".', 'Helga y Rocha lo llaman "el Dragón de las Dos Estaciones".', 'Helga et Rocha l’appellent « le Dragon des Deux Saisons ».', 'ヘルガとロシャは彼を「二つの季節のドラゴン」と呼ぶ。'],
      ['Um final de equilíbrio.', 'An ending of balance.', 'Un final de equilibrio.', 'Une fin d’équilibre.', '均衡の結末。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('ic_end_a') || c.flag('ic_end_b') || c.flag('ic_end_c');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  alpinista: {
    rules: [
      { when: (c) => c.flag('ic_end_b'), lines: ['Inverno eterno, só que sem vizinho. A sopa já não tem para quem ferver.'] },
      { when: (c) => ENDED(c), lines: ['Jantar de domingo no cume, e o dragão chegou antes de todos. Pela primeira vez, trouxe o próprio prato.'] },
      { when: (c) => c.done('ic_fornalha'), lines: ['A fornalha está parada. Falta a sua decisão, dragão. Eu espero no cume.'] },
      { when: (c) => c.done('ic_trilha'), lines: ['Você desceu! Só de saber que o frio sabe pedir ajuda, eu já sorrio.'] },
    ],
  },
  rocha: {
    rules: [
      { when: (c) => ENDED(c), lines: ['O dragão sentou conosco à mesa. Eu esperava gelo na sopa. Veio só uma risada.'] },
      { when: (c) => c.done('ic_bichos'), lines: ['A trilha melhorou. Procure o sorvete, e depois a lenda.'] },
    ],
  },
  mercador_gelo: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Leite quente na pedra todos os dias, e agora o bebedor aparece para agradecer.'] },
      { when: (c) => c.done('ic_lenda'), lines: ['A lenda gentil não é invenção minha: eu só reuni os pedaços e deixei o leite.'] },
    ],
  },
  moai: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Sigma, sigma. Uma rachadura bonita no meu sorriso. Eu sempre soube que a luz entraria por ali.'] },
      { when: (c) => c.done('ic_reflexo'), lines: ['Você venceu o espelho sem quebrá-lo. Agora vá apagar o que não é natural.'] },
    ],
  },
  penumbra: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Voltou! O chá está quente e, para variar, ninguém precisa de silêncio.'] },
      { when: (c) => c.done('ic_noite'), lines: ['Boa sorte no vulcão. Eu aqueço o chá enquanto isso.'] },
    ],
  },
  marina: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O sorvete de neve que o Pedro vende tem sucesso. Derrete rápido, e todo mundo volta para comprar outro.'] },
      { when: (c) => c.done('ic_sorvete'), lines: ['O sorvete derrete e ninguém chora. Faz parte, e você entendeu.'] },
    ],
  },
  toinho: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.done('ic_sorvete'), lines: ['Sorvete de neve? Eu quero a receita, dragão. Prometo derreter rápido.'] },
    ],
  },
  rival: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu fui o primeiro a te desafiar, e ainda guardo o recorde: dez segundos de pé, ainda congelado.'] },
      { when: (c) => c.done('ic_gadigago'), lines: ['Você derreteu um pouco e não se desfez. Respeito.'] },
    ],
  },
  tico: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A sopa parou de ferver sozinha. Alguém apagou o calor alheio. Eu agradeço em oração.'] },
      { when: (c) => c.done('ic_sopa'), lines: ['O calor vem do leste, do vulcão. Siga o fio da sopa.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Registrado: o dragão de gelo passou no teste do frio e do jantar. Nota máxima, com louvor.'] },
      { when: (c) => c.done('ic_ferro'), lines: ['A passagem para o vulcão está livre. O frio é real e a minha desconfiança acabou.'] },
    ],
  },
  tank_vulcao: {
    rules: [
      { when: (c) => c.flag('ic_end_b'), lines: ['O vulcão virou gelo. Meu posto também. Eu cumpro o dever de ficar parado, mas está frio demais.'] },
      { when: (c) => ENDED(c), lines: ['A fornalha apagou e eu informei o horário certo. Cumpri o dever sem saber o motivo.'] },
      { when: (c) => c.done('ic_horario'), lines: ['Dez da noite, em ponto. Eu não pergunto, mas anoto.'] },
    ],
  },
  brasa: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('ic_end_b'), lines: ['Minha forja virou gelo. Vou para a Ilha Principal, onde o martelo ainda esquenta.'] },
      { when: (c) => ENDED(c), lines: ['Só a minha forja ficou acesa. É do tamanho que deve ser: uma casa, não um continente.'] },
      { when: (c) => c.done('ic_horario'), lines: ['Procure o Troll Face. Ele vende projetos e esquece os compradores.'] },
    ],
  },
  troll_trapaceiro: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Entregue um sorvete de neve ao dragão, de graça. Pela primeira vez, vendi com alma leve.'] },
      { when: (c) => c.done('ic_troll'), lines: ['Hehe. A fornalha não era minha culpa. Eu só vendi o projeto.'] },
    ],
  },
  sahur_evil_npc: {
    kind: 'enemy',
    rules: [
      { when: (c) => ENDED(c), lines: ['(Uma poça de brasa fria, com um bilhete: "Eu só queria um verão de verdade.")'] },
      { when: (c) => c.done('ic_fornalha'), lines: ['Perdi. A fornalha é sua para apagar ou congelar.'] },
    ],
  },
  bento: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Um dragão de gelo que derrete e volta ao normal: coisa de livro antigo. Fico feliz de ter visto.'] },
    ],
  },
};

export const ICE_DRAGON_CAMPAIGN: CampaignDef = {
  id: 'ice_dragon',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: ICE_DRAGON_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [
    { npcId: 'sahur_evil_npc', x: ICE_FORNALHA_SPOT.x, y: ICE_FORNALHA_SPOT.y, afterMission: 'ic_noite' },
  ],
  summary: [
    'Sozinho no alto da montanha, o Dragão de Gelo vê a neve amolecer sem explicação. Descobre que não sabe pedir ajuda e decide aprender: desce a montanha pela primeira vez, atravessa o mundo atrás de quem está roubando o inverno e entende o que a lenda do Sigma Boy sempre quis dizer: derreter não é desaparecer. No fim, escolhe entre apagar a fornalha e jantar com os amigos, congelar o vulcão inteiro ou derreter de propósito um dia por ano.',
    'Alone atop the mountain, the Ice Dragon watches the snow soften without explanation. He finds he does not know how to ask for help and decides to learn: he comes down the mountain for the first time, crosses the world looking for whoever is stealing winter and understands what the Sigma Boy legend always meant: melting is not vanishing. In the end he chooses between putting out the furnace and dining with friends, freezing the whole volcano, or melting on purpose one day a year.',
    'Solo en lo alto de la montaña, el Dragón de Hielo ve cómo la nieve se ablanda sin explicación. Descubre que no sabe pedir ayuda y decide aprender: baja la montaña por primera vez, cruza el mundo tras quien le roba el invierno y entiende lo que siempre quiso decir la leyenda de Sigma Boy: derretirse no es desaparecer. Al final elige entre apagar el horno y cenar con los amigos, congelar todo el volcán o derretirse a propósito un día al año.',
    'Seul au sommet de la montagne, le Dragon de Glace voit la neige ramollir sans explication. Il découvre qu’il ne sait pas demander de l’aide et décide d’apprendre : il descend la montagne pour la première fois, traverse le monde à la recherche de celui qui vole l’hiver et comprend ce que la légende de Sigma Boy a toujours voulu dire : fondre n’est pas disparaître. À la fin, il choisit entre éteindre la fournaise et dîner avec ses amis, geler tout le volcan ou fondre exprès un jour par an.',
    '山頂でひとり、氷のドラゴンは理由もなく雪が緩んでいくのを見ている。助けの求め方を知らないと気づき、学ぶことにする。初めて山を下り、冬を盗む者を探して世界を渡り、シグマボーイの伝説の本当の意味を悟る。溶けることは消えることではない。最後に、大炉を消して友と夕食をとるか、火山ごと凍らせるか、年に一日だけわざと溶けるかを選ぶ。',
  ],
  tagline: ['Derreter sem se Desfazer', 'To Melt Without Undoing', 'Derretirse sin Deshacerse', 'Fondre sans se Défaire', '溶けても消えない'],
};
