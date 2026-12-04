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
