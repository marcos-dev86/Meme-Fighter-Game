'use no memo'; // lê o estado mutável do duelo
/** Desafiar, aceitar ou recusar um 1v1. Visual inspirado no aviso de conquista, sem substituí-lo. */
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getSprite } from '@/game/battle/sprites';
import { useI18n } from '@/game/i18n/i18n';
import { duelAction, myId, myName, online } from '@/game/net/online';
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
  const me = myId();
  const name = (id: string) => (id === me ? myName() : online.peers.get(id)?.name ?? '?');
  const say = (key: string, id: string) => t(key).replace('{n}', name(id));
  const img = (src: number, testID: string, press: () => void, label?: string) => (
    <Pressable testID={testID} onPress={press} accessibilityRole="button" accessibilityLabel={label} style={styles.hit}>
      <Image source={src} style={styles.btn} />
      {label && <Text style={styles.text}>{label}</Text>}
    </Pressable>
  );
  const chip = (label: string, testID: string, press: () => void) => (
    <Pressable testID={testID} onPress={press} accessibilityRole="button" style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
  const lobby = duel.lobby;
  const lead = lobby?.leader === me;
  const from = online.peers.get(duel.incoming);
  const notice = duel.notice && Date.now() - duel.notice.at < 4000 ? duel.notice : null;
  const inRoom = lobby ? [...lobby.teams[0], ...lobby.teams[1]] : [];
  const room = inRoom.length + (lobby?.invited.length ?? 0) < 4;
  // Quem pode ser chamado: qualquer um sem sala; dentro da sala, só o líder chama.
  const free = !duel.with && !duel.incoming && (!lobby || (lead && room))
    ? [...online.peers.values()].filter((p) => p.buffer.length && !inRoom.includes(p.id) && !lobby?.invited.includes(p.id))
    : [];
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      {from && (
        <View style={styles.card} testID="duel-card">
          <Image source={getSprite(getStoryCharacter(from.char).fighter, 'idle')} style={styles.face} resizeMode="contain" />
          <Text style={styles.text}>{`${say('duel_invite', duel.incoming)}${from.info ? ` (Lv.${from.info.lv})` : ''}`}</Text>
          {img(Y, 'duel-yes', () => duelAction('accept', duel.incoming))}
          {img(X, 'duel-no', () => duelAction('decline', duel.incoming))}
        </View>
      )}
      {lobby && (
        <View style={[styles.card, styles.column]} testID="duel-lobby">
          <View style={styles.row}>
            {lobby.teams.map((team, i) => (
              <View key={i} style={styles.team} testID={`duel-team-${i}`}>
                <Text style={styles.title}>{`${t('duel_team')} ${i + 1}`}</Text>
                {[0, 1].map((slot) => {
                  const p = team[slot];
                  if (!p) return <Text key={slot} style={[styles.slot, styles.empty]}>{t('duel_empty')}</Text>;
                  return (
                    <View key={slot} style={[styles.slot, lobby.ready.includes(p) && styles.ready]}>
                      <Text style={styles.text} numberOfLines={1}>{`${name(p)}${p === lobby.leader ? ` (${t('duel_leader')})` : ''}${lobby.ready.includes(p) ? ` · ${t('duel_ready')}` : ''}`}</Text>
                      {lead && p !== me && (
                        <View style={styles.row}>
                          {chip('<>', `duel-move-${name(p)}`, () => duelAction('switch', p))}
                          {chip(t('duel_kick'), `duel-kick-${name(p)}`, () => duelAction('kick', p))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
          {lobby.invited.length > 0 && <Text style={styles.text}>{`${t('duel_sent')}: ${lobby.invited.map(name).join(', ')}`}</Text>}
          <View style={styles.row}>
            {chip(t('duel_switch'), 'duel-switch', () => duelAction('switch'))}
            {img(Y, 'duel-ready', () => duelAction('ready'), t('duel_ready'))}
            {img(X, 'duel-leave', () => duelAction('leave'), t('duel_leave'))}
          </View>
        </View>
      )}
      {duel.with !== '' && (
        <View style={styles.card} testID="duel-status">
          <Text style={styles.text}>{duel.out ? t('duel_out') : t('duel_vs').replace('{n}', duel.foes.map(name).join(' + '))}</Text>
          {img(X, 'duel-quit', () => duelAction('lost'))}
        </View>
      )}
      {notice && <Text style={[styles.text, styles.notice]} testID="duel-notice">{say(`duel_${notice.ev}`, notice.who)}</Text>}
      <View style={styles.row}>{free.map((p) => <View key={p.id}>{chip(`${t('duel_add')} ${p.name}`, 'duel-invite', () => duelAction('invite', p.id))}</View>)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 92, alignSelf: 'center', alignItems: 'center', gap: 4, width: 360 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6, backgroundColor: 'rgba(18,14,30,0.95)', borderWidth: 2, borderColor: '#FFD700', borderRadius: 10 },
  column: { flexDirection: 'column', alignSelf: 'stretch' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6 },
  team: { width: 166, gap: 3 },
  title: { color: '#FFD700', fontSize: 12, fontWeight: '900', textAlign: 'center' },
  slot: { minHeight: 34, justifyContent: 'center', alignItems: 'center', padding: 2, backgroundColor: '#2b2647', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  empty: { color: '#8d89a8', fontSize: 11, textAlign: 'center', textAlignVertical: 'center', lineHeight: 28, borderStyle: 'dashed' },
  ready: { borderColor: '#5fce76', borderWidth: 2 },
  face: { width: 36, height: 36 },
  text: { flexShrink: 1, color: '#fff', fontSize: 11, fontWeight: '800' },
  notice: { backgroundColor: 'rgba(18,14,30,0.9)', paddingHorizontal: 8, paddingVertical: 4 },
  hit: { minWidth: 44, minHeight: 40, flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center' },
  btn: { width: 32, height: 32 },
  chip: { minHeight: 28, justifyContent: 'center', paddingHorizontal: 8, backgroundColor: 'rgba(43,38,71,0.95)', borderWidth: 1, borderColor: '#FFD700', borderRadius: 8 },
  chipText: { color: '#FFD700', fontSize: 11, fontWeight: '900' },
});
