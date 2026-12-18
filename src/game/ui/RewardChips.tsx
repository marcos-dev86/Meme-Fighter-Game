import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CURRENCY_ABBR } from '@/game/items/itemDefs';
import { GameIcon } from '@/game/ui/GameIcon';
import { useI18n } from '@/game/i18n/i18n';

interface Props {
  coins?: number;
  xp?: number;
  gems?: number;
  /** Itens, mochilas e armaduras achados (nome pronto). */
  loot?: string[];
  /** Lutadores liberados: ganham um selo de destaque próprio. */
  unlocks?: string[];
  testID?: string;
}

/**
 * Recompensas da vitória em fichas curtas (ícone + número) no lugar de uma linha de texto por prêmio.
 * O que importa de verdade (lutador novo) ganha um selo; o resto fica em uma única fileira.
 */
export function RewardChips({ coins = 0, xp = 0, gems = 0, loot = [], unlocks = [], testID }: Props) {
  const { t } = useI18n();
  if (coins <= 0 && xp <= 0 && gems <= 0 && loot.length === 0 && unlocks.length === 0) return null;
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
            <Text style={styles.chipText}>{`+${xp} ${t('victory_xp')}`}</Text>
          </View>
        )}
        {gems > 0 && (
          <View style={[styles.chip, styles.gem]} testID="versus-diamonds">
            <GameIcon name="gem" size={16} />
            <Text style={styles.chipText}>{`+${gems}`}</Text>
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
          <Text style={styles.unlockLabel}>{`🔓 ${t('victory_new_fighter')}`}</Text>
          <Text style={styles.unlockName}>{name}</Text>
          <Text style={styles.unlockHint}>{t('victory_unlock_hint')}</Text>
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
  gem: { borderColor: '#7fd6ff' },
  loot: { borderColor: '#c9a46a' },
  unlock: { alignItems: 'center', borderWidth: 2, borderColor: '#FFD700', backgroundColor: 'rgba(255,215,0,0.12)', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8, gap: 1 },
  unlockLabel: { color: '#FFD700', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  unlockName: { color: '#fff', fontSize: 20, fontWeight: '900' },
  unlockHint: { color: '#d9c3a0', fontSize: 11, textAlign: 'center' },
});
