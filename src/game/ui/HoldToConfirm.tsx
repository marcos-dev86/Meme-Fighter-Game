import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { playSfx } from '@/game/audio/audioManager';
import { haptic } from '@/game/audio/haptics';
import { worldJuiceOpts } from '@/game/juicy/worldFxStore';
import { HOLD_MS, holdReleaseMs, holdScale } from './controlMotion';

interface Props {
  /** Texto parado, ex.: "SEGURE PARA APAGAR". */
  label: string;
  /** Texto enquanto segura, ex.: "NÃO SOLTE…". */
  holdingLabel: string;
  onConfirm: () => void;
  durationMs?: number;
  disabled?: boolean;
  testID?: string;
}

/**
 * Botão de segurar para confirmar: um toque simples não faz nada. O botão vai enchendo de vermelho e só confirma quando
 * chega ao fim; soltar antes esvazia e cancela. Serve no lugar de uma segunda tela de "tem certeza?" em ações que não
 * têm volta (apagar mundo). Com MODO LEVE/REDUZIR o botão não cresce e o esvaziar é imediato; o tempo de segurar é o mesmo.
 */
export function HoldToConfirm({ label, holdingLabel, onConfirm, durationMs = HOLD_MS, disabled, testID }: Props) {
  const fill = useRef(new Animated.Value(0)).current;
  const doneRef = useRef(false);
  const [holding, setHolding] = useState(false);
  const confirmRef = useRef(onConfirm);
  confirmRef.current = onConfirm;

  useEffect(() => () => fill.stopAnimation(), [fill]);

  const begin = () => {
    if (disabled || doneRef.current) return;
    setHolding(true);
    haptic('select');
    fill.stopAnimation();
    fill.setValue(0);
    Animated.timing(fill, { toValue: 1, duration: durationMs, easing: Easing.linear, useNativeDriver: false }).start(({ finished }) => {
      if (!finished || doneRef.current) return;
      doneRef.current = true;
      setHolding(false);
      playSfx('ui_confirm');
      haptic('heavy');
      confirmRef.current();
    });
  };

  const cancel = () => {
    if (doneRef.current) return;
    setHolding(false);
    fill.stopAnimation();
    Animated.timing(fill, { toValue: 0, duration: holdReleaseMs(worldJuiceOpts()), useNativeDriver: false }).start();
  };

  const opts = worldJuiceOpts();
  const width = fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const scale = fill.interpolate({ inputRange: [0, 1], outputRange: [1, holdScale(1, opts)] });
  const border = fill.interpolate({ inputRange: [0, 1], outputRange: ['#6b1d12', '#ffb199'] });

  return (
    <Animated.View style={{ transform: [{ scale }], alignSelf: 'stretch' }}>
      <View style={styles.shade}>
        <Pressable
          onPressIn={begin}
          onPressOut={cancel}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          testID={testID}
          style={[styles.faceWrap, disabled && styles.disabled, Platform.OS === 'web' && ({ userSelect: 'none', touchAction: 'none' } as object)]}
        >
          <Animated.View style={[styles.face, { borderColor: border }]}>
            <Animated.View pointerEvents="none" style={[styles.fill, { width }]} />
            <Text style={styles.label} pointerEvents="none">
              {holding ? holdingLabel : label}
            </Text>
          </Animated.View>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shade: { borderRadius: 10, backgroundColor: '#5a160b', alignSelf: 'stretch' },
  faceWrap: { borderRadius: 10 },
  disabled: { opacity: 0.4 },
  face: {
    borderRadius: 10,
    borderWidth: 3,
    backgroundColor: '#7c2a1c',
    marginBottom: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    minHeight: 38,
  },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#ff6a3d' },
  label: { color: '#fff3ea', fontWeight: '900', fontSize: 12, letterSpacing: 1, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } },
});
