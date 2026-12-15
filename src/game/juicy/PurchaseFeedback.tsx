import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { createPurchaseLock, PURCHASE_LOCK_MS } from '@/game/items/purchaseRules';
import { PRESS, pressScale } from './worldJuice';
import { worldJuiceOpts } from './worldFxStore';
import { failShake, PURCHASE_FX_MS, resultFlash, successPop } from './purchaseFx';

/** Feedback visual das compras. Só desenha o resultado que a compra real devolveu. */

export interface PurchaseFx {
  key: string;
  ok: boolean;
  /** Muda a cada tentativa, para repetir a animação no mesmo botão. */
  seq: number;
}

const NATIVE = Platform.OS !== 'web';

/** Guarda o produto escolhido, o resultado da última tentativa e ignora toques repetidos enquanto o resultado aparece. */
export function usePurchaseFeedback() {
  const lock = useRef(createPurchaseLock()).current;
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [fx, setFx] = useState<PurchaseFx | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  /** `buy` devolve true (entregue) ou false (recusada). Toque repetido não chama `buy`. */
  const attempt = (key: string, buy: () => boolean) => {
    if (!lock.tryAcquire(key, Date.now())) return;
    setSelected(key);
    const ok = buy();
    setFx({ key, ok, seq: ++seq.current });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFx(null), PURCHASE_LOCK_MS);
  };
  return { selected, fx, attempt };
}

/** Envolve a linha/botão do produto: pulinho e clarão verde no sucesso, tremor e clarão vermelho na recusa. */
export function PurchaseShell({ id, fx, style, children, testID }: { id: string; fx: PurchaseFx | null; style?: StyleProp<ViewStyle>; children: React.ReactNode; testID?: string }) {
  const progress = useRef(new Animated.Value(1)).current;
  const mine = fx?.key === id ? fx : null;
  const [last, setLast] = useState(true);
  useEffect(() => {
    if (!mine) return;
    setLast(mine.ok);
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: PURCHASE_FX_MS, useNativeDriver: NATIVE }).start();
  }, [mine?.seq, progress]); // eslint-disable-line react-hooks/exhaustive-deps
  const o = worldJuiceOpts();
  const shake = failShake(o);
  const pop = successPop(o);
  const flash = resultFlash(o);
  return (
    <Animated.View
      testID={testID}
      style={[
        style,
        { transform: [{ translateX: progress.interpolate({ inputRange: shake.input, outputRange: last ? shake.input.map(() => 0) : shake.output }) }, { scale: progress.interpolate({ inputRange: pop.input, outputRange: last ? pop.output : pop.input.map(() => 1) }) }] },
      ]}
    >
      {children}
      <Animated.View pointerEvents="none" style={[styles.flash, { backgroundColor: last ? '#4cd964' : '#ff453a', opacity: progress.interpolate({ inputRange: flash.input, outputRange: flash.output }) }]} />
    </Animated.View>
  );
}

/** Botão de compra: afunda já no toque (mesma curva dos botões do menu). */
export function BuyButton({ onPress, style, disabled, children, testID }: { onPress: () => void; style?: StyleProp<ViewStyle>; disabled?: boolean; children: React.ReactNode; testID?: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = (down: boolean) => {
    if (disabled) return;
    Animated.timing(scale, { toValue: pressScale(down, worldJuiceOpts()), duration: down ? PRESS.DOWN_MS : PRESS.UP_MS, useNativeDriver: NATIVE }).start();
  };
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable testID={testID} accessibilityRole="button" disabled={disabled} onPressIn={() => press(true)} onPressOut={() => press(false)} onPress={onPress} style={style}>
        <View pointerEvents="none" style={styles.center}>
          {children}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flash: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 10 },
  center: { alignItems: 'center' },
});
