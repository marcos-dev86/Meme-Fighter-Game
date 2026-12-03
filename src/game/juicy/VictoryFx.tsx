import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  CONFETTI_COUNT,
  RAY_COUNT,
  bannerFrame,
  confettiAt,
  confettiPieces,
  fireworkAt,
  fireworkSparks,
  raysFrame,
  starFrames,
  VS,
} from './victorySequence';

/**
 * Camadas visuais da vitória. NENHUMA guarda estado nem tem relógio: recebem `t` (ms desde o fim da partida, avançado pelo
 * loop da luta) e desenham o que as funções puras de victorySequence.ts calculam. Todas com pointerEvents="none".
 */

/** ATRÁS dos lutadores (dentro da arena 1280 x 720): fogos de artifício e raios de luz girando. */
export function VictoryBackLayer({ t, light, cx, cy, arenaW, arenaH }: { t: number; light: boolean; cx: number; cy: number; arenaW: number; arenaH: number }) {
  const sparks = useMemo(() => fireworkSparks(arenaW, arenaH, light), [arenaW, arenaH, light]);
  const rays = raysFrame(t);
  const rayCount = light ? 6 : RAY_COUNT;
  const live = t >= VS.FIREWORKS_AT && t <= VS.FIREWORKS_AT + VS.FIREWORKS_MS + 700;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="victory-back">
      {rays.alpha > 0 &&
        Array.from({ length: rayCount }, (_, i) => (
          <View
            key={i}
            testID="victory-ray"
            style={{
              position: 'absolute',
              left: cx - 22,
              top: cy - 560,
              width: 44,
              height: 560,
              borderRadius: 22,
              backgroundColor: 'rgba(255,238,160,1)',
              opacity: rays.alpha * (i % 2 ? 0.7 : 1),
              transformOrigin: '50% 100%',
              transform: [{ rotate: `${(360 / rayCount) * i + rays.angle}deg` }],
            }}
          />
        ))}
      {live &&
        sparks.map((s, i) => {
          const p = fireworkAt(s, t);
          if (!p) return null;
          return <View key={i} testID="victory-firework" style={{ position: 'absolute', left: p.x - p.size / 2, top: p.y - p.size / 2, width: p.size, height: p.size, borderRadius: p.size / 2, backgroundColor: s.color, opacity: p.alpha }} />;
        })}
    </View>
  );
}

/** NA FRENTE dos lutadores (dentro da arena): confete saindo dos dois lados e o flash branco no personagem. */
export function VictoryFrontLayer({ t, light, cx, cy, size, arenaW, arenaH }: { t: number; light: boolean; cx: number; cy: number; size: number; arenaW: number; arenaH: number }) {
  const pieces = useMemo(() => confettiPieces(arenaW, arenaH, light), [arenaW, arenaH, light]);
  const rays = raysFrame(t);
  const age = t - VS.CONFETTI_AT;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="victory-front">
      {age >= 0 &&
        age < 3200 &&
        pieces.map((c, i) => {
          const p = confettiAt(c, age);
          if (!p) return null;
          return <View key={i} testID="victory-confetti" style={{ position: 'absolute', left: p.x - c.w / 2, top: p.y - c.h / 2, width: c.w, height: c.h, backgroundColor: c.color, opacity: p.alpha, transform: [{ rotate: `${p.rotate}deg` }] }} />;
        })}
      {rays.flash > 0 && <View testID="victory-flash" style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: '#fff', opacity: rays.flash * 0.9 }} />}
    </View>
  );
}

/** NA FRENTE de tudo, em tela: o banner de vitória e as 3 estrelas (a tela final abre por baixo). `u` = escala da tela (1 = 720 de altura). */
export function VictoryHeader({ t, stars, label, u, top }: { t: number; stars: number; label: string; u: number; top: number }) {
  const b = bannerFrame(t);
  const st = starFrames(t, stars);
  const fontSize = Math.max(30, 96 * u);
  const starSize = Math.max(26, 64 * u);
  return (
    <View pointerEvents="none" style={[styles.header, { top }]} testID="victory-header">
      {b.alpha > 0 && (
        <Text testID="victory-banner" style={[styles.banner, { fontSize, lineHeight: fontSize * 1.12, opacity: b.alpha, transform: [{ translateX: b.shakeX }, { translateY: b.shakeY }, { scale: b.scale }] }]}>
          {label}
        </Text>
      )}
      <View style={styles.stars} testID="victory-stars">
        {st.map((s, i) => (
          <Text
            key={i}
            testID={s.earned ? 'victory-star-on' : 'victory-star-off'}
            style={[styles.star, { fontSize: starSize, lineHeight: starSize * 1.15, color: s.earned ? '#ffd23f' : '#9aa0a6', opacity: s.alpha, transform: [{ scale: s.scale }, { rotate: `${s.rotate}deg` }] }]}
          >
            ★
          </Text>
        ))}
      </View>
    </View>
  );
}

export const VICTORY_CONFETTI_COUNT = CONFETTI_COUNT;

const styles = StyleSheet.create({
  header: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  banner: { color: '#ffd23f', fontWeight: '900', letterSpacing: 4, textAlign: 'center', textShadowColor: '#7a2d00', textShadowOffset: { width: 4, height: 4 }, textShadowRadius: 8 },
  stars: { flexDirection: 'row', gap: 10, marginTop: 4 },
  star: { fontWeight: '900', textShadowColor: '#000', textShadowRadius: 4 },
});
