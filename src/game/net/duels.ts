/** Sala de batalha e lutas (1v1, 2v1, 2v2), decididas pelo host. */
export const INVITE_MS = 20000;
export type Teams = [string[], string[]];
export type Lobby = { leader: string; teams: Teams; ready: string[]; invited: string[] };
export type DuelEvent = {
  ev: 'invite' | 'lobby' | 'start' | 'out' | 'declined' | 'expired' | 'cancelled' | 'kicked' | 'left' | 'won' | 'lost' | 'busy';
  who: string; lobby?: Lobby; teams?: Teams;
};
export type DuelOp = 'invite' | 'accept' | 'decline' | 'switch' | 'ready' | 'leave' | 'kick' | 'lost';
type Room = { leader: string; teams: Teams; ready: Set<string>; invites: Map<string, number> };
type Fight = { teams: Teams; out: Set<string> };

const members = (t: Teams) => [...t[0], ...t[1]];
const side = (t: Teams, id: string) => (t[0].includes(id) ? 0 : 1);

export function createDuels(send: (to: string, e: DuelEvent) => void, here: (id: string) => boolean, now = Date.now) {
  const rooms = new Set<Room>();
  const fights = new Set<Fight>();
  const roomOf = (id: string) => [...rooms].find((r) => members(r.teams).includes(id));
  const fightOf = (id: string) => [...fights].find((f) => members(f.teams).includes(id));
  /** Manda a sala a todos. Se a composição mudou, todo mundo precisa confirmar de novo. */
  const show = (r: Room, changed = true) => {
    if (changed) r.ready.clear();
    const lobby: Lobby = { leader: r.leader, teams: r.teams, ready: [...r.ready], invited: [...r.invites.keys()] };
    for (const p of members(r.teams)) send(p, { ev: 'lobby', who: r.leader, lobby });
  };
  const remove = (r: Room, id: string, ev: 'left' | 'kicked') => {
    r.teams = [r.teams[0].filter((p) => p !== id), r.teams[1].filter((p) => p !== id)];
    send(id, { ev, who: r.leader });
    if (!members(r.teams).length) {
      rooms.delete(r);
      for (const p of r.invites.keys()) send(p, { ev: 'cancelled', who: id });
      return;
    }
    if (r.leader === id) r.leader = members(r.teams)[0];
    show(r);
  };
  const maybeStart = (r: Room) => {
    if (!r.teams[0].length || !r.teams[1].length || !members(r.teams).every((p) => r.ready.has(p))) return;
    rooms.delete(r);
    for (const p of r.invites.keys()) send(p, { ev: 'cancelled', who: r.leader });
    fights.add({ teams: r.teams, out: new Set() });
    for (const p of members(r.teams)) send(p, { ev: 'start', who: r.teams[1 - side(r.teams, p)][0], teams: r.teams });
  };
  const knockOut = (id: string) => {
    const f = fightOf(id);
    if (!f || f.out.has(id)) return;
    f.out.add(id);
    const team = side(f.teams, id);
    if (!f.teams[team].every((p) => f.out.has(p))) return send(id, { ev: 'out', who: id });
    fights.delete(f);
    for (const p of f.teams[team]) send(p, { ev: 'lost', who: f.teams[1 - team][0] });
    for (const p of f.teams[1 - team]) send(p, { ev: 'won', who: f.teams[team][0] });
  };
  return {
    handle(from: string, op: DuelOp, other = from) {
      const mine = roomOf(from);
      if (op === 'invite') {
        const full = mine && members(mine.teams).length + mine.invites.size >= 4;
        if ((mine && mine.leader !== from) || full || from === other || !here(from) || !here(other) || fightOf(from) || fightOf(other) || roomOf(other))
          return send(from, { ev: 'busy', who: other });
        const r = mine ?? { leader: from, teams: [[from], []] as Teams, ready: new Set<string>(), invites: new Map<string, number>() };
        rooms.add(r);
        r.invites.set(other, now() + INVITE_MS);
        send(other, { ev: 'invite', who: from });
        show(r, !mine);
      } else if (op === 'accept' || op === 'decline') {
        const r = [...rooms].find((x) => x.leader === other && x.invites.has(from)); // só quem foi convidado responde
        if (!r || mine || fightOf(from)) return;
        r.invites.delete(from);
        if (op === 'decline') {
          send(r.leader, { ev: 'declined', who: from });
          return show(r, false);
        }
        const [a, b] = r.teams;
        (b.length < 2 && (b.length < a.length || a.length >= 2) ? b : a).push(from); // alterna os times
        show(r);
      } else if (op === 'lost') knockOut(from); // também vale como desistência
      else if (mine) {
        if (op === 'ready') {
          if (!mine.ready.delete(from)) mine.ready.add(from);
          show(mine, false);
          maybeStart(mine);
        } else if (op === 'leave') remove(mine, from, 'left');
        else if (!members(mine.teams).includes(other) || (other !== from && mine.leader !== from)) return; // só o líder mexe nos outros
        else if (op === 'kick') {
          if (other !== from) remove(mine, other, 'kicked');
        } else if (op === 'switch') {
          const team = side(mine.teams, other);
          if (mine.teams[1 - team].length >= 2) return;
          mine.teams[team].splice(mine.teams[team].indexOf(other), 1);
          mine.teams[1 - team].push(other);
          show(mine);
        }
      }
    },
    /** Saiu da sala online: sai da sala de batalha e conta como derrubado. */
    drop(id: string) {
      rooms.forEach((r) => {
        if (r.invites.delete(id)) show(r, false);
        if (members(r.teams).includes(id)) remove(r, id, 'left');
      });
      knockOut(id);
    },
    tick() {
      rooms.forEach((r) =>
        r.invites.forEach((until, p) => {
          if (until >= now()) return;
          r.invites.delete(p);
          send(p, { ev: 'expired', who: r.leader });
          send(r.leader, { ev: 'expired', who: p });
          show(r, false);
        }),
      );
    },
    /** 'duel': vale mesmo com modo seguro. 'blocked': parceiro, caído ou gente de fora. 'open': regra normal. */
    rule(a: string, b: string): 'duel' | 'blocked' | 'open' {
      const f = fightOf(a);
      if (!f) return fightOf(b) ? 'blocked' : 'open';
      return members(f.teams).includes(b) && side(f.teams, a) !== side(f.teams, b) && !f.out.has(a) && !f.out.has(b) ? 'duel' : 'blocked';
    },
  };
}
