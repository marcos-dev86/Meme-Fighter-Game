import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { CARA_TRANQUILO_CUTSCENES } from './caraTranquiloCutscenes';

/**
 * CAMPANHA DO CARA TRANQUILO: "A Soneca do Século". 15 missões principais em 5 atos, a missão final e 3 secretas.
 * Decisões fixas: ele só quer dormir; cada ilha tem um barulho (trombone, tambor, alvorada, forja) e cada barulho se resolve do
 * jeito mais calmo; o lugar mais silencioso do mundo é o Topo do Mundo, o cume da Ilha Gelada, onde o último barulho espera: a
 * Grande Fanfarra do Rei dos Cães. O jogador começa em casa, na Ilha dos Cães, ao lado do vizinho trombonista. A escolha final é
 * com o Sigma Boy, no cume. O Sahur (tambor) e o Rei dos Cães (fanfarra) aparecem no cume só nesta campanha. A ilha do vulcão e a
 * do gelo abrem por bandeira (reward.flag isl_open_*) nas missões que antecedem a viagem.
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · Cochilo Interrompido';
const A2 = 'Ato 2 · A Praça Não Para';
const A3 = 'Ato 3 · Cada Um com Seu Barulho';
const A4 = 'Ato 4 · Silêncio de Neve';
const A5 = 'Ato 5 · O Topo do Mundo';
const SEC = 'Segredos do Cara Tranquilo';

/** Em casa, na Ilha dos Cães (andável, conferido no mapa). */
export const CARA_TRANQUILO_SPAWN = { x: 1234, y: 1297 };
/** Onde o Sahur espera com o tambor, no cume da Ilha Gelada (andável, conferido no mapa). */
export const CARA_SAHUR_SPOT = { x: 162, y: 558 };
/** Onde o Rei dos Cães espera com a Grande Fanfarra, no cume da Ilha Gelada (andável, conferido no mapa). */
export const CARA_FANFARE_SPOT = { x: 184, y: 558 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'ct_cochilo', title: 'Cochilo Interrompido', hint: 'O trombone do vizinho acordou você de novo. Fale com o Footman e com o Tank, que também ouvem tudo.', type: 'quest', chapter: A1, reward: { coins: 30, xp: 80, items: { bread: 2 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'footman_dog', hint: 'Fale com o Footman, no portão da ilha.', lines: ['O trombone começou às seis, como sempre. Eu já parei de contar as notas.', 'Legal, né? Eu aprendi a dormir em pé.'] },
        { kind: 'talk', npcId: 'tank_dog', hint: 'Fale com o Tank, perto do portão.', lines: ['Nada de ruído no meu posto. Isso inclui o trombone, mas só às terças.', 'Você precisa de silêncio? Vá longe. Aqui, a ilha respira em quatro tempos.'] },
      ],
    },
  },
  {
    id: 'ct_latidos', title: 'Latidos e Vizinhos', hint: 'Os latidos da vizinhança não param. Derrote 4 monstros que rondam a ilha e fale com o Bebê Risonho.', type: 'quest', chapter: A1, requires: ['ct_cochilo'], reward: { coins: 40, xp: 110 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 4, hint: 'Derrote 4 monstros que latem à noite perto das casas.' },
        { kind: 'talk', npcId: 'bebe_risonho', hint: 'Fale com o Bebê Risonho.', lines: ['Ihihi. Menos latido, menos riso. Mas eu continuo rindo.', 'O silêncio de verdade fica longe das ilhas. No topo de alguma coisa, eu acho.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'ct_barco', title: 'Atrás do Silêncio', hint: 'A Ilha dos Cães não dá mais. Pegue o barco para a Ilha Principal.', type: 'discover', chapter: A2, requires: ['ct_latidos'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'main' },
  },
  {
    id: 'ct_praca', title: 'A Praça Não Para', hint: 'A praça tem três barulhos: a Marina, o Toinho e a Pipoca. Fale com os três.', type: 'quest', chapter: A2, requires: ['ct_barco'], reward: { coins: 50, xp: 140 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'marina', hint: 'Fale com a Marina, na praça.', lines: ['A loja abre às oito e a campainha toca desde as sete e cinquenta. Eu juro que não fui eu.', 'Cochilar aqui? Só com um sorvete na mão para fazer sombra.'] },
        { kind: 'talk', npcId: 'toinho', hint: 'Fale com o Toinho, o mercador gritando.', lines: ['BALAS, BISCOITOS E BOAS OFERTAS! Ah, é você. Eu falo baixo quando estou de bom humor.', 'Se eu falar baixo, vendo menos. Mas eu fico triste. Escolha.'] },
        { kind: 'talk', npcId: 'pipoca', hint: 'Fale com a Pipoca, a criança da vila.', lines: ['A gente brinca de estátua! Quem falar primeiro perde.', 'Você ganhou. Você nunca fala nada.'] },
      ],
    },
  },
  {
    id: 'ct_bento', title: 'A Soneca do Ancião', hint: 'O Vovô Bento dorme na praça e sabe de um lugar quieto. Derrote 3 monstros que atrapalham e fale com ele.', type: 'quest', chapter: A2, requires: ['ct_praca'], reward: { coins: 50, xp: 150 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 3, hint: 'Derrote 3 monstros que atrapalham a praça.' },
        { kind: 'talk', npcId: 'bento', hint: 'Fale com o Vovô Bento.', lines: ['Um cochilo vale mais que um bom conselho. Mas já que perguntou: há um lugar no topo do mundo onde ninguém grita.', 'O caminho passa pelo acampamento, pelo vulcão e pelo gelo. Tranquilo, tranquilo.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'ct_camp', title: 'A Alvorada do Capitão', hint: 'A alvorada do Capitão Ferro toca antes do sol. Pegue o barco para o acampamento.', type: 'discover', chapter: A3, requires: ['ct_bento'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'camp' },
  },
  {
    id: 'ct_alvorada', title: 'O Despertador Marcial', hint: 'O Capitão Ferro acha que sono é indisciplina. Resolva isso num duelo: aceite.', type: 'battle', chapter: A3, requires: ['ct_camp'], reward: { flag: 'isl_open_vulcao' },
    objective: { kind: 'battle', giver: 'soldier_captain', opponent: 'soldier', stageKey: 'stage_4', reward: 110, offerTitleKey: 'quest_ct_alvorada_offer' },
    dialogue: {
      unstarted: ['Alvorada às cinco! Descanso é o inimigo do soldado. Você, civil, não vai me dizer que dorme.', 'Em guarda. A disciplina vem antes do cochilo.'],
      active: ['Está calmo demais. Isso me irrita e me desarma ao mesmo tempo.'],
      completed: ['Perdi sem ouvir um suspiro seu. A alvorada passa a ser às sete. E a passagem para o vulcão está livre.'],
    },
  },
  {
    id: 'ct_vulcao', title: 'O Martelo do Brasa', hint: 'O martelo do Brasa soa a manhã inteira. Pegue o barco para o vulcão.', type: 'discover', chapter: A3, requires: ['ct_alvorada'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'vulcao' },
  },
  {
    id: 'ct_martelo', title: 'Um Martelo Mais Baixo', hint: 'O Brasa bate o ferro sem parar. Fale com ele e com o Tank do vulcão, que o leva a sério demais.', type: 'quest', chapter: A3, requires: ['ct_vulcao'], reward: { coins: 60, xp: 190, flag: 'isl_open_gelo' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro.', lines: ['O martelo? Eu bato ferro para esquecer que tenho pensamentos. Se você pedir com calma, eu bato em compasso mais lento.', 'Legal. Eu nunca ouvi alguém dizer "legal" a um martelo.'] },
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Fale com o Tank, no posto do vulcão.', lines: ['Você precisa de silêncio? Eu garanto o silêncio. Ninguém passa sem sussurrar.', 'Eu levo o meu posto a sério demais, e você leva o seu sono a sério de menos. Equilibrado.'] },
      ],
    },
  },
  {
    id: 'ct_tank', title: 'Sério Demais', hint: 'O Tank da Ilha dos Cães acha que sono é missão. Aceite o duelo no portão.', type: 'battle', chapter: A3, requires: ['ct_martelo'],
    objective: { kind: 'battle', giver: 'tank_dog', opponent: 'tank', stageKey: 'stage_10', reward: 130, offerTitleKey: 'quest_ct_tank_offer' },
    dialogue: {
      unstarted: ['Eu soube que você resolve barulhos. Eu sou o barulho: o dever, o posto, a ordem.', 'Em guarda. Eu levo tudo a sério, inclusive o seu cochilo.'],
      active: ['Eu não consigo ficar sério com você olhando assim.'],
      completed: ['Perdi sem levantar a voz. Vá ao gelo. Lá o silêncio tem neve em cima.'],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'ct_gelo', title: 'Silêncio de Neve', hint: 'Quase silêncio, quase paz. Pegue o barco para a Ilha Gelada.', type: 'discover', chapter: A4, requires: ['ct_tank'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'gelo' },
  },
  {
    id: 'ct_neve', title: 'A Neve que Abafa', hint: 'A Helga e o Rocha conhecem o caminho do cume. Fale com os dois.', type: 'quest', chapter: A4, requires: ['ct_gelo'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'alpinista', hint: 'Fale com a Helga, ao pé do penhasco gelado.', lines: ['Silêncio? Aqui a neve abafa tudo, menos a minha própria respiração. Você é de pouca conversa, eu gosto.', 'O topo é logo ali. Só que ontem eu ouvi um tambor lá em cima, e ninguém sobe com tambor.'] },
        { kind: 'talk', npcId: 'rocha', hint: 'Fale com o Rocha, perto do iglu.', lines: ['Tambor? Eu acho que é o Sahur. Ele tem ouvido de ritmo e coração de festa.', 'Vá devagar. Ele só ouve rápido.'] },
      ],
    },
  },
  {
    id: 'ct_tambor', title: 'O Tambor do Sahur', hint: 'O Sahur acompanha você com um tambor no meio da neve. Ache o Sahur perto do cume e aceite o duelo.', type: 'battle', chapter: A4, requires: ['ct_neve'],
    objective: { kind: 'battle', giver: 'sahur_npc', opponent: 'sahur', stageKey: 'stage_6', reward: 140, offerTitleKey: 'quest_ct_tambor_offer' },
    dialogue: {
      unstarted: ['Bum! Bum! Eu te acompanho desde a praça! Silêncio é só um ritmo muito lento.', 'Duelo de batida! Se eu perder, o tambor vira batida de coração.'],
      active: ['Bum. Bum. Tá mais devagar que eu. Gostei.'],
      completed: ['Você me ensinou a bater mais baixo. Acho que o tambor gosta mais do vento do que de mim.'],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'ct_sigma', title: 'O Topo do Mundo', hint: 'No cume, o Sigma Boy sabe qual é o último barulho. Fale com ele.', type: 'quest', chapter: A5, requires: ['ct_tambor'], reward: { coins: 70, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'moai', hint: 'Fale com o Sigma Boy, na estátua do cume.', lines: ['Sigma, sigma. O último barulho do mundo vem de uma fanfarra. Ele acha que o mundo precisa de mais música, e mais alto.', 'Não lute com ele. Quer dizer: pode lutar. Mas respire antes.'] },
        { kind: 'reach', x: 172, y: 552, r: 10, hint: 'Chegue ao topo do mundo, ao lado da estátua.' },
      ],
    },
  },
  {
    id: 'ct_fanfarra', title: 'A Grande Fanfarra', hint: 'O Rei dos Cães trouxe a Grande Fanfarra ao Topo do Mundo. Fale com ele e aceite o duelo.', type: 'battle', chapter: A5, requires: ['ct_sigma'],
    objective: { kind: 'battle', giver: 'dogking', opponent: 'dogking', stageKey: 'stage_10', reward: 200, offerTitleKey: 'quest_ct_fanfarra_offer' },
    dialogue: {
      unstarted: ['O mundo precisa de mais música, e mais alto! Trouxe a minha Grande Fanfarra até o topo do mundo, e você vai ouvir.', 'Silêncio é só música sem ambição. Em guarda.'],
      active: ['Você nem mexe os pés! Isso é ofensivo! E fascinante.'],
      completed: ['A Fanfarra parou no meio da primeira nota. Eu ouvi o vento. Isso nunca tinha me acontecido.'],
    },
  },
  {
    id: 'ct_final', title: FINAL_TITLE, hint: 'Volte ao Sigma Boy no cume e decida o que fazer com o Rei e com o silêncio.', type: 'quest', chapter: A5, final: true, requires: ['ct_fanfarra'],
    objective: { kind: 'flag', flag: 'ct_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'ct_sec_pipoca', title: 'O Jogo da Estátua', hint: 'A Pipoca quer uma revanche do jogo da estátua. Derrote 4 monstros e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['ct_praca'], discover: { talk: 'pipoca' }, reward: { coins: 90, xp: 240, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 4, hint: 'Derrote 4 monstros para a Pipoca poder brincar em paz.' },
        { kind: 'talk', npcId: 'pipoca', hint: 'Volte à Pipoca.', lines: ['Eu ganhei! Você se mexeu um dedo e eu vi!', 'Não se mexeu? Então foi o vento. Tá bom, empatamos.'] },
      ],
    },
  },
  {
    id: 'ct_sec_helga', title: 'O Chá de Neve', hint: 'A Helga guardou um chá para quem chega ao nível 8. Chegue lá e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['ct_neve'], discover: { talk: 'alpinista' }, reward: { coins: 120, xp: 300, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 8, hint: 'Chegue ao nível 8 para merecer o chá de neve.' },
        { kind: 'talk', npcId: 'alpinista', hint: 'Volte à Helga.', lines: ['Chá de neve, quente por dentro e quieto por fora. Igual a você.', 'Fique um pouco. A montanha respeita quem não tem pressa.'] },
      ],
    },
  },
  {
    id: 'ct_sec_marina', title: 'O Sorvete do Silêncio', hint: 'A Marina inventou um sorvete que não faz barulho. Ganhe 3 vezes no cassino e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['ct_praca'], discover: { talk: 'marina' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'casino', wins: 3, hint: 'Chegue a 3 vitórias no total em qualquer jogo do cassino.' },
        { kind: 'talk', npcId: 'marina', hint: 'Volte à Marina.', lines: ['Sorvete de baunilha em copo de papel: o único que não estala. Você mereceu.', 'Eu juro que ninguém ouviu nem a colher.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'ct_final',
    npcId: 'moai',
    afterMission: 'ct_fanfarra',
    intro: [
      '*O Sigma Boy está imóvel no cume, e o Rei dos Cães, de coroa torta, respira ofegante ao lado dele. O vento passa entre os dois.*',
      'Sigma, sigma. A Fanfarra parou, Cara Tranquilo. O Rei ouviu o silêncio pela primeira vez e está de boca aberta. Agora a decisão é sua.',
      'Há dois jeitos: convidar o Rei a sentar ao seu lado e ouvir o vento; ou reclamar do barulho dele e seguir para dormir em outro lugar. Qual é o seu?',
    ],
    options: [
      { id: 'sentar', label: 'Convidar o Rei dos Cães a sentar ao seu lado e ouvir o vento.', lines: ['O Cara Tranquilo bate duas vezes na pedra ao lado. O Rei dos Cães hesita, olha para a coroa e senta. Os dois ouvem o vento por um minuto inteiro. Embaixo, a praça abaixa o volume sozinha.'], flags: ['ct_end_a', 'ct_choice_done'], xp: 250 },
      { id: 'reclamar', label: 'Reclamar do barulho do Rei e seguir para dormir em outro lugar.', lines: ['O Cara Tranquilo suspira e diz "Legal." O Rei se ofende e a música continua, mais alta, em outra ilha. A soneca no topo do mundo dura dois minutos.'], flags: ['ct_end_b', 'ct_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'ct_end_a', flag: 'ct_end_a', kind: 'union', cutsceneId: 'ct_end_a',
    title: ['O SILÊNCIO QUE NINGUÉM OUVIU', 'THE SILENCE NOBODY HEARD', 'EL SILENCIO QUE NADIE OYÓ', 'LE SILENCE QUE PERSONNE N’A ENTENDU', '誰にも聞こえなかった静寂'],
    lines: [
      ['A Fanfarra terminou no meio da primeira nota, e o Rei dos Cães ouviu o silêncio.', 'The Fanfare ended in the middle of the first note, and the Dog King heard the silence.', 'La Fanfarria terminó en medio de la primera nota, y el Rey de los Perros oyó el silencio.', 'La Fanfare s’est arrêtée au milieu de la première note, et le Roi des Chiens a entendu le silence.', 'ファンファーレは最初の一音の途中で終わり、犬の王は静寂を聞いた。'],
      ['Depois de um minuto, ele sentou ao lado do Cara Tranquilo, ouvindo o vento.', 'After a minute, he sat down beside Chill Guy, listening to the wind.', 'Tras un minuto, se sentó junto al Cara Tranquilo, oyendo el viento.', 'Après une minute, il s’est assis à côté de Cara Tranquilo, à écouter le vent.', '一分後、彼はチルガイの隣に座り、風の音を聞いた。'],
      ['Embaixo, a praça abaixou o volume sozinha: o tambor do Sahur virou batida de coração.', 'Below, the square turned its volume down by itself: Sahur’s drum became a heartbeat.', 'Abajo, la plaza bajó el volumen sola: el tambor de Sahur se volvió latido.', 'En bas, la place a baissé le volume toute seule : le tambour de Sahur est devenu un battement de cœur.', '下では広場が勝手に音量を下げ、サフールの太鼓は心臓の鼓動になった。'],
      ['O trombone do vizinho desafinou de sono.', 'The neighbor’s trombone went out of tune from sleepiness.', 'El trombón del vecino se desafinó de sueño.', 'Le trombone du voisin s’est désaccordé de sommeil.', '隣人のトロンボーンは眠くて音が外れた。'],
      ['Um bilhete preso na pedra: "Não acordar. Obrigado."', 'A note pinned to the rock: "Do not wake. Thank you."', 'Una nota clavada en la roca: "No despertar. Gracias."', 'Un mot épinglé au rocher : « Ne pas réveiller. Merci. »', '岩に留められたメモ：「起こさないでください。ありがとう。」'],
    ],
  },
  {
    id: 'ct_end_b', flag: 'ct_end_b', kind: 'power', cutsceneId: 'ct_end_b',
    title: ['A SONECA INTERROMPIDA', 'THE INTERRUPTED NAP', 'LA SIESTA INTERRUMPIDA', 'LA SIESTE INTERROMPUE', '中断された昼寝'],
    lines: [
      ['O Cara Tranquilo derrotou a Fanfarra com um golpe e reclamou do barulho.', 'Chill Guy beat the Fanfare with one blow and complained about the noise.', 'El Cara Tranquilo venció a la Fanfarria de un golpe y se quejó del ruido.', 'Cara Tranquilo a vaincu la Fanfare d’un coup et s’est plaint du bruit.', 'チルガイは一撃でファンファーレを倒し、騒音に文句を言った。'],
      ['O Rei dos Cães se ofendeu, e a música continuou mais alta, em outra ilha.', 'The Dog King took offense, and the music went on, louder, on another island.', 'El Rey de los Perros se ofendió, y la música siguió, más alta, en otra isla.', 'Le Roi des Chiens s’est vexé, et la musique a continué, plus fort, sur une autre île.', '犬の王は気を悪くし、音楽はより大きく別の島で続いた。'],
      ['A soneca no Topo do Mundo durou dois minutos.', 'The nap at the Top of the World lasted two minutes.', 'La siesta en la Cima del Mundo duró dos minutos.', 'La sieste au Sommet du Monde a duré deux minutes.', '世界の頂上での昼寝は二分で終わった。'],
      ['O Cara Tranquilo olhou o horizonte, suspirou e disse: "Legal."', 'Chill Guy looked at the horizon, sighed and said: "Cool."', 'El Cara Tranquilo miró el horizonte, suspiró y dijo: "Genial."', 'Cara Tranquilo a regardé l’horizon, soupiré et dit : « Cool. »', 'チルガイは水平線を眺め、ため息をついて言った。「いいね。」'],
      ['E começou de novo. Um final cíclico.', 'And he started over. A cyclical ending.', 'Y empezó de nuevo. Un final cíclico.', 'Et il a recommencé. Une fin cyclique.', 'そして最初からやり直した。循環する結末。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('ct_end_a') || c.flag('ct_end_b');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  moai: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('ct_end_b'), lines: ['Sigma, sigma. Dois minutos de soneca e outro caminho de volta. O silêncio é paciente.'] },
      { when: (c) => ENDED(c), lines: ['Sigma, sigma. Dois sentados no cume, ouvindo o vento. É a lenda mais curta do mundo.'] },
      { when: (c) => c.done('ct_fanfarra'), lines: ['A Fanfarra parou. Falta a sua decisão, Cara Tranquilo.'] },
    ],
  },
  dogking: {
    rules: [
      { when: (c) => c.flag('ct_end_b'), lines: ['(O rei está longe, tocando mais alto.)'] },
      { when: (c) => ENDED(c), lines: ['Eu ouvi o vento. Pela primeira vez, eu ouvi o vento. Foi mais bonito do que uma fanfarra.'] },
    ],
  },
  sahur_npc: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Bum. Bum. Meu tambor virou batida de coração. Ele só toca quando alguém está feliz.'] },
      { when: (c) => c.done('ct_tambor'), lines: ['Bum. Eu gostei de te acompanhar. Prometo bater mais baixo.'] },
    ],
  },
  footman_dog: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O trombone desafinou de sono. Pela primeira vez, a ilha dormiu antes das dez.'] },
      { when: (c) => c.done('ct_cochilo'), lines: ['Legal, né? Eu aprendi a dormir em pé.'] },
    ],
  },
  tank_dog: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Silêncio no posto. Eu cumpri o dever e ainda dormi dois minutos. Não conte.'] },
      { when: (c) => c.done('ct_tank'), lines: ['Você venceu sem levantar a voz. Eu aprendi a respeitar o cochilo.'] },
    ],
  },
  bebe_risonho: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Ihihi. Hoje até o riso foi baixinho.'] },
    ],
  },
  marina: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A campainha da loja agora toca baixinho. Eu juro que não foi proposital.'] },
      { when: (c) => c.done('ct_praca'), lines: ['Você foi a primeira pessoa a entrar na loja sem fazer a campainha tocar. Como?'] },
    ],
  },
  toinho: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Hoje eu vendi falando baixo. Vendi menos, mas o sorriso do cliente sobrou.'] },
      { when: (c) => c.done('ct_praca'), lines: ['Falei baixo e vendi menos. Mas eu fiquei triste. Prefiro o grito.'] },
    ],
  },
  pipoca: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Hoje ninguém falou na praça, e foi o jogo de estátua mais longo da história!'] },
    ],
  },
  bento: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Soube do topo do mundo. Um cochilo vale mais que um bom conselho, e o seu valeu dois.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A alvorada passa a ser às sete e cinco. Alguém reclamou de disciplina demais. Eu fingi não ouvir.'] },
      { when: (c) => c.done('ct_alvorada'), lines: ['A passagem para o vulcão está livre. A alvorada agora é às sete.'] },
    ],
  },
  brasa: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Meu martelo bate em compasso lento. Aprendi com um cara tranquilo, e a forja agradeceu.'] },
      { when: (c) => c.done('ct_martelo'), lines: ['Legal. Eu aprendi a bater mais baixo.'] },
    ],
  },
  tank_vulcao: {
    rules: [
      { when: (c) => ENDED(c), lines: ['Silêncio no posto, no vulcão e, ao que parece, no mundo inteiro. Cumprido.'] },
    ],
  },
  alpinista: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Dois sentados no cume, ouvindo o vento. Eu levo sopa, em silêncio.'] },
      { when: (c) => c.done('ct_neve'), lines: ['Boa subida. O topo está logo ali, e o tambor lá em cima é do Sahur.'] },
    ],
  },
  rocha: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu ouvi o tambor virar batida de coração. Nunca imaginei que fosse bonito.'] },
    ],
  },
};

export const CARA_TRANQUILO_CAMPAIGN: CampaignDef = {
  id: 'cara_tranquilo',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: CARA_TRANQUILO_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [
    { npcId: 'sahur_npc', x: CARA_SAHUR_SPOT.x, y: CARA_SAHUR_SPOT.y, afterMission: 'ct_neve' },
    { npcId: 'dogking', x: CARA_FANFARE_SPOT.x, y: CARA_FANFARE_SPOT.y, afterMission: 'ct_sigma' },
  ],
  summary: [
    'Cara Tranquilo só quer dormir. Mas toda ilha tem um barulho: trombone, tambor, alvorada, forja. Ele resolve cada um sem levantar a voz e sem pressa, até achar o lugar mais silencioso do mundo, o Topo do Mundo, onde o último barulho o espera: a Grande Fanfarra do Rei dos Cães. No fim, escolhe entre convidar o Rei a sentar e ouvir o vento ou reclamar do barulho e começar tudo de novo em outro lugar.',
    'Chill Guy only wants to sleep. But every island has a noise: trombone, drum, reveille, forge. He deals with each one without raising his voice and without hurry, until he finds the quietest place in the world, the Top of the World, where the last noise waits: the Dog King’s Grand Fanfare. In the end he chooses between inviting the King to sit and listen to the wind, or complaining about the noise and starting all over somewhere else.',
    'Cara Tranquilo solo quiere dormir. Pero cada isla tiene un ruido: trombón, tambor, diana, forja. Resuelve cada uno sin levantar la voz y sin prisa, hasta encontrar el lugar más silencioso del mundo, la Cima del Mundo, donde lo espera el último ruido: la Gran Fanfarria del Rey de los Perros. Al final elige entre invitar al Rey a sentarse a oír el viento o quejarse del ruido y empezar de nuevo en otro sitio.',
    'Cara Tranquilo veut seulement dormir. Mais chaque île a son bruit : trombone, tambour, réveil, forge. Il règle chacun sans élever la voix et sans hâte, jusqu’à trouver l’endroit le plus silencieux du monde, le Sommet du Monde, où l’attend le dernier bruit : la Grande Fanfare du Roi des Chiens. À la fin, il choisit entre inviter le Roi à s’asseoir pour écouter le vent ou se plaindre du bruit et tout recommencer ailleurs.',
    'チルガイはただ眠りたいだけ。でもどの島にも騒音がある。トロンボーン、太鼓、起床ラッパ、鍛冶場。彼は声を荒げず、急がず、ひとつずつ片づけ、ついに世界でいちばん静かな場所、世界の頂上にたどり着く。そこでは最後の騒音、犬の王の大ファンファーレが待っている。結末では、王を隣に座らせて風の音を聞くか、騒音に文句を言って別の場所でやり直すかを選ぶ。',
  ],
  tagline: ['A Soneca do Século', 'The Nap of the Century', 'La Siesta del Siglo', 'La Sieste du Siècle', '世紀の昼寝'],
};
