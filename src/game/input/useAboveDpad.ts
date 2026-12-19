import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DPAD_IDS, useButtonRects } from './controlsLayout';

/**
 * Distância (de baixo) a partir da qual um botão flutuante fica acima do direcional, mesmo que o jogador tenha mexido no layout
 * dos controles. Nunca fica abaixo de `min` (a posição antiga).
 */
export function useAboveDpad(min = 100): number {
  const rects = useButtonRects();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = Math.min(...DPAD_IDS.map((id) => rects[id].cy - rects[id].size / 2));
  return Math.max(insets.bottom + min, height - top + 12);
}
