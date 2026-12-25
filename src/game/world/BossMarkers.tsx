import React from 'react';
import { GameIcon } from '@/game/ui/GameIcon';
import { Image, StyleSheet, View } from 'react-native';
import { BOSSES, isBossDefeated, useBosses } from '@/game/state/bossState';
import { getIdleAspect, getSprite } from '@/game/battle/sprites';
import type { NearFn } from './viewCull';

/**
 * The world bosses waiting on their islands (see state/bossState.ts). They
 * stay on screen until beaten for the first time; walk up to one and the
 * DESAFIAR button appears (WorldScreen).
 */
export function BossMarkers({ tileSize, near }: { tileSize: number; near?: NearFn }) {
  useBosses(); // re-render when one is defeated
  return (
    <>
      {BOSSES.filter((b) => b.spot && !isBossDefeated(b.id) && (!near || near(b.spot.x - 2, b.spot.y - 3, b.spot.x + 2, b.spot.y + 1))).map((b) => {
        const h = b.character === 'shadow_dragon' || b.character === 'green_dragon' || b.character === 'ice_dragon' ? 240 : b.character === 'troll_face' || b.character === 'cara_tranquilo' || b.character === 'sahur' || b.character === 'sahur_god' || b.character === 'sahur_evil' ? 88 : 78;
        const w = h * getIdleAspect(b.character);
        return (
          <View key={b.id} pointerEvents="none" style={[styles.slot, { left: b.spot!.x * tileSize + tileSize / 2 - w / 2, top: b.spot!.y * tileSize + tileSize - h }]}>
            {!b.friendly && <GameIcon name="skull" size={16} style={styles.mark} />}
            <Image source={getSprite(b.character, 'idle')} resizeMode="contain" style={{ width: w, height: h }} />
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  slot: { position: 'absolute', alignItems: 'center' },
  mark: { fontSize: 16, position: 'absolute', top: -18 },
});
