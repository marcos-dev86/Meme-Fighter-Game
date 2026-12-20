/**
 * Medidas de tela usadas pelos menus. Celular deitado costuma ter só ~360-400 dp de altura (menos a barra do sistema),
 * então abaixo de COMPACT_HEIGHT os menus trocam para a versão enxuta: botões mais baixos, títulos menores e o VOLTAR
 * mais colado na borda. Puro (sem estado), para o teste e para o layout.
 */
export const COMPACT_HEIGHT = 460;

export function isCompactHeight(height: number): boolean {
  return height < COMPACT_HEIGHT;
}

/** Altura do botão VOLTAR (borda incluída) e a folga até a borda da tela, nas duas versões. */
export const BACK_BUTTON = {
  regular: { height: 42, margin: 24 },
  compact: { height: 34, margin: 8 },
} as const;

/** Espaço que o conteúdo precisa deixar livre embaixo para o VOLTAR nunca ficar por cima dele (inclui a margem segura). */
export function backReserve(compact: boolean, insetBottom: number): number {
  const b = compact ? BACK_BUTTON.compact : BACK_BUTTON.regular;
  return b.height + b.margin + Math.max(0, insetBottom) + 6;
}
