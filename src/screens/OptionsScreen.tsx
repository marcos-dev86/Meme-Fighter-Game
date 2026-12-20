import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArtBackdrop } from '@/game/menu/ArtBackdrop';
import { SCREEN_SCENE } from '@/game/menu/sceneArt';
import { nextComboPreset } from '@/game/juicy/comboManager';
import { MenuButton } from '@/game/menu/MenuButton';
import { Slider } from '@/game/menu/Slider';
import { SwitchRow } from '@/game/ui/ToggleSwitch';
import { useI18n, setLang } from '@/game/i18n/i18n';
import { noteStat } from '@/game/account/accountState';
import { LANGUAGE_NAMES, type Lang } from '@/game/i18n/translations';
import {
  AUTOSAVE_INTERVALS,
  setAutoSave,
  setAutoSaveSeconds,
  setAmbientVolume,
  setHaptics,
  setTips,
  setLightMode, setReduceFx, setFightTutorial, setComboPreset, setWeatherParticles, setWaveAnimation, setNightDarkening,
  setShortCutscenes,
  setShowPerf,
  setMusicVolume,
  setSfxVolume,
  useSettings,
} from '@/game/state/settingsState';
import { playSfx } from '@/game/audio/audioManager';
import { haptic } from '@/game/audio/haptics';
import { CUTSCENES } from '@/game/story/cutscenes';
import { useSeenCutscenes } from '@/game/story/cutsceneState';

const LANGS: Lang[] = ['pt', 'en', 'es', 'fr', 'ja'];

type Page = 'hub' | 'sound' | 'game' | 'controls' | 'language' | 'cutscenes';

/**
 * Options are split into small pages (SONS / JOGO / CONTROLES / IDIOMA) so no
 * single screen gets crowded. Back goes to the hub first, then out.
 */
export function OptionsScreen() {
  const { lang, t } = useI18n();
  const settings = useSettings();
  const [page, setPage] = useState<Page>('hub');
  const seenCutscenes = useSeenCutscenes();

  const onBack = () => {
    if (page === 'hub') router.back();
    else setPage('hub');
  };

  const title =
    page === 'sound' ? t('opt_cat_sound') : page === 'game' ? t('opt_cat_game') : page === 'controls' ? t('opt_cat_controls') : page === 'language' ? t('options_language') : page === 'cutscenes' ? t('opt_cat_cutscenes') : t('options_title');

  return (
    <ArtBackdrop scene={SCREEN_SCENE.options} rail onBack={onBack}>
      <Text style={styles.title}>{title}</Text>

      {page === 'hub' && (
        <View style={styles.hub}>
          <MenuButton fit compact label={t('opt_cat_sound')} onPress={() => setPage('sound')} />
          <MenuButton fit compact label={t('opt_cat_game')} onPress={() => setPage('game')} />
          <MenuButton fit compact label={t('opt_cat_controls')} onPress={() => setPage('controls')} />
          <MenuButton fit compact label={t('options_language')} onPress={() => setPage('language')} />
          <MenuButton fit compact label={t('opt_cat_cutscenes')} onPress={() => setPage('cutscenes')} />
        </View>
      )}

      {page !== 'hub' && (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.panel} showsVerticalScrollIndicator>
      {page === 'sound' && (
        <View style={styles.col}>
          <Slider label={t('opt_music')} value={settings.musicVolume} onChange={setMusicVolume} />
          <Slider label={t('opt_ambient')} value={settings.ambientVolume} onChange={setAmbientVolume} />
          <Slider label={t('opt_sfx')} value={settings.sfxVolume} onChange={setSfxVolume} onRelease={() => playSfx('hit_flesh', { minGapMs: 0 })} />
        </View>
      )}

      {page === 'game' && (
        <View style={styles.col}>
          <SwitchRow testID="opt-autosave" label={t('options_autosave')} note={t('options_autosave_note')} value={settings.autoSave} onValueChange={setAutoSave} />
          {settings.autoSave && (
            <View style={styles.row}>
              <Text style={styles.sublabel}>{t('options_autosave_every')}</Text>
              {AUTOSAVE_INTERVALS.map((sec) => (
                <Pressable key={sec} onPress={() => setAutoSaveSeconds(sec)} style={[styles.chip, settings.autoSaveSeconds === sec && styles.chipActive]}>
                  <Text style={[styles.chipText, settings.autoSaveSeconds === sec && styles.chipTextActive]}>{sec}s</Text>
                </Pressable>
              ))}
            </View>
          )}
          <SwitchRow testID="opt-tips" label={t('opt_tips')} note={t('opt_tips_note')} value={settings.tips} onValueChange={setTips} />
          <SwitchRow testID="opt-light-mode" label={t('opt_light_mode')} note={t('opt_light_mode_note')} value={settings.lightMode} onValueChange={setLightMode} />
          <SwitchRow testID="opt-reduce-fx" label={t('opt_reduce_fx')} note={t('opt_reduce_fx_note')} value={settings.reduceFx} onValueChange={setReduceFx} />
          <SwitchRow testID="opt-fight-tutorial" label={t('opt_fight_tutorial')} note={t('opt_fight_tutorial_note')} value={settings.fightTutorial} onValueChange={setFightTutorial} />
          <View style={styles.rowBetween}>
            <View style={styles.rowText}>
              <Text style={styles.label}>{t('opt_combo_fx')}</Text>
              <Text style={styles.note}>{t('opt_combo_fx_note')}</Text>
            </View>
            <MenuButton compact label={settings.comboPreset === 0 ? t('opt_off') : t(`combo_preset_${settings.comboPreset}`)} variant={settings.comboPreset === 0 ? 'ghost' : 'primary'} onPress={() => setComboPreset(nextComboPreset(settings.comboPreset))} />
          </View>
          <SwitchRow testID="opt-weather" label={t('opt_weather_particles')} note={t('opt_weather_particles_note')} value={settings.weatherParticles} onValueChange={setWeatherParticles} />
          <SwitchRow testID="opt-wave" label={t('opt_wave_anim')} note={t('opt_wave_anim_note')} value={settings.waveAnimation} onValueChange={setWaveAnimation} />
          <SwitchRow testID="opt-night" label={t('opt_night_dark')} note={t('opt_night_dark_note')} value={settings.nightDarkening} onValueChange={setNightDarkening} />
          <SwitchRow testID="opt-short-cutscenes" label={t('opt_short_cutscenes')} note={t('opt_short_cutscenes_note')} value={settings.shortCutscenes} onValueChange={setShortCutscenes} />
          <SwitchRow testID="opt-perf" label={t('opt_perf_meter')} note={t('opt_perf_meter_note')} value={settings.showPerf} onValueChange={setShowPerf} />
        </View>
      )}

      {page === 'controls' && (
        <View style={styles.col}>
          <MenuButton label={t('options_edit_controls')} variant="ghost" onPress={() => router.push('/controls-edit' as never)} />
          <SwitchRow
            testID="opt-haptics"
            label={t('opt_haptics')}
            note={t('opt_haptics_note')}
            value={settings.haptics}
            onValueChange={(next) => {
              setHaptics(next);
              if (next) haptic('medium');
            }}
          />
        </View>
      )}

      {page === 'cutscenes' && (
        <View style={styles.col}>
          <ScrollView style={styles.csList} contentContainerStyle={styles.csListContent}>
            {CUTSCENES.filter((c) => !c.short && seenCutscenes.includes(c.id)).map((c) => (
              <MenuButton key={c.id} label={c.title} variant="ghost" onPress={() => router.push(`/cutscene?id=${c.id}&replay=1` as never)} />
            ))}
          </ScrollView>
          <Text style={styles.note}>{seenCutscenes.length ? t('cutscenes_note') : t('cutscenes_none')}</Text>
        </View>
      )}

      {page === 'language' && (
        <View style={styles.col}>
          <View style={styles.langGrid}>
            {LANGS.map((l) => (
              <Pressable key={l} onPress={() => { if (l !== lang) noteStat('lang_changes'); setLang(l); }} style={[styles.chip, lang === l && styles.chipActive]}>
                <Text style={[styles.chipText, lang === l && styles.chipTextActive]}>{LANGUAGE_NAMES[l]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
        </ScrollView>
      )}
    </ArtBackdrop>
  );
}

const styles = StyleSheet.create({
  title: { color: '#FFD700', fontWeight: '800', fontSize: 20, letterSpacing: 1, marginBottom: 12 },
  hub: { gap: 8, width: 260 },
  scroll: { flex: 1, alignSelf: 'stretch' },
  // painel escuro atrás das páginas de ajustes: o texto continua legível sobre a arte clara, e a rolagem não passa por baixo do VOLTAR
  panel: { backgroundColor: 'rgba(6,8,24,0.8)', borderRadius: 14, padding: 14, paddingBottom: 24, gap: 12, alignItems: 'flex-start' },
  col: { alignItems: 'flex-start', gap: 14, width: '100%', maxWidth: 400 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: 14, width: '100%' },
  rowText: { flex: 1, gap: 2 },
  csList: { maxHeight: 210 },
  csListContent: { alignItems: 'center', gap: 10 },
  sublabel: { color: '#fff', fontWeight: '700', fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  label: { color: '#FFD700', fontWeight: '700', fontSize: 15 },
  note: { color: '#fff', opacity: 0.72, fontSize: 11, lineHeight: 14 },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: 340 },
  chip: {
    borderWidth: 2,
    borderColor: 'rgba(255,215,0,0.4)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(10,10,18,0.5)',
  },
  chipActive: { borderColor: '#FFD700', backgroundColor: 'rgba(255,215,0,0.22)' },
  chipText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#FFD700' },
});
