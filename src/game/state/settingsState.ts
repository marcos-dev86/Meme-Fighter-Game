import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Device-wide game settings (not per save): AUTO SAVE on/off and its
 * interval. Saved on the device so it survives restarts.
 */
export const AUTOSAVE_INTERVALS = [15, 30] as const;
export type AutosaveInterval = (typeof AUTOSAVE_INTERVALS)[number];

export interface Settings {
  autoSave: boolean;
  autoSaveSeconds: AutosaveInterval;
  /** Background music volume, 0..1. */
  musicVolume: number;
  /** Sound-effects volume, 0..1. */
  sfxVolume: number;
  /** Ambient sounds (rain, wind, waves), 0..1. */
  ambientVolume: number;
  /** "RESPOSTA TÁTIL": vibration on hits, chests and level-ups. */
  haptics: boolean;
  /** Contextual tips on first occurrence ("DICAS"). */
  tips: boolean;
  /** MODO LEVE: reduz os efeitos (menos chuva/neve, menos faíscas nas lutas), sem tirar nenhum. Bom para celulares lentos. */
  lightMode: boolean;
  /** Partículas do clima (chuva, neve, cinzas, relâmpago) no mundo e nas lutas. Desligar poupa o celular; o som do clima continua. */
  weatherParticles: boolean;
  /** Vai e vem das ondas na costa (animação contínua). Desligado, a espuma fica parada. */
  waveAnimation: boolean;
  /** Escurecimento da noite sobre o mundo. Desligado, a noite não escurece a tela (luzes e relógio continuam). */
  nightDarkening: boolean;
  /** CUTSCENES CURTAS: vídeos de 4–9 s ao escalar, ganhar no cassino, abrir baú e subir de nível. As de história não dependem disto. */
  shortCutscenes: boolean;
  /** Efeito do contador de combo na luta (1 a 12, ver juicy/comboManager.ts); 0 = sem contador. */
  comboPreset: number;
  /** REDUZIR TREMOR E CLARÃO (acessibilidade): sem tremor de tela, sem clarões brancos fortes, sem zoom e hit-stop. Independente do MODO LEVE. */
  reduceFx: boolean;
  /** DICAS DA PRIMEIRA LUTA: tutorial curto na luta livre e no treino. Desliga sozinho ao concluir ou pular; dá para religar em Opções. */
  fightTutorial: boolean;
  /** MEDIDOR DE DESEMPENHO: FPS e tempo de quadro no rodapé (perf/PerfMeter.tsx). Desligado de fábrica. */
  showPerf: boolean;
}

const KEY = 'meme_fighter_settings_v1';
let settings: Settings = { autoSave: true, autoSaveSeconds: 30, musicVolume: 0.7, sfxVolume: 0.8, ambientVolume: 0.6, haptics: true, tips: true, showPerf: false, lightMode: false, weatherParticles: true, waveAnimation: true, nightDarkening: true, shortCutscenes: true, comboPreset: 12, reduceFx: false, fightTutorial: true };
let loaded = false;
const listeners = new Set<() => void>();

function clamp01(v: unknown, fallback: number): number {
  return typeof v === 'number' && isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;
}

function notify() {
  listeners.forEach((fn) => fn());
}

async function loadOnce() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<Settings>;
      settings = {
        autoSave: d.autoSave !== false,
        autoSaveSeconds: d.autoSaveSeconds === 15 ? 15 : 30,
        musicVolume: clamp01(d.musicVolume, 0.7),
        sfxVolume: clamp01(d.sfxVolume, 0.8),
        ambientVolume: clamp01(d.ambientVolume, 0.6),
        haptics: d.haptics !== false,
        tips: d.tips !== false,
        shortCutscenes: d.shortCutscenes !== false,
        // saves antigos: quem tinha desligado as partículas do clima passa a usar o modo leve
        // saves antigos (antes destas opções): partículas/ondas/escurecimento ligados, como sempre foi
        lightMode: d.lightMode === true,
        weatherParticles: d.weatherParticles !== false,
        waveAnimation: d.waveAnimation !== false,
        nightDarkening: d.nightDarkening !== false,
        // saves antigos não têm a opção: entram com o efeito completo (preset 12)
        comboPreset: typeof d.comboPreset === 'number' && d.comboPreset >= 0 && d.comboPreset <= 12 ? Math.round(d.comboPreset) : 12,
        // saves antigos não têm a opção: entram com os efeitos como sempre foram
        reduceFx: d.reduceFx === true,
        // quem já tinha o arquivo de opções (jogador antigo) não recebe o tutorial sozinho; instalação nova sim
        fightTutorial: d.fightTutorial === true,
        showPerf: d.showPerf === true,
      };
      notify();
    }
  } catch {
    // keep defaults
  }
}

async function persist() {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // best-effort
  }
}

export function getSettings(): Settings {
  return settings;
}

export function setAutoSave(on: boolean) {
  settings = { ...settings, autoSave: on };
  notify();
  void persist();
}

export function setAutoSaveSeconds(s: AutosaveInterval) {
  settings = { ...settings, autoSaveSeconds: s };
  notify();
  void persist();
}

export function setMusicVolume(v: number) {
  settings = { ...settings, musicVolume: clamp01(v, 0.7) };
  notify();
  void persist();
}

export function setSfxVolume(v: number) {
  settings = { ...settings, sfxVolume: clamp01(v, 0.8) };
  notify();
  void persist();
}

export function setAmbientVolume(v: number) {
  settings = { ...settings, ambientVolume: clamp01(v, 0.6) };
  notify();
  void persist();
}

export function setHaptics(on: boolean) {
  settings = { ...settings, haptics: on };
  notify();
  void persist();
}

export function setLightMode(on: boolean) {
  settings = { ...settings, lightMode: on };
  notify();
  void persist();
}

export function setWeatherParticles(on: boolean) {
  settings = { ...settings, weatherParticles: on };
  notify();
  void persist();
}

export function setWaveAnimation(on: boolean) {
  settings = { ...settings, waveAnimation: on };
  notify();
  void persist();
}

export function setNightDarkening(on: boolean) {
  settings = { ...settings, nightDarkening: on };
  notify();
  void persist();
}

export function setShortCutscenes(on: boolean) {
  settings = { ...settings, shortCutscenes: on };
  notify();
  void persist();
}

export function setComboPreset(id: number) {
  settings = { ...settings, comboPreset: Math.min(12, Math.max(0, Math.round(id))) };
  notify();
  void persist();
}

export function setReduceFx(on: boolean) {
  settings = { ...settings, reduceFx: on };
  notify();
  void persist();
}

export function setFightTutorial(on: boolean) {
  settings = { ...settings, fightTutorial: on };
  notify();
  void persist();
}

export function setShowPerf(on: boolean) {
  settings = { ...settings, showPerf: on };
  notify();
  void persist();
}

export function setTips(on: boolean) {
  settings = { ...settings, tips: on };
  notify();
  void persist();
}

/** Subscribe to settings changes outside React (the audio engine uses it). */
export function subscribeSettings(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Loads the saved settings once (call early, e.g. from the world screen). */
export function ensureSettingsLoaded() {
  return loadOnce();
}

export function useSettings(): Settings {
  'use no memo';
  const [, setTick] = useState(0);
  useEffect(() => {
    void loadOnce();
    const fn = () => setTick((n) => n + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return settings;
}
