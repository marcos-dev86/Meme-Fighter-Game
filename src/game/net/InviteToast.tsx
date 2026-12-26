/** Convite para o mundo de um amigo, em qualquer tela. Visual do aviso de conquista, sem substituí-lo. */
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '@/game/i18n/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { answerInvite, checkInbox, joinRoom, online, type Inbox } from './online';

const X = require('../../../assets/ui/btn_x.png');
const Y = require('../../../assets/ui/btn_y.png');

export function InviteToast() {
  const { t } = useI18n();
  const router = useRouter();
  const path = usePathname();
  const [invite, setInvite] = useState<Inbox['invites'][number] | null>(null);
  const [declined, setDeclined] = useState(false);
  useEffect(() => {
    const timer = setInterval(async () => {
      const box = await checkInbox().catch(() => null);
      if (!box) return;
      setInvite(box.invites.find((i) => i.room !== online.code) ?? null);
      if (box.declined.length) {
        setDeclined(true);
        setTimeout(() => setDeclined(false), 5000);
      }
    }, 8000);
    return () => clearInterval(timer);
  }, []);
  if (path === '/battle' || (!invite && !declined)) return null; // não atrapalha a luta
  const answer = async (accept: boolean) => {
    const current = invite!;
    setInvite(null);
    await answerInvite(current.from, accept).catch(() => {});
    if (!accept) return;
    const name = (await AsyncStorage.getItem('meme_fighter_net_name').catch(() => null)) || 'Player';
    joinRoom(current.room, name);
    router.push('/online');
  };
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View style={styles.card} testID="world-invite">
        <Text style={styles.text}>{invite ? t('invite_world').replace('{n}', invite.name) : t('invite_declined')}</Text>
        {invite &&
          ([[Y, 'world-yes', true], [X, 'world-no', false]] as const).map(([src, id, accept]) => (
            <Pressable key={id} testID={id} onPress={() => answer(accept)} accessibilityRole="button" style={styles.hit}>
              <Image source={src} style={styles.btn} />
            </Pressable>
          ))}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center', zIndex: 50 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 380, padding: 8, backgroundColor: 'rgba(18,14,30,0.96)', borderWidth: 2, borderColor: '#FFD700', borderRadius: 10 },
  text: { flexShrink: 1, color: '#fff', fontSize: 13, fontWeight: '800' },
  hit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  btn: { width: 36, height: 36 },
});
