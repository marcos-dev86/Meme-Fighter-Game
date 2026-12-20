import { useWindowDimensions } from 'react-native';
import { isCompactHeight } from './screenMetrics';

/** `true` em tela baixa (celular deitado). Ver screenMetrics.ts. */
export function useCompact(): boolean {
  const { height } = useWindowDimensions();
  return isCompactHeight(height);
}
