/**
 * Cutscenes em VÍDEO (mp4 pré-renderizado, tocado nativamente; nada é animado por código em tempo real).
 * Este arquivo é PURO (sem React/RN) para os testes em Node. Os `require` dos mp4 ficam em cutsceneAssets.ts,
 * o estado (visto/fila) em cutsceneState.ts e o player em CutscenePlayer.tsx.
 */
export type EndingKind = 'union' | 'glory' | 'power';

export type CutsceneTrigger =
  /** Dispara quando a ÚLTIMA das missões listadas é concluída (todas precisam estar concluídas). */
  | { missions: string[] }
  /** Toca no início da tela de final correspondente. */
  | { ending: EndingKind }
  /** Toca no início da tela de final de uma CAMPANHA (id do final em campaigns/*.ts, ex.: 'gad_end_a'). */
  | { campaignEnding: string }
  /** Cutscene CURTA disparada por uma ação do jogador (escalar, ganhar no cassino, abrir baú, subir de nível). Ver EVENTS abaixo. */
  | { event: string };

export interface CutsceneDef {
  /** Também é a chave do roteiro em código: story/campaigns (CODE_CUTSCENES[id]). */
  id: string;
  title: string;
  trigger: CutsceneTrigger;
  /** Cenas dos finais: bem mais longas que as demais. */
  final?: boolean;
  /** Toca TODA vez que a ação acontece (não é marcada como vista nem entra em "REVER CUTSCENES"). */
  repeat?: boolean;
  /** Vídeo curto (4–9 s) de ação, mais curto que as cenas de história. Pode ser desligado em Opções (CUTSCENES CURTAS). */
  short?: boolean;
}

/**
 * Eventos das cutscenes curtas:
 *  'climb:montanha:sobe|desce'  montanha de neve (Ilha Gelada)       'climb:vulcao:sobe|desce'  parede escura do vulcão
 *  'casino:slot:<dog|banana|moai|joker|gem|seven>'  3 símbolos iguais no caça-níquel (seven = jackpot 777)
 *  'casino:flip|dice|roulette|cards'  vitória nesses jogos            'chest:open'  baú/tesouro do mundo     'level:up'  subiu de nível
 */
export const SHORT_EVENTS = [
  'climb:montanha:sobe', 'climb:montanha:desce', 'climb:vulcao:sobe', 'climb:vulcao:desce',
  'casino:slot:dog', 'casino:slot:banana', 'casino:slot:moai', 'casino:slot:joker', 'casino:slot:gem', 'casino:slot:seven',
  'casino:flip', 'casino:dice', 'casino:roulette', 'casino:cards', 'chest:open', 'level:up',
] as const;

export const CUTSCENES: CutsceneDef[] = [
  { id: '01_flashback_vovo', title: 'Flashback do Vovô Bento', trigger: { missions: ['talk_bento'] } },
  { id: '02_rival_gadigago', title: 'O Rival Gadigago', trigger: { missions: ['rival_battle'] } },
  { id: '03_cassino_troll', title: 'Troll Face na porta do cassino', trigger: { missions: ['visit_misteriosa'] } },
  { id: '04_legiao_ferro', title: 'A Legião Cinzenta', trigger: { missions: ['camp_showdown'] } },
  { id: '05_rei_dos_caes', title: 'O Rei dos Cães', trigger: { missions: ['island_boss'] } },
  { id: '06_tres_fragmentos', title: 'Os Três Fragmentos', trigger: { missions: ['lore_complete'] } },
  { id: '07_guardiao_vulcao', title: 'O Guardião do Vulcão', trigger: { missions: ['vulcao_boss'] } },
  { id: '08_ilha_trevas', title: 'A Ilha das Trevas', trigger: { missions: ['visit_trevas'] } },
  { id: '09_topo_do_mundo', title: 'O Topo do Mundo', trigger: { missions: ['mountain_summit'] } },
  { id: '10_cume_vulcao', title: 'O Cume do Vulcão', trigger: { missions: ['volcano_summit'] } },
  { id: '11_tres_troncos', title: 'Os Três Troncos', trigger: { missions: ['tronco_sahur', 'tronco_sahur_god', 'tronco_sahur_evil'] } },
  { id: '12_subsolo_cassino', title: 'O Segredo do Subsolo', trigger: { missions: ['cas_subsolo'] } },
  { id: '13_pedra_moai', title: 'A Pedra Moai', trigger: { missions: ['moai_stone'] } },
  // ---- Expansão marítima: encerramentos de arco (missões de src/game/story/missionsMar.ts) ----
  { id: '14_mar_antigos', title: 'Os Antigos e a Tábua', trigger: { missions: ['mar_ruinas'] } },
  { id: '15_mar_fantasma', title: 'O Fantasma do Capitão Meme', trigger: { missions: ['mar_naufragio'] } },
  { id: '16_mar_atlantida', title: 'Atlântida, a Cidade Submersa', trigger: { missions: ['mar_chave'] } },
  { id: '17_mar_marlene', title: 'Dona Marlene, a Baleia Filósofa', trigger: { missions: ['mar_marlene'] } },
  { id: '18_mar_mapa', title: 'O Mapa Completo do Mar', trigger: { missions: ['mar_mapa'] } },
  { id: '19_mar_leviata', title: 'A Queda do Leviatã', trigger: { missions: ['mar_sea_beast'] } },
  { id: '20_mar_segredos', title: 'Quem Sabe Tudo do Mar', trigger: { missions: ['sec_mar_tudo'] } },
  { id: '21_mar_paz', title: 'O Mar em Paz', trigger: { missions: ['mar_sea_beast', 'mar_mapa', 'mar_marlene'] } },
  { id: 'final_uniao', title: 'Final: A Ilha Inteira', trigger: { ending: 'union' }, final: true },
  { id: 'final_gloria', title: 'Final: O Verdadeiro Meme Fighter', trigger: { ending: 'glory' }, final: true },
  { id: 'final_poder', title: 'Final: O Rei das Sombras', trigger: { ending: 'power' }, final: true },
  // ---- Campanha do Gadigago (campaigns/gadigago.ts) ----
  { id: 'gad_c1_convite', title: 'O Convite sem Remetente', trigger: { missions: ['gad_convite'] } },
  { id: 'gad_c2_espelho', title: 'O Espelho', trigger: { missions: ['gad_espelho'] } },
  { id: 'gad_c3_praca_vazia', title: 'A Praça Vazia', trigger: { missions: ['gad_volta'] } },
  { id: 'gad_c4_fa', title: 'O Maior Fã', trigger: { missions: ['gad_fa'] } },
  { id: 'gad_end_a', title: 'Final: O Troféu que Ninguém Entrega', trigger: { campaignEnding: 'gad_end_a' }, final: true },
  { id: 'gad_end_b', title: 'Final: A Revanche sem Plateia', trigger: { campaignEnding: 'gad_end_b' }, final: true },
  { id: 'gad_end_c', title: 'Final: O Espetáculo Continua', trigger: { campaignEnding: 'gad_end_c' }, final: true },
  // ---- Campanha do Orc (campaigns/orc.ts) ----
  { id: 'orc_c1_sentido', title: 'Sentido!', trigger: { missions: ['orc_ordem'] } },
  { id: 'orc_c2_farda', title: 'A Farda no Chão', trigger: { missions: ['orc_desercao'] } },
  { id: 'orc_c3_volta', title: 'De Volta Sem Farda', trigger: { missions: ['orc_volta'] } },
  { id: 'orc_end_a', title: 'Final: Dispensa Honrosa', trigger: { campaignEnding: 'orc_end_a' }, final: true },
  { id: 'orc_end_b', title: 'Final: A Tropa Inteira', trigger: { campaignEnding: 'orc_end_b' }, final: true },
  { id: 'orc_end_c', title: 'Final: O Desertor', trigger: { campaignEnding: 'orc_end_c' }, final: true },
  // ---- Campanha do Soldier (campaigns/soldier.ts) ----
  { id: 'sol_c1_inquerito', title: 'O Inventário que Não Fecha', trigger: { missions: ['sol_despensa'] } },
  { id: 'sol_c2_assinatura', title: 'A Assinatura que Sobrou', trigger: { missions: ['sol_calar'] } },
  { id: 'sol_c3_corte', title: 'Corte Marcial', trigger: { missions: ['sol_tropa'] } },
  { id: 'sol_end_a', title: 'Final: Caso Encerrado', trigger: { campaignEnding: 'sol_end_a' }, final: true },
  { id: 'sol_end_b', title: 'Final: O Regulamento Tem Nota de Rodapé', trigger: { campaignEnding: 'sol_end_b' }, final: true },
  { id: 'sol_end_c', title: 'Final: Arquivado', trigger: { campaignEnding: 'sol_end_c' }, final: true },
  // ---- Campanha do Rei dos Cães (campaigns/dogking.ts) ----
  { id: 'dk_c1_coroa', title: 'A Cabeça Sem Coroa', trigger: { missions: ['dk_trono'] } },
  { id: 'dk_c2_convite', title: 'Só Quer Ser Convidado', trigger: { missions: ['dk_sombra'] } },
  { id: 'dk_c3_festa', title: 'A Festa do Osso', trigger: { missions: ['dk_convites'] } },
  { id: 'dk_end_a', title: 'Final: Coroação Sincera', trigger: { campaignEnding: 'dk_end_a' }, final: true },
  { id: 'dk_end_b', title: 'Final: O Rei Sem Coroa', trigger: { campaignEnding: 'dk_end_b' }, final: true },
  { id: 'dk_end_c', title: 'Final: A Coroa de Ferro', trigger: { campaignEnding: 'dk_end_c' }, final: true },
  // Lote 3: Tank e Ninja
  { id: 'tk_c1_posto', title: 'Sem Incidentes', trigger: { missions: ['tk_posto'] } },
  { id: 'tk_c2_sombra', title: 'Onde a Luz Termina', trigger: { missions: ['tk_sombrio'] } },
  { id: 'tk_c3_ultimo', title: 'O Último Turno', trigger: { missions: ['tk_volta'] } },
  { id: 'tk_end_a', title: 'Final: A Chama que Voltou', trigger: { campaignEnding: 'tk_end_a' }, final: true },
  { id: 'tk_end_b', title: 'Final: O Posto Esquecido', trigger: { campaignEnding: 'tk_end_b' }, final: true },
  { id: 'nj_c1_cartazes', title: 'O Nome Sujo', trigger: { missions: ['nj_cartazes'] } },
  { id: 'nj_c2_bandeja', title: 'A Bandeja Derretida', trigger: { missions: ['nj_vulcao'] } },
  { id: 'nj_c3_mascara', title: 'Máscara Contra Máscara', trigger: { missions: ['nj_mercador'] } },
  { id: 'nj_end_a', title: 'Final: O Último Furto', trigger: { campaignEnding: 'nj_end_a' }, final: true },
  { id: 'nj_end_b', title: 'Final: O Nome Limpo, a Capa Assumida', trigger: { campaignEnding: 'nj_end_b' }, final: true },
  { id: 'nj_end_c', title: 'Final: O Impostor com Caráter', trigger: { campaignEnding: 'nj_end_c' }, final: true },
  { id: 'my_c1_margens', title: 'O Livro Sem Fim', trigger: { missions: ['my_livro'] } },
  { id: 'my_c2_eco', title: 'O Eco que Responde', trigger: { missions: ['my_caverna'] } },
  { id: 'my_c3_gelo', title: 'A Sílaba no Gelo', trigger: { missions: ['my_neve'] } },
  { id: 'my_c4_vozes', title: 'Três Vozes Diferentes', trigger: { missions: ['my_vozes'] } },
  { id: 'my_end_a', title: 'Final: A Palavra Inteira', trigger: { campaignEnding: 'my_end_a' }, final: true },
  { id: 'my_end_b', title: 'Final: A Palavra Sozinho', trigger: { campaignEnding: 'my_end_b' }, final: true },
  { id: 'my_end_c', title: 'Final: O Livro dos Outros', trigger: { campaignEnding: 'my_end_c' }, final: true },
  { id: 'gr_c1_covil', title: 'O Covil Silencioso', trigger: { missions: ['gr_raiz'] } },
  { id: 'gr_c2_fora', title: 'Pela Primeira Vez Fora', trigger: { missions: ['gr_barco'] } },
  { id: 'gr_c3_chamines', title: 'Três Chaminés Fechadas', trigger: { missions: ['gr_brasa'] } },
  { id: 'gr_c4_espera', title: 'Aprender a Esperar', trigger: { missions: ['gr_helga'] } },
  { id: 'gr_end_a', title: 'Final: O Replantio', trigger: { campaignEnding: 'gr_end_a' }, final: true },
  { id: 'gr_end_b', title: 'Final: A Floresta sem Guardião', trigger: { campaignEnding: 'gr_end_b' }, final: true },
  { id: 'gr_end_c', title: 'Final: Fogo na Floresta', trigger: { campaignEnding: 'gr_end_c' }, final: true },
  { id: 'ic_c1_inverno', title: 'Inverno Solitário', trigger: { missions: ['ic_leite'] } },
  { id: 'ic_c2_degelo', title: 'Primeiro Degelo', trigger: { missions: ['ic_sorvete'] } },
  { id: 'ic_c3_fornalha', title: 'Fogo na Fornalha', trigger: { missions: ['ic_horario'] } },
  { id: 'ic_c4_espelho', title: 'O Espelho do Frio', trigger: { missions: ['ic_lenda'] } },
  { id: 'ic_end_a', title: 'Final: Derreter sem se Desfazer', trigger: { campaignEnding: 'ic_end_a' }, final: true },
  { id: 'ic_end_b', title: 'Final: O Inverno Eterno', trigger: { campaignEnding: 'ic_end_b' }, final: true },
  { id: 'ic_end_c', title: 'Final: A Primavera do Sigma', trigger: { campaignEnding: 'ic_end_c' }, final: true },
  { id: 'sh_c1_suspiros', title: 'O Vilão Cansado', trigger: { missions: ['sh_suspiros'] } },
  { id: 'sh_c2_convite', title: 'Convite pelo Correio', trigger: { missions: ['sh_praca'] } },
  { id: 'sh_c3_aliados', title: 'Aliados Improváveis', trigger: { missions: ['sh_banda'] } },
  { id: 'sh_c4_sombra', title: 'A Sombra Maior', trigger: { missions: ['sh_cassino'] } },
  { id: 'sh_end_a', title: 'Final: Convidado de Honra', trigger: { campaignEnding: 'sh_end_a' }, final: true },
  { id: 'sh_end_b', title: 'Final: O Vilão que Não Precisou de Festa', trigger: { campaignEnding: 'sh_end_b' }, final: true },
  { id: 'sh_end_c', title: 'Final: A Sombra Maior', trigger: { campaignEnding: 'sh_end_c' }, final: true },
  { id: 'sh_end_d', title: 'Final: O Vilão Aposentado', trigger: { campaignEnding: 'sh_end_d' }, final: true },
  { id: 'tf_c1_aposta', title: 'A Aposta Impossível', trigger: { missions: ['tf_aposta'] } },
  { id: 'tf_c2_olho', title: 'Olho na Casa', trigger: { missions: ['tf_brutus'] } },
  { id: 'tf_c3_pecas', title: 'Peças do Golpe', trigger: { missions: ['tf_coroa'] } },
  { id: 'tf_c4_cofre', title: 'O Cofre', trigger: { missions: ['tf_cofre'] } },
  { id: 'tf_end_a', title: 'Final: A Casa Perdeu', trigger: { campaignEnding: 'tf_end_a' }, final: true },
  { id: 'tf_end_b', title: 'Final: O Golpe Perfeito', trigger: { campaignEnding: 'tf_end_b' }, final: true },
  { id: 'tf_end_c', title: 'Final: O Último Troll', trigger: { campaignEnding: 'tf_end_c' }, final: true },
  { id: 'ct_c1_cochilo', title: 'Cochilo Interrompido', trigger: { missions: ['ct_cochilo'] } },
  { id: 'ct_c2_praca', title: 'A Praça Não Para', trigger: { missions: ['ct_praca'] } },
  { id: 'ct_c3_alvorada', title: 'A Alvorada', trigger: { missions: ['ct_alvorada'] } },
  { id: 'ct_c4_topo', title: 'O Topo do Mundo', trigger: { missions: ['ct_sigma'] } },
  { id: 'ct_end_a', title: 'Final: O Silêncio que Ninguém Ouviu', trigger: { campaignEnding: 'ct_end_a' }, final: true },
  { id: 'ct_end_b', title: 'Final: A Soneca Interrompida', trigger: { campaignEnding: 'ct_end_b' }, final: true },
  { id: 'sa_c1_mudo', title: 'O Tambor Mudo', trigger: { missions: ['sa_mudo'] } },
  { id: 'sa_c2_terra', title: 'A Batida da Terra', trigger: { missions: ['sa_pata'] } },
  { id: 'sa_c3_irmao', title: 'Irmão Desafinado', trigger: { missions: ['sa_forja'] } },
  { id: 'sa_c4_escuta', title: 'Aprender a Escutar', trigger: { missions: ['sa_escuta'] } },
  { id: 'sa_c5_silencio', title: 'O Silêncio', trigger: { missions: ['sa_ensaio'] } },
  { id: 'sa_end_a', title: 'Final: A Batida que Faltava', trigger: { campaignEnding: 'sa_end_a' }, final: true },
  { id: 'sa_end_b', title: 'Final: A Festa sem o Tum', trigger: { campaignEnding: 'sa_end_b' }, final: true },
  { id: 'sg_c1_luz', title: 'A Luz que Falha', trigger: { missions: ['sg_luz'] } },
  { id: 'sg_c2_laranja', title: 'O Irmão Laranja', trigger: { missions: ['sg_praca'] } },
  { id: 'sg_c3_sombrio', title: 'Dois Irmãos que se Amam', trigger: { missions: ['sg_cratera'] } },
  { id: 'sg_c4_deposito', title: 'O Depósito do que Sobrou', trigger: { missions: ['sg_violeta'] } },
  { id: 'sg_end_a', title: 'Final: Os Três Troncos', trigger: { campaignEnding: 'sg_end_a' }, final: true },
  { id: 'sg_end_b', title: 'Final: A Luz Absoluta', trigger: { campaignEnding: 'sg_end_b' }, final: true },
  { id: 'sg_end_c', title: 'Final: O Anjo Caído', trigger: { campaignEnding: 'sg_end_c' }, final: true },
  { id: 'se_c1_plano', title: 'O Plano Magnífico', trigger: { missions: ['se_plano'] } },
  { id: 'se_c2_capangas', title: 'Capangas', trigger: { missions: ['se_troll'] } },
  { id: 'se_c3_provas', title: 'As Provas do Trono', trigger: { missions: ['se_coracao'] } },
  { id: 'se_c4_anjo', title: 'O Irmão Anjo', trigger: { missions: ['se_irmao'] } },
  { id: 'se_c5_rebeliao', title: 'A Rebelião', trigger: { missions: ['se_rebeliao'] } },
  { id: 'se_c6_guardiao', title: 'O Guardião do Trono', trigger: { missions: ['se_tank'] } },
  { id: 'se_end_a', title: 'Final: Rei por um Dia', trigger: { campaignEnding: 'se_end_a' }, final: true },
  { id: 'se_end_b', title: 'Final: O Rei Sozinho', trigger: { campaignEnding: 'se_end_b' }, final: true },
  { id: 'se_end_c', title: 'Final: O Irmão do Meio', trigger: { campaignEnding: 'se_end_c' }, final: true },
  { id: 'se_end_d', title: 'Final: O Vilão de Plantão', trigger: { campaignEnding: 'se_end_d' }, final: true },
  { id: 'po_c1_despertar', title: 'O Rei Acorda Molhado', trigger: { missions: ['po_despertar'] } },
  { id: 'po_c2_capitao', title: 'O Diário do Capitão', trigger: { missions: ['po_naufragio'] } },
  { id: 'po_c3_atlantida', title: 'De Volta a Atlântida', trigger: { missions: ['po_chave'] } },
  { id: 'po_c4_extremos', title: 'Os Mares Extremos', trigger: { missions: ['po_gruta'] } },
  { id: 'po_c5_abismo', title: 'Descer ao Abismo', trigger: { missions: ['po_abismo'] } },
  { id: 'po_c6_leviata', title: 'O Leviatã Dorme', trigger: { missions: ['po_leviata'] } },
  { id: 'po_end_a', title: 'Final: O Mar de Todos', trigger: { campaignEnding: 'po_end_a' }, final: true },
  { id: 'po_end_b', title: 'Final: O Mar Fechado', trigger: { campaignEnding: 'po_end_b' }, final: true },
  { id: 'po_end_c', title: 'Final: O Rei Maior', trigger: { campaignEnding: 'po_end_c' }, final: true },

  // ---- cutscenes CURTAS por ação (repetíveis) ----
  { id: 'climb_montanha_sobe', title: 'Subindo a montanha', trigger: { event: 'climb:montanha:sobe' }, repeat: true, short: true },
  { id: 'climb_montanha_desce', title: 'Descendo a montanha', trigger: { event: 'climb:montanha:desce' }, repeat: true, short: true },
  { id: 'climb_vulcao_sobe', title: 'Subindo o vulcão', trigger: { event: 'climb:vulcao:sobe' }, repeat: true, short: true },
  { id: 'climb_vulcao_desce', title: 'Descendo o vulcão', trigger: { event: 'climb:vulcao:desce' }, repeat: true, short: true },
  { id: 'cassino_slot_dog', title: 'Caça-níquel: três cachorros', trigger: { event: 'casino:slot:dog' }, repeat: true, short: true },
  { id: 'cassino_slot_banana', title: 'Caça-níquel: três bananas', trigger: { event: 'casino:slot:banana' }, repeat: true, short: true },
  { id: 'cassino_slot_moai', title: 'Caça-níquel: três moais', trigger: { event: 'casino:slot:moai' }, repeat: true, short: true },
  { id: 'cassino_slot_joker', title: 'Caça-níquel: três coringas', trigger: { event: 'casino:slot:joker' }, repeat: true, short: true },
  { id: 'cassino_slot_gem', title: 'Caça-níquel: três gemas', trigger: { event: 'casino:slot:gem' }, repeat: true, short: true },
  { id: 'cassino_slot_777', title: 'Caça-níquel: JACKPOT 777', trigger: { event: 'casino:slot:seven' }, repeat: true, short: true },
  { id: 'cassino_cara_coroa', title: 'Cara ou coroa: vitória', trigger: { event: 'casino:flip' }, repeat: true, short: true },
  { id: 'cassino_dados', title: 'Dados: vitória', trigger: { event: 'casino:dice' }, repeat: true, short: true },
  { id: 'cassino_roleta', title: 'Roleta: vitória', trigger: { event: 'casino:roulette' }, repeat: true, short: true },
  { id: 'cassino_cartas', title: 'Cartas: vitória', trigger: { event: 'casino:cards' }, repeat: true, short: true },
  { id: 'bau_tesouro', title: 'Baú do tesouro', trigger: { event: 'chest:open' }, repeat: true, short: true },
  { id: 'subiu_de_nivel', title: 'Subiu de nível', trigger: { event: 'level:up' }, repeat: true, short: true },
];

export const CUTSCENE_BY_ID: Record<string, CutsceneDef> = Object.fromEntries(CUTSCENES.map((c) => [c.id, c]));

/** Prefixo da bandeira (por save) que marca a cutscene como já exibida. */
export const CUTSCENE_FLAG_PREFIX = 'cs:';
export const cutsceneFlag = (id: string) => `${CUTSCENE_FLAG_PREFIX}${id}`;

export function getCutscene(id: string | null | undefined): CutsceneDef | null {
  return (id && CUTSCENE_BY_ID[id]) || null;
}

/**
 * TODAS as cutscenes de história que a conclusão de `missionId` libera, na ORDEM DO REGISTRO (CUTSCENES). Quando o gatilho lista várias
 * missões, só libera se TODAS já estiverem concluídas (`isCompleted`), ou seja, na última que fechar. `alreadySeen` evita repetir.
 * Uma missão pode fechar duas cenas (ex.: mar_sea_beast fecha "A Queda do Leviatã" e, se o resto já estiver feito, "O Mar em Paz").
 */
export function cutscenesForMission(missionId: string, isCompleted: (missionId: string) => boolean, alreadySeen: (cutsceneId: string) => boolean = () => false): CutsceneDef[] {
  const out: CutsceneDef[] = [];
  for (const c of CUTSCENES) {
    if (!('missions' in c.trigger) || !c.trigger.missions.includes(missionId)) continue;
    if (alreadySeen(c.id)) continue;
    if (c.trigger.missions.every((m) => m === missionId || isCompleted(m))) out.push(c);
  }
  return out;
}

/** Compatível com o uso antigo: só a PRIMEIRA cutscene (ou null). Prefira `cutscenesForMission`. */
export function cutsceneForMission(missionId: string, isCompleted: (missionId: string) => boolean, alreadySeen: (cutsceneId: string) => boolean = () => false): CutsceneDef | null {
  return cutscenesForMission(missionId, isCompleted, alreadySeen)[0] ?? null;
}

/** A cutscene curta de um evento de ação (ver SHORT_EVENTS), ou null. */
export function cutsceneForEvent(event: string): CutsceneDef | null {
  return CUTSCENES.find((c) => 'event' in c.trigger && c.trigger.event === event) ?? null;
}

/** Evento do caça-níquel para 3 símbolos iguais (ids de SLOT_SYMBOLS); null se não forem 3 iguais. */
export function slotWinEvent(ids: readonly string[]): string | null {
  return ids.length === 3 && ids[0] === ids[1] && ids[1] === ids[2] ? `casino:slot:${ids[0]}` : null;
}

/** A cutscene do final de uma campanha (id do final), ou null. */
export function cutsceneForCampaignEnding(endingId: string): CutsceneDef | null {
  return CUTSCENES.find((c) => 'campaignEnding' in c.trigger && c.trigger.campaignEnding === endingId) ?? null;
}

export function cutsceneForEnding(ending: EndingKind): CutsceneDef | null {
  return CUTSCENES.find((c) => 'ending' in c.trigger && c.trigger.ending === ending) ?? null;
}

/** Fila simples (pura): evita duplicar e respeita o que já foi visto. */
export function enqueueCutscene(queue: string[], id: string, alreadySeen: (cutsceneId: string) => boolean): string[] {
  if (!CUTSCENE_BY_ID[id] || alreadySeen(id) || queue.includes(id)) return queue;
  return [...queue, id];
}

/** Enfileira várias de uma vez, na ordem dada (duplicadas, desconhecidas e já vistas são ignoradas). */
export function enqueueCutscenes(queue: string[], ids: readonly string[], alreadySeen: (cutsceneId: string) => boolean): string[] {
  return ids.reduce((q, id) => enqueueCutscene(q, id, alreadySeen), queue);
}
