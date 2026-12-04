/**
 * Cor (elemento) do ULTIMATE de cada lutador. Só muda as CORES do que o ultimate já desenha (brilho da carga, partículas, ondas de choque,
 * texto e faíscas do impacto); a duração, o dano e o desenho em si são os mesmos para todos.
 */
export interface UltPalette {
  /** Disco grande de brilho e disco menor, atrás do personagem durante a carga. */
  glow: string;
  core: string;
  /** Duas cores alternadas dos pontos de energia convergindo. */
  dotA: string;
  dotB: string;
  /** Onda de choque interna e externa. */
  ring1: string;
  ring2: string;
  /** Texto "ULTIMATE!" e a sombra dele. */
  text: string;
  textShadow: string;
  /** 'r,g,b' das faíscas do impacto. */
  burst: string;
}

const P = (glow: string, core: string, dotA: string, dotB: string, ring1: string, ring2: string, text: string, textShadow: string, burst: string): UltPalette => ({
  glow, core, dotA, dotB, ring1, ring2, text, textShadow, burst,
});

/** Padrão: fogo (laranja), o ultimate de sempre. */
export const ULT_DEFAULT: UltPalette = P('#ff8a1e', '#ffd23f', '#ffb347', '#fff6c8', '#fff6c8', '#ff9a2e', '#ff3b2e', '#2a0000', '255,170,60');

export const ULT_PALETTES: Record<string, UltPalette> = {
  dogge: ULT_DEFAULT,
  gadigago: P('#ffd21e', '#fff07a', '#ffe35a', '#ffffff', '#fffbd0', '#ffc61e', '#ffcf1a', '#3a2a00', '255,225,90'),
  orc: P('#6fbf2e', '#c4e86a', '#8fd13c', '#e8ffb0', '#e8ffb0', '#6fbf2e', '#9be03c', '#102a00', '150,220,70'),
  soldier: P('#4c8ff0', '#a9d0ff', '#7fb2ff', '#e8f3ff', '#e8f3ff', '#4c8ff0', '#5aa0ff', '#001a40', '120,180,255'),
  dogking: P('#a64cf0', '#ffd23f', '#c98cff', '#fff0a8', '#fff0a8', '#a64cf0', '#c070ff', '#240040', '200,130,255'),
  tank: P('#ff4a1e', '#ffb04a', '#ff7a3a', '#ffe0a0', '#ffe0a0', '#ff4a1e', '#ff4a1e', '#300500', '255,110,50'),
  ninja: P('#3a2a7a', '#8a7aff', '#6a5aff', '#cfc8ff', '#cfc8ff', '#5a4ad0', '#8a7aff', '#0a0030', '140,120,255'),
  mystic: P('#e03cc8', '#ffa0f0', '#ff6ee0', '#ffe0fa', '#ffe0fa', '#e03cc8', '#ff6ee0', '#300030', '255,120,230'),
  green_dragon: P('#2ecc71', '#b0ffcb', '#5eea98', '#e6fff0', '#e6fff0', '#2ecc71', '#3fe08a', '#00301a', '90,235,150'),
  ice_dragon: P('#3cc8ff', '#d0f4ff', '#7adcff', '#ffffff', '#ffffff', '#3cc8ff', '#7adcff', '#002a40', '140,225,255'),
  shadow_dragon: P('#5a2a9a', '#b070ff', '#8a4aff', '#e0c8ff', '#e0c8ff', '#6a3ac0', '#a060ff', '#10002a', '170,110,255'),
  troll_face: P('#ff6ec0', '#fff0fa', '#ff9ad8', '#ffffff', '#ffffff', '#ff6ec0', '#ff6ec0', '#300020', '255,150,215'),
  cara_tranquilo: P('#7a9ad0', '#e8f0ff', '#a8c0ea', '#ffffff', '#ffffff', '#7a9ad0', '#a8c0ea', '#10203a', '190,210,245'),
  sahur: P('#c9822e', '#ffd9a0', '#e0a050', '#fff0d8', '#fff0d8', '#c9822e', '#e8913a', '#2a1400', '230,170,90'),
  sahur_god: P('#ffe46a', '#ffffff', '#fff0a0', '#ffffff', '#ffffff', '#ffd23f', '#fff2a0', '#4a3a00', '255,245,170'),
  sahur_evil: P('#c01830', '#ff6a7a', '#e83a4a', '#ffd0d6', '#ffd0d6', '#c01830', '#ff2a40', '#2a0008', '240,70,90'),
  poseidon: P('#1c6ad8', '#6ae0ff', '#3aa8ff', '#d0f6ff', '#d0f6ff', '#1c6ad8', '#3ab8ff', '#00123a', '90,190,255'),
  sea_beast: P('#0f9a9a', '#7affe8', '#3cd0c0', '#d0fff6', '#d0fff6', '#0f9a9a', '#3cd8c8', '#002a2a', '90,220,210'),
};

export function ultPaletteFor(characterKey: string): UltPalette {
  return ULT_PALETTES[characterKey] ?? ULT_DEFAULT;
}
