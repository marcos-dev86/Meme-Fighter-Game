import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArtBackdrop } from '@/game/menu/ArtBackdrop';
import { SCREEN_SCENE } from '@/game/menu/sceneArt';
import { MenuButton } from '@/game/menu/MenuButton';
import { useI18n } from '@/game/i18n/i18n';
import { getFighterRegistry } from '@/game/versus/fighterRegistry';
import { clearVersusRanking, useVersusRanking } from '@/game/versus/versusRankingState';
import { rankFighters, totals } from '@/game/versus/versusRankingRules';
import { CHAR_LABEL } from '@/game/versus/fighterLabels';
import type { CharacterKey } from '@/game/battle/Fighter';

/** RANKING LOCAL do VERSUS: tabela dos lutadores com vitórias, derrotas, vitórias perfeitas e aproveitamento, mais recordes e as últimas partidas. */
export function VersusRankingScreen() {
  const { t } = useI18n();
  const ranking = useVersusRanking();
  const [confirm, setConfirm] = useState(false);
  const rows = rankFighters(ranking);
  const tot = totals(ranking);
  const avatars = React.useMemo(() => new Map(getFighterRegistry().map((e) => [e.key as string, e.avatar])), []);
  const name = (k: string) => CHAR_LABEL[k as CharacterKey] ?? k.toUpperCase();
  const fill = (s: string, n: number) => s.replace('{n}', String(n));

  return (
    <ArtBackdrop scene={SCREEN_SCENE.versus} dim onBack={() => router.back()}>
      <Text style={styles.title}>{t('rank_title')}</Text>
      {rows.length === 0 ? (
        <Text style={styles.empty} testID="rank-empty">{t('rank_empty')}</Text>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <View style={styles.records}>
            <Text style={styles.record}>{fill(t('rank_matches'), tot.matches)}</Text>
            <Text style={styles.record}>{fill(t('rank_best_streak'), ranking.bestStreak)}</Text>
            {ranking.fastestWin > 0 && <Text style={styles.record}>{fill(t('rank_fastest'), ranking.fastestWin)}</Text>}
          </View>
          <View style={[styles.row, styles.head]}>
            <Text style={[styles.cell, styles.pos]}>#</Text>
            <Text style={[styles.cell, styles.who]} />
            <Text style={[styles.cell, styles.num]}>{t('rank_col_wins')}</Text>
            <Text style={[styles.cell, styles.num]}>{t('rank_col_losses')}</Text>
            <Text style={[styles.cell, styles.num]}>{t('rank_col_perfect')}</Text>
            <Text style={[styles.cell, styles.num]}>{t('rank_col_rate')}</Text>
          </View>
          {rows.map((r, i) => (
            <View key={r.key} style={[styles.row, i === 0 && styles.first]} testID="rank-row">
              <Text style={[styles.cell, styles.pos]}>{i + 1}</Text>
              <View style={[styles.who, styles.whoRow]}>
                {avatars.get(r.key) != null && <Image source={avatars.get(r.key) as number} style={styles.avatar} resizeMode="cover" />}
                <Text style={styles.name} numberOfLines={1}>{name(r.key)}</Text>
              </View>
              <Text style={[styles.cell, styles.num, styles.win]}>{r.wins}</Text>
              <Text style={[styles.cell, styles.num]}>{r.losses}</Text>
              <Text style={[styles.cell, styles.num]}>{r.perfect}</Text>
              <Text style={[styles.cell, styles.num]}>{r.winRate}%</Text>
            </View>
          ))}
          {ranking.recent.length > 0 && (
            <>
              <Text style={styles.sub}>{t('rank_recent')}</Text>
              {[...ranking.recent].reverse().map((m, i) => (
                <Text key={`${m.at}-${i}`} style={styles.recent} testID="rank-recent">
                  {`${name(m.winner === 'p1' ? m.p1 : m.p2)} > ${name(m.winner === 'p1' ? m.p2 : m.p1)} · ${m.mode === 'cpu' ? t('rank_mode_cpu') : t('rank_mode_2p')} · ${m.seconds}s`}
                </Text>
              ))}
            </>
          )}
          <Text style={styles.note}>{t('rank_note')}</Text>
          <View style={styles.resetWrap}>
            <MenuButton
              compact
              variant="ghost"
              label={confirm ? t('rank_reset_confirm') : t('rank_reset')}
              onPress={() => {
                if (!confirm) { setConfirm(true); return; }
                setConfirm(false);
                void clearVersusRanking();
              }}
            />
          </View>
        </ScrollView>
      )}
    </ArtBackdrop>
  );
}

const styles = StyleSheet.create({
  title: { color: '#FFD700', fontWeight: '800', fontSize: 20, letterSpacing: 1, marginBottom: 8 },
  empty: { color: '#fff', fontSize: 13, textAlign: 'center', maxWidth: 380, opacity: 0.85 },
  scroll: { alignSelf: 'stretch', maxHeight: 300 },
  content: { alignItems: 'center', paddingBottom: 12, gap: 3 },
  records: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center', marginBottom: 6 },
  record: { color: '#ffe9a0', fontSize: 12, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', width: 360, backgroundColor: 'rgba(6,8,24,0.72)', borderRadius: 8, paddingVertical: 3, paddingHorizontal: 6 },
  head: { backgroundColor: 'transparent' },
  first: { borderWidth: 2, borderColor: '#FFD700' },
  cell: { color: '#fff', fontSize: 12, fontWeight: '800' },
  pos: { width: 22, textAlign: 'center' },
  who: { flex: 1 },
  whoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  avatar: { width: 24, height: 24, borderRadius: 12 },
  name: { color: '#fff', fontSize: 12, fontWeight: '800', flexShrink: 1 },
  num: { width: 42, textAlign: 'center' },
  win: { color: '#7dff9a' },
  sub: { color: '#FFD700', fontWeight: '800', fontSize: 12, marginTop: 8 },
  recent: { color: '#dfe6ff', fontSize: 11, opacity: 0.9 },
  note: { color: '#fff', opacity: 0.65, fontSize: 10, maxWidth: 340, textAlign: 'center', marginTop: 8 },
  resetWrap: { marginTop: 6 },
});
