import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { playSfx } from '@/game/audio/audioManager';
import { haptic } from '@/game/audio/haptics';
import { worldJuiceOpts } from '@/game/juicy/worldFxStore';
import { GameIcon } from './GameIcon';
import { SWITCH, switchMotion, switchTravel, thumbStretch, thumbX } from './controlMotion';

interface Props {
  value: boolean;
  onValueChange: (next: boolean) => void;
  testID?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
}

const NATIVE = Platform.OS !== 'web';

/**
 * Interruptor elástico (ligado/desligado). A bolinha corre com uma mola que passa um pouco do fim e volta,
 * estica enquanto o dedo está nela e a trilha acende em dourado. Com MODO LEVE ou REDUZIR TREMOR a troca é curta e
 * sem esticar. O valor vive fora (controlado): este componente só desenha e avisa.
 */
export function ToggleSwitch({ value, onValueChange, testID, accessibilityLabel, disabled }: Props) {
  const progress = useRef(new Animated.Value(value ? 1 : 0)).current;
  const stretch = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const m = switchMotion(worldJuiceOpts());
    if (m.kind === 'spring') {
      Animated.spring(progress, { toValue: value ? 1 : 0, stiffness: m.stiffness, damping: m.damping, mass: m.mass, useNativeDriver: NATIVE }).start();
    } else {
      Animated.timing(progress, { toValue: value ? 1 : 0, duration: m.duration, useNativeDriver: NATIVE }).start();
    }
  }, [value, progress]);

  const press = (down: boolean) => {
    if (disabled) return;
    setPressed(down);
    Animated.spring(stretch, { toValue: thumbStretch(down, worldJuiceOpts()), stiffness: 420, damping: 16, mass: 0.7, useNativeDriver: NATIVE }).start();
  };

  const x = progress.interpolate({ inputRange: [0, 1], outputRange: [0, switchTravel()] });
  const glow = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <Pressable
      onPressIn={() => press(true)}
      onPressOut={() => press(false)}
      onPress={() => {
        if (disabled) return;
        playSfx(value ? 'ui_back' : 'ui_confirm');
        haptic('select');
        onValueChange(!value);
      }}
      accessibilityRole="switch"
      aria-checked={value}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      hitSlop={8}
      style={[styles.hit, disabled && styles.disabled]}
    >
      <View style={styles.track}>
        <Animated.View pointerEvents="none" style={[styles.trackOn, { opacity: glow }]} />
        <Animated.View style={[styles.thumb, { transform: [{ translateX: x }, { scaleX: stretch }] }, pressed && styles.thumbPressed]}>
          <GameIcon name={value ? 'check' : 'dot'} size={value ? 14 : 8} />
        </Animated.View>
      </View>
    </Pressable>
  );
}

/** Linha de ajuste: nome e explicação à esquerda, interruptor à direita. */
export function SwitchRow({ label, note, value, onValueChange, testID }: { label: string; note?: string; value: boolean; onValueChange: (v: boolean) => void; testID?: string }) {
  return (
    <View style={styles.row} testID={testID ? `${testID}-row` : undefined}>
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
      <ToggleSwitch value={value} onValueChange={onValueChange} testID={testID} accessibilityLabel={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  hit: { padding: 2 },
  disabled: { opacity: 0.45 },
  track: {
    width: SWITCH.W,
    height: SWITCH.H,
    borderRadius: SWITCH.H / 2,
    backgroundColor: '#2a2c3d',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.28)',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  trackOn: { ...StyleSheet.absoluteFill, backgroundColor: '#FFC933' },
  thumb: {
    position: 'absolute',
    left: SWITCH.PAD - 2,
    width: SWITCH.THUMB,
    height: SWITCH.THUMB,
    borderRadius: SWITCH.THUMB / 2,
    backgroundColor: '#fff7dc',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbPressed: { backgroundColor: '#ffffff' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, width: '100%', paddingVertical: 2 },
  text: { flex: 1, gap: 2 },
  label: { color: '#FFD700', fontWeight: '800', fontSize: 15 },
  note: { color: '#fff', opacity: 0.72, fontSize: 11, lineHeight: 14 },
});

// usado só para o teste conferir que a posição "ligado" bate com o curso
export const SWITCH_ON_X = thumbX(true);
