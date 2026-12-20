import { RENDER_CHUNK } from './renderChunk';

export interface ChunkCoord {
  cx: number;
  cy: number;
}

/** Teste "isto está perto da tela?" em coordenadas de tile: vale para qualquer coisa que toque um dos blocos de terreno montados. */
export type NearFn = (x0: number, y0: number, x1?: number, y1?: number) => boolean;

/** Folga em pixels além da borda da tela: o bloco já está montado quando entra na vista. */
export const CHUNK_MARGIN = 128;

/**
 * Só os blocos que tocam a tela (mais a folga) ficam montados. Em geral são 2 a 4, em vez dos 9 do quadrado 3x3 de antes.
 * `px`/`py` é o centro da vista em pixels do mundo; `view` é o tamanho da tela em pixels.
 */
export function chunkListForViewport(px: number, py: number, view: { w: number; h: number }, tileSize: number, margin: number = CHUNK_MARGIN): ChunkCoord[] {
  const span = RENDER_CHUNK * tileSize;
  const x0 = Math.floor((px - view.w / 2 - margin) / span);
  const x1 = Math.floor((px + view.w / 2 + margin) / span);
  const y0 = Math.floor((py - view.h / 2 - margin) / span);
  const y1 = Math.floor((py + view.h / 2 + margin) / span);
  const list: ChunkCoord[] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) list.push({ cx: x, cy: y });
  return list;
}

export const chunkKey = (list: ChunkCoord[]): string => list.map((c) => `${c.cx},${c.cy}`).join('|');

export function makeNear(active: ChunkCoord[]): NearFn {
  const set = new Set(active.map((c) => `${c.cx},${c.cy}`));
  return (x0, y0, x1 = x0, y1 = y0) => {
    const cx0 = Math.floor(x0 / RENDER_CHUNK);
    const cx1 = Math.floor(x1 / RENDER_CHUNK);
    const cy0 = Math.floor(y0 / RENDER_CHUNK);
    const cy1 = Math.floor(y1 / RENDER_CHUNK);
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) if (set.has(`${cx},${cy}`)) return true;
    return false;
  };
}
