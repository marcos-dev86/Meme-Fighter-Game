import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { announceFrame, type AnnounceKind, type ComboWordVisual, type JuiceOpts, shadowFrame } from './fightJuice';

/**
 * Camadas visuais do juice da luta (Parte 6). Nenhuma guarda estado nem tem relógio: recebem os números já calculados por
 * fightJuice.ts (funções do tempo) e só desenham, sempre com pointerEvents="none".
 */

/** Sombra elíptica sob o lutador: encolhe e some um pouco quando ele pula. Dentro da arena, ANTES dos sprites. */
export function FighterShadow({ cx, feetY, groundY, bodyWidth }: { cx: number; feetY: number; groundY: number; bodyWidth: number }) {
  const s = shadowFrame(feetY, groundY, bodyWidth);
  return (
    <View
      pointerEvents="none"
      testID="fighter-shadow"
      style={{ position: 'absolute', left: cx - s.width / 2, top: groundY - s.height / 2 - 2, width: s.width, height: s.height, borderRadius: s.height / 2, backgroundColor: '#000', opacity: s.alpha }}
    />
  );
}

/** Borda vermelha pulsando quando a vida do jogador está quase no fim (tela inteira da arena). */
export function NearKoVignette({ alpha, arenaW, arenaH }: { alpha: number; arenaW: number; arenaH: number }) {
  if (alpha <= 0.01) return null;
  const edge = 46;
  const c = '#ff1a1a';
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="near-ko">
      <View style={{ position: 'absolute', left: 0, top: 0, width: arenaW, height: edge, backgroundColor: c, opacity: alpha * 0.55 }} />
      <View style={{ position: 'absolute', left: 0, bottom: 0, width: arenaW, height: edge, backgroundColor: c, opacity: alpha * 0.55 }} />
      <View style={{ position: 'absolute', left: 0, top: 0, width: edge, height: arenaH, backgroundColor: c, opacity: alpha * 0.55 }} />
      <View style={{ position: 'absolute', right: 0, top: 0, width: edge, height: arenaH, backgroundColor: c, opacity: alpha * 0.55 }} />
      <View style={{ position: 'absolute', left: edge, top: edge, right: edge, bottom: edge, borderWidth: edge * 0.6, borderColor: c, opacity: alpha * 0.22, borderRadius: 24 }} />
    </View>
  );
}

/** Letreiro de abertura: "ROUND n", "FINAL ROUND" (vermelho) e "LUTE!" que estoura. `age` = ms desde que o letreiro apareceu. Fica no fluxo da coluna central. */
export function RoundAnnounce({ kind, text, age, opts }: { kind: AnnounceKind; text: string; age: number; opts: JuiceOpts }) {
  const f = announceFrame(kind, age, opts);
  const color = kind === 'final' ? '#ff4040' : kind === 'fight' ? '#ffe14a' : '#ffd23f';
  return (
    <View pointerEvents="none" testID={`announce-${kind}`} style={{ alignItems: 'center', opacity: f.alpha, transform: [{ rotate: `${f.rotate}deg` }, { scale: f.scale }] }}>
      <Text testID="battle-intro-label" style={[styles.announce, kind === 'fight' && styles.announceFight, { color }]}>
        {text}
      </Text>
    </View>
  );
}

/** Clarão branco do "LUTE!" (tela inteira da arena). Some em ~170 ms. */
export function AnnounceFlash({ kind, age, opts, arenaW, arenaH }: { kind: AnnounceKind; age: number; opts: JuiceOpts; arenaW: number; arenaH: number }) {
  const f = announceFrame(kind, age, opts);
  if (f.flash <= 0.01) return null;
  return <View pointerEvents="none" testID="announce-flash" style={{ position: 'absolute', left: 0, top: 0, width: arenaW, height: arenaH, backgroundColor: '#fff', opacity: f.flash }} />;
}

/** Palavra de marco do combo (BOM!, ÓTIMO!, ...), por cima do campo, subindo e sumindo. */
export function ComboWordPop({ v, text, arenaW }: { v: ComboWordVisual; text: string; arenaW: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, width: arenaW, top: 250, alignItems: 'center', opacity: v.alpha, transform: [{ translateY: v.dy }, { scale: v.scale }] }} testID="combo-word">
      <Text style={[styles.word, { color: v.color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  announce: { fontSize: 78, lineHeight: 88, fontWeight: '900', letterSpacing: 6, textShadowColor: '#000', textShadowOffset: { width: 5, height: 5 }, textShadowRadius: 8, textAlign: 'center' },
  announceFight: { fontSize: 104, lineHeight: 114, letterSpacing: 8, textShadowColor: '#7a2d00' },
  word: { fontSize: 54, lineHeight: 60, fontWeight: '900', letterSpacing: 4, textShadowColor: '#000', textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 6 },
});
