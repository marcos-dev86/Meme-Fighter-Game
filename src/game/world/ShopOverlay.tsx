import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { useEffect, useRef, useState } from 'react';
import { shopPrice } from '@/game/story/abilities';
import { Animated, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { CURRENCY_ABBR, ITEMS, SHOP_STOCK } from '@/game/items/itemDefs';
import { getBagUsage, getOwnedArmors, getOwnedBags, usePlayerState } from '@/game/state/playerState';
import { useAccount } from '@/game/account/accountState';
import { COIN_PACKS } from '@/game/account/accountConfig';
import { purchaseArmor, purchaseBag, purchaseCoinPack, purchaseFlash, purchaseGemArmor, purchaseGemBag, purchaseGemItem, purchaseItem, gemPriceOf, sellItem } from '@/game/items/shopPurchases';
import { sellableEntries } from '@/game/items/shopSell';
import type { PurchaseResult } from '@/game/items/purchaseRules';
import { BuyButton, PurchaseShell, usePurchaseFeedback } from '@/game/juicy/PurchaseFeedback';
import { haptic } from '@/game/audio/haptics';
import { BAGS, PLAZA_BAGS } from '@/game/items/bags';
import { ARMORS, PLAZA_ARMORS } from '@/game/items/armorDefs';
import { RARITY_COLOR, rarityBg, rarityKey, type Rarity } from '@/game/items/rarity';
import { shopLore } from '@/game/items/shopLore';
import { localName } from '@/game/items/itemNames';
import { armorEffectLines, bagEffectLines, fmtNum, itemEffectLines } from '@/game/items/shopEffects';
import { SHOP_PROFILES } from '@/game/items/shopProfiles';
import { marketDayKey, msUntilRenewal, rollShopWithEvent, salePrice, SALE_DISCOUNT } from '@/game/items/shopMarket';
import { buildShopCatalog, categoriesOf, findProduct, packRarity, type Currency, type ShopCategory, type ShopProduct } from '@/game/items/shopCatalog';
import { playSfx } from '@/game/audio/audioManager';
import { flashMsLeft, flashOffers, stockFor, type FlashOffer, type Vendor } from '@/game/items/shopCycle';
import { GameIcon } from '@/game/ui/GameIcon';
import { getTotalMs, useTimeOfDay } from '@/game/state/timeState';
import { tip } from '@/game/state/tipsState';
import { MenuButton } from '@/game/menu/MenuButton';
import { RollingText, useFlyTarget } from '@/game/juicy/WorldJuiceFx';
import { CoinDeltaChip } from '@/game/juicy/CoinDelta';
import { flyIcon, worldJuiceOpts } from '@/game/juicy/worldFxStore';
import { useI18n } from '@/game/i18n/i18n';

/** Nome da moeda da conta, como aparece nas mensagens de "faltam N". */
const SHOP_DIAMOND_UNIT = 'Diamond Meme';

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
  /** Id da loja em shopProfiles.ts: o estoque vira o sorteio do dia e título, vendedor e chave vêm do perfil. */
  profile?: string;
}

/** Tudo que um cartão e a ficha precisam saber de um produto, já pronto para desenhar. */
interface ProductView {
  key: string;
  category: ShopCategory;
  currency: Currency;
  image: (size: number) => React.ReactNode;
  name: string;
  rarity: Rarity;
  price: number;
  oldPrice?: number;
  /** Faixa no canto da arte (oferta relâmpago: "-30%"). */
  ribbon?: string;
  /** Quantas unidades a pessoa já tem (só itens de mochila). */
  owned: number | null;
  lore: string;
  effects: string[];
  meta: string[];
  /** Texto que troca o botão (esgotado / já tem); `null` = dá para comprar. */
  blocked: string | null;
  canAfford: boolean;
  buy: () => void;
  /** 'sell' = produto da aba VENDER: o botão vende em vez de comprar e o preço é o que o mercador paga. */
  mode: 'buy' | 'sell';
  /** Só na aba VENDER, com mais de uma unidade: vende todas de uma vez. */
  bulk?: { total: number; sell: () => void };
  /** Mesmo produto pago em diamante (só aparece na ficha; produtos vendidos em moeda). */
  alt?: { price: number; canAfford: boolean; buy: () => void };
}

export function ShopOverlay({ onClose, stock: stockProp = SHOP_STOCK, title: titleProp, bags: bagsProp = PLAZA_BAGS, armors: armorsProp = PLAZA_ARMORS, shopKey: shopKeyProp = 'plaza_shop', vendor: vendorProp, profile }: Props) {
  const { t } = useI18n();
  const coinRef = useFlyTarget('coin');
  const gemRef = useFlyTarget('gem');
  const { width, height } = useWindowDimensions();
  const { coins, inventory } = usePlayerState();
  const { diamonds } = useAccount();
  const usage = getBagUsage();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const { night } = useTimeOfDay(); // re-renders as the clock runs: the countdown and the stock follow it
  const total = getTotalMs();
  const prof = profile ? SHOP_PROFILES[profile] : undefined;
  // Loja com perfil: o estoque é o sorteio do dia (muda à meia-noite). Sem perfil: a lista recebida.
  const daily = prof ? rollShopWithEvent(prof, marketDayKey(total)) : null;
  const event = daily?.event ?? null;
  const saleOn = event?.kind === 'sale';
  const baseStock = daily ? daily.items : stockProp;
  const bags = daily ? daily.bags : bagsProp;
  const armors = daily ? daily.armors : armorsProp;
  const shopKey = prof ? prof.id : shopKeyProp;
  const vendor = prof ? prof.vendor : vendorProp;
  const title = prof ? t(prof.titleKey) : titleProp;
  const renewMin = Math.max(1, Math.ceil(msUntilRenewal(total) / 60000));
  const stock = stockFor(baseStock, night, vendor);
  const flash = flashOffers(shopKey, stock, total);
  const secsLeft = Math.ceil(flashMsLeft(total) / 1000);
  useEffect(() => {
    tip('shop');
    tip('flash');
  }, []);

  const catalog = buildShopCatalog({ stock, bags, armors, flash, sellable: sellableEntries(inventory) });
  const cats = categoriesOf(catalog);
  const [tab, setTab] = useState<ShopCategory>(cats[0]);
  const active: ShopCategory = cats.includes(tab) ? tab : cats[0];
  const products = catalog[active] ?? [];
  const goTab = (c: ShopCategory) => {
    playSfx('ui_confirm');
    setMessage(null);
    setTab(c);
  };
  const stepTab = (d: number) => goTab(cats[(cats.indexOf(active) + d + cats.length) % cats.length]);

  const { fx, attempt } = usePurchaseFeedback();

  /** Voa o ícone da moeda ou do diamante saindo do contador até o botão apertado. */
  const payFly = (currency: Currency) => flyIcon(<GameIcon name={currency === 'gem' ? 'gem' : 'coin'} size={26} />, currency === 'gem' ? 'gem' : 'coin', { reverse: true });

  /** Mostra o resultado da compra real: som, mensagem e (no sucesso) o ícone que voa. */
  const settle = (result: PurchaseResult, currency: Currency, success: () => string): boolean => {
    if (result.ok) {
      playSfx('coin');
      haptic('success');
      payFly(currency);
      setMessage({ ok: true, text: success() });
    } else {
      playSfx('ui_denied');
      haptic('warning');
      setMessage({ ok: false, text: failText(result, currency) });
    }
    return result.ok;
  };
  /** Venda: o mercador já pagou (ou não); mostra o resultado real. */
  const settleSell = (id: string, name: string, qty: number): boolean => {
    const r = sellItem(id, qty);
    if (!r.ok) {
      playSfx('ui_denied');
      haptic('warning');
      setMessage({ ok: false, text: t('shop_sell_failed') });
      return false;
    }
    playSfx('coin');
    haptic('success');
    flyIcon(<GameIcon name="coin" size={26} />, 'coin');
    setMessage({ ok: true, text: t('shop_sold').replace('{name}', name).replace('{n}', String(r.sold)).replace('{m}', String(r.got)) });
    return true;
  };
  const failText = (r: Extract<PurchaseResult, { ok: false }>, currency: Currency): string => {
    if (r.reason === 'bag_full') return t('bag_full');
    if (r.reason === 'insufficient') {
      const unit = currency === 'gem' ? SHOP_DIAMOND_UNIT : CURRENCY_ABBR;
      return `${t(currency === 'gem' ? 'shop_insufficient_gem' : 'shop_insufficient')} ${t('shop_missing').replace('{n}', `${r.missing} ${unit}`)}`;
    }
    if (r.reason === 'owned') return t('bag_owned');
    if (r.reason === 'soldout') return t('shop_soldout');
    return t('shop_failed');
  };

  /** Segunda forma de pagar (diamante) para produto vendido em moeda. `skip === null` desliga (oferta relâmpago é só em moeda). */
  const altFor = (p: ShopProduct, kind: 'item' | 'bag' | 'armor', pay: () => PurchaseResult, ok: () => string, skip?: null) => {
    if (p.currency !== 'coin' || skip === null) return undefined;
    const price = gemPriceOf(kind, p.id);
    if (price === null) return undefined;
    return { price, canAfford: diamonds >= price, buy: () => attempt(p.key, () => settle(pay(), 'gem', ok)) };
  };

  /** Monta o produto a partir da definição real. `null` = o produto sumiu (ex.: oferta relâmpago que acabou). */
  const viewOf = (p: ShopProduct): ProductView | null => {
    const base = { key: p.key, category: p.category, currency: p.currency };
    const gems = p.gems ?? 0;
    const bought = fx?.key === p.key && fx.ok; // mostra "COMPRADO" por um instante em vez de "JÁ TEM"
    if (p.kind === 'sell') {
      const def = ITEMS[p.id];
      if (!def || !p.sell) return null;
      const name = localName(p.id, def.name);
      const { unit, count } = p.sell;
      return {
        ...base,
        mode: 'sell',
        image: (size) => <Image source={def.image} style={{ width: size, height: size }} resizeMode="contain" />,
        name,
        rarity: def.rarity,
        price: unit,
        owned: count,
        lore: shopLore(p.id, def.description),
        effects: itemEffectLines(p.id, undefined, { night: false }),
        meta: [`${t('shop_weight')} ${fmtNum(def.weight)} kg`, t('shop_sell_hint')],
        blocked: null,
        canAfford: true,
        buy: () => attempt(p.key, () => settleSell(p.id, name, 1)),
        bulk: count > 1 ? { total: unit * count, sell: () => attempt(`${p.key}_all`, () => settleSell(p.id, name, count)) } : undefined,
      };
    }
    if (p.kind === 'item' || p.kind === 'flash' || p.kind === 'gem_item') {
      const item = { ...ITEMS[p.id], name: localName(p.id, ITEMS[p.id]?.name) };
      if (!ITEMS[p.id]) return null;
      const offer: FlashOffer | undefined = p.offer;
      const onSale = saleOn && p.kind === 'item';
      const price = p.kind === 'gem_item' ? gems : shopPrice(offer ? offer.price : onSale ? salePrice(item.price!) : item.price!);
      const left = offer?.left ?? null;
      const buyNow = () =>
        attempt(p.key, () => {
          const done = p.kind === 'gem_item' ? purchaseGemItem(p.id) : offer ? purchaseFlash(shopKey, stock, offer) : purchaseItem(p.id, onSale);
          return settle(done, p.currency, () => `${t('shop_bought')} ${item.name}!`);
        });
      return {
        ...base,
        mode: 'buy',
        image: (size) => <Image source={item.image} style={{ width: size, height: size }} resizeMode="contain" />,
        name: item.name,
        rarity: item.rarity,
        price,
        oldPrice: offer ? offer.basePrice : onSale ? shopPrice(item.price!) : undefined,
        ribbon: offer ? `-${Math.round((1 - offer.price / offer.basePrice) * 100)}%` : onSale ? `-${Math.round(SALE_DISCOUNT * 100)}%` : undefined,
        owned: inventory[p.id] ?? 0,
        lore: shopLore(p.id, item.description),
        effects: itemEffectLines(p.id, undefined, { night: p.kind !== 'gem_item' }),
        meta: [`${t('shop_weight')} ${fmtNum(item.weight)} kg`, ...(left !== null ? [`${t('shop_left')}: ${left}`] : [])],
        blocked: left !== null && left <= 0 ? t('shop_soldout') : null,
        canAfford: p.currency === 'gem' ? diamonds >= price : coins >= price,
        buy: buyNow,
        alt: altFor(p, 'item', () => purchaseGemItem(p.id), () => `${t('shop_bought')} ${item.name}!`, offer ? null : undefined),
      };
    }
    if (p.kind === 'bag' || p.kind === 'gem_bag') {
      const bag = { ...BAGS[p.id], name: localName(p.id, BAGS[p.id]?.name) };
      if (!BAGS[p.id]) return null;
      const onSale = saleOn && p.kind === 'bag';
      const price = p.kind === 'gem_bag' ? gems : shopPrice(onSale ? salePrice(bag.price!) : bag.price!);
      return {
        ...base,
        mode: 'buy',
        image: (size) => <GameIcon name={bag.icon} size={size} />,
        name: bag.name,
        rarity: bag.rarity,
        price,
        oldPrice: onSale ? shopPrice(bag.price!) : undefined,
        ribbon: onSale ? `-${Math.round(SALE_DISCOUNT * 100)}%` : undefined,
        owned: null,
        lore: shopLore(p.id, bag.description),
        effects: bagEffectLines(p.id),
        meta: [`${bag.slots} ${t('bag_slots')}`, `${bag.maxWeight} kg`],
        blocked: getOwnedBags().includes(p.id) && !bought ? t('bag_owned') : null,
        canAfford: p.currency === 'gem' ? diamonds >= price : coins >= price,
        buy: () => attempt(p.key, () => settle(p.kind === 'gem_bag' ? purchaseGemBag(p.id) : purchaseBag(p.id, onSale), p.currency, () => `${t('bag_got')} ${bag.name}!`)),
        alt: altFor(p, 'bag', () => purchaseGemBag(p.id), () => `${t('bag_got')} ${bag.name}!`),
      };
    }
    if (p.kind === 'armor' || p.kind === 'gem_armor') {
      const a = { ...ARMORS[p.id], name: localName(p.id, ARMORS[p.id]?.name) };
      if (!ARMORS[p.id]) return null;
      const onSale = saleOn && p.kind === 'armor';
      const price = p.kind === 'gem_armor' ? gems : shopPrice(onSale ? salePrice(a.price!) : a.price!);
      return {
        ...base,
        mode: 'buy',
        image: (size) => <GameIcon name={a.icon} size={size} />,
        name: a.name,
        rarity: a.rarity,
        price,
        oldPrice: onSale ? shopPrice(a.price!) : undefined,
        ribbon: onSale ? `-${Math.round(SALE_DISCOUNT * 100)}%` : undefined,
        owned: null,
        lore: shopLore(p.id, a.description),
        effects: armorEffectLines(p.id),
        meta: [],
        blocked: getOwnedArmors().includes(p.id) && !bought ? t('bag_owned') : null,
        canAfford: p.currency === 'gem' ? diamonds >= price : coins >= price,
        buy: () => attempt(p.key, () => settle(p.kind === 'gem_armor' ? purchaseGemArmor(p.id) : purchaseArmor(p.id, onSale), p.currency, () => `${t('armor_got')} ${a.name}!`)),
        alt: altFor(p, 'armor', () => purchaseGemArmor(p.id), () => `${t('armor_got')} ${a.name}!`),
      };
    }
    // pacote de moedas
    const pack = COIN_PACKS.find((c) => c.id === p.id);
    if (!pack) return null;
    const name = t('shop_pack_name').replace('{n}', String(pack.coins));
    return {
      ...base,
      mode: 'buy',
      image: (size) => <GameIcon name="coin" size={size} />,
      name,
      rarity: packRarity(p.id),
      price: pack.diamonds,
      owned: null,
      lore: shopLore('pack'),
      effects: [t('shop_pack_effect').replace('{d}', String(pack.diamonds)).replace('{c}', String(pack.coins))],
      meta: [],
      blocked: null,
      canAfford: diamonds >= pack.diamonds,
      buy: () => attempt(p.key, () => settle(purchaseCoinPack(p.id), 'gem', () => `${t('shop_bought')} ${name}!`)),
    };
  };

  /** Ficha aberta (toque no cartão). */
  const [detailKey, setDetailKey] = useState<string | null>(null);
  const openDetail = (key: string) => {
    playSfx('ui_confirm');
    setMessage(null);
    setDetailKey(key);
  };
  const closeDetail = () => setDetailKey(null);
  const detailProduct = detailKey ? findProduct(catalog, detailKey) : null;
  const detail = detailProduct ? viewOf(detailProduct) : null;

  const failedCurrency = fx && !fx.ok ? findProduct(catalog, fx.key)?.currency : undefined;
  // Celular (em pé ou deitado): topo enxuto, SAIR vira ✕ ao lado das abas e a mensagem flutua, para sobrar vitrine.
  const compact = width < 520 || height < 500;
  const insets = useSafeAreaInsets();
  const gridWidth = Math.min(width - (compact ? 12 : 24), 620);
  const inner = gridWidth - 16; // folga lateral da grade
  const cols = Math.max(3, Math.floor((inner + 8) / 116));
  const cardWidth = compact ? Math.floor((inner - 8 * (cols - 1)) / cols) : undefined;

  let lastGroup = '';
  const cards: React.ReactNode[] = [];
  for (const p of products) {
    const v = viewOf(p);
    if (!v) continue;
    if (active === 'premium') {
      const group = p.kind === 'pack' ? 'shop_sec_exchange' : 'shop_sec_exclusive';
      if (group !== lastGroup) {
        lastGroup = group;
        cards.push(
          <Text key={`h_${group}`} style={styles.section}>
            {t(group)}
          </Text>
        );
      }
    }
    cards.push(
      <CardEnter key={p.key} index={cards.length}>
        <ShopCard v={v} fx={fx} onOpen={openDetail} width={cardWidth} />
      </CardEnter>,
    );
  }

  return (
    <View style={[styles.root, compact && { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 4, gap: 5 }]}>
      <View style={[styles.header, { width: gridWidth }]}>
        <View style={styles.bagPill} testID="shop-bag-usage" accessibilityLabel={`${t('bag_slots')} ${usage.slots}/${usage.maxSlots}`}>
          <GameIcon name="backpack" size={22} />
          <Text style={styles.bagText}>
            {usage.slots}/{usage.maxSlots}
          </Text>
        </View>
        <View style={styles.signWrap}>
          {!compact && (
            <View style={styles.ropes}>
              <View style={styles.rope} />
              <View style={styles.rope} />
            </View>
          )}
          <View style={styles.sign}>
            <Text numberOfLines={2} style={[styles.signText, compact && styles.signTextSmall]}>
              {title ?? t('shop_title')}
            </Text>
          </View>
        </View>
        <View style={styles.wallets}>
          <PurchaseShell id="wallet_coin" fx={failedCurrency === 'coin' && fx ? { ...fx, key: 'wallet_coin' } : null}>
            <View ref={coinRef} style={styles.wallet}>
              <GameIcon name="coin" size={20} />
              <RollingText value={coins} format={(n) => `${n} ${CURRENCY_ABBR}`} style={styles.walletText} testID="shop-coins" />
              <CoinDeltaChip value={coins} testID="shop-coins-delta" />
            </View>
          </PurchaseShell>
          <PurchaseShell id="wallet_gem" fx={failedCurrency === 'gem' && fx ? { ...fx, key: 'wallet_gem' } : null}>
            <View ref={gemRef} style={styles.wallet}>
              <GameIcon name="gem" size={20} />
              <RollingText value={diamonds} format={(n) => String(n)} style={styles.walletText} testID="shop-gems" />
              <CoinDeltaChip value={diamonds} testID="shop-gems-delta" />
            </View>
          </PurchaseShell>
        </View>
      </View>

      <View style={[styles.tabsRow, { width: gridWidth }]}>
        {!compact && (
        <Pressable testID="shop-tab-prev" accessibilityRole="button" accessibilityLabel="‹" onPress={() => stepTab(-1)} style={styles.arrow}>
          <Text style={styles.arrowText}>‹</Text>
        </Pressable>
        )}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs} style={{ flex: 1 }}>
          {cats.map((c) => (
            <Pressable key={c} testID={`shop-tab-${c}`} accessibilityRole="tab" accessibilityState={{ selected: c === active }} onPress={() => goTab(c)} style={[styles.tab, c === active && styles.tabOn]}>
              {c === 'premium' && <GameIcon name="gem" size={14} />}
              <Text style={[styles.tabText, c === active && styles.tabTextOn]}>{t(tabKey(c))}</Text>
            </Pressable>
          ))}
        </ScrollView>
        {!compact && (
        <Pressable testID="shop-tab-next" accessibilityRole="button" accessibilityLabel="›" onPress={() => stepTab(1)} style={styles.arrow}>
          <Text style={styles.arrowText}>›</Text>
        </Pressable>
        )}
        {compact && (
          <Pressable testID="shop-close" accessibilityRole="button" accessibilityLabel={t('shop_exit')} onPress={onClose} hitSlop={6} style={styles.arrow}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        )}
      </View>

      <View style={[styles.cycleRow, { width: gridWidth }]}>
        <GameIcon name={night ? 'moon' : 'sun'} size={14} />
        {width >= 520 && <Text style={[styles.cycle, night && styles.cycleNight]}>
          {night ? t(vendor === 'battle' ? 'shop_night_battle' : 'shop_night') : t(vendor === 'battle' ? 'shop_day_battle' : 'shop_day')}
        </Text>}
        {prof && (
          <Text style={styles.renew} testID="shop-renew">
            {t('shop_renews').replace('{m}', String(renewMin))}
          </Text>
        )}
        {flash.length > 0 && (
          <View style={styles.flashTimer}>
            <GameIcon name="bolt" size={13} />
            <Text style={styles.flashTitle}>
              {t('shop_flash')} {Math.floor(secsLeft / 60)}:{String(secsLeft % 60).padStart(2, '0')}
            </Text>
          </View>
        )}
      </View>

      {event && (
        <View style={styles.eventPill} testID="shop-event" accessibilityLabel={t(EVENT_KEY[event.kind])}>
          <GameIcon name="bolt" size={13} />
          <Text style={styles.eventText}>{t(EVENT_KEY[event.kind])}</Text>
        </View>
      )}

      <ScrollView style={{ width: gridWidth, flex: 1 }} contentContainerStyle={[styles.grid, compact && { gap: 8 }]} testID="shop-grid">
        {active === 'sell' && cards.length === 0 && (
          <Text style={styles.empty} testID="shop-sell-empty">
            {t('shop_sell_empty')}
          </Text>
        )}
        {cards}
      </ScrollView>

      <View pointerEvents="none" style={compact ? [styles.messageFloat, { bottom: insets.bottom + 8 }] : styles.messageSlot}>
        {message && !detail && (
          <Text testID="shop-message" accessibilityLiveRegion="polite" style={[styles.message, compact && styles.messagePill, message.ok ? styles.messageOk : styles.messageFail]}>
            {message.text}
          </Text>
        )}
      </View>

      {!compact && <MenuButton label={t('shop_exit')} variant="ghost" onPress={onClose} />}

      {detail && (
        <View style={styles.sheetRoot} testID="shop-detail">
          <Pressable style={StyleSheet.absoluteFill} onPress={closeDetail} accessibilityLabel={t('shop_detail_back')} />
          <PurchaseShell id={detail.key} fx={fx} style={[styles.sheet, { borderColor: RARITY_COLOR[detail.rarity] }]}>
            <View style={styles.sheetTop}>
              <View style={[styles.sheetImgBox, { borderColor: RARITY_COLOR[detail.rarity] }]}>{detail.image(72)}</View>
              <View style={styles.sheetHead}>
                <Text style={[styles.sheetName, { color: RARITY_COLOR[detail.rarity] }]} testID="shop-detail-name">
                  {detail.name}
                </Text>
                <View style={[styles.rarityPill, { borderColor: RARITY_COLOR[detail.rarity] }]}>
                  <Text style={[styles.rarityPillText, { color: RARITY_COLOR[detail.rarity] }]}>{t(rarityKey(detail.rarity))}</Text>
                </View>
                {detail.meta.length > 0 && <Text style={styles.sheetMeta}>{detail.meta.join('  ·  ')}</Text>}
                {detail.owned !== null && detail.owned > 0 && (
                  <Text style={styles.sheetMeta}>
                    {t('shop_have')}: {detail.owned}
                  </Text>
                )}
              </View>
            </View>
            <ScrollView style={styles.sheetBody} contentContainerStyle={{ gap: 8 }}>
              <Text style={styles.lore} testID="shop-detail-lore">
                “{detail.lore}”
              </Text>
              {detail.effects.length > 0 && (
                <View style={styles.effectBox}>
                  <Text style={styles.effectTitle}>{t('shop_detail_effects')}</Text>
                  {detail.effects.map((line) => (
                    <Text key={line} style={styles.effectLine}>
                      • {line}
                    </Text>
                  ))}
                </View>
              )}
            </ScrollView>
            <View style={styles.sheetMsgSlot}>
              {message && (
                <Text testID="shop-message" accessibilityLiveRegion="polite" style={[styles.message, message.ok ? styles.messageOk : styles.messageFail]}>
                  {message.text}
                </Text>
              )}
            </View>
            <View style={styles.sheetActions}>
              <BuyButton testID={`buy-detail-${detail.key}`} style={[styles.buyBig, detail.blocked ? styles.buyOff : null]} onPress={detail.buy} disabled={!!detail.blocked}>
                {detail.blocked ? (
                  <Text style={styles.buyBigLabel}>{detail.blocked}</Text>
                ) : fx?.key === detail.key && fx.ok ? (
                  <Text style={[styles.buyBigLabel, styles.buyDone]}>{`✓ ${t(detail.mode === 'sell' ? 'shop_done_sell' : 'shop_done')}`}</Text>
                ) : (
                  <View style={styles.priceInline}>
                    <Text style={[styles.buyBigLabel, !detail.canAfford && styles.short]}>{t(detail.mode === 'sell' ? 'shop_sell' : 'shop_buy')} · </Text>
                    <PriceTag currency={detail.currency} price={detail.price} red={!detail.canAfford} big plus={detail.mode === 'sell'} />
                    {detail.oldPrice !== undefined && <Text style={styles.oldPrice}> {detail.oldPrice}</Text>}
                  </View>
                )}
              </BuyButton>
              {detail.bulk && (
                <BuyButton testID={`sell-all-${detail.key}`} style={styles.sellAll} onPress={detail.bulk.sell}>
                  <View style={styles.priceInline}>
                    <Text style={styles.buyBigLabel}>{t('shop_sell_all')} · </Text>
                    <PriceTag currency="coin" price={detail.bulk.total} big plus />
                  </View>
                </BuyButton>
              )}
              {detail.alt && !detail.blocked && (
                <BuyButton testID={`buy-detail-gem-${detail.key}`} style={styles.buyGem} onPress={detail.alt.buy}>
                  <View style={styles.priceInline}>
                    <Text style={[styles.buyBigLabel, !detail.alt.canAfford && styles.short]}>{t('shop_buy')} · </Text>
                    <PriceTag currency="gem" price={detail.alt.price} red={!detail.alt.canAfford} big />
                  </View>
                </BuyButton>
              )}
              <Pressable testID="shop-detail-close" accessibilityRole="button" onPress={closeDetail} style={styles.backBtn}>
                <Text style={styles.backLabel}>{t('shop_detail_back')}</Text>
              </Pressable>
            </View>
          </PurchaseShell>
        </View>
      )}
    </View>
  );
}

const TAB_KEY: Record<ShopCategory, string> = { items: 'shop_cat_items', weapons: 'shop_cat_weapons', bags: 'shop_bags', armors: 'shop_armors', sell: 'shop_cat_sell', premium: 'shop_cat_premium' };
const tabKey = (c: ShopCategory) => TAB_KEY[c];
const EVENT_KEY = { sale: 'shop_ev_sale', full_shelves: 'shop_ev_full', gear_fair: 'shop_ev_gear' } as const;

/** Preço com o ícone da moeda: Meme Coins ("12 MC") ou Diamond Meme (número + diamante). */
function PriceTag({ currency, price, red, big, plus }: { currency: Currency; price: number; red?: boolean; big?: boolean; plus?: boolean }) {
  const label = `${plus ? '+' : ''}${currency === 'gem' ? String(price) : `${price} ${CURRENCY_ABBR}`}`;
  return (
    <View style={styles.priceInline}>
      <GameIcon name={currency === 'gem' ? 'gem' : 'coin'} size={big ? 18 : 15} />
      <Text style={[big ? styles.priceBig : styles.priceText, red && styles.short]}>{label}</Text>
    </View>
  );
}

/** Cartão do produto, como na vitrine: etiqueta com o nome, a arte na moldura da raridade, o preço e o botão. Tocar na arte abre a ficha. */

/**
 * Entrada dos cartões ao abrir a loja ou trocar de aba: sobem e aparecem em sequência.
 * No MODO LEVE vira só um fade curto e, com REDUZIR TREMOR E CLARÃO, o cartão já aparece parado.
 */
function CardEnter({ index, children }: { index: number; children: React.ReactNode }) {
  const o = worldJuiceOpts();
  const off = o.reduce;
  const v = useRef(new Animated.Value(off ? 1 : 0)).current;
  useEffect(() => {
    if (off) return;
    const delay = o.light ? 0 : Math.min(index, 11) * 35;
    const a = Animated.timing(v, { toValue: 1, duration: o.light ? 90 : 220, delay, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const rise = o.light ? 0 : 14;
  return (
    <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** Dá um pulinho no preço quando ele muda de "dá pra pagar" para "falta moeda" (ou o contrário). */
function PricePulse({ flag, children }: { flag: boolean; children: React.ReactNode }) {
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const o = worldJuiceOpts();
    if (o.reduce) return;
    const k = o.light ? 1.08 : 1.22;
    Animated.sequence([
      Animated.timing(s, { toValue: k, duration: 90, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(s, { toValue: 1, duration: o.light ? 80 : 160, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  }, [flag, s]);
  return <Animated.View style={{ transform: [{ scale: s }] }}>{children}</Animated.View>;
}

function ShopCard({ v, fx, onOpen, width }: { v: ProductView; fx: { key: string; ok: boolean; seq: number } | null; onOpen: (key: string) => void; width?: number }) {
  const small = width !== undefined;
  const { t } = useI18n();
  const color = RARITY_COLOR[v.rarity];
  const done = fx?.key === v.key && fx.ok;
  return (
    <PurchaseShell id={v.key} fx={fx} style={[styles.card, v.ribbon ? styles.cardFlash : null, v.blocked ? styles.cardOff : null, small ? { width, padding: 4, gap: 4 } : null]} testID={`card-${v.key}`}>
      <Pressable testID={`row-${v.key}`} accessibilityRole="button" accessibilityLabel={`${v.name}, ${t(rarityKey(v.rarity))}`} onPress={() => onOpen(v.key)} style={styles.cardTop}>
        <View style={[styles.nameTab, small && styles.nameTabSmall]}>
          <Text numberOfLines={2} style={[styles.cardName, { color }]}>
            {v.name}
          </Text>
        </View>
        <View style={[styles.art, small && styles.artSmall, { borderColor: color }, v.rarity === 'secret' && { backgroundColor: rarityBg('secret', 'transparent') }]}>
          {v.image(small ? 44 : 54)}
          {v.owned !== null && v.owned > 0 && (
            <View style={styles.ownedBadge}>
              <Text style={styles.ownedText}>×{v.owned}</Text>
            </View>
          )}
          {v.ribbon && (
            <View style={styles.ribbon}>
              <Text style={styles.ribbonText}>{v.ribbon}</Text>
            </View>
          )}
        </View>
      </Pressable>
      <View style={styles.cardPrice}>
        <PricePulse flag={v.canAfford}>
          <PriceTag currency={v.currency} price={v.price} red={!v.canAfford && !v.blocked} plus={v.mode === 'sell'} />
        </PricePulse>
        {v.oldPrice !== undefined && !v.blocked && <Text style={styles.oldPrice}>{v.oldPrice}</Text>}
      </View>
      <BuyButton testID={`buy-${v.key}`} style={[styles.buyBtn, small && styles.buyBtnSmall, v.mode === 'sell' ? styles.sellBtn : null, v.blocked ? styles.buyOff : null, done ? styles.buyBtnDone : null]} onPress={v.buy} disabled={!!v.blocked}>
        <Text numberOfLines={2} style={[styles.buyLabel, small && { textAlign: 'center', letterSpacing: 0 }, v.blocked ? styles.buyLabelOff : null]}>{v.blocked ?? (done ? `✓ ${t(v.mode === 'sell' ? 'shop_done_sell' : 'shop_done')}` : t(v.mode === 'sell' ? 'shop_sell' : 'shop_buy'))}</Text>
      </BuyButton>
    </PurchaseShell>
  );
}

const WOOD = '#8a4f22';
const WOOD_DARK = '#3d2412';
const WOOD_LIGHT = '#e0a458';

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(24,8,12,0.96)', paddingTop: 14, paddingBottom: 12, alignItems: 'center', gap: 8 },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, paddingTop: 2 },
  bagPill: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 2, borderColor: WOOD_LIGHT, backgroundColor: WOOD_DARK, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, minWidth: 74 },
  bagText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  signWrap: { flex: 1, alignItems: 'center', maxWidth: 280 },
  ropes: { flexDirection: 'row', justifyContent: 'space-between', width: '70%', height: 10 },
  rope: { width: 3, height: 10, backgroundColor: '#c9a46a' },
  sign: { backgroundColor: WOOD, borderWidth: 3, borderColor: '#5a2f0f', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, width: '100%', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 4, shadowOffset: { width: 0, height: 3 } },
  signTextSmall: { fontSize: 14, letterSpacing: 1, textAlign: 'center' },
  signText: { color: '#ffe8bf', fontWeight: '900', fontSize: 20, letterSpacing: 2, textShadowColor: '#3b1c06', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  wallets: { gap: 4, alignItems: 'flex-end' },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(0,0,0,0.45)', borderWidth: 2, borderColor: '#FFD700', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, minWidth: 92, justifyContent: 'flex-start' },
  walletText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  tabsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tabs: { gap: 6, paddingHorizontal: 2, alignItems: 'center' },
  arrow: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: WOOD_LIGHT, backgroundColor: '#b8312a', alignItems: 'center', justifyContent: 'center' },
  arrowText: { color: '#fff', fontWeight: '900', fontSize: 20, lineHeight: 22 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 2, borderColor: '#5a2f0f', backgroundColor: WOOD_DARK, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  tabOn: { backgroundColor: WOOD, borderColor: WOOD_LIGHT },
  tabText: { color: '#d9c3a0', fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  tabTextOn: { color: '#fff' },
  renew: { color: '#d9c3a0', fontSize: 11, fontWeight: '700' },
  cycleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 2 },
  cycle: { color: '#ffe8bf', fontSize: 11, opacity: 0.85, flexShrink: 1 },
  cycleNight: { color: '#9fb8ff' },
  flashTimer: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  flashTitle: { color: '#ff9f43', fontWeight: '800', fontSize: 11, letterSpacing: 1 },
  // folga nas laterais: o pulinho e o tremor da compra não são cortados pela grade
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingHorizontal: 8, paddingVertical: 6 },
  section: { width: '100%', color: WOOD_LIGHT, fontWeight: '900', fontSize: 11, letterSpacing: 2, marginTop: 6 },
  card: { width: 108, backgroundColor: 'rgba(60,24,24,0.85)', borderWidth: 2, borderColor: '#a8672f', borderRadius: 14, padding: 6, gap: 6, alignItems: 'center' },
  cardFlash: { borderColor: '#ff9f43', backgroundColor: 'rgba(90,40,10,0.85)' },
  cardOff: { opacity: 0.7 },
  cardTop: { width: '100%', gap: 6, alignItems: 'center' },
  nameTab: { width: '100%', backgroundColor: WOOD_DARK, borderWidth: 2, borderColor: WOOD_LIGHT, borderRadius: 8, paddingVertical: 3, paddingHorizontal: 4, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  cardName: { fontWeight: '800', fontSize: 11, textAlign: 'center', lineHeight: 13 },
  art: { width: 80, height: 80, borderWidth: 2, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.07)', alignItems: 'center', justifyContent: 'center' },
  ownedBadge: { position: 'absolute', right: -4, bottom: -4, backgroundColor: '#000', borderColor: '#fff', borderWidth: 1, borderRadius: 8, paddingHorizontal: 4 },
  ownedText: { color: '#fff', fontWeight: '800', fontSize: 10 },
  ribbon: { position: 'absolute', left: -6, top: -6, backgroundColor: '#ff7a1a', borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 },
  ribbonText: { color: '#fff', fontWeight: '900', fontSize: 10 },
  cardPrice: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 20 },
  priceInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priceText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  priceBig: { color: '#FFD700', fontWeight: '800', fontSize: 14 },
  short: { color: '#ff6b5e' },
  oldPrice: { color: '#fff', opacity: 0.5, fontSize: 10, textDecorationLine: 'line-through' },
  buyBtn: { backgroundColor: '#c8452e', borderWidth: 2, borderColor: WOOD_LIGHT, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 12, minWidth: 90 },
  buyBtnDone: { backgroundColor: '#2f8f4a' },
  sellBtn: { backgroundColor: '#2f7d4a' },
  eventPill: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', borderWidth: 2, borderColor: '#ffd23f', backgroundColor: 'rgba(120,70,0,0.55)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3 },
  eventText: { color: '#ffe9a0', fontWeight: '900', fontSize: 11, letterSpacing: 0.5 },
  empty: { width: '100%', color: '#d9c3a0', textAlign: 'center', fontWeight: '700', fontSize: 13, paddingVertical: 24, paddingHorizontal: 16 },
  buyOff: { backgroundColor: '#3a3a44', borderColor: '#666' },
  buyLabel: { color: '#fff', fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  buyLabelOff: { opacity: 0.8 },
  buyDone: { color: '#9dff9d' },
  closeText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  nameTabSmall: { minHeight: 32, paddingVertical: 2, paddingHorizontal: 2 },
  artSmall: { width: 64, height: 64 },
  buyBtnSmall: { minWidth: 0, alignSelf: 'stretch', paddingHorizontal: 4, paddingVertical: 7, alignItems: 'center' },
  messageFloat: { position: 'absolute', left: 12, right: 12, alignItems: 'center' },
  messagePill: { backgroundColor: 'rgba(0,0,0,0.88)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, overflow: 'hidden' },
  messageSlot: { minHeight: 38, justifyContent: 'center', width: 340, maxWidth: '100%' },
  message: { textAlign: 'center', fontWeight: '700', fontSize: 13 },
  messageOk: { color: '#9dff9d' },
  messageFail: { color: '#ff8a80' },
  sheetRoot: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 12 },
  sheet: { width: 360, maxWidth: '100%', maxHeight: '100%', backgroundColor: '#1d0d10', borderWidth: 2, borderRadius: 14, padding: 14, gap: 10 },
  sheetTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  sheetImgBox: { width: 92, height: 92, borderWidth: 2, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' },
  sheetHead: { flex: 1, gap: 4 },
  sheetName: { fontWeight: '800', fontSize: 18 },
  rarityPill: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1 },
  rarityPillText: { fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  sheetMeta: { color: '#fff', opacity: 0.6, fontSize: 11 },
  sheetBody: { flexGrow: 0, maxHeight: 220 },
  lore: { color: '#f3e6c4', fontSize: 13, lineHeight: 18, fontStyle: 'italic' },
  effectBox: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 8, padding: 8, gap: 3 },
  effectTitle: { color: '#FFD700', fontWeight: '800', fontSize: 10, letterSpacing: 1 },
  effectLine: { color: '#fff', fontSize: 12 },
  sheetMsgSlot: { minHeight: 34, justifyContent: 'center' },
  sheetActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'center' },
  buyGem: { borderWidth: 2, borderColor: '#7fd6ff', backgroundColor: '#1f5f86', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, minWidth: 150, alignItems: 'center' },
  sellAll: { borderWidth: 2, borderColor: '#8fe3a8', backgroundColor: '#2f7d4a', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, minWidth: 150, alignItems: 'center' },
  buyBig: { borderWidth: 2, borderColor: WOOD_LIGHT, backgroundColor: '#c8452e', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, minWidth: 190, alignItems: 'center' },
  buyBigLabel: { color: '#fff', fontWeight: '900', fontSize: 14, letterSpacing: 1 },
  backBtn: { paddingHorizontal: 14, paddingVertical: 10 },
  backLabel: { color: '#fff', opacity: 0.7, fontWeight: '700', fontSize: 13 },
});
