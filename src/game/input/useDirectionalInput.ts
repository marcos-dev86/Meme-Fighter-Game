import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

export type DirectionKey = 'up' | 'down' | 'left' | 'right';

export interface DirectionalInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

// Same keys as KEYMAP_P1 in the old battle engine (input.js): WASD plus
// arrow keys: so testing with `npm run web` feels familiar.
const KEY_MAP: Record<string, DirectionKey> = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

/**
 * Input is stored in a ref, not React state: the game loop polls it once
 * per frame. Routing every key/touch event through setState would re-render
 * the whole screen up to 60x/sec for no benefit (section 25 of the design
 * doc warns specifically about this).
 */
/**
 * ANDAR EM UMA DIREÇÃO POR VEZ (sem diagonal): se mais de um botão estiver apertado, vale o ÚLTIMO que foi apertado; ao soltar
 * esse, volta a valer o anterior que ainda estiver segurado. Lógica pura em `resolveSingleAxis`, testada em tests/unit/historia/interface-e-movimento.test.mjs.
 */
export function resolveSingleAxis(held: DirectionKey[]): DirectionalInput {
  const last = held[held.length - 1];
  return { up: last === 'up', down: last === 'down', left: last === 'left', right: last === 'right' };
}

export function useDirectionalInput() {
  const stateRef = useRef<DirectionalInput>({ up: false, down: false, left: false, right: false });
  /** Botões segurados, na ordem em que foram apertados. */
  const heldRef = useRef<DirectionKey[]>([]);

  const setPressed = useCallback((key: DirectionKey, pressed: boolean) => {
    heldRef.current = pressed ? [...heldRef.current.filter((k) => k !== key), key] : heldRef.current.filter((k) => k !== key);
    Object.assign(stateRef.current, resolveSingleAxis(heldRef.current));
  }, []);

  /** Solta tudo (troca de cenário, janela sem foco): um botão desmontado nunca pode continuar "apertado". */
  const releaseAll = useCallback(() => {
    heldRef.current = [];
    Object.assign(stateRef.current, resolveSingleAxis([]));
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;

    const handleKeyDown = (e: KeyboardEvent) => {
      const dir = KEY_MAP[e.code];
      if (dir && !e.repeat) setPressed(dir, true); // tecla ainda segurada não revive depois de uma troca de cenário
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      const dir = KEY_MAP[e.code];
      if (dir) setPressed(dir, false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', releaseAll);
    };
  }, [setPressed, releaseAll]);

  return { stateRef, setPressed, releaseAll };
}
