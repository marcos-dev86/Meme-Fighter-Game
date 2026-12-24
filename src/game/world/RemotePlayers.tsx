'use no memo'; // lê o estado mutável de net/online
/** Outros jogadores dentro da cena. Redesenha só a si mesmo, nunca a tela do mundo. */
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { interpolate } from '@/game/net/hostCore';
import { online, setMyState } from '@/game/net/online';
import { getFighterRegistry } from '@/game/versus/fighterRegistry';
import { listSlots } from '@/game/state/saveState';
import { getSession } from '@/game/state/session';

export function RemotePlayers({ getPos }: { getPos: () => { x: number; y: number } }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const slot = getSession()?.slot;
    if (slot !== undefined) listSlots(slot + 1).then((l) => setMyState({ char: l[slot]?.characterId ?? '' })).catch(() => {});
    const timer = setInterval(() => {
      if (online.status !== 'on') return;
      setMyState({ ...getPos(), here: true });
      tick((n) => n + 1);
    }, 50);
    return () => {
      clearInterval(timer);
      setMyState({ here: false });
    };
  }, [getPos]);
  const avatars = getFighterRegistry();
  return (
    <>
      {[...online.peers.values()].map((p) => {
        const pos = interpolate(p.buffer, Date.now() - 120);
        const art = avatars.find((e) => e.key === p.char)?.avatar ?? avatars[0]?.avatar;
        if (!pos) return null;
        return (
          <View key={p.id} testID="remote-player" pointerEvents="none" style={{ position: 'absolute', left: pos.x - 9, top: pos.y - 6, width: 48, alignItems: 'center', zIndex: 6 }}>
            {art && <Image source={art} style={{ width: 44, height: 48 }} resizeMode="contain" />}
            <Text numberOfLines={1} style={{ color: '#fff', fontSize: 9, fontWeight: '800', textShadowColor: '#000', textShadowRadius: 3 }}>{p.name}</Text>
          </View>
        );
      })}
    </>
  );
}
