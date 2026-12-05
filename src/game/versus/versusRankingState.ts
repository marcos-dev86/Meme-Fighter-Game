import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { emptyRanking, recordMatch, sanitizeRanking, type MatchInput, type VersusRanking } from './versusRankingRules';

/** Ranking local do Versus: fica neste aparelho (não depende do save da história). */
const KEY = 'meme_fighter_versus_ranking_v1';
let ranking: VersusRanking = emptyRanking();
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function loadVersusRanking(): Promise<void> {
  if (loaded) return Promise.resolve();
  if (!loading) {
    loading = (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) ranking = sanitizeRanking(JSON.parse(raw));
      } catch {
        // mantém vazio
      }
      loaded = true;
      notify();
    })();
  }
  return loading;
}

async function persist() {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(ranking));
  } catch {
    // melhor esforço
  }
}

export function getVersusRanking(): VersusRanking {
  return ranking;
}

/** Soma uma partida. Espera a leitura do disco antes (para não apagar o que já estava salvo). */
export async function noteVersusMatch(m: MatchInput): Promise<void> {
  await loadVersusRanking();
  ranking = recordMatch(ranking, m);
  notify();
  void persist();
}

export async function clearVersusRanking(): Promise<void> {
  await loadVersusRanking();
  ranking = emptyRanking();
  notify();
  void persist();
}

export function useVersusRanking(): VersusRanking {
  'use no memo';
  const [, setTick] = useState(0);
  useEffect(() => {
    const fn = () => setTick((n) => n + 1);
    listeners.add(fn);
    void loadVersusRanking();
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return ranking;
}
