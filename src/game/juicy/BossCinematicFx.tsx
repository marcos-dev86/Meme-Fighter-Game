/**
 * Desenho da cena de entrada de chefe (ZIP 3). Os números vêm de bossCinematic.ts; aqui só se desenha.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BossCineFrame } from './bossCinematic';

/** Escurece o cenário atrás dos lutadores (dentro da arena). */
export function BossStageDim({ f }: { f: BossCineFrame }) {
  if (f.dim <= 0) return null;
  return <View pointerEvents="none" testID="boss-cine-dim" style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0,0,0,${0.6 * f.dim})` }]} />;
}

/** Halo atrás do chefe (dentro da arena): três círculos fracos, vermelho (ou dourado nos duelos amigáveis). */
export function BossGlow({ f, cx, cy, size, friendly }: { f: BossCineFrame; cx: number; cy: number; size: number; friendly: boolean }) {
  if (f.glow <= 0) return null;
  const rgb = friendly ? '255,200,60' : '255,48,48';
  return (
    <>
      {[
        [1.5, 0.08],
        [1.15, 0.11],
        [0.8, 0.14],
      ].map(([k, a]) => {
        const d = size * k;
        return <View key={k} pointerEvents="none" style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: d / 2, backgroundColor: `rgba(${rgb},${a * f.glow})` }} />;
      })}
    </>
  );
}

/** Faixas de cinema, véu preto e toque para pular (cobrem a tela toda, fora da câmera). */
export function BossCinemaFrame({ f, screenH, skipLabel, onSkip }: { f: BossCineFrame; screenH: number; skipLabel: string; onSkip: () => void }) {
  const bar = Math.round(screenH * 0.11 * f.bars);
  return (
    <>
      <View pointerEvents="none" testID="boss-cine-bar-top" style={[styles.bar, { top: 0, height: bar }]} />
      <View pointerEvents="none" testID="boss-cine-bar-bottom" style={[styles.bar, { bottom: 0, height: bar }]} />
      {f.black > 0 && <View pointerEvents="none" testID="boss-cine-black" style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0,0,0,${f.black})` }]} />}
      <Pressable testID="boss-cine-skip" accessibilityRole="button" accessibilityLabel={skipLabel} onPress={onSkip} style={StyleSheet.absoluteFill}>
        <Text style={[styles.skip, { bottom: Math.max(6, bar / 2 - 8), opacity: f.bars }]}>{skipLabel}</Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, backgroundColor: '#000' },
  skip: { position: 'absolute', right: 18, color: '#cfcfcf', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
});
