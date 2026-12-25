'use no memo'; // lê o estado mutável de net/online
/** Outros jogadores dentro da cena. Redesenha só a si mesmo, nunca a tela do mundo. */
import { useEffect, useRef, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { getSprite, walkFrames } from '@/game/battle/sprites';
import { getStoryCharacter } from '@/game/story/characters';
import { interpolate } from '@/game/net/hostCore';
import { useI18n } from '@/game/i18n/i18n';
import { online, setMyState, subscribe, syncWorld } from '@/game/net/online';
import { saveGame } from '@/game/state/saveState';
import { getSession } from '@/game/state/session';

export function RemotePlayers({ getPos }: { getPos: () => { x: number; y: number } }) {
  const [, tick] = useState(0);
  useEffect(() => {
    setMyState({ char: getSession()?.characterId ?? '' });
    let beat = 0;
    const timer = setInterval(() => {
      if (online.status !== 'on') return;
      setMyState({ ...getPos(), here: true });
      tick((n) => n + 1);
      if (++beat % 40 === 0 && syncWorld() > 0) saveGame({ ...getPos(), facing: 'down' }).catch(() => {}); // a cada 2 s
    }, 50);
    return () => {
      clearInterval(timer);
      setMyState({ here: false });
    };
  }, [getPos]);
  const seen = useRef(new Map<string, { x: number; y: number; left: boolean; moved: number }>());
  const now = Date.now();
  return (
    <>
      {[...online.peers.values()].map((p) => {
        const pos = interpolate(p.buffer, Date.now() - 120);
        if (!pos) return null;
        // Andar e virar saem do próprio movimento recebido.
        const last = seen.current.get(p.id) ?? { x: pos.x, y: pos.y, left: false, moved: 0 };
        const dx = pos.x - last.x;
        const moved = Math.abs(dx) + Math.abs(pos.y - last.y) > 0.5 ? now : last.moved;
        const left = Math.abs(dx) > 0.5 ? dx < 0 : last.left;
        seen.current.set(p.id, { x: pos.x, y: pos.y, left, moved });
        const fighter = getStoryCharacter(p.char).fighter;
        const frames = walkFrames(fighter);
        const pose = now - moved < 200 ? frames[Math.floor(now / 150) % frames.length] : 'idle';
        return (
          <View key={p.id} testID="remote-player" pointerEvents="none" style={{ position: 'absolute', left: pos.x, top: pos.y, width: 30, height: 42, alignItems: 'center', zIndex: 6 }}>
            <Image source={getSprite(fighter, pose)} resizeMode="contain" style={{ position: 'absolute', bottom: 0, width: 57, height: 71, transform: [{ scaleX: left ? -1 : 1 }] }} />
            <Text numberOfLines={1} style={{ position: 'absolute', top: -24, width: 90, textAlign: 'center', color: '#fff', fontSize: 9, fontWeight: '800', textShadowColor: '#000', textShadowRadius: 3 }}>{p.name}</Text>
          </View>
        );
      })}
    </>
  );
}

/** Quem está na sala (fora da cena, então não sai na capa do mundo). */
export function OnlineRoster() {
  const { t } = useI18n();
  const [, redraw] = useState(0);
  useEffect(() => subscribe(() => redraw((n) => n + 1)), []);
  if (online.status === 'off') return null;
  const names = [...online.peers.values()].map((p) => (p.host ? `${p.name} (host)` : p.name));
  const label = online.status === 'on' ? [online.isHost ? 'host' : '', ...names].filter(Boolean).join(' · ') : t(online.status === 'error' ? 'online_error' : 'online_reconnecting');
  return (
    <View pointerEvents="none" style={{ position: 'absolute', bottom: 4, alignSelf: 'center', maxWidth: '45%' }}>
      <Text testID="online-roster" numberOfLines={2} style={{ color: '#fff', fontSize: 11, fontWeight: '800', textAlign: 'center', backgroundColor: 'rgba(10,10,18,0.75)', paddingHorizontal: 8 }}>{label}</Text>
    </View>
  );
}
