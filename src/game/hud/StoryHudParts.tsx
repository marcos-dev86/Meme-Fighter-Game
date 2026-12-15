import React from 'react';
import { Image, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { HUD_ART } from './hudArt';
import { useFlyTarget, useRollingNumber, useWorldFxTick } from '@/game/juicy/WorldJuiceFx';
import { landPulse } from '@/game/juicy/worldJuice';
import { worldFx } from '@/game/juicy/worldFxStore';
import { CoinDeltaChip, CoinGlow } from '@/game/juicy/CoinDelta';

/**
 * Peças da interface do modo história (layout da imagem de referência):
 *  - HudBar: barra com a ARTE do jogo (vermelha = vida, azul = energia). O preenchimento é a arte CORTADA (não esticada) até a
 *    fração atual, sobre um fundo escuro, então a barra "esvazia" de verdade.
 *  - CurrencyPill: cápsula amarela (moedas) ou azul (diamantes) com o ícone saltando para fora na esquerda.
 */
export const HUD_BAR_COLORS = { red: '#c8002b', blue: '#00aaff' } as const;

export function HudBar({ art, width, height, fillStyle, testID }: { art: 'bar_red' | 'bar_blue'; width: number; height: number; fillStyle: AnimatedStyle<ViewStyle>; testID?: string }) {
  return (
    <View style={[styles.barTrack, { width, height, borderRadius: height / 2.4 }]} testID={testID}>
      <Animated.View style={[{ height: '100%', overflow: 'hidden' }, fillStyle]}>
        <Image source={HUD_ART[art]} resizeMode="stretch" style={{ width, height }} />
      </Animated.View>
    </View>
  );
}

export function CurrencyPill({ kind, value, testID }: { kind: 'coin' | 'gem'; value: number; testID?: string }) {
  const gem = kind === 'gem';
  // Juice (Parte 7): o número ROLA até o valor real, a cápsula serve de destino dos ícones que voam e dá um pulinho quando um chega.
  const { shown, tint } = useRollingNumber(value);
  const ref = useFlyTarget(kind);
  useWorldFxTick();
  const pulse = landPulse(worldFx.clock - (worldFx.lastLand[kind] ?? -99999));
  return (
    <View ref={ref} style={[styles.pill, { backgroundColor: gem ? '#00d9ff' : '#faf600', transform: [{ scale: 1 + 0.18 * pulse }] }]} testID={testID}>
      {/* ZIP 4: contorno que acende e "+N / −N" ao lado quando o saldo muda (mesmo valor real que a cápsula mostra) */}
      <CoinGlow value={value} radius={11} testID={testID ? `${testID}-glow` : undefined} />
      <CoinDeltaChip value={value} side="left" gap={22} testID={testID ? `${testID}-delta` : undefined} />
      <Image source={HUD_ART[kind]} resizeMode="contain" style={styles.pillIcon} />
      <Text style={[styles.pillText, tint === 'up' && styles.pillUp, tint === 'down' && styles.pillDown]} numberOfLines={1}>
        {shown > 9999 ? '9999+' : String(shown)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  barTrack: { backgroundColor: 'rgba(0,0,0,0.55)', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  pill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', height: 22, minWidth: 74, borderRadius: 11, paddingLeft: 26, paddingRight: 9, marginLeft: 12 },
  pillIcon: { position: 'absolute', left: -12, top: -4, width: 28, height: 28 },
  pillUp: { color: '#fff7b0' },
  pillDown: { color: '#ffb0a8' },
  pillText: { color: '#fff', fontWeight: '900', fontSize: 13, textShadowColor: '#000', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 3 },
});
