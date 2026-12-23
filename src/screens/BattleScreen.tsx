import React, { useEffect, useRef, useState } from 'react';
import { GameIcon } from '@/game/ui/GameIcon';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { getPlayingMusic, playMusic, playSfx, setMusicDynamics } from '@/game/audio/audioManager';
import { BATTLE_MUSIC, BOSS_MUSIC } from '@/game/audio/music';
import { haptic } from '@/game/audio/haptics';
import { useGameLoop } from '@/game/core/useGameLoop';
import { boxesOverlap, createFighter, Fighter, HIT_FLASH_MS, STATUS_COLOR, STATUS_ICON, STATUS_KINDS, type CharacterKey, type StatusKind } from '@/game/battle/Fighter';
import { clearFx, createFx, hitKindOf, KIND_STYLE, numberVisual, particleVisual, reactionVisual, shakeOffset, spawnBlockSparks, spawnBurst, spawnDamageNumber, spawnDust, spawnImpact, spawnImpactShapes, stepFx, streakAngle, type FxState, type HitKind } from '@/game/battle/combatFx';
import { MUSIC_NEUTRAL, MusicDynamics, SfxVariator, hitStopForDamage, koPower, type SfxVariation } from '@/game/juicy/combatDynamics';
import { grantVictory, resolveSetup, type Granted } from '@/game/battle/battleModes';
import { applySkills } from '@/game/items/skills';
import { applyAbility } from '@/game/story/abilities';
import { getStoryCharacter } from '@/game/story/characters';
import { supremeAfterDamaged, supremeAfterHit, supremeBeforeHit, supremeHudStacks, type SupremeEvent } from '@/game/battle/supremes';
import { getLearned } from '@/game/state/skillState';
import { endRun, getRun } from '@/game/state/towerState';
import { CpuController } from '@/game/battle/CpuController';
import { getLayoutAspect, getSprite, hasPose, resolvePose, SPRITE_ASPECTS } from '@/game/battle/sprites';
import { stageArt } from '@/game/menu/art';
import { STAGE_FEET, stageVariantForLight } from '@/game/battle/stages';
import { MenuButton } from '@/game/menu/MenuButton';
import { useI18n } from '@/game/i18n/i18n';
import { setQuestStatus, QUEST_BATTLE_DEFS, getStoryCharacterId } from '@/game/state/questState';
import { getSession } from '@/game/state/session';
import { refreshIslandUnlocks } from '@/game/state/islandState';
import { addCoins, addItem, consumeEquippedItem, getCoins, getEquippedArmorId, getEquippedItems, getLevel, getUpgradeLevels } from '@/game/state/playerState';
import { DefeatOverlay } from '@/game/account/DefeatOverlay';
import { battleDeathCause } from '@/game/account/battleDeath';
import { allyGifts, allyIntervalMs, allySpearDamage, siegeLose, siegeWin } from '@/game/story/siege';
import { SeaBeastBrain } from '@/game/battle/seaBeastBrain';
import { currentBreathMods } from '@/game/dive/diveState';
import { SITES as DIVE_SITES } from '@/game/dive/diveSites';
import { armorBreathOf } from '@/game/items/armorDefs';
import { FIGHTER_NAME } from '@/game/state/rosterState';
import { clearDamageCause, describeDeath, lastDamageCause, noteDamage } from '@/game/account/deathCause';
import { REVIVE_COST, currentDeathFee, payDeathFee, payRevive } from '@/game/account/deathRules';
import { noteFightLost, noteFightResult, noteFightWon, noteStat, noteVersusCpuWin, useAccount } from '@/game/account/accountState';
import { FightTally, fightStatUpdates } from '@/game/account/fightTally';
import { requestRespawn } from '@/game/state/checkpointState';
import { getStoryHp, setStoryHp, storyHpAfterFight, usesStoryHp } from '@/game/state/healthState';
import { applyArmorRegen } from '@/game/items/armor';
import { rollHit } from '@/game/battle/damageRoll';
import { getGear, isGear } from '@/game/items/gear';
import { HeldGear, type SwingPhase } from '@/game/items/HeldGear';
import { canHoldWeapon, getHandAnchor } from '@/game/battle/handAnchors';
import { applyUpgrades } from '@/game/items/upgrades';
import { DIFFICULTY_PARAMS, getStoryDifficulty, isDifficulty, type Difficulty } from '@/game/state/difficulty';
import { CURRENCY_ABBR, ITEMS, applyItemEffect, itemName, itemEffectName } from '@/game/items/itemDefs';
import { EquipMenu } from '@/game/items/EquipMenu';
import { BATTLE_PAUSE_OFFSET, useItemMenuAnchor } from '@/game/input/controlsLayout';
import { PauseButton } from '@/game/menu/PauseMenu';
import { BOSS_CINE, bossCineFrame, bossCineImpact, bossCineTotal, bossPresentation } from '@/game/juicy/bossCinematic';
import { BossCinemaFrame, BossGlow, BossStageDim } from '@/game/juicy/BossCinematicFx';
import { trStory } from '@/game/story/storyText';
import { setBattleOpen, setGamePaused } from '@/game/state/pauseState';
import { captureBattleAmbience } from '@/game/battle/battleContext';
import { LoadoutMenu } from '@/game/battle/LoadoutMenu';
import { decodeItems } from '@/game/battle/versusLoadout';
import { CapeLayer, HatLayer, getBodySprite, canWearCosmetics, preloadBodySprites } from '@/game/cosmetics/CosmeticLayers';
import { getEquipped } from '@/game/state/cosmeticsState';
import { BattleSkyOverlay } from '@/game/battle/BattleSkyOverlay';
import { WeatherLayer } from '@/game/world/WeatherLayer';
import { getSettings, setFightTutorial, useSettings } from '@/game/state/settingsState';
import { DPad } from '@/game/input/DPad';
import { FIGHT_MS, introLabel } from '@/game/versus/versusLogic';
import { ActionCluster } from '@/game/input/ActionCluster';
import { SpriteEffect, type EffectName } from '@/game/battle/SpriteEffect';
import { AuraEffect } from '@/game/battle/AuraEffect';
import { ShieldGif } from '@/game/battle/ShieldGif';
import { TapDashDetector } from '@/game/input/tapDash';
import { ComboManager } from '@/game/juicy/comboManager';
import { ComboCounter } from '@/game/juicy/ComboCounter';
import { SmoothBar } from '@/game/juicy/smoothBar';
import { UltimateJuice } from '@/game/juicy/ultimateJuice';
import { FightTutorial, actionsFrom } from '@/game/training/fightTutorial';
import { TrainingLog, kindOfAttack } from '@/game/training/trainingLog';
import { ReplayBuffer, REPLAY_KO_TAIL_MS, REPLAY_SPEED, applyFighter, snapFighter, type FighterSnap } from '@/game/training/replayBuffer';
import { ReplayOverlay, TrainingPanel, TutorialPrompt } from '@/game/training/TrainingFx';
import { adaptiveHint, type DifficultyHint } from '@/game/versus/adaptiveHint';
import { getVersusRanking, noteVersusMatch } from '@/game/versus/versusRankingState';
import { calmCamera, calmCombo, calmHitFlash, calmShake, calmUltimate } from '@/game/juicy/reduceFx';
import { UltimateBackLayer, UltimateFrontLayer } from '@/game/juicy/UltimateFx';
import { CAM, CameraKick, ComboWords, MotionWatcher, POSE_IDLE, TS, TimeScaler, chargePoseFrame, isFinalRound, nearKoBeat, nearKoFrame, ultReadyEdge, ultReadyFrame, type JuiceOpts, type PoseFrame } from '@/game/juicy/fightJuice';
import { AnnounceFlash, ComboWordPop, FighterShadow, NearKoVignette, RoundAnnounce } from '@/game/juicy/FightJuiceFx';
import { ultPaletteFor } from '@/game/juicy/ultPalettes';
import { BossIntroPanel, RematchEmphasis, StarCriteriaStrip } from '@/game/juicy/WorldJuiceFx';
import { nextVersusStreak, starCriteria, streakVisible, type VersusStreak } from '@/game/juicy/worldJuice';
import { setVictoryBanner } from '@/game/juicy/worldFxStore';
import { VictoryBackLayer, VictoryFrontLayer, VictoryHeader } from '@/game/juicy/VictoryFx';
import { RewardChips } from '@/game/ui/RewardChips';
import { FloatingGain } from '@/game/ui/FloatingGain';
import { flipFrame, infoAlpha, victoryCues, victoryStars, type FlipFrame } from '@/game/juicy/victorySequence';

const ARENA_W = 1280;
const ARENA_H = 720;
const ARENA_LEFT = 50;
const ARENA_RIGHT = 1230;
/**
 * Altura (na arena 1280x720) em que os PÉS dos lutadores ficam, por cenário. Os
 * três fundos têm proporções diferentes e são desenhados com `cover`, então o
 * chão cai em alturas diferentes: medido em cada arte (trilha de terra do
 * cenário 1, deque de madeira do 2 e piso do cais do 3).
 */
const GROUND_FEET_BY_STAGE: Record<string, number> = STAGE_FEET;
const GROUND_FEET_DEFAULT = 600;
const INTRO_MS = 1400;
const ROUND_END_MS = 1800;

const RIVAL_QUEST_REWARD = 40;

type Phase = 'intro' | 'fight' | 'roundEnd' | 'matchEnd' | 'downed';

function clampArena(f: Fighter) {
  if (f.x < ARENA_LEFT) f.x = ARENA_LEFT;
  if (f.x + f.drawWidth > ARENA_RIGHT) f.x = ARENA_RIGHT - f.drawWidth;
}

function resolveSeparation(f1: Fighter, f2: Fighter) {
  const hb1 = f1.getHurtbox();
  const hb2 = f2.getHurtbox();
  const overlap = Math.min(hb1.x2, hb2.x2) - Math.max(hb1.x1, hb2.x1);
  if (overlap > 0) {
    const push = overlap / 2 + 3;
    if (f1.x < f2.x) {
      f1.x -= push;
      f2.x += push;
    } else {
      f1.x += push;
      f2.x -= push;
    }
  }
}

const STATUS_SFX: Record<StatusKind, 'fire' | 'ice' | 'poison' | 'debuff'> = { burn: 'fire', freeze: 'ice', poison: 'poison', stun: 'debuff' };

/** O que o checkHit precisa para desenhar o acerto (efeitos, modo leve, texto do crítico e quem é o alvo). */
interface HitCtx {
  fx: FxState;
  light: boolean;
  critLabel: string;
  /** Identifica quem levou o golpe, para os números de dano não se empilharem no mesmo ponto. */
  targetKey: string;
  /** Feedback das habilidades supremas (banner e partículas); opcional. */
  onSupreme?: (f: Fighter, ev: SupremeEvent[]) => void;
  /** Golpe CONFIRMADO (acertou; `blocked` = o escudo segurou). Chamado uma vez por golpe: o combo conta por aqui. */
  /** Variação de tom/volume do som de golpe (sorteada pelo BattleScreen; sobe com o combo). Ausente = som original. */
  vary?: (key: string) => SfxVariation;
  onConfirm?: (attacker: Fighter, defender: Fighter, hit: { x: number; y: number; dealt: number; blocked: boolean; kind: HitKind }) => void;
}

/** Dano que o último checkHit realmente causou (0 se nenhum). */
let lastHitDealt = 0;

/** Ganchos do Sea Beast (battle/seaBeastBrain.ts): ajustam o dano que ele recebe e anotam o que o jogador fez. Null nas outras lutas. */
let seaHook: { incoming: (type: 'flash' | 'strong' | 'ultimate') => number; after: (h: { attacker: 'player' | 'beast'; type: 'flash' | 'strong' | 'ultimate'; blocked: boolean; dealt: number }) => void; beast: Fighter } | null = null;
function checkHit(attacker: Fighter, defender: Fighter, ctx: HitCtx, onEffect: (name: EffectName, x: number, y: number, size: number) => void, dmgMult = 1, gearCrit = 0) {
  if (!attacker.currentAttack || attacker.currentAttack.hasHit) return;
  const box = attacker.getActiveHitbox();
  if (!box) return;
  const d = defender.getHurtbox();
  if (boxesOverlap(box, d) && !defender.isKO) {
    const def = attacker.attackDefFor(attacker.currentAttack.type);
    let dmg = attacker[def.damageKey] * dmgMult;
    // Sea Beast: a adaptação reduz (de forma limitada) o que ele recebe do jogador; golpes dele não passam por aqui.
    if (seaHook && defender === seaHook.beast) dmg *= seaHook.incoming(attacker.currentAttack.type);
    // Habilidades: bônus contra alvo com status e golpe crítico.
    if (attacker.statusTargetDmgMult !== 1 && defender.hasAnyStatus()) dmg *= attacker.statusTargetDmgMult;
    dmg *= attacker.tempDamageMult; // estado temporário da suprema (Ordem Recusada)
    const pre = supremeBeforeHit(attacker, defender);
    // Dano aleatorio dentro da faixa do golpe (FLASH ±15%, FORTE/SUPER ±10%) e critico (base 5% + habilidades + arma afiada).
    const roll = rollHit({ base: dmg, type: attacker.currentAttack.type, critChance: attacker.critChance + gearCrit + pre.critBonus, critMult: attacker.critMult + pre.critMultBonus });
    dmg = roll.damage;
    let crit = roll.crit;
    // Combo cheio da suprema: crítico garantido (se o sorteio não deu crítico, aplica agora o mesmo multiplicador).
    if (pre.forceCrit && !crit) {
      dmg *= attacker.critMult + pre.critMultBonus;
      crit = true;
    }
    const isUlt = attacker.currentAttack.type === 'ultimate';
    if (isUlt && defender.ultTakenMult !== 1) dmg *= defender.ultTakenMult; // Cara de Paisagem (Cara Tranquilo)
    const blocked = defender.isShielding && defender.energy >= defender.shieldCost;

    attacker.resolveAttackDamage();
    const atkType = attacker.currentAttack.type;
    const hpBefore = defender.health;
    defender.takeHit(dmg);
    if (defender.dodgedLastHit) {
      // Pegadinha de Sorte (Troll Face): o golpe erra. Sem acerto, sem energia de combo, sem status, só um aviso leve.
      const dd = defender.getHurtbox();
      spawnBurst(ctx.fx, { x: (dd.x1 + dd.x2) / 2, y: (dd.y1 + dd.y2) / 2, count: 8, speed: 2.5, life: 400, color: '255,215,90', vyBias: -1, light: ctx.light });
      playSfx('debuff', { minGapMs: 120, gain: 0.5 });
      return;
    }
    const dealt = Math.max(0, hpBefore - defender.health);
    lastHitDealt = dealt; // quem chamou usa isto (ex.: segredo "Sem um Arranhão")
    // Supremas: combo e energia de quem bateu; quebra de combo e gatilho de vida baixa de quem apanhou.
    ctx.onSupreme?.(attacker, supremeAfterHit(attacker, { dealt, blocked, forced: pre.forceCrit, defender }));
    ctx.onSupreme?.(defender, supremeAfterDamaged(defender, { dealt, blocked }));
    if (seaHook) seaHook.after({ attacker: defender === seaHook.beast ? 'player' : 'beast', type: attacker.currentAttack.type, blocked, dealt });
    // Roubo de vida: parte do dano que realmente entrou volta para quem bateu.
    if (attacker.lifesteal > 0 && !attacker.isKO) {
      if (dealt > 0) attacker.health = Math.min(attacker.maxHealth, attacker.health + dealt * attacker.lifesteal);
    }
    if (!blocked && !defender.isKO) {
      // Status effects (burn / freeze / poison / stun) from the attacker's gear, skills or nature.
      for (const pr of attacker.rollStatusProcs(atkType)) {
        if (defender.applyStatus(pr.kind, pr.ms)) {
          if (pr.kind === 'burn') defender.burnTakenMult = Math.max(1, attacker.burnDotMult);
          playSfx(STATUS_SFX[pr.kind], { minGapMs: 120, gain: 0.8 });
          const d2 = defender.getHurtbox();
          spawnBurst(ctx.fx, { x: (d2.x1 + d2.x2) / 2, y: (d2.y1 + d2.y2) / 2, count: 10, speed: 3, life: 450, color: STATUS_COLOR[pr.kind], vyBias: -1, light: ctx.light });
        }
      }
    }

    // Intensidade do acerto: comum < FORTE < crítico < SUPER (o bloqueio é discreto).
    const kind = hitKindOf({ blocked, ultimate: isUlt, crit, strong: atkType === 'strong' });
    const hx = (box.x1 + box.x2) / 2;
    const hy = (d.y1 + d.y2) / 2 - 40;
    ctx.onConfirm?.(attacker, defender, { x: hx, y: hy, dealt, blocked, kind });
    // Efeitos criados DEPOIS do acerto já resolvido: não atrasam golpe, comando nem animação.
    spawnImpact(ctx.fx, { x: hx, y: hy, dir: attacker.facing, kind, light: ctx.light });
    spawnImpactShapes(ctx.fx, { x: hx, y: hy, dir: attacker.facing, kind, light: ctx.light });
    if (dealt > 0) {
      // Número vermelho sobe da cabeça do atingido (nunca sobre a barra de vida, no topo da arena).
      spawnDamageNumber(ctx.fx, { x: (d.x1 + d.x2) / 2, y: Math.max(110, d.y1 - 8), damage: dealt, kind, targetKey: ctx.targetKey, label: kind === 'crit' ? ctx.critLabel : undefined });
    }
    // Reação visual do atingido (recuo + amassado), empurrado para longe de quem bateu. Não mexe em posição nem hitbox.
    defender.triggerReaction(KIND_STYLE[kind].react, attacker.facing);
    const hitSfx = kind === 'block' ? 'block' : kind === 'ult' ? 'fire' : kind === 'crit' ? 'hit_heavy' : atkType === 'strong' ? 'hit_heavy' : 'hit_flesh';
    const vr = ctx.vary?.(hitSfx);
    playSfx(hitSfx, { minGapMs: 50, gain: vr?.gain, rate: vr?.rate });
    haptic(kind === 'ult' || kind === 'crit' ? 'heavy' : kind === 'block' ? 'light' : 'medium');
    if (kind === 'block') onEffect('hit_block', hx, hy, 90);
    else if (isUlt) onEffect('hit_ult', hx, hy, 190);
    else if (kind === 'crit') onEffect('hit_strong', hx, hy, 150);
    else if (atkType === 'strong') onEffect('hit_strong', hx, hy, 110);
    else onEffect('hit_flash', hx, hy, 80);
  }
}

interface HeldInput {
  left: boolean;
  right: boolean;
  shield: boolean;
}

export function BattleScreen() {
  const { width, height } = useWindowDimensions();
  const itemAnchor = useItemMenuAnchor();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ siegeWave?: string; siegeTotal?: string; p1?: string; p2?: string; p2Control?: string; training?: string; stageKey?: string; questId?: string; difficulty?: string; bossId?: string; tower?: string; rival?: string; items1?: string; items2?: string }>();
  // What this fight is (plain / quest / boss / tower floor / rival) and how strong the opponent is.
  const setup = useRef(resolveSetup(params, { questOpponent: params.questId ? ((params.p2 as CharacterKey) || undefined) : undefined })).current;
  const ROUNDS_TO_WIN = setup.roundsToWin;
  /** Lutas de história (missão de duelo, chefe, rival) usam a vida do mundo e devolvem a vida final. */
  const carryStoryHp = usesStoryHp(setup.kind);
  const ROUND_TIME_MS = setup.roundMs;
  const isSpecial = setup.kind === 'boss' || setup.kind === 'tower' || setup.kind === 'rival';

  // Fight music; the world's track comes back when the fight screen closes.
  useEffect(() => {
    const prev = getPlayingMusic();
    playMusic(setup.bossFight ? BOSS_MUSIC : BATTLE_MUSIC);
    playSfx('encounter');
    return () => {
      musicDynRef.reset();
      setMusicDynamics(MUSIC_NEUTRAL);
      playMusic(prev);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const p1Key = (params.p1 as CharacterKey) || 'dogge';
  const p2Key: CharacterKey = setup.kind === 'free' ? ((params.p2 as CharacterKey) || 'gadigago') : setup.opponent;
  const p2IsCpu = params.p2Control !== 'human';
  // Ambiente da luta: lutas que começam no mundo (chefe, rival, missão, torre) usam o clima e a hora
  // do dia do mundo; o cenário depende de ONDE a luta começou (cais = rio outonal, prédios = vilarejo,
  // resto = montanhas). A torre mantém o cenário trocando a cada andar. VERSUS: sem ambiente, o jogador escolhe.
  const ambience = useRef(setup.kind === 'free' ? null : captureBattleAmbience()).current;
  const settings = useSettings();
  const stageKey =
    setup.kind === 'free' ? params.stageKey || 'stage_1' : setup.kind === 'tower' ? setup.stageKey : ambience?.stageKey ?? setup.stageKey;
  const groundFeetY = GROUND_FEET_BY_STAGE[stageKey] ?? GROUND_FEET_DEFAULT;

  const p1 = useRef(createFighter(p1Key, getLayoutAspect(p1Key))).current;
  const p2 = useRef(createFighter(p2Key, getLayoutAspect(p2Key))).current;

  // Permanent upgrade levels (Maximilian's shop) are applied once, in an
  // effect and not inline in render, so nothing here can notify() other
  // mounted components mid-render (that crashed an older version).
  // Consumable items are no longer pre-battle buffs: they're equipped in
  // 2 slots and used instantly mid-fight via the ITEM button below.
  useEffect(() => {
    applyUpgrades(p1, getUpgradeLevels());
    // A árvore individual só vale no lutador do personagem da partida (a do Dogge mantém o comportamento antigo: vale em qualquer p1).
    const treeOwner = getStoryCharacterId();
    if (treeOwner === 'dogge' || getStoryCharacter(treeOwner).fighter === p1Key) applySkills(p1, treeOwner, getLearned());
    // Habilidade exclusiva do personagem (vale em todos os modos; no Versus o 2º jogador também usa a do seu lutador).
    applyAbility(p1, p1Key);
    if (setup.kind === 'free') applyAbility(p2, p2Key);
    // Armadura equipada: regenera vida durante a luta (soma com a regeneração das habilidades).
    applyArmorRegen(p1, p1.regenPerSec);
    // Luta de história: entra com a vida que o jogador tinha no mundo (ver state/healthState.ts).
    if (carryStoryHp) p1.health = Math.max(1, getStoryHp() * p1.maxHealth);
    // Arma de raridade alta pode aplicar status (a chance vem da raridade, ver gearDefs.ts). Não duplica se o setup rodar de novo.
    for (const pr of getGear().procs) {
      if (!p1.onHitStatus.some((x) => x.src === pr.src && x.kind === pr.kind)) p1.onHitStatus.push(pr);
    }
    if (setup.kind === 'tower') {
      const r = getRun();
      if (r && r.hpPct < 1) p1.health = Math.max(1, p1.maxHealth * r.hpPct);
    }
    if (p2IsCpu) {
      p2.maxHealth = Math.round(p2.maxHealth * setup.hpMult);
      p2.health = p2.maxHealth;
      p2.strongDamage *= setup.dmgMult;
      p2.flashDamage *= setup.dmgMult;
      p2.ultimateDamage *= setup.dmgMult;
      for (const pr of setup.extraProcs) p2.onHitStatus.push(pr);
      const dp = DIFFICULTY_PARAMS[difficulty];
      p2.maxHealth = Math.round(p2.maxHealth * dp.cpuHealth);
      p2.health = p2.maxHealth;
      p2.strongDamage *= dp.cpuDamage;
      p2.flashDamage *= dp.cpuDamage;
      p2.ultimateDamage *= dp.cpuDamage;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // CPU difficulty: picked before character select for quick fights, and
  // taken from the loaded story world for quest fights.
  const difficulty: Difficulty = isDifficulty(params.difficulty) ? params.difficulty : params.questId ? getStoryDifficulty() : 'medium';
  const cpu = useRef(new CpuController(difficulty)).current;
  /** Cérebro do Sea Beast (só nessa luta): fases, memória do jogador, adaptação, correntes e fôlego. */
  const brainRef = useRef<SeaBeastBrain | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      seaHook = null; // a luta acabou: os ganchos do chefe não vazam para a próxima
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
    },
    [],
  );
  // VERSUS: itens sorteados antes da luta (substituem a mochila). items1 = jogador 1, items2 = CPU.
  const loadoutMode = params.items1 !== undefined;
  const [loadout1, setLoadout1] = useState<(string | null)[]>(() => decodeItems(params.items1));
  const cpuLoadout = useRef<(string | null)[]>(decodeItems(params.items2));
  const cpuItemClock = useRef(0);

  const held1 = useRef<HeldInput>({ left: false, right: false, shield: false });
  const held2 = useRef<HeldInput>({ left: false, right: false, shield: false });
  const tapDash1 = useRef(new TapDashDetector<-1 | 1>()).current;
  // Partículas, números de dano e tremor (ver combatFx.ts). Avançam no loop da luta, que já pausa sozinho.
  const fxRef = useRef<FxState>(createFx());
  /** Combo do jogador (juicy/comboManager.ts): única fonte de verdade do número, dos efeitos e do timer. */
  const comboRef = useRef(new ComboManager(getSettings().comboPreset, getSettings().lightMode)).current;
  // Smooth Drain: barras de vida VISUAIS (0,75 s, ease out). Só leem a vida real; nunca a alteram.
  const drainRef = useRef({ p1: new SmoothBar(1), p2: new SmoothBar(1) }).current;

  const phaseRef = useRef<Phase>('intro');
  /** Cena de entrada de chefe (juicy/bossCinematic.ts): só no 1º round, antes do ROUND 1. 0 = luta sem cena. */
  const cineOptsRef = useRef({ reduce: !!getSettings().reduceFx, light: getSettings().lightMode });
  const cineTotalRef = useRef(setup.bossFight ? bossCineTotal(cineOptsRef.current) : 0);
  const phaseTimerRef = useRef(INTRO_MS + cineTotalRef.current);
  /** Idade da cena neste instante; -1 quando não há cena em andamento. */
  const cineAge = () => (cineTotalRef.current > 0 && phaseRef.current === 'intro' && phaseTimerRef.current > INTRO_MS ? cineTotalRef.current - (phaseTimerRef.current - INTRO_MS) : -1);
  const skipCinematic = () => {
    if (cineAge() < BOSS_CINE.SKIP_AFTER_MS) return;
    phaseTimerRef.current = INTRO_MS;
    fxRef.current.shakeLife = 0;
    tick((n) => n + 1);
  };
  /** Já tocou o som do "FIGHT!" nesta abertura de round. */
  const fightCallRef = useRef(false);
  const koNotedRef = useRef(false);
  /** Cerco dos orcs: onda vencida, falta(m) outra(s). */
  const [siegeNext, setSiegeNext] = useState<{ wave: number; total: number; gifts: string[] } | null>(null);
  /** Tempo até a próxima lança do Soldado (cerco, a partir da onda 2). */
  const allyClock = useRef(0);
  const roundTimerRef = useRef(ROUND_TIME_MS);
  const roundNumberRef = useRef(1);

  const [, tick] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [paused, setPaused] = useState(false);
  const tookDamage = useRef(false);
  /** Placar da luta para as conquistas (account/fightTally.ts): só LÊ o que a luta resolveu. */
  const tallyRef = useRef(new FightTally());
  const statsDoneRef = useRef(false);
  // Pausa de verdade: silencia efeitos/ambientes e congela animações; a batalha congela o mundo por baixo.
  useEffect(() => {
    setGamePaused(paused);
    if (paused) noteStat('pauses'); // conquista secreta "Preciso de um Tempo"
  }, [paused]);
  useEffect(() => {
    setBattleOpen(true);
    return () => {
      setBattleOpen(false);
      setGamePaused(false);
    };
  }, []);
  const [roundNumber, setRoundNumber] = useState(1);
  const [, setWins] = useState({ p1: 0, p2: 0 });
  const questRewardGrantedRef = useRef(false);
  const [questReward, setQuestReward] = useState<null | number>(null);
  const [seconds, setSeconds] = useState(Math.round(ROUND_TIME_MS / 1000));
  const [roundEndReason, setRoundEndReason] = useState<'ko' | 'time'>('ko');
  const [banner, setBanner] = useState<string | null>(null);
  /** Feedback das supremas: partículas na cor da habilidade, som e (só para o jogador) um aviso curto no topo. */
  const showSupreme = (f: Fighter, events: SupremeEvent[]) => {
    for (const ev of events) {
      spawnBurst(fxRef.current, { x: f.x + f.drawWidth / 2, y: f.y + f.getReferenceHeight() / 2, count: 18, speed: 5, life: 600, color: ev.color, vyBias: -1, light: getSettings().lightMode });
      playSfx(ev.sfx, { gain: 0.8 });
      if (ev.banner && f === p1) {
        setBanner(t(ev.key));
        if (bannerTimer.current) clearTimeout(bannerTimer.current);
        bannerTimer.current = setTimeout(() => setBanner(null), 1400);
      }
    }
  };
  /** Golpe confirmado: o do jogador soma no combo; qualquer dano que o jogador leva (sem bloqueio) encerra o combo. */
  const confirmCombo = (att: Fighter, def: Fighter, h: { x: number; y: number; dealt: number; blocked: boolean }) => {
    if (h.blocked || h.dealt <= 0) return;
    if (att === p1) comboRef.confirmHit({ x: h.x, y: h.y });
    else if (def === p1) comboRef.breakCombo();
  };
  /** Confirmação de golpe: alimenta o combo e, se foi um ultimate que acertou de verdade, dispara o impacto juicy. */
  const confirmHit = (att: Fighter, def: Fighter, h: { x: number; y: number; dealt: number; blocked: boolean; kind: HitKind }) => {
    confirmCombo(att, def, h);
    if (isTraining && (h.dealt > 0 || h.blocked)) trainingRef.push({ dealt: att === p1, kind: kindOfAttack(att.currentAttack?.type), rawDamage: h.dealt, crit: h.kind === 'crit', blocked: h.blocked, combo: att === p1 ? comboRef.count : 0 });
    tallyRef.current.hit({ byPlayer: att === p1, dealt: h.dealt, blocked: h.blocked, attack: att.currentAttack?.type });
    const jo = juiceOpts();
    if (att.currentAttack?.type === 'ultimate' && !h.blocked && h.dealt > 0) {
      const pal = ultPaletteFor(att.characterKey);
      ultRef.impact(h.x, h.y, pal);
      spawnBurst(fxRef.current, { x: h.x, y: h.y, count: 22, speed: 7.5, life: 440, color: pal.burst, light: jo.light });
    }
    // Hit-stop e câmera: só nos golpes que acertaram de verdade (o bloqueio e o golpe comum não congelam).
    if (h.dealt > 0) {
      // Congelamento proporcional ao dano (fração da vida máxima de quem apanhou) e menor dentro de combos longos.
      timeRef.hitStop(hitStopForDamage(h.kind, h.dealt / Math.max(1, def.maxHealth), comboRef.count, jo));
      lastHitRef.current = { fraction: h.dealt / Math.max(1, def.maxHealth), kind: h.kind };
      if (h.kind === 'strong') camRef.kick(h.x, h.y, CAM.STRONG, jo);
      else if (h.kind === 'crit' || h.kind === 'ult') camRef.kick(h.x, h.y, CAM.CRIT, jo);
    }
    if (h.blocked) spawnBlockSparks(fxRef.current, { x: h.x, y: h.y, dir: att.facing, light: jo.light });
  };
  /** Carga do ultimate (os 300 ms de startup que já existem) e os sons/vibrações do impacto. Roda no loop, que já pausa. */
  const stepUltimate = (dt: number) => {
    ultRef.setLight(getSettings().lightMode);
    const charger = [p1, p2].find((f) => f.currentAttack?.type === 'ultimate' && f.currentAttack.phase === 'startup');
    if (charger) ultRef.beginCharge(charger.x + charger.drawWidth / 2, charger.y + charger.getReferenceHeight() / 2, ultPaletteFor(charger.characterKey));
    else if (ultRef.isCharging()) ultRef.cancelCharge();
    ultRef.step(dt);
    for (const ev of ultRef.drainEvents()) {
      if (ev === 'charge') playSfx('charge', { gain: 0.6, minGapMs: 200 });
      else if (ev === 'impact') { playSfx('earth', { gain: 0.9, minGapMs: 100 }); haptic('heavy'); }
      else { playSfx('hit_heavy', { gain: 0.9, minGapMs: 60 }); haptic('heavy'); }
    }
  };
  /** Avança o combo no loop da luta (já pausa sozinho) e toca o som quando o número muda de nível de cor. */
  const stepCombo = (dt: number) => {
    const st = getSettings();
    if (comboRef.getPreset() !== st.comboPreset) comboRef.setPreset(st.comboPreset);
    comboRef.setLight(st.lightMode);
    comboRef.step(dt);
    for (const ev of comboRef.drainEvents()) if (ev.kind === 'tier') playSfx('speed_up', { gain: 0.45, minGapMs: 250 });
  };
  const [granted, setGranted] = useState<Granted | null>(null);
  // Derrota: o jogador pode reviver com Diamond Meme na hora do nocaute que perderia a luta (fase 'downed').
  const account = useAccount();
  const reviveEligible = setup.kind !== 'free';
  /** taxa de derrota (só lutas de história; a Torre já perde a corrida) */
  const chargesFee = carryStoryHp;
  const feeRef = useRef(false);
  const [feePaid, setFeePaid] = useState<{ fee: number; balance: number } | null>(null);
  const [versusGain, setVersusGain] = useState(0);
  const versusCountedRef = useRef(false);
  const towerEndedRef = useRef(false);

  const drainInitRef = useRef(false);
  // Juice da luta (Parte 6): relógio de tempo (hit-stop e câmera lenta), câmera, palavras de combo, poeira e brilho do ultimate.
  // Tudo é apresentação; o único efeito na simulação é a escala de tempo do quadro.
  const timeRef = useRef(new TimeScaler()).current;
  const camRef = useRef(new CameraKick()).current;
  // Dinâmica do combate (ZIP 13): último golpe (força do nocaute), variação de som e música reativa.
  const lastHitRef = useRef<{ fraction: number; kind: HitKind }>({ fraction: 0, kind: 'normal' });
  const sfxVarRef = useRef(new SfxVariator()).current;
  const musicDynRef = useRef(new MusicDynamics()).current;
  const wordsRef = useRef(new ComboWords()).current;
  const motionRef = useRef({ p1: new MotionWatcher(), p2: new MotionWatcher() }).current;
  /** Relógio do juice em ms reais (pulsos do quase-KO e do ultimate pronto). */
  const juiceClockRef = useRef(0);
  const ultFullRef = useRef(false);
  /** Parte 7: resultado real da vitória (para mostrar os critérios das estrelas) e sequência de vitórias do VERSUS nesta tela. */
  const victoryResultRef = useRef({ roundsLost: 0, hpPct: 1 });
  const streakRef = useRef<VersusStreak | null>(null);
  /** Parte 8: tutorial da primeira luta, lista do treino, ranking local, dica de dificuldade e replay do golpe final. */
  const isFreeFight = setup.kind === 'free';
  const isTraining = isFreeFight && !!params.training;
  const trainingRef = useRef(new TrainingLog()).current;
  const tutorialRef = useRef<FightTutorial | null>(isFreeFight && p2IsCpu && getSettings().fightTutorial ? new FightTutorial() : null);
  const rankDoneRef = useRef(false);
  const [diffHint, setDiffHint] = useState<DifficultyHint | null>(null);
  const replayBuf = useRef(new ReplayBuffer<{ p1: FighterSnap; p2: FighterSnap }>()).current;
  const replayRef = useRef<{ active: boolean; playMs: number; final: { p1: FighterSnap; p2: FighterSnap } | null }>({ active: false, playMs: 0, final: null });
  const [replaying, setReplaying] = useState(false);
  /** Tempo desde o nocaute: o replay termina logo depois do golpe final (a janela de 2,2 s não pode ser só a queda). */
  const koTailRef = useRef(0);
  const recordReplay = (dtMs: number) => {
    if (!isFreeFight) return;
    if (p1.isKO || p2.isKO) koTailRef.current += dtMs;
    else koTailRef.current = 0;
    if (koTailRef.current > REPLAY_KO_TAIL_MS) return;
    replayBuf.push(dtMs, { p1: snapFighter(p1 as never), p2: snapFighter(p2 as never) });
  };
  const startReplay = () => {
    if (!replayBuf.canReplay() || replayRef.current.active) return;
    replayRef.current = { active: true, playMs: 0, final: { p1: snapFighter(p1 as never), p2: snapFighter(p2 as never) } };
    clearFx(fxRef.current); // números e partículas do fim da luta não ficam parados por cima do replay
    setReplaying(true);
  };
  const endReplay = () => {
    const r = replayRef.current;
    if (r.final) {
      applyFighter(p1 as never, r.final.p1);
      applyFighter(p2 as never, r.final.p2);
    }
    replayRef.current = { active: false, playMs: 0, final: null };
    setReplaying(false);
  };
  useEffect(() => () => setVictoryBanner(false), []); // sair da luta libera o aviso de conquista para o alto da tela
  /** Opções dos efeitos: MODO LEVE simplifica; `reduce` (acessibilidade) liga na Parte 8. */
  const juiceOpts = (): JuiceOpts => ({ light: getSettings().lightMode, reduce: getSettings().reduceFx });
  // Ultimate juicy: carga, flash, ondas de choque, zoom, tremor e texto. Só apresentação.
  const ultRef = useRef(new UltimateJuice(getSettings().lightMode)).current;
  // Vitória juicy: relógio (ms desde o fim da partida) e estrelas; a vitória é processada uma vez por partida.
  const victoryOn = useRef(false);
  const victoryT = useRef(0);
  const victoryStarCount = useRef(0);
  const realPct = (f: Fighter) => Math.max(0, f.health / f.maxHealth);
  const snapDrain = () => {
    drainRef.p1.snap(realPct(p1));
    drainRef.p2.snap(realPct(p2));
  };
  const stepDrain = (dt: number) => {
    if (!drainInitRef.current) {
      drainInitRef.current = true; // primeiro quadro: a vida do setup (torre, escala do chefe) já está aplicada, então começa nela, sem animar
      snapDrain();
    }
    drainRef.p1.setTarget(realPct(p1));
    drainRef.p2.setTarget(realPct(p2));
    drainRef.p1.step(dt);
    drainRef.p2.step(dt);
  };

  /** Poeira de pouso e arrancada, palavra de combo e brilho do ultimate cheio. Só LÊ o estado dos lutadores. */
  const stepJuiceWorld = (prevClock: number) => {
    const jo = juiceOpts();
    // batida do "coração" com a vida do jogador quase no fim: só uma vibração leve, mais rápida quanto mais perto do KO
    if (!jo.reduce && nearKoBeat(prevClock, juiceClockRef.current, Math.max(0, p1.health / p1.maxHealth))) haptic('light');
    for (const [f, mw] of [[p1, motionRef.p1], [p2, motionRef.p2]] as const) {
      const ev = mw.observe({ grounded: f.isGrounded, vy: f.vy, dashing: f.dashTimer > 0, x: f.x + f.drawWidth / 2, dir: f.facing });
      if (!ev) continue;
      const feet = f.y + f.getReferenceHeight();
      if (ev.kind === 'land') spawnDust(fxRef.current, { x: ev.x, y: feet - 4, strength: ev.strength, dir: 0, light: jo.light });
      else spawnDust(fxRef.current, { x: ev.x, y: feet - 4, strength: 0.5, dir: ev.dir, light: jo.light });
    }
    wordsRef.update(comboRef.count);
    const full = !p1.noEnergy && p1.energy >= p1.maxEnergy;
    if (ultReadyEdge(ultFullRef.current, full)) {
      playSfx('buff_atk', { gain: 0.55, minGapMs: 400 });
      haptic('light');
      spawnBurst(fxRef.current, { x: p1.x + p1.drawWidth / 2, y: p1.y + p1.getReferenceHeight() * 0.5, count: 12, speed: 4, life: 520, color: ultPaletteFor(p1.characterKey).burst, vyBias: -1, light: jo.light });
    }
    ultFullRef.current = full;
  };

  const startRoundIntro = () => {
    clearFx(fxRef.current); // sem números/partículas do round anterior
    replayBuf.clear();
    koTailRef.current = 0;
    comboRef.reset();
    ultRef.reset();
    timeRef.reset();
    camRef.reset();
    wordsRef.reset();
    motionRef.p1.reset();
    motionRef.p2.reset();
    ultFullRef.current = false;
    setVictoryBanner(false);
    victoryOn.current = false; // revanche / novo round: a próxima vitória começa a sequência do zero
    victoryT.current = 0;
    phaseRef.current = 'intro';
    phaseTimerRef.current = INTRO_MS;
    fightCallRef.current = false;
    roundTimerRef.current = ROUND_TIME_MS;
    p1.resetForRound(200, groundFeetY - p1.getReferenceHeight(), 1);
    p2.resetForRound(900, groundFeetY - p2.getReferenceHeight(), -1);
    // Luta de história: o round seguinte (e a revanche) começa com a vida em que o anterior terminou, não com a vida cheia.
    if (carryStoryHp) p1.health = Math.max(1, getStoryHp() * p1.maxHealth);
    snapDrain();
    setPhase('intro');
    setSeconds(Math.round(ROUND_TIME_MS / 1000));
  };

  const startedRef = useRef(false);
  if (!startedRef.current) {
    startedRef.current = true;
    p1.resetForRound(200, groundFeetY - p1.getReferenceHeight(), 1);
    p2.resetForRound(900, groundFeetY - p2.getReferenceHeight(), -1);
  }

  /** Nocaute: um instante de hit-stop, câmera lenta (mais longa se a luta acabou) e aproximação da câmera no derrubado. Só apresentação. */
  const koJuice = () => {
    const fallen = p1.isKO ? p1 : p2.isKO ? p2 : null;
    if (!fallen) return;
    const jo = juiceOpts();
    if (jo.reduce) return;
    const finalBlow = p1.roundsWon >= ROUNDS_TO_WIN || p2.roundsWon >= ROUNDS_TO_WIN;
    timeRef.hitStop(Math.round(TS.KO_STOP * (jo.light ? 0.5 : 1)));
    const sl = finalBlow ? TS.SLOW_FINAL : TS.SLOW_ROUND;
    timeRef.slowMo(sl.ms, sl.scale);
    const lh = lastHitRef.current;
    const winner = fallen === p1 ? p2 : p1;
    camRef.koZoom(fallen.x + fallen.drawWidth / 2, fallen.y + fallen.getReferenceHeight() / 2, finalBlow, jo, { power: koPower(lh.fraction, lh.kind), dir: fallen.x <= winner.x ? -1 : 1 });
  };
  /** Enquanto a câmera do nocaute está ativa, o foco acompanha o corpo caindo e desliza para o meio entre ele e o vencedor. */
  const trackKoCamera = () => {
    if (!camRef.isKoActive()) return;
    const fallen = p1.isKO ? p1 : p2.isKO ? p2 : null;
    if (!fallen) return;
    const winner = fallen === p1 ? p2 : p1;
    camRef.koTrack(fallen.x + fallen.drawWidth / 2, fallen.y + fallen.getReferenceHeight() / 2, { x: winner.x + winner.drawWidth / 2, y: winner.y + winner.getReferenceHeight() / 2 });
  };
  /** Música reativa: perto do nocaute acelera e sobe, na câmera lenta e no ultimate abaixa. Em modo leve só muda o volume. */
  const stepMusicDynamics = (realDt: number) => {
    const ph = phaseRef.current;
    const inFight = ph === 'fight' || ph === 'roundEnd' || ph === 'downed';
    const d = inFight
      ? musicDynRef.step(
          realDt,
          {
            p1Hp: p1.health / Math.max(1, p1.maxHealth),
            p2Hp: p2.health / Math.max(1, p2.maxHealth),
            finalRound: isFinalRound(p1.roundsWon, p2.roundsWon, ROUNDS_TO_WIN),
            combo: comboRef.count,
            koSlow: timeRef.isSlow() && (p1.isKO || p2.isKO),
            ultimate: p1.currentAttack?.type === 'ultimate' || p2.currentAttack?.type === 'ultimate',
            ended: false,
          },
          getSettings().lightMode,
        )
      : musicDynRef.step(realDt, { p1Hp: 1, p2Hp: 1, finalRound: false, combo: 0, koSlow: false, ultimate: false, ended: true }, true);
    setMusicDynamics(d);
  };

  const endRound = () => {
    comboRef.breakCombo();
    phaseRef.current = 'roundEnd';
    phaseTimerRef.current = ROUND_END_MS;
    const wonBefore = p1.roundsWon;
    if (p1.isKO && !p2.isKO) p2.roundsWon++;
    else if (p2.isKO && !p1.isKO) p1.roundsWon++;
    else if (roundNumberRef.current >= 5) {
      if (Math.random() < 0.5) p1.roundsWon++;
      else p2.roundsWon++;
    }
    tallyRef.current.roundEnded({ playerWon: p1.roundsWon > wonBefore, byTime: false });
    koJuice();
    setPhase('roundEnd');
    setRoundEndReason('ko');
    setWins({ p1: p1.roundsWon, p2: p2.roundsWon });
  };

  const timeUp = () => {
    comboRef.breakCombo();
    phaseRef.current = 'roundEnd';
    phaseTimerRef.current = ROUND_END_MS;
    const wonBefore = p1.roundsWon;
    if (p1.health > p2.health) p1.roundsWon++;
    else if (p2.health > p1.health) p2.roundsWon++;
    else if (roundNumberRef.current >= 5) {
      if (Math.random() < 0.5) p1.roundsWon++;
      else p2.roundsWon++;
    }
    tallyRef.current.roundEnded({ playerWon: p1.roundsWon > wonBefore, byTime: true });
    setPhase('roundEnd');
    setRoundEndReason('time');
    setWins({ p1: p1.roundsWon, p2: p2.roundsWon });
  };

  /** O chefe toca o chão: som, vibração, poeira e tremor (uma vez por luta). */
  const bossLanding = () => {
    playSfx('hit_heavy');
    haptic('heavy');
    const x = p2.x + p2.drawWidth / 2;
    const y = p2.y + p2.getReferenceHeight();
    spawnBurst(fxRef.current, { x, y, count: 20, speed: 8, life: 520, color: '214,188,140', vyBias: -2, light: cineOptsRef.current.light });
    fxRef.current.shakeAmp = cineOptsRef.current.light ? 6 : 12;
    fxRef.current.shakeMax = fxRef.current.shakeLife = 260;
  };

  useGameLoop((realDt) => {
    if (paused) return;
    // Relógio do juice: hit-stop e câmera lenta escalam o tempo do quadro (0 = congelado). Os efeitos de apresentação seguem em tempo real.
    const timeScale = timeRef.step(realDt);
    const dt = realDt * timeScale;
    const frameScale = dt / (1000 / 60);
    const prevClock = juiceClockRef.current;
    juiceClockRef.current += realDt;
    camRef.step(realDt);
    trackKoCamera();
    stepMusicDynamics(realDt);
    wordsRef.step(realDt);
    stepDrain(realDt);
    stepUltimate(realDt); // em todas as fases: o flash e o tremor de um ultimate que nocauteia precisam terminar no fim do round
    if (phaseRef.current === 'fight' && !(p1.isKO || p2.isKO)) stepJuiceWorld(prevClock);
    if (replayRef.current.active) {
      // Replay do golpe final: só reproduz os quadros gravados em câmera lenta; a simulação e o resultado não andam.
      const rp = replayRef.current;
      rp.playMs += realDt * REPLAY_SPEED;
      const fr = replayBuf.at(rp.playMs);
      if (fr) {
        applyFighter(p1 as never, fr.p1);
        applyFighter(p2 as never, fr.p2);
      } else endReplay();
      tick((n) => n + 1);
      return;
    }
    if (dt <= 0) {
      // hit-stop: a luta fica parada neste quadro (o contador do round e a simulação não andam), só redesenha.
      tick((n) => n + 1);
      return;
    }

    if (phaseRef.current === 'intro') {
      const ageBefore = cineAge();
      phaseTimerRef.current -= dt;
      stepFx(fxRef.current, dt, frameScale); // poeira e tremor da entrada do chefe
      if (ageBefore >= 0 && bossCineImpact(ageBefore, ageBefore + dt, cineOptsRef.current)) bossLanding();
      if (!fightCallRef.current && introLabel(phaseTimerRef.current) === 'fight') {
        fightCallRef.current = true;
        playSfx('hit_heavy', { gain: 0.6 });
      }
      if (phaseTimerRef.current <= 0) {
        phaseRef.current = 'fight';
        setPhase('fight');
      }
      tick((n) => n + 1);
      return;
    }

    if (phaseRef.current === 'fight') {
      tallyRef.current.tick(dt);
      roundTimerRef.current -= dt;
      if (roundTimerRef.current <= 0) {
        roundTimerRef.current = 0;
        timeUp();
        tick((n) => n + 1);
        return;
      }
      const newSeconds = Math.max(0, Math.ceil(roundTimerRef.current / 1000));
      if (newSeconds !== seconds) setSeconds(newSeconds);

      p1.moveWhileAttacking = true;
      p1.isMoveHeld = () => held1.current.left || held1.current.right;
      if (held1.current.shield) p1.startShield();
      else p1.stopShield();
      if (p1.canMove()) {
        let dir: -1 | 0 | 1 = 0;
        if (held1.current.left) dir -= 1;
        if (held1.current.right) dir += 1;
        if (dir !== 0) p1.walk(dir, frameScale);
        else if (p1.state === 'walk') p1.setState('idle');
      }

      // SEA BEAST: cria o cérebro na 1ª rodada (a vida já está ajustada), e a cada quadro roda fases, memória, correntes e fôlego.
      // CERCO DOS ORCS: o Soldado ajuda com uma lança de tempos em tempos (nunca dá o golpe final).
      if (params.siegeWave && params.siegeTotal && !p1.isKO && !p2.isKO) {
        const every = allyIntervalMs(Number(params.siegeWave), Number(params.siegeTotal));
        if (every > 0) {
          allyClock.current += dt;
          if (allyClock.current >= every) {
            allyClock.current = 0;
            const dmg = allySpearDamage(p2.maxHealth, p2.health);
            if (dmg > 0) {
              p2.takeEnvironmentalDamage(dmg);
              p2.hitFlashTimer = 160;
              spawnBurst(fxRef.current, { x: p2.x + p2.drawWidth / 2, y: p2.y + p2.getReferenceHeight() / 2, count: 10, speed: 5, color: '#cfd8dc' } as never);
              playSfx('hit_heavy', { gain: 0.6 });
              setBanner(t('siege_ally_hit'));
              if (bannerTimer.current) clearTimeout(bannerTimer.current);
              bannerTimer.current = setTimeout(() => setBanner(null), 1600);
            }
          }
        }
      }

      if (p2Key === 'sea_beast' && p2IsCpu) {
        if (!brainRef.current) {
          const g0 = getGear();
          const br0 = new SeaBeastBrain(p2, p1, cpu, currentBreathMods());
          br0.observeGear({ critChance: p1.critChance + g0.critChance, weaponMult: g0.damageMult, lifesteal: p1.lifesteal, divingGear: !!armorBreathOf(getEquippedArmorId()) });
          brainRef.current = br0;
          seaHook = {
            beast: p2,
            incoming: (ty) => brainRef.current?.incoming(ty) ?? 1,
            after: (h) => brainRef.current?.onHit(h),
          };
        }
        const br = brainRef.current;
        br.update(dt);
        const bt = br.tickBreath(dt);
        if (bt.damageFrac > 0 && bt.hazard) p1.takeEnvironmentalDamage(p1.maxHealth * bt.damageFrac, bt.hazard);
        for (const ev of br.drainEvents()) {
          setBanner(t(ev.key));
          if (bannerTimer.current) clearTimeout(bannerTimer.current);
          bannerTimer.current = setTimeout(() => setBanner(null), 2200);
          if (ev.sfx) playSfx(ev.sfx, { gain: 0.8 });
        }
      }

      if (p2IsCpu) {
        cpu.tick(p2, p1, dt, frameScale);
        // A CPU usa os itens sorteados dela: cura quando está baixa; bomba e buffs de vez em quando.
        if (loadoutMode && p2IsCpu) {
          cpuItemClock.current += dt;
          if (cpuItemClock.current >= 2.5) {
            cpuItemClock.current = 0;
            const slot = cpuLoadout.current.findIndex((id) => {
              if (!id) return false;
              const fx = ITEMS[id]?.effects ?? [];
              if (fx.some((e) => e.kind === 'heal')) return p2.health / p2.maxHealth < 0.4;
              if (fx.some((e) => e.kind === 'energy')) return p2.energy / p2.maxEnergy < 0.3;
              return Math.random() < 0.22; // bomba, fúria, guarda...
            });
            if (slot >= 0) {
              const id = cpuLoadout.current[slot] as string;
              cpuLoadout.current = cpuLoadout.current.map((x, i) => (i === slot ? null : x));
              applyItemEffect(p2, id, p1);
              playSfx(ITEMS[id]?.effects.some((e) => e.kind === 'bomb') ? 'fire' : 'buff_atk');
              const fx = itemEffectName(id);
              if (fx === 'bomb') addEffect('bomb', p1.x + p1.drawWidth / 2, p1.getHurtbox().y1 + 50, 150);
              else addEffect(fx, p2.x + p2.drawWidth / 2, p2.getHurtbox().y1 + 60, 140);
            }
          }
        }
      } else {
        if (held2.current.shield) p2.startShield();
        else p2.stopShield();
        if (p2.canAct()) {
          let dir: -1 | 0 | 1 = 0;
          if (held2.current.left) dir -= 1;
          if (held2.current.right) dir += 1;
          if (dir !== 0) p2.walk(dir, frameScale);
          else if (p2.state === 'walk') p2.setState('idle');
        }
      }

      p1.update(dt, frameScale);
      p2.update(dt, frameScale);
      clampArena(p1);
      clampArena(p2);
      resolveSeparation(p1, p2);

      // Boss phase 2 at 50% health: faster, harder, full energy, a short invulnerable roar.
      if (p2.hasPhases && p2Key !== 'sea_beast' && p2.phase === 1 && !p2.isKO && p2.health <= p2.maxHealth * 0.5) {
        p2.enterPhase2();
        cpu.enrage();
        setBanner(`${p2.name}: ${t('boss_phase2')}`);
        setTimeout(() => setBanner(null), 2000);
        playSfx('charge');
        playSfx('encounter', { gain: 0.7 });
        haptic('heavy');
        spawnBurst(fxRef.current, { x: p2.x + p2.drawWidth / 2, y: p2.y + p2.getReferenceHeight() / 2, count: 24, speed: 6, life: 700, color: '255,80,40', light: getSettings().lightMode });
      }

      const gear = getGear(); // equipped weapon/shield (see items/gear.ts)
      const hitCtx = (targetKey: string): HitCtx => ({ fx: fxRef.current, light: getSettings().lightMode, critLabel: t('battle_crit'), targetKey, onSupreme: showSupreme, onConfirm: confirmHit, vary: (key) => sfxVarRef.next(key, comboRef.count, { light: getSettings().lightMode }) });
      checkHit(p1, p2, hitCtx('p2'), addEffect, gear.damageMult, gear.critChance);
      lastHitDealt = 0;
      checkHit(p2, p1, hitCtx('p1'), addEffect, gear.guardMult);
      if (lastHitDealt > 0) tookDamage.current = true; // o jogador tomou um golpe

      stepFx(fxRef.current, dt, frameScale);
      stepCombo(dt);
      recordReplay(realDt);
      if (tutorialRef.current && !tutorialRef.current.done && !p1.isKO) {
        const tr = tutorialRef.current.step(realDt, actionsFrom({ state: p1.state, isGrounded: p1.isGrounded, isShielding: p1.isShielding, isCharging: p1.isCharging, attackType: p1.currentAttack?.type ?? null }));
        if (tr.advanced) playSfx('levelup', { gain: 0.25 });
        if (tutorialRef.current.done) setFightTutorial(false);
      }

      // A vida do jogador volta ao mundo do jeito que estiver quando a luta acabar (ou for abandonada): gravo a cada quadro.
      // Se ele caiu (KO), volta com o piso de derrota em vez de 0 (ver DEFEAT_FLOOR).
      if (carryStoryHp) setStoryHp(storyHpAfterFight(p1.health / p1.maxHealth));

      // Aviso de morte: guarda quem derrubou o jogador (uma vez por nocaute) para a tela de derrota citar o responsável.
      if (p1.isKO && !koNotedRef.current) {
        koNotedRef.current = true;
        noteDamage(battleDeathCause({ kind: setup.kind, opponentName: FIGHTER_NAME[p2Key] ?? String(p2Key), bossName: (setup.boss ?? setup.storyBoss)?.name, role: setup.storyBoss ? 'boss' : undefined, lastHurtBy: p1.lastHurtBy, region: p2Key === 'sea_beast' ? DIVE_SITES.abismo.name : undefined }));
      } else if (!p1.isKO) koNotedRef.current = false;

      if (reviveEligible && p1.isKO && !p2.isKO && p2.roundsWon + 1 >= ROUNDS_TO_WIN) {
        // Este nocaute perderia a luta: congela tudo e deixa o jogador escolher (reviver com diamantes ou aceitar a derrota).
        phaseRef.current = 'downed';
        setPhase('downed');
      } else if (p1.isKO || p2.isKO) {
        endRound();
      }

      tick((n) => n + 1);
    } else if (phaseRef.current === 'downed') {
      // Simulação parada: só os efeitos e a aparência continuam andando (o golpe final termina de rodar).
      stepFx(fxRef.current, dt, frameScale);
      p1.tickVisuals(dt);
      p2.tickVisuals(dt);
      tick((n) => n + 1);
    } else if (phaseRef.current === 'roundEnd') {
      // Os efeitos do golpe final terminam de rodar (antes ficavam congelados na tela até o próximo round).
      stepFx(fxRef.current, dt, frameScale);
      p1.tickVisuals(dt); // só os timers de aparência (flash/recuo); a simulação continua parada como antes
      p2.tickVisuals(dt);
      recordReplay(realDt);
      phaseTimerRef.current -= realDt; // o fim do round conta em tempo real: a câmera lenta do nocaute não alonga a pausa
      if (phaseTimerRef.current <= 0) {
        if (p1.roundsWon >= ROUNDS_TO_WIN || p2.roundsWon >= ROUNDS_TO_WIN) {
          phaseRef.current = 'matchEnd';
          setPhase('matchEnd');
          // Vitória: a de quem ganhou a partida (no versus entre pessoas, de quem ganhou). Processada uma vez; estrelas pelo resultado real.
          const humanVersus = setup.kind === 'free' && !p2IsCpu;
          if ((p1.roundsWon > p2.roundsWon || humanVersus) && !victoryOn.current) {
            const win = p1.roundsWon > p2.roundsWon ? p1 : p2;
            const lose = win === p1 ? p2 : p1;
            victoryOn.current = true;
            victoryT.current = 0;
            victoryStarCount.current = victoryStars({ won: true, hpPct: Math.max(0, win.health / win.maxHealth), roundsLost: lose.roundsWon });
            victoryResultRef.current = { roundsLost: lose.roundsWon, hpPct: Math.max(0, win.health / win.maxHealth) };
            setVictoryBanner(true); // o aviso de conquista desce para a base da tela enquanto a faixa de vitória está no alto
          }
          // Sequência de vitórias do VERSUS (revanches seguidas nesta tela). Só lê o resultado; não vale para treino, história nem chefe.
          if (setup.kind === 'free' && !params.training && p1.roundsWon !== p2.roundsWon) {
            streakRef.current = nextVersusStreak(streakRef.current, p1.roundsWon > p2.roundsWon ? 'p1' : 'p2');
          }
          if (p1.roundsWon <= p2.roundsWon && chargesFee && !feeRef.current) {
            feeRef.current = true;
            setFeePaid(payDeathFee()); // taxa de derrota em Meme Coins (o saldo pode ficar negativo)
          }
          // RANKING LOCAL do VERSUS: resultado real da partida livre (treino fica de fora). A dica de dificuldade só sugere, nunca troca o nível.
          if (isFreeFight && !params.training && !rankDoneRef.current && p1.roundsWon !== p2.roundsWon) {
            rankDoneRef.current = true;
            const p1Won = p1.roundsWon > p2.roundsWon;
            void noteVersusMatch({ p1: p1Key, p2: p2Key, mode: p2IsCpu ? 'cpu' : '2p', difficulty: p2IsCpu ? difficulty : null, winner: p1Won ? 'p1' : 'p2', roundsLost: p1Won ? p2.roundsWon : p1.roundsWon, seconds: Math.round(tallyRef.current.fightMs / 1000), streak: streakRef.current?.count }).then(() => {
              if (p2IsCpu) setDiffHint(adaptiveHint(getVersusRanking().cpuHistory, difficulty));
            });
          }
          // Conquistas de combate: contadores do placar desta partida (história, chefe, torre ou VERSUS contra a CPU; nunca treino).
          if (!statsDoneRef.current && !params.training && (setup.kind !== 'free' || p2IsCpu)) {
            statsDoneRef.current = true;
            const won = p1.roundsWon > p2.roundsWon;
            noteFightResult(fightStatUpdates(tallyRef.current, { won, hpPct: Math.max(0, p1.health / p1.maxHealth), kind: setup.kind, difficulty, hour: new Date().getHours() }), won);
          }
          if (p1.roundsWon <= p2.roundsWon && setup.kind !== 'free') noteFightLost();
          if (setup.kind === 'free' && p2IsCpu && p1.roundsWon > p2.roundsWon && !versusCountedRef.current) {
            versusCountedRef.current = true;
            if (params.training) noteFightWon();
            else setVersusGain(noteVersusCpuWin(difficulty));
          } else if (setup.kind === 'free' && !p2IsCpu && p1.roundsWon > p2.roundsWon && !versusCountedRef.current) {
            versusCountedRef.current = true; // contra outra pessoa: conta a vitória, não rende diamantes
            noteFightWon();
          }
          if (isSpecial && p1.roundsWon > p2.roundsWon && !questRewardGrantedRef.current) {
            questRewardGrantedRef.current = true;
            playSfx('levelup');
            haptic('success');
            setGranted(grantVictory(setup, Math.max(0.01, p1.health / p1.maxHealth), !tookDamage.current));
          } else if (setup.kind === 'tower' && p1.roundsWon <= p2.roundsWon && !towerEndedRef.current) {
            towerEndedRef.current = true;
            endRun(getSession()?.name ?? 'Dogge', getLevel());
          }
          const siegeStep = params.questId && params.siegeWave && p1.roundsWon > p2.roundsWon && !questRewardGrantedRef.current ? siegeWin() : null;
          if (siegeStep && !siegeStep.done) {
            // Onda vencida, o cerco continua: ganha um troco, a missão ainda não termina e a vida segue (vida persistente).
            questRewardGrantedRef.current = true;
            playSfx('levelup');
            haptic('success');
            noteFightWon();
            addCoins(Math.round((QUEST_BATTLE_DEFS[params.questId!]?.reward ?? 0) / siegeStep.total));
            // O Soldado passa itens para a próxima onda (entram à força na bolsa, como recompensa de missão).
            const gifts = allyGifts(siegeStep.wave - 1, siegeStep.total);
            const names: string[] = [];
            for (const [id, q] of Object.entries(gifts)) if (ITEMS[id]) { addItem(id, q, true); names.push(`${ITEMS[id].name} x${q}`); }
            setSiegeNext({ wave: siegeStep.wave, total: siegeStep.total, gifts: names });
          } else if (params.questId && p1.roundsWon > p2.roundsWon && !questRewardGrantedRef.current) {
            questRewardGrantedRef.current = true;
            setQuestStatus(params.questId, 'completed');
            refreshIslandUnlocks();
            const reward = QUEST_BATTLE_DEFS[params.questId]?.reward ?? RIVAL_QUEST_REWARD; // recompensa sempre cheia, mesmo depois de reviver
            noteFightWon();
            addCoins(reward);
            setQuestReward(reward);
          }
        } else {
          roundNumberRef.current += 1;
          setRoundNumber(roundNumberRef.current);
          startRoundIntro();
        }
      }
      tick((n) => n + 1);
    } else if (phaseRef.current === 'matchEnd' && victoryOn.current) {
      // Sequência de vitória: só avança o relógio e toca cada som uma vez; o desenho é função pura do tempo.
      const prev = victoryT.current;
      victoryT.current += realDt;
      for (const cue of victoryCues(prev, victoryT.current, victoryStarCount.current)) {
        if (cue === 'flip') playSfx('jump', { gain: 0.7 });
        else if (cue === 'banner') playSfx('hit_heavy', { gain: 0.7 });
        else if (cue === 'confetti') playSfx('speed_up', { gain: 0.5 });
        else if (cue === 'rays') playSfx('buff_atk', { gain: 0.5 });
        else playSfx('coin', { gain: 0.6, minGapMs: 60 });
      }
      tick((n) => n + 1);
    }
  });

  /** Golpes, pulo, dash, aura e itens só valem com a luta rolando (antes, um toque na abertura saía no "LUTE!"). */
  const canCommand = () => phaseRef.current === 'fight' && !paused;
  const command = (fn: () => void) => {
    if (canCommand()) fn();
  };

  const handleTapDir = (dir: -1 | 1, held: React.MutableRefObject<HeldInput>, tapDash: TapDashDetector<-1 | 1>, fighter: Fighter) => {
    if (dir === -1) held.current.left = true;
    else held.current.right = true;
    if (tapDash.tap(dir)) command(() => fighter.startDash(dir));
  };
  const handleReleaseDir = (dir: -1 | 1, held: React.MutableRefObject<HeldInput>) => {
    if (dir === -1) held.current.left = false;
    else held.current.right = false;
  };

  /** Player 1's D-pad, reusing the literal same DPad component world mode
   * uses (see docs/AUDIT.md - "deixe igual do modo história"). Battle is
   * 1D (no up/down movement), so up/down are repurposed rather than
   * unused: up = jump (a natural, extremely standard mapping), down =
   * shield (hold to block, same shape as the ◈ button already has). Left/
   * right keep the existing tap-to-dash behaviour unchanged. */
  const handleP1Dir = (key: 'up' | 'down' | 'left' | 'right', pressed: boolean) => {
    if (key === 'left') {
      if (pressed) handleTapDir(-1, held1, tapDash1, p1);
      else handleReleaseDir(-1, held1);
    } else if (key === 'right') {
      if (pressed) handleTapDir(1, held1, tapDash1, p1);
      else handleReleaseDir(1, held1);
    } else if (key === 'up') {
      if (pressed) command(() => p1.jump());
    } else {
      held1.current.shield = pressed;
    }
  };

  const [effects, setEffects] = useState<{ id: number; name: EffectName; x: number; y: number; size: number }[]>([]);
  const effectId = useRef(0);
  function addEffect(name: EffectName, x: number, y: number, size: number) {
    const id = ++effectId.current;
    setEffects((list) => [...list.slice(-5), { id, name, x, y, size }]);
  }
  const removeEffect = (id: number) => setEffects((list) => list.filter((e) => e.id !== id));

  const [itemMenuOpen, setItemMenuOpen] = useState(false);
  const [itemToast, setItemToast] = useState<string | null>(null);
  /** Aplica o item e, contra o Sea Beast, deixa o chefe reagir de forma limitada (cura e bomba reduzidas, buffs anotados). */
  const useItemFx = (id: string) => {
    const hp1 = p1.health;
    const hp2 = p2.health;
    applyItemEffect(p1, id, p2);
    const br = brainRef.current;
    if (!br) return;
    const out = br.onItem(id, { playerHealed: Math.max(0, p1.health - hp1), beastDamaged: Math.max(0, hp2 - p2.health) });
    if (out.playerRefund > 0) p1.health = Math.max(1, p1.health - out.playerRefund);
    if (out.beastRefund > 0) p2.health = Math.min(p2.maxHealth, p2.health + out.beastRefund);
  };
  const handleUseItem = (slot: 0 | 1) => {
    if (phaseRef.current !== 'fight') return;
    if (loadoutMode) {
      const lid = loadout1[slot];
      if (!lid) return;
      setLoadout1((cur) => cur.map((x, i) => (i === slot ? null : x)));
      useItemFx(lid);
      playSfx(ITEMS[lid]?.effects.some((e) => e.kind === 'bomb') ? 'fire' : ITEMS[lid]?.effects.some((e) => e.kind === 'heal') ? 'heal' : 'buff_atk');
      const lfx = itemEffectName(lid);
      if (lfx === 'bomb') addEffect('bomb', p2.x + p2.drawWidth / 2, p2.getHurtbox().y1 + 50, 150);
      else addEffect(lfx, p1.x + p1.drawWidth / 2, p1.getHurtbox().y1 + 60, 140);
      setItemMenuOpen(false);
      setItemToast(itemName(lid));
      setTimeout(() => setItemToast(null), 1500);
      return;
    }
    if (isGear(getEquippedItems()[slot])) {
      // Weapons/shield are worn, not spent: the bonus is already active.
      setItemMenuOpen(false);
      setItemToast(t('gear_passive'));
      setTimeout(() => setItemToast(null), 1500);
      return;
    }
    const id = consumeEquippedItem(slot);
    if (!id) return;
    useItemFx(id);
    playSfx(ITEMS[id]?.effects.some((e) => e.kind === 'bomb') ? 'fire' : ITEMS[id]?.effects.some((e) => e.kind === 'heal') ? 'heal' : 'buff_atk');
    const fx = itemEffectName(id);
    if (fx === 'bomb') addEffect('bomb', p2.x + p2.drawWidth / 2, p2.getHurtbox().y1 + 50, 150);
    else addEffect(fx, p1.x + p1.drawWidth / 2, p1.getHurtbox().y1 + 60, 140);
    setItemMenuOpen(false);
    setItemToast(itemName(id));
    setTimeout(() => setItemToast(null), 1500);
  };

  const isQuestBattle = !!params.questId || isSpecial;
  const leaveTower = () => {
    if (setup.kind === 'tower' && !towerEndedRef.current) {
      towerEndedRef.current = true;
      endRun(getSession()?.name ?? 'Dogge', getLevel());
    }
    router.back();
  };
  const nextFloor = () => {
    router.replace({ pathname: '/battle', params: { p1: p1Key, p2Control: 'cpu', tower: String((setup.floor ?? 1) + 1) } });
  };
  /** Reviver (Diamond Meme): volta com 100% de vida, no mesmo estado da luta. */
  const handleRevive = () => {
    if (!payRevive()) return false;
    return true;
  };
  const handleRevived = () => {
    p1.revive();
    clearDamageCause();
    koNotedRef.current = false;
    if (carryStoryHp) setStoryHp(1);
    phaseRef.current = 'fight';
    setPhase('fight');
  };
  const handleDeclineDeath = () => {
    endRound();
  };
  /** Como/por quem o jogador morreu (aviso contextual); null = sem informação. */
  const deathText = describeDeath(lastDamageCause(), t);
  /** Derrota aceita: volta ao mundo e o mundo leva o jogador ao checkpoint. */
  const goCheckpoint = () => {
    siegeLose(); // perdeu no meio do cerco: recomeça da onda 1
    if (carryStoryHp) requestRespawn();
    router.back();
  };

  const startRematch = () => {
    rankDoneRef.current = false;
    setDiffHint(null);
    trainingRef.reset();
    tallyRef.current = new FightTally();
    statsDoneRef.current = false;
    noteStat('rematches');
    feeRef.current = false;
    setFeePaid(null);
    p1.roundsWon = 0;
    p2.roundsWon = 0;
    roundNumberRef.current = 1;
    setRoundNumber(1);
    setWins({ p1: 0, p2: 0 });
    startRoundIntro();
  };

  const handleP1Aura = (pressed: boolean) => {
    if (pressed) command(() => p1.startCharge());
    else p1.stopCharge();
    return !pressed || !p1.isMoveHeld();
  };

  const scale = Math.min(width / ARENA_W, height / ARENA_H);
  // React Native scales around an element's own centre by default, and
  // this transform list applies translate before scale - so scale can't
  // move the centre, only grow/shrink around wherever translate put it.
  // That means centring the arena is just "translate its own centre to
  // the screen's centre" - the ARENA_W*scale/2 terms that would appear
  // for a naive top-left offset cancel out entirely. Written the naive
  // way instead, the box drifts toward the bottom-right by
  // ARENA_W*(1-scale)/2 on any screen where scale != 1, i.e. on every
  // real phone - see docs/AUDIT.md, this is the off-centre battle arena.
  const offsetX = width / 2 - ARENA_W / 2;
  const offsetY = height / 2 - ARENA_H / 2;

  const champion = p1.roundsWon > p2.roundsWon ? p1 : p2;
  // Tremor curto nos golpes fortes (some sozinho em ~140 ms; parado na pausa). Mesmo array de transform sempre.
  const reduceFx = !!settings.reduceFx;
  const shake = paused ? { x: 0, y: 0 } : calmShake(shakeOffset(fxRef.current), reduceFx);
  const fx = fxRef.current;
  // Vitória juicy (relógio em ms; -1 = sem vitória nesta tela). Tudo abaixo é só desenho: nada daqui muda o resultado.
  const uv = calmUltimate(ultRef.visual(), reduceFx);
  const jo = juiceOpts();
  const cam: { zoom: number; tx: number; ty: number; roll?: number } = paused ? { zoom: 1, tx: 0, ty: 0 } : calmCamera(camRef.visual(ARENA_W, ARENA_H), reduceFx);
  const jClock = juiceClockRef.current;
  const p1Pct = Math.max(0, p1.health / p1.maxHealth);
  const nearP1 = phase === 'fight' ? nearKoFrame(p1Pct, jClock, jo) : nearKoFrame(0, jClock, jo);
  const nearP2 = phase === 'fight' && !p2IsCpu ? nearKoFrame(Math.max(0, p2.health / p2.maxHealth), jClock, jo) : nearKoFrame(0, jClock, jo);
  const comboWord = wordsRef.visual(jo);
  const introFight = phase === 'intro' && introLabel(phaseTimerRef.current) === 'fight';
  const announceKind = introFight ? 'fight' : isFinalRound(p1.roundsWon, p2.roundsWon, ROUNDS_TO_WIN) ? 'final' : 'round';
  const announceAge = introFight ? Math.max(0, FIGHT_MS - phaseTimerRef.current) : Math.max(0, INTRO_MS - phaseTimerRef.current);
  const announceText = announceKind === 'fight' ? t('battle_fight') : announceKind === 'final' ? t('battle_final_round') : `${t('battle_round')} ${roundNumber}`;
  const vt = phase === 'matchEnd' && victoryOn.current && !replaying ? victoryT.current : -1;
  const vFlip: FlipFrame | null = vt >= 0 ? flipFrame(vt, champion.facing) : null;
  const vInfo = vt >= 0 ? infoAlpha(vt) : 1;
  const vU = Math.min(width / ARENA_W, height / ARENA_H);
  const vTop = height * 0.075; // abaixo do aviso de conquista, que aparece no alto da tela
  const vHeaderH = vTop + Math.max(30, 96 * vU) * 1.12 + Math.max(26, 64 * vU) * 1.15 + 12;
  const vCx = champion.x + champion.drawWidth / 2;
  const vCy = champion.y + champion.getReferenceHeight() / 2;
  const age = cineAge();
  const cine = age >= 0 ? bossCineFrame(age, cineOptsRef.current) : null;
  const boss = bossPresentation({ bossName: (setup.boss ?? setup.storyBoss)?.name, title: setup.title, fighterName: p2.name });
  const bossName = trStory(boss.name);
  const bossSubtitle = boss.subtitle ? trStory(boss.subtitle) : undefined;
  const bossCx = p2.x + p2.drawWidth / 2;
  const bossCy = p2.y + p2.getReferenceHeight() / 2;
  // Zoom em direção ao chefe: o ponto focado fica parado na tela (mesma conta da CameraKick).
  const cineZoom = cine ? 1 + cine.zoom : 1;
  const cineTx = cine ? (ARENA_W / 2 - bossCx) * cine.zoom : 0;
  const cineTy = cine ? (ARENA_H / 2 - bossCy) * cine.zoom : 0;

  return (
    <View style={styles.root}>
      <View style={[styles.arena, { width: ARENA_W, height: ARENA_H, transform: [{ translateX: offsetX + (shake.x + uv.shakeX + cam.tx) * scale + cineTx * scale }, { translateY: offsetY + (shake.y + uv.shakeY + cam.ty) * scale + cineTy * scale }, { scale: scale * uv.zoom * cam.zoom * cineZoom }, ...(cam.roll ? [{ rotate: `${cam.roll.toFixed(2)}deg` }] : [])] }]}>
        <Image source={stageArt(stageKey, ambience ? stageVariantForLight(ambience.light) : 'day')} resizeMode="cover" style={styles.arenaBg} />
        {/* a hora do dia já vem pintada na arte (dia / entardecer / noite): o véu escuro/laranja não é mais aplicado, só o tom da ilha */}
        {ambience && <BattleSkyOverlay light={1} phase="day" tint={ambience.tint} />}
        {vt >= 0 && <VictoryBackLayer t={vt} light={settings.lightMode} cx={vCx} cy={vCy} arenaW={ARENA_W} arenaH={ARENA_H} />}
        <UltimateBackLayer v={uv} arenaW={ARENA_W} arenaH={ARENA_H} />
        {cine && <BossStageDim f={cine} />}
        {cine && <BossGlow f={cine} cx={bossCx} cy={bossCy} size={p2.getReferenceHeight()} friendly={!!setup.boss?.friendly} />}
        {vt < 0 && [p1, p2].map((f, i) => (
          <FighterShadow key={i} cx={f.x + f.drawWidth / 2} feetY={f.y + f.getReferenceHeight()} groundY={groundFeetY} bodyWidth={f.drawWidth * 0.8} />
        ))}
        <FighterSprite fighter={p1} withGear victory={champion === p1 ? vFlip : null} charge={chargePoseOf(p1, jClock, jo)} />
        {(!cine || cine.visible) && <FighterSprite fighter={p2} victory={champion === p2 ? vFlip : null} charge={cine ? { lift: cine.lift, shiftX: 0, scaleX: cine.scaleX, scaleY: cine.scaleY } : chargePoseOf(p2, jClock, jo)} />}
        {vt >= 0 && <VictoryFrontLayer t={vt} light={settings.lightMode} cx={vCx} cy={vCy} size={champion.getReferenceHeight() * 0.9} arenaW={ARENA_W} arenaH={ARENA_H} />}
        {ambience && ambience.weather !== 'clear' && settings.weatherParticles && (
          <WeatherLayer width={ARENA_W} height={ARENA_H} weather={ambience.weather} flashKey={0} paused={paused} intensity={settings.lightMode ? 0.25 : 0.55} />
        )}
        {effects.map((e) => (
          <SpriteEffect key={e.id} name={e.name} x={e.x} y={e.y} size={e.size} onDone={() => removeEffect(e.id)} />
        ))}
        {fx.particles.map((p, i) => {
          const v = particleVisual(p);
          if (p.shape === 'ring') {
            return <View key={i} testID="fx-ring" pointerEvents="none" style={{ position: 'absolute', left: p.x - v.size / 2, top: p.y - v.size / 2, width: v.size, height: v.size, borderRadius: v.size / 2, borderWidth: Math.max(2, v.size * 0.07), borderColor: `rgba(${p.color},${v.alpha})` }} />;
          }
          if (p.shape === 'streak') {
            // risco comprido na direção do movimento: largura = comprimento, altura fina
            return <View key={i} testID="fx-streak" pointerEvents="none" style={{ position: 'absolute', left: p.x - v.size / 2, top: p.y - 2, width: v.size, height: 4, borderRadius: 2, backgroundColor: `rgba(${p.color},${v.alpha})`, transform: [{ rotate: `${streakAngle(p).toFixed(1)}deg` }] }} />;
          }
          return (
            <View
              key={i}
              testID={p.shape === 'ember' ? 'fx-ember' : undefined}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: p.x - v.size / 2,
                top: p.y - v.size / 2,
                width: v.size,
                height: v.size,
                borderRadius: p.shape === 'ember' ? v.size * 0.2 : v.size / 2,
                backgroundColor: `rgba(${p.color},${v.alpha})`,
                ...(p.shape === 'ember' ? { transform: [{ rotate: '45deg' }] } : null),
              }}
            />
          );
        })}
        <UltimateFrontLayer v={uv} label={t('ult_impact')} arenaW={ARENA_W} arenaH={ARENA_H} />
        {fx.numbers.map((n) => {
          const v = numberVisual(n);
          return (
            <View
              key={n.id}
              testID={`damage-number:${n.kind}`}
              nativeID={`dmg-${n.id}`}
              pointerEvents="none"
              style={[styles.dmgWrap, { left: n.x - 130, top: n.y - n.size / 2, opacity: v.opacity, transform: [{ translateY: v.dy }, { scale: v.scale }] }]}
            >
              {n.label ? <Text style={styles.dmgLabel}>{n.label}</Text> : null}
              <Text style={[styles.dmgNumber, { fontSize: n.size, color: n.color }]}>{n.text}</Text>
            </View>
          );
        })}

        <NearKoVignette alpha={nearP1.vignette} arenaW={ARENA_W} arenaH={ARENA_H} />
        {comboWord && <ComboWordPop v={comboWord} text={t(`combo_word_${comboWord.index + 1}`)} arenaW={ARENA_W} />}

        {/* HUD entra junto com o fim da cena de chefe (fora dela fica parado no lugar) */}
        <View testID="battle-hud" pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: cine ? cine.hud : 1, transform: [{ translateY: cine ? -40 * (1 - cine.hud) : 0 }] }]}>
        {vt < 0 && <View style={styles.hudTop}>
          <HealthBlock fighter={p1} align="left" shown={drainRef.p1.shown} barShake={nearP1.barShake} ultGlow={ultReadyFrame(jClock, jo)} />
          <Text style={[styles.timer, seconds <= 10 && styles.timerLow]}>{seconds}</Text>
          <HealthBlock fighter={p2} align="right" shown={drainRef.p2.shown} barShake={nearP2.barShake} ultGlow={p2IsCpu ? undefined : ultReadyFrame(jClock, jo)} />
        </View>}
        {vt < 0 && <View style={styles.roundPips}>
          <RoundPips wins={p1.roundsWon} total={ROUNDS_TO_WIN} />
          <RoundPips wins={p2.roundsWon} total={ROUNDS_TO_WIN} />
        </View>}
        </View>

        {banner && vt < 0 && (
          <View pointerEvents="none" style={[styles.centerWrap, { top: 150 }]}>
            <Text style={[styles.centerText, styles.centerTextRed, { fontSize: banner.length > 34 ? 24 : 38 }]}>{banner}</Text>
          </View>
        )}

        {vt < 0 && <ComboCounter v={calmCombo(comboRef.visual(), reduceFx)} label={t('combo_label')} />}

        {(() => {
          // Combo da suprema do Gadigago (Troféu da Revanche): contador discreto, só enquanto houver combo.
          const combo = supremeHudStacks(p1);
          if (!combo || combo.current <= 0) return null;
          return (
            <View pointerEvents="none" style={[styles.centerWrap, { top: 112 }]} testID="supreme-combo">
              <Text style={[styles.centerText, { fontSize: 18, color: combo.current >= combo.max ? '#ff9a28' : '#ffd23c' }]}>
                {t(combo.key).replace('{n}', String(combo.current)).replace('{max}', String(combo.max))}
              </Text>
            </View>
          );
        })()}

        {/* Sea Beast, fase 2 em diante: fôlego do jogador (volta quando o chefe sobe) e correnteza em curso */}
        {brainRef.current?.submerged && (
          <View pointerEvents="none" style={styles.seaHud} testID="sea-breath">
            <Text style={styles.seaHudLabel}>{t('sea_breath_label')}</Text>
            <View style={styles.seaBarBg}>
              <View
                style={{
                  height: '100%',
                  width: `${currentBreathMods().infinite ? 100 : Math.max(0, Math.min(1, brainRef.current.breath.sec / (24 + currentBreathMods().capacitySec))) * 100}%`,
                  backgroundColor: currentBreathMods().infinite ? '#ffffff' : brainRef.current.breath.empty ? '#ff3b30' : '#3ec6ff',
                }}
              />
            </View>
            <Text style={styles.seaHudLabel}>{currentBreathMods().infinite ? '∞' : brainRef.current.current ? (brainRef.current.current.dir < 0 ? '⟵' : '⟶') : ''}</Text>
          </View>
        )}

        {introFight && setup.kind !== 'tower' && <AnnounceFlash kind="fight" age={announceAge} opts={jo} arenaW={ARENA_W} arenaH={ARENA_H} />}
        {phase === 'intro' && !cine && (
          <View pointerEvents="none" style={styles.centerWrap}>
            {setup.kind === 'tower' && (
              <Text style={styles.centerTextGold}>
                {t('tower_floor')} {setup.floor}
              </Text>
            )}
            {/* Rounds seguintes (e ondas sem chefe) mostram o painel junto do ROUND; no 1º round de chefe ele já saiu na cena. */}
            {(setup.bossFight || (setup.kind === 'quest' && !!setup.title)) && !(setup.bossFight && roundNumber === 1) && (
              <BossIntroPanel age={Math.max(0, INTRO_MS - phaseTimerRef.current)} name={bossName} title={bossSubtitle} hpPct={Math.max(0, p2.health / p2.maxHealth)} opts={jo} />
            )}
            {setup.kind === 'tower' ? (
              <Text style={styles.centerText} testID="battle-intro-label">
                {''}
              </Text>
            ) : (
              <RoundAnnounce kind={announceKind} text={announceText} age={announceAge} opts={jo} />
            )}
            {roundNumber === 1 && (
              <Text style={styles.hint}>{t('battle_hint_controls')}</Text>
            )}
          </View>
        )}

        {phase === 'roundEnd' && (
          <View pointerEvents="none" style={styles.centerWrap}>
            <Text style={[styles.centerText, styles.centerTextRed]}>{roundEndReason === 'time' ? t('battle_time_up') : t('battle_ko')}</Text>
            <Text style={styles.centerTextGold}>
              {roundEndReason === 'ko' && p1.isKO && p2.isKO
                ? t('battle_draw')
                : roundEndReason === 'time' && p1.health === p2.health
                ? t('battle_draw_round')
                : `${(roundEndReason === 'ko' ? p2.isKO : p1.health > p2.health) ? p1.name : p2.name} ${t('battle_wins_round')}`}
            </Text>
          </View>
        )}
      </View>

      {cine && <BossCinemaFrame f={cine} screenH={height} skipLabel={t('boss_cine_skip')} onSkip={skipCinematic} />}
      {cine && cine.panelAge >= 0 && (
        // Nome, título e vida do chefe em coordenadas da TELA (não da arena): não treme, não é cortado pelo zoom e cabe em qualquer tamanho.
        <View pointerEvents="none" testID="boss-cine-panel" style={[styles.cinePanel, { top: height * 0.2, opacity: cine.panelAlpha, transform: [{ scale: Math.min(1, width / 760, height / 480) }] }]}>
          <BossIntroPanel age={cine.panelAge} name={bossName} title={bossSubtitle} hpPct={Math.max(0, p2.health / p2.maxHealth)} opts={jo} />
        </View>
      )}

      {(phase === 'fight' || phase === 'intro') && !paused && <PauseButton onPress={() => setPaused(true)} offset={BATTLE_PAUSE_OFFSET} />}

      {phase === 'downed' && (
        <DefeatOverlay
          fee={chargesFee ? currentDeathFee() : 0}
          coins={getCoins()}
          diamonds={account.diamonds}
          reviveCost={REVIVE_COST}
          declineLabel={t('death_accept')}
          cause={describeDeath(lastDamageCause(), t)}
          onRevive={handleRevive}
          onRevived={handleRevived}
          onDecline={handleDeclineDeath}
        />
      )}

      {phase === 'matchEnd' && !replaying && (
        <View style={[styles.overlay, vt >= 0 && { backgroundColor: `rgba(0,0,0,${0.72 * vInfo})`, paddingTop: vHeaderH }]} pointerEvents={vt >= 0 && vInfo < 0.5 ? 'none' : 'auto'}>
          {isSpecial && granted && granted.gems > 0 && <FloatingGain amount={granted.gems} testID="versus-diamonds" />}
          {!isSpecial && !isQuestBattle && versusGain > 0 && <FloatingGain amount={versusGain} testID="versus-diamonds" />}
          <View style={{ alignItems: 'center', opacity: vInfo }}>
          {vt >= 0 && (() => {
            const sc = starCriteria(victoryResultRef.current);
            return <StarCriteriaStrip c={sc} labels={[t('star_rule_1'), t('star_rule_2'), t('star_rule_3')]} detail={t('star_rules_detail').replace('{n}', String(sc.roundsLost)).replace('{p}', String(sc.hpPercent))} />;
          })()}
          {isSpecial ? (
            granted ? (
              <>
                {setup.kind !== 'boss' && (
                  <Text style={[styles.overlayTitle, { marginBottom: 6 }]}>
                    {setup.kind === 'tower' ? `${t('tower_floor')} ${setup.floor}` : t('rival_victory')}
                  </Text>
                )}
                {setup.kind === 'boss' && <Text style={[styles.bossDown, { marginBottom: 14, fontSize: 22 }]} testID="boss-victory-name">{bossName.toUpperCase()}</Text>}
                <RewardChips coins={granted.coins} xp={granted.xp} loot={granted.lines} unlocks={granted.unlocks} testID="victory-rewards" />
                {setup.kind === 'tower' ? (
                  <>
                    <MenuButton label={`${t('tower_next')} ${(setup.floor ?? 1) + 1}`} onPress={nextFloor} />
                    <View style={{ height: 12 }} />
                    <MenuButton label={t('tower_leave')} variant="ghost" onPress={leaveTower} />
                  </>
                ) : (
                  <MenuButton label={t('battle_continue')} onPress={() => router.back()} />
                )}
              </>
            ) : setup.kind === 'tower' ? (
              <>
                <Text style={styles.overlayTitle}>{t('tower_fell')}</Text>
                {deathText && <Text style={styles.questRewardText} testID="death-cause">{deathText}</Text>}
                <Text style={styles.questRewardText}>
                  {t('tower_floor')} {setup.floor}
                </Text>
                <MenuButton label={t('tower_back')} onPress={leaveTower} />
              </>
            ) : (
              <>
                <Text style={styles.overlayTitle}>{deathText ?? t('quest_defeat')}</Text>
                {feePaid && (
                  <Text style={styles.questRewardText} testID="death-fee">
                    {t('death_fee')}: -{feePaid.fee} {CURRENCY_ABBR}  ·  {t('death_balance')}: {feePaid.balance} {CURRENCY_ABBR}
                  </Text>
                )}
                {/* Sem "tentar de novo": para tentar outra vez é preciso renascer no checkpoint e voltar até o local da luta. */}
                <MenuButton label={carryStoryHp ? t('death_checkpoint') : t('quest_give_up')} variant="ghost" onPress={goCheckpoint} />
              </>
            )
          ) : isQuestBattle ? (
            // STORY quest fight: nunca oferece "revanche"/"menu"/"tentar de novo" - o único caminho é voltar ao mundo
            // (e, se perdeu, renascer no checkpoint e caminhar de volta até a luta).
            <>
              <Text style={styles.overlayTitle}>{siegeNext ? t('siege_wave_cleared').replace('{n}', String(siegeNext.wave - 1)).replace('{total}', String(siegeNext.total)) : questReward !== null ? (params.questId === 'final_meme_fighter' ? t('quest_final_victory') : t('quest_victory')) : (deathText ?? t('quest_defeat'))}</Text>
              {!siegeNext && questReward !== null && setup.bossFight && <Text style={styles.bossDown} testID="boss-victory-name">{bossName.toUpperCase()}</Text>}
              {siegeNext && siegeNext.gifts.length > 0 && <Text style={styles.questRewardText}>{`${t('siege_ally_gift')} ${siegeNext.gifts.join(', ')}`}</Text>}
              {siegeNext && <MenuButton label={t('siege_next')} onPress={() => router.replace({ pathname: '/battle', params: { ...params, siegeWave: String(siegeNext.wave), siegeTotal: String(siegeNext.total) } } as never)} />}
              {!siegeNext && questReward !== null && <RewardChips coins={questReward} testID="quest-reward" />}
              {siegeNext ? null : questReward !== null ? (
                <MenuButton label={t('battle_continue')} onPress={() => router.back()} />
              ) : (
                <>
                  {feePaid && (
                    <Text style={styles.questRewardText} testID="death-fee">
                      {t('death_fee')}: -{feePaid.fee} {CURRENCY_ABBR}  ·  {t('death_balance')}: {feePaid.balance} {CURRENCY_ABBR}
                    </Text>
                  )}
                  <MenuButton label={carryStoryHp ? t('death_checkpoint') : t('quest_give_up')} variant="ghost" onPress={goCheckpoint} />
                </>
              )}
            </>
          ) : (
            <>
              {/* contra a CPU, com a faixa de VITÓRIA na tela, o campeão é o jogador: repetir o nome só polui */}
              {(vt < 0 || !p2IsCpu) && <Text style={styles.overlayTitle}>{champion.name + ' ' + t('battle_wins_match')}</Text>}
              
              <RematchEmphasis streakLabel={streakVisible(streakRef.current) && streakRef.current ? `${streakRef.current.key === 'p1' ? p1.name : p2.name}: ${t('versus_streak').replace('{n}', String(streakRef.current.count))}` : null}>
                <MenuButton label={t('battle_rematch')} onPress={startRematch} />
              </RematchEmphasis>
              {diffHint && (
                <Pressable onPress={() => router.replace({ pathname: '/battle', params: { ...params, difficulty: diffHint.suggested } } as never)} testID="difficulty-hint" style={styles.hintBox}>
                  <Text style={styles.hintText}>{t(diffHint.kind === 'easier' ? 'hint_easier' : 'hint_harder').replace('{n}', String(diffHint.streak)).replace('{level}', t(`difficulty_${difficulty}`)).replace('{suggested}', t(`difficulty_${diffHint.suggested}`))}</Text>
                </Pressable>
              )}
              <View style={{ height: 10 }} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {replayBuf.canReplay() && <MenuButton fit variant="ghost" label={t('replay_button')} onPress={startReplay} />}
                <MenuButton fit label={t('battle_menu')} variant="ghost" onPress={() => router.push('/')} />
              </View>
            </>
          )}
          </View>
        </View>
      )}

      {vt >= 0 && <VictoryHeader t={vt} stars={victoryStarCount.current} label={t('victory_banner')} u={vU} top={vTop} />}

      {tutorialRef.current && !tutorialRef.current.done && phase === 'fight' && !paused && (
        <TutorialPrompt tutorial={tutorialRef.current} t={t} onSkip={() => { tutorialRef.current?.skip(); setFightTutorial(false); tick((n) => n + 1); }} />
      )}
      {isTraining && phase !== 'matchEnd' && !paused && <TrainingPanel log={trainingRef} t={t} onReset={() => { trainingRef.reset(); tick((n) => n + 1); }} />}
      {replaying && <ReplayOverlay label={t('replay_label')} skipLabel={t('replay_skip')} onSkip={endReplay} />}

      {paused && (
        <View style={styles.overlay}>
          <Text style={styles.overlayTitle}>{t('battle_paused')}</Text>
          <MenuButton
            label={t('battle_continue')}
            onPress={() => {
              setPaused(false);
            }}
          />
          <View style={{ height: 12 }} />
          <MenuButton label={isQuestBattle ? t('quest_give_up') : t('battle_exit_menu')} variant="danger" onPress={() => (setup.kind === 'tower' ? leaveTower() : isQuestBattle ? router.back() : router.push('/'))} />
        </View>
      )}

      {phase !== 'matchEnd' && !paused && !cine && (
        // Same two components world/story mode uses, not a look-alike copy
        // - see docs/AUDIT.md ("deixe igual do modo história"). P2's old
        // same-device controls (side="right") don't render any more:
        // "jogador vs jogador" is being rebuilt as real online multiplayer,
        // not pass-the-phone, so for now P2 simply has no local input.
        <>
          <DPad onPress={handleP1Dir} />
          <ActionCluster
            onJump={() => command(() => p1.jump())}
            onStrong={() => command(() => p1.startAttack('strong'))}
            onSuper={() => command(() => p1.startAttack('ultimate'))}
            onFlash={() => command(() => p1.startAttack('flash'))}
            onShieldChange={(v) => {
              held1.current.shield = v;
              return !v || !p1.isMoveHeld();
            }}
            onAuraChange={handleP1Aura}
            onItemMenu={() => setItemMenuOpen((v) => !v)}
          />
          {loadoutMode ? (
            <LoadoutMenu visible={itemMenuOpen} items={loadout1} onClose={() => setItemMenuOpen(false)} onUse={handleUseItem} anchor={itemAnchor} />
          ) : (
            <EquipMenu visible={itemMenuOpen} onClose={() => setItemMenuOpen(false)} onUse={handleUseItem} anchor={itemAnchor} />
          )}
          {itemToast && (
            <View style={styles.itemToast} pointerEvents="none">
              <Text style={styles.itemToastText}>{itemToast}</Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

/** Pose de carga do ultimate, por personagem: só aparência, durante os 300 ms de startup que já existem. */
function chargePoseOf(f: Fighter, tMs: number, o: JuiceOpts): PoseFrame {
  const a = f.currentAttack;
  if (!a || a.type !== 'ultimate' || a.phase !== 'startup') return POSE_IDLE;
  return chargePoseFrame(f.characterKey, a.timer / 300, tMs, o);
}

function FighterSprite({ fighter, withGear, victory, charge = POSE_IDLE }: { fighter: Fighter; withGear?: boolean; victory?: FlipFrame | null; charge?: PoseFrame }) {
  const poseKey = resolvePose(fighter.characterKey, fighter.currentSpriteKey);
  // Cosméticos (só o jogador, p1): skin troca o sprite; capa fica atrás e chapéu por cima.
  const cos = withGear && canWearCosmetics(fighter.characterKey) ? getEquipped() : null;
  const skinId = cos ? cos.skin : null;
  useEffect(() => {
    if (cos) preloadBodySprites(fighter.characterKey, skinId);
  }, [cos, fighter.characterKey, skinId]);
  const source = cos ? getBodySprite(fighter.characterKey, poseKey, cos.skin) : getSprite(fighter.characterKey, poseKey);
  const frameAspect = SPRITE_ASPECTS[fighter.characterKey][poseKey] ?? 1;
  const refHeight = fighter.getReferenceHeight();
  // Height is always the idle reference height - never recalculated per
  // pose - so the fighter's vertical size never changes between frames.
  // Any difference between a pose's own aspect ratio and the idle one
  // (e.g. dogking's "flash" pose, cropped much taller/narrower than its
  // idle) now shows up as WIDTH instead, growing/shrinking sideways from
  // the fighter's own horizontal centre. Previously this was the other
  // way around (fixed width, height derived from each pose's own
  // aspect), which is what made the character visibly grow/shrink
  // upward mid-attack.
  const frameWidth = refHeight * frameAspect;
  const xOffset = (fighter.drawWidth - frameWidth) / 2;

  const flicker = fighter.state === 'hurt' && Math.floor(fighter.hitstunTimer / 60) % 2 === 0;
  // Flash branco ao levar golpe: cheio na primeira metade (~65 ms) e some até 130 ms. Só aparência (ver Fighter.hitFlashTimer).
  const flashFrac = fighter.hitFlashTimer / HIT_FLASH_MS;
  const flashA = calmHitFlash(fighter.hitFlashTimer > 0 ? fighter.hitFlashPower * (flashFrac > 0.5 ? 1 : flashFrac * 2) : 0, !!getSettings().reduceFx);
  // Recuo + amassado do sprite atingido (ancorado nos pés), também só aparência.
  const rv = reactionVisual(fighter.reactPower, fighter.reactTimer, fighter.reactDur, fighter.reactDir);
  // Silhueta do quadro atual: o mesmo recorte do sprite, então o flash/tint acompanha o formato de qualquer lutador (dragões inclusive).
  const silhouetteBox = { position: 'absolute' as const, left: xOffset, top: 0, width: frameWidth, height: refHeight };

  // Held weapon/shield (p1 only): pinned to the hand of the current frame.
  let gearNode: React.ReactNode = null;
  if (withGear && canHoldWeapon(fighter.characterKey)) {
    const g = getGear();
    const hand = getHandAnchor(fighter.characterKey, poseKey);
    if ((g.weapon || g.shield) && hand) {
      const atk = fighter.currentAttack;
      const phase: SwingPhase = atk && atk.type !== 'ultimate' ? (atk.phase === 'startup' ? 'windup' : atk.phase === 'active' ? 'swing' : undefined) : undefined;
      gearNode = (
        <HeldGear
          weapon={g.weapon}
          shield={g.shield}
          box={{ left: xOffset, top: 0, width: frameWidth, height: refHeight }}
          hand={hand}
          charH={refHeight}
          dir={fighter.facing}
          poseKey={poseKey}
          phase={phase}
        />
      );
    }
  }

  const ultActive = fighter.currentAttack?.type === 'ultimate' && fighter.currentAttack.phase !== 'recovery';
  const ultAspect = SPRITE_ASPECTS[fighter.characterKey].ult ?? 1;
  const ultW = fighter.ultEffectWidth;
  const ultH = ultW / ultAspect;
  const ultY = (refHeight - ultH) / 2;

  return (
    <View
      style={[
        styles.fighterBox,
        {
          left: fighter.x,
          top: fighter.y,
          width: fighter.drawWidth,
          height: refHeight,
          // Always a real array, never `undefined`. Toggling a style's
          // `transform` between an array and `undefined` is what crashes
          // RN's Fabric renderer with "Cannot read property 'forEach' of
          // null" (the native side receives a bare `null` for the
          // removed value, and processTransform doesn't guard against
          // that - see docs/AUDIT.md). A `0deg` rotation is a no-op, so
          // this looks identical to before but never removes the prop.
          // Vitória: o pulo (translateY) e o giro do Victory Flip entram aqui; o array tem sempre os mesmos 2 itens.
          transform: [{ translateY: (victory ? victory.lift : 0) + charge.lift }, { rotate: fighter.state === 'ko' && !hasPose(fighter.characterKey, 'ko') ? '90deg' : `${victory ? victory.rotate : 0}deg` }],
        },
      ]}
    >
      {/* Wrapper da reação de golpe: recuo/amassado com a base nos pés. A rotação do KO fica no View de fora. */}
      <View style={{ position: 'absolute', left: 0, top: 0, width: fighter.drawWidth, height: refHeight, transformOrigin: '50% 100%', transform: [{ translateX: rv.shiftX + charge.shiftX }, { scaleX: rv.scaleX * (victory ? victory.scaleX : 1) * charge.scaleX }, { scaleY: rv.scaleY * (victory ? victory.scaleY : 1) * charge.scaleY }] }}>
      {cos && <CapeLayer characterKey={fighter.characterKey} poseKey={poseKey} box={{ left: xOffset, top: 0, width: frameWidth, height: refHeight }} dir={fighter.facing} cosmeticId={cos.cape} />}
      <Image
        source={source}
        resizeMode="stretch"
        style={[{ position: 'absolute', left: xOffset, top: 0, width: frameWidth, height: refHeight }, { transform: [{ scaleX: fighter.facing }] }]}
      />
      {cos && <HatLayer characterKey={fighter.characterKey} poseKey={poseKey} box={{ left: xOffset, top: 0, width: frameWidth, height: refHeight }} dir={fighter.facing} cosmeticId={cos.hat} />}
      {withGear && gearNode}
      {STATUS_KINDS.filter((k) => fighter.hasStatus(k)).map((k) => (
        // Tint do status (veneno, gelo...) na silhueta do quadro: com os quadros largos dos sprites novos o retângulo antigo aparecia.
        <Image key={k} source={source} resizeMode="stretch" style={[silhouetteBox, { tintColor: `rgb(${STATUS_COLOR[k]})`, opacity: 0.35, transform: [{ scaleX: fighter.facing }] }]} />
      ))}
      {fighter.hasStatus('stun') && <GameIcon name="star" size={30} style={{ position: 'absolute', left: fighter.drawWidth / 2 - 15, top: -30 }} />}
      {fighter.invulnTimer > 0 && <View style={[styles.shieldGlow, { width: fighter.drawWidth, height: refHeight, borderColor: 'rgba(255,90,40,0.8)', backgroundColor: 'rgba(255,90,40,0.18)' }]} />}
      {fighter.state === 'hurt' && (
        // Tint vermelho de dor (mesmo piscar de antes), agora na silhueta do sprite e não num retângulo.
        <Image source={source} resizeMode="stretch" style={[silhouetteBox, { tintColor: '#ff3c3c', opacity: flicker ? 0.55 : 0.25, transform: [{ scaleX: fighter.facing }] }]} />
      )}
      {flashA > 0 && (
        // Flash branco do golpe recebido: a silhueta do quadro atual, toda branca.
        <Image testID="hit-flash" source={source} resizeMode="stretch" style={[silhouetteBox, { tintColor: '#ffffff', opacity: flashA, transform: [{ scaleX: fighter.facing }] }]} />
      )}
      {fighter.state === 'shield' && <ShieldGif cx={xOffset + frameWidth / 2} cy={refHeight * 0.55} size={Math.max(frameWidth, refHeight) * 1.15} />}
      {fighter.state === 'charge' && !hasPose(fighter.characterKey, 'charge') && <AuraEffect active width={fighter.drawWidth} height={refHeight} />}
      {ultActive && (
        <Image
          source={getSprite(fighter.characterKey, 'ult')}
          resizeMode="stretch"
          style={{ position: 'absolute', left: fighter.drawWidth * 0.75, top: ultY, width: ultW, height: ultH }}
        />
      )}
      </View>
    </View>
  );
}

/** `shown` é a barra VISUAL (Smooth Drain); a cor continua vindo da vida real. */
function HealthBlock({ fighter, align, shown, barShake = 0, ultGlow }: { fighter: Fighter; align: 'left' | 'right'; shown: number; barShake?: number; ultGlow?: { glow: number; scale: number } }) {
  const pct = Math.max(0, fighter.health / fighter.maxHealth);
  const energyPct = Math.max(0, fighter.energy / fighter.maxEnergy);
  const healthColor = pct > 0.5 ? '#2ecc71' : pct > 0.25 ? '#f1c40f' : '#e74c3c';
  const energyColor = energyPct >= 1 ? '#f39c12' : '#3498db';
  const glowing = energyPct >= 1 && !!ultGlow;

  const active = STATUS_KINDS.filter((k) => fighter.hasStatus(k));
  return (
    <View style={{ width: 300, alignItems: align === 'left' ? 'flex-start' : 'flex-end', transform: [{ translateX: barShake }] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Text style={styles.fighterName}>{fighter.name}</Text>
        {fighter.hasPhases && fighter.phase >= 2 && <GameIcon name="fire" size={16} />}
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${shown * 100}%`, backgroundColor: healthColor, alignSelf: align === 'left' ? 'flex-start' : 'flex-end' }]} />
        {fighter.hasPhases && <View style={styles.phaseTick} />}
      </View>
      {active.length > 0 && (
        <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
          {active.map((k) => (
            <Text key={k} style={styles.statusIcon}>
              {STATUS_ICON[k]}
            </Text>
          ))}
        </View>
      )}
      {!fighter.noEnergy && (
        <View testID={energyPct >= 1 ? 'ult-ready' : undefined} style={[styles.barTrack, styles.energyTrack, glowing ? { borderColor: `rgba(255,214,90,${0.5 + 0.5 * (ultGlow?.glow ?? 0)})`, shadowColor: '#ffb020', shadowOpacity: ultGlow?.glow ?? 0, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } } : null, { transform: [{ scaleY: glowing ? ultGlow?.scale ?? 1 : 1 }] }]}>
          <View style={[styles.barFill, { width: `${energyPct * 100}%`, backgroundColor: energyColor, alignSelf: align === 'left' ? 'flex-start' : 'flex-end' }]} />
        </View>
      )}
    </View>
  );
}

function RoundPips({ wins, total }: { wins: number; total: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.pip, i < wins && styles.pipFilled]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  itemToast: {
    position: 'absolute',
    top: '28%',
    alignSelf: 'center',
    backgroundColor: 'rgba(10,10,18,0.85)',
    borderColor: '#B565E8',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  itemToastText: { color: '#FFD700', fontWeight: '800', fontSize: 14 },
  root: { flex: 1, backgroundColor: '#000' },
  arena: { position: 'absolute', left: 0, top: 0 },
  cinePanel: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bossDown: { color: '#ff5a4a', fontSize: 16, fontWeight: '900', letterSpacing: 3, marginBottom: 4 },
  arenaBg: { position: 'absolute', left: 0, top: 0, width: ARENA_W, height: ARENA_H },
  fighterBox: { position: 'absolute' },
  dmgWrap: { position: 'absolute', width: 260, alignItems: 'center' },
  dmgNumber: { fontWeight: '900', textAlign: 'center', textShadowColor: '#000', textShadowOffset: { width: 3, height: 3 }, textShadowRadius: 4 },
  dmgLabel: { color: '#ffd23f', fontWeight: '900', fontSize: 22, textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 3, marginBottom: -2 },
  shieldGlow: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: 999,
    backgroundColor: 'rgba(80,200,255,0.25)',
    borderWidth: 3,
    borderColor: 'rgba(120,220,255,0.6)',
  },
  hudTop: { position: 'absolute', top: 20, left: 30, right: 30, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  roundPips: { position: 'absolute', top: 76, left: 30, right: 30, flexDirection: 'row', justifyContent: 'space-between' },
  fighterName: { color: '#FFD700', fontWeight: '700', fontSize: 18, textShadowColor: '#000', textShadowRadius: 4 },
  barTrack: {
    width: 280,
    height: 14,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
    marginTop: 4,
  },
  energyTrack: { height: 8 },
  phaseTick: { position: 'absolute', left: '50%', top: 0, width: 2, height: '100%', backgroundColor: 'rgba(255,255,255,0.7)' },
  statusIcon: { fontSize: 18, textShadowColor: '#000', textShadowRadius: 4 },
  barFill: { height: '100%' },
  pip: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFD700' },
  pipFilled: { backgroundColor: '#FFD700' },
  timer: { color: '#FFD700', fontWeight: '800', fontSize: 32, textShadowColor: '#000', textShadowRadius: 6 },
  timerLow: { color: '#e74c3c' },
  centerWrap: { position: 'absolute', left: 0, right: 0, top: ARENA_H / 2 - 60, alignItems: 'center' },
  centerText: { color: '#FFD700', fontWeight: '800', fontSize: 46, textShadowColor: '#000', textShadowRadius: 10 },
  centerTextRed: { color: '#ff4444' },
  centerTextGold: { color: '#FFD700', fontSize: 32, fontWeight: '800', marginTop: 12, textShadowColor: '#000', textShadowRadius: 10 },
  hint: { color: '#fff', fontSize: 14, marginTop: 16, textAlign: 'center', textShadowColor: '#000', textShadowRadius: 4, paddingHorizontal: 20 },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center' },
  seaHud: { position: 'absolute', left: 16, bottom: 18, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,10,30,0.55)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  seaHudLabel: { color: '#bfe9ff', fontWeight: '800', fontSize: 11 },
  seaBarBg: { width: 110, height: 9, borderRadius: 5, borderWidth: 1, borderColor: '#bfe9ff', backgroundColor: 'rgba(0,0,0,0.6)', overflow: 'hidden' },
  hintBox: { marginTop: 8, maxWidth: 360, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12, backgroundColor: 'rgba(6,8,24,0.8)', borderWidth: 2, borderColor: '#26C6DA' },
  hintText: { color: '#dff7ff', fontSize: 12, fontWeight: '800', textAlign: 'center' },
  overlayTitle: { color: '#FFD700', fontWeight: '800', fontSize: 26, marginBottom: 24, textAlign: 'center', paddingHorizontal: 20 },
  questRewardText: { color: '#fff', fontSize: 15, fontWeight: '600', marginBottom: 20, marginTop: -12 },
});
