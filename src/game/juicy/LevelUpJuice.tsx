import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { mixColor } from './ease';
import { LU, burstParticleAt, burstParticles, levelUpFrame, sparkleAlpha, textSparkles, type LevelUpInfo } from './levelUpSequence';

interface Labels {
  text: string;
  level: string;
  points: string;
  need: string;
  xp: string;
}

const GOLD = '#ffd23f';
const GREEN = '#5dff8f';

/**
 * Sequência juicy do Level Up desenhada POR CIMA da cutscene de subir de nível: barra de XP enchendo e brilhando, explosão com
 * onda de choque, "LEVEL UP!" grande, recompensas entrando uma a uma e números subindo. Tudo vem de `levelUpFrame(t)` (uma função
 * do tempo), com um único relógio próprio: não há animações concorrentes para cancelar, e desmontar o componente basta.
 * `pointerEvents="none"`: nunca bloqueia o toque para avançar/pular a cena.
 */
export function LevelUpJuice({ info, light, labels }: { info: LevelUpInfo; light: boolean; labels: Labels }) {
  const { width, height } = useWindowDimensions();
  const [t, setT] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    let raf = 0;
    const loop = () => {
      const age = Date.now() - t0;
      setT(Math.min(age, LU.TOTAL));
      if (age < LU.TOTAL) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const f = useMemo(() => levelUpFrame(t, info, light), [t, info, light]);
  const particles = useMemo(() => burstParticles(light), [light]);
  const sparkles = useMemo(() => textSparkles(light), [light]);

  const u = height / 720; // tudo foi pensado para 720 de altura
  const cx = width / 2;
  const cy = height * 0.55; // onde o personagem fica na cena
  const barW = Math.min(width * 0.6, 560);
  const textSize = Math.max(34, Math.min(74 * u, width * 0.1));
  const hiColor = f.values.hi > 0 ? mixColor(GREEN, GOLD, f.values.hi > 0.5 ? 1 : 0) : '#ffffff';

  const rows = [
    { key: 'level', label: labels.level, value: `${f.values.level}`, big: true },
    { key: 'points', label: labels.points, value: `${f.values.points}`, big: false },
    { key: 'need', label: labels.need, value: `${f.values.need}`, big: false },
  ];

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: f.alpha }]} testID="level-up-juice">
      {/* Fill the Bar + Build Up */}
      <View style={{ position: 'absolute', left: cx - barW / 2, top: height * 0.105, width: barW, alignItems: 'center', transform: [{ scale: f.barScale }] }} testID="level-up-bar">
        <Text style={[styles.barLabel, { fontSize: 14 + 6 * u }]}>{labels.xp}</Text>
        <View
          style={[
            styles.barTrack,
            { width: barW, height: 14 + 16 * u, shadowColor: '#ff9a2e', shadowOpacity: f.glow, shadowRadius: 6 + 22 * f.glow, borderColor: mixColor('#ffd23f', '#ffffff', f.barFlash) },
          ]}
        >
          <View style={{ width: `${f.barPct * 100}%`, height: '100%', backgroundColor: mixColor('#ff7a1a', '#ffc23a', f.glow), borderRadius: 8 }} />
          {f.barFlash > 0 && <View style={[StyleSheet.absoluteFill, { backgroundColor: '#fff', opacity: f.barFlash * 0.8, borderRadius: 8 }]} />}
        </View>
      </View>

      {/* Burst & Shockwave */}
      {f.charFlash > 0 && (
        <View style={{ position: 'absolute', left: cx - 170 * u, top: cy - 170 * u, width: 340 * u, height: 340 * u, borderRadius: 170 * u, backgroundColor: '#fff', opacity: f.charFlash * 0.9 }} />
      )}
      {f.rings.map((r, i) => {
        const size = (80 + 520 * r.p) * u;
        return <View key={i} style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(2, 10 * (1 - r.p)), borderColor: i === 0 ? '#fff6c8' : GOLD, opacity: r.alpha }} />;
      })}
      {f.burstAge >= 0 &&
        particles.map((p, i) => {
          const q = burstParticleAt(p, f.burstAge);
          if (q.alpha <= 0.02) return null;
          const s = q.size * u;
          return <View key={i} style={{ position: 'absolute', left: cx + q.dx * u - s / 2, top: cy + q.dy * u - s / 2, width: s, height: s, borderRadius: s / 2, backgroundColor: i % 3 === 0 ? '#fff' : GOLD, opacity: q.alpha }} />;
        })}

      {/* Big Text */}
      {f.text.alpha > 0.01 && (
        <View style={{ position: 'absolute', left: 0, right: 0, top: height * 0.2, alignItems: 'center', opacity: f.text.alpha, transform: [{ scale: f.text.scale }] }} testID="level-up-text">
          {sparkles.map((s, i) => {
            const a = sparkleAlpha(s, t);
            return <View key={i} style={{ position: 'absolute', left: width / 2 + s.x * width * 0.22 - s.size / 2, top: textSize * 0.55 + s.y * textSize * 0.6 - s.size / 2, width: s.size, height: s.size, backgroundColor: '#fff6c8', opacity: a, transform: [{ rotate: '45deg' }] }} />;
          })}
          <Text style={[styles.bigText, { fontSize: textSize }]}>{labels.text}</Text>
        </View>
      )}

      {/* Show the Reward + Numbers Up */}
      <View style={{ position: 'absolute', right: Math.max(12, width * 0.04), top: height * 0.28, width: Math.min(340, width * 0.4) }} testID="level-up-rewards">
        {rows.map((r, i) => {
          const row = f.rows[i];
          if (!row || row.alpha <= 0.01) return null;
          const glow = row.glint;
          return (
            <View
              key={r.key}
              style={[styles.row, { opacity: row.alpha, transform: [{ translateX: row.dx }], borderColor: mixColor('#ffd23f', '#ffffff', glow), backgroundColor: mixColor('#1b1030', '#6a4b10', glow) }]}
              testID={`level-up-row-${r.key}`}
            >
              <Text style={[styles.rowLabel, { fontSize: 11 + 4 * u }]}>{r.label}</Text>
              <Text style={[styles.rowValue, { fontSize: (r.big ? 30 : 24) * Math.max(0.8, u), color: hiColor, transform: [{ scale: f.values.pop }] }]} testID={`level-up-value-${r.key}`}>
                {r.value}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barLabel: { color: GOLD, fontWeight: '900', letterSpacing: 2, marginBottom: 4, textShadowColor: '#000', textShadowRadius: 4 },
  barTrack: { borderWidth: 3, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.55)', padding: 2, overflow: 'visible' },
  bigText: { color: GOLD, fontWeight: '900', letterSpacing: 4, textAlign: 'center', textShadowColor: '#7a2d00', textShadowOffset: { width: 4, height: 4 }, textShadowRadius: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 2, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12, marginBottom: 8, gap: 10 },
  rowLabel: { color: '#ffe9a8', fontWeight: '900', letterSpacing: 1, flexShrink: 1 },
  rowValue: { fontWeight: '900', textShadowColor: '#000', textShadowRadius: 3 },
});
