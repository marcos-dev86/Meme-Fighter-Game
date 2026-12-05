import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ACTION_LABELS } from '@/game/input/ActionCluster';
import type { FightTutorial } from './fightTutorial';
import type { TrainingLog } from './trainingLog';

/** Telas do tutorial da primeira luta, do painel do modo treino e do replay. Só desenho: o estado vem dos módulos puros desta pasta. */

export function TutorialPrompt({ tutorial, t, onSkip }: { tutorial: FightTutorial; t: (k: string) => string; onSkip: () => void }) {
  'use no memo'; // lê um objeto mutável (o compilador do React não pode guardar o resultado em cache)
  if (tutorial.done) return null;
  const cur = tutorial.current();
  const praising = tutorial.praising();
  if (!cur && !praising) return null;
  return (
    <View pointerEvents="box-none" style={styles.tutWrap} testID="fight-tutorial">
      <View style={[styles.tutPill, praising && styles.tutPillOk]}>
        {cur ? (
          <>
            <Text style={styles.tutStep}>{`${tutorial.stepNumber()}/${tutorial.total()}`}</Text>
            <Text style={styles.tutText} testID="fight-tutorial-text">{t(`ft_${cur}`)}</Text>
          </>
        ) : (
          <Text style={styles.tutText} testID="fight-tutorial-praise">{tutorial.finalPraise() ? t('ft_done') : t('ft_praise')}</Text>
        )}
        <Pressable onPress={onSkip} hitSlop={8} style={styles.tutSkip} testID="fight-tutorial-skip">
          <Text style={styles.tutSkipText}>{t('ft_skip')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** o painel mostra os 3 golpes mais novos (o registro guarda mais) para caber entre a barra de vida e os botões */
const TRAINING_ROWS_SHOWN = 3;
const KIND_LABEL: Record<string, string> = { flash: ACTION_LABELS.flash, strong: ACTION_LABELS.strong, ultimate: ACTION_LABELS.super, other: '·' };

export function TrainingPanel({ log, t, onReset }: { log: TrainingLog; t: (k: string) => string; onReset: () => void }) {
  'use no memo'; // lê um objeto mutável (o compilador do React não pode guardar o resultado em cache)
  const rows = log.recent().slice(0, TRAINING_ROWS_SHOWN);
  const s = log.summary();
  const chips: [string, number][] = [[t('tr_l_total'), s.total], [t('tr_l_hits'), s.hits], [t('tr_l_max'), s.biggest], [t('tr_l_combo'), s.bestCombo], [t('tr_l_taken'), s.taken]];
  return (
    <View pointerEvents="box-none" style={styles.trWrap} testID="training-panel">
      <View style={styles.trBox}>
        <View style={styles.trHead}>
          <Text style={styles.trTitle}>{t('tr_title')}</Text>
          <Pressable onPress={onReset} hitSlop={8} style={styles.trReset} testID="training-reset">
            <Text style={styles.trResetText}>{t('tr_reset')}</Text>
          </Pressable>
        </View>
        {rows.length === 0 ? (
          <Text style={styles.trEmpty} numberOfLines={2}>{t('tr_empty')}</Text>
        ) : (
          rows.map((r) => (
            <View key={r.id} style={styles.trRow} testID="training-row">
              <Text style={[styles.trKind, !r.dealt && { color: '#ff8a8a' }]}>{r.dealt ? KIND_LABEL[r.kind] : '◂'}</Text>
              <Text style={[styles.trDmg, r.blocked && { color: '#9fb4ff', fontSize: 10 }, r.crit && { color: '#ffd23f' }]}>{r.blocked ? t('tr_blocked') : r.damage}</Text>
              {r.crit && <Text style={styles.trTag}>{t('tr_crit')}</Text>}
              {r.dealt && r.combo > 1 && <Text style={styles.trCombo}>{`x${r.combo}`}</Text>}
            </View>
          ))
        )}
        <View style={styles.trChips}>
          {chips.map(([label, v]) => (
            <View key={label} style={styles.trChip}>
              <Text style={styles.trChipLabel} numberOfLines={1}>{label}</Text>
              <Text style={styles.trChipValue}>{v}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

export function ReplayOverlay({ label, skipLabel, onSkip }: { label: string; skipLabel: string; onSkip: () => void }) {
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill} testID="replay-overlay">
      <View pointerEvents="none" style={styles.repTag}>
        <View style={styles.repDot} />
        <Text style={styles.repText}>{label}</Text>
      </View>
      <Pressable onPress={onSkip} style={styles.repSkip} testID="replay-skip">
        <Text style={styles.repSkipText}>{skipLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tutWrap: { position: 'absolute', left: 0, right: 0, top: 76, alignItems: 'center', zIndex: 60 },
  tutPill: { flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: '86%', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 14, backgroundColor: 'rgba(6,8,24,0.82)', borderWidth: 2, borderColor: '#ffd23f' },
  tutPillOk: { borderColor: '#5cff8a' },
  tutStep: { color: '#ffd23f', fontSize: 12, fontWeight: '900' },
  tutText: { color: '#fff', fontSize: 14, fontWeight: '900', flexShrink: 1 },
  tutSkip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.14)' },
  tutSkipText: { color: '#dfe6ff', fontSize: 10, fontWeight: '800' },
  // canto superior esquerdo, entre a barra de vida e o direcional: nunca cobre os botões de ação da direita
  trWrap: { position: 'absolute', left: 82, top: 60, zIndex: 55 },
  trBox: { width: 164, padding: 6, gap: 2, borderRadius: 10, backgroundColor: 'rgba(6,8,24,0.74)', borderWidth: 1, borderColor: 'rgba(255,215,0,0.5)' },
  trHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  trTitle: { color: '#FFD700', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  trEmpty: { color: '#cfd6f5', fontSize: 9 },
  trChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 3 },
  trChip: { minWidth: 46, paddingHorizontal: 4, paddingVertical: 1, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
  trChipLabel: { color: '#aeb8e8', fontSize: 7, fontWeight: '800' },
  trChipValue: { color: '#fff', fontSize: 11, fontWeight: '900' },
  trRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trKind: { color: '#9bf', fontSize: 9, fontWeight: '900', width: 38 },
  trDmg: { color: '#fff', fontSize: 13, fontWeight: '900', minWidth: 40 },
  trTag: { color: '#ffd23f', fontSize: 8, fontWeight: '900' },
  trCombo: { color: '#7dff9a', fontSize: 10, fontWeight: '900' },
  trSum: { color: '#dfe6ff', fontSize: 10, fontWeight: '700' },
  trReset: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.14)' },
  trResetText: { color: '#fff', fontSize: 8, fontWeight: '800' },
  repTag: { position: 'absolute', left: 0, right: 0, top: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  repDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ff3b3b' },
  repText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 3, textShadowColor: '#000', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 3 },
  repSkip: { position: 'absolute', bottom: 28, alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(6,8,24,0.85)', borderWidth: 2, borderColor: '#fff' },
  repSkipText: { color: '#fff', fontSize: 13, fontWeight: '900' },
});
