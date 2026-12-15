import React, { useEffect, useState } from 'react';
import { shopPrice } from '@/game/story/abilities';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CURRENCY_ABBR, ITEMS, SHOP_STOCK } from '@/game/items/itemDefs';
import { getOwnedArmors, getOwnedBags, usePlayerState } from '@/game/state/playerState';
import { purchaseArmor, purchaseBag, purchaseFlash, purchaseItem } from '@/game/items/shopPurchases';
import type { PurchaseResult } from '@/game/items/purchaseRules';
import { BuyButton, PurchaseShell, usePurchaseFeedback } from '@/game/juicy/PurchaseFeedback';
import { haptic } from '@/game/audio/haptics';
import { BAGS, PLAZA_BAGS } from '@/game/items/bags';
import { ARMORS, PLAZA_ARMORS } from '@/game/items/armorDefs';
import { RARITY_COLOR, rarityBg, rarityKey } from '@/game/items/rarity';
import { itemBonusLines } from '@/game/items/itemBonusText';
import { playSfx } from '@/game/audio/audioManager';
import { flashMsLeft, flashOffers, stockFor, type FlashOffer, type Vendor } from '@/game/items/shopCycle';
import { GameIcon } from '@/game/ui/GameIcon';
import { getTotalMs, useTimeOfDay } from '@/game/state/timeState';
import { tip } from '@/game/state/tipsState';
import { MenuButton } from '@/game/menu/MenuButton';
import { RollingText, useFlyTarget } from '@/game/juicy/WorldJuiceFx';
import { CoinDeltaChip } from '@/game/juicy/CoinDelta';
import { flyIcon } from '@/game/juicy/worldFxStore';
import { useI18n } from '@/game/i18n/i18n';

interface Props {
  onClose: () => void;
  /** Item ids on sale (defaults to the plaza shop's stock). */
  stock?: string[];
  /** Heading override (defaults to the plaza shop's). */
  title?: string;
  /** Bag ids on sale here (default: the plaza shop's). */
  bags?: string[];
  /** Armor ids on sale here (default: the plaza shop's). */
  armors?: string[];
  /** Which shop this is (building id): flash offers are rolled per shop. */
  shopKey?: string;
  /** Quem vende: define os itens que só aparecem à noite (Marina = comuns, Maximilian = batalha). */
  vendor?: Vendor;
}

export function ShopOverlay({ onClose, stock: baseStock = SHOP_STOCK, title, bags = PLAZA_BAGS, armors = PLAZA_ARMORS, shopKey = 'plaza_shop', vendor }: Props) {
  const { t } = useI18n();
  const coinRef = useFlyTarget('coin');
  /** Juice (Parte 7): a moeda sai do contador e voa até o botão apertado. Só apresentação. */
  const payFly = () => flyIcon(<GameIcon name="coin" size={26} />, 'coin', { reverse: true });
  const { coins, inventory } = usePlayerState();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const { night } = useTimeOfDay(); // re-renders as the clock runs: the countdown and the stock follow it
  const stock = stockFor(baseStock, night, vendor);
  const total = getTotalMs();
  const flash = flashOffers(shopKey, stock, total);
  const secsLeft = Math.ceil(flashMsLeft(total) / 1000);
  useEffect(() => {
    tip('shop');
    tip('flash');
  }, []);

  const { selected, fx, attempt } = usePurchaseFeedback();

  /** Mostra o resultado da compra real: som, mensagem e (no sucesso) a moeda que voa. */
  const settle = (result: PurchaseResult, success: () => string): boolean => {
    if (result.ok) {
      playSfx('coin');
      haptic('success');
      setMessage({ ok: true, text: success() });
    } else {
      playSfx('ui_denied');
      haptic('warning');
      setMessage({ ok: false, text: failText(result) });
    }
    return result.ok;
  };
  const failText = (r: Extract<PurchaseResult, { ok: false }>): string => {
    if (r.reason === 'bag_full') return t('bag_full');
    if (r.reason === 'insufficient') return `${t('shop_insufficient')} ${t('shop_missing').replace('{n}', `${r.missing} ${CURRENCY_ABBR}`)}`;
    if (r.reason === 'owned') return t('bag_owned');
    if (r.reason === 'soldout') return t('shop_soldout');
    return t('shop_failed');
  };

  const buy = (itemId: string) =>
    attempt(`item_${itemId}`, () =>
      settle(purchaseItem(itemId), () => {
        payFly();
        return `${t('shop_bought')} ${ITEMS[itemId].name}!`;
      })
    );

  const buyFlash = (o: FlashOffer) =>
    attempt(`flash_${o.itemId}`, () =>
      settle(purchaseFlash(shopKey, stock, o), () => {
        payFly();
        return `${t('shop_bought')} ${ITEMS[o.itemId].name}!`;
      })
    );

  const buyBag = (bagId: string) =>
    attempt(`bag_${bagId}`, () =>
      settle(purchaseBag(bagId), () => {
        payFly();
        return `${t('bag_got')} ${BAGS[bagId].name}!`;
      })
    );

  const buyArmor = (armorId: string) =>
    attempt(`armor_${armorId}`, () =>
      settle(purchaseArmor(armorId), () => {
        payFly();
        return `${t('armor_got')} ${ARMORS[armorId].name}!`;
      })
    );

  /** Rótulo do botão: "COMPRADO" enquanto o sucesso aparece; vermelho quando o saldo não dá (o toque explica quanto falta). */
  const priceLabel = (id: string, price: number) => {
    const done = fx?.key === id && fx.ok;
    return <Text style={[styles.buyLabel, done ? styles.buyDone : coins < price && styles.buyShort]}>{done ? `✓ ${t('shop_done')}` : `${price} ${CURRENCY_ABBR}`}</Text>;
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>{title ?? t('shop_title')}</Text>
        <PurchaseShell id="wallet" fx={fx && !fx.ok ? { ...fx, key: 'wallet' } : null}>
          <View ref={coinRef}>
            <RollingText value={coins} format={(n) => `${n} ${CURRENCY_ABBR}`} style={styles.coins} testID="shop-coins" />
            <CoinDeltaChip value={coins} testID="shop-coins-delta" />
          </View>
        </PurchaseShell>
      </View>

      <View style={styles.cycleRow}>
        <GameIcon name={night ? 'moon' : 'sun'} size={14} />
        <Text style={[styles.cycle, night && styles.cycleNight]}>{night ? t(vendor === 'battle' ? 'shop_night_battle' : 'shop_night') : t(vendor === 'battle' ? 'shop_day_battle' : 'shop_day')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {flash.length > 0 && (
          <View style={styles.flashTitleRow}>
            <GameIcon name="bolt" size={14} />
            <Text style={styles.flashTitle}>
              {t('shop_flash')} · {Math.floor(secsLeft / 60)}:{String(secsLeft % 60).padStart(2, '0')}
            </Text>
          </View>
        )}
        {flash.map((o) => {
          const item = ITEMS[o.itemId];
          const soldOut = o.left <= 0;
          return (
            <PurchaseShell key={`f_${o.itemId}`} id={`flash_${o.itemId}`} fx={fx} style={[styles.row, styles.flashRow, selected === `flash_${o.itemId}` && styles.rowSelected]}>
              <Image source={item.image} style={styles.iconImg} resizeMode="contain" />
              <View style={styles.rowText}>
                <Text style={[styles.itemName, { color: RARITY_COLOR[item.rarity] }]}>{item.name}</Text>
                <Text style={styles.itemDesc}>
                  {t('shop_left')}: {o.left}
                </Text>
              </View>
              <BuyButton testID={`buy-flash_${o.itemId}`} style={[styles.buyBtn, styles.flashBtn, soldOut && styles.buyBtnOff]} onPress={() => buyFlash(o)} disabled={soldOut}>
                {soldOut ? <Text style={styles.buyLabel}>{t('shop_soldout')}</Text> : priceLabel(`flash_${o.itemId}`, shopPrice(o.price))}
                {!soldOut && <Text style={styles.oldPrice}>{o.basePrice}</Text>}
              </BuyButton>
            </PurchaseShell>
          );
        })}
        {bags.length > 0 && <Text style={styles.sectionTitle}>{t('shop_bags')}</Text>}
        {bags.map((bagId) => {
          const bag = BAGS[bagId];
          if (!bag) return null;
          const has = getOwnedBags().includes(bagId);
          return (
            <PurchaseShell key={bagId} id={`bag_${bagId}`} fx={fx} style={[styles.row, { borderColor: RARITY_COLOR[bag.rarity], backgroundColor: rarityBg(bag.rarity) }, selected === `bag_${bagId}` && styles.rowSelected]}>
              <GameIcon name={bag.icon} size={30} />
              <View style={styles.rowText}>
                <Text style={[styles.itemName, { color: RARITY_COLOR[bag.rarity] }]}>
                  {bag.name} · {t(rarityKey(bag.rarity))}
                </Text>
                <Text style={styles.itemDesc}>
                  {bag.slots} {t('bag_slots')} · {bag.maxWeight} kg
                </Text>
                <Text style={styles.itemDesc}>{bag.effectText}</Text>
              </View>
              <BuyButton testID={`buy-bag_${bagId}`} style={[styles.buyBtn, has && fx?.key !== `bag_${bagId}` && styles.buyBtnOff]} onPress={() => buyBag(bagId)} disabled={has}>
                {has && fx?.key !== `bag_${bagId}` ? <Text style={styles.buyLabel}>{t('bag_owned')}</Text> : priceLabel(`bag_${bagId}`, shopPrice(bag.price!))}
              </BuyButton>
            </PurchaseShell>
          );
        })}
        {armors.length > 0 && <Text style={styles.sectionTitle}>{t('shop_armors')}</Text>}
        {armors.map((armorId) => {
          const a = ARMORS[armorId];
          if (!a) return null;
          const has = getOwnedArmors().includes(armorId);
          return (
            <PurchaseShell key={armorId} id={`armor_${armorId}`} fx={fx} style={[styles.row, { borderColor: RARITY_COLOR[a.rarity], backgroundColor: rarityBg(a.rarity) }, selected === `armor_${armorId}` && styles.rowSelected]}>
              <GameIcon name={a.icon} size={30} />
              <View style={styles.rowText}>
                <Text style={[styles.itemName, { color: RARITY_COLOR[a.rarity] }]}>
                  {a.name} · {t(rarityKey(a.rarity))}
                </Text>
                <Text style={styles.itemDesc}>{a.description}</Text>
                <Text style={styles.itemDesc}>
                  +{a.regenPerSec} {t('armor_regen_unit')} · {a.effectText}
                </Text>
              </View>
              <BuyButton testID={`buy-armor_${armorId}`} style={[styles.buyBtn, has && fx?.key !== `armor_${armorId}` && styles.buyBtnOff]} onPress={() => buyArmor(armorId)} disabled={has}>
                {has && fx?.key !== `armor_${armorId}` ? <Text style={styles.buyLabel}>{t('bag_owned')}</Text> : priceLabel(`armor_${armorId}`, shopPrice(a.price!))}
              </BuyButton>
            </PurchaseShell>
          );
        })}
        {(bags.length > 0 || armors.length > 0) && <Text style={styles.sectionTitle}>{t('shop_title')}</Text>}
        {stock.map((id) => {
          const item = ITEMS[id];
          const owned = inventory[id] ?? 0;
          return (
            <PurchaseShell key={id} id={`item_${id}`} fx={fx} style={[styles.row, item.rarity === 'secret' && { backgroundColor: rarityBg('secret', 'transparent'), borderColor: RARITY_COLOR.secret }, selected === `item_${id}` && styles.rowSelected]}>
              <Image source={item.image} style={styles.iconImg} resizeMode="contain" />
              <View style={styles.rowText}>
                <Text style={[styles.itemName, { color: RARITY_COLOR[item.rarity] }]}>
                  {item.name} {owned > 0 ? `(${owned})` : ''}
                </Text>
                <Text style={styles.itemDesc}>{item.description}</Text>
                {itemBonusLines(id).map((line) => (
                  <Text key={line} style={[styles.itemBonus, { color: RARITY_COLOR[item.rarity] }]}>
                    {line}
                  </Text>
                ))}
              </View>
              <BuyButton testID={`buy-item_${id}`} style={styles.buyBtn} onPress={() => buy(id)}>
                {priceLabel(`item_${id}`, shopPrice(item.price!))}
              </BuyButton>
            </PurchaseShell>
          );
        })}
      </ScrollView>

      <View style={styles.messageSlot}>
        {message && (
          <Text testID="shop-message" accessibilityLiveRegion="polite" style={[styles.message, message.ok ? styles.messageOk : styles.messageFail]}>
            {message.text}
          </Text>
        )}
      </View>

      <MenuButton label={t('shop_exit')} variant="ghost" onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  iconImg: { width: 30, height: 30 },
  root: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(5,5,10,0.92)', padding: 24, alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 16 },
  title: { color: '#FFD700', fontWeight: '800', fontSize: 20, letterSpacing: 1 },
  coins: { color: '#fff', fontWeight: '700', fontSize: 16, backgroundColor: 'rgba(255,215,0,0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  // folga nas laterais: o pulinho e o tremor da compra não são cortados pela lista
  list: { gap: 10, width: 380, maxWidth: '100%', paddingHorizontal: 10, paddingVertical: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,215,0,0.35)',
    borderRadius: 10,
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  icon: { fontSize: 28 },
  rowText: { flex: 1 },
  itemName: { color: '#fff', fontWeight: '700', fontSize: 14 },
  itemDesc: { color: '#fff', opacity: 0.65, fontSize: 11, marginTop: 2 },
  itemBonus: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  buyBtn: { borderWidth: 2, borderColor: '#FFD700', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  sectionTitle: { color: '#FFD700', fontWeight: '800', fontSize: 12, letterSpacing: 1, marginTop: 4 },
  buyBtnOff: { opacity: 0.45 },
  buyLabel: { color: '#FFD700', fontWeight: '700', fontSize: 12 },
  cycleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  flashTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cycle: { color: '#ffe9a8', fontSize: 11, fontWeight: '700' },
  cycleNight: { color: '#a9b8ff' },
  flashTitle: { color: '#ff9f43', fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  flashRow: { borderColor: '#ff9f43', backgroundColor: 'rgba(255,159,67,0.1)' },
  flashBtn: { alignItems: 'center', borderColor: '#ff9f43' },
  oldPrice: { color: '#fff', opacity: 0.55, fontSize: 10, textDecorationLine: 'line-through' },
  rowSelected: { borderColor: '#fff', borderWidth: 3, padding: 9 },
  buyShort: { color: '#ff8a80' },
  buyDone: { color: '#9be89b' },
  // altura reservada: a mensagem aparece sem empurrar a lista nem o botão de sair
  messageSlot: { minHeight: 44, justifyContent: 'center' },
  message: { fontSize: 13, fontWeight: '800', textAlign: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, overflow: 'hidden' },
  messageOk: { color: '#c9ffd0', borderColor: '#4cd964', backgroundColor: 'rgba(76,217,100,0.16)' },
  messageFail: { color: '#ffd0cc', borderColor: '#ff453a', backgroundColor: 'rgba(255,69,58,0.16)' },
});
