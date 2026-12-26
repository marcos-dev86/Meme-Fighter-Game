'use no memo'; // lê o estado mutável do duelo
/** Desafiar, aceitar ou recusar um 1v1. Visual inspirado no aviso de conquista, sem substituí-lo. */
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getSprite } from '@/game/battle/sprites';
import { useI18n } from '@/game/i18n/i18n';
import { duelAction, online } from '@/game/net/online';
import { duel } from '@/game/net/pvp';
import { getStoryCharacter } from '@/game/story/characters';

const X = require('../../../assets/ui/btn_x.png');
const Y = require('../../../assets/ui/btn_y.png');

export function DuelPanel({ onStart }: { onStart: () => void }) {
  const { t } = useI18n();
  const [, redraw] = useState(0);
  const last = useRef('');
  useEffect(() => {
    const timer = setInterval(() => {
      if (duel.with && duel.with !== last.current) onStart(); // os dois começam com a vida cheia
      last.current = duel.with;
      redraw((n) => n + 1);
    }, 250);
    return () => clearInterval(timer);
  }, [onStart]);
  if (online.status !== 'on') return null;
  const name = (id: string) => online.peers.get(id)?.name ?? '?';
  const say = (key: string, id: string) => t(key).replace('{n}', name(id));
  const btn = (src: number, testID: string, press: () => void) => (
    <Pressable testID={testID} onPress={press} accessibilityRole="button" style={styles.hit}>
      <Image source={src} style={styles.btn} />
    </Pressable>
  );
  const from = online.peers.get(duel.incoming);
  const notice = duel.notice && duel.notice.ev !== 'start' && Date.now() - duel.notice.at < 4000 ? duel.notice : null;
  const free = !duel.with && !duel.outgoing && !duel.incoming;
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      {from && (
        <View style={styles.card} testID="duel-card">
          <Image source={getSprite(getStoryCharacter(from.char).fighter, 'idle')} style={styles.face} resizeMode="contain" />
          <Text style={styles.text}>{`${say('duel_invite', duel.incoming)}${from.info ? ` (Lv.${from.info.lv})` : ''}`}</Text>
          {btn(Y, 'duel-yes', () => duelAction('accept', duel.incoming))}
          {btn(X, 'duel-no', () => duelAction('decline', duel.incoming))}
        </View>
      )}
      {(duel.outgoing || duel.with) !== '' && (
        <View style={styles.card} testID="duel-status">
          <Text style={styles.text}>{duel.with ? say('duel_vs', duel.with) : say('duel_waiting', duel.outgoing)}</Text>
          {btn(X, 'duel-quit', () => duelAction(duel.with ? 'lost' : 'cancel', duel.with || duel.outgoing))}
        </View>
      )}
      {notice && <Text style={[styles.text, styles.notice]} testID="duel-notice">{say(`duel_${notice.ev}`, notice.who)}</Text>}
      {free &&
        [...online.peers.values()].filter((p) => p.buffer.length).map((p) => (
          <Pressable key={p.id} testID="duel-invite" onPress={() => duelAction('invite', p.id)} accessibilityRole="button" style={styles.invite}>
            <Text style={styles.inviteText}>{`${t('duel_challenge')} ${p.name}`}</Text>
          </Pressable>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 96, alignSelf: 'center', alignItems: 'center', gap: 4, maxWidth: 340 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6, backgroundColor: 'rgba(18,14,30,0.95)', borderWidth: 2, borderColor: '#FFD700', borderRadius: 10 },
  face: { width: 36, height: 36 },
  text: { flexShrink: 1, color: '#fff', fontSize: 12, fontWeight: '800' },
  notice: { backgroundColor: 'rgba(18,14,30,0.9)', paddingHorizontal: 8, paddingVertical: 4 },
  hit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  btn: { width: 36, height: 36 },
  invite: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 10, backgroundColor: 'rgba(43,38,71,0.92)', borderWidth: 1, borderColor: '#FFD700', borderRadius: 8 },
  inviteText: { color: '#FFD700', fontSize: 11, fontWeight: '900' },
});
