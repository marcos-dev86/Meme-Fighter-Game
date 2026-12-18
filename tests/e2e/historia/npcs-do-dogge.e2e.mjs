/**
 * Teste de navegador dos NPCs do Dogge traduzidos: a Iara (guarda-florestal) fala com o nome, o papel e a fala padrão no
 * idioma escolhido (pt, en, es, fr, ja), trocando o idioma pelas opções do jogo.
 *
 *   npx expo export --platform web --output-dir dist
 *   node tests/e2e/historia/npcs-do-dogge.e2e.mjs dist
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
const IARA = { x: 661, y: 541 };
const SLOT = 'meme_fighter_slot_1_v2';

const LANGS = {
  pt: { hub: 'IDIOMA', name: 'Português (BR)', talk: 'FALAR', who: 'Iara', role: 'Guarda-Florestal', lines: ['Cuidado na mata fechada, é fácil se perder.', 'Já achei coisa interessante largada por aí. Vale a pena procurar.'] },
  en: { hub: 'LANGUAGE', name: 'English', talk: 'TALK', who: 'Iara', role: 'Forest Ranger', lines: ['Careful in the thick woods, it’s easy to get lost.', 'I’ve found some interesting things left lying around. Worth looking for.'] },
  es: { hub: 'IDIOMA', name: 'Español', talk: 'HABLAR', who: 'Iara', role: 'Guardabosques', lines: ['Cuidado en el monte espeso, es fácil perderse.', 'He encontrado cosas interesantes tiradas por ahí. Vale la pena buscar.'] },
  fr: { hub: 'LANGUE', name: 'Français', talk: 'PARLER', who: 'Iara', role: 'Garde forestière', lines: ['Attention dans les bois épais, on s’y perd facilement.', 'J’ai trouvé des choses intéressantes qui traînaient. Ça vaut la peine de chercher.'] },
  ja: { hub: '言語', name: '日本語', talk: '話す', who: 'イアラ', role: '森林警備員', lines: ['深い森では気をつけて。迷いやすいよ。', 'そのへんに落ちている面白い物を見つけたことがあるよ。探してみる価値はある。'] },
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

// mundo novo criado pela tela, com o jogador ao lado da Iara
await page.goto(`${base}/slots`, { waitUntil: 'load' });
await page.getByText('NOVO MUNDO', { exact: true }).first().click({ timeout: 30000 });
await page.getByText('CRIAR E JOGAR', { exact: true }).click({ timeout: 10000 });
await page.getByText('PULAR TUTORIAL ›').first().click({ timeout: 15000 }).catch(() => {});
await wait(1500);
const seedSave = await page.evaluate(([k, x, y]) => {
  const raw = localStorage.getItem(k);
  if (!raw) return '';
  const d = JSON.parse(raw);
  d.player = { x, y, facing: 'left' };
  localStorage.setItem(k, JSON.stringify(d));
  return JSON.stringify(d);
}, [SLOT, (IARA.x + 2) * TS, IARA.y * TS]);
check('save do mundo criado e jogador colocado ao lado da Iara', !!seedSave);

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
  await nav('/world');
  await wait(2500);
  const talk = page.getByText(L.talk, { exact: true }).first();
  const seen = await talk.isVisible().catch(() => false);
  check(`[${code}] botão "${L.talk}" aparece ao lado da Iara`, seen);
  if (!seen) continue;
  let txt = '';
  for (let i = 0; i < 3; i++) {
    const box = await talk.boundingBox().catch(() => null);
    if (!box) break;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await wait(900);
    txt = await body();
    if (L.lines.some((l) => txt.includes(l))) break;
  }
  await shot(`iara_${code}`);
  check(`[${code}] nome "${L.who}" e papel "${L.role}" na caixa de diálogo`, txt.includes(L.who) && txt.includes(L.role), txt.slice(0, 240));
  check(`[${code}] fala padrão no idioma certo`, L.lines.some((l) => txt.includes(l)), txt.slice(0, 240));
  if (code !== 'pt') check(`[${code}] papel e fala em português não aparecem`, !txt.includes('Guarda-Florestal') && !txt.includes('Cuidado na mata') && !txt.includes('Já achei coisa'));
}

check('sem erros de JavaScript', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();
server.close();
console.log(failed ? `\n${failed} FALHA(S)` : '\nTudo passou');
process.exit(failed ? 1 : 0);
