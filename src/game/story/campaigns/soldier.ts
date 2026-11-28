import type { MissionDef } from '../missionTypes';
import type { CampaignChoice, CampaignDef, CampaignEnding, CampaignNpcOverride } from './campaignTypes';
import { SOLDIER_CUTSCENES } from './soldierCutscenes';

/**
 * CAMPANHA DO SOLDIER: "Inquérito na Legião Cinzenta". 13 missões principais em 6 casos (os "atos"), mais as missões de caminho
 * (levar o caso à Corte Marcial ou obedecer a ordem de calar) e 3 secretas. Decisões fixas: o mandante é o NPC novo Major Cinzas
 * (oficial de intendência da Legião); o Ninja testemunha é o Mercador Noturno da praça (sprite Ninja, sempre presente); o
 * atravessador do cassino é o Troll Face; o jogador começa no acampamento (412, 1318).
 */
const FINAL_TITLE = 'Meme Fighter'; // mesmo valor de FINAL_MISSION_TITLE (characters.ts); repetido aqui para evitar ciclo de import

const C1 = 'Caso 1 · O Inventário que Não Fecha';
const C2 = 'Caso 2 · A Assinatura Falsa';
const C3 = 'Caso 3 · Rações e Latidos';
const C4 = 'Caso 4 · O Atravessador';
const C5 = 'Caso 5 · Ordem ou Justiça';
const C6 = 'Caso 6 · Corte Marcial';
const SEC = 'Segredos do Soldier';

/** Onde o Major Cinzas espera no acampamento (andável, conferido no mapa). */
export const SOLDIER_MAJOR_SPOT = { x: 430, y: 1324 };

const MISSIONS: MissionDef[] = [
  {
    id: 'sol_despensa', title: 'O Inventário que Não Fecha', hint: 'Sumiu arroz, sobrou assinatura. Fale com o Grosh, olhe a despensa no salão do acampamento e ouça o Irmão Tico.', type: 'quest', chapter: C1, reward: { coins: 30, items: { bread: 2 }, xp: 80 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'orc_guard', hint: 'Fale com o Grosh, que conta as caixas da despensa.', lines: ['Soldado! A despensa está vazia e a lista diz que está cheia. Sumiu o arroz, ficou a assinatura.', 'Você anota tudo nesse caderno, não anota? Então anota isso.'] },
        { kind: 'enter', buildingId: 'salao_camp', hint: 'Entre no salão do acampamento e examine a despensa.' },
        { kind: 'pickups', ids: ['chest_salao_camp'], hint: 'Abra o baú do salão: pode ter o livro de entradas.' },
        { kind: 'talk', npcId: 'tico', hint: 'Pergunte ao Irmão Tico se alguém mexeu na despensa de noite.', lines: ['Vi carroças saindo antes do sino da madrugada, meu filho. Com ordem escrita e tudo.', 'Você vai abrir um inquérito sem avisar o Capitão? Anote: coragem também é disciplina.'] },
      ],
    },
  },
  {
    id: 'sol_sparring', title: 'Treino de Campo', hint: 'Grosh quer ver se o seu golpe continua em ordem antes de o inquérito esquentar.', type: 'battle', chapter: C1, requires: ['sol_despensa'],
    objective: { kind: 'battle', giver: 'orc_guard', opponent: 'orc', stageKey: 'stage_10', reward: 50, offerTitleKey: 'quest_sol_sparring_offer' },
    dialogue: {
      unstarted: ['Antes de farejar culpado, quero saber se você ainda sabe levar um soco em formação.', 'Sem regulamento, sem formulário. Só eu e você.'],
      active: ['Vem. Hoje o relatório é este: quem cai primeiro.'],
      completed: ['Seu escudo está uma beleza. Se o caso ficar feio, é atrás dele que você se esconde.'],
    },
  },
  {
    id: 'sol_pericia', title: 'A Perícia da Caligrafia', hint: 'As ordens têm o selo do Capitão, mas o "C" está estranho. Mostre as ordens ao Capitão Ferro e leve uma cópia à Dona Iracema e à Marina, na vila.', type: 'quest', chapter: C2, requires: ['sol_sparring'], reward: { coins: 40, xp: 120 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Peça ao Capitão Ferro uma ordem assinada para comparar.', lines: ['Meu comandante, preciso de uma ordem sua, de próprio punho, só para conferir um detalhe.', 'Detalhe? Tome. Mas quero o relatório de volta na minha mesa antes do jantar, soldado.'] },
        { kind: 'talk', npcId: 'iracema', hint: 'Dona Iracema borda letras há quarenta anos. Ela vê o que ninguém vê.', lines: ['O "C" do Capitão faz laço para dentro, olha. Nestas outras o laço abre para fora.', 'Quem copiou a assinatura é destro, tem pressa e mão de contador. Guarde isso no seu caderninho.'] },
        { kind: 'talk', npcId: 'marina', hint: 'Marina guarda recibos de entrega. Veja se algum casa com as datas.', lines: ['Recibo de arroz da Legião? Tenho três, todos pagos em dia por um intendente de voz fina.', 'Disse que era para o rancho. Mas o rancho nunca veio buscar.'] },
      ],
    },
  },
  {
    id: 'sol_assinatura', title: 'O Mensageiro da Ordem Falsa', hint: 'Um jovem lutador na praça entregou uma das ordens falsas. Ele quer discutir.', type: 'battle', chapter: C2, requires: ['sol_pericia'],
    objective: { kind: 'battle', giver: 'rival', opponent: 'gadigago', stageKey: 'stage_1', reward: 80, offerTitleKey: 'quest_sol_assinatura_offer' },
    dialogue: {
      unstarted: ['Ei, soldado! Soube que anda dizendo que entreguei papel falso. Eu só carreguei o envelope!', 'Se quer me interrogar, interroga com os punhos.'],
      active: ['Vem. Quero ver se o seu caderno resiste a um soco.'],
      completed: ['Tá bom, tá bom: o envelope veio de um sujeito de voz fina e bota brilhante. Só isso eu sei.'],
    },
  },
  {
    id: 'sol_ilha', title: 'Rações e Latidos', hint: 'O Rei dos Cães acusa a Legião de roubar ossos. Pegue o barco para a Ilha dos Cães.', type: 'discover', chapter: C3, requires: ['sol_assinatura'], reward: { coins: 20 },
    objective: { kind: 'visit', island: 'dogisland' },
  },
  {
    id: 'sol_ossos', title: 'Os Ossos que Sumiram', hint: 'Cruze os relatos do Footman, do Barqueiro e do Corvão, na Ilha dos Cães.', type: 'quest', chapter: C3, requires: ['sol_ilha'], reward: { coins: 40, items: { drumstick: 2 }, xp: 140 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'footman_dog', hint: 'Ouça o Footman: ele conferiu o estoque de ossos.', lines: ['Au! A Legião levou ossos? Eu conto: faltam quarenta. E ninguém da Legião foi visto aqui.', 'Mas chegou um carregamento por barco, de noite, com papel assinado pelo seu Capitão.'] },
        { kind: 'talk', npcId: 'barqueiro', hint: 'O Barqueiro leva e traz todo mundo. Pergunte quem viajou de noite.', lines: ['Um passageiro de capuz, voz fina, bota que brilha. Pagou em moeda de cassino.', 'Pediu para eu não lembrar. Eu lembro de tudo. Só não conto para qualquer um.'] },
        { kind: 'talk', npcId: 'corvao', hint: 'O Corvão ouve tudo. Pergunte pela madrugada.', lines: ['Crá! Ouvi dois falando. Um dizia "major", o outro dizia "mais caixas".', 'Falavam de arroz e de ossos como se fosse tudo moeda. Anota aí, soldado.'] },
      ],
    },
  },
  {
    id: 'sol_rei', title: 'A Prova diante do Rei', hint: 'O Rei dos Cães só aceita a inocência da Legião se for provada na luta.', type: 'battle', chapter: C3, requires: ['sol_ossos'],
    objective: { kind: 'battle', giver: 'dogking', opponent: 'dogking', stageKey: 'stage_11', reward: 100, offerTitleKey: 'quest_sol_rei_offer' },
    dialogue: {
      unstarted: ['Então é você o oficial que veio negar o roubo. Majestade não aceita papel, aceita palavra e punho.', 'Luta comigo. Se a sua ordem aguentar, ouço o seu relatório.'],
      active: ['Em guarda, oficial. A coroa está olhando.'],
      completed: ['Hmpf. Você luta como quem não tem nada a esconder. Vá atrás do atravessador: o cheiro leva ao vulcão e ao cassino.'],
    },
  },
  {
    id: 'sol_vulcao', title: 'Testemunhas do Vulcão e da Praça', hint: 'O cheiro leva ao vulcão e ao mercado negro. Ouça o Tank, no vulcão, e o Ninja, na praça (à noite ou com o barco, ele está sempre por lá).', type: 'quest', chapter: C4, requires: ['sol_rei'], reward: { coins: 50, xp: 160 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'tank_vulcao', hint: 'Tank guarda o caminho do vulcão. Pergunte pelas caixas.', lines: ['Caixas com arroz e ossos passaram por aqui, rumo ao mar. Quem mandava era um sujeito de capuz e voz de contador.', 'Eu não deixo ninguém passar. Ele passou, com um papel que dizia "Legião". Papel de quem?'] },
        { kind: 'talk', npcId: 'mercador_noturno', hint: 'O Ninja da praça vê tudo que se vende sem nota fiscal.', lines: ['Vi o sujeito comprar o silêncio de metade da praça. Eu vendi o meu mais caro.', 'Pergunte à contadora do cassino. Ela confere o que os outros preferem esquecer.'] },
      ],
    },
  },
  {
    id: 'sol_cassino', title: 'Os Livros do Cassino', hint: 'Troll Face revende comida da Legião. Ganhe duas rodadas no cassino para ser levado a sério e peça os livros à Cris, a contadora.', type: 'quest', chapter: C4, requires: ['sol_vulcao'], reward: { coins: 60, items: { chili: 1 }, xp: 180 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'casino', wins: 2, hint: 'Ganhe 2 rodadas no cassino: a contadora só conversa com quem vira cliente.' },
        { kind: 'talk', npcId: 'contadora_cris', hint: 'Mostre o caderno à Cris, a contadora do cassino.', lines: ['Fiz as contas: este arroz foi vendido aqui com o selo da Legião, em lotes de trinta, toda sexta.', 'Quem vendia pagava propina em ossos. E quem comprava era o Troll Face, que revende tudo com ágio.'] },
      ],
    },
  },
  {
    id: 'sol_atravessador', title: 'O Atravessador', hint: 'Troll Face revendeu a comida da Legião no mercado negro. Ele aceita explicar na luta.', type: 'battle', chapter: C4, requires: ['sol_cassino'],
    objective: { kind: 'battle', giver: 'troll_trapaceiro', opponent: 'troll_face', stageKey: 'stage_8', reward: 120, offerTitleKey: 'quest_sol_atravessador_offer' },
    dialogue: {
      unstarted: ['Eu? Atravessador? Eu sou um empreendedor de oportunidades. Problema meu, não é crime, é piada.', 'Mas se você ganhar de mim, eu conto quem me vendeu o arroz. Aposta justa, soldado.'],
      active: ['Problema? Hehe. A aposta continua de pé.'],
      completed: ['Tá bom, tá bom. Quem me vendeu foi um Major da Legião, de voz fina e bota brilhante. Ele assinava com o nome do Capitão.'],
    },
  },
  {
    id: 'sol_provas', title: 'A Assinatura que Sobrou', hint: 'Volte ao acampamento: o Irmão Tico guardou os formulários da manhã e o Grosh quer lhe mostrar uma folha.', type: 'quest', chapter: C5, requires: ['sol_atravessador'], reward: { coins: 60, items: { potion_guard: 1 }, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'tico', hint: 'Fale com o Irmão Tico, no acampamento. Ele guardou os formulários.', lines: ['Meu filho, procurei entre os papéis da manhã e achei uma folha que não gostei de ver.', 'Leve ao Grosh. Ele sabe ler o que você não quer ler.'] },
        { kind: 'talk', npcId: 'orc_guard', hint: 'Mostre a folha ao Grosh.', lines: ['A autorização do carregamento tem a assinatura de um soldado raso, camarada. A sua.', 'Você assinou sem ler. Num dia de chuva, empilhado entre cem formulários. Ele usou a sua pressa.'] },
      ],
    },
  },
  {
    id: 'sol_calar', title: 'A Ordem de Calar', hint: 'Chegou uma ordem do Major Cinzas, no acampamento. Escute o que ele tem a dizer.', type: 'quest', chapter: C5, requires: ['sol_provas'], reward: { coins: 40, xp: 160 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'major_cinzas', hint: 'Fale com o Major Cinzas, ao lado do portão do acampamento.', lines: ['Soldado, o seu inquérito acabou. Ordem do comando: arquive e cale.', 'Em troca, uma medalha e uma sala nova. Em troca de nada, o regulamento. Escolha com cuidado.'] },
      ],
    },
  },
  {
    id: 'sol_decisao', title: 'Ordem ou Justiça', hint: 'Fale com o Capitão Ferro e decida: levar o caso à Corte Marcial ou obedecer à ordem de calar.', type: 'quest', chapter: C6, requires: ['sol_calar'],
    objective: { kind: 'flag', flag: 'sol_path_chosen' },
  },
  // ---- Caminho A/B: levar o caso à Corte Marcial
  {
    id: 'sol_tropa', title: 'A Tropa Reunida', hint: 'Grosh e o Irmão Tico convocam a tropa no pátio. Fale com os dois antes da Corte Marcial.', type: 'quest', chapter: C6, requires: ['sol_decisao'], branch: { choice: 'sol_decisao', option: 'seguir' }, reward: { coins: 60, xp: 200 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'orc_guard', hint: 'Grosh reuniu os soldados no pátio. Fale com ele.', lines: ['A tropa está formada. Ninguém sabe o motivo e todo mundo está olhando para você.', 'Eu fico ao seu lado. Dessa vez, não fico calado.'] },
        { kind: 'talk', npcId: 'tico', hint: 'Fale com o Irmão Tico, que fará a oração antes da Corte.', lines: ['Que a justiça seja leve, meu filho. Pesada é a verdade, mas a verdade é a única coisa que não enferruja.', 'O Major está esperando você com a espada na mão.'] },
      ],
    },
  },
  {
    id: 'sol_duelo', title: 'A Corte Marcial', hint: 'O Major Cinzas exige o duelo diante de toda a tropa: se ele ganhar, o inquérito morre.', type: 'battle', chapter: C6, requires: ['sol_tropa'], branch: { choice: 'sol_decisao', option: 'seguir' },
    objective: { kind: 'battle', giver: 'major_cinzas', opponent: 'mystic', stageKey: 'stage_10', reward: 180, offerTitleKey: 'quest_sol_duelo_offer' },
    dialogue: {
      unstarted: ['Soldado. Você tem coragem de ler o próprio erro em voz alta. Admiro isso, e vou apagar isso.', 'Pelo regulamento, um oficial pode exigir duelo diante da tropa. Eu exijo.'],
      active: ['Em posição. A tropa está olhando e eu não perco diante de formulário.'],
      completed: ['Eu... perdi. E a tropa viu. Eu só queria que o arroz fechasse as contas.'],
    },
  },
  {
    id: 'sol_final', title: FINAL_TITLE, hint: 'O Major Cinzas está de joelhos diante da tropa. Fale com o Capitão Ferro e decida o destino do relatório.', type: 'quest', chapter: C6, final: true, requires: ['sol_duelo'], branch: { choice: 'sol_decisao', option: 'seguir' },
    objective: { kind: 'flag', flag: 'sol_choice_done' },
  },
  // ---- Caminho C: obedecer e arquivar
  {
    id: 'sol_arquivado', title: FINAL_TITLE, hint: 'Arquive o inquérito: entregue o caderno ao Major Cinzas e apresente-se ao Capitão Ferro.', type: 'quest', chapter: C6, final: true, requires: ['sol_decisao'], branch: { choice: 'sol_decisao', option: 'calar' }, reward: { coins: 80, xp: 250 },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'major_cinzas', hint: 'Entregue o relatório ao Major Cinzas.', lines: ['Sábia decisão, soldado. A despensa vai encher de novo e ninguém vai perguntar de onde veio.', 'Aqui está a medalha. A sala nova fica no segundo andar, sem janela para o pátio.'] },
        { kind: 'talk', npcId: 'soldier_captain', hint: 'Apresente-se ao Capitão Ferro com a medalha.', lines: ['Medalha? Por quê? Não pergunto. Você obedeceu, e isso me basta.', 'Dispensado, soldado. Boa sala nova.'] },
      ],
    },
  },
  // ---- SECRETAS (opcionais: aparecem como "???" até serem descobertas e não são exigidas para o final)
  {
    id: 'sol_sec_sonhos', title: 'O Caderno dos Sonhos', hint: 'O Irmão Tico viu o Soldier anotar um sonho no caderno de capa dura. Converse com ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sol_sparring'], discover: { talk: 'tico' }, reward: { coins: 90, xp: 240, items: { bread: 3 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'kills', count: 6, hint: 'Derrote 6 monstros para ter o que contar no caderno.' },
        { kind: 'talk', npcId: 'tico', hint: 'Leia o sonho em voz alta ao Irmão Tico.', lines: ['"Sonhei que a despensa tinha uma porta e a porta era um formulário." Que sonho bonito e esquisito, meu filho.', 'Quando um soldado sonha com justiça, o regulamento ganha uma página nova.'] },
      ],
    },
  },
  {
    id: 'sol_sec_prato', title: 'Prato de Rei, Ração de Cão', hint: 'O Tank anda de cara amarrada na Ilha dos Cães. Ouça o que ele diz.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sol_ossos'], discover: { talk: 'tank_dog' }, reward: { coins: 120, xp: 300, items: { potion_guard: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'talk', npcId: 'marina', hint: 'Peça uma coxa de frango à Marina, para o Tank, na vila.', give: { drumstick: 1 }, lines: ['Coxa de frango para o Tank? Aquele rosnador tem coração de manteiga.', 'Tome. Diga que é uma indenização informal da Legião.'] },
        { kind: 'talk', npcId: 'tank_dog', hint: 'Entregue a coxa ao Tank, na Ilha dos Cães.', take: { drumstick: 1 }, lines: ['Grrr. Isto é... para mim? Sem formulário?', 'Anote aí: o Tank aceita a indenização. A Legião não é tão ruim assim.'] },
      ],
    },
  },
  {
    id: 'sol_sec_chave', title: 'A Segunda Chave', hint: 'O Brutus, segurança do cassino, notou que o Soldier anda anotando tudo. Procure por ele.', type: 'quest', chapter: SEC, optional: true, secret: true,
    requires: ['sol_cassino'], discover: { talk: 'seguranca_cassino' }, reward: { coins: 150, xp: 360, items: { meme_token: 1 } },
    objective: {
      kind: 'chain',
      steps: [
        { kind: 'level', level: 9, hint: 'Chegue ao nível 9 para ser levado a sério como oficial.' },
        { kind: 'talk', npcId: 'seguranca_cassino', hint: 'Volte ao Brutus, o segurança do cassino.', lines: ['Nível nove, caderno na mão e olhar de quem conta as caixas. Gostei.', 'Cadeado bom tem duas chaves, soldado. Uma com quem manda, outra com quem confere. Lembre disso na despensa.'] },
      ],
    },
  },
];

const CHOICES: CampaignChoice[] = [
  {
    id: 'sol_decisao',
    npcId: 'soldier_captain',
    afterMission: 'sol_calar',
    intro: [
      '*O Capitão Ferro olha a ordem do Major e depois olha para o seu caderno.*',
      'Meu soldado, o Major diz que o inquérito acabou. A ordem tem o selo do comando. Eu a li duas vezes e não gostei de nenhuma.',
      'A Corte Marcial exige coragem e uma sala cheia. Obedecer exige só silêncio. O que o seu regulamento diz?',
    ],
    options: [
      { id: 'seguir', label: 'Recusar a ordem e levar o caso à Corte Marcial, diante da tropa.', lines: ['"Convoque a tropa", diz o Soldier, e fecha o caderno com as duas mãos. Ferro assente devagar. "Era isso que eu esperava ouvir."'], flags: ['sol_path_chosen'], xp: 80 },
      { id: 'calar', label: 'Obedecer à ordem de calar e arquivar o inquérito.', lines: ['O Soldier assina o arquivamento sem ler. Ferro olha o papel por um longo tempo. "Cumpra, então."'], flags: ['sol_path_chosen', 'sol_end_c'], xp: 20 },
    ],
  },
  {
    id: 'sol_final',
    npcId: 'soldier_captain',
    afterMission: 'sol_duelo',
    intro: [
      '*O Major Cinzas está de joelhos, sem a espada. A tropa inteira observa em silêncio.*',
      'Soldado, o inquérito é seu. O culpado está aí, com as provas contra ele e a sua assinatura na mesma pasta.',
      'Leia o relatório inteiro em voz alta e deixe a tropa julgar, ou poupe o Major em troca da confissão e da devolução de tudo. Qual é o seu caso?',
    ],
    options: [
      { id: 'ler', label: 'Ler o relatório inteiro em voz alta, mesmo contra a ordem de calar.', lines: ['O Soldier abre o caderno e lê tudo, inclusive a própria assinatura. A tropa ouve a lista de estoque pela primeira vez sem bocejar.'], flags: ['sol_end_a', 'sol_choice_done'], xp: 250 },
      { id: 'poupar', label: 'Provar tudo, mas poupar o Major em troca de uma confissão.', lines: ['"Confesse e devolva", diz o Soldier. O Major assente, chorando. O Soldier escreve uma nota de rodapé no regulamento.'], flags: ['sol_end_b', 'sol_choice_done'], xp: 250 },
    ],
  },
];

const ENDINGS: CampaignEnding[] = [
  {
    id: 'sol_end_a', flag: 'sol_end_a', kind: 'union', cutsceneId: 'sol_end_a',
    title: ['CASO ENCERRADO', 'CASE CLOSED', 'CASO CERRADO', 'AFFAIRE CLASSÉE', '一件落着'],
    lines: [
      ['O Soldier leu o relatório em voz alta, de pé, diante da tropa e contra a ordem de calar.', 'The Soldier read the report aloud, standing before the troops and against the order to stay silent.', 'El Soldado leyó el informe en voz alta, de pie, ante la tropa y contra la orden de callar.', 'Le Soldat a lu le rapport à voix haute, debout devant la troupe et contre l’ordre de se taire.', 'ソルジャーは、黙れという命令に逆らい、部隊の前に立って報告書を声に出して読んだ。'],
      ['Foi a primeira vez que a Legião ouviu a própria lista de estoque sem bocejar.', 'It was the first time the Legion heard its own stock list without yawning.', 'Fue la primera vez que la Legión escuchó su propia lista de inventario sin bostezar.', 'Ce fut la première fois que la Légion écouta sa propre liste de stock sans bâiller.', '軍団が自分たちの在庫表を、あくびもせずに聞いたのは、これが初めてだった。'],
      ['Grosh perdeu as divisas e pediu a concha da sopa. O Soldier consultou o regulamento e negou.', 'Grosh lost his stripes and asked for the soup ladle. The Soldier checked the regulations and refused.', 'Grosh perdió los galones y pidió el cucharón de la sopa. El Soldado consultó el reglamento y se lo negó.', 'Grosh a perdu ses galons et a demandé la louche de la soupe. Le Soldat a consulté le règlement et a refusé.', 'グロッシュは階級章を失い、スープのお玉を求めた。ソルジャーは規則を確かめ、断った。'],
      ['Dos cães chegou uma cesta de ossos como indenização, e a despensa ganhou um cadeado com duas chaves.', 'From the dogs came a basket of bones as compensation, and the pantry got a padlock with two keys.', 'De los perros llegó una cesta de huesos como indemnización, y la despensa ganó un candado con dos llaves.', 'Les chiens ont envoyé un panier d’os en dédommagement, et le garde-manger a reçu un cadenas à deux clés.', '犬たちから賠償として骨の籠が届き、食料庫には二つの鍵を持つ南京錠がついた。'],
      ['No diário, o Soldier escreveu: "Ordem sem justiça é só barulho de botas." Dormiu sem formulário pela primeira vez.', 'In his diary the Soldier wrote: "Order without justice is just the noise of boots." He slept without a form for the first time.', 'En su diario el Soldado escribió: "Orden sin justicia es solo ruido de botas." Durmió sin formulario por primera vez.', 'Dans son journal, le Soldat a écrit : « L’ordre sans justice n’est que du bruit de bottes. » Il a dormi sans formulaire pour la première fois.', '日記にソルジャーは書いた。「正義のない秩序は、ただの軍靴の騒音だ。」彼は初めて、書類なしで眠った。'],
    ],
  },
  {
    id: 'sol_end_b', flag: 'sol_end_b', kind: 'glory', cutsceneId: 'sol_end_b',
    title: ['O REGULAMENTO TEM NOTA DE RODAPÉ', 'THE REGULATIONS HAVE A FOOTNOTE', 'EL REGLAMENTO TIENE UNA NOTA AL PIE', 'LE RÈGLEMENT A UNE NOTE DE BAS DE PAGE', '規則には脚注がある'],
    lines: [
      ['O Soldier provou tudo, mas poupou o Major Cinzas em troca de uma confissão completa.', 'The Soldier proved everything, but spared Major Cinzas in exchange for a full confession.', 'El Soldado probó todo, pero perdonó al Mayor Cinzas a cambio de una confesión completa.', 'Le Soldat a tout prouvé, mais a épargné le Major Cinzas en échange d’une confession complète.', 'ソルジャーはすべてを証明したが、完全な自白と引き換えに、シンザス少佐を許した。'],
      ['O Major pediu perdão diante da tropa e devolveu cada saco de arroz e cada osso.', 'The Major begged forgiveness before the troops and returned every sack of rice and every bone.', 'El Mayor pidió perdón ante la tropa y devolvió cada saco de arroz y cada hueso.', 'Le Major a demandé pardon devant la troupe et a rendu chaque sac de riz et chaque os.', '少佐は部隊の前で許しを乞い、米袋も骨も一つ残らず返した。'],
      ['No regulamento, o Soldier escreveu uma nota de rodapé: "exceto quando a ordem machuca quem não pode se defender".', 'In the regulations the Soldier wrote a footnote: "except when the order hurts those who cannot defend themselves".', 'En el reglamento el Soldado escribió una nota al pie: "excepto cuando la orden hiere a quien no puede defenderse".', 'Dans le règlement, le Soldat a écrit une note de bas de page : « sauf quand l’ordre blesse ceux qui ne peuvent se défendre ».', '規則書にソルジャーは脚注を書き加えた。「ただし、命令が身を守れない者を傷つける場合を除く」。'],
      ['A Legião continuou igual por fora e ficou diferente por dentro.', 'The Legion stayed the same on the outside and became different on the inside.', 'La Legión siguió igual por fuera y cambió por dentro.', 'La Légion est restée la même à l’extérieur et a changé à l’intérieur.', '軍団は外見こそ変わらなかったが、内側は変わっていった。'],
      ['Um final moderado, de reforma: ninguém foi humilhado e o cadeado ganhou duas chaves.', 'A moderate ending of reform: nobody was humiliated and the padlock got two keys.', 'Un final moderado, de reforma: nadie fue humillado y el candado ganó dos llaves.', 'Une fin modérée, de réforme : personne n’a été humilié et le cadenas a reçu deux clés.', '穏やかな改革の結末。誰も辱められず、南京錠には二つの鍵がついた。'],
    ],
  },
  {
    id: 'sol_end_c', flag: 'sol_end_c', kind: 'power', cutsceneId: 'sol_end_c',
    title: ['ARQUIVADO', 'FILED AWAY', 'ARCHIVADO', 'CLASSÉ SANS SUITE', '棚上げ'],
    lines: [
      ['O Soldier obedeceu a ordem de calar e o inquérito foi arquivado.', 'The Soldier obeyed the order to stay silent and the inquiry was filed away.', 'El Soldado obedeció la orden de callar y la investigación fue archivada.', 'Le Soldat a obéi à l’ordre de se taire et l’enquête a été classée.', 'ソルジャーは黙れという命令に従い、調査は棚上げにされた。'],
      ['A despensa encheu de novo e ninguém perguntou de onde veio.', 'The pantry filled up again and nobody asked where it came from.', 'La despensa volvió a llenarse y nadie preguntó de dónde venía.', 'Le garde-manger s’est rempli de nouveau et personne n’a demandé d’où cela venait.', '食料庫はまた満たされ、どこから来たのか誰も尋ねなかった。'],
      ['Ele recebeu uma medalha e uma sala nova, sem janela para o pátio.', 'He received a medal and a new office, with no window to the yard.', 'Recibió una medalla y una oficina nueva, sin ventana al patio.', 'Il a reçu une médaille et un bureau neuf, sans fenêtre sur la cour.', '彼は勲章と、中庭に窓のない新しい部屋を与えられた。'],
      ['Guardou o caderno na gaveta e não escreveu mais nada.', 'He put the notebook in a drawer and wrote nothing more.', 'Guardó el cuaderno en un cajón y no escribió nada más.', 'Il a rangé le carnet dans un tiroir et n’a plus rien écrit.', 'ノートを引き出しにしまい、それきり何も書かなかった。'],
      ['O mais disciplinado dos finais é também o mais triste.', 'The most disciplined of the endings is also the saddest.', 'El más disciplinado de los finales es también el más triste.', 'La plus disciplinée des fins est aussi la plus triste.', '最も規律正しい結末は、最も悲しい結末でもあった。'],
    ],
  },
];

const NPC_OVERRIDES: Record<string, CampaignNpcOverride> = {
  // O Ninja testemunha: o Mercador Noturno da praça usa o sprite do Ninja e fica na praça o dia inteiro.
  mercador_noturno: {
    name: 'Ninja Kuro', role: 'Testemunha da Praça', fighterSprite: 'ninja', kind: 'friendly',
    dialogue: ['Eu vejo tudo e não vendo nada de graça. Mas para um oficial com caderno, eu faço um preço de testemunha.', 'Pergunte à contadora do cassino. Ela confere o que os outros preferem esquecer.'],
  },
  soldier_captain: {
    kind: 'friendly', role: 'Comandante da Legião Cinzenta',
    dialogue: ['Meu soldado. Disciplina, sempre disciplina. Mas não a de quem se cala.', 'Se precisar de mim, o gabinete está aberto. Menos para formulário.'],
    rules: [
      { when: (c) => c.flag('sol_end_a'), lines: ['Li o relatório de pé. A lista de estoque nunca foi tão interessante. A despensa tem um cadeado novo, com duas chaves.'] },
      { when: (c) => c.flag('sol_end_b'), lines: ['O regulamento tem uma nota de rodapé agora. Boa nota. Bem escrita.'] },
      { when: (c) => c.flag('sol_end_c'), lines: ['Você obedeceu. Eu devia estar satisfeito. Não estou.'] },
      { when: (c) => c.done('sol_duelo'), lines: ['O Major caiu diante da tropa. O que vai ser do relatório, soldado?'] },
      { when: (c) => c.done('sol_calar'), lines: ['A ordem de calar está na minha mesa. Eu a li duas vezes. Não gostei de nenhuma.'] },
      { when: (c) => c.done('sol_assinatura'), lines: ['Você anda enchendo um caderno inteiro. Estou curioso e um pouco nervoso.'] },
    ],
  },
  orc_guard: {
    kind: 'friendly', role: 'Colega de caserna',
    dialogue: ['Hmpf. A ronda é a ronda, o caso é o caso.', 'Se alguém da Legião quiser te calar, passa por mim primeiro.'],
    rules: [
      { when: (c) => c.flag('sol_end_a'), lines: ['Perdi as divisas e pedi a concha. Você negou. Estava certo.'] },
      { when: (c) => c.flag('sol_end_b'), lines: ['A nota de rodapé ficou boa. Eu ainda queria um soco no Major.'] },
      { when: (c) => c.flag('sol_end_c'), lines: ['Medalha nova, sala nova. E o caderno na gaveta. Eu preferia o caderno.'] },
      { when: (c) => c.done('sol_provas'), lines: ['A folha tem a sua assinatura, camarada. Mas o culpado é quem a empilhou entre cem formulários.'] },
    ],
  },
  tico: {
    kind: 'friendly',
    rules: [
      { when: (c) => c.flag('sol_end_a') || c.flag('sol_end_b'), lines: ['Hoje foi um bom dia para a justiça. Pesada, mas limpa.'] },
      { when: (c) => c.flag('sol_end_c'), lines: ['Rezo por você, meu filho. O silêncio pesa mais do que parece.'] },
      { when: (c) => c.done('sol_despensa'), lines: ['Anotou? Anote também que o sino da madrugada anda tocando fora de hora.'] },
    ],
  },
  rival: {
    // Aqui o `rival` continua sendo o Gadigago.
    dialogue: ['Aí, cheguei primeiro de novo!', 'Vim treinar na praça. Se quer lutar, é só falar.'],
    rules: [
      { when: (c) => c.done('sol_assinatura'), lines: ['Soube que o sujeito de bota brilhante deu trabalho. Boa sorte, soldado.'] },
    ],
  },
  iracema: {
    rules: [
      { when: (c) => c.done('sol_pericia'), lines: ['Qualquer dia me traga o falsificador. Eu mostro o laço do "C" na cara dele.'] },
    ],
  },
  marina: {
    rules: [
      { when: (c) => c.done('sol_pericia'), lines: ['Guardei o recibo, soldado. Se precisar de uma testemunha, estou aqui.'] },
    ],
  },
  footman_dog: {
    rules: [
      { when: (c) => c.flag('sol_end_a'), lines: ['Au! Mandamos uma cesta de ossos. Indenização com laço de fita.'] },
      { when: (c) => c.done('sol_ossos'), lines: ['Anotou tudo? Quarenta ossos, nem um a menos. Au.'] },
    ],
  },
  tank_dog: {
    rules: [
      { when: (c) => c.done('sol_rei'), lines: ['O Rei gostou de você. Eu também. Grrr.'] },
    ],
  },
  barqueiro: {
    rules: [
      { when: (c) => c.done('sol_ossos'), lines: ['Eu lembro de tudo, soldado. Mas só conto o que for escrito no seu caderno.'] },
    ],
  },
  major_cinzas: {
    rules: [
      { when: (c) => c.flag('sol_end_a') || c.flag('sol_end_b'), lines: ['(O Major varre o pátio em silêncio, sem a espada e sem as divisas.)'] },
      { when: (c) => c.flag('sol_end_c'), lines: ['Boa decisão, soldado. Ninguém vai perguntar nada.'] },
    ],
  },
};

export const SOLDIER_CAMPAIGN: CampaignDef = {
  id: 'soldier',
  missions: MISSIONS,
  choices: CHOICES,
  endings: ENDINGS,
  cutscenes: SOLDIER_CUTSCENES,
  npcOverrides: NPC_OVERRIDES,
  alwaysActive: ['mercador_noturno'],
  extraPlacements: [{ npcId: 'major_cinzas', x: SOLDIER_MAJOR_SPOT.x, y: SOLDIER_MAJOR_SPOT.y, afterMission: 'sol_provas' }],
  summary: [
    'Oficial fiel ao regulamento e ao Capitão Ferro, o Soldier nunca questionou uma ordem. Quando a despensa esvazia e as ordens que somem com ela trazem o selo do Capitão, ele abre um inquérito discreto, segue um atravessador do vulcão ao cassino e descobre que a assinatura culpada pode ser a sua.',
    'An officer loyal to the regulations and to Captain Ferro, the Soldier never questioned an order. When the pantry empties and the orders that vanish with it carry the Captain’s seal, he opens a quiet inquiry, follows a middleman from the volcano to the casino, and finds out that the guilty signature may be his own.',
    'Oficial fiel al reglamento y al Capitán Ferro, el Soldado nunca cuestionó una orden. Cuando la despensa se vacía y las órdenes que desaparecen con ella llevan el sello del Capitán, abre una investigación discreta, sigue a un intermediario del volcán al casino y descubre que la firma culpable puede ser la suya.',
    'Officier fidèle au règlement et au Capitaine Ferro, le Soldat n’a jamais remis un ordre en question. Quand le garde-manger se vide et que les ordres qui disparaissent avec lui portent le sceau du Capitaine, il ouvre une enquête discrète, suit un intermédiaire du volcan au casino et découvre que la signature coupable est peut-être la sienne.',
    '規則と隊長フェロに忠実な将校ソルジャーは、命令を疑ったことがなかった。食料庫が空になり、消えた命令に隊長の印があると知った彼は、密かに調査を始め、火山からカジノまで仲買人を追い、犯人の署名が自分のものかもしれないと気づく。',
  ],
  tagline: ['Ordem ou Justiça', 'Order or Justice', 'Orden o Justicia', 'Ordre ou justice', '秩序か正義か'],
};
