import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { TROLL_FACE_CUTSCENES } from './trollFaceCutscenes';

/**
 * CAMPANHA DO TROLL FACE: "A Casa Nunca Perde". 15 missões principais em 6 atos, a missão final e 3 secretas.
 * Decisões fixas: o cassino é do Crupiê e o Troll Face é só o convidado que se acha o dono; a aposta é com o Toinho (que também
 * faz a escolha final, na praça); a "casa" que a casa nunca perde é encarnada pelo Dragão Sombrio, contratado como guardião
 * (aqui ele é o colecionador de brilhos que guarda o cofre). O Seu Azarado, o Cris e o Ruy ficam no cassino. O Guardião do Cofre
 * e o Dragão Sombrio aparecem do lado de fora, perto da porta do cassino, só nesta campanha. O jogador começa na frente do
 * cassino da Ilha Misteriosa. A ilha do vulcão abre por bandeira (reward.flag isl_open_vulcao) na luta contra o Capitão Ferro.
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · A Aposta Impossível';
const A2 = 'Ato 2 · Olho na Casa';
const A3 = 'Ato 3 · Peças do Golpe';
const A4 = 'Ato 4 · Lá Embaixo';
const A5 = 'Ato 5 · A Conta Chegou';
const A6 = 'Ato 6 · Jogo Limpo';
const SEC = 'Segredos do Troll';

/** Na frente do cassino, na Ilha Misteriosa (andável, conferido no mapa). */
export const TROLL_FACE_SPAWN = { x: 1128, y: 221 };
/** Onde o Guardião do Cofre espera do lado de fora, perto da porta (andável, conferido no mapa). */
export const TROLL_GUARDIAN_SPOT = { x: 1135, y: 221 };
/** Onde o Dragão Sombrio espera, de terno rasgado, ao lado do cassino (andável, conferido no mapa). */
export const TROLL_DRAGON_SPOT = { x: 1140, y: 223 };

const MISSIONS: MissionDef[] = [
  // ---------------------------------------------------------------- Ato 1
  {
    id: 'tf_aposta', title: 'A Aposta Impossível', hint: 'Entre no cassino e fale com o Toinho: ele apostou que você nunca arromba a casa do Crupiê.', type: 'quest', chapter: A1, reward: { coins: 30, xp: 80, items: { bread: 2 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'loja_misteriosa', hint: 'Entre no cassino gigante.' },
        { kind: 'talk', npcId: 'toinho', hint: 'Fale com o Toinho, no salão do cassino.', lines: ['Aposto o meu estoque de balas, Troll Face. Você nunca arromba o cassino do Crupiê. Nunquinha.', 'E o seguro vale: se você arrombar, eu pago um lanche para a praça inteira. Se não arrombar, você me deve três piadas boas.'] },
      ],
    },
  },
  {
    id: 'tf_fama', title: 'Expulso de Três Ilhas', hint: 'Sua fama anda ruim. Fale com a Pólen e com o Turista Perdido, que conhecem as pegadinhas que passaram do ponto.', type: 'quest', chapter: A1, requires: ['tf_aposta'], reward: { coins: 30, xp: 100 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'polen', hint: 'Fale com a Pólen Parente, ao norte da ilha.', lines: ['Você de novo! A pegadinha do Toinho derrubou uma semana de vendas. Ele ainda pega a calculadora e suspira.', 'Eu não guardo rancor. Eu guardo a conta.'] },
        { kind: 'talk', npcId: 'turista', hint: 'Fale com o Turista Perdido.', lines: ['Fui expulso de três ilhas por pegadinha, eu li no mural. Era você? Eu acho que era você.', 'Dizem que no cassino alguém perdeu tudo por causa de um sorriso. Procure o Seu Azarado, quando for a hora.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 2
  {
    id: 'tf_dealers', title: 'Olho na Casa', hint: 'Estude o cassino: entre e fale com a crupiê da roleta, o dealer dos dados e a Cris, a contadora.', type: 'quest', chapter: A2, requires: ['tf_fama'], reward: { coins: 40, xp: 130 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'loja_misteriosa', hint: 'Entre no cassino.' },
        { kind: 'talk', npcId: 'dealer_roleta', hint: 'Fale com a Crupiê Lúcia, na roleta.', lines: ['Um sorriso de troll na minha mesa? A roleta gira para todo mundo, inclusive para você.', 'A casa não perde por maldade. Perde de vez em quando, para ninguém desconfiar.'] },
        { kind: 'talk', npcId: 'dealer_dados', hint: 'Fale com o dealer dos dados.', lines: ['Dados não mentem, mas gostam de provocar. Cada sete que sai é um favor que eu devo.', 'Se quiser entender a casa, converse com a Cris. Ela conta tudo.'] },
        { kind: 'talk', npcId: 'contadora_cris', hint: 'Fale com a Cris, a contadora.', lines: ['A casa nunca perde porque a conta nunca fecha para quem joga. Eu só faço a soma, não a sorte.', 'Tem algo estranho nos números do subsolo. Eu anotei, mas ninguém pergunta.'] },
      ],
    },
  },
  {
    id: 'tf_brutus', title: 'O Segurança Muito Simpático', hint: 'O Brutus guarda a porta e o mezanino. Fale com ele, com o Mago Sorte e abra o baú do mezanino.', type: 'quest', chapter: A2, requires: ['tf_dealers'], reward: { coins: 50, xp: 150 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'seguranca_cassino', hint: 'Fale com o Segurança Brutus, perto da saída.', lines: ['Brutus, muito prazer! Seu sorriso é bonito. Se me der um abraço, eu até esqueço a conversa.', 'A câmera do mezanino pisca duas vezes por minuto. Não que eu esteja dizendo isso.'] },
        { kind: 'talk', npcId: 'mago_sorte', hint: 'Fale com o Mago Sorte, no mezanino.', lines: ['Truque não é trapaça, Troll Face. Trapaça é a sua especialidade.', 'Mas o truque do dia é fácil: a casa tem um cofre onde guarda coisas que não devia guardar.'] },
        { kind: 'pickups', ids: ['chest_cassino_mezanino'], hint: 'Abra o baú do mezanino.' },
      ],
    },
  },
  {
    id: 'tf_rival', title: 'O Rival da Praça', hint: 'O Gadigago ouviu falar do golpe e quer provar que sorte não ganha de punho. Aceite o duelo na praça.', type: 'battle', chapter: A2, requires: ['tf_brutus'],
    objective: { kind: 'battle', giver: 'rival', opponent: 'gadigago', stageKey: 'stage_1', reward: 100, offerTitleKey: 'quest_tf_rival_offer' },
    dialogue: {
      unstarted: ['Você vai arrombar o cassino do Crupiê? Antes passa por mim, Troll Face. Eu não gosto de golpe sem luta.', 'Em guarda. Sorte contra punho.'],
      active: ['Seu sorriso não bloqueia soco. Vamos ver.'],
      completed: ['Perdi, mas foi uma luta limpa. Se for roubar alguém, rouba de quem merece.'],
    },
  },
  // ---------------------------------------------------------------- Ato 3
  {
    id: 'tf_camp', title: 'Um Disfarce da Legião', hint: 'O golpe precisa de um disfarce da Legião Cinzenta. Pegue o barco para o acampamento.', type: 'discover', chapter: A3, requires: ['tf_rival'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'camp' },
  },
  {
    id: 'tf_ferro', title: 'O Capitão que Desconfia', hint: 'O Capitão Ferro só empresta o disfarce a quem aguentar um duelo. Aceite.', type: 'battle', chapter: A3, requires: ['tf_camp'], reward: { flag: 'isl_open_vulcao' },
    objective: { kind: 'battle', giver: 'soldier_captain', opponent: 'soldier', stageKey: 'stage_4', reward: 110, offerTitleKey: 'quest_tf_ferro_offer' },
    dialogue: {
      unstarted: ['Um troll pedindo o uniforme da Legião? Prove que sabe levar um golpe de verdade.', 'Em guarda. A Legião mede o caráter em rounds.'],
      active: ['Disciplina! Pelo menos finja que sabe ficar parado.'],
      completed: ['Passou, para a minha surpresa. O disfarce é seu, e a passagem para o vulcão também. Não me faça me arrepender.'],
    },
  },
  {
    id: 'tf_vulcao', title: 'Um Favor do Vulcão', hint: 'O vulcão guarda um favor para o seu golpe. Pegue o barco até lá.', type: 'discover', chapter: A3, requires: ['tf_ferro'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'vulcao' },
  },
  {
    id: 'tf_favor', title: 'Ferro e Fogo', hint: 'O Brasa e o Tank devem um favor para o seu plano. Fale com os dois.', type: 'quest', chapter: A3, requires: ['tf_vulcao'], reward: { coins: 60, xp: 190 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'brasa', hint: 'Fale com o Brasa, o ferreiro.', lines: ['Uma chave inglesa de bolso para abrir qualquer cofre? Eu faço, mas só porque você consertou a minha enxada uma vez.', 'Não me conte o plano. Eu quero poder dizer que não sabia.'] },
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Fale com o Tank, no posto do vulcão.', lines: ['Cumprimento você. O Brasa disse que você precisa de calor para o cofre. Eu não pergunto.', 'Se o plano der errado, eu não estive aqui.'] },
      ],
    },
  },
  {
    id: 'tf_coroa', title: 'Uma Coroa Falsa dos Cães', hint: 'Falta uma coroa falsa dos cães. Vá à Ilha dos Cães e fale com o Footman e com o Rei.', type: 'quest', chapter: A3, requires: ['tf_favor'], reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'footman_dog', hint: 'Fale com o Footman, na Ilha dos Cães.', lines: ['Uma coroa falsa? Para um troll? Eu não vi nada, e a coroa está ali, atrás do pilar.', 'O Rei dorme de olhos abertos. Cuidado ao passar.'] },
        { kind: 'talk', npcId: 'dogking', hint: 'Fale com o Rei dos Cães.', lines: ['Uma coroa de papel? Fique com ela. Eu tenho outra, de verdade, e ela pesa mais.', 'Dê o troco da sua vida com cuidado, Troll Face. Pesa mais que uma coroa.'] },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 4
  {
    id: 'tf_porao', title: 'Lá Embaixo', hint: 'Volte ao cassino, fale com o Velho Poker e desça pela escada escondida até o Ruy.', type: 'quest', chapter: A4, requires: ['tf_coroa'], reward: { coins: 70, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'enter', buildingId: 'loja_misteriosa', hint: 'Volte ao cassino.' },
        { kind: 'talk', npcId: 'velho_poker', hint: 'Fale com o Velho Poker, no térreo (fundo do salão, lado direito).', lines: ['Você tem cara de quem guarda segredo e de quem quebra um. No canto de baixo, à esquerda, tem uma escada que ninguém usa.', 'Desça e procure o Ruy. Diga que fui eu. Ele vai fingir que não me conhece.'] },
        { kind: 'talk', npcId: 'contrabandista_ruy', hint: 'Desça a escada escondida e fale com o Ruy.', lines: ['Você desceu! Poucos têm coragem. O Troll Face quer o cofre? Eu só vendo a chave inglesa, nunca ajudei.', 'O Arquivista Sombra guarda a chave. Ele está no fundo, à direita.'] },
      ],
    },
  },
  {
    id: 'tf_cofre', title: 'O Cofre do Subsolo', hint: 'O Arquivista Sombra guarda a chave. Fale com ele e abra o cofre do subsolo.', type: 'quest', chapter: A4, requires: ['tf_porao'], reward: { coins: 80, xp: 240 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'arquivista_sombra', hint: 'Fale com o Arquivista Sombra, no fundo do subsolo.', lines: ['Anotei o nome dos que perderam, e não o dos que ganharam. Estranho, não? Os frascos de sorte estão no cofre.', 'A casa nunca perde porque engarrafa a sorte de quem perde. Eu só anoto.'] },
        { kind: 'pickups', ids: ['chest_cassino_cofre'], hint: 'Abra o cofre do subsolo.' },
      ],
    },
  },
  {
    id: 'tf_guardiao', title: 'O Guardião do Cofre', hint: 'O Guardião do Cofre vigia a saída do subsolo, do lado de fora. Aceite o duelo.', type: 'battle', chapter: A4, requires: ['tf_cofre'],
    objective: { kind: 'battle', giver: 'guardiao_cofre', opponent: 'tank', stageKey: 'stage_10', reward: 140, offerTitleKey: 'quest_tf_guardiao_offer' },
    dialogue: {
      unstarted: ['Você abriu o cofre. Ninguém abre o cofre. Agora você precisa me passar para sair com ele.', 'Em guarda. A casa tem regras.'],
      active: ['Eu guardo o que não existe. Não me faça duvidar de mim.'],
      completed: ['Pode ficar com o que é seu. Eu nunca vi nada. O subsolo continua não existindo. Combinado?'],
    },
  },
  // ---------------------------------------------------------------- Ato 5
  {
    id: 'tf_azarado', title: 'A Conta Chegou', hint: 'O Seu Azarado está preso na conta do cassino. Fale com ele e com a Cris, e derrote 6 monstros que cuidam dos frascos.', type: 'quest', chapter: A5, requires: ['tf_guardiao'], reward: { coins: 90, xp: 260 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'apostador_azar', hint: 'Fale com o Seu Azarado, no salão do cassino.', lines: ['Você veio. Eu perdi tudo por causa de uma pegadinha sua, e agora a casa não me deixa sair.', 'Mas ontem eu ouvi um frasco rindo. Era a minha sorte, preso numa estante.'] },
        { kind: 'talk', npcId: 'contadora_cris', hint: 'Fale com a Cris, a contadora.', lines: ['Fiz as contas: milhares de frascos, cada um com o nome de um perdedor. Se abrir o cofre, a sorte volta para quem é dela.', 'Mas quem abrir precisa decidir de que lado está.'] },
        { kind: 'kills', count: 6, hint: 'Derrote 6 monstros que rondam os frascos de sorte.' },
      ],
    },
  },
  // ---------------------------------------------------------------- Ato 6
  {
    id: 'tf_duelo', title: 'Jogo Limpo', hint: 'A casa se encarnou no Dragão Sombrio, contratado como guardião. Fale com ele, do lado de fora, e aceite o duelo.', type: 'battle', chapter: A6, requires: ['tf_azarado'],
    objective: { kind: 'battle', giver: 'dragao_colecionador', opponent: 'shadow_dragon', stageKey: 'stage_8', reward: 200, offerTitleKey: 'quest_tf_duelo_offer' },
    dialogue: {
      unstarted: ['Eu sou a casa. Eu fui contratado para nunca perder, e não aceito perder para um trapaceiro.', 'Jogo limpo, Troll Face. Sem pegadinha, sem desculpa. Só você e eu.'],
      active: ['Cada golpe é uma aposta. Qual é a sua?'],
      completed: ['Perdi. A casa perdeu. O terno rasgou e o sorriso também. Pela primeira vez, eu não sei o que fazer com as mãos.'],
    },
  },
  {
    id: 'tf_final', title: FINAL_TITLE, hint: 'Volte à Ilha Principal e fale com o Toinho: decida o que fazer com a sorte engarrafada e com a aposta.', type: 'quest', chapter: A6, final: true, requires: ['tf_duelo'],
    objective: { kind: 'flag', flag: 'tf_choice_done' },
  },
  // ---------------------------------------------------------------- SECRETAS (opcionais: "???" até serem descobertas, não são exigidas para o final)
  {
    id: 'tf_sec_cris', title: 'As Contas da Cris', hint: 'A Cris anotou algo esquisito nos números. Ganhe 3 vezes no cassino e volte a ela.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['tf_dealers'], discover: { talk: 'contadora_cris' }, reward: { coins: 120, xp: 280, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'casino', wins: 3, hint: 'Chegue a 3 vitórias no total em qualquer jogo do cassino.' },
        { kind: 'talk', npcId: 'contadora_cris', hint: 'Volte à Cris.', lines: ['Três vitórias e nenhuma pegadinha! Os números estão certos, pela primeira vez.', 'Anote: ganhar sem trapacear soma o mesmo valor, só que dói menos.'] },
      ],
    },
  },
  {
    id: 'tf_sec_gato', title: 'A Moeda do Gato Bocão', hint: 'O Gato Bocão perdeu uma moeda que canta. Derrote 5 monstros e volte a ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['tf_brutus'], discover: { talk: 'gato_bocao' }, reward: { coins: 90, xp: 240, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 5, hint: 'Derrote 5 monstros para achar a moeda que canta.' },
        { kind: 'talk', npcId: 'gato_bocao', hint: 'Volte ao Gato Bocão.', lines: ['AAAAAAH! (isso é obrigado, em gato)', 'A moeda cantou o seu nome. Ela diz que você é bonzinho, só atrapalhado.'] },
      ],
    },
  },
  {
    id: 'tf_sec_toinho', title: 'O Que o Toinho Perdeu', hint: 'O Toinho jura que perdeu algo mais importante que a aposta. Chegue ao nível 10 e volte a ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['tf_fama'], discover: { talk: 'toinho' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 10, hint: 'Chegue ao nível 10 para ouvir a história do Toinho com calma.' },
        { kind: 'talk', npcId: 'toinho', hint: 'Volte ao Toinho.', lines: ['Perdi uma semana de vendas, claro. Mas perdi mais: a graça. Eu ria das suas pegadinhas, até elas pararem de ser pegadinhas.', 'Aposta é só desculpa para você voltar a aparecer, Troll Face. Aparecer faz bem.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'tf_final',
    npcId: 'toinho',
    afterMission: 'tf_duelo',
    intro: [
      '*O Toinho espera na praça com uma bandeja de lanches e a calculadora debaixo do braço.*',
      'A casa perdeu, Troll Face. O Seu Azarado já ganhou a primeira rodada da vida e quase desmaiou. Falta você decidir o que fazer com a sorte engarrafada e com a nossa aposta.',
      'Há três jeitos: devolver a sorte e ganhar a aposta sem trapacear; ficar com a sorte engarrafada para você; ou devolver tudo e dizer que foi pegadinha. Qual é o seu?',
    ],
    options: [
      { id: 'devolver', label: 'Devolver a sorte aos donos e ganhar a aposta com o Toinho sem trapacear.', lines: ['Milhares de frascos voam de volta aos donos como vaga-lumes. Troll Face ganha a aposta de verdade, sem nenhum truque, e paga o lanche para a praça inteira.'], flags: ['tf_end_a', 'tf_choice_done'], xp: 250 },
      { id: 'guardar', label: 'Ficar com a sorte engarrafada: o golpe perfeito.', lines: ['Troll Face guarda os frascos no bolso do terno e sorri. Por uma semana, ele é o homem mais sortudo do mundo. Depois, a conta chega.'], flags: ['tf_end_b', 'tf_choice_done'], xp: 250 },
      { id: 'pegadinha', label: 'Devolver a sorte e fingir que foi tudo pegadinha.', lines: ['Troll Face devolve os frascos e solta uma risada de troll. Ninguém acredita que foi uma coisa boa, e ele guarda uma ficha no bolso, só para ele.'], flags: ['tf_end_c', 'tf_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'tf_end_a', flag: 'tf_end_a', kind: 'union', cutsceneId: 'tf_end_a',
    title: ['A CASA PERDEU', 'THE HOUSE LOST', 'LA CASA PERDIÓ', 'LA MAISON A PERDU', '胴元の負け'],
    lines: [
      ['Milhares de frascos voaram de volta aos donos como vaga-lumes.', 'Thousands of bottles flew back to their owners like fireflies.', 'Miles de frascos volaron de vuelta a sus dueños como luciérnagas.', 'Des milliers de flacons sont retournés à leurs propriétaires comme des lucioles.', '何千ものびんが、ホタルのように持ち主のもとへ飛んで帰った。'],
      ['O Seu Azarado ganhou a primeira rodada da vida e quase desmaiou.', 'Seu Azarado won the first round of his life and nearly fainted.', 'Seu Azarado ganó la primera ronda de su vida y casi se desmayó.', 'Seu Azarado a gagné le premier tour de sa vie et a failli s’évanouir.', 'セウ・アザラードは人生で初めて勝ち、気を失いかけた。'],
      ['O Dragão Sombrio saiu arrastando um terno rasgado.', 'The Shadow Dragon left dragging a torn suit.', 'El Dragón Sombrío se fue arrastrando un traje roto.', 'Le Dragon des Ombres est parti en traînant un costume déchiré.', '影のドラゴンは破れたスーツを引きずって去った。'],
      ['Troll Face ganhou a aposta e não cobrou: pagou um lanche para a praça inteira.', 'Troll Face won the bet and did not collect: he bought a snack for the whole square.', 'Troll Face ganó la apuesta y no cobró: pagó una merienda para toda la plaza.', 'Troll Face a gagné le pari et n’a rien réclamé : il a offert un goûter à toute la place.', 'トロールフェイスは賭けに勝ったが取り立てず、広場の全員におやつをおごった。'],
      ['No cais, um cartaz: "Cassino Misterioso: a casa agora perde de vez em quando." Assinado, "um amigo".', 'On the dock, a sign: "Mysterious Casino: the house now loses once in a while." Signed, "a friend".', 'En el muelle, un cartel: "Casino Misterioso: la casa ahora pierde de vez en cuando." Firmado, "un amigo".', 'Sur le quai, une affiche : « Casino Mystérieux : la maison perd maintenant de temps en temps. » Signé : « un ami ».', '桟橋に張り紙があった。「ミステリアス・カジノ：胴元はときどき負けます。」署名は「友より」。'],
    ],
  },
  {
    id: 'tf_end_b', flag: 'tf_end_b', kind: 'power', cutsceneId: 'tf_end_b',
    title: ['O GOLPE PERFEITO', 'THE PERFECT HEIST', 'EL GOLPE PERFECTO', 'LE COUP PARFAIT', '完璧な大仕事'],
    lines: [
      ['Troll Face ficou com a sorte engarrafada e foi o homem mais sortudo do mundo por uma semana.', 'Troll Face kept the bottled luck and was the luckiest man in the world for a week.', 'Troll Face se quedó con la suerte embotellada y fue el hombre más afortunado del mundo durante una semana.', 'Troll Face a gardé la chance en bouteille et a été l’homme le plus chanceux du monde pendant une semaine.', 'トロールフェイスは瓶詰めの幸運を手元に残し、一週間だけ世界一の幸運な男になった。'],
      ['Ganhou tudo e perdeu os amigos.', 'He won everything and lost his friends.', 'Lo ganó todo y perdió a sus amigos.', 'Il a tout gagné et perdu ses amis.', 'すべてに勝ち、友を失った。'],
      ['O Seu Azarado não o perdoou.', 'Seu Azarado did not forgive him.', 'Seu Azarado no lo perdonó.', 'Seu Azarado ne lui a pas pardonné.', 'セウ・アザラードは彼を許さなかった。'],
      ['Quando a sorte engarrafada acabou, todos os azares voltaram de uma vez.', 'When the bottled luck ran out, all the bad luck came back at once.', 'Cuando se acabó la suerte embotellada, todas las desgracias volvieron de golpe.', 'Quand la chance en bouteille s’est épuisée, toute la malchance est revenue d’un coup.', '瓶詰めの幸運が尽きると、すべての不運が一度に戻ってきた。'],
      ['Um final-moral: a casa perdeu, mas ele também.', 'A moral ending: the house lost, but so did he.', 'Un final moral: la casa perdió, pero él también.', 'Une fin morale : la maison a perdu, mais lui aussi.', '教訓の結末。胴元は負けたが、彼も負けた。'],
    ],
  },
  {
    id: 'tf_end_c', flag: 'tf_end_c', kind: 'glory', cutsceneId: 'tf_end_c',
    title: ['O ÚLTIMO TROLL', 'THE LAST TROLL', 'EL ÚLTIMO TROLL', 'LE DERNIER TROLL', '最後のトロール'],
    lines: [
      ['Troll Face devolveu a sorte e disse que foi tudo pegadinha.', 'Troll Face gave the luck back and said it was all a prank.', 'Troll Face devolvió la suerte y dijo que todo fue una broma.', 'Troll Face a rendu la chance et dit que tout n’était qu’une farce.', 'トロールフェイスは幸運を返し、全部いたずらだと言った。'],
      ['Ninguém acreditou que ele fez uma coisa boa. Todos pensaram que era mais um truque.', 'Nobody believed he did something good. Everyone thought it was another trick.', 'Nadie creyó que hizo algo bueno. Todos pensaron que era otro truco.', 'Personne n’a cru qu’il avait fait une bonne chose. Tout le monde y a vu un nouveau tour.', '誰も彼が良いことをしたとは信じなかった。みんな、また新しい手口だと思った。'],
      ['Ele guardou uma ficha, a primeira que ganhou sem trapacear.', 'He kept a chip, the first one he won without cheating.', 'Guardó una ficha, la primera que ganó sin hacer trampa.', 'Il a gardé un jeton, le premier gagné sans tricher.', '彼はチップを一枚だけ取っておいた。ズルをせずに勝った初めての一枚だ。'],
      ['Continuou sendo "o troll", mas agora com um segredo bom.', 'He kept being "the troll", but now with a good secret.', 'Siguió siendo "el troll", pero ahora con un secreto bueno.', 'Il est resté « le troll », mais désormais avec un bon secret.', '彼は「あのトロール」のままだったが、今は良い秘密を持っている。'],
      ['Um final irônico.', 'An ironic ending.', 'Un final irónico.', 'Une fin ironique.', '皮肉な結末。'],
    ],
  },
];

const ENDED = (c: { flag: (id: string) => boolean }) => c.flag('tf_end_a') || c.flag('tf_end_b') || c.flag('tf_end_c');

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  toinho: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('tf_end_b'), lines: ['Ele ganhou tudo e veio me ver. Eu perguntei como estava. Ele respondeu: "sozinho".'] },
      { when: (c) => ENDED(c), lines: ['Lanche pago pela praça inteira! Faz parte da aposta, e o troll finalmente cumpriu.'] },
      { when: (c) => c.done('tf_duelo'), lines: ['A casa perdeu! Eu não acredito. Falta só a sua decisão sobre a aposta.'] },
      { when: (c) => c.done('tf_aposta'), lines: ['A aposta continua de pé. Eu torço para você, Troll Face, mas torço mais pela minha calculadora.'] },
    ],
  },
  croupier: {
    rules: [
      { when: (c) => ENDED(c), lines: ['A casa agora perde de vez em quando. Os clientes voltam mais felizes e a conta fecha do mesmo jeito.'] },
    ],
  },
  apostador_azar: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('tf_end_b'), lines: ['Ele ficou com a minha sorte. Eu ainda não o perdoei. Eu aprendi a jogar mesmo assim.'] },
      { when: (c) => ENDED(c), lines: ['Ganhei! Ganhei uma rodada de verdade! Meu coração disparou e eu precisei sentar.'] },
      { when: (c) => c.done('tf_azarado'), lines: ['A casa ainda me deve. Se o Troll Face quiser pagar a conta, eu aceito um abraço também.'] },
    ],
  },
  contadora_cris: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Atualizei as contas: a casa perde 1,5% do tempo e ninguém reclama. Eu chamo isso de justiça.'] },
      { when: (c) => c.done('tf_azarado'), lines: ['Os números não mentem: milhares de frascos. Boa sorte com o duelo.'] },
    ],
  },
  seguranca_cassino: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Brutus, muito prazer outra vez! O senhor ainda tem o abraço pendente.'] },
    ],
  },
  guardiao_cofre: {
    kind: 'enemy',
    rules: [
      { when: (c) => ENDED(c), lines: ['(O guardião está sentado, sem nada para guardar. Ele parece aliviado.)'] },
      { when: (c) => c.done('tf_guardiao'), lines: ['Você passou. O cofre agora existe mais do que eu gostaria.'] },
    ],
  },
  dragao_colecionador: {
    kind: 'enemy',
    name: 'Dragão Sombrio',
    role: 'A Casa, de Terno',
    rules: [
      { when: (c) => ENDED(c), lines: ['(Um terno rasgado e uma pilha de brilhos esquecidos. O dragão foi tomar um chá.)'] },
      { when: (c) => c.done('tf_duelo'), lines: ['A casa perdeu. Eu não sei o que fazer com as mãos.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O disfarce de Legião voltou com uma mancha de sorvete. Eu finjo que não vi.'] },
      { when: (c) => c.done('tf_ferro'), lines: ['O uniforme não cabia nele, mas o caráter coube melhor do que eu esperava.'] },
    ],
  },
  rival: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Soube do cassino. Eu queria ter visto a cara do Dragão Sombrio de terno.'] },
      { when: (c) => c.done('tf_rival'), lines: ['Foi uma luta limpa. Se um dia você quiser outra sem pegadinha, é só dizer.'] },
    ],
  },
  tank_vulcao: {
    rules: [
      { when: (c) => ENDED(c), lines: ['Soube que a casa perdeu. Eu não estive lá, claro.'] },
    ],
  },
  brasa: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A chave inglesa de bolso voltou com um recado: "obrigado, não fui eu". Eu guardei na gaveta.'] },
      { when: (c) => c.done('tf_favor'), lines: ['Eu não sabia de nada, e a chave inglesa está na sua mão. Boa sorte.'] },
    ],
  },
  dogking: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['A coroa de papel apareceu no meu trono, com um bilhete: "emprestada, obrigado". Eu deixei ali.'] },
    ],
  },
  polen: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['O troll pediu desculpas ao Toinho. Pessoalmente. Eu fiquei mais emocionada do que queria.'] },
    ],
  },
  turista: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Li no mural: "a casa agora perde de vez em quando". Eu perdi duas moedas ali, e foi o melhor momento da viagem.'] },
    ],
  },
  bento: {
    kind: 'friendly',
    rules: [
      { when: (c) => ENDED(c), lines: ['Um troll pagando lanche! Esperei oitenta anos para ver isso. Valeu cada um.'] },
    ],
  },
};

export const TROLL_FACE_CAMPAIGN: CampaignDef = {
  id: 'troll_face',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: TROLL_FACE_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [
    { npcId: 'guardiao_cofre', x: TROLL_GUARDIAN_SPOT.x, y: TROLL_GUARDIAN_SPOT.y, afterMission: 'tf_cofre', hideAfterMission: 'tf_azarado' },
    { npcId: 'dragao_colecionador', x: TROLL_DRAGON_SPOT.x, y: TROLL_DRAGON_SPOT.y, afterMission: 'tf_azarado' },
  ],
  summary: [
    'Troll Face apostou a própria fama que arromba o Cassino do Crupiê, onde a casa nunca perde. Para cumprir a aposta, monta o maior golpe da vida e corre as ilhas atrás das peças: um disfarce da Legião, um favor do vulcão e uma coroa falsa dos cães. No subsolo descobre que a casa nunca perde porque engarrafa a sorte de quem perde, e que o Seu Azarado está preso lá dentro. O golpe vira resgate, e o duelo final é contra a própria casa, encarnada pelo Dragão Sombrio. No fim, escolhe entre devolver a sorte e ganhar sem trapacear, ficar com ela ou devolver tudo fingindo que foi pegadinha.',
    'Troll Face bet his own fame that he can break into the Croupier’s Casino, where the house never loses. To keep the bet he plans the biggest heist of his life and runs across the islands for the pieces: a Legion disguise, a favor from the volcano and a fake dog crown. In the basement he finds out the house never loses because it bottles the luck of those who lose, and that Seu Azarado is trapped inside. The heist becomes a rescue, and the final duel is against the house itself, embodied by the Shadow Dragon. In the end he chooses between returning the luck and winning without cheating, keeping it, or returning everything and pretending it was a prank.',
    'Troll Face apostó su fama a que irrumpe en el Casino del Crupier, donde la casa nunca pierde. Para cumplir la apuesta monta el mayor golpe de su vida y recorre las islas buscando las piezas: un disfraz de la Legión, un favor del volcán y una corona falsa de los perros. En el sótano descubre que la casa nunca pierde porque embotella la suerte de quien pierde, y que Seu Azarado está preso allí dentro. El golpe se vuelve rescate, y el duelo final es contra la propia casa, encarnada por el Dragón Sombrío. Al final elige entre devolver la suerte y ganar sin trampa, quedársela o devolverlo todo fingiendo que fue una broma.',
    'Troll Face a parié sa propre réputation qu’il cambriolerait le Casino du Croupier, où la maison ne perd jamais. Pour tenir le pari, il monte le plus grand coup de sa vie et court les îles à la recherche des pièces : un déguisement de la Légion, une faveur du volcan et une fausse couronne des chiens. Au sous-sol, il découvre que la maison ne perd jamais parce qu’elle met en bouteille la chance de ceux qui perdent, et que Seu Azarado y est prisonnier. Le coup devient un sauvetage, et le duel final l’oppose à la maison elle-même, incarnée par le Dragon des Ombres. À la fin, il choisit entre rendre la chance et gagner sans tricher, la garder, ou tout rendre en faisant croire à une farce.',
    'トロールフェイスは、胴元が決して負けないクルピエのカジノに忍び込めると自分の名にかけて賭けた。賭けを果たすため、人生最大の大仕事を企て、軍団の変装、火山の恩、犬たちの偽の王冠という部品を求めて島々を駆け回る。地下で、胴元が負けないのは負けた者の幸運を瓶に詰めているからだと知り、セウ・アザラードがそこに閉じ込められていることも知る。大仕事は救出劇に変わり、最後の決闘は影のドラゴンが化けた「胴元」そのものとの戦いになる。結末では、幸運を返してズルせず勝つか、幸運を手元に置くか、すべて返していたずらのふりをするかを選ぶ。',
  ],
  tagline: ['A Casa Nunca Perde', 'The House Never Loses', 'La Casa Nunca Pierde', 'La Maison Ne Perd Jamais', '胴元は負けない'],
};
