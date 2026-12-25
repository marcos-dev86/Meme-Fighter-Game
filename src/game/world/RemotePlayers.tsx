'use no memo'; // lê o estado mutável de net/online
/** Outros jogadores dentro da cena. Redesenha só a si mesmo, nunca a tela do mundo. */
import { Fragment, useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { getSprite, walkFrames } from '@/game/battle/sprites';
import { getStoryCharacter } from '@/game/story/characters';
import { interpolate } from '@/game/net/hostCore';
import { useI18n } from '@/game/i18n/i18n';
import { online, setMyState, subscribe, syncWorld, myName, type Info } from '@/game/net/online';
import { saveGame } from '@/game/state/saveState';
import { disableSafe, isSafe } from '@/game/net/pvp';
import { getLevel } from '@/game/state/playerState';
import { getSession } from '@/game/state/session';

/** Nick, nível, vida e energia sobre a cabeça. */
function Tag({ name, info, x, y }: { name: string; info?: Info; x: number; y: number }) {
  const bar = (v: number, color: string, id?: string) => (
    <View style={{ width: 40, height: 4, backgroundColor: '#000', marginTop: 1 }}>
      <View testID={id} style={{ width: `${Math.max(0, Math.min(v, 1)) * 100}%`, height: 4, backgroundColor: color }} />
    </View>
  );
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 30, top: y - 48, width: 90, alignItems: 'center', zIndex: 7 }}>
      <Text numberOfLines={1} style={{ color: '#fff', fontSize: 9, fontWeight: '800', textShadowColor: '#000', textShadowRadius: 3 }}>{info ? `Lv.${info.lv} ${name}` : name}</Text>
      {info && bar(info.hp, '#e5484d', `hp-${name}`)}
      {info && bar(info.en, '#4cc9f0')}
    </View>
  );
}

export function RemotePlayers({ getPos, getInfo }: { getPos: () => { x: number; y: number }; getInfo: () => { hp: number; en: number } }) {
  const [, tick] = useState(0);
  useEffect(() => {
    setMyState({ char: getSession()?.characterId ?? '' });
    let beat = 0;
    const timer = setInterval(() => {
      if (online.status !== 'on') return;
      setMyState({ ...getPos(), here: true, info: { ...getInfo(), lv: getLevel(), safe: isSafe() } });
      tick((n) => n + 1);
      if (++beat % 40 === 0 && syncWorld(getPos()) > 0) saveGame({ ...getPos(), facing: 'down' }).catch(() => {}); // a cada 2 s
    }, 50);
    return () => {
      clearInterval(timer);
      setMyState({ here: false });
    };
  }, [getPos, getInfo]);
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
          <Fragment key={p.id}>
          <Tag name={p.name} info={p.info} x={pos.x} y={pos.y} />
          <View testID="remote-player" pointerEvents="none" style={{ position: 'absolute', left: pos.x, top: pos.y, width: 30, height: 42, alignItems: 'center', zIndex: 6 }}>
            <Image source={getSprite(fighter, pose)} resizeMode="contain" style={{ position: 'absolute', bottom: 0, width: 57, height: 71, transform: [{ scaleX: left ? -1 : 1 }] }} />
          </View>
          </Fragment>
        );
      })}
      {online.status === 'on' && <Tag name={myName()} info={{ ...getInfo(), lv: getLevel(), safe: isSafe() }} x={getPos().x} y={getPos().y} />}
    </>
  );
}

/** Quem está na sala (fora da cena, então não sai na capa do mundo). */
export function OnlineRoster() {
  const { t } = useI18n();
  const [, redraw] = useState(0);
  useEffect(() => subscribe(() => redraw((n) => n + 1)), []);
  useEffect(() => {
    const timer = setInterval(() => redraw((n) => n + 1), 500); // o modo seguro volta sozinho ao morrer
    return () => clearInterval(timer);
  }, []);
  if (online.status === 'off') return null;
  const names = [...online.peers.values()].map((p) => (p.host ? `${p.name} (host)` : p.name));
  const label = online.status === 'on' ? [online.isHost ? 'host' : '', ...names].filter(Boolean).join(' · ') : t(online.status === 'error' ? 'online_error' : 'online_reconnecting');
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', alignItems: 'center', bottom: 4, alignSelf: 'center', maxWidth: '45%' }}>
      {online.status === 'on' && (
        <Pressable testID="safe-mode" disabled={!isSafe()} onPress={() => (disableSafe(), redraw((n) => n + 1))} accessibilityRole="button" style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 10, marginBottom: 2, backgroundColor: isSafe() ? '#2e7d32' : '#b3261e' }}>
          <Text style={{ color: '#fff', fontSize: 11, fontWeight: '900' }}>{t(isSafe() ? 'online_safe_on' : 'online_safe_off')}</Text>
        </Pressable>
      )}
      <Text testID="online-roster" numberOfLines={2} style={{ color: '#fff', fontSize: 11, fontWeight: '800', textAlign: 'center', backgroundColor: 'rgba(10,10,18,0.75)', paddingHorizontal: 8 }}>{label}</Text>
    </View>
  );
}
