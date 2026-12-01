import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { SAHUR_GOD_CUTSCENES } from './sahurGodCutscenes';

/**
 * CAMPANHA DO SAHUR GOD: "O Peso da Luz". 15 missões principais em 5 atos, a missão final e 3 secretas, com 3 finais.
 * Decisões fixas: o anjo guarda o equilíbrio entre luz, ritmo e sombra; quando o brilho do cume falha e as Trevas crescem, ele
 * admite a culpa de ter se afastado do irmão sombrio. O Dragão Sombrio é o depósito de toda a escuridão que ninguém quis carregar,
 * não um vilão. Começa no cume da Ilha Gelada. A escolha final é com o Dragão Sombrio, nas Trevas. Os dois irmãos aparecem no mundo
 * só nesta campanha (primeiro na praça e no vulcão, depois nas Trevas). As ilhas abrem por bandeira (reward.flag isl_open_*).
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · A Luz que Falha';
const A2 = 'Ato 2 · O Irmão Laranja';
const A3 = 'Ato 3 · O Irmão Sombrio';
const A4 = 'Ato 4 · A Sombra que Cresce';
const A5 = 'Ato 5 · O Equilíbrio';
const SEC = 'Segredos da Luz';

/** No cume da Ilha Gelada, perto da luz que pisca (andável, conferido no mapa). */
export const SAHUR_GOD_SPAWN = { x: 180, y: 560 };
/** Onde o Sahur espera, na praça da Ilha Principal (andável, conferido no mapa). */
export const GOD_SAHUR_SPOT = { x: 848, y: 925 };
/** Onde o Sahur Evil espera, no vulcão (andável, conferido no mapa). */
export const GOD_EVIL_SPOT = { x: 1900, y: 350 };
/** Onde o Dragão Sombrio guarda a escuridão, diante do salão das Trevas (andável, conferido no mapa). */
export const GOD_DRAGON_SPOT = { x: 107, y: 223 };
/** Onde os irmãos se reúnem nas Trevas (andável, conferido no mapa). */
export const GOD_TRIO_SPOTS = { sahur: { x: 110, y: 236 }, evil: { x: 110, y: 234 } };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'sg_luz', title: 'O Brilho Pisca', hint: 'A luz do cume está piscando. Fale com a Helga e com o Rocha, que usam o brilho para achar a trilha.', type: 'quest', chapter: A1, reward: { coins: 30, xp: 80, items: { bread: 2 }, flag: 'isl_open_gelo' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'alpinista', hint: 'Fale com a Helga, ao pé do penhasco gelado.', lines: ['Sahur God, a sua luz piscou duas vezes esta noite. Eu quase pisei em falso na trilha.', 'Desculpe a franqueza. O senhor sempre foi firme como o cume. Algo está errado.'] },
        { kind: 'talk', npcId: 'rocha', hint: 'Fale com o Rocha, perto do iglu.', lines: ['O brilho de cima me guia há anos. Hoje ele tremeu, e lá no horizonte as Trevas pareceram maiores.', 'Eu não entendo de luz. Entendo de pedra. A pedra está inquieta.'] },
      ],
    },
  },
  {
    id: 'sg_pedro', title: 'Neve Sem Luz', hint: 'Sem a luz firme, monstros descem o morro. Derrote 3 e fale com o Pedro Gélido.', type: 'quest', chapter: A1, requires: ['sg_luz'], reward: { coins: 40, xp: 110 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 3, hint: 'Derrote 3 monstros que descem o morro no escuro.' },
        { kind: 'talk', npcId: 'mercador_gelo', hint: 'Fale com o Pedro Gélido, o mercador do gelo.', lines: ['Vendi três lanternas hoje e foi só desculpa para me sentir seguro. Que honra ser atendido pelo senhor.', 'Dizem que as Trevas crescem sem freio. Dizem também que o equilíbrio dos três troncos se rompeu. Eu só vendo chá.'] },
      ],
    },
  },
  {
    id: 'sg_sigma', title: 'O Guardião Mudo', hint: 'O Sigma Boy, na estátua do cume, sabe o que quebrou. Fale com ele.', type: 'quest', chapter: A1, requires: ['sg_pedro'], reward: { coins: 50, xp: 140 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'moai', hint: 'Fale com o Sigma Boy, na estátua do cume.', lines: ['Sigma, sigma. A luz é uma de três. A outra é o ritmo do irmão laranja, a terceira é a sombra do irmão que você deixou sozinho.', 'Você ficou acima da briga. Foi assim que perdeu o diabo. Desça, Sahur God. Ouça uma batida.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'sg_barco', title: 'Descer do Cume', hint: 'O seu irmão laranja bate o tambor na praça. Pegue o barco para a Ilha Principal.', type: 'discover', chapter: A2, requires: ['sg_sigma'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'main' },
  },
  {
    id: 'sg_praca', title: 'Uma Batida na Praça', hint: 'A praça acorda às seis com o tambor do Sahur. Fale com a Pipoca e com o Toinho para saber como ele anda.', type: 'quest', chapter: A2, requires: ['sg_barco'], reward: { coins: 50, xp: 150 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'pipoca', hint: 'Fale com a Pipoca, na praça.', lines: ['O senhor é o anjo do gelo! Brilha demais! Posso encostar? Ai, esquentou!', 'O Sahur bate o tambor às seis, todo dia. Eu sou a fã número um! Ele também é seu irmão? Ele nunca falou de anjo!'] },
        { kind: 'talk', npcId: 'toinho', hint: 'Fale com o Toinho, o mercador.', lines: ['Anjo? Aqui? Quanto custa a bênção? Brincadeira, brincadeira!', 'O Sahur anda desafinado desde que o irmão diabo sumiu no vulcão. Eu sinto, mas eu só vendo bala.'] },
      ],
    },
  },
  {
    id: 'sg_tambor', title: 'Aprender uma Batida', hint: 'O Sahur quer um treino para você ouvir o ritmo dele. Ache o seu irmão laranja na praça e aceite o duelo.', type: 'battle', chapter: A2, requires: ['sg_praca'], reward: { flag: 'isl_open_vulcao' },
    objective: { kind: 'battle', giver: 'sahur_npc', opponent: 'sahur', stageKey: 'stage_1', reward: 100, offerTitleKey: 'quest_sg_tambor_offer' },
    dialogue: {
      unstarted: ['Tum! Irmão God! Você desceu do gelo! Eu achei que a luz só descia no Natal.', 'Treino amigável: vence quem aguenta mais! Vamos?'],
      active: ['Você bate em silêncio e eu escuto o tum de dentro. Que estranho e que bonito!'],
      completed: ['Você aguentou bem! Se quer achar o Evil, ele está no vulcão. Ele nunca me atendeu, mas talvez atenda você. A passagem está livre.'],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'sg_vulcao', title: 'Subir ao Vulcão', hint: 'O irmão sombrio sumiu no vulcão. Pegue o barco para lá.', type: 'discover', chapter: A3, requires: ['sg_tambor'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'vulcao' },
  },
  {
    id: 'sg_cratera', title: 'Calor e Silêncio', hint: 'No vulcão ninguém fala do Evil. Fale com o Brasa e com o Tank do posto.', type: 'quest', chapter: A3, requires: ['sg_vulcao'], reward: { coins: 60, xp: 190, flag: 'isl_open_trevas' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro.', lines: ['O senhor aqui? Cuidado com as asas, a forja queima mais que o normal hoje.', 'O diabo fica na cratera. Passa o dia desafinando o tambor dele para ninguém ouvir que está triste.'] },
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Fale com o Tank, no posto do vulcão.', lines: ['Ninguém passa sem sussurrar. O senhor passa. Pode ir.', 'O Sahur Evil mora lá em cima. Eu só vigio. Ele nunca causou problema, só silêncio demais.'] },
      ],
    },
  },
  {
    id: 'sg_evil', title: 'Dois Irmãos que se Amam', hint: 'O Sahur Evil não quer conversar, mas propõe um duelo de treino. Ache o seu irmão no vulcão e aceite.', type: 'battle', chapter: A3, requires: ['sg_cratera'],
    objective: { kind: 'battle', giver: 'sahur_evil_npc', opponent: 'sahur_evil', stageKey: 'stage_8', reward: 180, offerTitleKey: 'quest_sg_evil_offer' },
    dialogue: {
      unstarted: ['Olha só quem desceu da nuvem. Não vim conversar, irmão. Conversar nunca resolveu nada entre nós.', 'Um duelo de treino. Eu bato, você apanha educadamente. Em guarda.'],
      active: ['Você pede desculpa a cada golpe. Pare. Dá raiva e dá saudade ao mesmo tempo.'],
      completed: ['Eu nunca disse, e você também nunca disse. Mas eu sei que você ficou. Cada noite, a sua luz lá em cima. Eu via do vulcão.'],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'sg_trevas', title: 'Rumo às Trevas', hint: 'As Trevas crescem sem freio. Pegue o barco para a Ilha das Trevas.', type: 'discover', chapter: A4, requires: ['sg_evil'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'trevas' },
  },
  {
    id: 'sg_violeta', title: 'Moradores do Escuro', hint: 'Os moradores das Trevas sentem a escuridão crescer. Fale com a Violeta e com o Breno.', type: 'quest', chapter: A4, requires: ['sg_trevas'], reward: { coins: 70, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'violeta', hint: 'Fale com a Violeta Parente, nas Trevas.', lines: ['Um anjo nas Trevas! Eu não sabia se acendia a vela ou se apagava.', 'A escuridão está pesada demais. Alguém acumulou tudo o que ninguém quis carregar.'] },
        { kind: 'talk', npcId: 'garoto_sombrio', hint: 'Fale com o Breno das Trevas.', lines: ['O dragão do salão carregou toda a sombra do mundo sozinho. Ele não pediu isso. Ninguém pediu.', 'Eu já sei qual é a sensação de carregar o que sobrou. Vá devagar com ele.'] },
      ],
    },
  },
  {
    id: 'sg_deposito', title: 'O Depósito do que Sobrou', hint: 'O Dragão Sombrio acumulou toda a escuridão. Derrote 4 monstros que a escuridão solta e fale com ele.', type: 'quest', chapter: A4, requires: ['sg_violeta'], reward: { coins: 80, xp: 250 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 4, hint: 'Derrote 4 monstros nascidos da escuridão transbordando.' },
        { kind: 'talk', npcId: 'dragao_colecionador', hint: 'Fale com o Dragão Sombrio, diante do salão.', lines: ['Eu não sou o vilão. Eu sou o depósito. Cada sombra que o mundo não quis, alguém trouxe para cá.', 'Está pesado, Anjo. Está tão pesado que eu perdi o controle. Tenha cuidado: eu não quero te machucar.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'sg_irmaos', title: 'Os Três Troncos', hint: 'Chame os dois irmãos às Trevas. Fale com o Sahur e com o Sahur Evil, que vieram até o salão.', type: 'quest', chapter: A5, requires: ['sg_deposito'], reward: { coins: 90, xp: 270 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'sahur_npc', hint: 'Fale com o Sahur, o irmão laranja.', lines: ['Tum! Eu vim! A praça pode dormir mais um pouco hoje. Eu trouxe o tambor, a batida está em dia.', 'Se é para ajudar o dragão, a gente ajuda. A gente é família, tum.'] },
        { kind: 'talk', npcId: 'sahur_evil_npc', hint: 'Fale com o Sahur Evil, o irmão sombrio.', lines: ['Eu estou aqui. Não é por você. É pelo dragão. E um pouquinho por você, tá bom?', 'Não me abrace. A luz esquenta. Tum.'] },
      ],
    },
  },
  {
    id: 'sg_vigilia', title: 'Vigília da Luz', hint: 'Enquanto os irmãos se preparam, a escuridão transborda. Derrote 5 monstros e fale com o Corvão.', type: 'quest', chapter: A5, requires: ['sg_irmaos'], reward: { coins: 100, xp: 290 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros que a escuridão solta ao redor do salão.' },
        { kind: 'talk', npcId: 'corvao', hint: 'Fale com o Corvão, nas Trevas.', lines: ['Crá. Os três troncos reunidos. Eu nunca tinha visto, e eu vi muita coisa.', 'Crá. O dragão aguenta mais um duelo. Depois dele, a escuridão decide para onde vai.'] },
      ],
    },
  },
  {
    id: 'sg_dragao', title: 'O Peso do Dragão', hint: 'Sobrecarregado, o Dragão Sombrio perdeu o controle. Aceite o duelo e segure a luz.', type: 'battle', chapter: A5, requires: ['sg_vigilia'],
    objective: { kind: 'battle', giver: 'dragao_colecionador', opponent: 'shadow_dragon', stageKey: 'stage_11', reward: 220, offerTitleKey: 'quest_sg_dragao_offer' },
    dialogue: {
      unstarted: ['Eu não consigo parar, Anjo. A sombra mexe os meus braços. Fuja, ou lute, ou me ajude.', 'Em guarda. E me perdoe antes.'],
      active: ['Cada golpe seu pesa menos do que a escuridão. Obrigado. Continue.'],
      completed: ['Eu estou cansado. A sombra ficou parada na minha frente. Agora o que fazer com ela é uma decisão, e não é minha.'],
    },
  },
  {
    id: 'sg_final', title: FINAL_TITLE, hint: 'Fale com o Dragão Sombrio e decida o que fazer com a escuridão.', type: 'quest', chapter: A5, final: true, requires: ['sg_dragao'],
    objective: { kind: 'flag', flag: 'sg_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'sg_sec_pipoca', title: 'O Anjo da Praça', hint: 'A Pipoca quer saber se o anjo tem sorte. Ganhe 2 vezes no cassino e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sg_praca'], discover: { talk: 'pipoca' }, reward: { coins: 100, xp: 260, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'casino', wins: 2, hint: 'Chegue a 2 vitórias no total em qualquer jogo do cassino.' },
        { kind: 'talk', npcId: 'pipoca', hint: 'Volte à Pipoca.', lines: ['O anjo ganhou! Anjo tem sorte, eu sabia! Eu vou contar para a praça inteira!', 'Ah, pediu desculpa pelo prêmio? Que anjo educado.'] },
      ],
    },
  },
  {
    id: 'sg_sec_helga', title: 'Sopa para a Luz', hint: 'A Helga guardou uma sopa quente para quem chega ao nível 9. Chegue lá e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sg_luz'], discover: { talk: 'alpinista' }, reward: { coins: 120, xp: 300, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 9, hint: 'Chegue ao nível 9 para merecer a sopa.' },
        { kind: 'talk', npcId: 'alpinista', hint: 'Volte à Helga.', lines: ['Sopa quente para quem cuida da nossa luz. Beba sem pressa, anjo.', 'A trilha agora tem um tom diferente à noite. Mais morno, eu diria. Gosto.'] },
      ],
    },
  },
  {
    id: 'sg_sec_penumbra', title: 'A Sombra Amiga', hint: 'A Penumbra quer provar que sombra também faz companhia. Derrote 4 monstros e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sg_evil'], discover: { talk: 'penumbra' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 4, hint: 'Derrote 4 monstros para a Penumbra poder passear em paz.' },
        { kind: 'talk', npcId: 'penumbra', hint: 'Volte à Penumbra.', lines: ['Sombra só existe onde tem luz, sabia? O senhor e eu somos o mesmo assunto.', 'Se algum dia a sua luz fizer sombra, eu estarei por perto.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'sg_final',
    npcId: 'dragao_colecionador',
    afterMission: 'sg_dragao',
    intro: [
      '*O Dragão Sombrio está exausto no chão do salão, e a escuridão acumulada paira sobre ele como uma nuvem espessa. Ao lado do Sahur God, o Sahur e o Sahur Evil esperam, em silêncio.*',
      'A escuridão está aí, parada. Eu não consigo carregar mais. Anjo, a decisão é sua e dos seus irmãos.',
      'Há três caminhos: dividir a escuridão entre os três troncos, dissipá-la de uma vez com a sua luz, ou assumir tudo sozinho para poupar os outros. Qual é o seu?',
    ],
    options: [
      { id: 'dividir', label: 'Dividir a escuridão entre os três irmãos.', lines: ['O Sahur God estende a mão aos dois. O Sahur pega uma parte em forma de ritmo, o Evil outra em forma de sombra, e ele guarda a luz. A escuridão se reparte e ninguém a carrega sozinho.'], flags: ['sg_end_a', 'sg_choice_done'], xp: 250 },
      { id: 'dissipar', label: 'Dissipar a escuridão com a luz, sem ouvir o irmão sombrio.', lines: ['O Sahur God ergue as asas e a luz explode. As Trevas clareiam. O Sahur Evil recua um passo e não diz nada. O silêncio entre os dois é o mais comprido da história.'], flags: ['sg_end_b', 'sg_choice_done'], xp: 250 },
      { id: 'assumir', label: 'Assumir sozinho toda a escuridão, para poupar os outros.', lines: ['O Sahur God abre os braços e a escuridão entra nele como uma maré. A luz fica cinza. Os irmãos correm e seguram os braços dele. O Evil resmunga: "Não sem a gente."'], flags: ['sg_end_c', 'sg_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'sg_end_a', flag: 'sg_end_a', kind: 'union', cutsceneId: 'sg_end_a',
    title: ['OS TRÊS TRONCOS', 'THE THREE TRUNKS', 'LOS TRES TRONCOS', 'LES TROIS TRONCS', '三本の幹'],
    lines: [
      ['Cada tronco tomou uma parte: a luz, o ritmo e a sombra se reequilibraram.', 'Each trunk took a share: light, rhythm and shadow found their balance again.', 'Cada tronco tomó una parte: la luz, el ritmo y la sombra se reequilibraron.', 'Chaque tronc a pris une part : la lumière, le rythme et l’ombre se sont rééquilibrés.', '三本の幹がそれぞれ一部を引き受け、光とリズムと影は再び均衡した。'],
      ['O Dragão Sombrio voltou a ser só um dragão, cansado, e dormiu três dias seguidos.', 'The Shadow Dragon went back to being just a dragon, tired, and slept three days in a row.', 'El Dragón Sombrío volvió a ser solo un dragón, cansado, y durmió tres días seguidos.', 'Le Dragon d’Ombre est redevenu un simple dragon, fatigué, et a dormi trois jours d’affilée.', '影のドラゴンはただの疲れたドラゴンに戻り、三日間眠り続けた。'],
      ['No cume, uma luz com um tom novo: dourado com uma borda escura.', 'On the summit, a light with a new tone: gold with a dark edge.', 'En la cima, una luz con un tono nuevo: dorada con un borde oscuro.', 'Au sommet, une lumière d’un ton nouveau : dorée avec un bord sombre.', '頂上には新しい色合いの光が灯った。金色で、縁が暗い。'],
      ['O Sahur Evil resmungou que ficou esquisito.', 'Sahur Evil grumbled that it looked weird.', 'Sahur Evil refunfuñó que quedó raro.', 'Sahur Evil a grommelé que c’était bizarre.', 'サフール・イービルは変な色だとぶつぶつ言った。'],
      ['O Sahur God sorriu, e foi a primeira vez que a luz fez sombra.', 'Sahur God smiled, and it was the first time the light cast a shadow.', 'Sahur God sonrió, y fue la primera vez que la luz hizo sombra.', 'Sahur God a souri, et c’était la première fois que la lumière faisait de l’ombre.', 'サフール・ゴッドは微笑んだ。光が初めて影を落とした瞬間だった。'],
    ],
  },
  {
    id: 'sg_end_b', flag: 'sg_end_b', kind: 'power', cutsceneId: 'sg_end_b',
    title: ['A LUZ ABSOLUTA', 'THE ABSOLUTE LIGHT', 'LA LUZ ABSOLUTA', 'LA LUMIÈRE ABSOLUE', '絶対の光'],
    lines: [
      ['As Trevas clarearam e o Dragão Sombrio sumiu.', 'The Darkness cleared and the Shadow Dragon vanished.', 'Las Tinieblas se aclararon y el Dragón Sombrío desapareció.', 'Les Ténèbres se sont éclaircies et le Dragon d’Ombre a disparu.', '闇は晴れ、影のドラゴンは消えた。'],
      ['A ilha virou um campo branco, lindo e vazio.', 'The island became a white field, beautiful and empty.', 'La isla se volvió un campo blanco, hermoso y vacío.', 'L’île est devenue un champ blanc, beau et vide.', '島は白い野原になった。美しくて、がらんとしている。'],
      ['O Sahur Evil não voltou a falar com o irmão.', 'Sahur Evil never spoke to his brother again.', 'Sahur Evil no volvió a hablar con su hermano.', 'Sahur Evil n’a plus jamais parlé à son frère.', 'サフール・イービルは二度と兄と口をきかなかった。'],
      ['O Sahur tocou o tambor baixinho, mas ninguém dançou.', 'Sahur played the drum softly, but nobody danced.', 'Sahur tocó el tambor bajito, pero nadie bailó.', 'Sahur a joué doucement du tambour, mais personne n’a dansé.', 'サフールは太鼓をそっと鳴らしたが、誰も踊らなかった。'],
      ['O anjo manteve a luz acesa, sozinho.', 'The angel kept the light burning, alone.', 'El ángel mantuvo la luz encendida, solo.', 'L’ange a gardé la lumière allumée, seul.', '天使はひとり、光を灯し続けた。'],
    ],
  },
  {
    id: 'sg_end_c', flag: 'sg_end_c', kind: 'glory', cutsceneId: 'sg_end_c',
    title: ['O ANJO CAÍDO', 'THE FALLEN ANGEL', 'EL ÁNGEL CAÍDO', 'L’ANGE DÉCHU', '堕ちた天使'],
    lines: [
      ['O Sahur God assumiu sozinho toda a escuridão.', 'Sahur God took all the darkness upon himself.', 'Sahur God asumió solo toda la oscuridad.', 'Sahur God a pris toute l’obscurité sur lui seul.', 'サフール・ゴッドはすべての闇をひとりで背負った。'],
      ['A luz dele ficou cinza, as asas escureceram e a trilha do Gelo mudou de cor.', 'His light turned gray, his wings darkened and the trail of the Ice changed color.', 'Su luz se volvió gris, sus alas se oscurecieron y el sendero del Hielo cambió de color.', 'Sa lumière est devenue grise, ses ailes ont foncé et le sentier de la Glace a changé de couleur.', '彼の光は灰色になり、翼は黒ずみ、氷の道は色を変えた。'],
      ['Os irmãos se juntaram para carregar o peso dele.', 'His brothers joined together to carry his weight.', 'Sus hermanos se unieron para cargar su peso.', 'Ses frères se sont joints à lui pour porter son poids.', '兄弟たちは集まり、彼の重みをともに担った。'],
      ['A lenda diz que o Sigma Boy sorriu.', 'Legend says Sigma Boy smiled.', 'La leyenda dice que Sigma Boy sonrió.', 'La légende dit que Sigma Boy a souri.', '伝説によれば、シグマボーイは微笑んだという。'],
      ['O Sahur God ganhou um apelido: o Anjo Cinza.', 'Sahur God earned a nickname: the Gray Angel.', 'Sahur God ganó un apodo: el Ángel Gris.', 'Sahur God a gagné un surnom : l’Ange Gris.', 'サフール・ゴッドには「灰色の天使」という二つ名がついた。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('sg_end_a') || c.flag('sg_end_b') || c.flag('sg_end_c');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  dragao_colecionador: {
    kind: 'enemy',
    rules: [
      { when: (c) => c.flag('sg_end_b'), lines: ['(O salão está vazio e branco. Não há mais ninguém aqui.)'] },
      { when: (c) => c.flag('sg_end_c'), lines: ['Ele carregou por mim, e agora eu carrego um pouco por ele. Dragões também sabem ser família.'] },
      { when: (c) => c.flag('sg_end_a'), lines: ['Eu dormi três dias. Acordei leve, e sem sombra nas costas. Obrigado, troncos.'] },
      { when: (c) => c.done('sg_dragao'), lines: ['A sombra está parada na minha frente. Agora a decisão é sua.'] },
    ],
  },
  sahur_npc: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('sg_end_c'), lines: ['Tum. Eu seguro o braço dele. O tambor toca por nós dois, bem devagar.'] },
      { when: (c) => c.flag('sg_end_b'), lines: ['Tum... tum. Só dois tuns. Ninguém dançou. Eu fingi que era de propósito.'] },
      { when: (c) => c.flag('sg_end_a'), lines: ['Tum! Três batidas ao mesmo tempo! Luz, ritmo e sombra! Eu até esqueci de reclamar do calor.'] },
      { when: (c) => c.done('sg_deposito'), lines: ['Tum! Eu vim ajudar o dragão. A gente é família, e o dragão também é, de algum jeito.'] },
    ],
  },
  sahur_evil_npc: {
    kind: 'enemy',
    rules: [
      { when: (c) => c.flag('sg_end_c'), lines: ['Eu disse que não sem a gente. A luz dele ficou cinza e eu fiquei o dobro de mal-humorado. Tum.'] },
      { when: (c) => c.flag('sg_end_b'), lines: ['(O Sahur Evil não responde. Olha para o chão branco.)'] },
      { when: (c) => c.flag('sg_end_a'), lines: ['Ficou esquisito, essa luz com borda escura. Mas é a nossa. Não conte que eu gostei.'] },
      { when: (c) => c.done('sg_deposito'), lines: ['Estou aqui. Não é por você. É pelo dragão. E um pouquinho por você, tá bom?'] },
      { when: (c) => c.done('sg_evil'), lines: ['Eu nunca disse, e você também nunca disse. Mas eu sei.'] },
    ],
  },
  alpinista: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('sg_end_c'), lines: ['A trilha ganhou um tom cinza. Eu piso devagar. O anjo ainda brilha, só que mais baixo.'] },
      { when: (c) => c.flag('sg_end_b'), lines: ['A luz está tão branca que eu fecho os olhos. Eu sinto falta do tom antigo.'] },
      { when: (c) => c.flag('sg_end_a'), lines: ['A luz do cume ganhou uma borda escura, e a trilha ficou mais fácil de ler. Que coisa.'] },
      { when: (c) => c.done('sg_luz'), lines: ['Cuide da luz, Sahur God. A trilha depende dela.'] },
    ],
  },
  rocha: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A pedra sossegou. Eu só entendo de pedra, mas dá para ouvir quando ela respira em paz.'] },
    ],
  },
  mercador_gelo: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Chá para o anjo e para os irmãos dele. Hoje é por conta da casa. É a primeira vez que digo isso.'] },
    ],
  },
  moai: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('sg_end_c'), lines: ['Sigma, sigma. Eu sorri. Ninguém viu. É assim que as lendas começam.'] },
      { when: (c) => ENDED(c), lines: ['Sigma, sigma. Luz, ritmo e sombra. O equilíbrio nunca é fácil, mas é bonito.'] },
      { when: (c) => c.done('sg_sigma'), lines: ['Sigma, sigma. Desça. Ouça uma batida.'] },
    ],
  },
  pipoca: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O anjo voltou! Brilha diferente, mas eu ainda posso encostar!'] },
      { when: (c) => c.done('sg_praca'), lines: ['O senhor é muito educado! O Sahur é muito barulhento! Os dois são ótimos!'] },
    ],
  },
  toinho: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Vendi bala para anjo, para diabo e para tronco. Foi a melhor semana do ano!'] },
    ],
  },
  brasa: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A forja bateu em compasso a semana inteira. Eu não sei o que vocês fizeram, mas funcionou.'] },
    ],
  },
  tank_vulcao: {
    rules: [
      { when: (c) => ENDED(c), lines: ['Silêncio no posto, e um pouco de luz. Cumprido.'] },
    ],
  },
  violeta: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('sg_end_b'), lines: ['As Trevas viraram um campo branco. Eu acendi a vela por costume. Não precisava.'] },
      { when: (c) => ENDED(c), lines: ['Eu não sabia se acendia a vela ou se apagava. Agora eu acendo e apago, as duas coisas.'] },
    ],
  },
  garoto_sombrio: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu aprendi que carregar junto pesa menos. Ou que pesa igual, mas dói menos.'] },
    ],
  },
  corvao: {
    rules: [
      { when: (c) => ENDED(c), lines: ['Crá. Eu vi tudo e prometo não contar. Crá. Mentira, vou contar para todo mundo.'] },
    ],
  },
  penumbra: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A sombra e a luz se entenderam. Eu sempre soube que dava.'] },
    ],
  },
};

export const SAHUR_GOD_CAMPAIGN: CampaignDef = {
  id: 'sahur_god',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: SAHUR_GOD_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [
    { npcId: 'sahur_npc', x: GOD_SAHUR_SPOT.x, y: GOD_SAHUR_SPOT.y, afterMission: 'sg_barco', hideAfterMission: 'sg_deposito' },
    { npcId: 'sahur_evil_npc', x: GOD_EVIL_SPOT.x, y: GOD_EVIL_SPOT.y, afterMission: 'sg_vulcao', hideAfterMission: 'sg_deposito' },
    { npcId: 'dragao_colecionador', x: GOD_DRAGON_SPOT.x, y: GOD_DRAGON_SPOT.y, afterMission: 'sg_trevas' },
    { npcId: 'sahur_npc', x: GOD_TRIO_SPOTS.sahur.x, y: GOD_TRIO_SPOTS.sahur.y, afterMission: 'sg_deposito' },
    { npcId: 'sahur_evil_npc', x: GOD_TRIO_SPOTS.evil.x, y: GOD_TRIO_SPOTS.evil.y, afterMission: 'sg_deposito' },
  ],
  summary: [
    'Quando o brilho do cume começa a piscar e as Trevas crescem sem freio, o Sahur God, o anjo guardião do equilíbrio entre luz, ritmo e sombra, precisa admitir a culpa mais incômoda: foi ele quem se afastou do irmão sombrio. Desce à praça para ouvir o tambor do irmão laranja, sobe ao vulcão para um duelo de treino com o Sahur Evil e vai às Trevas, onde o Dragão Sombrio guarda toda a escuridão que ninguém quis carregar. No fim, escolhe: dividir o peso entre os três troncos, dissipá-lo com a luz ou carregá-lo sozinho.',
    'When the summit’s glow starts to flicker and the Darkness grows unchecked, Sahur God, the guardian angel of the balance between light, rhythm and shadow, must admit the most uncomfortable guilt: he was the one who drifted from his dark brother. He goes down to the square to hear his orange brother’s drum, climbs the volcano for a practice duel with Sahur Evil and heads to the Darkness, where the Shadow Dragon holds all the darkness nobody wanted to carry. In the end he chooses: split the weight among the three trunks, dispel it with light or carry it alone.',
    'Cuando el brillo de la cima empieza a parpadear y las Tinieblas crecen sin freno, Sahur God, el ángel guardián del equilibrio entre luz, ritmo y sombra, debe admitir la culpa más incómoda: fue él quien se alejó de su hermano oscuro. Baja a la plaza para oír el tambor de su hermano naranja, sube al volcán para un duelo de entrenamiento con Sahur Evil y va a las Tinieblas, donde el Dragón Sombrío guarda toda la oscuridad que nadie quiso cargar. Al final elige: repartir el peso entre los tres troncos, disiparlo con luz o cargarlo solo.',
    'Quand l’éclat du sommet se met à vaciller et que les Ténèbres grandissent sans frein, Sahur God, l’ange gardien de l’équilibre entre lumière, rythme et ombre, doit admettre la faute la plus gênante : c’est lui qui s’est éloigné de son frère sombre. Il descend sur la place entendre le tambour de son frère orange, monte au volcan pour un duel d’entraînement avec Sahur Evil et part vers les Ténèbres, où le Dragon d’Ombre garde toute l’obscurité que personne n’a voulu porter. À la fin, il choisit : partager le poids entre les trois troncs, le dissiper par la lumière ou le porter seul.',
    '山頂の輝きが明滅し、闇が歯止めなく広がるとき、光とリズムと影の均衡を守る天使サフール・ゴッドは、いちばん気まずい罪を認めなければならない。闇の兄から離れてしまったのは自分だと。彼は広場に降りてオレンジの兄の太鼓を聞き、火山で練習の決闘をし、誰も背負いたがらなかった闇をすべて抱える影のドラゴンのいる闇の島へ向かう。結末では選ぶ。重みを三本の幹で分けるか、光で消し去るか、ひとりで背負うか。',
  ],
  tagline: ['O Peso da Luz', 'The Weight of Light', 'El Peso de la Luz', 'Le Poids de la Lumière', '光の重み'],
};
