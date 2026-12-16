import type { MissionDef } from './missionTypes';

/**
 * Missões de CAMINHO das escolhas importantes que ainda não tinham consequência em forma de missão
 * (bento_motive, gossip_bag, croupier_charm, camp_ferro, dogking_end, frag_inscription e breno_help).
 * Seguem a mesma regra das de missionsStory.ts: só existem para quem fez a escolha com aquela opção, são opcionais
 * (não seguram a missão final) e somam 1 ponto para o final da opção escolhida, então nenhuma escolha passa a
 * valer mais do que as outras. Os textos são traduzidos na hora de exibir (trStory), ver tools/story-i18n/dogge.json.
 */
const CH_ALT = 'Caminhos da História';

export const CAMINHOS_MISSIONS: MissionDef[] = [
  // ------------------------------------------------------------ Vovô Bento: por que você luta
  {
    id: 'alt_bento_campeao', title: 'Treino de Campeão', hint: 'O Vovô Bento quer ver se a sua ambição tem força de verdade.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'bento_motive', option: 'glory' }, reward: { coins: 80, xp: 250, items: { power_brew: 1 } }, storyPts: { g: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'level', level: 8, hint: 'Todo campeão começa subindo de nível: chegue ao nível 8.' },
      { kind: 'talk', npcId: 'bento', hint: 'Mostre ao Vovô Bento que você está pronto.', lines: ['Nível 8! Ambição sem treino é só barulho, e você treinou. Continue assim e o seu nome vai ecoar pela vila.'] },
    ] },
  },
  {
    id: 'alt_bento_ronda', title: 'A Ronda da Vila', hint: 'Quem quer proteger a vila precisa conhecer os perigos dela.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'bento_motive', option: 'union' }, reward: { coins: 70, xp: 250, items: { potion_hp_s: 2 } }, storyPts: { u: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'talk', npcId: 'pipoca', hint: 'Pergunte à Pipoca por onde os monstros costumam chegar.', lines: ['Eles vêm por trás das casas, de noite! Eu não conto pra ninguém, só pra você, que protege a gente.'] },
      { kind: 'kills', count: 8, hint: 'Derrote 8 monstros perto da vila.' },
      { kind: 'talk', npcId: 'bento', hint: 'Avise o Vovô Bento que a ronda terminou.', lines: ['Oito a menos rondando a praça. Hoje a vila dorme melhor, e quem garantiu isso foi você.'] },
    ] },
  },
  {
    id: 'alt_bento_cobranca', title: 'O Preço do Tesouro', hint: 'O Vovô Bento avisou que tesouro costuma cobrar caro.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'bento_motive', option: 'power' }, reward: { coins: 120, xp: 250 }, storyPts: { p: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'casino', wins: 2, hint: 'Quer riqueza rápida? Ganhe 2 rodadas no cassino.' },
      { kind: 'talk', npcId: 'bento', hint: 'Mostre ao Vovô Bento o que a sorte rendeu.', lines: ['Ganhou, é? Eu disse: a riqueza vem fácil, e fácil também vai embora. Só não deixe ela mandar em você.'] },
    ] },
  },

  // ------------------------------------------------------------ Pipoca e a bolsa do Toinho
  {
    id: 'alt_toinho_gratidao', title: 'A Gratidão do Toinho', hint: 'O Toinho recebeu a bolsa de volta e quer agradecer.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'gossip_bag', option: 'union' }, reward: { coins: 60, xp: 200, items: { bread: 3 } }, storyPts: { u: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'talk', npcId: 'toinho', hint: 'Passe na barraca do Toinho, na praça.', lines: ['Minha bolsa! Com tudo dentro! Eu juro que não esqueço: fique com estes pães, ainda quentes.'] },
      { kind: 'talk', npcId: 'pipoca', hint: 'Conte à Pipoca que o Toinho ficou feliz.', lines: ['Eu sabia! Agora a praça inteira sabe que você é gente boa.'] },
    ] },
  },
  {
    id: 'alt_pipoca_segredo', title: 'O Segredo da Praça', hint: 'A Pipoca está nervosa: vocês dois ficaram com a bolsa do Toinho.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'gossip_bag', option: 'power' }, reward: { coins: 90, xp: 200 }, storyPts: { p: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'talk', npcId: 'pipoca', hint: 'Fale com a Pipoca, ela quer combinar a história.', lines: ['O Toinho tá perguntando de porta em porta! Se alguém perguntar, a gente não viu nada. Combinado?'] },
      { kind: 'talk', npcId: 'toinho', hint: 'Passe na barraca do Toinho e disfarce.', lines: ['Alguém levou a minha bolsa e eu nem sei quem foi... Se você ouvir alguma coisa, me avisa, tá?'] },
    ] },
  },

  // ------------------------------------------------------------ Crupiê e a ficha da sorte
  {
    id: 'alt_croupier_divida', title: 'A Dívida da Sorte', hint: 'O Crupiê Misterioso disse que a sorte tem um preço.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'croupier_charm', option: 'power' }, reward: { coins: 100, xp: 300 }, storyPts: { p: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'casino', wins: 2, hint: 'Use a ficha da sorte: ganhe 2 rodadas no cassino.' },
      { kind: 'talk', npcId: 'croupier', hint: 'Volte ao Crupiê Misterioso.', lines: ['Duas vitórias com a minha ficha. A sorte já está cobrando, mas fico com a conta guardada. Por enquanto, divirta-se.'] },
    ] },
  },
  {
    id: 'alt_croupier_respeito', title: 'Sorte Se Constrói', hint: 'Você recusou a ficha. O Crupiê quer ver se isso foi coragem ou teimosia.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'croupier_charm', option: 'union' }, reward: { coins: 80, xp: 300, items: { potion_en_s: 2 } }, storyPts: { u: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'level', level: 14, hint: 'Sorte se constrói: chegue ao nível 14.' },
      { kind: 'talk', npcId: 'croupier', hint: 'Mostre ao Crupiê o que você construiu sem a ficha.', lines: ['Nível 14 sem a minha ficha. Raro, muito raro. Eu respeito quem não precisa de atalho.'] },
    ] },
  },

  // ------------------------------------------------------------ Capitão Ferro depois do acampamento
  {
    id: 'alt_ferro_bandeira', title: 'A Bandeira no Acampamento', hint: 'A Legião agora obedece a você. Mostre que merece a bandeira.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'camp_ferro', option: 'glory' }, reward: { coins: 100, xp: 300 }, storyPts: { g: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'kills', count: 12, hint: 'Derrote 12 monstros e prove que a Legião seguiu o líder certo.' },
      { kind: 'talk', npcId: 'soldier_captain', hint: 'Fale com o Capitão Ferro.', lines: ['A tropa comenta o que você fez. Não gosto de perder, mas reconheço quem mantém a bandeira de pé.'] },
    ] },
  },
  {
    id: 'alt_ferro_butim', title: 'O Butim da Legião', hint: 'O baú vazio da Legião ainda guarda o rancor do Capitão.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'camp_ferro', option: 'power' }, reward: { coins: 150, xp: 300 }, storyPts: { p: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'kills', count: 15, hint: 'Derrote 15 monstros: o butim atrai quem quer tomar de volta.' },
      { kind: 'talk', npcId: 'soldier_captain', hint: 'Encare o Capitão Ferro.', lines: ['Você levou tudo e ainda caminha como se nada tivesse acontecido. A Legião não esquece. Eu não esqueço.'] },
    ] },
  },

  // ------------------------------------------------------------ Rei dos Cães depois da ilha
  {
    id: 'alt_rei_campeao', title: 'O Campeão dos Cães', hint: 'O título de Campeão dos Cães pesa. Mostre que você o sustenta.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'dogking_end', option: 'glory' }, reward: { coins: 150, xp: 400 }, storyPts: { g: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'level', level: 18, hint: 'Um campeão não para: chegue ao nível 18.' },
      { kind: 'talk', npcId: 'dogking', hint: 'Apresente-se ao Rei dos Cães.', lines: ['Nível 18! Os cães já cantam o seu nome nas ilhas. Salve o Campeão, que o título nunca fique pequeno.'] },
    ] },
  },
  {
    id: 'alt_rei_tributo', title: 'O Tributo do Rei', hint: 'O Rei pagou o tributo, mas não perdoou a exigência.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'dogking_end', option: 'power' }, reward: { coins: 180, xp: 400 }, storyPts: { p: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'kills', count: 20, hint: 'Derrote 20 monstros: o Rei quer ver para que serve o seu poder.' },
      { kind: 'talk', npcId: 'dogking', hint: 'Volte ao Rei dos Cães.', lines: ['Paguei o que pediu e agora você exibe a força. Cuidado: um trono que se curva por medo espera o dia de se levantar.'] },
    ] },
  },

  // ------------------------------------------------------------ Inscrição da pedra
  {
    id: 'alt_pedra_restaurada', title: 'A Pedra Desperta', hint: 'A inscrição restaurada começou a reagir ao seu redor.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'frag_inscription', option: 'union' }, reward: { coins: 120, xp: 450, items: { potion_hp_l: 1 } }, storyPts: { u: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'kills', count: 20, hint: 'Derrote 20 monstros: a pedra se alimenta de quem a defende.' },
      { kind: 'talk', npcId: 'bento', hint: 'Conte ao Vovô Bento o que a pedra fez.', lines: ['Ela brilhou quando você passou? Então as três partes lembram quem as reuniu. Isso é bom sinal, meu jovem.'] },
    ] },
  },
  {
    id: 'alt_pedra_trofeu', title: 'Troféu na Estante', hint: 'As partes da inscrição estão guardadas, mas ainda falam.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'frag_inscription', option: 'glory' }, reward: { coins: 130, xp: 450 }, storyPts: { g: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'level', level: 24, hint: 'Um troféu vale o que vale o seu dono: chegue ao nível 24.' },
      { kind: 'talk', npcId: 'bento', hint: 'Mostre ao Vovô Bento o seu troféu.', lines: ['Nível 24 e três partes guardadas. Você coleciona mais do que eu imaginei. Só lembre que troféu também empoeira.'] },
    ] },
  },
  {
    id: 'alt_pedra_sombra', title: 'O Eco da Pedra', hint: 'O poder que você absorveu ainda sussurra à noite.', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'frag_inscription', option: 'power' }, reward: { coins: 140, xp: 450 }, storyPts: { p: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'kills', count: 20, hint: 'Derrote 20 monstros: o eco da pedra pede mais.' },
      { kind: 'talk', npcId: 'bento', hint: 'Fale com o Vovô Bento, de longe.', lines: ['Está mais forte, e mais frio. Eu avisei do preço do tesouro. Vem, senta aqui, antes que o eco decida por você.'] },
    ] },
  },

  // ------------------------------------------------------------ Breno
  {
    id: 'alt_breno_caminho', title: 'Cada Um no Seu Caminho', hint: 'Breno seguiu sozinho pelo labirinto. Será que ele conseguiu?', type: 'quest', chapter: CH_ALT, optional: true,
    branch: { choice: 'breno_help', option: 'glory' }, reward: { coins: 90, xp: 250 }, storyPts: { g: 1 },
    objective: { kind: 'chain', steps: [
      { kind: 'kills', count: 10, hint: 'Derrote 10 monstros no seu próprio caminho.' },
      { kind: 'talk', npcId: 'garoto_sombrio', hint: 'Reencontre o Breno no labirinto.', lines: ['Você de novo! Eu me virei sozinho, como você disse. Não foi fácil, mas cheguei mais longe do que achei que chegaria.'] },
    ] },
  },
];
