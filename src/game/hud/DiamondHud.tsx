import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAccount } from '@/game/account/accountState';
import { CurrencyPill } from './StoryHudParts';
import { diamondHudPlacement, diamondHudVisible } from './diamondHudRules';
import { isCompactHeight } from '@/game/ui/screenMetrics';

/**
 * CONTADOR FIXO DE DIAMANTES: mesma cápsula azul do modo história, num lugar sempre igual (canto superior direito, afastado da barra de status e dos botões do sistema, e maior que a cápsula do mapa) em todas as telas
 * onde faz sentido (ver diamondHudRules.ts: fora da luta, do mapa da história e das cinemáticas). Fica por cima das telas mas NUNCA
 * segura o toque (pointerEvents="none"). Quando o valor muda, a cápsula dá um pulinho para chamar a atenção, sem nenhuma lógica de jogo.
 */
export function DiamondHud() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const { height } = useWindowDimensions();
  const pop = useRef(new Animated.Value(1)).current;
  const last = useRef(account.diamonds);

  useEffect(() => {
    if (last.current === account.diamonds) return;
    last.current = account.diamonds;
    pop.setValue(1.22);
    Animated.timing(pop, { toValue: 1, duration: 320, easing: Easing.out(Easing.back(2)), useNativeDriver: true }).start();
  }, [account.diamonds, pop]);

  if (!diamondHudVisible(pathname)) return null;
  const place = diamondHudPlacement({ top: insets.top, right: insets.right }, Platform.OS !== 'web', isCompactHeight(height));
  return (
    <View pointerEvents="none" style={[styles.wrap, { top: place.top, right: place.right, transform: [{ scale: place.scale }], transformOrigin: 'top right' }]} testID="diamond-hud">
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <CurrencyPill kind="gem" value={account.diamonds} testID="diamond-hud-pill" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', zIndex: 50, elevation: 50 },
});
