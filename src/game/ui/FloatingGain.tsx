import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text } from 'react-native';
import { GameIcon } from '@/game/ui/GameIcon';

interface Props {
  amount: number;
  testID?: string;
}

/**
 * Ganho de diamantes na vitória: só "+N 💎", sem moldura nem legenda. Sobe e aparece, e depois fica flutuando de leve
 * no alto da tela, sem tapar os botões. Fica por cima da tela de vitória e não captura toques.
 */
export function FloatingGain({ amount, testID }: Props) {
  const rise = useRef(new Animated.Value(28)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const native = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(rise, { toValue: 0, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
      Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: native }),
    ]).start(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bob, { toValue: -6, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
          Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
        ]),
      ).start();
    });
  }, [rise, fade, bob]);

  if (amount <= 0) return null;
  return (
    <Animated.View pointerEvents="none" testID={testID} style={[styles.wrap, { opacity: fade, transform: [{ translateY: Animated.add(rise, bob) }] }]}>
      <Text style={styles.text}>{`+${amount}`}</Text>
      <GameIcon name="gem" size={30} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: '38%', left: 0, right: 0, zIndex: 10, elevation: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  text: { color: '#9fe3ff', fontSize: 30, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
});
