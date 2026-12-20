import React, { useRef, useState } from 'react';
import { CoinBalance } from '@/game/juicy/CoinDelta';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { backReserve, isCompactHeight } from '@/game/ui/screenMetrics';
import { CosmeticPreview } from '@/game/cosmetics/CosmeticLayers';
import { COSMETICS, COSMETIC_BY_ID, COSMETIC_SLOTS, type CosmeticDef, type CosmeticSlot } from '@/game/cosmetics/cosmeticDefs';
import { buyCosmetic, equipCosmetic, useCosmetics, type Equipped } from '@/game/state/cosmeticsState';
import { usePlayerState } from '@/game/state/playerState';
import { getStoryCharacterId } from '@/game/state/questState';
import { getStoryCharacter } from '@/game/story/characters';
import { RARITY_COLOR, rarityBg, rarityKey } from '@/game/items/rarity';
import { CURRENCY_ABBR } from '@/game/items/itemDefs';
import { playSfx } from '@/game/audio/audioManager';
import { haptic } from '@/game/audio/haptics';
import { useI18n } from '@/game/i18n/i18n';
import { GameIcon } from '@/game/ui/GameIcon';
import { BuyButton, PurchaseShell, usePurchaseFeedback } from '@/game/juicy/PurchaseFeedback';
import { PURCHASE_LOCK_MS } from '@/game/items/purchaseRules';

/**
 * Cosméticos (chapéus, capas e skins). Um só componente para os dois lugares:
 *  - mode 'wardrobe' (STATUS > VISUAL): veste o que o jogador tem, com pré-visualização;
 *  - mode 'shop' (costureira, Dona Iracema): mostra tudo com preço, prova antes de comprar e compra com moedas.
 * Cosméticos não têm nenhum efeito de atributo.
 */
export function CosmeticBrowser({ mode, onClose }: { mode: 'wardrobe' | 'shop'; onClose?: () => void }) {
  const { t } = useI18n();
  const { width, height } = useWindowDimensions();
  const { owned, equipped } = useCosmetics();
  const { coins } = usePlayerState();
  const [slot, setSlot] = useState<CosmeticSlot>('hat');
  const [sel, setSel] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const { fx, attempt } = usePurchaseFeedback();
  /** Logo depois de comprar o botão vira "tirar": um toque duplo não pode desfazer o que acabou de vestir. */
  const boughtAt = useRef(0);
  const charKey = getStoryCharacter(getStoryCharacterId()).fighter;
  const wide = width >= 640;
  // A loja não vende os exclusivos de missão; o guarda-roupa mostra todos (os que faltam ficam trancados).
  const list = COSMETICS.filter((c) => c.slot === slot && (mode === 'wardrobe' || !c.exclusive || owned.includes(c.id)));
  const selDef = sel ? COSMETIC_BY_ID[sel] : null;
  const isOwned = (id: string) => owned.includes(id);

  // pré-visualização: o item selecionado é provado por cima do que está vestido
  const override: Partial<Equipped> = {};
  if (selDef) override[selDef.slot] = selDef.id;
  const preview = { ...equipped, ...override };

  const pick = (d: CosmeticDef) => {
    playSfx('ui_hover');
    setMsg(null);
    setSel(d.id);
    setFailed(false);
  };
  const action = () => {
    if (!selDef) return;
    if (!isOwned(selDef.id)) {
      if (mode !== 'shop') return;
      attempt(`cos_${selDef.id}`, () => {
        const ok = buyCosmetic(selDef.id);
        setFailed(!ok);
        if (ok) {
          boughtAt.current = Date.now();
          equipCosmetic(selDef.slot, selDef.id);
          playSfx('coin');
          haptic('success');
          setMsg(t('cos_bought'));
        } else {
          playSfx('ui_denied');
          haptic('warning');
          setMsg(coins < selDef.price ? `${t('shop_insufficient')} ${t('shop_missing').replace('{n}', `${selDef.price - coins} ${CURRENCY_ABBR}`)}` : t('shop_failed'));
        }
        return ok;
      });
      return;
    }
    if (Date.now() - boughtAt.current < PURCHASE_LOCK_MS) return;
    setFailed(false);
    const wearing = equipped[selDef.slot] === selDef.id;
    equipCosmetic(selDef.slot, wearing ? null : selDef.id);
    playSfx(wearing ? 'unequip' : 'equip');
    setMsg(null);
  };
  const clearSlot = () => {
    equipCosmetic(slot, null);
    playSfx('unequip');
    setSel(null);
    setMsg(null);
  };

  const label =
    !selDef ? null : isOwned(selDef.id) ? (equipped[selDef.slot] === selDef.id ? t('cos_unequip') : t('cos_equip')) : mode === 'shop' ? `${t('cos_buy')} · ${selDef.price} ${CURRENCY_ABBR}` : null;
  const canAfford = selDef ? coins >= selDef.price : false;

  const ownedCount = owned.length;
  // Na loja, o overlay já desconta as margens seguras e o rodapé do medidor: aqui sobra a altura inteira do pai.
  const avail = mode === 'shop' ? height - 40 : height - backReserve(isCompactHeight(height), 0) - 14;
  const previewH = Math.max(80, Math.min(170, avail - 70));

  return (
    <View style={[styles.wrap, { width: Math.min(width - 24, 780), height: Math.max(230, avail) }]}>
      <View style={styles.header}>
        <Text style={styles.title}>{mode === 'shop' ? t('cos_title_shop') : t('cos_title_wardrobe')}</Text>
        {mode === 'shop' && (
          <CoinBalance value={coins} style={styles.coins} testID="cos-coins" />
        )}
        <Text style={styles.count}>{t('cos_count').replace('{n}', String(ownedCount)).replace('{m}', String(COSMETICS.length))}</Text>
      </View>
      <View style={[styles.body, !wide && { flexDirection: 'column' }]}>
        <View style={styles.previewBox}>
          <CosmeticPreview characterKey={charKey} height={previewH} override={preview} />
        </View>
        <View style={{ flex: 1, gap: 6, minHeight: 0 }}>
          <View style={styles.tabs}>
            {COSMETIC_SLOTS.map((s) => (
              <Pressable key={s} style={[styles.tab, slot === s && styles.tabOn]} onPress={() => { setSlot(s); setSel(null); setMsg(null); }}>
                <Text style={styles.tabText}>{t(`cos_slot_${s}`)}</Text>
              </Pressable>
            ))}
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.grid} showsVerticalScrollIndicator>
            <Pressable style={[styles.card, equipped[slot] === null && styles.cardWorn]} onPress={clearSlot}>
              <View style={styles.cardIcon}>
                <GameIcon name="cross" size={20} />
              </View>
              <Text style={styles.cardName} numberOfLines={1}>
                {slot === 'skin' ? t('cos_original') : t('cos_none')}
              </Text>
            </Pressable>
            {list.map((d) => {
              const have = isOwned(d.id);
              const worn = equipped[d.slot] === d.id;
              const dim = mode === 'wardrobe' && !have;
              return (
                <Pressable key={d.id} style={[styles.card, { borderColor: RARITY_COLOR[d.rarity] }, d.rarity === 'secret' && { backgroundColor: rarityBg('secret', 'transparent') }, sel === d.id && styles.cardSel, worn && styles.cardWorn, dim && { opacity: 0.45 }]} onPress={() => pick(d)}>
                  <View style={styles.cardIcon}>
                    {d.icon ? <GameIcon name={d.icon} size={30} /> : <View style={[styles.swatch, { backgroundColor: d.swatch }]} />}
                    {worn && <GameIcon name="check" size={12} style={styles.cardCheck} />}
                    {dim && <GameIcon name="lock" size={12} style={styles.cardCheck} />}
                  </View>
                  <Text style={styles.cardName} numberOfLines={1}>
                    {t(`cos_${d.id}`)}
                  </Text>
                  {/* Item que o jogador já tem: sem legenda nenhuma (nada de "TEM"). */}
                  {!have && (
                    <Text style={[styles.cardSub, { color: RARITY_COLOR[d.rarity] }]} numberOfLines={1}>
                      {d.exclusive ? t('cos_exclusive') : mode === 'shop' ? `${d.price} ${CURRENCY_ABBR}` : t(rarityKey(d.rarity))}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.footer}>
            {selDef ? (
              <Text style={[styles.msg, { color: RARITY_COLOR[selDef.rarity] }]} numberOfLines={1}>
                {t(`cos_${selDef.id}`)} · {t(rarityKey(selDef.rarity))}
              </Text>
            ) : (
              <Text style={styles.msg}>{mode === 'shop' ? t('cos_shop_hint') : t('cos_wardrobe_hint')}</Text>
            )}
            {msg ? <Text style={[styles.msgOk, failed && styles.msgFail]} testID="cos-message">{msg}</Text> : null}
            {selDef && !isOwned(selDef.id) && mode === 'wardrobe' && <Text style={styles.msgWarn}>{selDef.exclusive ? t('cos_exclusive_hint') : t('cos_locked_hint')}</Text>}
            <View style={styles.footRow}>
              {label && selDef && (
                <PurchaseShell id={`cos_${selDef.id}`} fx={fx}>
                  <BuyButton testID={`buy-cos_${selDef.id}`} style={[styles.btn, !isOwned(selDef.id) && !canAfford && styles.btnOff]} onPress={action}>
                    <Text style={styles.btnText}>{label}</Text>
                  </BuyButton>
                </PurchaseShell>
              )}
              {onClose && (
                <Pressable style={styles.btnGhost} onPress={onClose}>
                  <Text style={styles.btnGhostText}>{t('shop_exit')}</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6, paddingVertical: 4 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  title: { color: '#FFD700', fontWeight: '800', fontSize: 16, letterSpacing: 1 },
  coins: { color: '#fff', fontWeight: '800', backgroundColor: 'rgba(255,215,0,0.18)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  count: { color: '#cfd6f5', fontSize: 11 },
  body: { flex: 1, flexDirection: 'row', gap: 12, minHeight: 0 },
  previewBox: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 6 },
  tabs: { flexDirection: 'row', gap: 6 },
  tab: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8, borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)' },
  tabOn: { borderColor: '#FFD700', backgroundColor: 'rgba(255,215,0,0.2)' },
  tabText: { color: '#fff', fontWeight: '800', fontSize: 11 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  card: { width: 92, padding: 4, borderRadius: 10, borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)', backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', gap: 2 },
  cardSel: { backgroundColor: 'rgba(255,255,255,0.18)' },
  cardWorn: { borderColor: '#4cd964' },
  cardIcon: { width: 40, height: 32, alignItems: 'center', justifyContent: 'center' },
  cardCheck: { position: 'absolute', right: 0, bottom: 0 },
  swatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: '#fff' },
  cardName: { color: '#fff', fontSize: 10, fontWeight: '800' },
  cardSub: { fontSize: 9, fontWeight: '700' },
  footer: { gap: 3 },
  footRow: { flexDirection: 'row', gap: 8 },
  msg: { color: '#d8def5', fontSize: 11, fontWeight: '700' },
  msgOk: { color: '#9be89b', fontSize: 11, fontWeight: '800' },
  msgFail: { color: '#ff8a80' },
  msgWarn: { color: '#ffb39b', fontSize: 10 },
  // largura fixa mínima: ao virar "TIRAR" o botão não encolhe, senão o SAIR DA LOJA desliza para debaixo do dedo
  btn: { backgroundColor: '#FFD700', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 16, minWidth: 190 },
  btnOff: { opacity: 0.5 },
  btnText: { color: '#1a1200', fontWeight: '900', fontSize: 12, letterSpacing: 1 },
  btnGhost: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 14 },
  btnGhostText: { color: '#cfd6f5', fontWeight: '700', fontSize: 11 },
});
