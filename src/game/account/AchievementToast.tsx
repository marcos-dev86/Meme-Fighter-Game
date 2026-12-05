import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RARITY_COLOR, rarityKey } from '@/game/items/rarity';
import { useI18n } from '@/game/i18n/i18n';
import { playSfx } from '@/game/audio/audioManager';
import { ACH_BY_ID, achDesc, achTitle } from './achievementDefs';
import { DIAMOND_RATES } from './accountConfig';
import { AchievementIcon } from './AchievementIcon';
import { subscribeAchievementToasts, takeAchievementToast } from './accountState';
import { subscribeWorldFx, worldFx, worldFxVersion } from '@/game/juicy/worldFxStore';
import { toastLane } from '@/game/juicy/worldJuice';

/**
 * Aviso de conquista desbloqueada: desce do topo, em qualquer tela (mundo, luta, menus). Uma de cada vez (fila). Enquanto a faixa de VITÓRIA
 * está na tela o aviso passa para a base, para nunca cobrir o banner nem as estrelas (Parte 7).
 */
export function AchievementToast() {
  const { t, lang } = useI18n();
  const insets = useSafeAreaInsets();
  const [id, setId] = useState<string | null>(null);
  const busy = useRef(false);
  // 0 = escondido, 1 = no lugar; a direção (cima ou baixo) vem da pista atual, então trocar de pista no meio não dá salto
  const y = useRef(new Animated.Value(0)).current;
  useSyncExternalStore(subscribeWorldFx, worldFxVersion, worldFxVersion);
  const lane = toastLane(worldFx.victoryBanner);

  useEffect(() => {
    const next = () => {
      if (busy.current) return;
      const n = takeAchievementToast();
      if (!n) return;
      busy.current = true;
      setId(n);
      playSfx('levelup');
      Animated.sequence([
        Animated.timing(y, { toValue: 1, duration: 350, useNativeDriver: Platform.OS !== 'web' }),
        Animated.delay(3200),
        Animated.timing(y, { toValue: 0, duration: 300, useNativeDriver: Platform.OS !== 'web' }),
      ]).start(() => {
        busy.current = false;
        setId(null);
        next();
      });
    };
    const off = subscribeAchievementToasts(next);
    next();
    return off;
  }, [y]);

  const def = id ? ACH_BY_ID[id] : null;
  if (!def) return null;
  const color = RARITY_COLOR[def.rarity];
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.wrap, { top: insets.top + 8 }, lane === 'corner' && { alignItems: 'flex-end', paddingRight: insets.right + 12 }, { transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [lane === 'top' ? -120 : 0, 0] }) }, { translateX: y.interpolate({ inputRange: [0, 1], outputRange: [lane === 'corner' ? 320 : 0, 0] }) }] }]}
      testID={lane === 'top' ? 'achievement-toast' : 'achievement-toast-corner'}
    >
      <View style={[styles.card, { borderColor: color }, lane === 'corner' && styles.cardCorner]}>
        <View style={[styles.icon, { borderColor: color }]}>
          <AchievementIcon id={def.id} size={32} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.head, { color }]} numberOfLines={1}>
            {lane === 'corner' ? t('ach_toast') : `${t('ach_toast')} · ${t(rarityKey(def.rarity))}`}
          </Text>
          <Text style={styles.title} numberOfLines={1}>
            {achTitle(def, lang)}
          </Text>
          {/* no canto (sobre a vitória) só título e prêmio: a descrição truncada era ruído */}
          {lane !== 'corner' && (
            <Text style={styles.desc} numberOfLines={2}>
              {achDesc(def, lang)}
            </Text>
          )}
        </View>
        <Text style={styles.reward}>+{DIAMOND_RATES.achievement[def.rarity]} 💎</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 999 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, width: 420, maxWidth: '94%', backgroundColor: 'rgba(14,10,4,0.96)', borderWidth: 3, borderRadius: 12, padding: 10 },
  cardCorner: { width: 210, padding: 6, gap: 8 },
  icon: { width: 48, height: 48, borderRadius: 10, borderWidth: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  head: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  title: { color: '#fff', fontSize: 15, fontWeight: '900' },
  desc: { color: '#d8cba4', fontSize: 11, fontWeight: '600' },
  reward: { color: '#8BE9FF', fontSize: 13, fontWeight: '900' },
});
