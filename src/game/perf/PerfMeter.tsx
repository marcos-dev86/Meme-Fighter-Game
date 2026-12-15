import React, { useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '@/game/state/settingsState';
import { useI18n } from '@/game/i18n/i18n';
import { createPerfWindow, PERF_PUBLISH_MS, perfLevel, pushFrame, summarizePerf, type PerfSnapshot } from './perfStats';

/**
 * MEDIDOR DE DESEMPENHO (Opções > Jogo), desligado de fábrica. Fica no rodapé, no meio (os cantos são do direcional e dos botões),
 * e nunca segura o toque. Os números são medidos ao vivo com requestAnimationFrame: na web é a taxa de quadros do navegador; no
 * aparelho é a da thread do JavaScript, onde roda a lógica do jogo. Desligado, não há laço nenhum rodando.
 */
export function PerfMeter() {
  const settings = useSettings();
  return settings.showPerf ? <PerfReadout /> : null;
}

const LEVEL_COLOR = { good: '#7CFC8A', warn: '#FFD700', bad: '#FF6B6B' } as const;

/** Só existe com o medidor ligado. Muda de estado 2 vezes por segundo, e só esta caixinha redesenha. */
function PerfReadout() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [snap, setSnap] = useState<PerfSnapshot | null>(null);

  useEffect(() => {
    let frame = 0;
    let last: number | null = null;
    let win = createPerfWindow();
    const tick = (now: number) => {
      if (last !== null) pushFrame(win, now - last);
      last = now;
      if (win.totalMs >= PERF_PUBLISH_MS) {
        setSnap(summarizePerf(win));
        win = createPerfWindow();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // Voltar do segundo plano não é um quadro lento: recomeça a medição.
    const sub = AppState.addEventListener('change', () => {
      last = null;
      win = createPerfWindow();
    });
    return () => {
      cancelAnimationFrame(frame);
      sub.remove();
    };
  }, []);

  if (!snap) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom: insets.bottom + 4 }]} testID="perf-meter">
      <View style={styles.box}>
        <Text style={[styles.fps, { color: LEVEL_COLOR[perfLevel(snap.fps)] }]} testID="perf-fps">{snap.fps} FPS</Text>
        <Text style={styles.detail} testID="perf-detail">
          {snap.avgMs.toFixed(1)} ms · {t('perf_worst')} {Math.round(snap.worstMs)} ms · {t('perf_slow')} {snap.slowFrames}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 60, elevation: 60 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(8,10,24,0.82)', borderColor: 'rgba(255,215,0,0.55)', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  fps: { fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  detail: { color: '#fff', opacity: 0.85, fontSize: 10, fontVariant: ['tabular-nums'] },
});
