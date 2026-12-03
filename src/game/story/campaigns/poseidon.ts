import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { POSEIDON_CUTSCENES } from './poseidonCutscenes';

/**
 * CAMPANHA DO KUROSHIO (id interno 'poseidon'): "O Ninja das Marés". 15 missões principais em 6 atos (a 15ª é a final), 4 secretas e 1 escolha com 3 finais.
 * O ninja dos mares acorda no cais depois de séculos de sono, encontra o mar cheio de mergulhadores e reúne o clã. As missões usam os
 * eventos reais do mergulho (bandeiras dive_site_*, baús, criaturas, NPCs do fundo e o Sea Beast). Mergulhar é livre em qualquer
 * personagem, então a campanha não abre ilhas. Maior Fôlego debaixo d'Água é a habilidade de Exploração do Kuroshio (mergulho); a Maré
 * Contrária é a do Versus. A escolha final é com o Zeca, no cais da Ilha Principal. As quatro secretas são as paredes secretas do mar
 * (diveSites.POSEIDON_SECRET_OF_WALL revela cada uma).
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · O Despertar';
const A2 = 'Ato 2 · O Clã Perdido';
const A3 = 'Ato 3 · Atlântida';
const A4 = 'Ato 4 · Os Mares Extremos';
const A5 = 'Ato 5 · O Leviatã';
const A6 = 'Ato 6 · O Selo da Maré';
const SEC = 'Segredos do Fundo';

/** No cais da Ilha Principal, ao lado do Zeca (andável, conferido no mapa). */
export const POSEIDON_SPAWN = { x: 1522, y: 890 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'po_despertar', title: 'O Ninja Acorda Molhado', hint: 'O Kuroshio acordou no cais e o mar está cheio de gente. Fale com o Zeca e mergulhe pela primeira vez.', type: 'quest', chapter: A1, reward: { coins: 40, xp: 90, items: { bubble_potion: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'zeca', hint: 'Fale com o Zeca, no cais.', lines: ['Kuroshio?! Um ninja de máscara, ensopado, no meu cais. Eu pesco aqui há quarenta anos e nunca vi o senhor chegar. Nem ouvi.', 'O mar mudou, mestre. Tem mergulhador de pé de pato, fantasma de capitão e um bicho enorme no fundo. Dê uma olhada, mas respire direito.'] },
        { kind: 'flag', flag: 'dive_first', hint: 'Toque em MERGULHAR perto da água e entre no mar pela primeira vez.' },
      ],
    },
  },
  {
    id: 'po_recife', title: 'O Pato do Recife', hint: 'Há um pato ensinando mergulho no Recife do Pato. Nade até lá, abra um baú e fale com ele.', type: 'quest', chapter: A1, requires: ['po_despertar'], reward: { coins: 60, xp: 130, items: { kelp_snack: 2 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'flag', flag: 'dive_site_recife_pato', hint: 'Mergulhe na costa da Ilha Principal e entre no Recife do Pato.' },
        { kind: 'flag', flag: 'dive_first_chest', hint: 'Abra o primeiro baú do fundo do mar.' },
        { kind: 'talk', npcId: 'instrutor_pato', hint: 'Fale com o Instrutor Pato.', lines: ['Quá! Um ninja de verdade, de máscara! Eu ensino mergulho há dez anos e é a primeira vez que o aluno respira mais do que eu.', 'O seu fôlego é lendário, mestre. Não conte para os turistas, eles pedem reembolso.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'po_naufragio', title: 'O Diário do Capitão', hint: 'O Naufrágio do Capitão Meme guarda o fantasma de um velho aliado do clã. Entre, ache o diário no convés e mostre a ele.', type: 'quest', chapter: A2, requires: ['po_recife'], reward: { coins: 90, xp: 170, items: { air_flask: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'flag', flag: 'dive_site_naufragio', hint: 'Nade até a entrada do Naufrágio do Capitão Meme (no mar, perto do cais da ilha oeste).' },
        { kind: 'flag', flag: 'wreck_logbook_found', hint: 'Abra o baú do convés: o diário do capitão está lá.' },
        { kind: 'talk', npcId: 'fantasma_capitao', hint: 'Mostre o diário ao fantasma do capitão.', lines: ['O meu diário! Mestre, eu juro que os piratas me enganaram. Eu só queria fazer um cruzeiro.', 'O clã da Maré Negra está disperso desde a tempestade. Procure o guardião no fundo, ele ainda está de plantão.'] },
      ],
    },
  },
  {
    id: 'po_caverna', title: 'As Águas-vivas do Esconderijo', hint: 'As águas-vivas ocuparam um esconderijo antigo do clã. Entre e derrote uma Água-viva Rosa Venenosa.', type: 'quest', chapter: A2, requires: ['po_naufragio'], reward: { coins: 110, xp: 210 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'flag', flag: 'dive_site_caverna', hint: 'Nade até a entrada da Caverna das Águas-vivas (no mar, perto do cais da Ilha Misteriosa).' },
        { kind: 'flag', flag: 'dive_beat_jelly_pink', hint: 'Derrote uma Água-viva Rosa Venenosa. Cuidado com o veneno.' },
      ],
    },
  },
  {
    id: 'po_ruinas', title: 'A Tábua do Leviatã', hint: 'As ruínas guardam uma tábua com o nome do monstro. Entre, abra o baú da sala leste e mostre à Dra. Lia.', type: 'quest', chapter: A2, requires: ['po_caverna'], reward: { coins: 130, xp: 250 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'flag', flag: 'dive_site_ruinas', hint: 'Nade até a entrada das Ruínas dos Fragmentos (no mar, perto do cais da ilha dos fragmentos).' },
        { kind: 'flag', flag: 'ruins_tablet_found', hint: 'Abra o baú da sala leste das Ruínas.' },
        { kind: 'talk', npcId: 'pesquisadora_lia', hint: 'Mostre a tábua à Dra. Lia.', lines: ['Mestre! A tábua fala de um Leviatã que acordou junto com o senhor. Pelas minhas contas, ele deve estar com fome e com saudade.', 'Ele observa quem o enfrenta e aprende. Eu pensei que isso fosse uma lista de compras, juro.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'po_atlantis', title: 'De Volta a Atlântida', hint: 'A base secreta do clã ainda está de pé. Nade até a entrada de Atlântida (no mar, perto do cais do vulcão).', type: 'quest', chapter: A3, requires: ['po_ruinas'], reward: { coins: 150, xp: 300, items: { pearl: 1 } },
    objective: { kind: 'flag', flag: 'dive_site_atlantis' },
  },
  {
    id: 'po_chave', title: 'A Chave do Guardião', hint: 'A chave do clã está num baú de Atlântida. Abra o baú do canto sudeste e mostre ao Guardião Tritão.', type: 'quest', chapter: A3, requires: ['po_atlantis'], reward: { coins: 170, xp: 340 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'flag', flag: 'atlantis_key_found', hint: 'Abra o baú no canto sudeste de Atlântida.' },
        { kind: 'talk', npcId: 'guardiao_tritao', hint: 'Mostre a chave ao Guardião Tritão.', lines: ['Mestre! Eu estou de plantão desde o ano 300 e o senhor demorou, mas o plantão acabou. A chave é sua.', 'Eu aguardei três séculos para fazer isto: continência! Pronto. Posso tirar uma soneca?'] },
      ],
    },
  },
  {
    id: 'po_corte', title: 'O Clã Reunido', hint: 'Falta reunir o clã em Atlântida: fale com o Cientista Nemo, com o Sereio Gigachad e com o Mercador do Cardume.', type: 'quest', chapter: A3, requires: ['po_chave'], reward: { coins: 190, xp: 380, items: { kelp_snack: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'cientista_nemo', hint: 'Fale com o Cientista Nemo, em Atlântida.', lines: ['O Kuroshio! Eu cataloguei o mar inteiro e nunca consegui catalogar o senhor. O senhor mudou de profundidade?', 'Eu anoto tudo: o mar mudou, o fundo mudou, o senhor não mudou nada. Que alívio.'] },
        { kind: 'talk', npcId: 'sereio_meme', hint: 'Fale com o Sereio Gigachad.', lines: ['Mestre. Hoje é dia de perna, mas eu abro uma exceção para o ninja. O senhor voltou na hora certa.', 'O Leviatã anda inquieto. Quando o senhor acordou, ele também acordou. Uma coincidência bem estranha.'] },
        { kind: 'talk', npcId: 'mercador_cardume', hint: 'Fale com o Mercador do Cardume.', lines: ['O dono do mar! Comprei ostras do senhor há trezentos anos e ainda não paguei. Desconto para o mestre, de coração.', 'Se precisar de poção de bolha, eu tenho. A maré anda mais cara do que o senhor lembra.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'po_lagoa', title: 'A Lagoa do Acampamento', hint: 'Uma lagoa de água doce também esconde passagens do clã. Mergulhe na Lagoa do Acampamento (no mar, perto do acampamento).', type: 'quest', chapter: A4, requires: ['po_corte'], reward: { coins: 210, xp: 420, items: { air_flask: 1 } },
    objective: { kind: 'flag', flag: 'dive_site_lagoa' },
  },
  {
    id: 'po_fumarolas', title: 'O Fundo que Ferve', hint: 'Os mares do vulcão também guardam trilhas do clã. Nade até as Fumarolas, no fundo quente. Cuidado com o calor.', type: 'quest', chapter: A4, requires: ['po_lagoa'], reward: { coins: 240, xp: 460 },
    objective: { kind: 'flag', flag: 'dive_site_fumarolas' },
  },
  {
    id: 'po_gruta', title: 'A Gruta Gelada', hint: 'O outro extremo dos mares é frio. Nade até a Gruta de Gelo e volte com todos os dedos.', type: 'quest', chapter: A4, requires: ['po_fumarolas'], reward: { coins: 260, xp: 500, items: { diver_elixir: 1 } },
    objective: { kind: 'flag', flag: 'dive_site_gruta' },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'po_rumores', title: 'Rumores do Abismo', hint: 'O Leviatã dorme no abismo. Pergunte à Dra. Lia e ao Sereio Gigachad como entrar.', type: 'quest', chapter: A5, requires: ['po_gruta'], reward: { coins: 280, xp: 540, flag: 'dive_abyss_open' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'pesquisadora_lia', hint: 'Pergunte à Dra. Lia o que a tábua diz do abismo.', lines: ['O abismo só abre para quem tem a chave de Atlântida e coragem. O senhor tem as duas, mestre, eu até conferi na lista.', 'Mas o Leviatã é a sua sombra, e quem briga com a própria sombra costuma cansar. Pense nisso antes de mergulhar.'] },
        { kind: 'talk', npcId: 'sereio_meme', hint: 'Fale com o Sereio Gigachad, em Atlântida.', lines: ['A chave é sua? Então o abismo está aberto. Eu iria junto, mas hoje é dia de perna, e a perna não nada.', 'Se voltar, eu pago o primeiro suco. Se não voltar, também.'] },
      ],
    },
  },
  {
    id: 'po_abismo', title: 'Descer ao Abismo', hint: 'O abismo está aberto. Respire fundo (o seu fôlego é o maior do mar) e nade até lá.', type: 'quest', chapter: A5, requires: ['po_rumores'], reward: { coins: 320, xp: 600, items: { air_flask: 2 } },
    objective: { kind: 'flag', flag: 'dive_site_abismo' },
  },
  {
    id: 'po_leviata', title: 'O Leviatã', hint: 'No fundo do abismo, o Sea Beast espera a sombra do ninja. Enfrente-o.', type: 'quest', chapter: A5, requires: ['po_abismo'], reward: { coins: 600, xp: 900, items: { beast_tooth: 1 } },
    objective: { kind: 'flag', flag: 'beat_sea_beast' },
  },
  // ---------------------------------------------------------------- Ato 6
  {
    id: 'po_final', title: FINAL_TITLE, hint: 'Volte ao cais e fale com o Zeca. É hora de decidir o que o ninja faz com o mar.', type: 'quest', chapter: A6, final: true, requires: ['po_leviata'],
    objective: { kind: 'flag', flag: 'po_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (as paredes secretas do mar; "???" até serem achadas)
  {
    id: 'po_sec_cabine', title: 'A Cabine do Capitão', hint: 'Há uma parede falsa no Naufrágio. O ninja sente a água passar por trás dela. Procure no Naufrágio do Capitão Meme.', type: 'quest', chapter: SEC, optional: true, secret: true, reward: { coins: 150, xp: 300, items: { pearl: 1 } },
    objective: { kind: 'flag', flag: 'secret_cabin_found' },
  },
  {
    id: 'po_sec_ruinas', title: 'A Sala sem Porta', hint: 'As Ruínas guardam uma sala que ninguém lista. Procure uma parede suspeita nas Ruínas dos Fragmentos.', type: 'quest', chapter: SEC, optional: true, secret: true, reward: { coins: 180, xp: 360, items: { pearl: 1 } },
    objective: { kind: 'flag', flag: 'secret_ruins_found' },
  },
  {
    id: 'po_sec_coracao', title: 'O Coração de Atlântida', hint: 'No palácio de Atlântida existe uma câmara que só um ninja encontra. Procure uma parede secreta em Atlântida.', type: 'quest', chapter: SEC, optional: true, secret: true, reward: { coins: 250, xp: 500, items: { pearl: 2 } },
    objective: { kind: 'flag', flag: 'secret_heart_found' },
  },
  {
    id: 'po_sec_abismo', title: 'O Cofre do Leviatã', hint: 'O abismo tem uma toca que o Leviatã guarda como tesouro. Procure uma parede secreta no Abismo.', type: 'quest', chapter: SEC, optional: true, secret: true, reward: { coins: 320, xp: 640, items: { pearl: 2 } },
    objective: { kind: 'flag', flag: 'secret_abyss_found' },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'po_final',
    npcId: 'zeca',
    afterMission: 'po_leviata',
    intro: [
      '*O Kuroshio emerge no cais sem fazer barulho, ensopado, com a máscara torta. O Zeca largou a vara e está de boca aberta. Atrás do ninja, o mar brilha, calmo pela primeira vez em muito tempo.*',
      'O Leviatã voltou a dormir. O mar está em paz, mestre. O que vai fazer com ele?',
      'Eu vejo três caminhos: ensinar as técnicas da maré a todo mundo, selar as águas e deixar só o silêncio, ou ficar como mestre das marés aceitando todos os duelos que vierem. O senhor decide.',
    ],
    options: [
      { id: 'todos', label: 'Ensinar a técnica da maré a todo mundo.', lines: ['O Kuroshio tira a máscara, entrega uma pérola a cada aprendiz e declara: "O mar é de quem respira nele." O Zeca chora, o pato aplaude e o capitão fantasma pede desculpas pela última vez.'], flags: ['po_end_a', 'po_choice_done'], xp: 400 },
      { id: 'fechado', label: 'Selar o mar e ficar só com as sombras.', lines: ['O Kuroshio crava o kunai na boca do porto: "Daqui ninguém passa." Funciona por uma semana. Depois, o mar fica quieto demais para quem fala sozinho.'], flags: ['po_end_b', 'po_choice_done'], xp: 400 },
      { id: 'campeao', label: 'Virar o mestre das marés e aceitar todos os duelos.', lines: ['O Kuroshio ergue o kunai: "Venham todos, um de cada vez, e sem reembolso." A fila no cais dobra a esquina antes do almoço.'], flags: ['po_end_c', 'po_choice_done'], xp: 400 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'po_end_a', flag: 'po_end_a', kind: 'union', cutsceneId: 'po_end_a',
    title: ['O MAR DE TODOS', 'THE SEA OF EVERYONE', 'EL MAR DE TODOS', 'LA MER DE TOUS', 'みんなの海'],
    lines: [
      ['O Kuroshio ensinou a técnica da maré a todos os aprendizes e visitantes.', 'Kuroshio taught the tide technique to every apprentice and visitor.', 'Kuroshio enseñó la técnica de la marea a todos los aprendices y visitantes.', 'Kuroshio a enseigné la technique de la marée à tous les apprentis et visiteurs.', 'クロシオは、すべての弟子と来訪者に潮の技を教えた。'],
      ['O Zeca ganhou uma vara nova e o Instrutor Pato, uma turma.', 'Zeca got a new fishing rod and Instructor Duck got a class.', 'Zeca ganó una caña nueva y el Instructor Pato, un grupo.', 'Zeca a reçu une nouvelle canne et le Moniteur Canard, une classe.', 'ゼカは新しい釣り竿を、ダックのインストラクターは生徒を手に入れた。'],
      ['O Leviatã dorme no fundo, com a pérola do ninja como travesseiro.', 'The Leviathan sleeps at the bottom, with the ninja’s pearl as a pillow.', 'El Leviatán duerme en el fondo, con la perla del ninja como almohada.', 'Le Léviathan dort au fond, avec la perle du ninja pour oreiller.', 'リヴァイアサンは海底で眠り、忍の真珠を枕にしている。'],
      ['Atlântida abriu as portas e vende ingresso barato.', 'Atlantis opened its doors and sells cheap tickets.', 'Atlántida abrió sus puertas y vende entradas baratas.', 'Atlantis a ouvert ses portes et vend des billets bon marché.', 'アトランティスは門を開き、安いチケットを売っている。'],
      ['O ninja respira fundo, e o mar inteiro respira com ele.', 'The ninja breathes deep, and the whole sea breathes with him.', 'El ninja respira hondo, y todo el mar respira con él.', 'Le ninja respire profondément, et toute la mer respire avec lui.', '忍は深く息を吸い、海全体がいっしょに息をする。'],
    ],
  },
  {
    id: 'po_end_b', flag: 'po_end_b', kind: 'power', cutsceneId: 'po_end_b',
    title: ['O MAR SELADO', 'THE SEALED SEA', 'EL MAR SELLADO', 'LA MER SCELLÉE', '封じられた海'],
    lines: [
      ['O Kuroshio selou o mar e não deixou ninguém passar.', 'Kuroshio sealed the sea and let nobody through.', 'Kuroshio selló el mar y no dejó pasar a nadie.', 'Kuroshio a scellé la mer et n’a laissé passer personne.', 'クロシオは海を封じ、誰も通さなかった。'],
      ['Os mergulhadores foram embora, os patos também.', 'The divers left, and so did the ducks.', 'Los buzos se fueron, y los patos también.', 'Les plongeurs sont partis, les canards aussi.', 'ダイバーたちは去り、アヒルも去った。'],
      ['O segredo ficou guardado e o clã, vazio.', 'The secret stayed safe and the clan, empty.', 'El secreto quedó guardado y el clan, vacío.', 'Le secret est resté bien gardé et le clan, vide.', '秘密は守られ、一族は空っぽになった。'],
      ['O Guardião Tritão continuou de plantão, agora sem ninguém para parar.', 'Guardian Triton kept his post, now with nobody to stop.', 'El Guardián Tritón siguió de guardia, ahora sin nadie a quien detener.', 'Le Gardien Triton est resté de garde, sans plus personne à arrêter.', '守護者トリトンは当番を続けたが、もう止める相手はいなかった。'],
      ['O ninja contou as ondas até a maré subir. Foi a única visita.', 'The ninja counted waves until the tide rose. It was his only visitor.', 'El ninja contó olas hasta que subió la marea. Fue su única visita.', 'Le ninja a compté les vagues jusqu’à la marée montante. Ce fut sa seule visite.', '忍は潮が満ちるまで波を数えた。訪ねてきたのは潮だけだった。'],
    ],
  },
  {
    id: 'po_end_c', flag: 'po_end_c', kind: 'glory', cutsceneId: 'po_end_c',
    title: ['O MESTRE DAS MARÉS', 'THE MASTER OF TIDES', 'EL MAESTRO DE LAS MAREAS', 'LE MAÎTRE DES MARÉES', '潮の師'],
    lines: [
      ['O Kuroshio aceitou todos os duelos do mar.', 'Kuroshio accepted every duel of the sea.', 'Kuroshio aceptó todos los duelos del mar.', 'Kuroshio a accepté tous les duels de la mer.', 'クロシオは海のあらゆる決闘を受けて立った。'],
      ['Pescadores, patos, fantasmas e um tubarão que veio de longe.', 'Fishermen, ducks, ghosts and a shark who came from far away.', 'Pescadores, patos, fantasmas y un tiburón que vino de lejos.', 'Des pêcheurs, des canards, des fantômes et un requin venu de loin.', '漁師、アヒル、幽霊、そして遠くから来たサメ。'],
      ['Ele ganhou todas as lutas e perdeu duas por educação.', 'He won every fight and lost two out of politeness.', 'Ganó todas las peleas y perdió dos por educación.', 'Il a gagné tous les combats et en a perdu deux par politesse.', '彼はすべての戦いに勝ち、礼儀のために二度負けた。'],
      ['A fila no cais virou atração turística.', 'The queue at the dock became a tourist attraction.', 'La fila en el muelle se volvió atracción turística.', 'La file au quai est devenue une attraction touristique.', '桟橋の行列は観光名所になった。'],
      ['O mar ganhou um mestre, e o mestre, uma coleção de troféus molhados.', 'The sea got a master, and the master a collection of wet trophies.', 'El mar ganó un maestro, y el maestro, una colección de trofeos mojados.', 'La mer a eu un maître, et le maître, une collection de trophées mouillés.', '海には師が生まれ、師には濡れたトロフィーのコレクションができた。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('po_end_a') || c.flag('po_end_b') || c.flag('po_end_c');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  zeca: {
    rules: [
      { when: (c) => c.flag('po_end_c'), lines: ['A fila para desafiar o mestre dobra a esquina do cais. Eu vendo isca para quem espera, e o senhor me dá desconto na vitória.'] },
      { when: (c) => c.flag('po_end_b'), lines: ['O mar ficou quieto, mestre. Eu largo a vara às vezes e olho a água, só para ver se o senhor ainda está aí. Nunca ouço, mas sinto.'] },
      { when: (c) => c.flag('po_end_a'), lines: ['Uma pérola do Kuroshio no meu bolso. Eu não troco nem por um peixe de ouro.'] },
      { when: (c) => c.done('po_leviata'), lines: ['O Leviatã voltou a dormir. O mar está em paz, mestre. Diga o que vai fazer com ele.'] },
      { when: (c) => c.done('po_despertar'), lines: ['O mar está mais cheio do que parece. Respire direito, mestre.'] },
    ],
  },
  barqueiro: {
    rules: [
      { when: (c) => c.flag('po_end_a'), lines: ['Passagem de graça para os aprendizes do Kuroshio! Eu mesmo ofereci. Ninguém me mandou.'] },
      { when: (c) => c.flag('po_end_b'), lines: ['O mar selado dobrou o preço do barco. Eu fico com a gorjeta, mas confesso que sinto falta do movimento.'] },
      { when: (c) => ENDED(c), lines: ['A rota do cais vive cheia depois do Kuroshio. Agradeço em nome dos remos.'] },
    ],
  },
  bento: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O Kuroshio passou pela praça e ninguém ouviu um passo. Eu só percebi porque a minha sombra saiu andando atrás dele.'] },
      { when: (c) => c.done('po_despertar'), lines: ['Um ninja do mar de visita? Na minha idade eu já vi de tudo, mas o senhor é a primeira máscara molhada.'] },
    ],
  },
  marina: {
    rules: [
      { when: (c) => c.flag('po_end_a'), lines: ['Pérolas para todos! O Kuroshio me deu uma para o balcão e disse que era de coração. Eu vendo, mas de coração.'] },
      { when: (c) => ENDED(c), lines: ['Um ninja do mar na ilha mexeu com o comércio. Eu vendo mais bolha e menos casaco.'] },
    ],
  },
  toinho: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Vendi sorvete para o Kuroshio! Ele pagou em pérola e sumiu antes do troco. Eu pensei que fosse bala.'] },
    ],
  },
};

export const POSEIDON_CAMPAIGN: CampaignDef = {
  id: 'poseidon',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: POSEIDON_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [],
  summary: [
    'O Kuroshio, ninja dos mares do clã da Maré Negra, acorda no cais depois de séculos de sono e encontra o mar cheio de mergulhadores, de um pato instrutor e de um fantasma de capitão. Com o maior fôlego do mundo, ele refaz as trilhas secretas do clã: o Recife do Pato, o Naufrágio, a Caverna das Águas-vivas, as Ruínas, Atlântida, a Lagoa, as Fumarolas e a Gruta de Gelo. Reúne o clã, recebe a chave do Guardião Tritão, abre o Abismo e enfrenta o Leviatã, a sombra que acordou junto com ele. No fim, decide o destino do mar: ensinar a técnica a todos, selá-lo no silêncio, ou ficar como mestre das marés.',
    'Kuroshio, ninja of the seas from the Black Tide clan, wakes on the dock after centuries of sleep and finds the sea full of divers, an instructor duck and a ghost captain. With the greatest breath in the world, he retraces the clan’s secret trails: Duck Reef, the Wreck, the Jellyfish Cave, the Ruins, Atlantis, the Lagoon, the Vents and the Ice Grotto. He gathers the clan, receives the key from Guardian Triton, opens the Abyss and faces the Leviathan, the shadow that woke up along with him. In the end he decides the sea’s fate: teach the technique to everyone, seal it in silence, or stay on as the master of tides.',
    'Kuroshio, ninja de los mares del clan de la Marea Negra, despierta en el muelle tras siglos de sueño y encuentra el mar lleno de buzos, un pato instructor y un fantasma de capitán. Con el mayor aliento del mundo, rehace los senderos secretos del clan: el Arrecife del Pato, el Naufragio, la Cueva de las Medusas, las Ruinas, Atlántida, la Laguna, las Fumarolas y la Gruta de Hielo. Reúne al clan, recibe la llave del Guardián Tritón, abre el Abismo y enfrenta al Leviatán, la sombra que despertó con él. Al final decide el destino del mar: enseñar la técnica a todos, sellarlo en silencio, o quedarse como maestro de las mareas.',
    'Kuroshio, ninja des mers du clan de la Marée Noire, se réveille sur le quai après des siècles de sommeil et trouve la mer pleine de plongeurs, d’un moniteur canard et d’un capitaine fantôme. Avec le plus grand souffle du monde, il refait les sentiers secrets du clan : le Récif du Canard, l’Épave, la Grotte des Méduses, les Ruines, Atlantis, le Lagon, les Fumerolles et la Grotte de Glace. Il réunit le clan, reçoit la clé du Gardien Triton, ouvre l’Abysse et affronte le Léviathan, l’ombre qui s’est réveillée avec lui. À la fin, il décide du destin de la mer : enseigner la technique à tous, la sceller dans le silence, ou rester maître des marées.',
    '黒潮一族の海の忍、クロシオは何世紀もの眠りのあと桟橋で目を覚まし、海がダイバーや教官のアヒル、幽霊船長でいっぱいなのを知る。世界一の肺活量で一族の秘密の道をたどる。アヒルの岩礁、難破船、クラゲの洞窟、遺跡、アトランティス、湖、噴気孔、氷の洞窟。一族を集め、守護者トリトンから鍵を受け取り、深淵を開いて、自分と同時に目覚めた影、リヴァイアサンに挑む。最後に海の運命を決める。みんなに技を教える、静けさの中に封じる、あるいは潮の師として挑戦を受け続ける。',
  ],
  tagline: ['O Ninja das Marés', 'The Ninja of the Tides', 'El Ninja de las Mareas', 'Le Ninja des Marées', '潮の忍'],
};
