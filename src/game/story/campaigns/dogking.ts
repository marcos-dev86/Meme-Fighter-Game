import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { DOGKING_CUTSCENES } from './dogkingCutscenes';

/**
 * CAMPANHA DO REI DOS CÃES: "A Coroa e a Matilha". 16 missões principais em 6 atos, uma escolha final (3 finais) e 3 secretas.
 * Decisões fixas: o castelo da ilha tem o Mordomo Real no lugar do trono (o NPC `dogking` do mundo), o pedágio do vulcão é o
 * Sahur Evil (NPC `espinho` com o sprite dele), o Breno é o `garoto_sombrio` das Trevas, o "colecionador de brilhos" é o NPC
 * novo Dragão Sombrio (só existe nesta campanha, no castelo, depois dos convites) e o jogador começa perto do castelo (1276, 1296).
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const A1 = 'Ato 1 · A Cabeça Sem Coroa';
const A2 = 'Ato 2 · Rastro pela Praça';
const A3 = 'Ato 3 · A Matilha Se Reúne';
const A4 = 'Ato 4 · O Brilho do Cassino';
const A5 = 'Ato 5 · Fogo e Sombra';
const A6 = 'Ato 6 · A Festa do Osso';
const SEC = 'Segredos do Rei dos Cães';

/** Onde o Dragão Sombrio chega à Festa do Osso (andável, conferido no mapa). */
export const DOGKING_DRAGON_SPOT = { x: 1252, y: 1292 };

const MISSIONS: MissionDef[] = [
  {
    id: 'dk_trono', title: 'A Cabeça Sem Coroa', hint: 'O Rei acorda sem a Coroa de Osso Dourado e com o castelo vazio. Fale com o Mordomo, o Footman e o Tank.', type: 'quest', chapter: A1, reward: { coins: 30, items: { bread: 2 }, xp: 80 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'dogking', hint: 'Fale com o Mordomo Real, ao lado do trono vazio.', lines: ['Majestade! A Coroa de Osso Dourado sumiu do trono e o castelo acordou vazio.', 'Uma semana para a Festa do Osso e a matilha toda brigando. O senhor está sem séquito e sem coroa.'] },
        { kind: 'talk', npcId: 'footman_dog', hint: 'Ouça o Footman, que vigiava a sala do trono.', lines: ['Au! Majestade, achei um papel de bala dourado no chão do trono.', 'Quem rouba coroa por doce? Alguém que não quer ouro. Quer outra coisa.'] },
        { kind: 'talk', npcId: 'tank_dog', hint: 'Ouça o Tank, que sentiu um cheiro estranho.', lines: ['Grrr. Cheiro de metal quente e doce, Majestade. De forno ou de fornalha.', 'Não era cheiro de ladrão de ouro. Era cheiro de gente que mexe com brasa.'] },
      ],
    },
  },
  {
    id: 'dk_madrugada', title: 'Barco e Sombra na Madrugada', hint: 'O Barqueiro viu um passageiro encapuzado e o Corvão ouviu algo rindo. Ouça os dois, na Ilha dos Cães.', type: 'quest', chapter: A1, requires: ['dk_trono'], reward: { coins: 40, xp: 120 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'barqueiro', hint: 'Fale com o Barqueiro, no cais.', lines: ['Majestade! Levei um passageiro encapuzado, de madrugada. Disse que ia ao continente, mas olhava o mar o tempo todo.', 'Pagou com uma moeda dourada e pediu: "avise o Rei que estou sozinho". Eu achei estranho.'] },
        { kind: 'talk', npcId: 'corvao', hint: 'Fale com o Corvão, o passarinho que ouve tudo.', lines: ['Crá! Uma sombra com asas riu na madrugada, Majestade. Riu e depois chorou baixinho.', 'Se eu fosse o senhor, não mandava prender. Mandava perguntar.'] },
      ],
    },
  },
  {
    id: 'dk_treino', title: 'O Teste do Tank', hint: 'Antes de sair do castelo sem séquito, o Tank quer ver se a Majestade ainda sabe ouvir uma guarda.', type: 'battle', chapter: A1, requires: ['dk_madrugada'],
    objective: { kind: 'battle', giver: 'tank_dog', opponent: 'tank', stageKey: 'stage_11', reward: 60, offerTitleKey: 'quest_dk_treino_offer' },
    dialogue: {
      unstarted: ['Majestade, antes de sair sozinho, aceite um treino. Rei que não aguenta um soco não aguenta uma saudade.', 'Sem coroa, sem formalidade. Só o senhor e eu.'],
      active: ['Em guarda, Majestade. Hoje o Rei é só um cachorro.'],
      completed: ['Passou. Vá, Majestade. Eu guardo a porta até o senhor voltar.'],
    },
  },
  {
    id: 'dk_praca', title: 'Rastro pela Praça', hint: 'Pegue o barco para a Ilha Principal: Vovô Bento conta a história da Coroa, a Marina vendeu polidor, o Toinho vendeu um balão e o Zeca viu alguém olhando o mar.', type: 'quest', chapter: A2, requires: ['dk_treino'], reward: { coins: 50, xp: 150 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'bento', hint: 'Fale com o Vovô Bento, na praça.', lines: ['Majestade em pessoa! A coroa foi feita pelo primeiro cachorro da ilha, com o osso que ele dividiu com todos.', 'Ela nunca valeu pelo ouro. Valeu por quem dividiu. Anote isso, que o seu pai sabia.'] },
        { kind: 'talk', npcId: 'marina', hint: 'Pergunte à Marina quem comprou polidor de ouro.', lines: ['Polidor de ouro? Vendi um pote inteiro, para alguém que queria "um brilho de conserto".', 'Majestade, o senhor sabe que se diz "por favor" para ganhar a informação, não sabe?'] },
        { kind: 'talk', npcId: 'toinho', hint: 'Pergunte ao Toinho sobre o balão metálico.', lines: ['Balão metálico! Vendi um dourado, grande, que ninguém queria. Levou todos os que eu tinha.', 'Gente que compra balão sozinho está pensando em festa, Majestade. Ou em fugir de uma.'] },
        { kind: 'talk', npcId: 'zeca', hint: 'Fale com o Zeca, no cais da praça.', lines: ['Vi um sujeito grande de capuz olhando o mar a tarde toda. Parecia colecionar ondas.', 'Ele disse: "do outro lado, tem sempre uma festa que não me convidaram". Fiquei com dó.'] },
      ],
    },
  },
  {
    id: 'dk_favor', title: 'Pedir por Favor', hint: 'Um jovem lutador na praça duvida que o Rei saiba pedir. Ele só ajuda depois de um duelo e de um "por favor".', type: 'battle', chapter: A2, requires: ['dk_praca'],
    objective: { kind: 'battle', giver: 'rival', opponent: 'gadigago', stageKey: 'stage_1', reward: 80, offerTitleKey: 'quest_dk_favor_offer' },
    dialogue: {
      unstarted: ['Olha só, a Majestade na minha praça! Dizem que o senhor não sabe pedir nada por favor.', 'Luta comigo e pede direito. Aí eu conto o que vi.'],
      active: ['Vem, Majestade. Aqui não tem trono, tem terra batida.'],
      completed: ['Por favor, ele disse. Por favor! Tá bom: o sujeito de capuz foi para o cassino, com um balão dourado.'],
    },
  },
  {
    id: 'dk_matilha', title: 'A Matilha Se Reúne', hint: 'Três súditos do poleiro sumiram de brigas e desconfianças: o Azulão, na planície, o Shiba Manso, na neve a oeste, e o Gato Bocão, no acampamento.', type: 'quest', chapter: A3, requires: ['dk_favor'], reward: { coins: 60, items: { drumstick: 2 }, xp: 170 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'azulao', hint: 'Encontre o Azulão, na planície da Ilha Principal.', lines: ['Piu! Majestade, eu sumi porque ninguém ouvia a minha canção da sorte no castelo.', 'Se o senhor pedir com carinho, eu volto ao poleiro. Piu.'] },
        { kind: 'talk', npcId: 'shiba_manso', hint: 'Encontre o Shiba Manso, na neve do oeste.', lines: ['Eu ia embora, Majestade. Cachorro sem bolso só tem o poleiro e a companhia.', 'Se o senhor perguntar como eu estou, eu volto. Ninguém perguntou em dez anos.'] },
        { kind: 'talk', npcId: 'gato_bocao', hint: 'Encontre o Gato Bocão, no acampamento da Legião.', lines: ['AAAAAH! (ele quer dizer que está feliz de ver o Rei de pé e sem séquito)', 'Eu volto. Mas diga ao Capitão da Legião que a dívida de ossos não é problema meu.'] },
      ],
    },
  },
  {
    id: 'dk_divida', title: 'A Dívida de Ossos', hint: 'A Legião cobra uma dívida antiga de ossos. Fale com o Capitão Ferro, no acampamento.', type: 'quest', chapter: A3, requires: ['dk_matilha'], reward: { coins: 40, xp: 150 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Fale com o Capitão Ferro, no portão do acampamento.', lines: ['Majestade, sem séquito? Então vamos direto: a ilha deve ossos à Legião, de uma troca antiga.', 'Dinheiro eu não aceito. Eu aceito honra. Pague com um duelo e a dívida acaba.'] },
      ],
    },
  },
  {
    id: 'dk_honra', title: 'Pagar com Honra', hint: 'O Capitão Ferro aceita um duelo de honra no lugar da dívida de ossos.', type: 'battle', chapter: A3, requires: ['dk_divida'],
    objective: { kind: 'battle', giver: 'soldier_captain', opponent: 'soldier', stageKey: 'stage_10', reward: 100, offerTitleKey: 'quest_dk_honra_offer' },
    dialogue: {
      unstarted: ['Majestade, a dívida de ossos vale um duelo. Sem trapaça, sem séquito, sem coroa.', 'Se o senhor cair, a dívida dobra. Se eu cair, ela acaba. Em posição.'],
      active: ['Em posição. A Legião cumpre o combinado.'],
      completed: ['Dívida paga, Majestade. Com juros de respeito. Boa sorte com a coroa.'],
    },
  },
  {
    id: 'dk_cassino', title: 'O Brilho do Cassino', hint: 'O rastro dos balões dourados leva ao cassino. Fale com o Troll Face, ganhe 2 rodadas e leia o penhor com o Arquivista Sombra.', type: 'quest', chapter: A4, requires: ['dk_honra'], reward: { coins: 70, items: { chili: 1 }, xp: 190 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'troll_trapaceiro', hint: 'Fale com o Troll Face, em qualquer cais da Ilha Principal.', lines: ['Majestade! Eu vi o balão dourado entrar no cassino. Quer saber para onde foi? Eu aposto que o senhor não aguenta uma aposta.', 'Entre no cassino e ganhe duas rodadas. Depois a gente conversa.'] },
        { kind: 'casino', wins: 2, hint: 'Ganhe 2 rodadas no cassino para ser levado a sério.' },
        { kind: 'talk', npcId: 'arquivista_sombra', hint: 'Mostre as fichas ao Arquivista Sombra, o guarda livros do cassino.', lines: ['Anoto tudo. Um sujeito grande penhorou uma coisa aqui, sem dívida nenhuma. Pediu só que a guardássemos.', 'Quem penhora algo para devolver quer um favor, Majestade, não dinheiro. E o favor é um convite.'] },
      ],
    },
  },
  {
    id: 'dk_aposta', title: 'A Aposta do Troll', hint: 'Troll Face quer apostar com o Rei: se a Majestade ganhar, ele conta para onde o balão dourado foi.', type: 'battle', chapter: A4, requires: ['dk_cassino'],
    objective: { kind: 'battle', giver: 'troll_trapaceiro', opponent: 'troll_face', stageKey: 'stage_8', reward: 120, offerTitleKey: 'quest_dk_aposta_offer' },
    dialogue: {
      unstarted: ['Aposta é aposta, Majestade. Se o senhor ganhar, eu conto o resto. Se perder, o senhor paga o jantar.', 'Mas o resto é bom: o balão foi para o vulcão, e o colecionador de brilhos para as Trevas.'],
      active: ['Hehe. A aposta continua de pé.'],
      completed: ['Perdi, perdi. Pago a minha parte: vulcão, depois Trevas. O pedágio do vulcão é o Sahur Evil, e ele é chato.'],
    },
  },
  {
    id: 'dk_vulcao', title: 'O Pedágio do Vulcão', hint: 'O Sahur Evil cobra pedágio no vulcão. A Majestade aprende a pedir passagem com um duelo.', type: 'battle', chapter: A5, requires: ['dk_aposta'],
    objective: { kind: 'battle', giver: 'espinho', opponent: 'sahur_evil', stageKey: 'stage_4', reward: 130, offerTitleKey: 'quest_dk_vulcao_offer' },
    dialogue: {
      unstarted: ['Pedágio, Majestade! Ninguém passa pelo vulcão sem pagar. E eu só aceito pancada.', 'Se o senhor ganhar, passa. Se perder, ainda passa, mas com a coroa de brasa.'],
      active: ['Calor, Majestade. Pague o pedágio.'],
      completed: ['Passou. O colecionador de brilhos mora nas Trevas, na toca do fim da trilha.'],
    },
  },
  {
    id: 'dk_trevas', title: 'A Toca do Colecionador', hint: 'Siga o rastro até a Ilha das Trevas, onde mora o colecionador de brilhos.', type: 'discover', chapter: A5, requires: ['dk_vulcao'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'trevas' },
  },
  {
    id: 'dk_sombra', title: 'Só Quer Ser Convidado', hint: 'Violeta e o Breno conhecem o colecionador. Ouça os dois, nas Trevas.', type: 'quest', chapter: A5, requires: ['dk_trevas'], reward: { coins: 70, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'violeta', hint: 'Fale com a Violeta, no canto das Trevas.', lines: ['O colecionador? Ele é enorme, e solitário. Rouba brilho para ter o que olhar na toca.', 'Ele não quer a coroa, Majestade. Ele quer que alguém o chame para uma festa.'] },
        { kind: 'talk', npcId: 'garoto_sombrio', hint: 'Fale com o Breno, o garoto sombrio.', lines: ['(cochicha) É verdade, Majestade. Ele chorou o ano passado porque a Festa do Osso passou e ele só ouviu o barulho do outro lado do mar.', 'Mande um convite de verdade, escrito à mão. Ele chega atrasado, mas chega.'] },
      ],
    },
  },
  {
    id: 'dk_convites', title: 'Os Convites', hint: 'Volte à Ilha dos Cães, reúna a matilha e convide todo mundo: o Footman, o Tank, o Barqueiro e o Corvão.', type: 'quest', chapter: A6, requires: ['dk_sombra'], reward: { coins: 80, items: { drumstick: 3 }, xp: 220 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'footman_dog', hint: 'Peça ao Footman que prepare o banquete.', lines: ['Majestade, o banquete! Carne, ossos de ouro de açúcar e três tipos de sopa. Pode contar comigo.', 'E, Majestade: obrigado por perguntar como eu estava, depois de tantos anos.'] },
        { kind: 'talk', npcId: 'tank_dog', hint: 'Peça ao Tank que guarde a porta da festa.', lines: ['Grrr. Guardo a porta com orgulho. E guardo o lugar do colecionador na mesa também.', 'Rei que convida o inimigo é mais rei do que o que prende. Anotei.'] },
        { kind: 'talk', npcId: 'barqueiro', hint: 'Peça ao Barqueiro que traga os convidados.', lines: ['Três viagens, Majestade. Eu trago a matilha toda, e o passageiro de capuz, se ele aceitar.', 'Dessa vez ele vai olhar o mar de dentro do barco, e não de longe.'] },
        { kind: 'talk', npcId: 'corvao', hint: 'Peça ao Corvão que anime a festa.', lines: ['Crá! Eu canto desafinado, mas canto com carinho. Quem se importa com afinação em festa de osso?', 'Mande o convite, Majestade. A sombra chega logo atrás.'] },
      ],
    },
  },
  {
    id: 'dk_festa', title: 'A Festa do Osso', hint: 'O colecionador chega ao castelo, com a Coroa de Osso Dourado. Fale com ele e enfrente-o pela coroa.', type: 'battle', chapter: A6, requires: ['dk_convites'],
    objective: { kind: 'battle', giver: 'dragao_colecionador', opponent: 'shadow_dragon', stageKey: 'stage_6', reward: 200, offerTitleKey: 'quest_dk_festa_offer' },
    dialogue: {
      unstarted: ['Majestade. Vim porque o convite era sincero. Mas a coroa é minha por direito de colecionador.', 'Você a quer de volta? Lute comigo e prove que ela vale mais para você do que para mim.'],
      active: ['A coroa brilha mais perto do meu coração. Vamos ver o seu.'],
      completed: ['Você lutou como quem tem muito a perder. Isso eu respeito.'],
    },
  },
  {
    id: 'dk_final', title: FINAL_TITLE, hint: 'O Dragão Sombrio está diante da matilha, com a coroa nas garras. Fale com ele e decida como termina a Festa do Osso.', type: 'quest', chapter: A6, final: true, requires: ['dk_festa'],
    objective: { kind: 'flag', flag: 'dk_choice_done' },
  },
  // ---- SECRETAS (opcionais: aparecem como "???" até serem descobertas e não são exigidas para o final)
  {
    id: 'dk_sec_osso', title: 'O Osso do Bebê', hint: 'O Bebê Risonho esconde algo atrás da mão na Ilha dos Cães. Fale com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['dk_madrugada'], discover: { talk: 'bebe_risonho' }, reward: { coins: 90, xp: 230, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'footman_dog', hint: 'Peça ao Footman uma coxa de frango para o Bebê Risonho.', give: { drumstick: 1 }, lines: ['Uma coxa para o Bebê Risonho? Aquele ali ri mais do que come!', 'Tome, Majestade. Au. Diga que é um osso real em miniatura.'] },
        { kind: 'talk', npcId: 'bebe_risonho', hint: 'Entregue a coxa ao Bebê Risonho.', take: { drumstick: 1 }, lines: ['hihihi! Osso! Osso! (ele esconde a coxa atrás da mãozinha, muito sério)', 'Ele leva a coxa e entrega uma moeda dourada pequena. Provavelmente do Rei Dourado.'] },
      ],
    },
  },
  {
    id: 'dk_sec_polidor', title: 'O Polidor Esquecido', hint: 'O Pipoca, da praça, viu quem esqueceu um pote de polidor. Fale com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['dk_praca'], discover: { talk: 'pipoca' }, reward: { coins: 120, xp: 280, items: { potion_guard: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 8, hint: 'Derrote 8 monstros para limpar a trilha da praça.' },
        { kind: 'talk', npcId: 'pipoca', hint: 'Avise o Pipoca que a trilha está livre.', lines: ['Obrigado, Majestade! Aqui está o polidor: o sujeito de capuz esqueceu para trás.', 'Olhe o rótulo: "uso exclusivo em coroas de osso". Ele conhece a coroa melhor que muita gente.'] },
      ],
    },
  },
  {
    id: 'dk_sec_riso', title: 'O Rei que Sabe Perder', hint: 'O Rei Dourado, no vulcão, quer saber se um Rei sabe sorrir quando perde.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['dk_aposta'], discover: { talk: 'rei_dourado' }, reward: { coins: 150, xp: 340, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 10, hint: 'Chegue ao nível 10 para ser um Rei à altura do desafio.' },
        { kind: 'talk', npcId: 'rei_dourado', hint: 'Volte ao Rei Dourado, no vulcão.', lines: ['Nível dez e ainda de pé! Dizem que o senhor perde sorrindo. É verdade?', 'Perder sorrindo é o único brilho que não enferruja, Majestade. Guarde essa coroa.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'dk_final',
    npcId: 'dragao_colecionador',
    afterMission: 'dk_festa',
    intro: [
      '*O Dragão Sombrio segura a Coroa de Osso Dourado e olha para a matilha inteira, que espera em silêncio.*',
      'Você ganhou. A coroa é sua de novo, se quiser. Eu a peguei porque estava sozinho, Majestade. Ninguém nunca me chamou.',
      'O que o Rei dos Cães faz com a coroa, e com o colecionador que a levou?',
    ],
    options: [
      { id: 'convidar', label: 'Convidar o dragão para a festa e dividir a coroa com a matilha.', lines: ['"Você a pegou porque estava sozinho. Eu quase a perdi pelo mesmo motivo", diz o Rei. A matilha abre espaço na mesa, e o dragão arruma a cadeira, sem jeito.'], flags: ['dk_end_a', 'dk_choice_done'], xp: 260 },
      { id: 'presente', label: 'Dar a coroa ao dragão como presente e governar sem ela.', lines: ['O Rei põe a coroa nas garras do dragão. "Governo melhor sem peso na cabeça", diz. A matilha estranha, depois ri, e o trono vira banco de piquenique.'], flags: ['dk_end_b', 'dk_choice_done'], xp: 260 },
      { id: 'forca', label: 'Tomar a coroa de volta à força e não convidar o dragão.', lines: ['O Rei arranca a coroa das garras e a põe na cabeça. A matilha aplaude, mas ninguém ri das piadas. O dragão volta sozinho para as Trevas.'], flags: ['dk_end_c', 'dk_choice_done'], xp: 120 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'dk_end_a', flag: 'dk_end_a', kind: 'union', cutsceneId: 'dk_end_a',
    title: ['COROAÇÃO SINCERA', 'A SINCERE CORONATION', 'CORONACIÓN SINCERA', 'COURONNEMENT SINCÈRE', '誠実な戴冠'],
    lines: [
      ['O Rei deixou a coroa com o dragão por mais um minuto: "Você a pegou porque estava sozinho. Eu quase a perdi pelo mesmo motivo."', 'The King left the crown with the dragon for one more minute: "You took it because you were alone. I nearly lost it for the same reason."', 'El Rey dejó la corona con el dragón un minuto más: "La tomaste porque estabas solo. Yo casi la pierdo por lo mismo."', 'Le Roi a laissé la couronne au dragon une minute de plus : « Tu l’as prise parce que tu étais seul. J’ai failli la perdre pour la même raison. »', '王は冠をもう一分だけドラゴンに預けた。「お前は一人だったから冠を取った。私も同じ理由で、危うく失うところだった。」'],
      ['Na festa, o Footman trouxe o banquete, o Tank guardou a porta com orgulho e o Barqueiro fez três viagens para buscar os convidados.', 'At the party, Footman brought the banquet, Tank guarded the door with pride and the Ferryman made three trips to fetch the guests.', 'En la fiesta, Footman trajo el banquete, Tank guardó la puerta con orgullo y el Barquero hizo tres viajes para traer a los invitados.', 'À la fête, Footman a apporté le banquet, Tank a gardé la porte avec fierté et le Passeur a fait trois traversées pour chercher les invités.', '宴では、フットマンが料理を運び、タンクが誇らしげに扉を守り、船頭は客を迎えに三往復した。'],
      ['Corvão cantou desafinado, e o dragão chegou atrasado, com um osso de ouro novo debaixo do braço.', 'Corvão sang out of tune, and the dragon arrived late with a brand new golden bone under his arm.', 'Corvão cantó desafinado, y el dragón llegó tarde, con un hueso de oro nuevo bajo el brazo.', 'Corvão a chanté faux, et le dragon est arrivé en retard, un os d’or tout neuf sous le bras.', 'コルヴァオは音程を外して歌い、ドラゴンは新しい金の骨を抱えて、遅れて到着した。'],
      ['A coroa voltou à cabeça do Rei, e cada cachorro mordeu uma lasca de osso e a colou na borda: "agora é de todos".', 'The crown returned to the King’s head, and every dog bit off a chip of bone and glued it to the rim: "now it belongs to everyone".', 'La corona volvió a la cabeza del Rey, y cada perro mordió una astilla de hueso y la pegó en el borde: "ahora es de todos".', 'La couronne est revenue sur la tête du Roi, et chaque chien a mordu un éclat d’os et l’a collé sur le bord : « maintenant elle est à tous ».', '冠は王の頭に戻り、犬たちはみな骨のかけらをかじり取って縁に貼りつけた。「これでみんなのものだ」。'],
      ['O Rei latiu uma vez, e a matilha inteira respondeu.', 'The King barked once, and the whole pack answered.', 'El Rey ladró una vez, y toda la manada respondió.', 'Le Roi a aboyé une fois, et toute la meute a répondu.', '王が一度吠えると、群れ全体が応えた。'],
    ],
  },
  {
    id: 'dk_end_b', flag: 'dk_end_b', kind: 'glory', cutsceneId: 'dk_end_b',
    title: ['O REI SEM COROA', 'THE KING WITHOUT A CROWN', 'EL REY SIN CORONA', 'LE ROI SANS COURONNE', '冠のない王'],
    lines: [
      ['O Rei devolveu a coroa ao dragão como presente e decidiu governar sem ela.', 'The King returned the crown to the dragon as a gift and decided to rule without it.', 'El Rey devolvió la corona al dragón como regalo y decidió gobernar sin ella.', 'Le Roi a rendu la couronne au dragon en cadeau et a décidé de gouverner sans elle.', '王は冠を贈り物としてドラゴンに返し、冠なしで治めることにした。'],
      ['A matilha estranhou no primeiro dia, e no segundo já gostava das reuniões em roda.', 'The pack found it strange on the first day, and by the second already liked the meetings in a circle.', 'La manada lo extrañó el primer día, y el segundo ya le gustaban las reuniones en círculo.', 'La meute a trouvé cela étrange le premier jour, et dès le deuxième aimait déjà les réunions en cercle.', '群れは初日こそ戸惑ったが、二日目にはもう輪になる集まりが気に入っていた。'],
      ['O trono virou banco de piquenique, e o Footman passou a servir sopa nele.', 'The throne became a picnic bench, and Footman started serving soup on it.', 'El trono se volvió banco de picnic, y Footman empezó a servir sopa en él.', 'Le trône est devenu un banc de pique-nique, et Footman s’est mis à y servir la soupe.', '玉座はピクニック用のベンチになり、フットマンはそこでスープを配るようになった。'],
      ['A coroa virou o troféu do dragão, que a mostrava a todos que passavam pelas Trevas.', 'The crown became the dragon’s trophy, and he showed it to everyone who passed through the Dark Isle.', 'La corona se volvió el trofeo del dragón, que la mostraba a todos los que pasaban por la Isla de las Tinieblas.', 'La couronne est devenue le trophée du dragon, qui la montrait à tous ceux qui passaient par l’Île des Ténèbres.', '冠はドラゴンの宝物になり、彼は闇の島を通る誰にでもそれを見せた。'],
      ['Um final de renúncia gentil: o Rei nunca foi tão respeitado.', 'An ending of gentle renunciation: the King had never been so respected.', 'Un final de renuncia amable: el Rey nunca fue tan respetado.', 'Une fin de renoncement doux : le Roi n’avait jamais été aussi respecté.', '穏やかな退位の結末。王がこれほど敬われたことはなかった。'],
    ],
  },
  {
    id: 'dk_end_c', flag: 'dk_end_c', kind: 'power', cutsceneId: 'dk_end_c',
    title: ['A COROA DE FERRO', 'THE IRON CROWN', 'LA CORONA DE HIERRO', 'LA COURONNE DE FER', '鉄の冠'],
    lines: [
      ['O Rei tomou a coroa de volta à força e não convidou o dragão.', 'The King took the crown back by force and did not invite the dragon.', 'El Rey recuperó la corona por la fuerza y no invitó al dragón.', 'Le Roi a repris la couronne de force et n’a pas invité le dragon.', '王は力ずくで冠を取り戻し、ドラゴンを誘わなかった。'],
      ['A festa foi perfeita, a mesa estava farta e o trono era só dele.', 'The party was perfect, the table was full and the throne was only his.', 'La fiesta fue perfecta, la mesa estaba llena y el trono era solo suyo.', 'La fête fut parfaite, la table était pleine et le trône n’était qu’à lui.', '宴は完璧で、食卓は豊かで、玉座は彼だけのものだった。'],
      ['Footman notou que ninguém ria das piadas do Rei, todos só aplaudiam. Tank dormia em pé.', 'Footman noticed that nobody laughed at the King’s jokes, everyone only applauded. Tank slept standing up.', 'Footman notó que nadie se reía de los chistes del Rey, todos solo aplaudían. Tank dormía de pie.', 'Footman a remarqué que personne ne riait des blagues du Roi, tous applaudissaient seulement. Tank dormait debout.', 'フットマンは、王の冗談に誰も笑わず、拍手だけが起こることに気づいた。タンクは立ったまま眠っていた。'],
      ['O dragão ficou nas Trevas, com uma cadeira vazia na mesa dele.', 'The dragon stayed in the Dark Isle, with an empty chair at his table.', 'El dragón se quedó en la Isla de las Tinieblas, con una silla vacía en su mesa.', 'Le dragon est resté dans l’Île des Ténèbres, avec une chaise vide à sa table.', 'ドラゴンは闇の島に残り、自分の食卓には空いた椅子が一つあった。'],
      ['Um final de orgulho, com um gancho para uma revolta de súditos.', 'An ending of pride, with a hook for a revolt of the subjects.', 'Un final de orgullo, con un gancho para una revuelta de súbditos.', 'Une fin d’orgueil, avec une amorce pour une révolte des sujets.', '誇りの結末。家臣たちの反乱を予感させて終わる。'],
    ],
  },
];

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  // O trono vazio: o NPC `dogking` do castelo vira o Mordomo Real (o Rei é o jogador).
  dogking: {
    name: 'Mordomo Real', role: 'Guardião do Castelo', fighterSprite: 'mystic', kind: 'friendly',
    dialogue: ['Majestade, o castelo está de pé e o trono está vazio. Me avise quando quiser a sala do banquete.', 'A Festa do Osso é daqui a uma semana. Eu cuido da decoração, o senhor cuida da coroa.'],
    rules: [
      { when: (c) => c.flag('dk_end_a'), lines: ['Cada cachorro colou uma lasca na coroa. Eu escrevi o nome de todos no livro do castelo.'] },
      { when: (c) => c.flag('dk_end_b'), lines: ['O trono virou banco de piquenique. O senhor tem razão: é muito mais confortável.'] },
      { when: (c) => c.flag('dk_end_c'), lines: ['A coroa brilha, Majestade. Mas o salão está tão silencioso que eu ouço as minhas próprias patas.'] },
      { when: (c) => c.done('dk_convites'), lines: ['Os convites foram entregues. Só falta o convidado que chega atrasado.'] },
      { when: (c) => c.done('dk_trono'), lines: ['Majestade, siga o rastro. O castelo espera o senhor de volta, com a matilha.'] },
    ],
  },
  footman_dog: {
    kind: 'friendly', role: 'Guarda Fiel',
    dialogue: ['Au! Majestade, o que o senhor mandar.', 'Eu só preciso saber se o senhor está bem.'],
    rules: [
      { when: (c) => c.flag('dk_end_a') || c.flag('dk_end_b'), lines: ['Au! A festa foi a melhor de todas. Foi a primeira em que o Rei me pediu a receita.'] },
      { when: (c) => c.flag('dk_end_c'), lines: ['Majestade, as suas piadas continuam ótimas. É que ninguém mais ri. Au.'] },
    ],
  },
  tank_dog: {
    kind: 'friendly', role: 'Guarda da Porta',
    dialogue: ['Grrr. Guardo a porta, Majestade. Sem pressa.', 'Se alguém entrar sem convite, eu pergunto o nome. Depois eu rosno.'],
    rules: [
      { when: (c) => c.flag('dk_end_c'), lines: ['Zzz... Grrr? Ah, Majestade. Estava só descansando os olhos. Em pé.'] },
    ],
  },
  barqueiro: {
    rules: [
      { when: (c) => c.done('dk_madrugada'), lines: ['O passageiro de capuz pagou duas vezes. Uma pela viagem, outra pelo silêncio.'] },
    ],
  },
  corvao: {
    rules: [
      { when: (c) => c.flag('dk_end_a'), lines: ['Crá! Cantei a festa inteira, desafinado e feliz. Quem diria.'] },
      { when: (c) => c.done('dk_convites'), lines: ['Crá! A festa vai ser grande, Majestade. Eu ensaiei três notas.'] },
    ],
  },
  bento: {
    rules: [
      { when: (c) => c.done('dk_praca'), lines: ['Coroa que une não pesa. Seu pai dizia isso, Majestade, e tinha razão.'] },
    ],
  },
  marina: {
    rules: [
      { when: (c) => c.done('dk_praca'), lines: ['Majestade, o senhor aprendeu a dizer "por favor". Vou até dar desconto no polidor.'] },
    ],
  },
  toinho: {
    rules: [
      { when: (c) => c.done('dk_praca'), lines: ['O Rei na minha banca! Já contei para toda a praça. Quer um balão?'] },
    ],
  },
  rival: {
    // Aqui o `rival` continua sendo o Gadigago.
    dialogue: ['Aí, cheguei primeiro de novo!', 'Vim treinar na praça. Se quer lutar, é só falar.'],
    rules: [
      { when: (c) => c.done('dk_favor'), lines: ['O Rei disse "por favor". Eu vou tatuar essa frase no boné.'] },
    ],
  },
  soldier_captain: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.done('dk_honra'), lines: ['A dívida de ossos está paga, Majestade. Com juros de respeito.'] },
    ],
  },
  espinho: {
    name: 'Sahur Evil', role: 'Pedágio do Vulcão', fighterSprite: 'sahur_evil', kind: 'enemy',
    dialogue: ['Pedágio! Ninguém passa pelo vulcão sem pagar, nem Rei.', 'Se tem coroa, tem preço. Se não tem, ainda tem preço.'],
    rules: [
      { when: (c) => c.done('dk_vulcao'), lines: ['O Rei pagou o pedágio e ainda sorriu. Isso me irritou, mas gostei.'] },
    ],
  },
  violeta: {
    rules: [
      { when: (c) => c.done('dk_sombra'), lines: ['Convide, Majestade. Ele precisa de uma carta escrita à mão, não de uma ordem.'] },
    ],
  },
  garoto_sombrio: {
    rules: [
      { when: (c) => c.flag('dk_end_a'), lines: ['(cochicha) Eu soube que ele chegou atrasado. Mas chegou. Isso é o que importa.'] },
      { when: (c) => c.done('dk_sombra'), lines: ['(cochicha) O convite escrito à mão é o único que ele acredita.'] },
    ],
  },
  troll_trapaceiro: {
    rules: [
      { when: (c) => c.done('dk_aposta'), lines: ['Perdi a aposta, mas ganhei um amigo. Ou um cliente. Hehe.'] },
    ],
  },
  dragao_colecionador: {
    rules: [
      { when: (c) => c.flag('dk_end_c'), lines: ['(O dragão olha a mesa de longe, com a cadeira vazia ao seu lado.)'] },
      { when: (c) => c.flag('dk_end_a') || c.flag('dk_end_b'), lines: ['Eu trouxe um osso de ouro novo. Fiz sozinho, em casa, sem ninguém ver. Gostou?'] },
    ],
  },
};

export const DOGKING_CAMPAIGN: CampaignDef = {
  id: 'dogking',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: DOGKING_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: [],
  extraPlacements: [{ npcId: 'dragao_colecionador', x: DOGKING_DRAGON_SPOT.x, y: DOGKING_DRAGON_SPOT.y, afterMission: 'dk_convites' }],
  summary: [
    'Uma semana antes da Festa do Osso, a Coroa de Osso Dourado some do trono e a matilha se espalha em brigas e desconfianças. O Rei, pomposo e perdido, sai do castelo sem séquito para reunir os súditos e descobre que respeito se ganha ouvindo. A pista leva a um ladrão que não queria a coroa: queria ser convidado.',
    'A week before the Bone Feast, the Golden Bone Crown vanishes from the throne and the pack scatters into fights and suspicion. The pompous, lost King leaves the castle without his retinue to gather his subjects and learns that respect is earned by listening. The trail leads to a thief who did not want the crown: he wanted to be invited.',
    'Una semana antes de la Fiesta del Hueso, la Corona de Hueso Dorado desaparece del trono y la manada se dispersa entre peleas y desconfianzas. El Rey, pomposo y perdido, sale del castillo sin séquito para reunir a sus súbditos y descubre que el respeto se gana escuchando. La pista lleva a un ladrón que no quería la corona: quería ser invitado.',
    'Une semaine avant la Fête de l’Os, la Couronne d’Os Doré disparaît du trône et la meute se disperse en querelles et en soupçons. Le Roi, pompeux et perdu, quitte le château sans suite pour rassembler ses sujets et découvre que le respect se gagne en écoutant. La piste mène à un voleur qui ne voulait pas la couronne : il voulait être invité.',
    '骨の祭りの一週間前、黄金の骨の冠が玉座から消え、群れはけんかと疑いで散り散りになる。もったいぶって途方に暮れた王は、お供も連れずに城を出て家臣を集め、尊敬は耳を傾けることで得られると知る。手がかりは、冠が欲しかったのではなく、招待されたかった泥棒へと続いていた。',
  ],
  tagline: ['A Coroa e a Matilha', 'The Crown and the Pack', 'La Corona y la Manada', 'La Couronne et la Meute', '冠と群れ'],
};
