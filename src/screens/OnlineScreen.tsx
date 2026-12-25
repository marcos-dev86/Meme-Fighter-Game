'use no memo'; // lê o estado mutável de net/online
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArtBackdrop } from '@/game/menu/ArtBackdrop';
import { MenuButton } from '@/game/menu/MenuButton';
import { SCREEN_SCENE } from '@/game/menu/sceneArt';
import { hostRoom, joinRoom, leave, online, requestWorld, subscribe } from '@/game/net/online';
import { startVisit } from '@/game/net/worldSync';
import { useI18n } from '@/game/i18n/i18n';

export default function OnlineScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const [, redraw] = useState(0);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(false);
  const visit = async () => {
    setWait(false);
    const world = await requestWorld();
    if (!world) return setWait(true);
    await startVisit(world);
    router.push('/world');
  };
  useEffect(() => subscribe(() => redraw((n) => n + 1)), []);
  const busy = online.status === 'connecting';
  const who = name.trim() || 'Player';
  const input = (value: string, set: (v: string) => void, hint: string, max: number) => (
    <TextInput value={value} onChangeText={set} placeholder={hint} maxLength={max} autoCorrect={false} placeholderTextColor="#999" style={styles.input} accessibilityLabel={hint} />
  );
  return (
    <ArtBackdrop scene={SCREEN_SCENE.slots} dim onBack={() => router.back()}>
      <ScrollView contentContainerStyle={styles.box} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('online_title')}</Text>
        {online.status === 'error' && <Text style={styles.error}>{t(['full', 'no_room', 'lost'].includes(online.error) ? `online_${online.error}` : 'online_error')}</Text>}
        {online.status === 'on' ? (
          <>
            <Text style={styles.code} testID="room-code">{online.code}</Text>
            <Text style={styles.text}>{t(online.isHost ? 'online_play' : 'online_visit_hint')}</Text>
            {!online.isHost && <MenuButton compact label={t('online_visit')} onPress={visit} />}
            {wait && <Text style={styles.error}>{t('online_no_world')}</Text>}
            <Text style={styles.text} testID="room-players">{[`${who}${online.isHost ? ' (host)' : ''}`, ...[...online.peers.values()].map((p) => p.name)].join(', ')}</Text>
            <MenuButton compact label={t('online_leave')} onPress={() => leave()} />
          </>
        ) : (
          <>
            {input(name, setName, t('online_name'), 18)}
            <MenuButton compact label={t('online_host')} onPress={() => hostRoom(who)} disabled={busy} />
            {input(code, setCode, t('online_code'), 6)}
            <MenuButton compact label={busy ? '...' : t('online_join')} onPress={() => joinRoom(code, who)} disabled={busy || code.length !== 6} />
          </>
        )}
      </ScrollView>
    </ArtBackdrop>
  );
}
const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 8, padding: 12 },
  title: { color: '#FFD700', fontSize: 20, fontWeight: '900' },
  code: { color: '#fff', fontSize: 34, fontWeight: '900', letterSpacing: 6 },
  text: { color: '#fff', textAlign: 'center' },
  error: { color: '#ff8a80' },
  input: { width: 260, minHeight: 44, borderWidth: 2, borderColor: '#FFD700', backgroundColor: '#2b2647', color: '#fff', paddingHorizontal: 12, textAlign: 'center' },
});
