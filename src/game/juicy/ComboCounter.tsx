import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { mixColor } from './ease';
import { COMBO_ANCHOR, type ComboVisual } from './comboManager';

const NUMBER_SIZE = 62;
const BOX_W = 200;
const BOX_H = Math.round(NUMBER_SIZE * 1.12);

/**
 * Desenha o combo (número, "COMBO", barra do timer e faíscas) a partir do que o ComboManager calculou neste quadro.
 * Não guarda estado nem anima nada por conta própria: escala, posição e cor vêm de um único cálculo (sem animações
 * concorrentes). Vai dentro da arena (1280 x 720); `pointerEvents="none"`, então nunca cobre botões.
 */
export function ComboCounter({ v, label }: { v: ComboVisual; label: string }) {
  const color = v.whiteness > 0 ? mixColor(v.color, '#ffffff', v.whiteness) : v.color;
  const left = COMBO_ANCHOR.x - BOX_W / 2;
  const top = COMBO_ANCHOR.y - BOX_H / 2;
  const numStyle = [styles.num, { fontSize: NUMBER_SIZE, lineHeight: BOX_H, color, width: BOX_W }];
  return (
    <>
      {v.visible && (
        <View pointerEvents="none" testID="combo-counter" style={{ position: 'absolute', left, top: top - 22, width: BOX_W, alignItems: 'center', transform: [{ translateX: v.shakeX }] }}>
          <Text style={[styles.label, { color: v.color }]}>{label}</Text>
          <View style={{ width: BOX_W, height: BOX_H, alignItems: 'center', overflow: 'hidden', transform: [{ scale: v.scale }] }}>
            {v.roll ? (
              <>
                <Text style={[numStyle, { position: 'absolute', top: -v.roll.t * BOX_H, opacity: 1 - v.roll.t }]}>{v.roll.from}</Text>
                <Text style={[numStyle, { position: 'absolute', top: (1 - v.roll.t) * BOX_H, opacity: v.roll.t }]}>{v.roll.to}</Text>
              </>
            ) : (
              <Text style={[numStyle, { position: 'absolute', top: 0 }]} testID="combo-number">{v.count}</Text>
            )}
          </View>
          {v.timerPct !== null && (
            <View style={styles.barTrack} testID="combo-timer">
              <View style={{ width: `${v.timerPct * 100}%`, height: '100%', backgroundColor: v.timerColor, borderRadius: 3 }} />
            </View>
          )}
        </View>
      )}
      {v.sparks.map((s, i) => (
        <React.Fragment key={i}>
          {s.trail.map((q, j) => (
            <View key={j} pointerEvents="none" style={{ position: 'absolute', left: q.x - 4, top: q.y - 4, width: 8, height: 8, borderRadius: 4, backgroundColor: '#ffd23c', opacity: q.a }} />
          ))}
          <View pointerEvents="none" testID="combo-spark" style={{ position: 'absolute', left: s.x - 7, top: s.y - 7, width: 14, height: 14, borderRadius: 7, backgroundColor: '#fff2a8', borderWidth: 2, borderColor: '#ffb400' }} />
        </React.Fragment>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  num: { position: 'absolute', textAlign: 'center', fontWeight: '900', textShadowColor: '#000', textShadowOffset: { width: 2, height: 3 }, textShadowRadius: 4 },
  label: { fontWeight: '900', fontSize: 15, letterSpacing: 2, textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 3 },
  barTrack: { width: 120, height: 7, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', overflow: 'hidden', marginTop: 2 },
});
