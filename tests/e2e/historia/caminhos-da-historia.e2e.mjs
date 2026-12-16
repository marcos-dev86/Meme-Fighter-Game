/**
 * Teste de navegador das missões de caminho novas: com a escolha do Vovô Bento já feita no save, a missão aparece na lista de
 * missões e a fala do NPC aparece no mundo, em cada idioma (pt, en, es, fr, ja), trocando o idioma pelas opções do jogo.
 *
 *   npx expo export --platform web --output-dir dist
 *   node tests/e2e/historia/caminhos-da-historia.e2e.mjs dist
 *
 * Usa o Playwright instalado no ambiente (PLAYWRIGHT_PATH). Capturas só com SHOTS_DIR.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const DIST = path.resolve(process.argv[2] || 'dist');
const SHOTS = process.env.SHOTS_DIR || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const IGNORED = /NotAllowedError|play\(\) failed|#418/i;

let failed = 0;
function check(name, ok, detail = '') {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  |  ' + detail : ''}`);
}

const TS = 32;
const PLAZA = { x: 875, y: 946 };
const BENTO = { x: PLAZA.x - 8, y: PLAZA.y + 1 };
const SLOT = 'meme_fighter_slot_1_v2';
const BASE = {
  pt: { cap: 'Capítulo 1 · A Praça', titulo: 'Bem-vindo a Meme-Fighter' },
  en: { cap: 'Chapter 1 · The Plaza', titulo: 'Welcome to Meme-Fighter' },
  es: { cap: 'Capítulo 1 · La plaza', titulo: 'Bienvenido a Meme-Fighter' },
  fr: { cap: 'Chapitre 1 · La place', titulo: 'Bienvenue à Meme-Fighter' },
  ja: { cap: '第1章 · 広場', titulo: 'ミーム・ファイターへようこそ' },
};

const LANGS = {
  pt: { hub: 'IDIOMA', name: 'Português (BR)', talk: 'FALAR', title: 'Treino de Campeão', chapter: 'Caminhos da História', line: 'Ambição sem treino é só barulho', who: 'Vovô Bento' },
  en: { hub: 'LANGUAGE', name: 'English', talk: 'TALK', title: 'Champion Training', chapter: 'Story Paths', line: 'Ambition without training is just noise', who: 'Grandpa Bento' },
  es: { hub: 'IDIOMA', name: 'Español', talk: 'HABLAR', title: 'Entrenamiento de campeón', chapter: 'Caminos de la historia', line: 'La ambición sin entrenamiento es solo ruido', who: 'Abuelo Bento' },
  fr: { hub: 'LANGUE', name: 'Français', talk: 'PARLER', title: 'Entraînement de champion', chapter: 'Chemins de l’histoire', line: 'L’ambition sans entraînement, ce n’est que du bruit', who: 'Papi Bento' },
  ja: { hub: '言語', name: '日本語', talk: '話す', title: 'チャンピオンの特訓', chapter: '物語の分かれ道', line: '鍛えない野心はただの騒音だが', who: 'ベント爺さん' },
};

const server = await serve(DIST);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && !/favicon|Failed to load resource|#418/i.test(m.text()) && errors.push(m.text()));
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => SHOTS && (await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }));
const body = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const nav = async (url) => {
  await page.evaluate((u) => { history.pushState({}, '', u); dispatchEvent(new PopStateEvent('popstate', { state: {} })); }, url);
  await wait(1500);
};

// 1) cria um mundo pela tela e grava no save: escolha do Bento feita (ambição) e nível 8
await page.goto(`${base}/slots`, { waitUntil: 'load' });
await page.getByText('NOVO MUNDO', { exact: true }).first().click({ timeout: 30000 });
await page.getByText('CRIAR E JOGAR', { exact: true }).click({ timeout: 10000 });
await page.getByText('PULAR TUTORIAL ›').first().click({ timeout: 15000 }).catch(() => {});
await wait(1500);
const seeded = await page.evaluate(([k, bx, by]) => {
  const raw = localStorage.getItem(k);
  if (!raw) return false;
  const d = JSON.parse(raw);
  d.player = { x: bx, y: by, facing: 'left' };
  d.playerState = { ...d.playerState, level: 8, xp: 0 };
  d.ext = { ...(d.ext || {}), story: { flags: [], choices: { bento_motive: 'glory' }, choiceOrder: ['bento_motive'], casinoGames: [], ending: null } };
  localStorage.setItem(k, JSON.stringify(d));
  return true;
}, [SLOT, (BENTO.x + 2) * TS, BENTO.y * TS]);
check('save do mundo criado e preparado (escolha bento_motive = glory, nível 8)', seeded);

const seedSave = await page.evaluate((k) => localStorage.getItem(k), SLOT);

/** Abre o mundo pelo menu de slots, como o jogador, sempre a partir do mesmo save (o idioma volta para pt a cada carga). */
async function openWorld() {
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [SLOT, seedSave]);
  await page.goto(`${base}/slots`, { waitUntil: 'load' });
  await page.getByText('JOGAR', { exact: true }).first().click({ timeout: 30000 });
  await wait(3500);
  for (const t of ['DESATIVAR DICAS', 'OK']) {
    const l = page.getByText(t, { exact: true });
    if (await l.count()) await l.last().click().catch(() => {});
  }
}

async function setLanguage(code) {
  if (code === 'pt') return;
  await nav('/options');
  await page.getByText(LANGS.pt.hub, { exact: true }).first().click();
  await wait(500);
  await page.getByText(LANGS[code].name, { exact: true }).first().click();
  await wait(400);
}

for (const code of ['pt', 'en', 'es', 'fr', 'ja']) {
  const L = LANGS[code];
  await openWorld();
  await setLanguage(code);

  // lista de missões: capítulo e título traduzidos
  await nav('/missions');
  let txt = await body();
  await shot(`missoes_${code}`);
  check(`[${code}] lista de missões mostra a missão de caminho "${L.title}"`, txt.includes(L.title), txt.slice(0, 160));
  check(`[${code}] capítulo "${L.chapter}"`, txt.includes(L.chapter));
  check(`[${code}] missão base: capítulo 1 "${BASE[code].cap}" e título "${BASE[code].titulo}"`, txt.includes(BASE[code].cap) && txt.includes(BASE[code].titulo), txt.slice(0, 200));
  if (code !== 'pt') check(`[${code}] missão base: título em português não aparece`, !txt.includes('Bem-vindo a Meme-Fighter') && !txt.includes('Capítulo 1 · A Praça'));
  if (code !== 'pt') check(`[${code}] o título em português não aparece`, !txt.includes('Treino de Campeão'), txt.slice(txt.indexOf('Treino') - 60, txt.indexOf('Treino') + 60));

  // mundo: o Vovô Bento diz a fala do passo atual
  await nav('/world');
  await wait(2500);
  const talk = page.getByText(L.talk, { exact: true }).first();
  const seen = await talk.isVisible().catch(() => false);
  check(`[${code}] botão "${L.talk}" aparece ao lado do Vovô Bento`, seen);
  if (seen) {
    for (let i = 0; i < 3; i++) {
      const box = await talk.boundingBox().catch(() => null);
      if (!box) break;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await wait(900);
      txt = await body();
      if (txt.includes(L.line)) break;
    }
    txt = await body();
    await shot(`fala_${code}`);
    check(`[${code}] fala do passo da missão no idioma certo`, txt.includes(L.line), txt.slice(0, 240));
    check(`[${code}] nome do NPC na caixa de diálogo: ${L.who}`, txt.includes(L.who) && (code === 'pt' || (!txt.includes('Vovô Bento') && !txt.includes('Ancião da Praça'))));
    if (code !== 'pt') check(`[${code}] a fala em português não aparece`, !txt.includes('Ambição sem treino'));
  }
}

// 3) a escolha de verdade: sem a escolha no save, o Vovô Bento oferece as opções; escolher "campeão" cria a missão de caminho
{
  const semEscolha = await page.evaluate((v) => { const d = JSON.parse(v); d.ext.story.choices = {}; d.ext.story.choiceOrder = []; d.playerState.level = 1; return JSON.stringify(d); }, seedSave);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [SLOT, semEscolha]);
  await page.goto(`${base}/slots`, { waitUntil: 'load' });
  await page.getByText('JOGAR', { exact: true }).first().click({ timeout: 30000 });
  await wait(3500);
  for (const t of ['DESATIVAR DICAS', 'OK']) {
    const l = page.getByText(t, { exact: true });
    if (await l.count()) await l.last().click().catch(() => {});
  }
  await nav('/missions');
  check('sem a escolha feita, a missão de caminho não existe na lista', !(await body()).includes('Treino de Campeão'));
  await nav('/world');
  await wait(2500);
  const talk = page.getByText('FALAR', { exact: true }).first();
  const box = await talk.boundingBox().catch(() => null);
  check('botão FALAR aparece ao lado do Vovô Bento (sem escolha feita)', !!box);
  const opcao = page.getByText('Quero ser o campeão.', { exact: true });
  for (let i = 0; i < 8 && box; i++) {
    if (await opcao.count()) break;
    if (i === 0) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    else await page.mouse.click(640, 640);
    await wait(700);
  }
  await shot('escolha_bento');
  check('as 3 opções da escolha aparecem', (await opcao.count()) > 0 && (await page.getByText('Quero proteger a vila.', { exact: true }).count()) > 0);
  if (await opcao.count()) {
    await opcao.first().click();
    await wait(800);
    for (let i = 0; i < 4; i++) { await page.mouse.click(640, 640); await wait(500); }
  }
  await nav('/missions');
  const t3 = await body();
  await shot('missoes_apos_escolha');
  check('depois de escolher, a missão de caminho "Treino de Campeão" aparece na lista', t3.includes('Treino de Campeão'), t3.slice(0, 200));
}

check('sem erros de JavaScript', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();
server.close();
console.log(failed ? `\n${failed} FALHA(S)` : '\nTudo passou');
process.exit(failed ? 1 : 0);
