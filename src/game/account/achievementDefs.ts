/**
 * CONQUISTAS do jogo. Arquivo PURO e declarativo: para criar uma nova, basta acrescentar UMA linha em ACHIEVEMENTS
 * (id único, raridade, título e descrição em pt/en, condição). Não há código de verificação por conquista:
 * a condição lê os contadores/conjuntos que a conta guarda (accountCore.ts) e é reavaliada a cada evento do jogo.
 *
 * Ícones: cada conquista tem a sua própria pixel-art 16x16 em assets/achievements/<id>.png (feitas por
 * tools/make_achievement_icons.py, que confere que existe UMA imagem para cada id). O emblema colorido pela raridade fica na tela.
 */
import type { Rarity } from '@/game/items/rarity';
import { COSMETICS } from '@/game/cosmetics/cosmeticDefs';
import { ACH_EXTRA } from './achievementTexts';

export type SetName = 'bosses' | 'islands' | 'clears' | 'fighters' | 'cosmetics' | 'avatars' | 'backgrounds' | 'frames';

export type Cond =
  | { stat: string; gte: number }
  | { has: string; in: SetName }
  | { count: SetName; gte: number }
  | { all: string[]; in: SetName };

export interface AchievementDef {
  id: string;
  rarity: Rarity;
  title: { pt: string; en: string };
  desc: { pt: string; en: string };
  cond: Cond;
  /** personagem da história exigido (a conquista só pode ser obtida quando ele for jogável na história) */
  needsStory?: string;
  /** Conquista SECRETA: título, descrição e ícone ficam escondidos ("???") até ela ser conseguida. */
  secret?: boolean;
}

const A = (id: string, rarity: Rarity, tp: string, dp: string, te: string, de: string, cond: Cond, needsStory?: string): AchievementDef => ({
  id, rarity, title: { pt: tp, en: te }, desc: { pt: dp, en: de }, cond, needsStory,
});

/** Conquista SECRETA: igual à A(), mas só se revela depois de conseguida (ver ProfileScreen). */
const S = (id: string, rarity: Rarity, tp: string, dp: string, te: string, de: string, cond: Cond): AchievementDef => ({ ...A(id, rarity, tp, dp, te, de, cond), secret: true });

/** lutadores do elenco que terão história própria (ids de lutador == ids de personagem da história) */
export const STORY_CLEAR_ROSTER = [
  'dogge', 'gadigago', 'orc', 'soldier', 'dogking', 'tank', 'ninja', 'mystic', 'green_dragon', 'ice_dragon', 'shadow_dragon', 'troll_face', 'cara_tranquilo', 'sahur', 'sahur_god', 'sahur_evil',
];

const BOSS_IDS = ['boss_main', 'boss_misteriosa', 'boss_fragments', 'boss_gelo', 'boss_trevas', 'boss_troll', 'boss_chill', 'boss_sahur', 'boss_sahur_god', 'boss_sahur_evil', 'boss_camp', 'boss_dogisland', 'boss_vulcao'];
const ISLAND_IDS = ['main', 'misteriosa', 'fragments', 'camp', 'dogisland', 'gelo', 'vulcao', 'trevas'];
const SKIN_IDS = COSMETICS.filter((c) => c.slot === 'skin').map((c) => c.id);

export const ACHIEVEMENTS: AchievementDef[] = [
  // ── primeiros passos ──
  A('welcome', 'common', 'BEM-VINDO AO REINO', 'Escolha o seu apelido de jogador.', 'WELCOME TO THE KINGDOM', 'Pick your player nickname.', { stat: 'nick_set', gte: 1 }),
  A('first_world', 'common', 'NOVO MUNDO', 'Crie o seu primeiro mundo no modo história.', 'NEW WORLD', 'Create your first world in story mode.', { stat: 'worlds_created', gte: 1 }),
  A('first_win', 'common', 'PRIMEIRO SANGUE', 'Vença a sua primeira luta.', 'FIRST BLOOD', 'Win your first fight.', { stat: 'fights_won', gte: 1 }),
  A('wins_25', 'uncommon', 'VALENTÃO DO BAIRRO', 'Vença 25 lutas.', 'NEIGHBORHOOD BRAWLER', 'Win 25 fights.', { stat: 'fights_won', gte: 25 }),
  A('wins_100', 'rare', 'VETERANO DE GUERRA', 'Vença 100 lutas.', 'WAR VETERAN', 'Win 100 fights.', { stat: 'fights_won', gte: 100 }),
  A('flawless', 'epic', 'SEM UM ARRANHÃO', 'Derrote um chefe sem tomar nenhum golpe.', 'NOT A SCRATCH', 'Defeat a boss without taking a single hit.', { stat: 'flawless_bosses', gte: 1 }),
  // ── níveis ──
  A('lvl_10', 'common', 'ESTRELINHA', 'Chegue ao nível 10.', 'LITTLE STAR', 'Reach level 10.', { stat: 'level_max', gte: 10 }),
  A('lvl_25', 'uncommon', 'ESTRELA CADENTE', 'Chegue ao nível 25.', 'SHOOTING STAR', 'Reach level 25.', { stat: 'level_max', gte: 25 }),
  A('lvl_50', 'rare', 'SUPERNOVA', 'Chegue ao nível 50.', 'SUPERNOVA', 'Reach level 50.', { stat: 'level_max', gte: 50 }),
  // ── ilhas ──
  A('isl_misteriosa', 'common', 'NEBLINA SUSPEITA', 'Vá até a Ilha Misteriosa.', 'SUSPICIOUS FOG', 'Go to Mystery Island.', { has: 'misteriosa', in: 'islands' }),
  A('isl_fragments', 'common', 'TRILHA DOS FRAGMENTOS', 'Vá até a Ilha dos Fragmentos.', 'TRAIL OF FRAGMENTS', 'Go to Fragments Island.', { has: 'fragments', in: 'islands' }),
  A('isl_camp', 'common', 'ACAMPAMENTO ARMADO', 'Vá até a Ilha do Acampamento.', 'ARMED CAMP', 'Go to Camp Island.', { has: 'camp', in: 'islands' }),
  A('isl_dogisland', 'common', 'AU AU AU', 'Vá até a Ilha dos Cães.', 'BARK BARK BARK', 'Go to Dog Island.', { has: 'dogisland', in: 'islands' }),
  A('isl_gelo', 'uncommon', 'NEVOU!!', 'Vá até a Ilha de Gelo.', 'IT SNOWED!!', 'Go to Ice Island.', { has: 'gelo', in: 'islands' }),
  A('isl_vulcao', 'uncommon', 'CHEIRO DE ENXOFRE', 'Vá até a Ilha do Vulcão.', 'SMELLS LIKE SULFUR', 'Go to Volcano Island.', { has: 'vulcao', in: 'islands' }),
  A('isl_trevas', 'rare', 'LUZ NO FIM DO TÚNEL', 'Vá até a Ilha das Trevas.', 'LIGHT AT THE END OF THE TUNNEL', 'Go to Dark Island.', { has: 'trevas', in: 'islands' }),
  A('isl_all', 'epic', 'NAVEGADOR DO MEME', 'Visite todas as ilhas do reino.', 'MEME NAVIGATOR', 'Visit every island in the kingdom.', { all: ISLAND_IDS, in: 'islands' }),
  // ── chefes ──
  A('boss_main', 'common', 'LADRÃO DE MEMES', 'Derrote a Sombra Ladra-Memes.', 'MEME THIEF', 'Defeat the Meme-Stealing Shadow.', { has: 'boss_main', in: 'bosses' }),
  A('boss_chill', 'common', 'TRANQUILO, TRANQUILO', 'Vença o Cara Tranquilo no duelo.', 'CHILL OUT', 'Beat Cara Tranquilo in a duel.', { has: 'boss_chill', in: 'bosses' }),
  A('boss_sahur', 'common', 'ACORDA PRA CUIDAR', 'Vença o Sahur no duelo.', 'WAKE-UP CALL', 'Beat Sahur in a duel.', { has: 'boss_sahur', in: 'bosses' }),
  A('boss_misteriosa', 'uncommon', 'REVELADO!', 'Derrote o Encapuzado Misterioso.', 'UNMASKED!', 'Defeat the Mysterious Hooded One.', { has: 'boss_misteriosa', in: 'bosses' }),
  A('boss_troll', 'uncommon', 'PROBLEM?', 'Derrote o Troll Face.', 'PROBLEM?', 'Defeat Troll Face.', { has: 'boss_troll', in: 'bosses' }),
  A('boss_camp', 'uncommon', 'CAPITULAÇÃO', 'Derrote o Capitão Ferro.', 'SURRENDER', 'Defeat Captain Iron.', { has: 'boss_camp', in: 'bosses' }),
  A('boss_dogisland', 'rare', 'REI MORTO, REI POSTO', 'Derrote o Rei dos Cães.', 'THE KING IS DEAD', 'Defeat the Dog King.', { has: 'boss_dogisland', in: 'bosses' }),
  A('boss_fragments', 'rare', 'FOLHA SECA', 'Derrote o Dragão da Floresta.', 'DRY LEAF', 'Defeat the Forest Dragon.', { has: 'boss_fragments', in: 'bosses' }),
  A('boss_sahur_god', 'rare', 'BLASFÊMIA', 'Derrote o Sahur God.', 'BLASPHEMY', 'Defeat Sahur God.', { has: 'boss_sahur_god', in: 'bosses' }),
  A('boss_gelo', 'rare', 'DEGELO', 'Derrote o Dragão do Gelo.', 'THAW', 'Defeat the Ice Dragon.', { has: 'boss_gelo', in: 'bosses' }),
  A('boss_vulcao', 'epic', 'APAGOU O VULCÃO', 'Derrote o Guardião do Vulcão.', 'VOLCANO SNUFFED', 'Defeat the Volcano Guardian.', { has: 'boss_vulcao', in: 'bosses' }),
  A('boss_sahur_evil', 'epic', 'O LADO ESCURO DO SAHUR', 'Derrote o Sahur Evil.', 'SAHUR\'S DARK SIDE', 'Defeat Sahur Evil.', { has: 'boss_sahur_evil', in: 'bosses' }),
  A('boss_trevas', 'epic', 'APAGAR AS TREVAS', 'Derrote o Dragão Sombrio.', 'SNUFF THE DARK', 'Defeat the Shadow Dragon.', { has: 'boss_trevas', in: 'bosses' }),
  A('boss_all', 'legendary', 'MATADOR DE LENDAS', 'Derrote todos os chefes do mundo.', 'LEGEND SLAYER', 'Defeat every world boss.', { all: BOSS_IDS, in: 'bosses' }),
  // ── Torre ──
  A('tower_5', 'common', 'PRIMEIROS ANDARES', 'Chegue ao andar 5 da Torre.', 'FIRST FLOORS', 'Reach floor 5 of the Tower.', { stat: 'tower_best', gte: 5 }),
  A('tower_10', 'uncommon', 'DEZENA NA TORRE', 'Chegue ao andar 10 da Torre.', 'TEN ON THE TOWER', 'Reach floor 10 of the Tower.', { stat: 'tower_best', gte: 10 }),
  A('tower_25', 'rare', 'QUASE LÁ EM CIMA', 'Chegue ao andar 25 da Torre.', 'ALMOST UP THERE', 'Reach floor 25 of the Tower.', { stat: 'tower_best', gte: 25 }),
  A('tower_40', 'epic', 'FÊNIX DA TORRE', 'Chegue ao andar 40 da Torre.', 'TOWER PHOENIX', 'Reach floor 40 of the Tower.', { stat: 'tower_best', gte: 40 }),
  A('tower_50', 'legendary', 'TOCANDO O CÉU', 'Chegue ao andar 50 da Torre.', 'TOUCHING THE SKY', 'Reach floor 50 of the Tower.', { stat: 'tower_best', gte: 50 }),
  // ── Versus (contra a CPU) ──
  A('vs_1', 'common', 'NA PONTA DOS DEDOS', 'Vença a CPU no VERSUS.', 'AT YOUR FINGERTIPS', 'Beat the CPU in VERSUS.', { stat: 'versus_wins', gte: 1 }),
  A('vs_10', 'uncommon', 'VICIADO EM ARCADE', 'Vença a CPU 10 vezes no VERSUS.', 'ARCADE ADDICT', 'Beat the CPU 10 times in VERSUS.', { stat: 'versus_wins', gte: 10 }),
  A('vs_50', 'rare', 'CAMPEÃO DO FLIPERAMA', 'Vença a CPU 50 vezes no VERSUS.', 'ARCADE CHAMPION', 'Beat the CPU 50 times in VERSUS.', { stat: 'versus_wins', gte: 50 }),
  A('vs_hard', 'rare', 'CPU SOFREU', 'Vença a CPU no DIFÍCIL ou acima.', 'CPU SUFFERED', 'Beat the CPU on HARD or above.', { stat: 'versus_hard_wins', gte: 1 }),
  A('vs_hardcore', 'epic', 'HARDCORE É POUCO', 'Vença a CPU no HARDCORE.', 'HARDCORE IS NOT ENOUGH', 'Beat the CPU on HARDCORE.', { stat: 'versus_hardcore_wins', gte: 1 }),
  // ── morte ──
  A('death_1', 'common', 'ISSO FOI DE PROPÓSITO', 'Seja derrotado pela primeira vez.', 'ON PURPOSE', 'Get defeated for the first time.', { stat: 'deaths', gte: 1 }),
  A('death_10', 'uncommon', 'MORRER FAZ PARTE', 'Seja derrotado 10 vezes.', 'DYING IS PART OF IT', 'Get defeated 10 times.', { stat: 'deaths', gte: 10 }),
  A('debt', 'uncommon', 'NO VERMELHO', 'Fique com Meme Coins negativos depois de uma derrota.', 'IN THE RED', 'Go into negative Meme Coins after a defeat.', { stat: 'debt_events', gte: 1 }),
  A('revive_1', 'uncommon', 'RENASCIDO', 'Reviva usando Diamond Meme.', 'REBORN', 'Revive using Diamond Meme.', { stat: 'revives', gte: 1 }),
  A('revive_10', 'rare', 'FÊNIX DE MEME', 'Reviva 10 vezes usando Diamond Meme.', 'MEME PHOENIX', 'Revive 10 times using Diamond Meme.', { stat: 'revives', gte: 10 }),
  // ── coleção e perfil ──
  A('cos_1', 'common', 'ESTILOSO', 'Tenha o seu primeiro cosmético.', 'STYLISH', 'Own your first cosmetic.', { count: 'cosmetics', gte: 1 }),
  A('cos_skins', 'epic', 'TROCA DE PELE', 'Tenha todas as skins.', 'NEW SKIN', 'Own every skin.', { all: SKIN_IDS, in: 'cosmetics' }),
  A('cos_all', 'legendary', 'GUARDA-ROUPA INFINITO', 'Tenha todos os cosméticos.', 'INFINITE WARDROBE', 'Own every cosmetic.', { count: 'cosmetics', gte: COSMETICS.length }),
  A('roster_5', 'uncommon', 'ELENCO CRESCENDO', 'Libere 5 lutadores.', 'GROWING ROSTER', 'Unlock 5 fighters.', { count: 'fighters', gte: 5 }),
  A('roster_all', 'epic', 'ELENCO COMPLETO', 'Libere todos os lutadores.', 'FULL ROSTER', 'Unlock every fighter.', { count: 'fighters', gte: STORY_CLEAR_ROSTER.length }),
  A('buy_avatar', 'common', 'NOVA CARA', 'Compre um ícone de perfil.', 'NEW FACE', 'Buy a profile icon.', { stat: 'bought_avatars', gte: 1 }),
  A('buy_bg', 'common', 'FUNDO DE LUXO', 'Compre um fundo com efeito.', 'LUXURY BACKDROP', 'Buy an effect background.', { stat: 'bought_backgrounds', gte: 1 }),
  A('buy_frame', 'common', 'EMOLDURADO', 'Compre uma moldura de perfil.', 'FRAMED', 'Buy a profile frame.', { stat: 'bought_frames', gte: 1 }),
  A('diamonds_100', 'uncommon', 'BRILHANTE', 'Ganhe 100 Diamond Meme no total.', 'BRILLIANT', 'Earn 100 Diamond Meme in total.', { stat: 'diamonds_earned', gte: 100 }),
  A('diamonds_500', 'rare', 'MINA DE DIAMANTES', 'Ganhe 500 Diamond Meme no total.', 'DIAMOND MINE', 'Earn 500 Diamond Meme in total.', { stat: 'diamonds_earned', gte: 500 }),
  A('exchange', 'common', 'CÂMBIO DO MEME', 'Troque Diamond Meme por Meme Coins.', 'MEME EXCHANGE', 'Trade Diamond Meme for Meme Coins.', { stat: 'exchanges', gte: 1 }),
  // ── zerar a história com cada personagem ──
  A('story_dogge', 'epic', 'REI DOS MEMES', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM DOGGE', 'KING OF MEMES', 'BEAT STORY MODE USING DOGGE', { has: 'dogge', in: 'clears' }, 'dogge'),
  A('story_gadigago', 'epic', 'RIVAL ETERNO', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM GADIGAGO', 'ETERNAL RIVAL', 'BEAT STORY MODE USING GADIGAGO', { has: 'gadigago', in: 'clears' }, 'gadigago'),
  A('story_orc', 'epic', 'VERDE DE RAIVA', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM ORC', 'GREEN WITH RAGE', 'BEAT STORY MODE USING ORC', { has: 'orc', in: 'clears' }, 'orc'),
  A('story_soldier', 'epic', 'CUMPRINDO ORDENS', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM SOLDADO', 'FOLLOWING ORDERS', 'BEAT STORY MODE USING SOLDIER', { has: 'soldier', in: 'clears' }, 'soldier'),
  A('story_dogking', 'epic', 'DE QUATRO PATAS AO TRONO', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM DOG KING', 'FROM PAWS TO THRONE', 'BEAT STORY MODE USING DOG KING', { has: 'dogking', in: 'clears' }, 'dogking'),
  A('story_tank', 'epic', 'PASSANDO POR CIMA', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM TANQUE', 'RUNNING THEM OVER', 'BEAT STORY MODE USING TANK', { has: 'tank', in: 'clears' }, 'tank'),
  A('story_ninja', 'epic', 'SEM FAZER BARULHO', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM NINJA', 'WITHOUT A SOUND', 'BEAT STORY MODE USING NINJA', { has: 'ninja', in: 'clears' }, 'ninja'),
  A('story_mystic', 'epic', 'MAGO DE VERDADE', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM MÍSTICO', 'A REAL WIZARD', 'BEAT STORY MODE USING MYSTIC', { has: 'mystic', in: 'clears' }, 'mystic'),
  A('story_green_dragon', 'epic', 'FÔLEGO DE FLORESTA', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM DRAGÃO DA FLORESTA', 'FOREST BREATH', 'BEAT STORY MODE USING FOREST DRAGON', { has: 'green_dragon', in: 'clears' }, 'green_dragon'),
  A('story_ice_dragon', 'epic', 'SANGUE FRIO', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM DRAGÃO DO GELO', 'COLD BLOODED', 'BEAT STORY MODE USING ICE DRAGON', { has: 'ice_dragon', in: 'clears' }, 'ice_dragon'),
  A('story_shadow_dragon', 'epic', 'ASAS DA NOITE', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM DRAGÃO SOMBRIO', 'WINGS OF NIGHT', 'BEAT STORY MODE USING SHADOW DRAGON', { has: 'shadow_dragon', in: 'clears' }, 'shadow_dragon'),
  A('story_troll_face', 'epic', 'PROBLEMA SEU', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM TROLL FACE', 'YOUR PROBLEM', 'BEAT STORY MODE USING TROLL FACE', { has: 'troll_face', in: 'clears' }, 'troll_face'),
  A('story_cara_tranquilo', 'epic', 'SEM PRESSA', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM CARA TRANQUILO', 'NO RUSH', 'BEAT STORY MODE USING CARA TRANQUILO', { has: 'cara_tranquilo', in: 'clears' }, 'cara_tranquilo'),
  A('story_sahur', 'epic', 'MADRUGADA FIRME', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM SAHUR', 'EARLY RISER', 'BEAT STORY MODE USING SAHUR', { has: 'sahur', in: 'clears' }, 'sahur'),
  A('story_sahur_god', 'epic', 'ASCENSÃO', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM SAHUR GOD', 'ASCENSION', 'BEAT STORY MODE USING SAHUR GOD', { has: 'sahur_god', in: 'clears' }, 'sahur_god'),
  A('story_sahur_evil', 'epic', 'QUEIMANDO TUDO', 'ZERE O MODO HISTÓRIA USANDO O PERSONAGEM SAHUR EVIL', 'BURN IT ALL', 'BEAT STORY MODE USING SAHUR EVIL', { has: 'sahur_evil', in: 'clears' }, 'sahur_evil'),
  A('story_all', 'legendary', 'LENDA DOS MEMES', 'ZERE O MODO HISTÓRIA COM TODOS OS PERSONAGENS', 'LEGEND OF MEMES', 'BEAT STORY MODE WITH EVERY CHARACTER', { all: STORY_CLEAR_ROSTER, in: 'clears' }),
  // ── expansão marítima (mergulho): os contadores vêm de dive/diveState.ts ──
  A('sea_first_dive', 'common', 'PRIMEIRO MERGULHO', 'Mergulhe pela primeira vez.', 'FIRST DIVE', 'Dive for the first time.', { stat: 'dive_dives', gte: 1 }),
  A('sea_dives_25', 'uncommon', 'RATO DE RECIFE', 'Faça 25 mergulhos.', 'REEF RAT', 'Make 25 dives.', { stat: 'dive_dives', gte: 25 }),
  A('sea_chests_5', 'uncommon', 'CAÇADOR DE TESOUROS', 'Abra 5 baús submarinos.', 'TREASURE HUNTER', 'Open 5 undersea chests.', { stat: 'dive_chests', gte: 5 }),
  A('sea_chests_all', 'rare', 'TESOURO NA MÃO', 'Abra todos os 15 baús do fundo do mar.', 'TREASURE IN HAND', 'Open all 15 chests of the deep.', { stat: 'dive_chests', gte: 15 }),
  A('sea_cross_first', 'common', 'POR BAIXO DAS ONDAS', 'Conclua uma travessia submarina entre ilhas.', 'UNDER THE WAVES', 'Finish an underwater crossing between islands.', { stat: 'dive_crossings', gte: 1 }),
  A('sea_cross_all', 'epic', 'ATRAVESSA-MARES', 'Conclua as 8 travessias diferentes.', 'SEA CROSSER', 'Finish all 8 different crossings.', { stat: 'dive_cross_unique', gte: 8 }),
  A('sea_all_sites', 'rare', 'CARTÓGRAFO DO MAR', 'Visite os 9 locais de mergulho.', 'SEA CARTOGRAPHER', 'Visit all 9 dive sites.', { stat: 'dive_sites', gte: 9 }),
  A('sea_hunter', 'uncommon', 'PREDADOR DE RECIFE', 'Derrote 25 criaturas marinhas.', 'REEF PREDATOR', 'Defeat 25 sea creatures.', { stat: 'dive_kills', gte: 25 }),
  A('sea_friend', 'uncommon', 'AMIGO DOS BICHOS', 'Ajude 5 criaturas amigáveis.', 'FRIEND OF THE CRITTERS', 'Help 5 friendly creatures.', { stat: 'dive_helps', gte: 5 }),
  A('sea_bestiary', 'epic', 'ENCICLOPÉDIA DO MAR', 'Encontre as 16 criaturas marinhas.', 'SEA ENCYCLOPEDIA', 'Meet all 16 sea creatures.', { stat: 'dive_known', gte: 16 }),
  A('sea_events', 'uncommon', 'SORTE DE MERGULHADOR', 'Conclua 5 eventos aleatórios do mar.', 'DIVER\'S LUCK', 'Finish 5 random sea events.', { stat: 'dive_events', gte: 5 }),
  A('sea_secret_wall', 'rare', 'A PAREDE QUE NÃO ERA', 'Descubra uma parede secreta no fundo do mar.', 'THE WALL THAT WASN\'T', 'Discover a secret wall underwater.', { stat: 'dive_secrets', gte: 1 }),
  A('sea_secret_walls_4', 'legendary', 'QUEM SABE TUDO DO MAR', 'Descubra as 4 paredes secretas.', 'WHO KNOWS THE SEA', 'Discover all 4 secret walls.', { stat: 'dive_secrets', gte: 4 }),
  A('sea_beast_slayer', 'epic', 'DOMADOR DO LEVIATÃ', 'Derrote o Sea Beast no fundo do abismo.', 'LEVIATHAN TAMER', 'Defeat the Sea Beast in the abyss.', { has: 'boss_sea_beast', in: 'bosses' }),
  A('sea_near_drown', 'uncommon', 'RESPIRA, MEU FILHO', 'Fique sem fôlego e consiga respirar de novo.', 'BREATHE, KID', 'Run out of breath and breathe again.', { stat: 'dive_survived_empty', gte: 1 }),
  A('sea_glub', 'common', 'GLUB GLUB', 'Morra afogado.', 'GLUB GLUB', 'Die by drowning.', { stat: 'deaths_drowning', gte: 1 }),
  A('sea_gills', 'legendary', 'NUNCA PRECISEI SUBIR', 'Nade 60 segundos com fôlego infinito.', 'NEVER NEEDED TO SURFACE', 'Swim 60 seconds with infinite breath.', { stat: 'dive_infinite_sec', gte: 60 }),
  A('sea_deep', 'rare', 'PRESSÃO NÃO É COM EU', 'Passe 120 segundos na zona profunda.', 'PRESSURE? NOT ME', 'Spend 120 seconds in the deep zone.', { stat: 'dive_deep_sec', gte: 120 }),
  A('sea_whale', 'epic', 'PERGUNTA EXISTENCIAL', 'Converse com a Baleia Filósofa.', 'EXISTENTIAL QUESTION', 'Talk to the Philosopher Whale.', { stat: 'dive_help_whale', gte: 1 }),
  A('sea_secret_items', 'epic', 'COLECIONADOR SECRETO', 'Ache 3 itens Secret no fundo do mar.', 'SECRET COLLECTOR', 'Find 3 Secret items underwater.', { stat: 'dive_secret_items', gte: 3 }),
  // ───── Parte 5: combate (combo, perfeita, sequência, defesa, ultimate), missões, e as SECRETAS (ver achievementTexts.ts para es/fr/ja) ─────
  A('combo_5', 'common', 'COMBINHA', 'Acerte 5 golpes seguidos sem levar dano.', 'WARM-UP COMBO', 'Land 5 hits in a row without taking damage.', { stat: 'best_combo', gte: 5 }),
  A('combo_10', 'uncommon', 'MÃO PESADA', 'Faça um combo de 10 golpes.', 'HEAVY HANDS', 'Land a 10 hit combo.', { stat: 'best_combo', gte: 10 }),
  A('combo_20', 'rare', 'NÃO PARA MAIS', 'Faça um combo de 20 golpes.', 'UNSTOPPABLE', 'Land a 20 hit combo.', { stat: 'best_combo', gte: 20 }),
  A('combo_30', 'epic', 'LIQUIDIFICADOR', 'Faça um combo de 30 golpes.', 'BLENDER', 'Land a 30 hit combo.', { stat: 'best_combo', gte: 30 }),
  A('combo_50', 'legendary', 'COMBO INFINITO', 'Faça um combo de 50 golpes.', 'INFINITE COMBO', 'Land a 50 hit combo.', { stat: 'best_combo', gte: 50 }),
  A('perfect_1', 'rare', 'VITÓRIA PERFEITA', 'Vença uma luta sem levar nenhum dano.', 'PERFECT VICTORY', 'Win a fight without taking any damage.', { stat: 'perfect_wins', gte: 1 }),
  A('perfect_10', 'epic', 'INTOCÁVEL', 'Faça 10 vitórias perfeitas.', 'UNTOUCHABLE', 'Get 10 perfect victories.', { stat: 'perfect_wins', gte: 10 }),
  A('streak_5', 'uncommon', 'EM CHAMAS', 'Vença 5 lutas seguidas.', 'ON FIRE', 'Win 5 fights in a row.', { stat: 'win_streak_best', gte: 5 }),
  A('streak_10', 'rare', 'RODOU SEM FREIO', 'Vença 10 lutas seguidas.', 'RAMPAGE', 'Win 10 fights in a row.', { stat: 'win_streak_best', gte: 10 }),
  A('streak_25', 'epic', 'SEQUÊNCIA LENDÁRIA', 'Vença 25 lutas seguidas.', 'LEGENDARY STREAK', 'Win 25 fights in a row.', { stat: 'win_streak_best', gte: 25 }),
  A('wins_250', 'epic', 'MÁQUINA DE VENCER', 'Vença 250 lutas.', 'WINNING MACHINE', 'Win 250 fights.', { stat: 'fights_won', gte: 250 }),
  A('wins_500', 'legendary', 'LENDA DO RINGUE', 'Vença 500 lutas.', 'RING LEGEND', 'Win 500 fights.', { stat: 'fights_won', gte: 500 }),
  A('hits_500', 'uncommon', 'SOCA, SOCA, SOCA', 'Acerte 500 golpes no total.', 'PUNCH PUNCH PUNCH', 'Land 500 hits in total.', { stat: 'hits_landed', gte: 500 }),
  A('hits_5000', 'epic', 'CHUVA DE GOLPES', 'Acerte 5000 golpes no total.', 'HAIL OF BLOWS', 'Land 5000 hits in total.', { stat: 'hits_landed', gte: 5000 }),
  A('blocks_100', 'uncommon', 'PAREDÃO', 'Bloqueie 100 golpes com o escudo.', 'THE WALL', 'Block 100 hits with the shield.', { stat: 'blocks_total', gte: 100 }),
  A('ults_10', 'uncommon', 'SUPER IMPACTO', 'Acerte 10 ultimates.', 'SUPER IMPACT', 'Land 10 ultimates.', { stat: 'ults_landed', gte: 10 }),
  A('ults_50', 'rare', 'FIM DO SHOW', 'Acerte 50 ultimates.', 'SHOW’S OVER', 'Land 50 ultimates.', { stat: 'ults_landed', gte: 50 }),
  A('comeback', 'rare', 'VIRADA ÉPICA', 'Vença uma luta depois de perder o primeiro round.', 'EPIC COMEBACK', 'Win a fight after losing the first round.', { stat: 'comeback_wins', gte: 1 }),
  A('clutch', 'epic', 'NO LIMITE', 'Vença uma luta terminando com 10% de vida ou menos.', 'ON THE EDGE', 'Win a fight ending with 10% health or less.', { stat: 'clutch_wins', gte: 1 }),
  A('quick', 'uncommon', 'RELÂMPAGO', 'Vença uma luta em menos de 40 segundos.', 'LIGHTNING', 'Win a fight in under 40 seconds.', { stat: 'quick_wins', gte: 1 }),
  A('sweep', 'common', 'VARRIDA', 'Vença uma luta sem perder nenhum round.', 'CLEAN SWEEP', 'Win a fight without losing a round.', { stat: 'sweep_wins', gte: 1 }),
  A('finisher_ult', 'rare', 'GOLPE DE MESTRE', 'Termine uma luta com um ultimate.', 'MASTER STROKE', 'Finish a fight with an ultimate.', { stat: 'ult_finishers', gte: 1 }),
  A('timeout_win', 'uncommon', 'NA BASE DO TEMPO', 'Vença um round no tempo, sem nocaute.', 'BEATING THE CLOCK', 'Win a round on time, without a knockout.', { stat: 'rounds_won_by_time', gte: 1 }),
  A('lose_10', 'common', 'TREINO É TREINO', 'Perca 10 lutas da história, de chefe ou da torre.', 'PRACTICE IS PRACTICE', 'Lose 10 story, boss or tower fights.', { stat: 'fights_lost', gte: 10 }),
  A('lose_50', 'uncommon', 'ELE NÃO DESISTE', 'Perca 50 lutas e continue tentando.', 'HE NEVER QUITS', 'Lose 50 fights and keep trying.', { stat: 'fights_lost', gte: 50 }),
  A('versus_100', 'epic', 'REI DO FLIPERAMA', 'Vença 100 lutas do VERSUS contra a CPU.', 'ARCADE KING', 'Win 100 VERSUS fights against the CPU.', { stat: 'versus_wins', gte: 100 }),
  A('missions_10', 'common', 'FAZ-TUDO', 'Conclua 10 missões.', 'ERRAND RUNNER', 'Complete 10 missions.', { stat: 'missions_done', gte: 10 }),
  A('missions_50', 'uncommon', 'HERÓI DE ALUGUEL', 'Conclua 50 missões.', 'HERO FOR HIRE', 'Complete 50 missions.', { stat: 'missions_done', gte: 50 }),
  A('missions_150', 'rare', 'CIDADÃO HONORÁRIO', 'Conclua 150 missões.', 'HONORARY CITIZEN', 'Complete 150 missions.', { stat: 'missions_done', gte: 150 }),
  A('diamonds_1000', 'epic', 'RICO DE VERDADE', 'Ganhe 1000 Diamond Memes no total.', 'PROPERLY RICH', 'Earn 1000 Diamond Memes in total.', { stat: 'diamonds_earned', gte: 1000 }),
  A('story_poseidon', 'epic', 'NINJA DAS MARÉS', 'Zere o modo história com o Kuroshio.', 'NINJA OF THE TIDES', 'Finish the story mode with Kuroshio.', { has: 'poseidon', in: 'clears' }),
  S('sec_night', 'rare', 'CORUJA DA MADRUGADA', 'Lute entre meia-noite e as 5 da manhã.', 'NIGHT OWL', 'Fight between midnight and 5 AM.', { stat: 'night_fights', gte: 1 }),
  S('sec_pause', 'uncommon', 'PRECISO DE UM TEMPO', 'Pause o jogo 25 vezes durante lutas.', 'I NEED A MINUTE', 'Pause the game 25 times during fights.', { stat: 'pauses', gte: 25 }),
  S('sec_1hp', 'legendary', 'UM FIO DE VIDA', 'Vença uma luta com 2% de vida ou menos.', 'BY A THREAD', 'Win a fight with 2% health or less.', { stat: 'clutch_1pct', gte: 1 }),
  S('sec_flawless3', 'legendary', 'CAÇADOR SEM ARRANHÃO', 'Derrote 3 chefes sem levar dano.', 'SCRATCHLESS HUNTER', 'Defeat 3 bosses without taking damage.', { stat: 'flawless_bosses', gte: 3 }),
  S('sec_wall', 'epic', 'MURO DE PEDRA', 'Bloqueie 20 golpes em uma única luta.', 'STONE WALL', 'Block 20 hits in a single fight.', { stat: 'max_blocks_fight', gte: 20 }),
  S('sec_triple_ult', 'epic', 'TRIPLO SUPER', 'Acerte 3 ultimates em uma única luta.', 'TRIPLE SUPER', 'Land 3 ultimates in a single fight.', { stat: 'max_ults_fight', gte: 3 }),
  S('sec_glory', 'legendary', 'GLÓRIA ABSOLUTA', 'Termine uma luta com um ultimate sem ter levado nenhum dano.', 'ABSOLUTE GLORY', 'Finish a fight with an ultimate without taking any damage.', { stat: 'perfect_ult_finishers', gte: 1 }),
  S('sec_hardcore_perfect', 'legendary', 'NEM O HARDCORE TE ALCANÇA', 'Vença o VERSUS no Hardcore sem levar dano.', 'HARDCORE CAN’T TOUCH YOU', 'Win VERSUS on Hardcore without taking damage.', { stat: 'hardcore_perfect_wins', gte: 1 }),
  S('sec_rematch', 'uncommon', 'MAIS UMA!', 'Peça revanche 5 vezes.', 'ONE MORE!', 'Ask for a rematch 5 times.', { stat: 'rematches', gte: 5 }),
  S('sec_polyglot', 'uncommon', 'POLIGLOTA', 'Troque o idioma do jogo 4 vezes.', 'POLYGLOT', 'Change the game language 4 times.', { stat: 'lang_changes', gte: 4 }),
  S('sec_seabeast_flawless', 'legendary', 'A SOMBRA NÃO TOCA O NINJA', 'Derrote o Sea Beast sem levar dano.', 'THE SHADOW CAN’T TOUCH THE NINJA', 'Defeat the Sea Beast without taking damage.', { stat: 'flawless_boss_sea_beast', gte: 1 }),
];

export const ACH_BY_ID: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

export function achTitle(a: AchievementDef, lang: string): string {
  if (lang === 'pt') return a.title.pt;
  return ACH_EXTRA[a.id]?.[lang]?.[0] ?? a.title.en;
}
export function achDesc(a: AchievementDef, lang: string): string {
  if (lang === 'pt') return a.desc.pt;
  return ACH_EXTRA[a.id]?.[lang]?.[1] ?? a.desc.en;
}
