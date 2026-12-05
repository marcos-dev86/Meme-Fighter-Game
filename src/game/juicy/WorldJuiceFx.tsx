import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rollStep, rollTint, bannerGoldFrame, bossIntroFrame, chestRing, chestSpark, flyFrame, popFrame, rematchPulse, type StarCriteria, type WorldJuiceOpts } from './worldJuice';
import { POP_COLORS } from './worldJuice';
import { useI18n } from '@/game/i18n/i18n';
import { registerFlyTarget, subscribeWorldFx, worldFx, worldFxVersion, worldJuiceOpts } from './worldFxStore';

/** Camadas visuais da Parte 7. Só desenham os números de worldJuice.ts, sempre com pointerEvents="none". */

/** Re-renderiza a cada passo dos efeitos (o relógio só roda enquanto há algo animando). */
export function useWorldFxTick(): number {
  return useSyncExternalStore(subscribeWorldFx, worldFxVersion, worldFxVersion);
}

/** Número exibido que ROLA até o valor real. Começa já no valor (não rola na montagem); parado, não gasta nada. */
export function useRollingNumber(value: number): { shown: number; tint: 'up' | 'down' | null } {
  const [shown, setShown] = useState(value);
  const target = useRef(value);
  target.current = value;
  useEffect(() => {
    if (shown === value) return;
    const o = worldJuiceOpts();
    if (o.light || o.reduce) {
      setShown(value);
      return;
    }
    const id = setInterval(() => {
      setShown((s) => {
        const n = rollStep(s, target.current, 33, o);
        if (n === target.current) clearInterval(id);
        return n;
      });
    }, 33);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return { shown, tint: rollTint(shown, value) };
}

/** Texto com número que ROLA (cor dourada subindo, vermelha descendo). `format` monta o texto final. */
export function RollingText({ value, format, style, testID }: { value: number; format?: (n: number) => string; style?: object; testID?: string }) {
  const { shown, tint } = useRollingNumber(value);
  return (
    <Text testID={testID} style={[style, tint === 'up' && { color: '#ffe14a' }, tint === 'down' && { color: '#ff8a80' }]}>
      {format ? format(shown) : String(shown)}
    </Text>
  );
}

/** Registra uma View como alvo dos ícones que voam (ex.: o contador de moedas). Devolve a ref para pôr na View. */
export function useFlyTarget(name: string) {
  const ref = useRef<View>(null);
  useEffect(() => registerFlyTarget(name, ref), [name]);
  return ref;
}

/** Números flutuantes e estouros de baú, em coordenadas do MAPA (render dentro da camada do mapa). */
export function WorldPops() {
  useWorldFxTick();
  const o = worldJuiceOpts();
  const { pops, bursts } = worldFx;
  if (pops.items.length === 0 && bursts.length === 0) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="world-pops">
      {bursts.map((b) => {
        const ring = chestRing(b.age, b.spec);
        const sparks = Array.from({ length: b.spec.count }, (_, i) => chestSpark(i, b.spec, b.age));
        return (
          <View key={b.id} style={{ position: 'absolute', left: b.x, top: b.y }} testID="chest-burst">
            <View style={{ position: 'absolute', left: -b.spec.radius, top: -b.spec.radius, width: b.spec.radius * 2, height: b.spec.radius * 2, borderRadius: b.spec.radius, borderWidth: 3, borderColor: b.spec.color, opacity: ring.alpha, transform: [{ scale: ring.scale }] }} />
            {Array.from({ length: b.spec.rays }, (_, i) => (
              <View key={`r${i}`} style={{ position: 'absolute', left: -1.5, top: -b.spec.radius * 0.9, width: 3, height: b.spec.radius * 0.9, backgroundColor: b.spec.color, opacity: ring.alpha * 0.6, transformOrigin: '50% 100%', transform: [{ rotate: `${(360 / b.spec.rays) * i}deg` }] }} />
            ))}
            {sparks.map((s, i) => (
              <View key={i} style={{ position: 'absolute', left: s.x - s.size / 2, top: s.y - s.size / 2, width: s.size, height: s.size, backgroundColor: b.spec.color, opacity: s.alpha }} />
            ))}
          </View>
        );
      })}
      {pops.items.map((p) => {
        const f = popFrame(p.age, o);
        return (
          <Text key={p.id} testID="world-pop" style={[styles.pop, { left: p.x - 60 + p.slot * 18, top: p.y - 34 + f.dy - p.slot * 14, color: p.color ?? POP_COLORS[p.kind], opacity: f.alpha, transform: [{ scale: f.scale }] }]}>
            {p.text}
          </Text>
        );
      })}
    </View>
  );
}

/** Faixa dourada de MISSÃO CONCLUÍDA, global (uma de cada vez). */
export function MissionBannerHost({ heading }: { heading: string }) {
  useWorldFxTick();
  const { height } = useWindowDimensions();
  const cur = worldFx.banners.current;
  if (!cur) return null;
  const f = bannerGoldFrame(worldFx.banners.age, worldJuiceOpts());
  if (f.alpha <= 0) return null;
  const W = 380;
  return (
    <View pointerEvents="none" style={[styles.bannerWrap, { top: height * 0.2, opacity: f.alpha, transform: [{ translateY: (1 - f.slide) * -140 }, { scale: f.scale }] }]} testID="mission-banner">
      <View style={[styles.banner, { width: W }]}>
        <Text style={styles.bannerHead}>{heading}</Text>
        <Text style={styles.bannerTitle} numberOfLines={2}>
          {cur.title}
        </Text>
        <View style={styles.bannerRewards}>
          {!!cur.coins && <Text style={styles.bannerReward}>{`+${cur.coins} MC`}</Text>}
          {!!cur.xp && <Text style={styles.bannerReward}>{`+${cur.xp} XP`}</Text>}
          {!!cur.diamonds && <Text style={[styles.bannerReward, { color: '#8be9ff' }]}>{`+${cur.diamonds} 💎`}</Text>}
        </View>
        {f.shine >= 0 && <View style={[styles.shine, { left: -60 + (W + 120) * f.shine }]} />}
      </View>
    </View>
  );
}

/** Camadas globais da Parte 7 (faixa de missão e ícones que voam). Montado uma vez no layout raiz. */
export function WorldFxGlobal() {
  const { t } = useI18n();
  return (
    <>
      <MissionBannerHost heading={t('mission_complete_banner')} />
      <FlyLayer />
    </>
  );
}

/** Ícones que voam (comprar e equipar), por cima de tudo. */
export function FlyLayer() {
  useWorldFxTick();
  const o = worldJuiceOpts();
  if (worldFx.flies.length === 0) return null;
  return (
    <View pointerEvents="none" style={styles.flyLayer} testID="fly-layer">
      {worldFx.flies.map((fl) => {
        const f = flyFrame(fl.age, fl.from, fl.to, o);
        return (
          <View key={fl.id} testID="fly-icon" style={{ position: 'absolute', left: f.x - 16, top: f.y - 16, width: 32, height: 32, alignItems: 'center', justifyContent: 'center', opacity: f.alpha, transform: [{ scale: f.scale }] }}>
            {fl.node as React.ReactNode}
          </View>
        );
      })}
    </View>
  );
}

/** Abertura do CHEFE: nome entra da esquerda, título sobe, barra de vida enche até a vida real. Dentro da coluna central da abertura. */
export function BossIntroPanel({ age, name, title, hpPct, opts }: { age: number; name: string; title?: string; hpPct: number; opts: WorldJuiceOpts }) {
  const f = bossIntroFrame(age, opts);
  return (
    <View pointerEvents="none" style={styles.boss} testID="boss-intro">
      <Text style={[styles.bossName, { opacity: f.nameAlpha, transform: [{ translateX: f.nameX }] }]} testID="boss-intro-name">
        {name.toUpperCase()}
      </Text>
      {!!title && (
        <Text style={[styles.bossTitle, { opacity: f.titleAlpha, transform: [{ translateY: f.titleDy }] }]} testID="boss-intro-title">
          {title}
        </Text>
      )}
      <View style={[styles.bossBar, { opacity: f.barAlpha }]} testID="boss-intro-bar">
        <View style={{ height: '100%', width: `${Math.max(0, Math.min(1, hpPct)) * f.barFill * 100}%`, backgroundColor: '#d4182c' }} />
      </View>
    </View>
  );
}

/** Critérios das estrelas, com os números reais da luta e cada linha marcada (conseguida ou não). */
export function StarCriteriaStrip({ c, labels, detail, alpha }: { c: StarCriteria; labels: [string, string, string]; detail: string; alpha: number }) {
  return (
    <View pointerEvents="none" style={[styles.stars, { opacity: alpha }]} testID="star-criteria">
      {c.rows.map((r, i) => (
        <View key={r.key} style={[styles.starRow, r.met && styles.starRowOn]} testID={r.met ? 'star-rule-met' : 'star-rule-missed'}>
          <Text style={[styles.starMark, { color: r.met ? '#ffd23f' : '#8a8f96' }]}>{'★'.repeat(r.stars)}</Text>
          <Text style={[styles.starText, !r.met && { color: '#9aa0a6' }]}>{`${labels[i]}  ${r.met ? '✓' : '✗'}`}</Text>
        </View>
      ))}
      <Text style={styles.starDetail}>{detail}</Text>
    </View>
  );
}

/** Envolve o botão de REVANCHE: respira e brilha para chamar a atenção, com a sequência de vitórias acima quando houver. */
export function RematchEmphasis({ children, streakLabel }: { children: React.ReactNode; streakLabel?: string | null }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((v) => v + 50), 50);
    return () => clearInterval(id);
  }, []);
  const p = rematchPulse(t, worldJuiceOpts());
  return (
    <View style={{ alignItems: 'center' }} testID="rematch-emphasis">
      {!!streakLabel && (
        <Text style={styles.streak} testID="versus-streak">
          {streakLabel}
        </Text>
      )}
      <View style={{ borderRadius: 14, borderWidth: 2, borderColor: `rgba(255,214,90,${p.glow})`, padding: 3, shadowColor: '#ffb020', shadowOpacity: p.glow, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, transform: [{ scale: p.scale }] }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  pop: { position: 'absolute', width: 120, textAlign: 'center', fontSize: 18, fontWeight: '900', textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 3 },
  bannerWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 998 },
  banner: { maxWidth: '94%', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 18, backgroundColor: '#3a2600', borderWidth: 3, borderColor: '#ffd23f', borderRadius: 12, overflow: 'hidden', shadowColor: '#ffb020', shadowOpacity: 0.8, shadowRadius: 14, shadowOffset: { width: 0, height: 0 } },
  bannerHead: { color: '#ffd23f', fontSize: 13, fontWeight: '900', letterSpacing: 3 },
  bannerTitle: { color: '#fff', fontSize: 20, fontWeight: '900', textAlign: 'center', marginTop: 2 },
  bannerRewards: { flexDirection: 'row', gap: 14, marginTop: 4 },
  bannerReward: { color: '#ffe9a0', fontSize: 14, fontWeight: '900' },
  shine: { position: 'absolute', top: -20, width: 36, height: 140, backgroundColor: 'rgba(255,255,255,0.35)', transform: [{ rotate: '20deg' }] },
  flyLayer: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 997 },
  boss: { alignItems: 'center', marginBottom: 6 },
  bossName: { color: '#ff4040', fontSize: 52, lineHeight: 58, fontWeight: '900', letterSpacing: 5, textShadowColor: '#000', textShadowOffset: { width: 4, height: 4 }, textShadowRadius: 6 },
  bossTitle: { color: '#ffd23f', fontSize: 22, fontWeight: '800', letterSpacing: 3, textShadowColor: '#000', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 },
  bossBar: { width: 420, height: 14, marginTop: 8, backgroundColor: 'rgba(0,0,0,0.6)', borderWidth: 2, borderColor: '#fff', borderRadius: 7, overflow: 'hidden' },
  // canto superior esquerdo, abaixo da barra de vida: nunca cobre os botoes da vitoria (REVANCHE/MENU) nem os lutadores, mesmo em 844x390
  stars: { position: 'absolute', left: 8, top: 62, maxWidth: 230, alignItems: 'flex-start', gap: 2 },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 1, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.55)' },
  starRowOn: { backgroundColor: 'rgba(60,44,0,0.75)' },
  starMark: { fontSize: 11, fontWeight: '900', width: 40, textAlign: 'left' },
  starText: { color: '#fff', fontSize: 10, fontWeight: '800', flexShrink: 1 },
  starDetail: { color: '#d8cba4', fontSize: 10, fontWeight: '700', backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 8, borderRadius: 8 },
  streak: { color: '#ff9a3c', fontSize: 18, fontWeight: '900', letterSpacing: 2, marginBottom: 6, textShadowColor: '#000', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 },
});
