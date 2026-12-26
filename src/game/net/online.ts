/** Sessão online: o host é o mini servidor; a API só apresenta os aparelhos. */
import { sha256 } from 'js-sha256';
import { createHost, type Pos } from './hostCore';
import { PeerConnection } from './rtc';
import { applyFlags, readFlags, VISIT_SLOT, type Flags } from './worldSync';
import { listSlots, type SaveData } from '@/game/state/saveState';
import { getSession } from '@/game/state/session';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getGuest, setGuest, type Guest } from './guestStore';
import { duel, enableSafe, inReach, isSafe, onDuel, queueHit, resetDuel } from './pvp';
import { createDuels, type DuelOp } from './duels';
let duels: ReturnType<typeof createDuels> | null = null;
import { getPlayerStateSnapshot } from '@/game/state/playerState';

const API = process.env.EXPO_PUBLIC_API_URL || 'https://server-meme-fighter.vercel.app';
// Vai dentro do APK: barra scripts simples, mas não quem desmonta o app. Nunca commitar o valor.
const APP_KEY = process.env.EXPO_PUBLIC_APP_KEY || '';
export type Peer = { id: string; name: string; char: string; buffer: Pos[]; host?: boolean; info?: Info };
export type Info = { hp: number; en: number; lv: number; safe: boolean };
export const online = { status: 'off' as 'off' | 'connecting' | 'on' | 'error', error: '', code: '', isHost: false, peers: new Map<string, Peer>(), version: 0 };
const listeners = new Set<() => void>();
export const subscribe = (f: () => void) => (listeners.add(f), () => void listeners.delete(f));
const changed = () => (online.version++, listeners.forEach((f) => f()));

const rnd = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
// Identidade fixa do aparelho: é por ela que o host devolve o progresso do convidado.
let id = rnd();
let secret = rnd() + rnd();
// Chave da caixa de convites: separada do segredo, que o host conhece.
let mail = rnd() + rnd();
let loaded = false;
async function identity() {
  if (loaded) return;
  try {
    const old = JSON.parse((await AsyncStorage.getItem('meme_fighter_net_id')) ?? 'null');
    if (old) ({ id, secret, mail = mail } = old);
    if (!old?.mail) await AsyncStorage.setItem('meme_fighter_net_id', JSON.stringify({ id, secret, mail }));
    loaded = true;
  } catch {
    // sem armazenamento: identidade só desta vez
  }
}
let me = { name: '', char: '', x: 0, y: 0, here: false, info: undefined as Info | undefined };
let timers: ReturnType<typeof setInterval>[] = [];
let conns: any[] = [];
let hostKey = '';
let session = 0;
// Mundo da sala: preso ao primeiro pedido, para progresso de um mundo nunca cair em outro.
let bound: { slot: number; createdAt: number } | null = null;
let inbox: { w: number; f: Flags }[] = [];
const pending = new Map<string, Guest>();
let lastSave = 0;
let relayHit: (from: string, to: string, dmg: number) => void = () => {};
let toPeers: any[] = [];
let onWorld: ((w: World | null) => void) | null = null;
const reliable = (ch: any, msg: object) => ch?.readyState === 'open' && ch.send(JSON.stringify(msg));

type World = SaveData & { mine?: Omit<Guest, 'secret'> };
async function hostWorld(pid: string, key: string): Promise<World | null> {
  const s = getSession();
  if (!bound && s && s.slot >= 0) bound = { slot: s.slot, createdAt: s.createdAt };
  const data = bound ? (await listSlots(bound.slot + 1))[bound.slot] : null;
  if (!data || data.createdAt !== bound?.createdAt) return null;
  const live = getSession()?.createdAt === bound.createdAt ? getGuest(pid) : undefined;
  const rec = pending.get(pid) ?? live ?? (data.ext?.guests as Record<string, Guest> | undefined)?.[pid];
  if (rec && rec.secret !== key) return null;
  // Os registros dos outros convidados (com segredos) nunca saem do host.
  return { ...data, ext: { ...data.ext, guests: {} }, mine: rec && { state: rec.state, pos: rec.pos } };
}
/** Convidado pede a cópia do mundo. Nulo: o host ainda não entrou no mundo dele. */
export const requestWorld = () =>
  new Promise<World | null>((done) => {
    onWorld = done;
    reliable(toPeers[0], { k: 'world?' });
    setTimeout(() => done(null), 8000);
  });
/** Chamado dentro do mundo. No host, devolve quantas conquistas novas precisam ser salvas. */
export function syncWorld(pos?: { x: number; y: number }): number {
  const s = getSession();
  if (online.status !== 'on' || !s) return 0;
  const mine = online.isHost ? bound?.createdAt === s.createdAt && s.slot >= 0 : s.slot === VISIT_SLOT;
  if (!mine) return 0;
  let n = 0;
  if (online.isHost) {
    let moved = false;
    pending.forEach((g, pid) => (moved = setGuest(pid, g) || moved));
    pending.clear();
    if (moved && Date.now() - lastSave > 10000) {
      lastSave = Date.now();
      n++;
    }
  } else if (pos) reliable(toPeers[0], { k: 'me', state: getPlayerStateSnapshot(), pos: { ...pos, facing: 'down' } });
  for (const m of inbox.splice(0)) if (m.w === s.createdAt) n += applyFlags(m.f);
  const msg = { k: 'flags', w: s.createdAt, f: readFlags() };
  toPeers.forEach((ch) => reliable(ch, msg));
  return n;
}
let retries = 0;
const FINAL = ['full', 'denied', 'no_room', 'no_webrtc'];

async function api(body: object): Promise<any> {
  const d = JSON.stringify(body);
  const t = Date.now();
  const r = await fetch(`${API}/api/signal`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t, d, s: sha256.hmac(APP_KEY, `${t}.${d}`) }) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'server');
  return j;
}
/** Espera os candidatos de rede para mandar oferta/resposta de uma vez só. */
const gathered = (pc: any) =>
  new Promise<string>((done) => {
    const end = () => done(JSON.stringify(pc.localDescription));
    if (pc.iceGatheringState === 'complete') return end();
    pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && end();
    setTimeout(end, 4000);
  });
const send = (ch: any, msg: object) => {
  // Canal cheio: descarta a posição velha em vez de acumular atraso.
  if (ch?.readyState === 'open' && ch.bufferedAmount < 16000) ch.send(JSON.stringify(msg));
};
function upsert(pid: string, name: string, char: string, x: number, y: number, here: boolean, host = false, info?: Info) {
  const p = online.peers.get(pid) ?? { id: pid, name, char, buffer: [] };
  const isNew = !online.peers.has(pid) || p.char !== char;
  p.name = name;
  p.host = host;
  p.info = info;
  p.char = char;
  p.buffer = here ? [...p.buffer.slice(-5), { x, y, t: Date.now() }] : [];
  online.peers.set(pid, p);
  if (isNew) changed();
}
/** Chamado pelo mundo ~10x por segundo. */
export const myName = () => me.name;
export const setMyState = (s: Partial<typeof me>) => Object.assign(me, s);

/** Golpe em outro jogador: o host confere antes de entregar. */
export function sendHit(to: string, dmg: number) {
  if (online.isHost) relayHit(id, to, dmg);
  else reliable(toPeers[0], { k: 'hit', to, dmg });
}

export const myId = () => id;
export const friendCode = async () => (await identity(), sha256(`friend:${mail}`).slice(0, 8).toUpperCase());
export type Friend = { code: string; name: string };
export const listFriends = async (): Promise<Friend[]> => JSON.parse((await AsyncStorage.getItem('meme_fighter_friends').catch(() => null)) ?? '[]');
/** Quem já entrou na sua sala fica na lista para ser convidado de novo. */
async function remember(friend: Friend) {
  const rest = (await listFriends()).filter((f) => f.code !== friend.code);
  await AsyncStorage.setItem('meme_fighter_friends', JSON.stringify([friend, ...rest].slice(0, 10))).catch(() => {});
}
export const sendInvite = (to: string) => api({ op: 'invite', code: online.code, key: hostKey, to: to.toUpperCase(), me: mail, name: me.name });
export type Inbox = { invites: { from: string; name: string; room: string }[]; declined: { to: string }[] };
/** Nulo para quem nunca abriu o multiplayer: essa pessoa não consulta a API. */
export async function checkInbox(): Promise<Inbox | null> {
  if (!(await AsyncStorage.getItem('meme_fighter_net_id'))) return null;
  await identity();
  return api({ op: 'inbox', me: mail });
}
export const answerInvite = (from: string, accept: boolean) => api({ op: 'respond', me: mail, from, accept });

export function duelAction(op: DuelOp, other: string = id) {
  if (op === 'accept' || op === 'decline') duel.incoming = '';
  if (online.isHost) duels?.handle(id, op, other);
  else reliable(toPeers[0], { k: 'duel', op, other });
  changed();
}

export function leave(error = '') {
  session++;
  timers.forEach((t) => clearInterval(t));
  conns.forEach((c) => c.close());
  timers = [];
  conns = [];
  if (hostKey) api({ op: 'close', code: online.code, key: hostKey }).catch(() => {});
  hostKey = '';
  bound = null;
  inbox = [];
  enableSafe();
  resetDuel();
  duels = null;
  toPeers = [];
  online.peers.clear();
  Object.assign(online, { status: error ? 'error' : 'off', error, code: '', isHost: false });
  changed();
}

export async function hostRoom(name: string) {
  leave();
  if (!PeerConnection) return leave('no_webrtc');
  const mine = session;
  await identity();
  me.name = name;
  online.status = 'connecting';
  changed();
  try {
    const room = await api({ op: 'create' });
    if (mine !== session) return;
    hostKey = room.key;
    Object.assign(online, { status: 'on', code: room.code, isHost: true });
    changed();
    const core = createHost(id, () => {});
    const guests = new Map<string, { pc: any; fast?: any; seen: number; name: string; char: string; x: number; y: number; here: boolean; key: string; info?: Info }>();
    const drop = (pid: string) => {
      toPeers = toPeers.filter((c) => c !== (guests.get(pid) as any)?.safe);
      guests.get(pid)?.pc.close();
      guests.delete(pid);
      core.leave(pid);
      duels?.drop(pid);
      online.peers.delete(pid);
      changed();
    };
    const accept = async (pid: string, offer: string) => {
      const pc = new PeerConnection({ iceServers: room.ice });
      conns.push(pc);
      pc.ondatachannel = ({ channel }: any) => {
        channel.onmessage = ({ data }: any) => {
          const m = JSON.parse(data);
          if (m.k === 'hello') {
            const res = core.join(m.id, m.secret);
            const old = guests.get(pid);
            if (res.ok && old && old.pc !== pc) old.pc.close(); // reconexão: fecha a ligação antiga
            if (!res.ok || m.id !== pid) return send(channel, { k: 'no', reason: res.ok ? 'denied' : res.reason });
            guests.set(pid, { pc, seen: Date.now(), name: String(m.name).slice(0, 18), char: '', x: 0, y: 0, here: false, key: String(m.secret) });
            send(channel, { k: 'welcome' });
            if (/^[0-9A-F]{8}$/.test(m.fc)) remember({ code: m.fc, name: String(m.name).slice(0, 18) });
            toPeers = [...toPeers.filter((c) => c !== (old as any)?.safe), channel];
            (guests.get(pid) as any).safe = channel;
          }
          const g = guests.get(pid);
          if (!g || g.pc !== pc) return;
          g.seen = Date.now();
          if (m.k === 'world?') hostWorld(pid, g.key).then((data) => reliable(channel, { k: 'world', data })).catch(() => {});
          if (m.k === 'flags' && inbox.length < 50) inbox.push(m);
          if (m.k === 'me' && data.length < 20000 && m.state && typeof m.state.coins === 'number') pending.set(pid, { secret: g.key, state: m.state, pos: m.pos ?? null });
          if (m.k === 'hit') relayHit(pid, String(m.to), Number(m.dmg));
          if (m.k === 'duel') duels?.handle(pid, m.op, String(m.other));
          if (m.k === 'p') {
            g.fast = channel;
            Object.assign(g, { char: String(m.char), x: Number(m.x) || 0, y: Number(m.y) || 0, here: !!m.here, info: m.info });
            upsert(pid, g.name, g.char, g.x, g.y, g.here, false, g.info);
          }
        };
      };
      await pc.setRemoteDescription(JSON.parse(offer));
      await pc.setLocalDescription(await pc.createAnswer());
      await api({ op: 'reply', code: room.code, key: room.key, peer: pid, answer: await gathered(pc) });
    };
    duels = createDuels(
      (to, e) => {
        if (to === id) return void (onDuel(e, id), changed());
        reliable((guests.get(to) as any)?.safe, { k: 'duel', e });
      },
      (p) => !!(p === id ? me : guests.get(p))?.here,
    );
    timers.push(setInterval(() => duels?.tick(), 1000));
    const lastHit = new Map<string, number>();
    relayHit = (from, to, dmg) => {
      const at = (p: string) => (p === id ? me : guests.get(p));
      const a = at(from);
      const b = at(to);
      // Os dois sem modo seguro, perto um do outro, e sem metralhar golpes.
      const rule = duels?.rule(from, to);
      if (from === to || !a?.here || !b?.here || rule === 'blocked') return;
      if (rule !== 'duel' && (a.info?.safe !== false || b.info?.safe !== false)) return;
      if (!inReach(a, b, 90) || Date.now() - (lastHit.get(from) ?? 0) < 200) return;
      lastHit.set(from, Date.now());
      if (to === id) queueHit(dmg, rule === 'duel');
      else reliable((guests.get(to) as any).safe, { k: 'hit', dmg, duel: rule === 'duel' });
    };
    const busy = new Set<string>();
    timers.push(
      setInterval(async () => {
        const res = await api({ op: 'poll', code: room.code, key: room.key }).catch(() => null);
        for (const o of res?.offers ?? []) {
          if (mine !== session || busy.has(o.peer)) continue;
          busy.add(o.peer);
          accept(o.peer, o.offer).catch(() => {}).finally(() => busy.delete(o.peer));
        }
      }, 2000),
      setInterval(() => {
        const players = [{ id, ...me, h: true }, ...[...guests].map(([pid, g]) => ({ id: pid, name: g.name, char: g.char, x: g.x, y: g.y, here: g.here, info: g.info }))];
        guests.forEach((g, pid) => {
          if (Date.now() - g.seen > 8000) return drop(pid);
          send(g.fast, { k: 's', players: players.filter((p) => p.id !== pid) });
        });
      }, 100),
    );
  } catch (e) {
    if (mine === session) leave((e as Error).message);
  }
}

/** Queda no meio do jogo: tenta voltar até 5 vezes. */
function retry(code: string, name: string, reason: string) {
  if (!retries || retries > 5 || FINAL.includes(reason)) return leave(reason);
  retries++;
  leave();
  const mine = session;
  Object.assign(online, { status: 'connecting', code });
  changed();
  setTimeout(() => mine === session && joinRoom(code, name, true), 3000);
}

export async function joinRoom(code: string, name: string, again = false) {
  if (!again) retries = 0;
  leave();
  if (!PeerConnection) return leave('no_webrtc');
  const mine = session;
  await identity();
  if (mine !== session) return;
  me.name = name;
  Object.assign(online, { status: 'connecting', code: code.toUpperCase() });
  changed();
  try {
    const { ice } = await api({ op: 'ice' });
    const pc = new PeerConnection({ iceServers: ice });
    conns.push(pc);
    const safe = pc.createDataChannel('a');
    const fast = pc.createDataChannel('p', { ordered: false, maxRetransmits: 0 });
    let last = Date.now();
    safe.onopen = () => friendCode().then((fc) => send(safe, { k: 'hello', id, secret, name, fc }));
    safe.onmessage = ({ data }: any) => {
      const m = JSON.parse(data);
      if (m.k === 'no') return leave(m.reason);
      if (m.k === 'hit') return queueHit(m.dmg, !!m.duel);
      if (m.k === 'duel') return void (onDuel(m.e, id), changed());
      if (m.k === 'world') return onWorld?.(m.data ?? null);
      if (m.k === 'flags') return void (inbox = [m]);
      toPeers = [safe];
      retries = 0;
      online.status = 'on';
      last = Date.now();
      changed();
      timers.push(setInterval(() => send(fast, { k: 'p', ...me, info: me.info && { ...me.info, safe: isSafe() } }), 100));
    };
    fast.onmessage = ({ data }: any) => {
      last = Date.now();
      const { players } = JSON.parse(data);
      players.forEach((p: any) => upsert(p.id, p.name, p.char, p.x, p.y, p.here, !!p.h, p.info));
      const ids = new Set(players.map((p: any) => p.id));
      online.peers.forEach((_, pid) => !ids.has(pid) && (online.peers.delete(pid), changed()));
    };
    await pc.setLocalDescription(await pc.createOffer());
    await api({ op: 'join', code, peer: id, offer: await gathered(pc) });
    for (let i = 0; i < 20 && mine === session; i++) {
      const { answer } = await api({ op: 'answer', code, peer: id });
      if (answer) {
        await pc.setRemoteDescription(JSON.parse(answer));
        timers.push(setInterval(() => {
          if (Date.now() - last <= 9000) return;
          retries = Math.max(retries, 1);
          retry(code, name, 'lost');
        }, 1000));
        return;
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
    if (mine === session) retry(code, name, 'timeout');
  } catch (e) {
    if (mine === session) retry(code, name, (e as Error).message);
  }
}
