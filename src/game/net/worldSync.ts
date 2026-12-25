/** Mundo compartilhado: o convidado joga uma cópia temporária; só conquistas permanentes voltam ao host. */
import { BOSS_BY_ID, markBossDefeated } from '@/game/state/bossState';
import { markEliteDefeated } from '@/game/state/eliteState';
import { getLoreStateSnapshot, markLorePieceFound, type LorePieceId } from '@/game/state/loreState';
import { snapshotExts } from '@/game/state/saveExt';
import { listSlots, startSession, type SaveData } from '@/game/state/saveState';

/** Sessão sem slot: saveGame não grava nada. */
export const VISIT_SLOT = -1;
export type Flags = { bosses: string[]; elites: string[]; lore: string[] };

export function readFlags(): Flags {
  const ext = snapshotExts() as Record<string, { defeated?: string[] } | undefined>;
  return {
    bosses: ext.bosses?.defeated ?? [],
    elites: ext.elites?.defeated ?? [],
    lore: Object.entries(getLoreStateSnapshot()).filter(([, v]) => v).map(([k]) => k),
  };
}

/** Junta (nunca apaga) e devolve quantas eram novas. Os dados vêm da rede: só aceita o que é válido. */
export function applyFlags(f: Flags): number {
  const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 200).filter((x): x is string => typeof x === 'string' && x.length < 60) : []);
  const lore = getLoreStateSnapshot();
  let n = 0;
  for (const id of list(f?.bosses)) if (Object.prototype.hasOwnProperty.call(BOSS_BY_ID, id) && markBossDefeated(id)) n++;
  for (const id of list(f?.elites)) if (markEliteDefeated(id)) n++;
  for (const id of list(f?.lore)) if (lore[id as LorePieceId] === false && markLorePieceFound(id as LorePieceId)) n++;
  return n;
}

/** Abre a cópia do mundo do host com o personagem e os itens do próprio convidado. */
export async function startVisit(world: SaveData & { mine?: { state: any; pos: SaveData['player'] } }) {
  const own = (await listSlots(10)).filter((d): d is SaveData => !!d).sort((a, b) => b.savedAt - a.savedAt)[0];
  const { mine, ...base } = world;
  // Já visitou: volta com as moedas, XP, itens e lugar guardados no host.
  startSession(VISIT_SLOT, {
    ...base,
    characterId: own?.characterId ?? base.characterId,
    playerState: mine?.state ?? own?.playerState ?? base.playerState,
    player: mine?.pos ?? base.player,
  });
}
