import React, { useEffect, useState } from 'react';
import { shopPrice } from '@/game/story/abilities';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CURRENCY_ABBR, ITEMS, SHOP_STOCK } from '@/game/items/itemDefs';
import { addItem, bagRoomFor, getOwnedArmors, getOwnedBags, giveArmor, giveBag, spendCoins, usePlayerState } from '@/game/state/playerState';
import { BAGS, PLAZA_BAGS } from '@/game/items/bags';
import { ARMORS, PLAZA_ARMORS } from '@/game/items/armorDefs';
import { RARITY_COLOR, rarityBg, rarityKey } from '@/game/items/rarity';
import { itemBonusLines } from '@/game/items/itemBonusText';
import { playSfx } from '@/game/audio/audioManager';
import { reportPurchase } from '@/game/state/questState';
import { flashMsLeft, flashOffers, markFlashBought, stockFor, type FlashOffer, type Vendor } from '@/game/items/shopCycle';
import { GameIcon } from '@/game/ui/GameIcon';
import { getTotalMs, useTimeOfDay } from '@/game/state/timeState';
import { tip } from '@/game/state/tipsState';
import { MenuButton } from '@/game/menu/MenuButton';
import { RollingText, useFlyTarget } from '@/game/juicy/WorldJuiceFx';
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
  const [message, setMessage] = useState<string | null>(null);
  const { night } = useTimeOfDay(); // re-renders as the clock runs: the countdown and the stock follow it
  const stock = stockFor(baseStock, night, vendor);
  const total = getTotalMs();
  const flash = flashOffers(shopKey, stock, total);
  const secsLeft = Math.ceil(flashMsLeft(total) / 1000);
  useEffect(() => {
    tip('shop');
    tip('flash');
  }, []);

  const buy = (itemId: string) => {
    const item = ITEMS[itemId];
    if (item.price === null) return;
    if (bagRoomFor(itemId, 1) < 1) {
      setMessage(t('bag_full'));
      playSfx('ui_denied');
      return;
    }
    const ok = spendCoins(shopPrice(item.price));
    if (ok) {
      addItem(itemId, 1);
      reportPurchase(itemId);
      playSfx('coin');
      payFly();
      setMessage(`${t('shop_bought')} ${item.name}!`);
    } else {
      playSfx('ui_denied');
      setMessage(t('shop_insufficient'));
    }
  };

  const buyFlash = (o: FlashOffer) => {
    if (o.left <= 0) return;
    if (bagRoomFor(o.itemId, 1) < 1) {
      setMessage(t('bag_full'));
      playSfx('ui_denied');
      return;
    }
    if (spendCoins(shopPrice(o.price))) {
      addItem(o.itemId, 1);
      markFlashBought(shopKey, o);
      reportPurchase(o.itemId);
      playSfx('coin');
      payFly();
      setMessage(`${t('shop_bought')} ${ITEMS[o.itemId].name}!`);
    } else {
      playSfx('ui_denied');
      setMessage(t('shop_insufficient'));
    }
  };

  const buyBag = (bagId: string) => {
    const bag = BAGS[bagId];
    if (!bag || bag.price === null || getOwnedBags().includes(bagId)) return;
    if (spendCoins(shopPrice(bag.price))) {
      giveBag(bagId);
      playSfx('coin');
      payFly();
      setMessage(`${t('bag_got')} ${bag.name}!`);
    } else {
      playSfx('ui_denied');
      setMessage(t('shop_insufficient'));
    }
  };

  const buyArmor = (armorId: string) => {
    const a = ARMORS[armorId];
    if (!a || a.price === null || getOwnedArmors().includes(armorId)) return;
    if (spendCoins(shopPrice(a.price))) {
      giveArmor(armorId);
      playSfx('coin');
      payFly();
      setMessage(`${t('armor_got')} ${a.name}!`);
    } else {
      playSfx('ui_denied');
      setMessage(t('shop_insufficient'));
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>{title ?? t('shop_title')}</Text>
        <View ref={coinRef}>
          <RollingText value={coins} format={(n) => `${n} ${CURRENCY_ABBR}`} style={styles.coins} testID="shop-coins" />
        </View>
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
            <View key={`f_${o.itemId}`} style={[styles.row, styles.flashRow]}>
              <Image source={item.image} style={styles.iconImg} resizeMode="contain" />
              <View style={styles.rowText}>
                <Text style={[styles.itemName, { color: RARITY_COLOR[item.rarity] }]}>{item.name}</Text>
                <Text style={styles.itemDesc}>
                  {t('shop_left')}: {o.left}
                </Text>
              </View>
              <Pressable style={[styles.buyBtn, styles.flashBtn, soldOut && styles.buyBtnOff]} onPress={() => buyFlash(o)} disabled={soldOut}>
                <Text style={styles.buyLabel}>{soldOut ? t('shop_soldout') : `${shopPrice(o.price)} ${CURRENCY_ABBR}`}</Text>
                {!soldOut && <Text style={styles.oldPrice}>{o.basePrice}</Text>}
              </Pressable>
            </View>
          );
        })}
        {bags.length > 0 && <Text style={styles.sectionTitle}>{t('shop_bags')}</Text>}
        {bags.map((bagId) => {
          const bag = BAGS[bagId];
          if (!bag) return null;
          const has = getOwnedBags().includes(bagId);
          return (
            <View key={bagId} style={[styles.row, { borderColor: RARITY_COLOR[bag.rarity], backgroundColor: rarityBg(bag.rarity) }]}>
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
              <Pressable style={[styles.buyBtn, has && styles.buyBtnOff]} onPress={() => buyBag(bagId)} disabled={has}>
                <Text style={styles.buyLabel}>{has ? t('bag_owned') : `${shopPrice(bag.price)} ${CURRENCY_ABBR}`}</Text>
              </Pressable>
            </View>
          );
        })}
        {armors.length > 0 && <Text style={styles.sectionTitle}>{t('shop_armors')}</Text>}
        {armors.map((armorId) => {
          const a = ARMORS[armorId];
          if (!a) return null;
          const has = getOwnedArmors().includes(armorId);
          return (
            <View key={armorId} style={[styles.row, { borderColor: RARITY_COLOR[a.rarity], backgroundColor: rarityBg(a.rarity) }]}>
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
              <Pressable style={[styles.buyBtn, has && styles.buyBtnOff]} onPress={() => buyArmor(armorId)} disabled={has}>
                <Text style={styles.buyLabel}>{has ? t('bag_owned') : `${shopPrice(a.price)} ${CURRENCY_ABBR}`}</Text>
              </Pressable>
            </View>
          );
        })}
        {(bags.length > 0 || armors.length > 0) && <Text style={styles.sectionTitle}>{t('shop_title')}</Text>}
        {stock.map((id) => {
          const item = ITEMS[id];
          const owned = inventory[id] ?? 0;
          return (
            <View key={id} style={[styles.row, item.rarity === 'secret' && { backgroundColor: rarityBg('secret', 'transparent'), borderColor: RARITY_COLOR.secret }]}>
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
              <Pressable style={styles.buyBtn} onPress={() => buy(id)}>
                <Text style={styles.buyLabel}>
                  {shopPrice(item.price)} {CURRENCY_ABBR}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      {message && <Text style={styles.message}>{message}</Text>}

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
  list: { gap: 10, width: 360, maxWidth: '100%' },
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
  message: { color: '#fff', marginVertical: 12, fontSize: 13 },
});
