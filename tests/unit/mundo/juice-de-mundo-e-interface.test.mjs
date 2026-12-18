/**
 * Parte 7: juice do mundo e da interface (números flutuantes, faixa de missão, baú por raridade, ícones que voam, contador que rola,
 * aviso de conquista, critérios das estrelas, abertura de chefe, revanche e sequência, toque nos botões). Só apresentação.
 *   node tests/unit/mundo/juice-de-mundo-e-interface.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const W = require('../../../src/game/juicy/worldJuice.ts');
const V = require('../../../src/game/juicy/victorySequence.ts');
const { RARITY_COLOR, RARITY_ORDER } = require('../../../src/game/items/rarity.ts');
const { STRINGS_JUICY } = require('../../../src/game/i18n/stringsJuicy.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const ON = { light: false, reduce: false };
const LIGHT = { light: true, reduce: false };
const REDUCE = { light: false, reduce: true };

describe('números flutuantes', () => {
  it('sobem, estouram no começo e somem sem passar de 0 a 1 de opacidade', () => {
    const a = W.popFrame(0, ON);
    const peak = W.popFrame(180, ON);
    const end = W.popFrame(W.POP_LIFE_MS - 1, ON);
    assert.ok(a.scale < 1 && peak.scale > 1.2 && peak.scale <= 1.26);
    assert.ok(W.popFrame(600, ON).dy < a.dy);
    assert.ok(end.alpha < 0.05);
    for (let t = 0; t <= W.POP_LIFE_MS; t += 20) {
      const f = W.popFrame(t, ON);
      assert.ok(f.alpha >= 0 && f.alpha <= 1 && f.scale >= 0.5);
    }
  });
  it('modo leve dura menos e sobe menos; acessibilidade não estoura', () => {
    assert.ok(Math.abs(W.popFrame(900, LIGHT).dy) <= Math.abs(W.popFrame(900, ON).dy));
    assert.ok(W.popFrame(W.POP_LIFE_MS * 0.7, LIGHT).alpha < 0.05);
    for (let t = 0; t < 500; t += 25) assert.equal(W.popFrame(t, REDUCE).scale, 1);
  });
  it('a lista respeita o teto, tira os mais velhos, espalha os que nascem juntos e esvazia sozinha', () => {
    const l = new W.PopList();
    for (let i = 0; i < 30; i++) l.add({ x: i * 100, y: 0, text: `+${i}`, kind: 'coin' });
    assert.equal(l.items.length, W.POP_MAX);
    assert.equal(l.items[0].text, '+18');
    const m = new W.PopList();
    m.add({ x: 5, y: 5, text: 'a', kind: 'coin' });
    const b = m.add({ x: 8, y: 6, text: 'b', kind: 'xp' });
    assert.equal(b.slot, 1);
    m.step(W.POP_LIFE_MS + 5, ON);
    assert.equal(m.items.length, 0);
  });
  it('cada tipo tem cor própria', () => {
    assert.equal(new Set(Object.values(W.POP_COLORS)).size, Object.keys(W.POP_COLORS).length);
  });
});

describe('faixa dourada de missão', () => {
  it('entra passando um pouco do lugar, fica, sai e depois some', () => {
    let peak = 0;
    for (let t = 0; t <= W.BANNER.IN_MS; t += 10) peak = Math.max(peak, W.bannerGoldFrame(t, ON).slide);
    assert.ok(peak > 1);
    assert.equal(W.bannerGoldFrame(W.BANNER.IN_MS + 500, ON).slide, 1);
    assert.ok(W.bannerGoldFrame(W.BANNER_TOTAL_MS - 10, ON).slide < 0.2);
    assert.equal(W.bannerGoldFrame(W.BANNER_TOTAL_MS + 1, ON).alpha, 0);
    assert.equal(W.bannerGoldFrame(-5, ON).alpha, 0);
  });
  it('o brilho varre uma vez; sem brilho no modo leve e na acessibilidade', () => {
    assert.ok(W.bannerGoldFrame(W.BANNER.IN_MS + 400, ON).shine > 0);
    assert.equal(W.bannerGoldFrame(W.BANNER.IN_MS + 1500, ON).shine, -1);
    assert.equal(W.bannerGoldFrame(W.BANNER.IN_MS + 400, LIGHT).shine, -1);
    assert.equal(W.bannerGoldFrame(W.BANNER.IN_MS + 400, REDUCE).shine, -1);
  });
  it('a fila mostra uma por vez, na ordem, com pausa, e termina', () => {
    const q = new W.BannerQueue();
    q.push('A');
    q.push('B');
    q.step(16);
    assert.equal(q.current, 'A');
    assert.equal(q.pending, 1);
    q.step(W.BANNER_TOTAL_MS);
    assert.equal(q.current, null);
    q.step(W.BANNER.GAP_MS + 1);
    q.step(16);
    assert.equal(q.current, 'B');
    q.step(W.BANNER_TOTAL_MS);
    q.step(W.BANNER.GAP_MS + 1);
    q.step(16);
    assert.equal(q.current, null);
    assert.equal(q.pending, 0);
    q.push('C');
    q.clear();
    q.step(16);
    assert.equal(q.current, null);
  });
});

describe('baú pela raridade', () => {
  it('a cor vem da raridade; só moedas é dourado', () => {
    for (const r of RARITY_ORDER) assert.equal(W.chestSpec(r, ON).color, RARITY_COLOR[r]);
    assert.equal(W.chestSpec('coins', ON).color, '#ffd23f');
  });
  it('quanto mais rara, mais faíscas, anel maior e duração maior', () => {
    let prev = W.chestSpec(RARITY_ORDER[0], ON);
    for (const r of RARITY_ORDER.slice(1)) {
      const s = W.chestSpec(r, ON);
      assert.ok(s.count >= prev.count && s.radius > prev.radius && s.life > prev.life, r);
      prev = s;
    }
  });
  it('raios de luz só no épico em diante; modo leve corta metade das faíscas e os raios', () => {
    assert.equal(W.chestSpec('common', ON).rays, 0);
    assert.ok(W.chestSpec('legendary', ON).rays > 0);
    assert.equal(W.chestSpec('legendary', LIGHT).rays, 0);
    assert.ok(W.chestSpec('legendary', LIGHT).count <= Math.ceil(W.chestSpec('legendary', ON).count / 2) + 1);
    assert.equal(W.chestSpec('legendary', REDUCE).rays, 0);
  });
  it('faíscas são determinísticas, saem do centro e somem; o anel cresce e esmaece', () => {
    const spec = W.chestSpec('epic', ON);
    assert.deepEqual(W.chestSpark(3, spec, 200), W.chestSpark(3, spec, 200));
    const s0 = W.chestSpark(2, spec, 0);
    assert.ok(Math.abs(s0.x) < 1 && Math.abs(s0.y) < 1);
    assert.ok(W.chestSpark(2, spec, spec.life).alpha < 0.01);
    assert.ok(W.chestRing(0, spec).scale < W.chestRing(300, spec).scale);
    assert.ok(W.chestRing(spec.life, spec).alpha === 0);
  });
  it('o aviso do item usa a cor da raridade (comum fica dourado)', () => {
    assert.equal(W.lootToastColor('common'), '#FFD700');
    assert.equal(W.lootToastColor(undefined), '#FFD700');
    assert.equal(W.lootToastColor('rare'), RARITY_COLOR.rare);
  });
});

describe('ícone que voa', () => {
  const A = { x: 100, y: 300 };
  const B = { x: 700, y: 40 };
  it('começa na origem, termina no destino e a opacidade some no fim', () => {
    const s = W.flyFrame(0, A, B, ON);
    assert.ok(Math.hypot(s.x - A.x, s.y - A.y) < 1);
    const e = W.flyFrame(W.FLY_MS - 1, A, B, ON);
    assert.ok(Math.hypot(e.x - B.x, e.y - B.y) < 8);
    assert.ok(e.alpha < 0.3);
    assert.equal(W.flyFrame(W.FLY_MS, A, B, ON).alpha, 0);
    assert.equal(W.flyFrame(-1, A, B, ON).alpha, 0);
  });
  it('faz arco para cima (passa acima da reta) e encolhe ao chegar; acessibilidade vai reto e mais rápido', () => {
    const mid = W.flyFrame(W.FLY_MS / 2, { x: 0, y: 200 }, { x: 600, y: 200 }, ON);
    assert.ok(mid.y < 200);
    assert.ok(W.flyFrame(10, A, B, ON).scale > W.flyFrame(W.FLY_MS - 5, A, B, ON).scale);
    const flat = W.flyFrame(200, { x: 0, y: 200 }, { x: 600, y: 200 }, REDUCE);
    assert.ok(Math.abs(flat.y - 200) < 1e-6);
    assert.equal(W.flyFrame(W.FLY_MS * 0.6, A, B, REDUCE).alpha, 0);
  });
  it('o x nunca sai do intervalo entre origem e destino', () => {
    for (let t = 0; t < W.FLY_MS; t += 16) {
      const f = W.flyFrame(t, A, B, ON);
      assert.ok(f.x >= A.x - 1e-6 && f.x <= B.x + 1e-6);
    }
  });
  it('pulinho da chegada começa em 0, sobe e termina em 0', () => {
    assert.equal(W.landPulse(0), 0);
    assert.ok(W.landPulse(130) > 0.95);
    assert.equal(W.landPulse(260), 0);
    assert.equal(W.landPulse(9999), 0);
  });
});

describe('contador que rola', () => {
  it('chega sempre ao valor real, nunca passa dele e só anda para o lado certo', () => {
    for (const [from, to] of [[0, 1], [0, 250], [1200, 900], [0, 99999], [5, 5], [-30, 40]]) {
      let v = from;
      for (let i = 0; i < 2000 && v !== to; i++) {
        const n = W.rollStep(v, to, 16, ON);
        assert.ok(from <= to ? n >= v && n <= to : n <= v && n >= to, `${from}->${to} passo ${v}->${n}`);
        assert.equal(Number.isInteger(n), true);
        v = n;
      }
      assert.equal(v, to);
    }
  });
  it('não demora demais: de 0 a 99999 em menos de 3 s; de 0 a 40 em menos de 1 s', () => {
    assert.ok(W.rollDurationMs(0, 99999, ON) < 3000);
    assert.ok(W.rollDurationMs(0, 40, ON) < 1000);
    assert.ok(W.rollDurationMs(0, 40, ON) > 100, 'dá para ver o número rolar');
  });
  it('modo leve e acessibilidade mostram o valor na hora', () => {
    assert.equal(W.rollStep(0, 5000, 16, LIGHT), 5000);
    assert.equal(W.rollStep(0, 5000, 16, REDUCE), 5000);
  });
  it('a cor indica a direção', () => {
    assert.equal(W.rollTint(1, 5), 'up');
    assert.equal(W.rollTint(9, 5), 'down');
    assert.equal(W.rollTint(5, 5), null);
  });
});

describe('aviso de conquista x banner de vitória', () => {
  it('vai para o canto enquanto a faixa de vitória está na tela', () => {
    assert.equal(W.toastLane(false), 'top');
    assert.equal(W.toastLane(true), 'corner');
  });
});

describe('critérios das estrelas', () => {
  it('batem exatamente com victoryStars para todas as combinações reais', () => {
    for (let lost = 0; lost <= 2; lost++) for (let hp = 0; hp <= 100; hp += 5) {
      const c = W.starCriteria({ roundsLost: lost, hpPct: hp / 100 });
      assert.equal(c.rows.filter((r) => r.met).length, V.victoryStars({ won: true, hpPct: hp / 100, roundsLost: lost }), `lost ${lost} hp ${hp}`);
    }
  });
  it('mostra os números reais (rounds perdidos e vida em %)', () => {
    const c = W.starCriteria({ roundsLost: 1, hpPct: 0.624 });
    assert.equal(c.roundsLost, 1);
    assert.equal(c.hpPercent, 62);
    assert.equal(c.clean, false);
    assert.equal(c.healthy, true);
  });
  it('a primeira estrela é sempre da vitória e as linhas vêm em ordem 1, 2, 3', () => {
    const c = W.starCriteria({ roundsLost: 2, hpPct: 0.01 });
    assert.deepEqual(c.rows.map((r) => r.stars), [1, 2, 3]);
    assert.deepEqual(c.rows.map((r) => r.met), [true, false, false]);
  });
  it('vida fora de 0 a 1 não quebra', () => {
    assert.equal(W.starCriteria({ roundsLost: 0, hpPct: 7 }).hpPercent, 100);
    assert.equal(W.starCriteria({ roundsLost: -1, hpPct: -2 }).hpPercent, 0);
  });
});

describe('abertura de chefe', () => {
  it('o nome entra da esquerda, o título aparece depois e a barra enche até o fim', () => {
    const a = W.bossIntroFrame(0, ON);
    const z = W.bossIntroFrame(1400, ON);
    assert.ok(a.nameX < -100 && a.nameAlpha === 0 && a.barFill === 0);
    assert.equal(z.nameX, 0);
    assert.equal(z.nameAlpha, 1);
    assert.equal(z.titleAlpha, 1);
    assert.equal(z.barFill, 1);
    assert.ok(W.bossIntroFrame(200, ON).titleAlpha < W.bossIntroFrame(600, ON).titleAlpha);
    assert.ok(W.bossIntroFrame(700, ON).barFill < 1 && W.bossIntroFrame(700, ON).barFill > 0);
  });
  it('a barra nunca desce enquanto enche; acessibilidade não desliza', () => {
    let prev = -1;
    for (let t = 0; t <= 1400; t += 20) {
      const f = W.bossIntroFrame(t, ON).barFill;
      assert.ok(f >= prev);
      prev = f;
    }
    assert.equal(W.bossIntroFrame(0, REDUCE).nameX, 0);
  });
});

describe('revanche e sequência de vitórias', () => {
  it('o botão respira entre 1 e 1,05 e brilha; acessibilidade fica fixo', () => {
    let lo = 9;
    let hi = 0;
    for (let t = 0; t < 2000; t += 10) {
      const p = W.rematchPulse(t, ON);
      lo = Math.min(lo, p.scale);
      hi = Math.max(hi, p.scale);
      assert.ok(p.glow >= 0.35 - 1e-9 && p.glow <= 1 + 1e-9);
    }
    assert.ok(lo >= 1 && hi <= 1.0501 && hi > 1.04);
    assert.deepEqual(W.rematchPulse(0, REDUCE), W.rematchPulse(777, REDUCE));
    assert.equal(W.rematchPulse(0, REDUCE).scale, 1);
  });
  it('a sequência emenda para o mesmo vencedor e recomeça para outro', () => {
    let s = W.nextVersusStreak(null, 'p1');
    assert.deepEqual(s, { key: 'p1', count: 1 });
    s = W.nextVersusStreak(s, 'p1');
    s = W.nextVersusStreak(s, 'p1');
    assert.equal(s.count, 3);
    s = W.nextVersusStreak(s, 'p2');
    assert.deepEqual(s, { key: 'p2', count: 1 });
  });
  it('só aparece a partir de 2 seguidas', () => {
    assert.equal(W.streakVisible(null), false);
    assert.equal(W.streakVisible({ key: 'p1', count: 1 }), false);
    assert.equal(W.streakVisible({ key: 'p1', count: 2 }), true);
  });
});

describe('toque nos botões', () => {
  it('afunda ao apertar, volta ao soltar e não mexe com acessibilidade', () => {
    assert.equal(W.pressScale(true, ON), W.PRESS.DOWN_SCALE);
    assert.equal(W.pressScale(false, ON), 1);
    assert.equal(W.pressScale(true, REDUCE), 1);
    assert.ok(W.PRESS.DOWN_SCALE < 1 && W.PRESS.DOWN_SCALE > 0.85);
  });
});

describe('textos nas 5 línguas', () => {
  const keys = ['mission_complete_banner', 'star_rule_1', 'star_rule_2', 'star_rule_3', 'star_rules_detail', 'versus_streak'];
  it('todas as chaves existem em pt, en, es, fr e ja, sem travessão e com os marcadores', () => {
    for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) for (const k of keys) {
      const s = STRINGS_JUICY[lang][k];
      assert.ok(s && s.length > 1, `${lang}.${k}`);
      assert.ok(!/[–—]/.test(s), `${lang}.${k} travessão`);
    }
    for (const lang of ['pt', 'en', 'es', 'fr', 'ja']) {
      assert.match(STRINGS_JUICY[lang].star_rules_detail, /\{n\}.*\{p\}/);
      assert.match(STRINGS_JUICY[lang].versus_streak, /\{n\}/);
    }
  });
});

describe('ligação nas telas', () => {
  const store = read('src/game/juicy/worldFxStore.ts');
  const world = read('src/screens/WorldScreen.tsx');
  const battle = read('src/screens/BattleScreen.tsx');
  const layout = read('src/app/_layout.tsx');
  const toast = read('src/game/account/AchievementToast.tsx');
  const pill = read('src/game/hud/StoryHudParts.tsx');
  const menuBtn = read('src/game/menu/MenuButton.tsx');
  const shop = read('src/game/world/ShopOverlay.tsx');
  const inv = read('src/screens/InventoryScreen.tsx');
  it('o relógio dos efeitos só roda enquanto há algo animando', () => {
    assert.match(store, /if \(!busy\(\) && timer\)/);
    assert.match(store, /clearInterval\(timer\)/);
    assert.match(store, /setInterval\(\(\) => \{[\s\S]*?\}, 33\)/);
  });
  it('o mundo mostra número flutuante, estouro de baú pela raridade e a faixa dourada de missão', () => {
    assert.match(world, /popNumber\(pxk, pyk,/);
    assert.match(world, /popChest\(pxk, pyk, popRarity \?\? 'coins'\)/);
    assert.match(world, /<WorldPops \/>/);
    assert.match(world, /showMissionBanner\(\{ title: trStory\(def\.title\)/);
    assert.match(world, /lootToastColor\(popRarity\)/);
  });
  it('as coletas continuam gravando do mesmo jeito (o juice só vem depois)', () => {
    assert.match(world, /addCoins\(got\);\s*showToast/);
    assert.match(world, /addItem\(pickup\.itemId, 1\);\s*showToast/);
    assert.match(world, /markCollected\(pickup\.id\)/);
  });
  it('contador rolante, alvo dos ícones e pulinho na cápsula de moedas e diamantes', () => {
    assert.match(pill, /useRollingNumber\(value\)/);
    assert.match(pill, /useFlyTarget\(kind\)/);
    assert.match(pill, /landPulse\(/);
    assert.match(pill, /transform: \[\{ scale: 1 \+ 0\.18 \* pulse \}\]/);
  });
  it('loja, inventário e compra de lutador disparam o ícone que voa só depois de dar certo', () => {
    // a loja nova tem um único ponto de pagamento (settle): o ícone só voa quando a compra deu certo
    assert.equal((shop.match(/payFly\(currency\);/g) || []).length, 1);
    assert.match(shop, /if \(result\.ok\) \{[\s\S]*?payFly\(currency\)/);
    assert.match(shop, /flyIcon\(<GameIcon name=\{currency === 'gem' \? 'gem' : 'coin'\}/);
    assert.match(shop, /<RollingText value=\{coins\}/);
    assert.match(inv, /flyIcon\(<ItemIcon item=\{selectedDef\} size=\{28\} \/>, `equip\$\{slot\}`\)/);
    assert.match(inv, /useFlyTarget\('equip0'\)/);
    assert.match(read('src/game/versus/FighterSelect.tsx'), /flyIcon\(<GameIcon name="gem"/);
  });
  it('MenuButton: afunda ao apertar, vibra e toca o som; transform sempre em array', () => {
    assert.match(menuBtn, /onPressIn=\{\(\) => press\(true\)\}/);
    assert.match(menuBtn, /haptic\('light'\)/);
    assert.match(menuBtn, /playSfx\(variant === 'danger'/);
    assert.match(menuBtn, /transform: \[\{ scale \}\]/);
  });
  it('layout: camadas globais montadas uma vez e toque capturado sem roubar o responder', () => {
    assert.equal((layout.match(/<WorldFxGlobal \/>/g) || []).length, 1);
    assert.match(layout, /onStartShouldSetResponderCapture/);
    assert.match(layout, /return false;/);
  });
  it('aviso de conquista troca de pista (topo/base) sem saltar e continua em fila', () => {
    assert.match(toast, /toastLane\(worldFx\.victoryBanner\)/);
    assert.match(toast, /outputRange: \[lane === 'top' \? -120 : 0, 0\]/);
    assert.match(toast, /outputRange: \[lane === 'corner' \? 320 : 0, 0\]/);
    assert.match(toast, /takeAchievementToast\(\)/);
    assert.match(toast, /testID=\{lane === 'top' \? 'achievement-toast' : 'achievement-toast-corner'\}/);
  });
  it('batalha: abertura de chefe, critérios das estrelas, revanche em destaque e sequência', () => {
    for (const re of [/<BossIntroPanel/, /<StarCriteriaStrip/, /<RematchEmphasis/, /nextVersusStreak\(streakRef\.current/, /setVictoryBanner\(true\)/, /setVictoryBanner\(false\)/, /starCriteria\(victoryResultRef\.current\)/]) assert.match(battle, re);
    assert.match(battle, /setup\.kind === 'free' && !params\.training && p1\.roundsWon !== p2\.roundsWon/);
  });
  it('o juice de mundo não escreve em moedas, XP, diamantes nem inventário', () => {
    const src = read('src/game/juicy/worldJuice.ts') + store + read('src/game/juicy/WorldJuiceFx.tsx');
    assert.doesNotMatch(src, /\b(addCoins|spendCoins|addItem|addDiamonds|addXp|giveArmor|giveBag|equipItem)\s*\(/);
    assert.doesNotMatch(src, /Math\.random/);
  });
});
