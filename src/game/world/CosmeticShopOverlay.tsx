import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmeticBrowser } from '@/game/menu/CosmeticBrowser';

/** Rodapé livre para o medidor de FPS (quando ligado) não cobrir o botão COMPRAR. */
export const SHOP_BOTTOM_GAP = 20;

/**
 * Loja de cosméticos da costureira (Dona Iracema). Compra com moedas, com prova antes de comprar.
 * Cobre a tela inteira (por cima do título e do SAIR do interior) e respeita as margens seguras do aparelho.
 */
export function CosmeticShopOverlay({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.root, { paddingTop: insets.top + 4, paddingBottom: insets.bottom + SHOP_BOTTOM_GAP, paddingLeft: insets.left + 8, paddingRight: insets.right + 8 }]}
      testID="cosmetic-shop-overlay"
    >
      <CosmeticBrowser mode="shop" onClose={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 60, elevation: 60, backgroundColor: '#0e0a1e', alignItems: 'center', justifyContent: 'center' },
});
