/** Duelos 1v1, decididos pelo host: convite, resposta, validade e quem pode acertar quem. */
export const INVITE_MS = 20000;
export type DuelEvent = { ev: 'invite' | 'start' | 'declined' | 'expired' | 'cancelled' | 'won' | 'lost' | 'busy'; who: string };
export type DuelOp = 'invite' | 'accept' | 'decline' | 'cancel' | 'lost';

export function createDuels(send: (to: string, e: DuelEvent) => void, here: (id: string) => boolean, now = Date.now) {
  const invites = new Map<string, { to: string; until: number }>(); // por quem convidou
  const pairs = new Map<string, string>();
  const busy = (id: string) => pairs.has(id) || invites.has(id) || [...invites.values()].some((i) => i.to === id);
  const finish = (loser: string) => {
    const winner = pairs.get(loser);
    if (!winner) return;
    pairs.delete(loser);
    pairs.delete(winner);
    send(loser, { ev: 'lost', who: winner });
    send(winner, { ev: 'won', who: loser });
  };
  return {
    handle(from: string, op: DuelOp, other: string) {
      if (from === other) return;
      if (op === 'invite') {
        if (!here(from) || !here(other) || busy(from) || busy(other)) return send(from, { ev: 'busy', who: other });
        invites.set(from, { to: other, until: now() + INVITE_MS });
        send(other, { ev: 'invite', who: from });
      } else if (op === 'accept' || op === 'decline') {
        const invite = invites.get(other); // só quem foi convidado responde
        if (invite?.to !== from || invite.until < now()) return;
        invites.delete(other);
        if (op === 'decline') return send(other, { ev: 'declined', who: from });
        pairs.set(from, other).set(other, from);
        send(from, { ev: 'start', who: other });
        send(other, { ev: 'start', who: from });
      } else if (op === 'cancel') {
        const invite = invites.get(from);
        if (invite && invites.delete(from)) send(invite.to, { ev: 'cancelled', who: from });
      } else if (op === 'lost') finish(from); // também vale como desistência
    },
    /** Saiu da sala: cancela convites e o duelo. */
    drop(id: string) {
      invites.forEach((i, from) => {
        if (from !== id && i.to !== id) return;
        invites.delete(from);
        send(from === id ? i.to : from, { ev: 'cancelled', who: id });
      });
      finish(id);
    },
    tick() {
      invites.forEach((i, from) => {
        if (i.until >= now()) return;
        invites.delete(from);
        send(from, { ev: 'expired', who: i.to });
        send(i.to, { ev: 'expired', who: from });
      });
    },
    /** 'duel': vale mesmo com modo seguro. 'blocked': gente de fora não entra. 'open': regra normal. */
    rule(a: string, b: string): 'duel' | 'blocked' | 'open' {
      if (pairs.get(a) === b) return 'duel';
      return pairs.has(a) || pairs.has(b) ? 'blocked' : 'open';
    },
  };
}
