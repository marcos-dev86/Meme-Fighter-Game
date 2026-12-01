import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { SAHUR_CUTSCENES } from './sahurCutscenes';

/**
 * CAMPANHA DO SAHUR: "Tum, Tum, Tum, Sahur!". 15 missões principais em 5 atos, a missão final e 3 secretas, com 2 finais.
 * Decisões fixas: o tambor soou mudo e o Sahur vai atrás das três batidas perdidas (Terra, Fogo e Gelo) para salvar a Grande Festa
 * da praça; o ladrão de sons é o Silêncio, um ninja encapuzado (o NPC Encapuzado ganha nome e sprite do Ninja só nesta campanha).
 * Começa na praça da Ilha Principal, ao lado do tambor. A escolha final é com o Silêncio, na praça. As ilhas do vulcão e do gelo
 * abrem por bandeira (reward.flag isl_open_*) nas missões que antecedem a viagem.
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · Tum Sem Tum';
const A2 = 'Ato 2 · A Batida da Terra';
const A3 = 'Ato 3 · A Batida do Fogo';
const A4 = 'Ato 4 · A Batida do Gelo';
const A5 = 'Ato 5 · A Grande Festa';
const SEC = 'Segredos do Sahur';

/** Na praça da Ilha Principal, perto do palco do tambor (andável, conferido no mapa). */
export const SAHUR_SPAWN = { x: 850, y: 915 };
/** Onde o Sahur Evil espera, afinando o tambor às avessas, no vulcão (andável, conferido no mapa). */
export const SAHUR_EVIL_SPOT = { x: 1900, y: 350 };
/** Onde a Dona Garoa canta os ensaios, na praça (andável, conferido no mapa). */
export const SAHUR_SINGER_SPOT = { x: 866, y: 940 };
/** Onde o Silêncio espera a Grande Festa, na praça (andável, conferido no mapa). */
export const SAHUR_SILENCE_SPOT = { x: 894, y: 930 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'sa_mudo', title: 'O Tambor Mudo', hint: 'O seu tambor soou mudo e ninguém acordou. Fale com a Pipoca e com a Marina, na praça.', type: 'quest', chapter: A1, reward: { coins: 30, xp: 80, items: { bread: 2 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'pipoca', hint: 'Fale com a Pipoca, a sua fã número um.', lines: ['TUM! TUM! Cadê o tum? Hoje eu acordei sozinha e foi muito estranho!', 'Você bate o tambor todo dia às seis e a praça levanta. Hoje a praça ficou deitada. Conserta, Sahur!'] },
        { kind: 'talk', npcId: 'marina', hint: 'Fale com a Marina, na praça.', lines: ['Abri a loja às dez! Às dez! Eu nunca abri depois das oito na vida.', 'Sem o seu tambor, a campainha também ficou sem graça. Tum, tum, tum... e nada.'] },
      ],
    },
  },
  {
    id: 'sa_mar', title: 'O Mar Parado', hint: 'Sem batida, até o mar parou. Derrote 3 monstros, fale com o Toinho e depois com o Zeca, no cais.', type: 'quest', chapter: A1, requires: ['sa_mudo'], reward: { coins: 40, xp: 110 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 3, hint: 'Derrote 3 monstros que aproveitam o silêncio para rondar a praça.' },
        { kind: 'talk', npcId: 'toinho', hint: 'Fale com o Toinho, o mercador.', lines: ['Perdi a freguesia! Ninguém acorda, ninguém compra. Eu gritei BALAS BISCOITOS e só o eco respondeu.', 'O mar parou também, dizem. Pergunte ao Zeca, lá no cais.'] },
        { kind: 'talk', npcId: 'zeca', hint: 'Fale com o Zeca, no cais.', lines: ['O mar está de braços cruzados, Sahur. As ondas esperam o seu tum para saber a hora de chegar.', 'Três batidas se perderam: a da terra, a do fogo e a do gelo. Sem elas, a Grande Festa começa sem música.'] },
      ],
    },
  },
  {
    id: 'sa_treino', title: 'Treino Amigável', hint: 'Para esquentar os braços, o Gadigago quer um treino amigável na praça. Aceite: vence quem aguenta mais.', type: 'battle', chapter: A1, requires: ['sa_mar'],
    objective: { kind: 'battle', giver: 'rival', opponent: 'gadigago', stageKey: 'stage_1', reward: 90, offerTitleKey: 'quest_sa_treino_offer' },
    dialogue: {
      unstarted: ['Sahur! Ouvi dizer que o seu tambor ficou mudo. Isso é grave, mas eu não perco a chance de um treino.', 'Sem rancor: vence quem aguentar mais. Em guarda.'],
      active: ['Você luta como quem escuta uma música que eu não ouço. Interessante.'],
      completed: ['Você aguentou mais! A primeira batida está lá na Ilha dos Cães, nas patas do Tank. Vá.'],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'sa_cais', title: 'Rumo à Terra', hint: 'A primeira batida perdida é a da Terra. Pegue o barco para a Ilha dos Cães.', type: 'discover', chapter: A2, requires: ['sa_treino'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'dogisland' },
  },
  {
    id: 'sa_pata', title: 'Passo Marcado', hint: 'Na Ilha dos Cães todo mundo marcha no mesmo passo. Fale com o Footman e com o Tank.', type: 'quest', chapter: A2, requires: ['sa_cais'], reward: { coins: 50, xp: 140 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'footman_dog', hint: 'Fale com o Footman, no portão da ilha.', lines: ['Esquerda, direita, esquerda. Eu marcho assim desde sempre, e nunca saí do lugar.', 'O Tank diz que o tempo dele é a batida que você procura. Ele nunca sai do passo.'] },
        { kind: 'talk', npcId: 'tank_dog', hint: 'Fale com o Tank, perto do portão.', lines: ['Uma batida só: pé esquerdo, pé direito, posto, dever. Quem tenta quebrar o meu compasso tem que passar por mim.', 'Você quer a batida da Terra? Prove que o seu ritmo aguenta o meu peso.'] },
      ],
    },
  },
  {
    id: 'sa_tank', title: 'O Tempo do Tank', hint: 'O Tank guarda a batida da Terra no passo que nunca falha. Aceite o duelo no portão.', type: 'battle', chapter: A2, requires: ['sa_pata'], reward: { flag: 'isl_open_vulcao' },
    objective: { kind: 'battle', giver: 'tank_dog', opponent: 'tank', stageKey: 'stage_10', reward: 130, offerTitleKey: 'quest_sa_tank_offer' },
    dialogue: {
      unstarted: ['Tum, tum. Eu ouvi o seu tambor de longe. Ele soa torto sem a terra por baixo.', 'A minha batida é o chão. Em guarda, Sahur.'],
      active: ['Você bate no tempo certo. É raro. Isso me incomoda.'],
      completed: ['A batida da Terra é sua. Ela mora no passo firme, não na pressa. A passagem para o vulcão está livre.'],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'sa_vulcao', title: 'Rumo ao Fogo', hint: 'A segunda batida perdida é a do Fogo. Pegue o barco para o vulcão.', type: 'discover', chapter: A3, requires: ['sa_tank'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'vulcao' },
  },
  {
    id: 'sa_forja', title: 'O Martelo do Brasa', hint: 'A batida do Fogo mora no martelo do Brasa. Fale com ele e com o Espinho, que ouve tudo do alto do morro.', type: 'quest', chapter: A3, requires: ['sa_vulcao'], reward: { coins: 60, xp: 190, flag: 'isl_open_gelo' },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro.', lines: ['Tum, tum, tum! Meu martelo e o seu tambor falam a mesma língua, só que o meu é de ferro.', 'Faz tempo que a minha forja bate fora do ritmo. Alguém aqui no vulcão está puxando o compasso para o lado errado.'] },
        { kind: 'talk', npcId: 'espinho', hint: 'Fale com o Espinho Parente, perto do vulcão.', lines: ['Eu ouvi um tambor desafinado vindo da cratera. Parece o seu, só que de cabeça para baixo.', 'Se eu fosse você, ia lá antes que ele resolva sozinho o que fazer com a sua batida.'] },
      ],
    },
  },
  {
    id: 'sa_evil', title: 'Irmão Desafinado', hint: 'O Sahur Evil quer a batida do Fogo só para ele. Ache o seu irmão no vulcão e aceite o duelo.', type: 'battle', chapter: A3, requires: ['sa_forja'],
    objective: { kind: 'battle', giver: 'sahur_evil_npc', opponent: 'sahur_evil', stageKey: 'stage_8', reward: 160, offerTitleKey: 'quest_sa_evil_offer' },
    dialogue: {
      unstarted: ['Tum, tum, tum... e nada soa certo, irmão. Você bate bonito, eu bato torto, e a batida do Fogo é minha.', 'Eu não estou com raiva. Só estou desafinado. É diferente. Em guarda.'],
      active: ['Você está tocando mais alto do que eu pensava. Isso... me deixa orgulhoso e furioso ao mesmo tempo.'],
      completed: ['Pode levar a batida do Fogo. Mas leve também o meu recado: eu vou à festa. Só não diga que eu avisei.'],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'sa_gelo', title: 'Rumo ao Gelo', hint: 'A última batida perdida é a do Gelo. Pegue o barco para a Ilha Gelada.', type: 'discover', chapter: A4, requires: ['sa_evil'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'gelo' },
  },
  {
    id: 'sa_trilha', title: 'A Trilha Lenta', hint: 'No gelo a batida é lenta, de uma vez por século. Fale com a Helga e com o Pedro Gélido.', type: 'quest', chapter: A4, requires: ['sa_gelo'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'alpinista', hint: 'Fale com a Helga, ao pé do penhasco gelado.', lines: ['Tambor? Aqui? Sahur, a neve engole barulho. A única batida que sobe é a do coração de quem escuta.', 'Suba devagar. Você bate depressa e o gelo gosta de quem espera.'] },
        { kind: 'talk', npcId: 'mercador_gelo', hint: 'Fale com o Pedro Gélido, o mercador do gelo.', lines: ['A batida do Gelo vem uma vez por século, e hoje, por acaso, é o dia. Que sorte a minha de estar aqui para vender chá.', 'Ela soa lá no topo, ao lado do Sigma Boy. Não corra. Quem corre não escuta.'] },
      ],
    },
  },
  {
    id: 'sa_escuta', title: 'Aprender a Escutar', hint: 'No cume, o Sigma Boy espera a batida lenta. Chegue ao topo do mundo e escute.', type: 'quest', chapter: A4, requires: ['sa_trilha'], reward: { coins: 70, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'reach', x: 172, y: 552, r: 10, hint: 'Chegue ao topo do mundo, ao lado da estátua.' },
        { kind: 'talk', npcId: 'moai', hint: 'Fale com o Sigma Boy, na estátua do cume.', lines: ['Sigma, sigma. A terceira batida não se toca: se escuta. O Sahur bate, o Evil bate torto, o God bate em silêncio. A quarta batida é a de quem para e ouve.', 'Fique quieto por um instante. Ela já está dentro de você.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'sa_convites', title: 'Os Convites', hint: 'A Grande Festa precisa de música. Convide a banda da Legião e o Gato Bocão, no acampamento, e a Dona Garoa, na praça.', type: 'quest', chapter: A5, requires: ['sa_escuta'], reward: { coins: 70, xp: 230 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Convide o Capitão Ferro e a banda da Legião, no acampamento.', lines: ['Uma festa? Com banda? A Legião toca marcha, mas pode tocar festa. É só mudar o andamento.', 'Digo ao corneteiro para trocar a alvorada por um tum. Ele vai gostar. Eu finjo que não.'] },
        { kind: 'talk', npcId: 'gato_bocao', hint: 'Convide o Gato Bocão, no acampamento.', lines: ['AAAAAH! (Ele aceita. Ele sempre aceita. Ele nunca disse que não a uma festa.)', 'Dizem que boca aberta atrai sorte. Ou som. Ou os dois.'] },
        { kind: 'talk', npcId: 'cantora_chuva', hint: 'Convide a Dona Garoa, na praça.', lines: ['Uma festa para todo mundo? Então eu canto. Faz tempo que a chuva me ensina uma canção que ninguém ouviu.', 'Eu trago a voz, você traz o tum. O resto o povo inventa.'] },
      ],
    },
  },
  {
    id: 'sa_ensaio', title: 'Ensaio Geral', hint: 'As batidas voltaram. Derrote 5 monstros que querem estragar o ensaio e fale com a Pipoca.', type: 'quest', chapter: A5, requires: ['sa_convites'], reward: { coins: 80, xp: 250 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros que rondam a praça durante o ensaio.' },
        { kind: 'talk', npcId: 'pipoca', hint: 'Fale com a Pipoca, no ensaio.', lines: ['TUM, TUM, TUM, SAHUR! Eu contei: são três tuns! E tem um quarto tum escondido, mas não achei!', 'Tem um encapuzado rondando o palco. Ele não faz barulho nenhum. Isso me dá arrepio.'] },
      ],
    },
  },
  {
    id: 'sa_silencio', title: 'O Silêncio', hint: 'Um ladrão de sons encapuzado quer a festa muda. Ache o Silêncio na praça e aceite o duelo.', type: 'battle', chapter: A5, requires: ['sa_ensaio'],
    objective: { kind: 'battle', giver: 'encapuzado', opponent: 'ninja', stageKey: 'stage_11', reward: 220, offerTitleKey: 'quest_sa_silencio_offer' },
    dialogue: {
      unstarted: ['...', 'Eu levo os sons. O seu tambor, o mar, a praça. Ninguém me deu um som, então eu levo o dos outros.', 'Entregue o tambor, Sahur. Ou lute.'],
      active: ['Você bate e eu escuto. Estranho. Nunca ninguém me deu atenção assim.'],
      completed: ['(O capuz cai. Há só um ninja cansado, de olhos grandes.) Eu nunca fui convidado para fazer barulho.'],
    },
  },
  {
    id: 'sa_final', title: FINAL_TITLE, hint: 'Fale com o Silêncio na praça e decida como a Grande Festa vai começar.', type: 'quest', chapter: A5, final: true, requires: ['sa_silencio'],
    objective: { kind: 'flag', flag: 'sa_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'sa_sec_zeca', title: 'A Maré no Compasso', hint: 'O Zeca quer saber se o mar ainda segue o seu tambor. Ganhe 2 vezes no cassino e volte a ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sa_mar'], discover: { talk: 'zeca' }, reward: { coins: 100, xp: 260, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'casino', wins: 2, hint: 'Chegue a 2 vitórias no total em qualquer jogo do cassino.' },
        { kind: 'talk', npcId: 'zeca', hint: 'Volte ao Zeca, no cais.', lines: ['Tum, tum! As ondas voltaram a chegar na hora certa. Elas só estavam esperando alguém ter sorte.', 'Eu não sei se o mar segue o seu tambor ou o seu dado. Mas funcionou.'] },
      ],
    },
  },
  {
    id: 'sa_sec_penumbra', title: 'Dois Tuns e um Eco', hint: 'A Penumbra ouviu um eco que ninguém tocou. Derrote 4 monstros e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sa_evil'], discover: { talk: 'penumbra' }, reward: { coins: 120, xp: 300, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 4, hint: 'Derrote 4 monstros que abafam o eco.' },
        { kind: 'talk', npcId: 'penumbra', hint: 'Volte à Penumbra.', lines: ['O eco é o seu irmão, sabia? Ele toca a mesma batida, só que um segundo depois, por pura teimosia.', 'Quando vocês tocarem juntos, o eco vira acorde.'] },
      ],
    },
  },
  {
    id: 'sa_sec_helga', title: 'O Chá que Aquece o Tambor', hint: 'A Helga guardou um chá quente para quem chega ao nível 9. Chegue lá e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sa_trilha'], discover: { talk: 'alpinista' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 9, hint: 'Chegue ao nível 9 para merecer o chá.' },
        { kind: 'talk', npcId: 'alpinista', hint: 'Volte à Helga.', lines: ['Chá quente para um tambor frio. Beba devagar, que o gelo não perdoa pressa.', 'Eu ouvi o seu tum lá de baixo. Foi a primeira vez que a montanha respondeu.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'sa_final',
    npcId: 'encapuzado',
    afterMission: 'sa_silencio',
    intro: [
      '*A praça está pronta: a banda da Legião afinando, o Gato Bocão de boca aberta, a Dona Garoa cantarolando. No palco, o Silêncio, sem capuz, olha o tambor do Sahur sem saber onde pôr as mãos.*',
      'Eu nunca fui convidado para fazer barulho. Só sei levar os sons dos outros. Não sei tocar nada.',
      'As três batidas estão com você: a Terra, o Fogo e o Gelo. Agora a escolha é sua: convidar o Silêncio para tocar na festa ou começar a Grande Festa só com as batidas que você trouxe.',
    ],
    options: [
      { id: 'convidar', label: 'Convidar o Silêncio para tocar na festa.', lines: ['O Sahur estende as baquetas. "Mas eu não sei tocar nada." "Tum. Esse você sabe." O Silêncio bate uma vez e o tambor responde. A Grande Festa começa com as três batidas ao mesmo tempo.'], flags: ['sa_end_a', 'sa_choice_done'], xp: 250 },
      { id: 'recusar', label: 'Começar a festa só com as duas batidas que sobraram, sem o Silêncio.', lines: ['O Sahur bate duas batidas e o tambor ressoa quebrado. O Silêncio some entre as sombras do palco. A festa acontece mesmo assim, e todos dançam do mesmo jeito torto.'], flags: ['sa_end_b', 'sa_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'sa_end_a', flag: 'sa_end_a', kind: 'union', cutsceneId: 'sa_end_a',
    title: ['A BATIDA QUE FALTAVA', 'THE MISSING BEAT', 'EL GOLPE QUE FALTABA', 'LA FRAPPE QUI MANQUAIT', '足りなかった一拍'],
    lines: [
      ['Sob o capuz havia só um ninja cansado, que nunca tinha sido convidado para fazer barulho.', 'Under the hood there was only a tired ninja who had never been invited to make noise.', 'Bajo la capucha solo había un ninja cansado que nunca había sido invitado a hacer ruido.', 'Sous la capuche, il n’y avait qu’un ninja fatigué qui n’avait jamais été invité à faire du bruit.', 'フードの下にいたのは、騒ぐように誘われたことのない、疲れた忍者だけだった。'],
      ['"Mas eu não sei tocar nada." "Tum. Esse você sabe." A Grande Festa começou com as três batidas ao mesmo tempo.', '"But I can’t play anything." "Tum. That one you know." The Grand Party began with all three beats at once.', '"Pero yo no sé tocar nada." "Tum. Ese sí lo sabes." La Gran Fiesta empezó con los tres golpes a la vez.', '« Mais je ne sais rien jouer. » « Toum. Celui-là, tu le sais. » La Grande Fête a commencé avec les trois frappes à la fois.', '「でも僕は何も弾けない。」「トン。それなら知っているだろう。」大宴会は三つの拍が同時に鳴って始まった。'],
      ['O Sahur Evil chegou atrasado, fingindo que passava por ali.', 'Sahur Evil arrived late, pretending he was just passing by.', 'Sahur Evil llegó tarde, fingiendo que pasaba por allí.', 'Sahur Evil est arrivé en retard, faisant semblant de passer par hasard.', 'サフール・イービルは遅れて到着し、たまたま通りかかったふりをした。'],
      ['Ao amanhecer, o tambor fez "tum" alto o bastante para acordar a ilha inteira. Todos reclamaram e ninguém quis outra coisa.', 'At dawn, the drum went "tum" loud enough to wake the whole island. Everyone complained and nobody wanted anything else.', 'Al amanecer, el tambor hizo "tum" lo bastante alto para despertar a toda la isla. Todos se quejaron y nadie quiso otra cosa.', 'À l’aube, le tambour a fait « toum » assez fort pour réveiller toute l’île. Tout le monde s’est plaint et personne n’a voulu autre chose.', '夜明けに太鼓が島中を起こすほど大きく「トン」と鳴った。みんな文句を言ったが、誰もほかのものを望まなかった。'],
      ['A quarta batida era a de quem escuta.', 'The fourth beat was the one of whoever listens.', 'El cuarto golpe era el de quien escucha.', 'La quatrième frappe était celle de celui qui écoute.', '四つ目の拍は、耳を澄ます者の拍だった。'],
    ],
  },
  {
    id: 'sa_end_b', flag: 'sa_end_b', kind: 'glory', cutsceneId: 'sa_end_b',
    title: ['A FESTA SEM O TUM', 'THE PARTY WITHOUT THE TUM', 'LA FIESTA SIN EL TUM', 'LA FÊTE SANS LE TOUM', 'トンのない宴'],
    lines: [
      ['O Sahur venceu o Silêncio e tocou só duas batidas.', 'Sahur beat the Silence and played only two beats.', 'Sahur venció al Silencio y tocó solo dos golpes.', 'Sahur a battu le Silence et n’a joué que deux frappes.', 'サフールは静寂を倒し、二つの拍だけを鳴らした。'],
      ['A festa aconteceu, mas o tambor ressoou quebrado.', 'The party happened, but the drum rang out broken.', 'La fiesta se hizo, pero el tambor resonó quebrado.', 'La fête a eu lieu, mais le tambour a résonné de travers.', '宴は開かれたが、太鼓は欠けた音で響いた。'],
      ['Todos dançaram do mesmo jeito torto e acharam engraçado.', 'Everyone danced the same crooked way and found it funny.', 'Todos bailaron del mismo modo torcido y les pareció gracioso.', 'Tout le monde a dansé de la même façon bancale et a trouvé ça drôle.', 'みんな同じようにぎこちなく踊り、それをおかしいと思った。'],
      ['O Sahur prometeu procurar a terceira batida no ano seguinte.', 'Sahur promised to look for the third beat the following year.', 'Sahur prometió buscar el tercer golpe al año siguiente.', 'Sahur a promis de chercher la troisième frappe l’année suivante.', 'サフールは来年、三つ目の拍を探すと約束した。'],
      ['Um final leve, com gancho.', 'A light ending, with a hook.', 'Un final ligero, con gancho.', 'Une fin légère, avec un crochet.', '軽やかで、続きを匂わせる結末。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('sa_end_a') || c.flag('sa_end_b');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  // O ladrão de sons: o Encapuzado vira o Silêncio (ninja) só nesta campanha.
  encapuzado: {
    name: 'O Silêncio',
    role: 'Ladrão de Sons',
    kind: 'enemy',
    fighterSprite: 'ninja',
    rules: [
      { when: (c) => c.flag('sa_end_b'), lines: ['(Só restou o eco de uma sombra no palco.)'] },
      { when: (c) => c.flag('sa_end_a'), lines: ['Tum. Eu toquei. Ninguém riu. Ninguém tapou o ouvido. Eu não sabia que era assim.'] },
      { when: (c) => c.done('sa_silencio'), lines: ['Eu nunca fui convidado para fazer barulho. Você quer me convidar?'] },
    ],
  },
  sahur_evil_npc: {
    kind: 'enemy',
    rules: [
      { when: (c) => ENDED(c), lines: ['Eu estava só passando por aqui. Não foi de propósito que o tambor me acompanhou.'] },
      { when: (c) => c.done('sa_evil'), lines: ['Leve a batida do Fogo. E depois me diga como foi a festa, de longe.'] },
    ],
  },
  rival: {
    rules: [
      { when: (c) => ENDED(c), lines: ['Dancei até a bota furar. A melhor festa em que fui derrotado de graça.'] },
      { when: (c) => c.done('sa_treino'), lines: ['Você aguentou mais. Da próxima, eu aguento mais ainda.'] },
    ],
  },
  pipoca: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['TUM, TUM, TUM, SAHUR! Eu achei o quarto tum! Era escutar!'] },
      { when: (c) => c.done('sa_mudo'), lines: ['Ainda não ouvi o tum. Eu espero acordada!'] },
    ],
  },
  marina: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Hoje abri a loja às seis em ponto. A campainha tocou no compasso e eu chorei um pouquinho.'] },
      { when: (c) => c.done('sa_mudo'), lines: ['Se o tum voltar, abro às seis. Prometo.'] },
    ],
  },
  toinho: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Vendi balas no ritmo da festa! BALAS, BISCOITOS E BOAS BATIDAS!'] },
      { when: (c) => c.done('sa_mar'), lines: ['Se o tum voltar, volta a freguesia. Eu acredito em você.'] },
    ],
  },
  zeca: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['As ondas chegam no compasso da festa. Hoje o mar dança de pé.'] },
      { when: (c) => c.done('sa_mar'), lines: ['Traga as três batidas e o mar volta a andar.'] },
    ],
  },
  footman_dog: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Esquerda, direita, tum! Hoje eu marchei no ritmo da festa, e o meu pé gostou.'] },
    ],
  },
  tank_dog: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A minha batida é o chão, e hoje o chão dançou. Eu fingi que não vi.'] },
      { when: (c) => c.done('sa_tank'), lines: ['A batida da Terra é sua. Use o passo firme.'] },
    ],
  },
  brasa: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Meu martelo bateu no compasso da festa, e a forja agradeceu.'] },
      { when: (c) => c.done('sa_forja'), lines: ['O seu irmão está na cratera. Vá antes que o martelo dele fique mais alto que o meu.'] },
    ],
  },
  espinho: {
    rules: [
      { when: (c) => ENDED(c), lines: ['Ouvi a festa daqui do morro. O tambor desafinado afinou no meio.'] },
    ],
  },
  alpinista: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O tum desceu o morro inteiro. A neve até tremeu, de boa.'] },
      { when: (c) => c.done('sa_escuta'), lines: ['Você escutou. Dá para ver nos olhos: parou de bater depressa.'] },
    ],
  },
  mercador_gelo: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Vendi chá para a festa inteira, de longe. A batida do Gelo rendeu um século de lucro.'] },
    ],
  },
  moai: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Sigma, sigma. A quarta batida é a de quem escuta. A lenda do Sahur é a mais barulhenta do gelo.'] },
      { when: (c) => c.done('sa_escuta'), lines: ['Sigma, sigma. Agora vá e toque as três juntas.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A banda da Legião tocou festa com andamento de marcha. Ninguém reclamou. Eu fingi não gostar.'] },
    ],
  },
  gato_bocao: {
    rules: [
      { when: (c) => ENDED(c), lines: ['AAAAAH! (Foi o melhor solo da vida dele, e ele sabe.)'] },
    ],
  },
  cantora_chuva: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A chuva ensinou a canção e o tambor ensinou o ritmo. A festa ensinou o resto.'] },
      { when: (c) => c.done('sa_convites'), lines: ['Já ensaiei a voz. Falta o tum.'] },
    ],
  },
  penumbra: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O eco virou acorde. Eu ouvi três tuns ao mesmo tempo, e eram do mesmo tronco.'] },
    ],
  },
};

export const SAHUR_CAMPAIGN: CampaignDef = {
  id: 'sahur',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: SAHUR_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [
    { npcId: 'sahur_evil_npc', x: SAHUR_EVIL_SPOT.x, y: SAHUR_EVIL_SPOT.y, afterMission: 'sa_vulcao' },
    { npcId: 'cantora_chuva', x: SAHUR_SINGER_SPOT.x, y: SAHUR_SINGER_SPOT.y, afterMission: 'sa_escuta' },
    { npcId: 'encapuzado', x: SAHUR_SILENCE_SPOT.x, y: SAHUR_SILENCE_SPOT.y, afterMission: 'sa_ensaio' },
  ],
  summary: [
    'O tambor do Sahur soou mudo e ninguém acordou: a Marina abre a loja às dez, o Toinho perde a freguesia e o mar fica parado. Faltam três batidas, a da Terra, a do Fogo e a do Gelo, e a Grande Festa da praça está perto. Ele vai à Ilha dos Cães, enfrenta o irmão desafinado no vulcão e aprende a escutar no gelo. De volta à praça, convida a Legião, o Gato Bocão e a Dona Garoa e encara o Silêncio, um ladrão de sons encapuzado. No fim, escolhe entre convidá-lo para tocar ou começar a festa sem ele.',
    'Sahur’s drum sounded mute and nobody woke up: Marina opens the shop at ten, Toinho loses his customers and the sea stands still. Three beats are missing, the Earth’s, the Fire’s and the Ice’s, and the Grand Party in the square is near. He goes to Dog Island, faces his out-of-tune brother at the volcano and learns to listen on the ice. Back in the square, he invites the Legion, Gato Bocão and Dona Garoa and faces the Silence, a hooded sound thief. In the end he chooses between inviting him to play or starting the party without him.',
    'El tambor de Sahur sonó mudo y nadie despertó: Marina abre la tienda a las diez, Toinho pierde a su clientela y el mar se queda quieto. Faltan tres golpes, el de la Tierra, el del Fuego y el del Hielo, y la Gran Fiesta de la plaza está cerca. Va a la Isla de los Perros, se enfrenta a su hermano desafinado en el volcán y aprende a escuchar en el hielo. De vuelta en la plaza, invita a la Legión, al Gato Bocão y a Dona Garoa y se enfrenta al Silencio, un ladrón de sonidos encapuchado. Al final elige entre invitarlo a tocar o empezar la fiesta sin él.',
    'Le tambour de Sahur a sonné muet et personne ne s’est réveillé : Marina ouvre la boutique à dix heures, Toinho perd ses clients et la mer reste immobile. Il manque trois frappes, celle de la Terre, celle du Feu et celle de la Glace, et la Grande Fête de la place approche. Il va à l’Île des Chiens, affronte son frère désaccordé au volcan et apprend à écouter sur la glace. De retour sur la place, il invite la Légion, Gato Bocão et Dona Garoa et affronte le Silence, un voleur de sons encapuchonné. À la fin, il choisit entre l’inviter à jouer ou commencer la fête sans lui.',
    'サフールの太鼓は無音になり、誰も目を覚まさない。マリーナの店は10時に開き、トイーニョは客を失い、海は止まったままだ。足りない拍は三つ、大地、炎、氷の拍で、広場の大宴会は目前だ。彼は犬の島へ行き、火山で調子外れの兄と戦い、氷の島で耳を澄ますことを学ぶ。広場に戻って軍団とガト・ボカオとガロアおばさんを招き、フードをかぶった音の泥棒「静寂」と向き合う。結末では、彼を演奏に誘うか、彼抜きで宴を始めるかを選ぶ。',
  ],
  tagline: ['Tum, Tum, Tum, Sahur!', 'Tum, Tum, Tum, Sahur!', '¡Tum, Tum, Tum, Sahur!', 'Toum, Toum, Toum, Sahur !', 'トン、トン、トン、サフール！'],
};
