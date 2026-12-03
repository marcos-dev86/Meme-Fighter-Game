import type { Fighter } from './Fighter';
import type { IconName } from '@/game/ui/iconRegistry';

/**
 * Habilidades SUPREMAS (o último nó de cada árvore individual, exclusivo de um personagem). PURO: sem React nem estado
 * do jogo, testável no Node. O lutador guarda só o contador da luta (`fighter.supreme`); nada disso vai para o save
 * (a suprema é reaplicada pelo applySkills a partir dos nós aprendidos, e `attachSupreme` é idempotente).
 *
 * Ganchos chamados pela BattleScreen:
 *  - supremeBeforeHit  : antes de sortear o dano de quem ataca (crítico garantido, bônus de crítico);
 *  - supremeAfterHit   : depois do golpe de quem ataca (combo, energia);
 *  - supremeAfterDamaged: depois do golpe em quem defende (quebra de combo, gatilho de vida baixa);
 *  - tickSupreme       : a cada quadro (janela do combo, duração do estado).
 * Cada gancho devolve eventos de feedback (texto e cor) que a tela mostra com banner e partículas.
 */
type Five = [string, string, string, string, string];

export interface SupremeInfo {
  id: string;
  characterId: string;
  icon: IconName;
  name: Five;
  desc: Five;
  usage: Five;
}

export interface SupremeEvent {
  /** Chave de tradução do texto curto mostrado na luta. */
  key: string;
  /** 'r,g,b' das partículas. */
  color: string;
  sfx: 'charge' | 'levelup' | 'hit_heavy';
  /** Mostrar também como faixa no topo (só para eventos importantes). */
  banner: boolean;
}

export interface SupremeState {
  /** Trofeu da Revanche: acertos seguidos (0..TROFEU_MAX_STACKS). */
  stacks: number;
  /** ms desde o último acerto que contou para o combo. */
  idleMs: number;
  /** Ordem Recusada: ms restantes do estado de desobediência (0 = inativo). */
  activeMs: number;
  /** Ordem Recusada: já usada nesta luta (só uma vez por luta; não reinicia a cada round). */
  used: boolean;
  /** Replantio: regeneração por segundo que o lutador já tinha antes da suprema (para somar sem perder a da árvore). */
  base?: number;
}

export const TROFEU_MAX_STACKS = 5;
export const TROFEU_WINDOW_MS = 2500;
export const TROFEU_CRIT_MULT_BONUS = 0.6;
export const TROFEU_ENERGY_REFUND = 10;
export const TROFEU_COMEBACK_CRIT = 0.08;

export const ORDEM_TRIGGER_HP = 0.35;
export const ORDEM_DURATION_MS = 6000;
export const ORDEM_TAKEN_MULT = 0.65;
export const ORDEM_DAMAGE_MULT = 1.2;

/** Veredito Marcial (Soldier): bloqueios com o escudo enchem os "autos"; cheios, o próximo golpe é o veredito. */
export const VEREDITO_MAX = 3;
export const VEREDITO_CRIT_MULT_BONUS = 0.4;
export const VEREDITO_STUN_MS = 1200;
export const VEREDITO_ENERGY_REFUND = 15;

/** Chamado da Matilha (Rei dos Cães): a matilha chega sozinha com o tempo (1 ponto por segundo); cheia, o próximo golpe a chama. */
export const MATILHA_MAX = 10;
export const MATILHA_STUN_MS = 1000;
export const MATILHA_HEAL_PCT = 0.05;
export const MATILHA_DAMAGE_MULT = 1.2;
export const MATILHA_BUFF_MS = 4000;

/** Erupção do Posto (Tank): cada golpe sofrido enche a brasa; cheia, o próximo golpe que acerta a libera. */
export const ERUPCAO_MAX = 6;
export const ERUPCAO_BURN_MS = 4500;
export const ERUPCAO_BUFF_MS = 4000;
export const ERUPCAO_TAKEN_MULT = 0.7;

/** Sombra Sem Nome (Ninja): 1 ponto por segundo sem apanhar (máx 5); cheia, o próximo golpe que acerta é o furto. */
export const SOMBRA_MAX = 5;
export const SOMBRA_CRIT_MULT_BONUS = 0.3;
export const SOMBRA_STEAL_ENERGY = 20;

/** A Palavra Inteira (Mystic): quando a Mente Aberta traz o Místico de volta, a Palavra é dita inteira. Uma vez por luta. */
export const PALAVRA_HEAL_PCT = 0.25;
export const PALAVRA_ENERGY = 40;
export const PALAVRA_DAMAGE_MULT = 1.35;
export const PALAVRA_BUFF_MS = 5000;

/** O Replantio (Dragão Verde): cada golpe que acerta planta uma muda (máx 5); cada muda regenera vida; apanhar sem bloquear arranca uma. */
export const REPLANTIO_MAX = 5;
export const REPLANTIO_REGEN_PER_STACK = 0.5;

/** O Degelo Sereno (Dragão de Gelo): cada golpe que acerta forma uma camada de gelo (máx 4), e cada camada reduz o dano sofrido em 6%. Apanhar com 4 camadas derrete o casco sem desfazer o dragão: cura 10% e limpa os efeitos ruins. */
export const DEGELO_MAX = 4;
export const DEGELO_TAKEN_PER_LAYER = 0.06;
export const DEGELO_HEAL_PCT = 0.1;

/** O Convite Aceito (Dragão Sombrio): cada golpe que acerta acende uma lanterna (máx 5); com 5, o próximo golpe que acerta convida o oponente à festa: cura o dragão em 10% da vida máxima, tira mais 4% da vida do oponente e 15 de energia. */
export const CONVITE_MAX = 5;
export const CONVITE_HEAL_PCT = 0.1;
export const CONVITE_DRAIN_PCT = 0.04;
export const CONVITE_ENERGY = 15;

/** A Casa Perdeu (Troll Face): cada golpe levado sem bloquear vira uma ficha (máx 4: o azar vira sorte). Com 4 fichas, o próximo golpe que acerta é o JACKPOT: crítico garantido (+50% de dano crítico) e cura de 8% da vida máxima. */
export const CASA_MAX = 4;
export const CASA_CRIT_MULT_BONUS = 0.5;
export const CASA_HEAL_PCT = 0.08;
/** A Soneca do Século (Cara Tranquilo): a cada 2 s sem levar golpe sem bloqueio soma 1 de calma (máx 5; levar um golpe zera). Com 5, o próximo golpe que acerta faz SILÊNCIO: zera a energia do oponente e dá 20 de energia ao Cara Tranquilo. */
export const SONECA_MAX = 5;
export const SONECA_STEP_MS = 2000;
export const SONECA_ENERGY = 20;

/** Tum, Tum, Tum, Sahur! (Sahur): cada golpe que acerta marca uma batida (máx 3; zera após 3 s sem acertar ou ao levar dano sem bloquear). Com 3 batidas, o próximo golpe que acerta solta o SAHUR!: tira mais 6% da vida do oponente e devolve 25 de energia. */
export const TUM_MAX = 3;
export const TUM_WINDOW_MS = 3000;
export const TUM_DRAIN_PCT = 0.06;
export const TUM_ENERGY = 25;
/** Coroa de Brasa (Sahur Evil): cada golpe que acerta um oponente QUEIMANDO acende um espinho da coroa (máx 4; zera após 4 s sem acender). Com 4, o próximo golpe que acerta decreta: tira mais 7% da vida do oponente, reacende a queimadura (5 s) e devolve 20 de energia. */
export const COROA_MAX = 4;
export const COROA_WINDOW_MS = 4000;
export const COROA_DRAIN_PCT = 0.07;
export const COROA_BURN_MS = 5000;
export const COROA_ENERGY = 20;
/** Torcida da Praça (Dogge): cada golpe levado sem bloquear faz a torcida gritar (máx 4). Com 4, o próximo golpe que acerta traz a praça inteira: cura 8% da vida máxima e devolve 20 de energia. */
export const TORCIDA_MAX = 4;
export const TORCIDA_HEAL_PCT = 0.08;
export const TORCIDA_ENERGY = 20;
/** Corrente Negra (Kuroshio, id tsunami_real): a maré sobe sozinha, uma onda a cada 7 s (máx 3, a luta toda). Com 3 ondas, o próximo golpe que acerta solta o TSUNAMI: tira mais 10% da vida do oponente, o atordoa por 1,5 s e reinicia a maré. Bloquear não derruba a maré. */
export const TSUNAMI_MAX = 3;
export const TSUNAMI_WAVE_MS = 7000;
export const TSUNAMI_DRAIN_PCT = 0.1;
export const TSUNAMI_STUN_MS = 1500;
/** O Peso da Luz (Sahur God): uma vez por luta, ao cair a 30% de vida ou menos, a luz explode: cura 20% da vida máxima, limpa os efeitos ruins, dá 1,2 s de imunidade e 6 s de dano recebido 20% menor. */
export const PESO_TRIGGER_HP = 0.3;
export const PESO_HEAL_PCT = 0.2;
export const PESO_INVULN_MS = 1200;
export const PESO_DURATION_MS = 6000;
export const PESO_TAKEN_MULT = 0.8;

export const SUPREMES: Record<string, SupremeInfo> = {
  trofeu_revanche: {
    id: 'trofeu_revanche',
    characterId: 'gadigago',
    icon: 'ab_sup_trofeu_revanche',
    name: ['Troféu da Revanche', 'Trophy of Revenge', 'Trofeo de la Revancha', 'Trophée de la Revanche', '雪辱のトロフィー'],
    desc: [
      'Cada golpe que acerta sem ser bloqueado soma 1 no combo (máximo 5; zera após 2,5 s sem acertar ou ao levar dano). Com o combo cheio, o próximo golpe é crítico garantido com +60% de dano crítico e devolve 10 de energia. Enquanto estiver com menos vida que o oponente: +8 pontos de chance de crítico.',
      'Every hit that lands unblocked adds 1 to the combo (max 5; resets after 2.5 s without hitting or when you take damage). With a full combo, the next hit is a guaranteed critical with +60% critical damage and refunds 10 energy. While you have less health than your opponent: +8 points of critical chance.',
      'Cada golpe que acierta sin ser bloqueado suma 1 al combo (máximo 5; se reinicia tras 2,5 s sin acertar o al recibir daño). Con el combo lleno, el siguiente golpe es crítico garantizado con +60% de daño crítico y devuelve 10 de energía. Con menos vida que el rival: +8 puntos de probabilidad de crítico.',
      'Chaque coup non bloqué qui touche ajoute 1 au combo (max 5 ; remis à zéro après 2,5 s sans toucher ou en subissant des dégâts). Combo plein : le coup suivant est un critique garanti avec +60% de dégâts critiques et rend 10 d’énergie. Avec moins de vie que l’adversaire : +8 points de chance de critique.',
      'ブロックされずに命中するたびにコンボが1増える（最大5。2.5秒命中しない、またはダメージを受けるとリセット）。コンボが満タンの次の攻撃は必ずクリティカルになり、クリティカルダメージ+60%、エネルギー10回復。相手より体力が少ない間はクリティカル率+8ポイント。',
    ],
    usage: ['Automática, em toda luta.', 'Automatic, in every fight.', 'Automática, en toda pelea.', 'Automatique, à chaque combat.', '自動発動、全ての戦闘で有効。'],
  },
  ordem_recusada: {
    id: 'ordem_recusada',
    characterId: 'orc',
    icon: 'ab_sup_ordem_recusada',
    name: ['Ordem Recusada', 'Order Refused', 'Orden Rechazada', 'Ordre Refusé', '拒まれた命令'],
    desc: [
      'Uma vez por luta, ao cair a 35% de vida ou menos, o Orc recusa a ordem de cair: por 6 s recebe 35% menos dano, causa 20% mais dano e fica imune a atordoamento e congelamento.',
      'Once per fight, when health falls to 35% or less, the Orc refuses the order to fall: for 6 s he takes 35% less damage, deals 20% more damage and is immune to stun and freeze.',
      'Una vez por pelea, al caer al 35% de vida o menos, el Orco rechaza la orden de caer: durante 6 s recibe un 35% menos de daño, causa un 20% más y es inmune al aturdimiento y la congelación.',
      'Une fois par combat, quand la vie tombe à 35% ou moins, l’Orc refuse l’ordre de tomber : pendant 6 s il subit 35% de dégâts en moins, inflige 20% de plus et est immunisé à l’étourdissement et au gel.',
      '1戦に1回、体力が35%以下になるとオークは倒れろという命令を拒む。6秒間、受けるダメージ-35%、与えるダメージ+20%、気絶と凍結を無効化する。',
    ],
    usage: ['Automática, uma vez por luta.', 'Automatic, once per fight.', 'Automática, una vez por pelea.', 'Automatique, une fois par combat.', '自動発動、1戦に1回。'],
  },
};

SUPREMES.veredito_marcial = {
  id: 'veredito_marcial',
  characterId: 'soldier',
  icon: 'ab_sup_veredito_marcial',
  name: ['Veredito Marcial', 'Martial Verdict', 'Veredicto Marcial', 'Verdict Martial', '軍法の判決'],
  desc: [
    'Cada golpe bloqueado com o escudo soma 1 nos autos (máximo 3); levar um golpe sem bloquear tira 1. Com os autos cheios, o próximo golpe é o veredito: crítico garantido com +40% de dano crítico, atordoa o oponente por 1,2 s e devolve 15 de energia.',
    'Every hit blocked with the shield adds 1 to the case file (max 3); taking an unblocked hit removes 1. With the file full, the next hit is the verdict: a guaranteed critical with +40% critical damage that stuns the opponent for 1.2 s and refunds 15 energy.',
    'Cada golpe bloqueado con el escudo suma 1 a los autos (máximo 3); recibir un golpe sin bloquear quita 1. Con los autos llenos, el siguiente golpe es el veredicto: crítico garantizado con +40% de daño crítico, aturde al rival 1,2 s y devuelve 15 de energía.',
    'Chaque coup bloqué avec le bouclier ajoute 1 au dossier (max 3) ; subir un coup non bloqué en retire 1. Dossier plein, le coup suivant est le verdict : critique garanti avec +40% de dégâts critiques, étourdit l’adversaire 1,2 s et rend 15 d’énergie.',
    'シールドで攻撃を防ぐたびに調書が1増える（最大3）。防げずに攻撃を受けると1減る。調書が満タンの次の攻撃が判決となり、必ずクリティカル（クリティカルダメージ+40%）で相手を1.2秒気絶させ、エネルギー15回復。',
  ],
  usage: ['Automática, em toda luta (use o escudo para encher os autos).', 'Automatic, in every fight (use the shield to fill the file).', 'Automática, en toda pelea (usa el escudo para llenar los autos).', 'Automatique, à chaque combat (utilise le bouclier pour remplir le dossier).', '自動発動、全ての戦闘で有効（シールドで調書を満たす）。'],
};
SUPREMES.matilha_real = {
  id: 'matilha_real',
  characterId: 'dogking',
  icon: 'ab_sup_matilha_real',
  name: ['Chamado da Matilha', 'Call of the Pack', 'Llamado de la Manada', 'Appel de la Meute', '群れの呼び声'],
  desc: [
    'A matilha se reúne sozinha: 1 ponto por segundo de luta, até 10. Com a matilha pronta, o próximo golpe que acerta a chama: atordoa o oponente por 1 s, recupera 5% da vida máxima e dá +20% de dano por 4 s. Depois, a matilha recomeça do zero.',
    'The pack gathers by itself: 1 point per second of fighting, up to 10. With the pack ready, the next hit that lands calls it: stuns the opponent for 1 s, recovers 5% of max health and gives +20% damage for 4 s. Then the pack starts again from zero.',
    'La manada se reúne sola: 1 punto por segundo de pelea, hasta 10. Con la manada lista, el siguiente golpe que acierta la llama: aturde al rival 1 s, recupera el 5% de la vida máxima y da +20% de daño durante 4 s. Después, la manada vuelve a empezar de cero.',
    'La meute se rassemble toute seule : 1 point par seconde de combat, jusqu’à 10. Meute prête, le prochain coup qui touche l’appelle : étourdit l’adversaire 1 s, récupère 5% de la vie max et donne +20% de dégâts pendant 4 s. Puis la meute repart de zéro.',
    '群れは自然に集まる。戦闘中は毎秒1ポイント、最大10。群れが揃った次の命中攻撃で群れを呼び、相手を1秒気絶させ、最大体力の5%を回復し、4秒間ダメージ+20%。その後、群れはゼロから集まり直す。',
  ],
  usage: ['Automática, em toda luta (a matilha carrega com o tempo).', 'Automatic, in every fight (the pack charges over time).', 'Automática, en toda pelea (la manada se carga con el tiempo).', 'Automatique, à chaque combat (la meute se charge avec le temps).', '自動発動、全ての戦闘で有効（群れは時間で溜まる）。'],
};

SUPREMES.erupcao_do_posto = {
  id: 'erupcao_do_posto',
  characterId: 'tank',
  icon: 'ab_sup_erupcao',
  name: ["Erupção do Posto", "Post Eruption", "Erupción del Puesto", "Éruption du Poste", "持ち場の噴火"],
  desc: [
    "Cada golpe que o Tank recebe (bloqueado ou não) enche a brasa em 1 (máximo 6). Com a brasa cheia, o próximo golpe que acerta libera a erupção: queima o oponente por 4,5 s, limpa todos os efeitos ruins do Tank e reduz o dano sofrido em 30% por 4 s.",
    "Every hit Tank takes (blocked or not) adds 1 to the ember (max 6). With a full ember, the next hit that lands releases the eruption: it burns the opponent for 4.5 s, clears every bad effect from Tank and cuts the damage taken by 30% for 4 s.",
    "Cada golpe que recibe Tank (bloqueado o no) suma 1 a la brasa (máximo 6). Con la brasa llena, el siguiente golpe que acierta libera la erupción: quema al rival 4,5 s, limpia todos los efectos malos de Tank y reduce el daño recibido un 30% durante 4 s.",
    "Chaque coup que Tank reçoit (bloqué ou non) ajoute 1 à la braise (max 6). Braise pleine, le prochain coup qui touche libère l’éruption : l’adversaire brûle 4,5 s, tous les effets négatifs de Tank disparaissent et les dégâts subis baissent de 30% pendant 4 s.",
    "タンクが攻撃を受けるたび（防御しても）熾火が1増える（最大6）。満タンの次の命中攻撃で噴火が起き、相手を4.5秒燃やし、タンクの悪い状態をすべて消し、4秒間受けるダメージを30%減らす。",
  ],
  usage: ["Automática, em toda luta (aguente os golpes para encher a brasa).", "Automatic, in every fight (take the hits to fill the ember).", "Automática, en toda pelea (aguanta los golpes para llenar la brasa).", "Automatique, à chaque combat (encaisse les coups pour remplir la braise).", "自動発動、全ての戦闘で有効（攻撃を耐えて熾火を満たす）。"],
};
SUPREMES.sombra_sem_nome = {
  id: 'sombra_sem_nome',
  characterId: 'ninja',
  icon: 'ab_sup_sombra',
  name: ["Sombra Sem Nome", "Nameless Shadow", "Sombra Sin Nombre", "Ombre Sans Nom", "名もなき影"],
  desc: [
    "A sombra se forma sozinha: 1 ponto por segundo sem levar dano (máximo 5; levar um golpe sem bloquear zera). Com a sombra pronta, o próximo golpe que acerta é o furto: crítico garantido com +30% de dano crítico, rouba 20 de energia do oponente e deixa o Ninja com ela.",
    "The shadow forms by itself: 1 point per second without taking damage (max 5; taking an unblocked hit resets it). With the shadow ready, the next hit that lands is the theft: a guaranteed critical with +30% critical damage that steals 20 energy from the opponent and gives it to the Ninja.",
    "La sombra se forma sola: 1 punto por segundo sin recibir daño (máximo 5; recibir un golpe sin bloquear la reinicia). Con la sombra lista, el siguiente golpe que acierta es el hurto: crítico garantizado con +30% de daño crítico que roba 20 de energía al rival y se la da al Ninja.",
    "L’ombre se forme toute seule : 1 point par seconde sans subir de dégâts (max 5 ; un coup non bloqué remet à zéro). Ombre prête, le prochain coup qui touche est le vol : critique garanti avec +30% de dégâts critique, qui prend 20 d’énergie à l’adversaire et la donne au Ninja.",
    "影は自然に形になる。ダメージを受けない間は毎秒1ポイント（最大5。防げずに攻撃を受けるとリセット）。影が揃った次の命中攻撃が盗みとなり、必ずクリティカル（クリティカル倍率+30%）で、相手のエネルギーを20奪ってニンジャに与える。",
  ],
  usage: ["Automática, em toda luta (fique sem apanhar para formar a sombra).", "Automatic, in every fight (avoid damage to form the shadow).", "Automática, en toda pelea (evita el daño para formar la sombra).", "Automatique, à chaque combat (évite les dégâts pour former l’ombre).", "自動発動、全ての戦闘で有効（ダメージを避けて影を作る）。"],
};

SUPREMES.palavra_inteira = {
  id: 'palavra_inteira',
  characterId: 'mystic',
  icon: 'ab_sup_palavra',
  name: ["A Palavra Inteira", "The Whole Word", "La Palabra Entera", "Le Mot Entier", "完全なる言葉"],
  desc: [
    "Quando a Mente Aberta traz o Místico de volta, ele diz a Palavra inteira: revive com 25% da vida (em vez de 1), ganha 40 de energia e causa 35% mais dano por 5 s. Só acontece uma vez por luta.",
    "When Open Mind brings the Mystic back, he speaks the Whole Word: he revives with 25% health (instead of 1), gains 40 energy and deals 35% more damage for 5 s. It happens once per fight.",
    "Cuando Mente Abierta devuelve al Místico, dice la Palabra entera: revive con el 25% de la vida (en vez de 1), gana 40 de energía y hace un 35% más de daño durante 5 s. Solo ocurre una vez por pelea.",
    "Quand Esprit Ouvert ramène le Mystique, il dit le Mot entier : il revient avec 25% de vie (au lieu de 1), gagne 40 d’énergie et inflige 35% de dégâts en plus pendant 5 s. Une seule fois par combat.",
    "開かれた心でミスティックが蘇ると、完全なる言葉を唱える。体力1ではなく25%で復活し、エネルギーを40得て、5秒間与ダメージが35%増える。1戦に1回だけ。",
  ],
  usage: ["Automática, em toda luta (depende da Mente Aberta; uma vez por luta).", "Automatic, in every fight (depends on Open Mind; once per fight).", "Automática, en toda pelea (depende de Mente Abierta; una vez por pelea).", "Automatique, à chaque combat (dépend d’Esprit Ouvert ; une fois par combat).", "自動発動、全ての戦闘で有効（開かれた心に依存、1戦に1回）。"],
};
SUPREMES.replantio = {
  id: 'replantio',
  characterId: 'green_dragon',
  icon: 'ab_sup_replantio',
  name: ["O Replantio", "The Replanting", "El Replantío", "Le Repiquage", "植え直し"],
  desc: [
    "Cada golpe do Dragão Verde que acerta planta uma muda (máximo 5). Cada muda regenera 0,5 de vida por segundo. Levar um golpe sem bloquear arranca uma muda. Quem cuida do chão não perde a canção.",
    "Every Green Dragon hit that lands plants a sapling (max 5). Each sapling regenerates 0.5 health per second. Taking an unblocked hit uproots one. Whoever tends the ground never loses the song.",
    "Cada golpe del Dragón Verde que acierta planta un brote (máximo 5). Cada brote regenera 0,5 de vida por segundo. Recibir un golpe sin bloquear arranca uno. Quien cuida el suelo no pierde la canción.",
    "Chaque coup du Dragon Vert qui touche plante une pousse (max 5). Chaque pousse régénère 0,5 de vie par seconde. Un coup non bloqué en arrache une. Qui soigne le sol ne perd pas la chanson.",
    "ドラゴン・グリーンの攻撃が当たるたびに苗が1本植わる（最大5）。苗1本につき毎秒体力が0.5回復する。防げずに攻撃を受けると1本抜ける。大地を世話する者は歌を失わない。",
  ],
  usage: ["Automática, em toda luta (acerte e evite apanhar para manter as mudas).", "Automatic, in every fight (hit and avoid damage to keep the saplings).", "Automática, en toda pelea (acierta y evita el daño para mantener los brotes).", "Automatique, à chaque combat (touche et évite les dégâts pour garder les pousses).", "自動発動、全ての戦闘で有効（当てて被弾を避け、苗を保つ）。"],
};
SUPREMES.degelo_sereno = {
  id: 'degelo_sereno',
  characterId: 'ice_dragon',
  icon: 'ab_sup_degelo',
  name: ["Degelo Sereno", "Serene Thaw", "Deshielo Sereno", "Dégel Serein", "穏やかな雪解け"],
  desc: [
    "Cada golpe do Dragão de Gelo que acerta forma uma camada de gelo (máximo 4), e cada camada reduz o dano que ele sofre em 6%. Ao apanhar com 4 camadas, o casco derrete sem desfazer o dragão: cura 10% da vida máxima e limpa os efeitos ruins. Derreter não é desaparecer.",
    "Every Ice Dragon hit that lands forms a layer of ice (max 4), and each layer cuts the damage he takes by 6%. When hit with 4 layers, the shell melts without undoing the dragon: it heals 10% of max health and clears bad effects. Melting is not vanishing.",
    "Cada golpe del Dragón de Hielo que acierta forma una capa de hielo (máximo 4), y cada capa reduce un 6% el daño que recibe. Al recibir un golpe con 4 capas, la coraza se derrite sin deshacer al dragón: cura el 10% de la vida máxima y limpia los efectos malos. Derretirse no es desaparecer.",
    "Chaque coup du Dragon de Glace qui touche forme une couche de glace (max 4), et chaque couche réduit de 6% les dégâts qu’il subit. Touché avec 4 couches, la carapace fond sans défaire le dragon : il soigne 10% de sa vie max et efface les effets négatifs. Fondre n’est pas disparaître.",
    "氷のドラゴンの攻撃が当たるたびに氷の層が1枚できる（最大4）。層1枚につき受けるダメージが6%減る。4枚の状態で攻撃を受けると殻が溶け、ドラゴンは消えずに体力の10%を回復し、悪い状態を消す。溶けることは消えることではない。",
  ],
  usage: ["Automática, em toda luta (acerte para formar as camadas).", "Automatic, in every fight (hit to form the layers).", "Automática, en toda pelea (acierta para formar las capas).", "Automatique, à chaque combat (touche pour former les couches).", "自動発動、全ての戦闘で有効（当てて層を作る）。"],
};
SUPREMES.convite_aceito = {
  id: 'convite_aceito',
  characterId: 'shadow_dragon',
  icon: 'ab_sup_convite',
  name: ["Convite Aceito", "Invitation Accepted", "Invitación Aceptada", "Invitation Acceptée", "受け取った招待"],
  desc: [
    "Cada golpe do Dragão Sombrio que acerta acende uma lanterna (máximo 5). Com 5 lanternas, o próximo golpe que acerta convida o oponente à festa: cura o dragão em 10% da vida máxima, tira mais 4% da vida do oponente e 15 de energia. Levar um golpe sem bloquear apaga uma lanterna.",
    "Every Shadow Dragon hit that lands lights a lantern (max 5). With 5 lanterns, the next hit that lands invites the opponent to the party: it heals the dragon for 10% of max health, takes another 4% of the opponent’s health and 15 energy. Taking an unblocked hit puts out one lantern.",
    "Cada golpe del Dragón Sombrío que acierta enciende una linterna (máximo 5). Con 5 linternas, el siguiente golpe que acierta invita al rival a la fiesta: cura al dragón el 10% de la vida máxima, quita otro 4% de la vida del rival y 15 de energía. Recibir un golpe sin bloquear apaga una linterna.",
    "Chaque coup du Dragon des Ombres qui touche allume une lanterne (max 5). Avec 5 lanternes, le prochain coup qui touche invite l’adversaire à la fête : le dragon soigne 10% de sa vie max, l’adversaire perd encore 4% de sa vie et 15 d’énergie. Un coup non bloqué éteint une lanterne.",
    "影のドラゴンの攻撃が当たるたびに提灯が1つ灯る（最大5）。5つ灯った状態の次の命中攻撃で相手をパーティーに招き、ドラゴンは最大体力の10%を回復し、相手の体力をさらに4%とエネルギー15を奪う。防げずに攻撃を受けると提灯が1つ消える。",
  ],
  usage: ["Automática, em toda luta (acerte para acender as lanternas).", "Automatic, in every fight (hit to light the lanterns).", "Automática, en toda pelea (acierta para encender las linternas).", "Automatique, à chaque combat (touche pour allumer les lanternes).", "自動発動、全ての戦闘で有効（当てて提灯を灯す）。"],
};

SUPREMES.casa_perdeu = {
  id: 'casa_perdeu',
  characterId: 'troll_face',
  icon: 'ab_sup_casa',
  name: ["A Casa Perdeu", "The House Lost", "La Casa Perdió", "La Maison a Perdu", "胴元の負け"],
  desc: [
    "Cada golpe que o Troll Face leva sem bloquear vira uma ficha (máximo 4): o azar vira sorte. Com 4 fichas, o próximo golpe que acerta é o JACKPOT: crítico garantido com +50% de dano crítico e cura de 8% da vida máxima. A casa só perde quando quer.",
    "Every hit Troll Face takes unblocked turns into a chip (max 4): bad luck becomes good luck. With 4 chips, the next hit that lands is the JACKPOT: a guaranteed critical with +50% critical damage and an 8% max health heal. The house only loses when it wants to.",
    "Cada golpe que recibe el Troll Face sin bloquear se vuelve una ficha (máximo 4): la mala suerte se vuelve buena. Con 4 fichas, el siguiente golpe que acierta es el JACKPOT: crítico garantizado con +50% de daño crítico y cura del 8% de la vida máxima. La casa solo pierde cuando quiere.",
    "Chaque coup que Troll Face subit sans bloquer devient un jeton (max 4) : la malchance devient de la chance. Avec 4 jetons, le prochain coup qui touche est le JACKPOT : critique garanti avec +50% de dégâts critiques et soin de 8% de la vie max. La maison ne perd que quand elle le veut.",
    "トロールフェイスがガードできずに攻撃を受けるたびにチップが1枚増える（最大4）。不運が幸運に変わる。4枚そろうと、次に命中する攻撃がジャックポット：確定クリティカル（クリティカルダメージ+50%）で最大体力の8%を回復する。",
  ],
  usage: ["Automática, em toda luta (apanhe sem bloquear para juntar fichas).", "Automatic, in every fight (take unblocked hits to collect chips).", "Automática, en toda pelea (recibe golpes sin bloquear para juntar fichas).", "Automatique, à chaque combat (subissez des coups non bloqués pour amasser des jetons).", "自動発動、全ての戦闘で有効（ガードせずに攻撃を受けるとチップが貯まる）。"],
};
SUPREMES.soneca_do_seculo = {
  id: 'soneca_do_seculo',
  characterId: 'cara_tranquilo',
  icon: 'ab_sup_soneca',
  name: ["Soneca do Século", "Nap of the Century", "Siesta del Siglo", "Sieste du Siècle", "世紀の昼寝"],
  desc: [
    "A cada 2 s sem levar um golpe sem bloquear, o Cara Tranquilo soma 1 de calma (máximo 5). Levar um golpe sem bloquear zera a calma. Com 5 de calma, o próximo golpe que acerta faz SILÊNCIO: zera a energia do oponente e dá 20 de energia ao Cara Tranquilo.",
    "Every 2 s without taking an unblocked hit, Chill Guy gains 1 calm (max 5). Taking an unblocked hit resets the calm. With 5 calm, the next hit that lands makes SILENCE: it empties the opponent's energy and gives Chill Guy 20 energy.",
    "Cada 2 s sin recibir un golpe sin bloquear, el Cara Tranquilo suma 1 de calma (máximo 5). Recibir un golpe sin bloquear reinicia la calma. Con 5 de calma, el siguiente golpe que acierta hace SILENCIO: vacía la energía del rival y da 20 de energía al Cara Tranquilo.",
    "Toutes les 2 s sans subir de coup non bloqué, Cara Tranquilo gagne 1 de calme (max 5). Un coup non bloqué remet le calme à zéro. Avec 5 de calme, le prochain coup qui touche fait SILENCE : il vide l’énergie de l’adversaire et donne 20 d’énergie à Cara Tranquilo.",
    "ガードできない攻撃を受けずに2秒たつごとに、チルガイの静けさが1増える（最大5）。ガードせずに攻撃を受けると静けさはゼロに戻る。静けさが5になると、次に命中する攻撃が静寂となり、相手のエネルギーを空にしてチルガイに20のエネルギーを与える。",
  ],
  usage: ["Automática, em toda luta (evite apanhar sem bloquear para juntar calma).", "Automatic, in every fight (avoid unblocked hits to gather calm).", "Automática, en toda pelea (evita recibir golpes sin bloquear para juntar calma).", "Automatique, à chaque combat (évitez les coups non bloqués pour amasser du calme).", "自動発動、全ての戦闘で有効（ガードせずに攻撃を受けないようにして静けさを貯める）。"],
};

SUPREMES.tum_tum_sahur = {
  id: 'tum_tum_sahur',
  characterId: 'sahur',
  icon: 'ab_sup_tum',
  name: ["Tum, Tum, Tum, Sahur!", "Tum, Tum, Tum, Sahur!", "¡Tum, Tum, Tum, Sahur!", "Toum, Toum, Toum, Sahur !", "トン、トン、トン、サフール！"],
  desc: [
    "Cada golpe do Sahur que acerta marca uma batida do tambor (máximo 3; zera após 3 s sem acertar ou ao levar um golpe sem bloquear). Na 3ª batida, o próximo golpe que acerta solta o SAHUR!: tira mais 6% da vida do oponente e devolve 25 de energia. Quem mantém o ritmo, mantém a festa.",
    "Every Sahur hit that lands marks a drum beat (max 3; resets after 3 s without hitting or when you take an unblocked hit). On the 3rd beat, the next hit that lands lets out the SAHUR!: it takes another 6% of the opponent’s health and refunds 25 energy. Whoever keeps the rhythm keeps the party.",
    "Cada golpe del Sahur que acierta marca un golpe de tambor (máximo 3; se reinicia tras 3 s sin acertar o al recibir un golpe sin bloquear). En el 3.º, el siguiente golpe que acierta suelta el SAHUR!: quita otro 6% de la vida del rival y devuelve 25 de energía. Quien mantiene el ritmo, mantiene la fiesta.",
    "Chaque coup de Sahur qui touche marque une frappe de tambour (max 3 ; remise à zéro après 3 s sans toucher ou en subissant un coup non bloqué). À la 3e, le coup suivant qui touche lâche le SAHUR ! : l’adversaire perd encore 6% de sa vie et vous récupérez 25 d’énergie. Qui garde le rythme garde la fête.",
    "サフールの攻撃が当たるたびに太鼓の拍が1つ刻まれる（最大3。3秒間当てないか、ガードせずに攻撃を受けるとリセット）。3拍そろうと、次に命中する攻撃が「サフール！」を放ち、相手の体力をさらに6%奪ってエネルギー25を返す。リズムを保つ者が、宴を保つ。",
  ],
  usage: ["Automática, em toda luta (acerte em sequência para manter o ritmo).", "Automatic, in every fight (hit in sequence to keep the rhythm).", "Automática, en toda pelea (acierta en secuencia para mantener el ritmo).", "Automatique, à chaque combat (touchez à la suite pour garder le rythme).", "自動発動、全ての戦闘で有効（続けて当ててリズムを保つ）。"],
};
SUPREMES.peso_da_luz = {
  id: 'peso_da_luz',
  characterId: 'sahur_god',
  icon: 'ab_sup_peso',
  name: ["O Peso da Luz", "The Weight of Light", "El Peso de la Luz", "Le Poids de la Lumière", "光の重み"],
  desc: [
    "Uma vez por luta, ao cair a 30% de vida ou menos, a luz do Sahur God explode: cura 20% da vida máxima, limpa congelamento, atordoamento, queimadura e veneno, dá 1,2 s de imunidade e reduz em 20% o dano recebido por 6 s. A luz queima, mas também carrega.",
    "Once per fight, when health falls to 30% or less, Sahur God’s light bursts: it heals 20% of max health, clears freeze, stun, burn and poison, grants 1.2 s of immunity and cuts damage taken by 20% for 6 s. The light burns, but it also carries.",
    "Una vez por pelea, al caer al 30% de vida o menos, la luz del Sahur God estalla: cura el 20% de la vida máxima, limpia congelación, aturdimiento, quemadura y veneno, da 1,2 s de inmunidad y reduce un 20% el daño recibido durante 6 s. La luz quema, pero también carga.",
    "Une fois par combat, quand la vie tombe à 30% ou moins, la lumière de Sahur God explose : elle soigne 20% de la vie max, efface gel, étourdissement, brûlure et poison, donne 1,2 s d’immunité et réduit de 20% les dégâts subis pendant 6 s. La lumière brûle, mais elle porte aussi.",
    "1戦に1回、体力が30%以下になると、サフール・ゴッドの光が弾ける。最大体力の20%を回復し、凍結・気絶・火傷・毒を消し、1.2秒の無敵と6秒間の被ダメージ20%減を得る。光は燃やすが、背負ってもくれる。",
  ],
  usage: ["Automática, uma vez por luta (dispara sozinha ao cair a 30% de vida).", "Automatic, once per fight (triggers by itself at 30% health).", "Automática, una vez por pelea (se dispara sola al caer al 30% de vida).", "Automatique, une fois par combat (se déclenche seule à 30% de vie).", "自動発動、1戦に1回（体力30%で自動的に発動）。"],
};

SUPREMES.tsunami_real = {
  id: 'tsunami_real',
  characterId: 'poseidon',
  icon: 'ab_sup_tsunami',
  name: ["Corrente Negra", "Black Current", "Corriente Negra", "Courant Noir", "黒潮の奔流"],
  desc: [
    "A maré do Kuroshio sobe sozinha: uma onda a cada 7 s, até 3 ondas, durante toda a luta. Com 3 ondas, o próximo golpe que acerta solta o Tsunami: tira mais 10% da vida do oponente, o atordoa por 1,5 s e a maré recomeça do zero. Quem luta contra o ninja dos mares precisa lembrar que a maré sempre volta, e que ela não faz barulho.",
    "Kuroshio’s tide rises by itself: one wave every 7 s, up to 3 waves, for the whole fight. With 3 waves, the next hit that lands unleashes the Tsunami: it takes another 10% of the opponent’s health, stuns them for 1.5 s and the tide starts over. Whoever fights the ninja of the seas must remember the tide always returns, and it makes no sound.",
    "La marea de Kuroshio sube sola: una ola cada 7 s, hasta 3 olas, durante toda la pelea. Con 3 olas, el siguiente golpe que acierta desata el Tsunami: quita otro 10% de la vida del rival, lo aturde 1,5 s y la marea empieza de cero. Quien pelea contra el ninja de los mares debe recordar que la marea siempre vuelve, y no hace ruido.",
    "La marée de Kuroshio monte toute seule : une vague toutes les 7 s, jusqu’à 3 vagues, pendant tout le combat. Avec 3 vagues, le coup suivant qui touche déchaîne le Tsunami : l’adversaire perd encore 10% de sa vie, il est étourdi 1,5 s et la marée repart de zéro. Qui affronte le ninja des mers doit se rappeler que la marée revient toujours, sans un bruit.",
    "クロシオの潮は自然に満ちる。7秒ごとに波が1つ、最大3つまで、戦闘中ずっと。波が3つになると、次に命中する攻撃が大津波を放つ。相手の体力をさらに10%削り、1.5秒気絶させ、潮は最初からやり直しになる。海の忍と戦う者は、潮は必ず戻り、音もなく満ちると覚えておくがいい。",
  ],
  usage: ["Automática, em toda luta (a maré sobe com o tempo; basta acertar o golpe com 3 ondas).", "Automatic, in every fight (the tide rises with time; just land a hit with 3 waves).", "Automática, en toda pelea (la marea sube con el tiempo; basta acertar un golpe con 3 olas).", "Automatique, à chaque combat (la marée monte avec le temps ; il suffit de toucher avec 3 vagues).", "自動発動、毎戦（潮は時間で満ちる。波が3つのときに命中させるだけ）。"],
};
SUPREMES.coroa_de_brasa = {
  id: 'coroa_de_brasa',
  characterId: 'sahur_evil',
  icon: 'ab_sup_coroa',
  name: ["Coroa de Brasa", "Crown of Embers", "Corona de Brasa", "Couronne de Braise", "燠火の王冠"],
  desc: [
    "Cada golpe do Sahur Evil que acerta um oponente queimando acende um espinho da coroa (máximo 4; zera após 4 s sem acender). Com 4 espinhos, o próximo golpe que acerta decreta: tira mais 7% da vida do oponente, reacende a queimadura por 5 s e devolve 20 de energia. A Brasa no Calor acende o fogo; a coroa cobra o preço.",
    "Every Sahur Evil hit that lands on a burning opponent lights a spike on the crown (max 4; resets after 4 s without lighting one). With 4 spikes, the next hit that lands decrees: it takes another 7% of the opponent’s health, relights the burn for 5 s and refunds 20 energy. Ember in the Heat lights the fire; the crown collects the price.",
    "Cada golpe del Sahur Evil que acierta a un rival en llamas enciende una púa de la corona (máximo 4; se reinicia tras 4 s sin encender). Con 4 púas, el siguiente golpe que acierta decreta: quita otro 7% de la vida del rival, reenciende la quemadura 5 s y devuelve 20 de energía. La Brasa en el Calor enciende el fuego; la corona cobra el precio.",
    "Chaque coup de Sahur Evil qui touche un adversaire en train de brûler allume une pointe de la couronne (max 4 ; remise à zéro après 4 s sans en allumer). Avec 4 pointes, le coup suivant qui touche décrète : l’adversaire perd encore 7% de sa vie, la brûlure se rallume 5 s et 20 d’énergie sont rendus. La Braise dans la Chaleur allume le feu ; la couronne en réclame le prix.",
    "燃えている相手に攻撃が当たるたびに、冠のトゲが1つ灯る（最大4。4秒間灯さないとリセット）。トゲが4つになると、次に命中する攻撃が勅令を下す。相手の体力をさらに7%削り、火傷を5秒間つけ直し、エネルギー20を返す。熱の燠火が火をつけ、冠が代償を取り立てる。",
  ],
  usage: ["Automática, em toda luta (mantenha o oponente queimando e acerte em sequência).", "Automatic, in every fight (keep the opponent burning and hit in sequence).", "Automática, en toda pelea (mantén al rival en llamas y acierta en secuencia).", "Automatique, à chaque combat (garde l’adversaire en feu et enchaîne les coups).", "自動発動、毎戦（相手を燃やし続けて連続で当てる）。"],
};
SUPREMES.torcida_da_praca = {
  id: 'torcida_da_praca',
  characterId: 'dogge',
  icon: 'ab_sup_torcida',
  name: ["Torcida da Praça", "Plaza Crowd", "Hinchada de la Plaza", "Foule de la Place", "広場の声援"],
  desc: [
    "Cada golpe que o Dogge leva sem bloquear faz a torcida da praça gritar (máximo 4). Com 4 gritos, o próximo golpe que acerta traz a praça inteira junto: cura 8% da vida máxima e devolve 20 de energia. Quanto mais o Dogge apanha, mais a torcida empurra.",
    "Every hit Dogge takes without blocking makes the plaza crowd cheer (max 4). With 4 cheers, the next hit that lands brings the whole plaza along: it heals 8% of max health and refunds 20 energy. The more Dogge gets hit, the harder the crowd pushes.",
    "Cada golpe que Dogge recibe sin bloquear hace gritar a la hinchada de la plaza (máximo 4). Con 4 gritos, el siguiente golpe que acierta trae a toda la plaza: cura el 8% de la vida máxima y devuelve 20 de energía. Cuanto más golpean a Dogge, más empuja la hinchada.",
    "Chaque coup que Dogge subit sans bloquer fait crier la foule de la place (max 4). Avec 4 cris, le coup suivant qui touche amène toute la place : il soigne 8% de la vie max et rend 20 d’énergie. Plus Dogge encaisse, plus la foule le pousse.",
    "ガードせずに攻撃を受けるたびに広場の観衆が歓声を上げる（最大4）。歓声が4回たまると、次に命中する攻撃が広場全体を連れてくる。最大体力の8%を回復し、エネルギー20を返す。殴られるほど、観衆が背中を押す。",
  ],
  usage: ["Automática, em toda luta (aguente os golpes para juntar a torcida e acerte).", "Automatic, in every fight (take the hits to gather the crowd, then land one).", "Automática, en toda pelea (aguanta los golpes para juntar la hinchada y acierta uno).", "Automatique, à chaque combat (encaisse pour réunir la foule, puis touche).", "自動発動、毎戦（攻撃に耐えて観衆を集め、1発当てる）。"],
};

export function newSupremeState(): SupremeState {
  return { stacks: 0, idleMs: 0, activeMs: 0, used: false };
}

/** Liga a suprema ao lutador. Idempotente: aplicar de novo (recarregar, trocar de tela) não duplica nem reinicia nada. */
export function attachSupreme(f: Fighter, id: string): boolean {
  if (!SUPREMES[id] || f.supremeId === id) return false;
  f.supremeId = id;
  f.supreme = newSupremeState();
  return true;
}

export interface BeforeHit {
  critBonus: number;
  critMultBonus: number;
  forceCrit: boolean;
}
const NONE: BeforeHit = { critBonus: 0, critMultBonus: 0, forceCrit: false };

export function supremeBeforeHit(attacker: Fighter, defender: Fighter): BeforeHit {
  if (attacker.supremeId === 'veredito_marcial' && attacker.supreme) {
    const ready = attacker.supreme.stacks >= VEREDITO_MAX;
    return ready ? { critBonus: 0, critMultBonus: VEREDITO_CRIT_MULT_BONUS, forceCrit: true } : NONE;
  }
  if (attacker.supremeId === 'sombra_sem_nome' && attacker.supreme) {
    return attacker.supreme.stacks >= SOMBRA_MAX ? { critBonus: 0, critMultBonus: SOMBRA_CRIT_MULT_BONUS, forceCrit: true } : NONE;
  }
  if (attacker.supremeId === 'casa_perdeu' && attacker.supreme) {
    return attacker.supreme.stacks >= CASA_MAX ? { critBonus: 0, critMultBonus: CASA_CRIT_MULT_BONUS, forceCrit: true } : NONE;
  }
  if (attacker.supremeId !== 'trofeu_revanche' || !attacker.supreme) return NONE;
  const full = attacker.supreme.stacks >= TROFEU_MAX_STACKS;
  const behind = attacker.health / attacker.maxHealth < defender.health / defender.maxHealth;
  return { critBonus: behind ? TROFEU_COMEBACK_CRIT : 0, critMultBonus: full ? TROFEU_CRIT_MULT_BONUS : 0, forceCrit: full };
}

export interface AfterHit {
  dealt: number;
  blocked: boolean;
  /** O golpe usou o crítico garantido do combo cheio. */
  forced: boolean;
  /** Quem apanhou (o veredito e a matilha atordoam o oponente). */
  defender?: Fighter;
}

export function supremeAfterHit(attacker: Fighter, info: AfterHit): SupremeEvent[] {
  const st = attacker.supreme;
  if (attacker.supremeId === 'veredito_marcial' && st) {
    if (!info.forced) return [];
    st.stacks = 0;
    attacker.gainEnergy(VEREDITO_ENERGY_REFUND);
    if (info.defender && !info.blocked && !info.defender.isKO) info.defender.applyStatus('stun', VEREDITO_STUN_MS);
    return [{ key: 'sup_veredito_hit', color: '255,200,80', sfx: 'hit_heavy', banner: true }];
  }
  if (attacker.supremeId === 'matilha_real' && st) {
    if (st.stacks < MATILHA_MAX || info.blocked || info.dealt <= 0) return [];
    st.stacks = 0;
    st.idleMs = 0;
    st.activeMs = MATILHA_BUFF_MS;
    attacker.tempDamageMult = MATILHA_DAMAGE_MULT;
    if (!attacker.isKO) attacker.health = Math.min(attacker.maxHealth, attacker.health + attacker.maxHealth * MATILHA_HEAL_PCT);
    if (info.defender && !info.defender.isKO) info.defender.applyStatus('stun', MATILHA_STUN_MS);
    return [{ key: 'sup_matilha_hit', color: '255,170,60', sfx: 'levelup', banner: true }];
  }
  if (attacker.supremeId === 'erupcao_do_posto' && st) {
    if (st.stacks < ERUPCAO_MAX || info.blocked || info.dealt <= 0) return [];
    st.stacks = 0;
    st.activeMs = ERUPCAO_BUFF_MS;
    attacker.tempTakenMult = ERUPCAO_TAKEN_MULT;
    attacker.status = { ...attacker.status, stun: 0, freeze: 0, burn: 0, poison: 0 };
    if (info.defender && !info.defender.isKO) info.defender.applyStatus('burn', ERUPCAO_BURN_MS);
    return [{ key: 'sup_erupcao_hit', color: '255,110,40', sfx: 'hit_heavy', banner: true }];
  }
  if (attacker.supremeId === 'replantio' && st) {
    if (info.blocked || info.dealt <= 0 || st.stacks >= REPLANTIO_MAX) return [];
    st.stacks += 1;
    if (st.stacks === REPLANTIO_MAX) return [{ key: 'sup_replantio_ready', color: '110,200,90', sfx: 'charge', banner: true }];
    return [];
  }
  if (attacker.supremeId === 'degelo_sereno' && st) {
    if (info.blocked || info.dealt <= 0 || st.stacks >= DEGELO_MAX) return [];
    st.stacks += 1;
    attacker.tempTakenMult = 1 - st.stacks * DEGELO_TAKEN_PER_LAYER;
    if (st.stacks === DEGELO_MAX) return [{ key: 'sup_degelo_ready', color: '150,210,255', sfx: 'charge', banner: true }];
    return [];
  }
  if (attacker.supremeId === 'convite_aceito' && st) {
    if (info.blocked || info.dealt <= 0) return [];
    if (st.stacks < CONVITE_MAX) {
      st.stacks += 1;
      if (st.stacks === CONVITE_MAX) return [{ key: 'sup_convite_ready', color: '220,160,255', sfx: 'charge', banner: true }];
      return [];
    }
    st.stacks = 0;
    if (!attacker.isKO) attacker.health = Math.min(attacker.maxHealth, attacker.health + attacker.maxHealth * CONVITE_HEAL_PCT);
    const d = info.defender;
    if (d && !d.isKO) {
      d.health = Math.max(1, d.health - d.maxHealth * CONVITE_DRAIN_PCT);
      d.energy = Math.max(0, d.energy - CONVITE_ENERGY);
    }
    return [{ key: 'sup_convite_hit', color: '210,140,255', sfx: 'levelup', banner: true }];
  }
  if (attacker.supremeId === 'casa_perdeu' && st) {
    if (!info.forced) return [];
    st.stacks = 0;
    if (!attacker.isKO && info.dealt > 0) attacker.health = Math.min(attacker.maxHealth, attacker.health + attacker.maxHealth * CASA_HEAL_PCT);
    return [{ key: 'sup_casa_hit', color: '255,215,80', sfx: 'levelup', banner: true }];
  }
  if (attacker.supremeId === 'soneca_do_seculo' && st) {
    if (st.stacks < SONECA_MAX || info.blocked || info.dealt <= 0) return [];
    st.stacks = 0;
    st.idleMs = 0;
    attacker.gainEnergy(SONECA_ENERGY);
    if (info.defender && !info.defender.isKO) info.defender.energy = 0;
    return [{ key: 'sup_soneca_hit', color: '255,190,120', sfx: 'levelup', banner: true }];
  }
  if (attacker.supremeId === 'tum_tum_sahur' && st) {
    if (info.blocked || info.dealt <= 0) return [];
    st.idleMs = 0;
    if (st.stacks < TUM_MAX) {
      st.stacks += 1;
      if (st.stacks === TUM_MAX) return [{ key: 'sup_tum_ready', color: '255,160,40', sfx: 'charge', banner: true }];
      return [];
    }
    st.stacks = 0;
    attacker.gainEnergy(TUM_ENERGY);
    const d = info.defender;
    if (d && !d.isKO) d.health = Math.max(1, d.health - d.maxHealth * TUM_DRAIN_PCT);
    return [{ key: 'sup_tum_hit', color: '255,150,30', sfx: 'hit_heavy', banner: true }];
  }
  if (attacker.supremeId === 'coroa_de_brasa' && st) {
    if (info.blocked || info.dealt <= 0) return [];
    const d = info.defender;
    if (st.stacks >= COROA_MAX) {
      st.stacks = 0;
      st.idleMs = 0;
      attacker.gainEnergy(COROA_ENERGY);
      if (d && !d.isKO) {
        d.health = Math.max(1, d.health - d.maxHealth * COROA_DRAIN_PCT);
        d.applyStatus('burn', COROA_BURN_MS);
      }
      return [{ key: 'sup_coroa_hit', color: '255,120,30', sfx: 'hit_heavy', banner: true }];
    }
    if (d && (d.status.burn ?? 0) > 0) {
      st.stacks += 1;
      st.idleMs = 0;
      if (st.stacks === COROA_MAX) return [{ key: 'sup_coroa_ready', color: '255,140,40', sfx: 'charge', banner: true }];
    }
    return [];
  }
  if (attacker.supremeId === 'tsunami_real' && st) {
    if (info.blocked || info.dealt <= 0 || st.stacks < TSUNAMI_MAX) return [];
    st.stacks = 0;
    st.idleMs = 0;
    const d = info.defender;
    if (d && !d.isKO) {
      d.health = Math.max(1, d.health - d.maxHealth * TSUNAMI_DRAIN_PCT);
      d.applyStatus('stun', TSUNAMI_STUN_MS);
    }
    return [{ key: 'sup_tsunami_hit', color: '70,170,255', sfx: 'hit_heavy', banner: true }];
  }
  if (attacker.supremeId === 'torcida_da_praca' && st) {
    if (info.blocked || info.dealt <= 0 || st.stacks < TORCIDA_MAX) return [];
    st.stacks = 0;
    attacker.health = Math.min(attacker.maxHealth, attacker.health + attacker.maxHealth * TORCIDA_HEAL_PCT);
    attacker.gainEnergy(TORCIDA_ENERGY);
    return [{ key: 'sup_torcida_hit', color: '255,210,90', sfx: 'levelup', banner: true }];
  }
  if (attacker.supremeId === 'sombra_sem_nome' && st) {
    if (!info.forced) return [];
    st.stacks = 0;
    st.idleMs = 0;
    if (info.defender && !info.defender.isKO) {
      const stolen = Math.min(SOMBRA_STEAL_ENERGY, info.defender.energy);
      info.defender.energy = Math.max(0, info.defender.energy - stolen);
      attacker.gainEnergy(stolen);
    }
    return [{ key: 'sup_sombra_hit', color: '150,100,220', sfx: 'hit_heavy', banner: true }];
  }
  if (attacker.supremeId !== 'trofeu_revanche' || !st) return [];
  if (info.forced) {
    st.stacks = 0;
    st.idleMs = 0;
    attacker.gainEnergy(TROFEU_ENERGY_REFUND);
    return [{ key: 'sup_trofeu_hit', color: '255,210,60', sfx: 'hit_heavy', banner: true }];
  }
  if (info.blocked || info.dealt <= 0) return [];
  st.idleMs = 0;
  if (st.stacks < TROFEU_MAX_STACKS) {
    st.stacks += 1;
    if (st.stacks === TROFEU_MAX_STACKS) return [{ key: 'sup_trofeu_ready', color: '255,150,40', sfx: 'charge', banner: true }];
  }
  return [];
}

export function supremeAfterDamaged(defender: Fighter, info: { dealt: number; blocked: boolean }): SupremeEvent[] {
  const st = defender.supreme;
  if (!st) return [];
  if (defender.supremeId === 'veredito_marcial') {
    if (info.blocked) {
      if (st.stacks < VEREDITO_MAX) {
        st.stacks += 1;
        if (st.stacks === VEREDITO_MAX) return [{ key: 'sup_veredito_ready', color: '255,220,120', sfx: 'charge', banner: true }];
      }
    } else if (info.dealt > 0 && st.stacks > 0) {
      st.stacks -= 1;
    }
    return [];
  }
  if (defender.supremeId === 'erupcao_do_posto') {
    if ((info.blocked || info.dealt > 0) && st.stacks < ERUPCAO_MAX) {
      st.stacks += 1;
      if (st.stacks === ERUPCAO_MAX) return [{ key: 'sup_erupcao_ready', color: '255,140,50', sfx: 'charge', banner: true }];
    }
    return [];
  }
  if (defender.supremeId === 'palavra_inteira') {
    // A Mente Aberta acabou de trazer o Místico de volta: health 1, imune por um instante, ainda de pé.
    if (!st.used && !defender.isKO && defender.health <= 1 && defender.invulnTimer > 0) {
      st.used = true;
      st.activeMs = PALAVRA_BUFF_MS;
      defender.health = Math.min(defender.maxHealth, Math.max(defender.health, defender.maxHealth * PALAVRA_HEAL_PCT));
      defender.gainEnergy(PALAVRA_ENERGY);
      defender.tempDamageMult = PALAVRA_DAMAGE_MULT;
      return [{ key: 'sup_palavra_hit', color: '190,150,255', sfx: 'levelup', banner: true }];
    }
    return [];
  }
  if (defender.supremeId === 'replantio') {
    if (!info.blocked && info.dealt > 0 && st.stacks > 0) st.stacks -= 1;
    return [];
  }
  if (defender.supremeId === 'degelo_sereno') {
    if (st.stacks >= DEGELO_MAX && !info.blocked && info.dealt > 0 && !defender.isKO) {
      st.stacks = 0;
      defender.tempTakenMult = 1;
      defender.health = Math.min(defender.maxHealth, defender.health + defender.maxHealth * DEGELO_HEAL_PCT);
      defender.status = { ...defender.status, stun: 0, freeze: 0, burn: 0, poison: 0 };
      return [{ key: 'sup_degelo_hit', color: '170,225,255', sfx: 'levelup', banner: true }];
    }
    return [];
  }
  if (defender.supremeId === 'convite_aceito') {
    if (!info.blocked && info.dealt > 0 && st.stacks > 0) st.stacks -= 1;
    return [];
  }
  if (defender.supremeId === 'casa_perdeu') {
    if (!info.blocked && info.dealt > 0 && st.stacks < CASA_MAX) {
      st.stacks += 1;
      if (st.stacks === CASA_MAX) return [{ key: 'sup_casa_ready', color: '255,225,110', sfx: 'charge', banner: true }];
    }
    return [];
  }
  if (defender.supremeId === 'tum_tum_sahur') {
    if (!info.blocked && info.dealt > 0) {
      st.stacks = 0;
      st.idleMs = 0;
    }
    return [];
  }
  if (defender.supremeId === 'torcida_da_praca') {
    if (!info.blocked && info.dealt > 0 && st.stacks < TORCIDA_MAX) {
      st.stacks += 1;
      if (st.stacks === TORCIDA_MAX) return [{ key: 'sup_torcida_ready', color: '255,225,120', sfx: 'charge', banner: true }];
    }
    return [];
  }
  if (defender.supremeId === 'peso_da_luz') {
    if (!st.used && !defender.isKO && defender.health > 0 && defender.health <= defender.maxHealth * PESO_TRIGGER_HP) {
      st.used = true;
      st.activeMs = PESO_DURATION_MS;
      defender.health = Math.min(defender.maxHealth, defender.health + defender.maxHealth * PESO_HEAL_PCT);
      defender.status = { ...defender.status, stun: 0, freeze: 0, burn: 0, poison: 0 };
      defender.invulnTimer = Math.max(defender.invulnTimer, PESO_INVULN_MS);
      defender.tempTakenMult = PESO_TAKEN_MULT;
      return [{ key: 'sup_peso_hit', color: '255,235,150', sfx: 'levelup', banner: true }];
    }
    return [];
  }
  if (defender.supremeId === 'soneca_do_seculo') {
    if (!info.blocked && info.dealt > 0) {
      st.stacks = 0;
      st.idleMs = 0;
    }
    return [];
  }
  if (defender.supremeId === 'sombra_sem_nome') {
    if (!info.blocked && info.dealt > 0) {
      st.stacks = 0;
      st.idleMs = 0;
    }
    return [];
  }
  if (defender.supremeId === 'trofeu_revanche') {
    if (!info.blocked && info.dealt > 0) {
      st.stacks = 0;
      st.idleMs = 0;
    }
    return [];
  }
  if (defender.supremeId === 'ordem_recusada') {
    if (!st.used && !defender.isKO && defender.health > 0 && defender.health <= defender.maxHealth * ORDEM_TRIGGER_HP) {
      st.used = true;
      st.activeMs = ORDEM_DURATION_MS;
      defender.tempTakenMult = ORDEM_TAKEN_MULT;
      defender.tempDamageMult = ORDEM_DAMAGE_MULT;
      defender.statusGuardMs = ORDEM_DURATION_MS;
      defender.status = { ...defender.status, stun: 0, freeze: 0 };
      return [{ key: 'sup_ordem_on', color: '120,230,90', sfx: 'levelup', banner: true }];
    }
  }
  return [];
}

export function tickSupreme(f: Fighter, dtMs: number): SupremeEvent[] {
  const st = f.supreme;
  if (!st) return [];
  if (f.supremeId === 'trofeu_revanche' && st.stacks > 0 && st.stacks < TROFEU_MAX_STACKS) {
    st.idleMs += dtMs;
    if (st.idleMs >= TROFEU_WINDOW_MS) {
      st.stacks = 0;
      st.idleMs = 0;
    }
  }
  if (f.supremeId === 'matilha_real') {
    if (st.stacks < MATILHA_MAX) {
      st.idleMs += dtMs;
      while (st.idleMs >= 1000 && st.stacks < MATILHA_MAX) {
        st.idleMs -= 1000;
        st.stacks += 1;
      }
      if (st.stacks >= MATILHA_MAX) st.idleMs = 0;
    }
    if (st.activeMs > 0) {
      st.activeMs = Math.max(0, st.activeMs - dtMs);
      if (st.activeMs <= 0) f.tempDamageMult = 1;
    }
  }
  if (f.supremeId === 'palavra_inteira' && st.activeMs > 0) {
    st.activeMs = Math.max(0, st.activeMs - dtMs);
    if (st.activeMs <= 0) f.tempDamageMult = 1;
  }
  if (f.supremeId === 'degelo_sereno') f.tempTakenMult = 1 - st.stacks * DEGELO_TAKEN_PER_LAYER;
  if (f.supremeId === 'replantio') {
    if (st.base === undefined) st.base = f.regenPerSec;
    f.regenPerSec = st.base + st.stacks * REPLANTIO_REGEN_PER_STACK;
  }
  if (f.supremeId === 'sombra_sem_nome' && st.stacks < SOMBRA_MAX) {
    st.idleMs += dtMs;
    while (st.idleMs >= 1000 && st.stacks < SOMBRA_MAX) {
      st.idleMs -= 1000;
      st.stacks += 1;
      if (st.stacks >= SOMBRA_MAX) {
        st.idleMs = 0;
        return [{ key: 'sup_sombra_ready', color: '170,120,240', sfx: 'charge', banner: true }];
      }
    }
  }
  if (f.supremeId === 'soneca_do_seculo' && st.stacks < SONECA_MAX) {
    st.idleMs += dtMs;
    while (st.idleMs >= SONECA_STEP_MS && st.stacks < SONECA_MAX) {
      st.idleMs -= SONECA_STEP_MS;
      st.stacks += 1;
      if (st.stacks >= SONECA_MAX) {
        st.idleMs = 0;
        return [{ key: 'sup_soneca_ready', color: '255,200,130', sfx: 'charge', banner: true }];
      }
    }
  }
  if (f.supremeId === 'erupcao_do_posto' && st.activeMs > 0) {
    st.activeMs = Math.max(0, st.activeMs - dtMs);
    if (st.activeMs <= 0) f.tempTakenMult = 1;
  }
  if (f.supremeId === 'peso_da_luz' && st.activeMs > 0) {
    st.activeMs = Math.max(0, st.activeMs - dtMs);
    if (st.activeMs <= 0) f.tempTakenMult = 1;
  }
  if (f.supremeId === 'tum_tum_sahur' && st.stacks > 0 && st.stacks < TUM_MAX) {
    st.idleMs += dtMs;
    if (st.idleMs >= TUM_WINDOW_MS) {
      st.stacks = 0;
      st.idleMs = 0;
    }
  }
  if (f.supremeId === 'tsunami_real' && st.stacks < TSUNAMI_MAX) {
    st.idleMs += dtMs;
    while (st.idleMs >= TSUNAMI_WAVE_MS && st.stacks < TSUNAMI_MAX) {
      st.idleMs -= TSUNAMI_WAVE_MS;
      st.stacks += 1;
      if (st.stacks === TSUNAMI_MAX) {
        st.idleMs = 0;
        return [{ key: 'sup_tsunami_ready', color: '90,190,255', sfx: 'charge', banner: true }];
      }
    }
  }
  if (f.supremeId === 'coroa_de_brasa' && st.stacks > 0 && st.stacks < COROA_MAX) {
    st.idleMs += dtMs;
    if (st.idleMs >= COROA_WINDOW_MS) {
      st.stacks = 0;
      st.idleMs = 0;
    }
  }
  if (f.supremeId === 'ordem_recusada' && st.activeMs > 0) {
    st.activeMs = Math.max(0, st.activeMs - dtMs);
    f.statusGuardMs = st.activeMs;
    if (st.activeMs <= 0) endOrdem(f);
  }
  return [];
}

function endOrdem(f: Fighter) {
  f.tempTakenMult = 1;
  f.tempDamageMult = 1;
  f.statusGuardMs = 0;
}

/** Novo round: o combo zera e o estado temporário acaba; o "já usou" da Ordem Recusada vale para a luta inteira. */
export function resetSupremeForRound(f: Fighter) {
  const st = f.supreme;
  if (!st) return;
  st.stacks = 0;
  st.idleMs = 0;
  st.activeMs = 0;
  if (f.supremeId === 'degelo_sereno') f.tempTakenMult = 1;
  endOrdem(f);
}

/** Texto curto do estado atual para a interface da luta (ex.: "COMBO 3/5"), ou null. */
export function supremeHudStacks(f: Fighter): { current: number; max: number; key: string } | null {
  if (!f.supreme) return null;
  if (f.supremeId === 'trofeu_revanche') return { current: f.supreme.stacks, max: TROFEU_MAX_STACKS, key: 'sup_trofeu_hud' };
  if (f.supremeId === 'veredito_marcial') return { current: f.supreme.stacks, max: VEREDITO_MAX, key: 'sup_veredito_hud' };
  if (f.supremeId === 'palavra_inteira') return { current: f.supreme.used ? 0 : 1, max: 1, key: 'sup_palavra_hud' };
  if (f.supremeId === 'replantio') return { current: f.supreme.stacks, max: REPLANTIO_MAX, key: 'sup_replantio_hud' };
  if (f.supremeId === 'degelo_sereno') return { current: f.supreme.stacks, max: DEGELO_MAX, key: 'sup_degelo_hud' };
  if (f.supremeId === 'convite_aceito') return { current: f.supreme.stacks, max: CONVITE_MAX, key: 'sup_convite_hud' };
  if (f.supremeId === 'casa_perdeu') return { current: f.supreme.stacks, max: CASA_MAX, key: 'sup_casa_hud' };
  if (f.supremeId === 'soneca_do_seculo') return { current: f.supreme.stacks, max: SONECA_MAX, key: 'sup_soneca_hud' };
  if (f.supremeId === 'tum_tum_sahur') return { current: f.supreme.stacks, max: TUM_MAX, key: 'sup_tum_hud' };
  if (f.supremeId === 'tsunami_real') return { current: f.supreme.stacks, max: TSUNAMI_MAX, key: 'sup_tsunami_hud' };
  if (f.supremeId === 'coroa_de_brasa') return { current: f.supreme.stacks, max: COROA_MAX, key: 'sup_coroa_hud' };
  if (f.supremeId === 'torcida_da_praca') return { current: f.supreme.stacks, max: TORCIDA_MAX, key: 'sup_torcida_hud' };
  if (f.supremeId === 'peso_da_luz') return { current: f.supreme.used ? 0 : 1, max: 1, key: 'sup_peso_hud' };
  if (f.supremeId === 'erupcao_do_posto') return { current: f.supreme.stacks, max: ERUPCAO_MAX, key: 'sup_erupcao_hud' };
  if (f.supremeId === 'sombra_sem_nome') return { current: f.supreme.stacks, max: SOMBRA_MAX, key: 'sup_sombra_hud' };
  if (f.supremeId === 'matilha_real') return { current: f.supreme.stacks, max: MATILHA_MAX, key: 'sup_matilha_hud' };
  return null;
}
