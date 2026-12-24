import React, { useCallback, useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { ArtBackdrop } from '@/game/menu/ArtBackdrop';
import { SCREEN_SCENE } from '@/game/menu/sceneArt';
import { MenuButton } from '@/game/menu/MenuButton';
import { HoldToConfirm } from '@/game/ui/HoldToConfirm';
import { DEFAULT_CHARACTER_ID, STORY_CHARACTERS } from '@/game/story/characters';
import { buyFighter, useRoster, useRosterEarned } from '@/game/state/rosterState';
import { fighterPrice } from '@/game/state/rosterPricing';
import { CharacterInfoPanel } from '@/game/menu/CharacterInfoPanel';
import { DifficultyPicker } from '@/game/menu/DifficultyPicker';
import { DIFFICULTY_PARAMS, type Difficulty } from '@/game/state/difficulty';
import { createWorld, deleteSlot, listSlots, startSession, summarize, updateWorld, type SaveData } from '@/game/state/saveState';
import { FighterSelect } from '@/game/versus/FighterSelect';
import { getFighterRegistry } from '@/game/versus/fighterRegistry';
import type { CharacterKey } from '@/game/battle/Fighter';
import { buyWorldSlot, useAccount } from '@/game/account/accountState';
import { nextSlotPrice, slotTotal } from '@/game/account/accountCore';
import { formatPlayTime } from '@/game/state/session';
import { useI18n } from '@/game/i18n/i18n';

function formatDate(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Os personagens da história na grade de seleção (mesmos retratos e barras do Versus), na ordem de STORY_CHARACTERS. */
function storyEntries() {
  const all = getFighterRegistry();
  return Object.keys(STORY_CHARACTERS).map((id) => all.find((e) => e.key === id)).filter((e): e is NonNullable<typeof e> => !!e);
}

/** Lista de mundos da história, com criação, edição (nome e dificuldade) e exclusão por HoldToConfirm. */
export function SaveSlotsScreen() {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const account = useAccount();
  const visible = slotTotal(account);
  const price = nextSlotPrice(account);
  const [buyStep, setBuyStep] = useState<'idle' | 'confirm'>('idle');
  const [buyMsg, setBuyMsg] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [slots, setSlots] = useState<(SaveData | null)[] | null>(null);
  const [creating, setCreating] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [characterId, setCharacterId] = useState(DEFAULT_CHARACTER_ID);
  // O desbloqueio é o MESMO do Versus (rosterState): liberar na história, depois comprar com diamantes. Comprado vale nos dois modos.
  const unlockedCharacters: string[] = useRoster();
  const earnedCharacters: string[] = useRosterEarned();
  const [editing, setEditing] = useState<number | null>(null);
  const [tab, setTab] = useState<'general' | 'char'>('general');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    setSlots(await listSlots(visible));
  }, [visible]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const play = (i: number, data: SaveData) => {
    if (busy) return;
    startSession(i, data);
    router.push('/world');
  };

  const create = async (i: number) => {
    if (busy) return;
    setBusy(true);
    const data = await createWorld(i, name, difficulty, characterId);
    setBusy(false);
    if (!data) {
      setError(true);
      return;
    }
    setCreating(null);
    startSession(i, data);
    // A brand-new world starts with the tutorial (it has a SKIP button on every page).
    router.push({ pathname: '/tutorial', params: { next: 'world' } } as never);
  };

  const askBuy = () => {
    if (price === null) return;
    if (account.diamonds < price) {
      setBuyMsg(t('slots_buy_poor').replace('{missing}', String(price - account.diamonds)));
      return;
    }
    setBuyMsg(null);
    setBuyStep('confirm');
  };
  const doBuy = () => {
    const r = buyWorldSlot();
    setBuyStep('idle');
    setBuyMsg(r.ok ? t('slots_buy_done') : r.reason === 'max' ? t('slots_buy_max') : t('slots_buy_poor').replace('{missing}', String((price ?? 0) - account.diamonds)));
  };

  const remove = async (i: number) => {
    await deleteSlot(i);
    setEditing(null);
    refresh();
  };

  if (creating !== null && selecting) {
    const keys = unlockedCharacters as CharacterKey[];
    return (
      <ArtBackdrop scene={SCREEN_SCENE.slots} dim onBack={() => setSelecting(false)}>
        <FighterSelect
          mode="cpu"
          single
          title={t('char_select_title')}
          tagText={t('char_select_tag')}
          unlocked={keys}
          earned={earnedCharacters as CharacterKey[]}
          diamonds={account.diamonds}
          priceOf={fighterPrice}
          onBuy={(k) => buyFighter(k).ok}
          entries={storyEntries()}
          initialP1={characterId as CharacterKey}
          initialP2={characterId as CharacterKey}
          onDone={(k) => {
            setCharacterId(k);
            setSelecting(false);
          }}
          detail={(k, maxH) => <CharacterInfoPanel characterId={k} locked={!unlockedCharacters.includes(k)} maxHeight={maxH} />}
        />
      </ArtBackdrop>
    );
  }

  const wide = width >= 700;
  const firstEmpty = slots ? slots.findIndex((d) => !d) : -1;
  const closeForm = () => (setCreating(null), setEditing(null), setError(false));
  const openCreate = () => {
    setName('');
    setDifficulty('medium');
    setError(false);
    setTab('general');
    setCreating(firstEmpty);
  };
  const openEdit = (i: number, data: SaveData) => {
    setName(data.name);
    setDifficulty(data.difficulty);
    setError(false);
    setTab('general');
    setEditing(i);
  };
  const saveEdit = async (i: number) => {
    if (busy) return;
    setBusy(true);
    const ok = await updateWorld(i, name, difficulty);
    setBusy(false);
    if (!ok) return setError(true);
    closeForm();
    refresh();
  };
  // Capa inicial: o retrato do personagem (não finge ser captura do jogo).
  const cover = (id: string | undefined, big?: boolean) => {
    const entry = storyEntries().find((e) => e.key === (id ?? DEFAULT_CHARACTER_ID));
    return <View style={big ? styles.coverBig : styles.cover}>{entry && <Image source={entry.avatar} style={styles.coverImg} resizeMode="contain" />}</View>;
  };

  if (creating !== null || editing !== null) {
    const isNew = creating !== null;
    const i = editing;
    const data = editing !== null ? slots?.[editing] : null;
    const charId = isNew ? characterId : data?.characterId ?? DEFAULT_CHARACTER_ID;
    const chosen = storyEntries().find((e) => e.key === charId);
    return (
      <ArtBackdrop scene={SCREEN_SCENE.slots} dim onBack={closeForm}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.page}>
          <Text style={styles.header}>{t(isNew ? 'slots_new_title' : 'worlds_edit_title')}</Text>
          <ScrollView style={styles.scroll} contentContainerStyle={[styles.form, wide && styles.formWide]} keyboardShouldPersistTaps="handled">
            <View style={[styles.side, wide && { width: 240 }]}>
              {cover(charId, true)}
              <MenuButton label={t(isNew ? 'slots_create' : 'worlds_save')} onPress={() => (isNew ? create(creating!) : saveEdit(editing!))} disabled={busy || (isNew && !unlockedCharacters.includes(characterId))} />
              {error && <Text style={styles.error}>{t('save_fail')}</Text>}
              {i !== null && (
                <>
                  <HoldToConfirm testID={`slot-delete-${i}`} label={t('slots_hold_delete')} holdingLabel={t('slots_hold_going')} onConfirm={() => remove(i)} />
                  <Text style={styles.holdHint}>{t('slots_hold_hint')}</Text>
                </>
              )}
            </View>
            <View style={[styles.panel, wide && { flex: 1 }]}>
              {isNew && (
                <View style={styles.tabs}>
                  {(['general', 'char'] as const).map((k) => (
                    <Pressable key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} style={[styles.tab, tab === k && styles.tabOn]}>
                      <Text style={styles.tabText}>{t(`worlds_tab_${k}`)}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
              {tab === 'general' ? (
                <>
                  <Text style={styles.label}>{t('slots_world_name')}</Text>
                  <TextInput value={name} onChangeText={setName} maxLength={18} placeholder={t('slots_name_placeholder')} placeholderTextColor="rgba(255,255,255,0.4)" style={styles.input} />
                  <Text style={styles.label}>{t('worlds_mode')}</Text>
                  <Text style={styles.mode}>{t('worlds_mode_story')}</Text>
                  <Text style={styles.label}>{t('difficulty_title')}</Text>
                  <DifficultyPicker value={difficulty} onChange={setDifficulty} />
                </>
              ) : (
                <>
                  <Pressable onPress={() => setSelecting(true)} testID="select-character-btn" accessibilityRole="button" style={styles.selectBtn}>
                    {chosen && <Image source={chosen.avatar} style={styles.selectImg} resizeMode="contain" testID="select-character-img" />}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.selectLabel}>{t('char_select_btn')}</Text>
                      <Text style={styles.selectName} testID="select-character-name" numberOfLines={1}>{STORY_CHARACTERS[characterId]?.name ?? characterId}</Text>
                    </View>
                    <Text style={styles.selectArrow}>{'>'}</Text>
                  </Pressable>
                  <View style={styles.charPanel}>
                    <CharacterInfoPanel characterId={characterId} locked={!unlockedCharacters.includes(characterId)} maxHeight={300} />
                  </View>
                </>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ArtBackdrop>
    );
  }

  return (
    <ArtBackdrop scene={SCREEN_SCENE.slots} dim onBack={() => router.back()}>
      <View style={styles.page}>
        <Text style={styles.header}>{t('worlds_title')}</Text>
        <Text style={styles.diamonds} testID="slots-diamonds">{t('slots_diamonds').replace('{n}', String(account.diamonds))}</Text>
        <MenuButton compact label={t('worlds_new')} onPress={openCreate} disabled={firstEmpty < 0} />
        {slots !== null && firstEmpty < 0 && <Text style={styles.buyMsg}>{t('worlds_full')}</Text>}
        <ScrollView style={styles.scroll} contentContainerStyle={styles.list} testID="slots-scroll">
          {slots === null && <Text style={styles.info}>...</Text>}
          {slots?.map((data, i) =>
            data ? (
              <View key={i} style={styles.item}>
                <Pressable onPress={() => play(i, data)} testID={`slot-play-${i}`} accessibilityRole="button" accessibilityLabel={`${t('slots_play')} ${data.name}`} style={styles.itemMain}>
                  {cover(data.characterId)}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.worldName} numberOfLines={1}>{data.name}</Text>
                    <Text style={[styles.info, { color: DIFFICULTY_PARAMS[data.difficulty].color }]}>{t('worlds_mode_story')}, {t(`difficulty_${data.difficulty}`)}</Text>
                    <Text style={styles.info}>{t('slots_played')}: {formatPlayTime(data.playTimeMs)}   {t('slots_last_save')}: {formatDate(data.savedAt)}</Text>
                    <Text style={styles.info}>{t('slots_missions')}: {summarize(data).missionsDone}/{summarize(data).missionsTotal}   {t('slots_coins')}: {summarize(data).coins}</Text>
                  </View>
                </Pressable>
                <Pressable onPress={() => openEdit(i, data)} testID={`slot-edit-${i}`} accessibilityRole="button" style={styles.editBtn}>
                  <Text style={styles.tabText}>{t('worlds_edit')}</Text>
                </Pressable>
              </View>
            ) : null
          )}
          {price !== null ? (
            <View style={styles.buyCard} testID="slot-buy-card">
              <Text style={styles.info}>{t('slots_buy_hint')}</Text>
              {buyStep === 'confirm' ? (
                <>
                  <Text style={styles.confirmText}>{t('slots_buy_confirm').replace('{price}', String(price))}</Text>
                  <MenuButton compact fit label={t('slots_buy_yes')} onPress={doBuy} />
                  <MenuButton compact fit variant="ghost" label={t('exit_cancel')} onPress={() => setBuyStep('idle')} />
                </>
              ) : (
                <MenuButton compact fit label={t('slots_buy_button').replace('{price}', String(price))} onPress={askBuy} />
              )}
              {buyMsg && <Text style={styles.buyMsg} testID="slot-buy-msg">{buyMsg}</Text>}
            </View>
          ) : (
            <Text style={styles.buyMsg}>{t('slots_buy_max')}</Text>
          )}
        </ScrollView>
      </View>
    </ArtBackdrop>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center', alignItems: 'center', paddingHorizontal: 12 },
  header: { alignSelf: 'stretch', textAlign: 'center', color: '#FFD700', fontSize: 20, fontWeight: '900', paddingVertical: 8, marginBottom: 6, backgroundColor: 'rgba(10,10,18,0.85)', borderBottomWidth: 3, borderColor: '#FFD700' },
  scroll: { alignSelf: 'stretch', marginTop: 8 },
  list: { gap: 8, paddingBottom: 16 },
  item: { flexDirection: 'row', alignItems: 'stretch', backgroundColor: 'rgba(10,10,18,0.82)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)' },
  itemMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8 },
  cover: { width: 88, height: 60, backgroundColor: '#24344d', alignItems: 'center', justifyContent: 'center' },
  coverBig: { width: '100%', height: 130, backgroundColor: '#24344d', alignItems: 'center', justifyContent: 'center' },
  coverImg: { width: '80%', height: '90%' },
  worldName: { color: '#fff', fontWeight: '800', fontSize: 16 },
  info: { color: '#d0d4e0', fontSize: 11 },
  editBtn: { minWidth: 64, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', borderLeftWidth: 2, borderColor: 'rgba(255,255,255,0.35)' },
  buyCard: { alignItems: 'center', gap: 6, padding: 10, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(159,232,255,0.6)' },
  form: { gap: 12, paddingBottom: 20 },
  formWide: { flexDirection: 'row', alignItems: 'flex-start' },
  side: { gap: 10, alignItems: 'center' },
  panel: { padding: 12, gap: 8, alignItems: 'center', backgroundColor: 'rgba(10,10,18,0.82)' },
  tabs: { flexDirection: 'row', alignSelf: 'stretch' },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderColor: 'transparent' },
  tabOn: { borderColor: '#FFD700' },
  tabText: { color: '#fff', fontWeight: '800' },
  label: { color: '#fff', fontSize: 12, marginTop: 4 },
  mode: { color: '#FFD700', fontWeight: '800' },
  input: { width: '100%', maxWidth: 300, borderWidth: 2, borderColor: '#FFD700', paddingHorizontal: 12, paddingVertical: 8, color: '#fff', fontSize: 16, textAlign: 'center' },
  selectBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, width: 300, borderWidth: 2, borderColor: '#FFD700', borderRadius: 12, padding: 8, backgroundColor: 'rgba(10,10,18,0.7)' },
  selectImg: { width: 56, height: 56, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.08)' },
  selectLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  selectName: { color: '#FFD700', fontSize: 18, fontWeight: '900' },
  selectArrow: { color: '#FFD700', fontSize: 22, fontWeight: '900', paddingHorizontal: 6 },
  diamonds: { color: '#9fe8ff', fontWeight: '800', fontSize: 13, marginBottom: 8, textAlign: 'center' },
  buyMsg: { color: '#9fe8ff', fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 6 },
  charPanel: { width: '100%', maxWidth: 560, alignSelf: 'center', marginTop: 8, padding: 10, borderRadius: 12, backgroundColor: 'rgba(8,10,28,0.72)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  holdHint: { color: 'rgba(255,255,255,0.55)', fontSize: 9, lineHeight: 12, textAlign: 'center' },
  confirmText: { color: '#ffb199', fontSize: 12, fontWeight: '700' },
  error: { color: '#ff8a65', marginTop: 8, fontWeight: '700' },
});
