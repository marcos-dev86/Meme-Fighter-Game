/**
 * "+N / −N" ao lado do saldo e destaque temporário do contador (ZIP 4). Só desenha; os números vêm de coinFx.ts e o valor,
 * do saldo real que a tela já lê. Um único timer por aviso, limpo ao trocar de valor e ao sair da tela.
 */
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DELTA_COLORS, DELTA_EMPTY, DELTA_SHOW_MS, deltaFrame, deltaKind, deltaText, expireDelta, nextDelta, type DeltaState } from './coinFx';
import { worldJuiceOpts } from './worldFxStore';
import { RollingText } from './WorldJuiceFx';
import { CURRENCY_ABBR } from '@/game/items/itemDefs';

/** Variação líquida e quanto tempo faz que mudou. Devolve 0 quando não há nada a mostrar. */
export function useCoinDelta(value: number): { net: number; age: number } {
  const state = useRef<DeltaState>(DELTA_EMPTY);
  const [, force] = useState(0);
  // Lê durante o render para o aviso já sair junto com o número novo (sem um quadro de atraso).
  const seen = useRef<number | null>(null);
  if (seen.current !== value) {
    seen.current = value;
    state.current = nextDelta(state.current, value, Date.now());
  }
  useEffect(() => {
    if (state.current.net === 0) return;
    // dois passos baratos: anima o pulo/fade (~30 fps) e apaga no fim; nada roda com o aviso parado
    const id = setInterval(() => {
      const t = Date.now();
      const e = expireDelta(state.current, t);
      if (e !== state.current) {
        state.current = e;
        clearInterval(id);
      }
      force((n) => n + 1);
    }, 33);
    const stop = setTimeout(() => {
      state.current = expireDelta(state.current, Date.now() + DELTA_SHOW_MS);
      clearInterval(id);
      force((n) => n + 1);
    }, DELTA_SHOW_MS + 60);
    return () => {
      clearInterval(id);
      clearTimeout(stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const net = state.current.net;
  return { net, age: net === 0 ? 0 : Date.now() - state.current.at };
}

/** Aviso flutuante: posicionado em absoluto (não empurra nada). `side` diz de que lado do contador ele fica. */
export function CoinDeltaChip({ value, testID, side = 'right', gap = 8 }: { value: number; testID?: string; side?: 'left' | 'right'; gap?: number }) {
  const { net, age } = useCoinDelta(value);
  if (net === 0) return null;
  const f = deltaFrame(age, worldJuiceOpts());
  const c = DELTA_COLORS[deltaKind(net)];
  const place = side === 'left' ? { right: '100%' as const, marginRight: gap } : { left: '100%' as const, marginLeft: gap };
  return (
    <View pointerEvents="none" style={[styles.chip, place, { opacity: f.opacity, transform: [{ translateY: f.dy }, { scale: f.scale }] }]} testID={testID}>
      <Text style={[styles.text, { color: c.text }]} numberOfLines={1}>
        {deltaText(net)}
      </Text>
    </View>
  );
}

/** Saldo em texto ("120 MC") que rola até o valor real e mostra o "+N / −N" ao lado. Usado nas telas que só exibem o saldo. */
export function CoinBalance({ value, style, testID }: { value: number; style?: object; testID?: string }) {
  return (
    <View>
      <RollingText value={value} format={(n) => `${n} ${CURRENCY_ABBR}`} style={style} testID={testID} />
      <CoinDeltaChip value={value} testID={testID ? `${testID}-delta` : undefined} />
    </View>
  );
}

/** Contorno que acende por um instante ao redor do contador quando o saldo muda (ouro ao ganhar, vermelho ao gastar). */
export function CoinGlow({ value, radius, testID }: { value: number; radius: number; testID?: string }) {
  const { net, age } = useCoinDelta(value);
  if (net === 0) return null;
  const f = deltaFrame(age, worldJuiceOpts());
  return <View pointerEvents="none" testID={testID} style={[StyleSheet.absoluteFill, { borderRadius: radius, borderWidth: 2, borderColor: DELTA_COLORS[deltaKind(net)].glow, opacity: f.glow }]} />;
}

const styles = StyleSheet.create({
  chip: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center' },
  text: { fontWeight: '900', fontSize: 15, textShadowColor: '#000', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
});
