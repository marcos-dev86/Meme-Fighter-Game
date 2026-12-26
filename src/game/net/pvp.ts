/** PvP no mundo aberto. Modo seguro: ligado ao entrar e ao morrer; o jogador só pode desligar. */
let safe = true;
const hits: number[] = [];
export const isSafe = () => safe;
export const disableSafe = () => void (safe = false);
export function enableSafe() {
  safe = true;
  hits.length = 0;
}
export const queueHit = (dmg: number, inDuel = false) => void ((inDuel || !safe) && hits.length < 20 && hits.push(Math.max(0, Math.min(Number(dmg) || 0, 250))));
export const takeHits = () => hits.splice(0);
/** Alcance do golpe (mesma regra no atacante e no host). */
export const inReach = (a: { x: number; y: number }, b: { x: number; y: number }, max = 56) => Math.hypot(a.x - b.x, a.y - b.y) <= max;

/** Situação do duelo neste aparelho (quem manda é o host). */
export const duel = { incoming: '', outgoing: '', with: '', notice: null as null | { ev: string; who: string; at: number } };
export function onDuel(e: { ev: string; who: string }) {
  if (e.ev === 'invite') duel.incoming = e.who;
  else {
    if (duel.incoming === e.who) duel.incoming = '';
    if (duel.outgoing === e.who) duel.outgoing = '';
    if (e.ev === 'start') duel.with = e.who;
    if (e.ev === 'won' || e.ev === 'lost') duel.with = '';
    duel.notice = { ...e, at: Date.now() };
  }
}
export function resetDuel() {
  Object.assign(duel, { incoming: '', outgoing: '', with: '', notice: null });
  hits.length = 0;
}
