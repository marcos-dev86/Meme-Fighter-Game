import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CURRENCY_ABBR } from '@/game/items/itemDefs';
import { GameIcon } from '@/game/ui/GameIcon';

interface Props {
  coins?: number;
  xp?: number;
  /** Itens, mochilas e armaduras achados (nome pronto). */
  loot?: string[];
  /** Lutadores liberados: ganham um selo de destaque próprio. */
  unlocks?: string[];
  testID?: string;
}

/**
 * Recompensas da vitória em fichas curtas (ícone + número) no lugar de uma linha de texto por prêmio.
 * O lutador liberado ganha um selo só com o nome; os diamantes aparecem à parte, flutuando (FloatingGain.tsx).
 */
export function RewardChips({ coins = 0, xp = 0, loot = [], unlocks = [], testID }: Props) {
  if (coins <= 0 && xp <= 0 && loot.length === 0 && unlocks.length === 0) return null;
  return (
    <View style={styles.wrap} testID={testID}>
      <View style={styles.row}>
        {coins > 0 && (
          <View style={[styles.chip, styles.coin]} testID="reward-coins">
            <GameIcon name="coin" size={16} />
            <Text style={styles.chipText}>{`+${coins} ${CURRENCY_ABBR}`}</Text>
          </View>
        )}
        {xp > 0 && (
          <View style={[styles.chip, styles.xp]} testID="reward-xp">
            <Text style={styles.chipText}>{`+${xp} XP`}</Text>
          </View>
        )}
        {loot.map((l) => (
          <View key={l} style={[styles.chip, styles.loot]} testID="reward-loot">
            <Text style={styles.chipText}>{l}</Text>
          </View>
        ))}
      </View>
      {unlocks.map((name) => (
        <View key={name} style={styles.unlock} testID="reward-unlock">
          <Text style={styles.unlockName}>{`🔓 ${name}`}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 10, marginBottom: 18, maxWidth: 420, paddingHorizontal: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 2, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 4, backgroundColor: 'rgba(0,0,0,0.55)' },
  chipText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  coin: { borderColor: '#FFD700' },
  xp: { borderColor: '#7ee081' },
  loot: { borderColor: '#c9a46a' },
  unlock: { alignItems: 'center', borderWidth: 2, borderColor: '#FFD700', backgroundColor: 'rgba(255,215,0,0.12)', borderRadius: 12, paddingHorizontal: 18, paddingVertical: 6 },
  unlockName: { color: '#fff', fontSize: 20, fontWeight: '900' },
});
