/**
 * Fila dos efeitos de mundo e de interface (Parte 7): números flutuantes, estouro de baú, faixa de missão e ícones que voam.
 * Fica FORA do React para qualquer tela avisar ("coletei 25 moedas aqui") sem prop drilling. Um único relógio de 33 ms roda SÓ enquanto
 * há algo para animar (parado = zero custo). Só apresentação: nada aqui altera moedas, XP, diamantes ou itens.
 */
import { Dimensions, type View } from 'react-native';
import type { RefObject } from 'react';
import { getSettings } from '@/game/state/settingsState';
import type { Rarity } from '@/game/items/rarity';
import { BannerQueue, chestSpec, FLY_MS, PopList, type ChestSpec, type PopKind, type Pt, type WorldJuiceOpts } from './worldJuice';

export interface MissionBannerData {
  title: string;
  coins?: number;
  xp?: number;
  diamonds?: number;
}

export interface ChestBurst {
  id: number;
  x: number;
  y: number;
  spec: ChestSpec;
  age: number;
}

export interface FlyReq {
  id: number;
  node: unknown;
  from: Pt;
  to: Pt;
  target: string;
  age: number;
}

export const worldFx = {
  pops: new PopList(),
  bursts: [] as ChestBurst[],
  banners: new BannerQueue<MissionBannerData>(),
  flies: [] as FlyReq[],
  /** Última vez (ms de relógio) em que um ícone chegou em cada alvo ("coin", "gem", "equip0"...). */
  lastLand: {} as Record<string, number>,
  clock: 0,
  /** A faixa de VITÓRIA está na tela: o aviso de conquista desce para a base. */
  victoryBanner: false,
};

const listeners = new Set<() => void>();
let version = 0;
let timer: ReturnType<typeof setInterval> | null = null;
let nextId = 1;
const targets = new Map<string, RefObject<View | null>[]>();
let lastTouch: Pt | null = null;

/** Opções dos efeitos: MODO LEVE simplifica; `reduce` = REDUZIR TREMOR E CLARÃO (Opções > Jogo). */
export function worldJuiceOpts(): WorldJuiceOpts {
  return { light: !!getSettings().lightMode, reduce: !!getSettings().reduceFx };
}

export function subscribeWorldFx(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export const worldFxVersion = () => version;

function notify() {
  version++;
  listeners.forEach((l) => l());
}

function busy(): boolean {
  return worldFx.pops.items.length > 0 || worldFx.bursts.length > 0 || worldFx.banners.current !== null || worldFx.banners.pending > 0 || worldFx.flies.length > 0 || recentLand();
}

/** Um ícone acabou de chegar: o relógio segue por mais 300 ms para o contador terminar o pulinho. */
function recentLand(): boolean {
  for (const k in worldFx.lastLand) if (worldFx.clock - worldFx.lastLand[k] < 300) return true;
  return false;
}

/** Avança todos os efeitos (exportado para os testes; o relógio real chama a cada 33 ms). */
export function stepWorldFx(dt: number, o: WorldJuiceOpts = worldJuiceOpts()) {
  worldFx.clock += dt;
  worldFx.pops.step(dt, o);
  for (const b of worldFx.bursts) b.age += dt;
  worldFx.bursts = worldFx.bursts.filter((b) => b.age < b.spec.life);
  worldFx.banners.step(dt);
  const dur = o.reduce ? FLY_MS * 0.6 : FLY_MS;
  for (const f of worldFx.flies) {
    f.age += dt;
    if (f.age >= dur && worldFx.lastLand[f.target] !== worldFx.clock) worldFx.lastLand[f.target] = worldFx.clock;
  }
  worldFx.flies = worldFx.flies.filter((f) => f.age < dur);
}

function ensureTimer() {
  if (timer) return;
  let last = Date.now();
  timer = setInterval(() => {
    const now = Date.now();
    const dt = Math.min(100, now - last);
    last = now;
    stepWorldFx(dt);
    notify();
    if (!busy() && timer) {
      clearInterval(timer);
      timer = null;
    }
  }, 33);
}

/** Número que sobe de um ponto do mundo (coordenadas do mapa). */
export function popNumber(x: number, y: number, text: string, kind: PopKind, color?: string) {
  worldFx.pops.add({ x, y, text, kind, color });
  ensureTimer();
  notify();
}

/** Estouro colorido de baú, pela raridade do que saiu (`'coins'` = só moedas). */
export function popChest(x: number, y: number, rarity: Rarity | 'coins') {
  worldFx.bursts.push({ id: nextId++, x, y, spec: chestSpec(rarity, worldJuiceOpts()), age: 0 });
  if (worldFx.bursts.length > 6) worldFx.bursts.shift();
  ensureTimer();
  notify();
}

/** Faixa dourada de missão concluída (uma de cada vez). */
export function showMissionBanner(d: MissionBannerData) {
  worldFx.banners.push(d);
  ensureTimer();
  notify();
}

export function setVictoryBanner(active: boolean) {
  if (worldFx.victoryBanner === active) return;
  worldFx.victoryBanner = active;
  notify();
}

/** Guarda onde foi o último toque (de qualquer tela), para o ícone que voa sair do botão apertado. */
export function setLastTouch(x: number, y: number) {
  lastTouch = { x, y };
}
export const getLastTouch = () => lastTouch;

/** Um alvo para os ícones que voam (o contador de moedas, a barra de equipados...). O último registrado vale; ao sair, volta o anterior. */
export function registerFlyTarget(name: string, ref: RefObject<View | null>): () => void {
  const stack = targets.get(name) ?? [];
  stack.push(ref);
  targets.set(name, stack);
  return () => {
    const cur = targets.get(name);
    if (!cur) return;
    const i = cur.indexOf(ref);
    if (i >= 0) cur.splice(i, 1);
    if (cur.length === 0) targets.delete(name);
  };
}

function defaultTarget(): Pt {
  const { width } = Dimensions.get('window');
  return { x: width - 70, y: 26 };
}

/**
 * Faz um ícone voar do último toque até o alvo `target` (ou até o canto superior direito se o alvo não existir na tela).
 * `node` é o desenho do ícone. Sem alvo medido ou sem origem, usa os padrões: nunca falha.
 */
export function flyIcon(node: unknown, target: string, opts: { from?: Pt; reverse?: boolean } = {}) {
  const touch = opts.from ?? lastTouch ?? { x: Dimensions.get('window').width / 2, y: Dimensions.get('window').height / 2 };
  const push = (spot: Pt) => {
    // `reverse`: o ícone sai do alvo e vai até o toque (pagar: a moeda sai do contador e chega no botão de compra).
    worldFx.flies.push({ id: nextId++, node, from: opts.reverse ? spot : touch, to: opts.reverse ? touch : spot, target, age: 0 });
    if (worldFx.flies.length > 8) worldFx.flies.shift();
    ensureTimer();
    notify();
  };
  const stack = targets.get(target);
  const ref = stack ? stack[stack.length - 1] : undefined;
  const v = ref?.current;
  if (v && typeof v.measureInWindow === 'function') {
    let done = false;
    v.measureInWindow((x, y, w, h) => {
      if (done) return;
      done = true;
      push(Number.isFinite(x) && (w > 0 || h > 0) ? { x: x + w / 2, y: y + h / 2 } : defaultTarget());
    });
    setTimeout(() => {
      if (!done) {
        done = true;
        push(defaultTarget());
      }
    }, 120);
  } else push(defaultTarget());
}

/** Limpa tudo (trocar de tela, testes). */
export function resetWorldFx() {
  worldFx.pops.clear();
  worldFx.bursts = [];
  worldFx.banners.clear();
  worldFx.flies = [];
  worldFx.lastLand = {};
  worldFx.clock = 0;
  worldFx.victoryBanner = false;
  lastTouch = null;
  targets.clear();
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  notify();
}
