import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { UltVisual } from './ultimateJuice';

/** ATRÁS dos lutadores (arena 1280 x 720): escurece o cenário e mostra a energia se concentrando no personagem. */
export function UltimateBackLayer({ v, arenaW, arenaH }: { v: UltVisual; arenaW: number; arenaH: number }) {
  if (!v.active) return null;
  const c = v.charge;
  const pal = v.palette;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="ult-back">
      {v.dim > 0.005 && <View style={{ position: 'absolute', left: 0, top: 0, width: arenaW, height: arenaH, backgroundColor: '#05030f', opacity: v.dim }} testID="ult-dim" />}
      {c && (
        <>
          <View style={{ position: 'absolute', left: c.x - 150, top: c.y - 150, width: 300, height: 300, borderRadius: 150, backgroundColor: pal.glow, opacity: 0.18 + 0.32 * c.glow }} testID="ult-glow" />
          <View style={{ position: 'absolute', left: c.x - 90, top: c.y - 90, width: 180, height: 180, borderRadius: 90, backgroundColor: pal.core, opacity: 0.15 + 0.3 * c.glow }} />
          {c.dots.map((d, i) => (
            <View key={i} testID="ult-dot" style={{ position: 'absolute', left: c.x + d.dx - 7, top: c.y + d.dy - 7, width: 14, height: 14, borderRadius: 7, backgroundColor: i % 2 ? pal.dotB : pal.dotA, opacity: d.alpha }} />
          ))}
        </>
      )}
    </View>
  );
}

/** NA FRENTE (arena): flash branco, ondas de choque e o texto ULTIMATE! que estoura. */
export function UltimateFrontLayer({ v, label, arenaW, arenaH }: { v: UltVisual; label: string; arenaW: number; arenaH: number }) {
  if (!v.active || (v.flash <= 0.005 && v.rings.length === 0 && !v.text)) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="ult-front">
      {v.flash > 0.005 && <View style={{ position: 'absolute', left: 0, top: 0, width: arenaW, height: arenaH, backgroundColor: '#fff', opacity: v.flash }} testID="ult-flash" />}
      {v.rings.map((r, i) => (
        <View key={i} testID="ult-ring" style={{ position: 'absolute', left: r.x - r.radius, top: r.y - r.radius, width: r.radius * 2, height: r.radius * 2, borderRadius: r.radius, borderWidth: r.width, borderColor: i === 0 ? v.palette.ring1 : v.palette.ring2, opacity: r.alpha }} />
      ))}
      {v.text && (
        <View style={{ position: 'absolute', left: 0, width: arenaW, top: arenaH * 0.2, alignItems: 'center', opacity: v.text.alpha, transform: [{ rotate: `${v.text.rotate}deg` }, { scale: v.text.scale }] }} testID="ult-text">
          <Text style={[styles.text, { color: v.palette.text, textShadowColor: v.palette.textShadow }]}>{label}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  text: { color: '#ff3b2e', fontSize: 96, lineHeight: 106, fontWeight: '900', letterSpacing: 6, textShadowColor: '#2a0000', textShadowOffset: { width: 6, height: 6 }, textShadowRadius: 8 },
});
