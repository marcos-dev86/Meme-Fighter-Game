import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { GameIcon } from '@/game/ui/GameIcon';
import { useSettings } from '@/game/state/settingsState';
import { BOB, COIN_SPIN, GLOW, SHINE_X, SIGN_CYCLE_MS, SPARK_A, SPARK_B, SWAY, signAnimated, signPhase, type Keyframes } from './shopSignMotion';

const NATIVE = Platform.OS !== 'web';
const map = (v: Animated.Value, k: Keyframes) => v.interpolate({ inputRange: k.input, outputRange: k.output, extrapolate: 'clamp' });

/** Faísca de quatro pontas (duas hastes finas cruzadas). */
function Spark({ size, style, opacity }: { size: number; style: object; opacity: Animated.AnimatedInterpolation<number> | number }) {
  const bar = { position: 'absolute' as const, backgroundColor: '#fffbe0', borderRadius: size };
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size, opacity }, style]}>
      <View style={[bar, { left: size / 2 - 1, top: 0, width: 2, height: size }]} />
      <View style={[bar, { top: size / 2 - 1, left: 0, height: 2, width: size }]} />
    </Animated.View>
  );
}

/**
 * Letreiro padrão de toda loja do jogo: L, uma MOEDA no lugar do "O", J, A.
 * Placa de madeira com tábuas, pregos e borda dourada, pendurada em correntes. Fica flutuando e balançando; um brilho
 * atravessa a placa, a moeda gira, faíscas piscam e um halo dourado respira. Tudo roda com UM relógio por letreiro.
 * Com MODO LEVE ou REDUZIR TREMOR/CLARÃO o letreiro fica parado (continua dourado e legível).
 * `floating`: sem correntes, a placa paira sobre o telhado (com uma setinha dourada apontando para a loja e uma sombra no chão do telhado).
 * `width` é a largura da placa em pixels; o resto escala junto.
 */
export function ShopSign({ width = 96, testID, floating = false }: { width?: number; testID?: string; floating?: boolean }) {
  const settings = useSettings();
  const animated = signAnimated({ light: !!settings.lightMode, reduce: !!settings.reduceFx });
  const h = Math.round(width * 0.34);
  const font = Math.round(h * 0.72);
  const coin = Math.round(h * 0.84);
  const letter = { fontSize: font, lineHeight: Math.round(font * 1.08) };
  const radius = Math.max(3, h * 0.22);
  const phase = useMemo(() => signPhase(testID ?? 'loja'), [testID]);
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) {
      t.setValue(0);
      return;
    }
    let loop: Animated.CompositeAnimation | null = null;
    t.setValue(phase);
    // termina o ciclo em que entrou e segue em repetição
    const first = Animated.timing(t, { toValue: 1, duration: Math.max(50, (1 - phase) * SIGN_CYCLE_MS), easing: Easing.linear, useNativeDriver: NATIVE });
    first.start(({ finished }) => {
      if (!finished) return;
      loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: SIGN_CYCLE_MS, easing: Easing.linear, useNativeDriver: NATIVE }));
      loop.start();
    });
    return () => {
      first.stop();
      loop?.stop();
    };
  }, [animated, phase, t]);

  const float = animated ? { transform: [{ translateY: t.interpolate({ inputRange: BOB.input, outputRange: BOB.output.map((v) => v * h) }) }, { rotate: t.interpolate({ inputRange: SWAY.input, outputRange: SWAY.output.map((d) => `${d}deg`) }) }] } : null;
  const coinStyle = animated ? { transform: [{ scaleX: map(t, COIN_SPIN) }] } : null;
  const shine = animated ? { transform: [{ translateX: t.interpolate({ inputRange: SHINE_X.input, outputRange: SHINE_X.output.map((v) => v * width) }) }, { rotate: '18deg' }] } : null;

  return (
    <Animated.View pointerEvents="none" testID={testID} accessibilityLabel="LOJA" style={[{ alignItems: 'center', transformOrigin: floating ? '50% 50%' : '50% 0%' }, float]}>
      {!floating && (
        <View style={[styles.chains, { width: width * 0.62 }]}>
          <View style={[styles.chain, { height: Math.max(3, h * 0.22) }]} />
          <View style={[styles.chain, { height: Math.max(3, h * 0.22) }]} />
        </View>
      )}
      <View>
        {/* halo dourado atrás da placa */}
        <Animated.View style={[styles.glow, { borderRadius: radius + 4, opacity: animated ? map(t, GLOW) : 0.55 }]} />
        <View style={[styles.board, { width, height: h, borderRadius: radius, borderWidth: Math.max(2, h * 0.07) }]}>
          {/* tábuas: faixa clara em cima e escura embaixo */}
          <View pointerEvents="none" style={[styles.plankTop, { height: h * 0.34 }]} />
          <View pointerEvents="none" style={[styles.plankLine, { top: h * 0.46 }]} />
          <Text style={[styles.letter, letter]}>L</Text>
          <Animated.View style={coinStyle}>
            <GameIcon name="coin" size={coin} style={styles.coin} />
          </Animated.View>
          <Text style={[styles.letter, letter]}>J</Text>
          <Text style={[styles.letter, letter]}>A</Text>
          {/* pregos */}
          <View pointerEvents="none" style={[styles.nail, { left: 3, top: 3 }]} />
          <View pointerEvents="none" style={[styles.nail, { right: 3, top: 3 }]} />
          <View pointerEvents="none" style={[styles.nail, { left: 3, bottom: 3 }]} />
          <View pointerEvents="none" style={[styles.nail, { right: 3, bottom: 3 }]} />
          {/* brilho que atravessa */}
          {animated && <Animated.View pointerEvents="none" style={[styles.shine, { width: width * 0.16, height: h * 2 }, shine]} />}
        </View>
        {floating && <View pointerEvents="none" style={[styles.arrow, { borderLeftWidth: h * 0.2, borderRightWidth: h * 0.2, borderTopWidth: h * 0.26, marginLeft: -h * 0.2, left: '50%', bottom: -h * 0.24 }]} />}
        {/* faíscas nos cantos (fora da placa, por isso não são cortadas) */}
        {animated && <Spark size={Math.max(8, h * 0.4)} opacity={map(t, SPARK_A)} style={{ left: -h * 0.12, top: -h * 0.18 }} />}
        {animated && <Spark size={Math.max(7, h * 0.32)} opacity={map(t, SPARK_B)} style={{ right: -h * 0.1, bottom: -h * 0.14 }} />}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chains: { flexDirection: 'row', justifyContent: 'space-between' },
  chain: { width: 2, backgroundColor: '#3a2414' },
  arrow: { position: 'absolute', width: 0, height: 0, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#f2c94c' },
  glow: { position: 'absolute', left: -4, right: -4, top: -4, bottom: -4, backgroundColor: 'rgba(255,214,74,0.55)' },
  board: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    backgroundColor: '#5a3217',
    borderColor: '#f2c94c',
    overflow: 'hidden',
    elevation: 4,
  },
  plankTop: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: 'rgba(255,214,150,0.16)' },
  plankLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(20,8,0,0.35)' },
  nail: { position: 'absolute', width: 3, height: 3, borderRadius: 2, backgroundColor: '#c9a24a' },
  shine: { position: 'absolute', top: -4, left: 0, backgroundColor: 'rgba(255,255,255,0.38)' },
  letter: {
    color: '#ffd84a',
    fontWeight: '900',
    includeFontPadding: false,
    textShadowColor: '#2b1608',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
  },
  coin: { marginHorizontal: 0 },
});
