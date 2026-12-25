/** Progresso de cada convidado, guardado DENTRO do save do mundo do host. */
import { registerSaveExt } from '@/game/state/saveExt';

export type Guest = { secret: string; state: any; pos: { x: number; y: number; facing: 'down' } | null };
let guests: Record<string, Guest> = {};
export const getGuest = (id: string): Guest | undefined => (Object.prototype.hasOwnProperty.call(guests, id) ? guests[id] : undefined);
export function setGuest(id: string, g: Guest): boolean {
  const changed = JSON.stringify(getGuest(id)) !== JSON.stringify(g);
  guests = { ...guests, [id]: g };
  return changed;
}
registerSaveExt({
  key: 'guests',
  snapshot: () => guests,
  restore: (d) => void (guests = d && typeof d === 'object' ? (d as Record<string, Guest>) : {}),
  reset: () => void (guests = {}),
});
