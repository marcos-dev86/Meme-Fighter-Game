/**
 * Regras das portas do mapa (puras, sem React): como achar a porta que o corpo atravessou num quadro e onde o jogador
 * reaparece ao sair. Ficam fora da tela do mundo para o teste cobrir exatamente o que o jogo usa.
 */
export interface Pt {
  x: number;
  y: number;
}

/**
 * A porta vale quando o corpo PASSA por ela, não só quando um quadro cai em cima: com a tela lenta (ou no dash) o passo
 * tem mais de um tile e o jogador "pulava" a porta sem entrar. Confere o caminho do quadro, do centro anterior ao novo,
 * em passos de até `step` pixels. Devolve o tile da primeira porta no caminho (em ordem), ou null.
 */
export function sweepDoorTile(from: Pt, to: Pt, tileSize: number, getTile: (tx: number, ty: number) => string | undefined, step = 8): Pt | null {
  const n = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / step));
  for (let k = 1; k <= n; k++) {
    const tx = Math.floor((from.x + ((to.x - from.x) * k) / n) / tileSize);
    const ty = Math.floor((from.y + ((to.y - from.y) * k) / n) / tileSize);
    if (getTile(tx, ty) === 'door') return { x: tx, y: ty };
  }
  return null;
}

/** Onde o jogador volta ao sair: UM passo abaixo da porta (e não em cima dela), no meio do vão. Devolve o canto superior esquerdo do corpo. */
export function exitSpot(doorX: number, doorY: number, tileSize: number, player: { x: number; y: number }): Pt {
  return {
    x: doorX * tileSize + tileSize / 2 - player.x / 2,
    y: (doorY + 1) * tileSize + tileSize / 2 - player.y / 2 + 4,
  };
}
