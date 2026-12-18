import { getLang } from '@/game/i18n/i18n';
import type { Lang } from '@/game/i18n/translations';
import { ITEMS } from './itemDefs';
import { GEAR } from './gearDefs';
import { ARMORS } from './armorDefs';
import { BAGS, type BagEffects } from './bags';
import { itemBonusLines } from './itemBonusText';
import { NIGHT_STOCK } from './shopCycle';

/**
 * Linhas de EFEITO da ficha de um produto (loja), nos 5 idiomas. Todo número sai da definição real do item, da armadura
 * ou da mochila: o texto da ficha nunca diverge do que o jogo aplica. Fica separado de itemBonusText.ts (que só trata
 * os bônus de raridade) e é puro, sem React nem estado.
 */
type Five = [string, string, string, string, string];
const LANGS: Lang[] = ['pt', 'en', 'es', 'fr', 'ja'];
const pick = (v: Five, lang: Lang): string => v[LANGS.indexOf(lang)];
const fill = (tpl: string, vars: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k]));

/** 0,5 em pt/es/fr e 0.5 em en/ja; inteiros sem casa decimal. */
export function fmtNum(n: number, lang: Lang = getLang()): string {
  const r = Math.round(n * 10) / 10;
  const s = Number.isInteger(r) ? String(r) : r.toFixed(1);
  return lang === 'en' || lang === 'ja' ? s : s.replace('.', ',');
}

const TPL = {
  heal: ['Recupera {n} de vida.', 'Restores {n} HP.', 'Recupera {n} de vida.', 'Rend {n} PV.', 'HPを{n}回復。'] as Five,
  energy: ['Recupera {n} de energia.', 'Restores {n} energy.', 'Recupera {n} de energía.', 'Rend {n} d’énergie.', 'エネルギーを{n}回復。'] as Five,
  speed: ['+{n}% de velocidade de movimento.', '+{n}% movement speed.', '+{n}% de velocidad de movimiento.', '+{n} % de vitesse de déplacement.', '移動速度+{n}%。'] as Five,
  guard: ['Você recebe {n}% menos dano.', 'You take {n}% less damage.', 'Recibes {n}% menos daño.', 'Vous subissez {n} % de dégâts en moins.', '受けるダメージ-{n}%。'] as Five,
  damage: ['+{n}% de dano em todos os golpes.', '+{n}% damage on every hit.', '+{n}% de daño en todos los golpes.', '+{n} % de dégâts sur tous les coups.', 'すべての攻撃のダメージ+{n}%。'] as Five,
  shieldCost: ['O escudo gasta {n}% menos energia.', 'Your shield uses {n}% less energy.', 'El escudo gasta {n}% menos energía.', 'Le bouclier consomme {n} % d’énergie en moins.', 'シールドの消費エネルギー-{n}%。'] as Five,
  bomb: ['Arremessa no oponente: {n} de dano (só em luta; o escudo bloqueia).', 'Thrown at the opponent: {n} damage (fights only; a shield blocks it).', 'Se lanza al oponente: {n} de daño (solo en combate; el escudo lo bloquea).', 'Lancée sur l’adversaire : {n} de dégâts (combat seulement ; le bouclier la bloque).', '相手に投げつける：ダメージ{n}（戦闘中のみ。シールドで防げる）。'] as Five,
  breath: ['Devolve {n} segundos de fôlego no mergulho.', 'Gives back {n} seconds of breath while diving.', 'Devuelve {n} segundos de aire al bucear.', 'Rend {n} secondes de souffle en plongée.', '潜水中に息を{n}秒ぶん回復。'] as Five,
  breathBuff: ['Gasta {n}% menos ar no mergulho.', 'Uses {n}% less air while diving.', 'Gasta {n}% menos aire al bucear.', 'Consomme {n} % d’air en moins en plongée.', '潜水中の空気の消費-{n}%。'] as Five,
  weapon: ['Equipamento: fica na sua mão.', 'Equipment: stays in your hand.', 'Equipo: se queda en tu mano.', 'Équipement : reste en main.', '装備：手に持って使う。'] as Five,
  shield: ['Equipamento: você o carrega.', 'Equipment: you carry it.', 'Equipo: lo llevas contigo.', 'Équipement : vous le portez.', '装備：持ち歩いて使う。'] as Five,
  night: ['Só aparece nas lojas à noite.', 'Only sold in shops at night.', 'Solo aparece en las tiendas de noche.', 'Vendu dans les boutiques la nuit seulement.', '夜の店にしか並ばない。'] as Five,
  regen: ['Recupera {n} de vida por segundo.', 'Restores {n} HP per second.', 'Recupera {n} de vida por segundo.', 'Rend {n} PV par seconde.', '毎秒HPを{n}回復。'] as Five,
  breathCap: ['+{n} segundos de fôlego.', '+{n} seconds of breath.', '+{n} segundos de aire.', '+{n} secondes de souffle.', '息が{n}秒長く続く。'] as Five,
  bagCoin: ['+{n}% de moedas ganhas.', '+{n}% coins earned.', '+{n}% de monedas ganadas.', '+{n} % de pièces gagnées.', '獲得コイン+{n}%。'] as Five,
  bagXp: ['+{n}% de XP ganho.', '+{n}% XP earned.', '+{n}% de XP ganado.', '+{n} % d’XP gagné.', '獲得XP+{n}%。'] as Five,
  bagSpeed: ['Passos Leves: +{n}% de velocidade ao andar.', 'Light Steps: +{n}% walking speed.', 'Pasos ligeros: +{n}% de velocidad al caminar.', 'Pas légers : +{n} % de vitesse de marche.', '軽い足取り：歩く速さ+{n}%。'] as Five,
  bagHeal: ['+{n}% de cura nos itens de vida.', '+{n}% healing from healing items.', '+{n}% de curación en los objetos de vida.', '+{n} % de soin avec les objets de vie.', '回復アイテムの回復量+{n}%。'] as Five,
  bagWeight: ['Os itens pesam {n}% menos.', 'Items weigh {n}% less.', 'Los objetos pesan {n}% menos.', 'Les objets pèsent {n} % de moins.', 'アイテムの重さ-{n}%。'] as Five,
};

/** Itens que não têm efeito numérico, mas têm uma função que vale dizer na ficha. */
const PLAIN_LINE: Record<string, Five> = {
  piolet: [
    'Ferramenta: deixa você subir as paredes escarpadas da montanha de neve e do vulcão.',
    'Tool: lets you climb the steep walls of the snow mountain and the volcano.',
    'Herramienta: te deja subir las paredes escarpadas de la montaña de nieve y del volcán.',
    'Outil : permet de gravir les parois abruptes de la montagne enneigée et du volcan.',
    '道具：雪山と火山の険しい壁を登れるようになる。',
  ],
  meme_token: [
    'Não faz nada. É só engraçado ter.',
    'Does nothing. It’s just funny to own.',
    'No hace nada. Solo da gracia tenerla.',
    'Ne sert à rien. C’est juste drôle d’en avoir un.',
    '何の効果もない。持っているだけでおもしろい。',
  ],
};

const pct = (mult: number, up: boolean) => Math.round(Math.abs((up ? mult - 1 : 1 - mult)) * 100);

/** Efeitos de um item de loja (consumível, comida, equipamento, ferramenta), mais os bônus de raridade e o aviso "só à noite". */
export function itemEffectLines(id: string, lang: Lang = getLang(), opts: { night?: boolean } = {}): string[] {
  const d = ITEMS[id];
  if (!d) return [];
  const T = (k: keyof typeof TPL, v: Record<string, string | number>) => fill(pick(TPL[k], lang), v);
  const out: string[] = [];
  const gear = GEAR[id];
  if (gear?.kind === 'weapon') out.push(pick(TPL.weapon, lang));
  if (gear?.kind === 'shield') out.push(pick(TPL.shield, lang));
  for (const e of d.effects) {
    if (e.kind === 'heal') out.push(T('heal', { n: e.amount }));
    else if (e.kind === 'energy') out.push(T('energy', { n: e.amount }));
    else if (e.kind === 'speed') out.push(T('speed', { n: pct(e.mult, true) }));
    else if (e.kind === 'guard') out.push(T('guard', { n: pct(e.mult, false) }));
    else if (e.kind === 'damage') out.push(T('damage', { n: pct(e.mult, true) }));
    else if (e.kind === 'shieldCost') out.push(T('shieldCost', { n: pct(e.mult, false) }));
    else if (e.kind === 'bomb') out.push(T('bomb', { n: e.amount }));
    else if (e.kind === 'breath') out.push(T('breath', { n: e.seconds }));
    else if (e.kind === 'breathBuff') out.push(T('breathBuff', { n: pct(e.drainMult, false) }));
  }
  if (PLAIN_LINE[id]) out.push(pick(PLAIN_LINE[id], lang));
  out.push(...itemBonusLines(id, lang));
  if (opts.night !== false && NIGHT_STOCK.includes(id)) out.push(pick(TPL.night, lang));
  return out;
}

/** Efeitos de uma armadura: regeneração por segundo e, se houver, fôlego e gasto de ar do mergulho. */
export function armorEffectLines(id: string, lang: Lang = getLang()): string[] {
  const a = ARMORS[id];
  if (!a) return [];
  const T = (k: keyof typeof TPL, v: Record<string, string | number>) => fill(pick(TPL[k], lang), v);
  const out = [T('regen', { n: fmtNum(a.regenPerSec, lang) })];
  if (a.breath?.capacitySec) out.push(T('breathCap', { n: a.breath.capacitySec }));
  if (a.breath?.drainMult && a.breath.drainMult < 1) out.push(T('breathBuff', { n: pct(a.breath.drainMult, false) }));
  return out;
}

/** Efeitos de uma mochila (o que ela dá além dos espaços e do peso). */
export function bagEffectLines(id: string, lang: Lang = getLang()): string[] {
  const b = BAGS[id];
  if (!b) return [];
  const e: Partial<BagEffects> = b.effects;
  const T = (k: keyof typeof TPL, v: Record<string, string | number>) => fill(pick(TPL[k], lang), v);
  const out: string[] = [];
  if (e.coinMult && e.coinMult > 1) out.push(T('bagCoin', { n: pct(e.coinMult, true) }));
  if (e.xpMult && e.xpMult > 1) out.push(T('bagXp', { n: pct(e.xpMult, true) }));
  if (e.speedMult && e.speedMult > 1) out.push(T('bagSpeed', { n: pct(e.speedMult, true) }));
  if (e.healMult && e.healMult > 1) out.push(T('bagHeal', { n: pct(e.healMult, true) }));
  if (e.weightMult && e.weightMult < 1) out.push(T('bagWeight', { n: pct(e.weightMult, false) }));
  return out;
}
