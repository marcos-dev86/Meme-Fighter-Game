/** PvP no mundo aberto. Modo seguro: ligado ao entrar e ao morrer; o jogador só pode desligar. */
let safe = true;
const hits: number[] = [];
export const isSafe = () => safe;
export const disableSafe = () => void (safe = false);
export function enableSafe() {
  safe = true;
  hits.length = 0;
}
export const queueHit = (dmg: number) => void (!safe && hits.length < 20 && hits.push(Math.max(0, Math.min(Number(dmg) || 0, 250))));
export const takeHits = () => hits.splice(0);
/** Alcance do golpe (mesma regra no atacante e no host). */
export const inReach = (a: { x: number; y: number }, b: { x: number; y: number }, max = 56) => Math.hypot(a.x - b.x, a.y - b.y) <= max;
