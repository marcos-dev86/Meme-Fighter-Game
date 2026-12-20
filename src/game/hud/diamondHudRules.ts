/**
 * Onde o contador FIXO de diamantes aparece. Puro (só decide por rota), para o teste e para o layout raiz.
 *
 * Fica de fora:
 *  - /battle e /tutorial: o jogador está lutando e a tela é só da luta;
 *  - /world: o modo história já mostra os diamantes no lugar de sempre (HUD do mapa), e não se mexe nele;
 *  - /cutscene e /ending: cinemáticas em tela cheia (inclui a cena de subir de nível);
 *  - /controls-edit: o editor de botões ocupa o canto todo.
 * Toda outra tela mostra o contador.
 */
export const DIAMOND_HUD_HIDDEN_ROUTES = ['/battle', '/tutorial', '/world', '/cutscene', '/ending', '/controls-edit'] as const;

export function normalizePath(pathname: string | null | undefined): string {
  if (!pathname) return '/';
  const p = pathname.split('?')[0].split('#')[0];
  return p.length > 1 ? p.replace(/\/+$/, '') : p;
}

export function diamondHudVisible(pathname: string | null | undefined): boolean {
  const p = normalizePath(pathname);
  return !(DIAMOND_HUD_HIDDEN_ROUTES as readonly string[]).includes(p);
}

/** Tamanho do contador fixo (só dele: a cápsula do modo história não muda). */
export const DIAMOND_HUD_SCALE = 1.35;
/** Folgas mínimas (dp) no aparelho: a barra de status e os 3 botões do Android podem cobrir o canto mesmo quando as margens seguras vêm como 0. */
export const DIAMOND_HUD_MIN_TOP = 28;
export const DIAMOND_HUD_MIN_RIGHT = 44;
/** Distância extra do canto, além da margem segura ou da folga mínima. */
export const DIAMOND_HUD_GAP_TOP = 14;
export const DIAMOND_HUD_GAP_RIGHT = 22;

/**
 * Onde fica o contador: afastado do canto para não ficar sob a hora/bateria/sinal (topo) nem sob os botões de sair do app (lado).
 * Na web não existem barras do sistema, então vale só a margem segura mais a distância.
 */
export function diamondHudPlacement(insets: { top: number; right: number }, native: boolean, compact = false): { top: number; right: number; scale: number } {
  const t = Math.max(insets.top || 0, native ? DIAMOND_HUD_MIN_TOP : 0);
  const r = Math.max(insets.right || 0, native ? DIAMOND_HUD_MIN_RIGHT : 0);
  if (compact) return { top: t + DIAMOND_HUD_GAP_TOP_COMPACT, right: r + DIAMOND_HUD_GAP_RIGHT_COMPACT, scale: DIAMOND_HUD_SCALE_COMPACT };
  return { top: t + DIAMOND_HUD_GAP_TOP, right: r + DIAMOND_HUD_GAP_RIGHT, scale: DIAMOND_HUD_SCALE };
}

/** Em tela baixa (celular deitado) a cápsula encolhe e chega mais perto do canto, para sobrar altura ao conteúdo. */
export const DIAMOND_HUD_SCALE_COMPACT = 1;
export const DIAMOND_HUD_GAP_TOP_COMPACT = 8;
export const DIAMOND_HUD_GAP_RIGHT_COMPACT = 14;
/** Largura da cápsula sem escala (dp), medida na tela: serve para telas com conteúdo no topo direito reservarem o espaço. */
export const DIAMOND_HUD_BASE_WIDTH = 88;

/** Largura (dp) a partir da borda direita que o contador ocupa, para o conteúdo do topo direito não ficar por baixo dele. */
export function diamondHudReserve(insets: { top: number; right: number }, native: boolean, compact = false): number {
  const p = diamondHudPlacement(insets, native, compact);
  return Math.ceil(p.right + DIAMOND_HUD_BASE_WIDTH * p.scale + 8);
}
