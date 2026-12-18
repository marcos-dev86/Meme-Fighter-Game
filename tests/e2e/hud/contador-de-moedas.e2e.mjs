/**
 * Teste de navegador do ZIP 4: contador de moedas no HUD e nas telas, com ganhos e gastos de verdade.
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/hud/contador-de-moedas.e2e.mjs dist
 *
 * O mundo é criado pela própria tela; o teste só muda no save a posição (porta da loja), o saldo e os diamantes da conta.
 * Usa o Playwright instalado no ambiente (PLAYWRIGHT_PATH; não está no package.json do jogo).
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

let failed = 0;
function check(name, ok, detail = '') {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  —  ' + detail : ''}`);
}

const server = await serve(DIST);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => SHOTS && (await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }));
const click = async (text, last = true) => {
  const l = page.getByText(text, { exact: true });
  await (last ? l.last() : l.first()).click();
  await wait(1200);
};
const slotKey = () => page.evaluate(() => Object.keys(localStorage).find((k) => /^meme_fighter_slot_\d+_v2$/.test(k)));
const save = async () => JSON.parse(await page.evaluate((k) => localStorage.getItem(k), await slotKey()));
/** Preço em MC lido da carta da vitrine (o botão só diz COMPRAR). */
const priceOf = async (loc) => parseInt(((await page.getByTestId((await loc.getAttribute('data-testid')).replace('buy-', 'card-')).innerText()).match(/(\d+)\s*MC/) || [])[1], 10);
const coins = async () => parseInt(await page.getByTestId('shop-coins').innerText(), 10);
const message = () => page.getByTestId('shop-message').innerText().catch(() => '');
const dismiss = async () => {
  for (const t of ['DESATIVAR DICAS', 'OK']) {
    const l = page.getByText(t, { exact: true });
    if (await l.count()) await l.last().click().catch(() => {});
  }
};

/** Põe o personagem um passo abaixo de uma porta, ajusta o saldo, carrega o mundo pelo menu e entra andando. */
async function enter(door, balance, diamonds = null) {
  const key = await slotKey();
  const data = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), key));
  if (door) data.player = { x: door.x * 32 + 16 - 15, y: (door.y + 1) * 32 + 16 - 21, facing: 'up' };
  if (balance !== null) data.playerState.coins = balance;
  if (diamonds !== null) {
    const acc = JSON.parse(await page.evaluate(() => localStorage.getItem('meme_fighter_account_v1') || '{}'));
    acc.diamonds = diamonds;
    await page.evaluate((v) => localStorage.setItem('meme_fighter_account_v1', v), JSON.stringify(acc));
  }
  await page.goto(base + '/');
  await wait(1500);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(data)]);
  await click('JOGAR');
  await click('HISTÓRIA');
  await click('JOGAR');
  await wait(4000);
  await dismiss();
  if (!door) return;
  const up = page.getByTestId('dpad-up').first();
  const box = await up.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await wait(1200);
  await page.mouse.up();
  await wait(2500);
  await dismiss();
}


const PLAZA = { x: 872, y: 940 };
const hud = () => page.getByTestId('hud-coins').innerText().catch(() => '');
const deltaOf = (id) => page.getByTestId(id).innerText().catch(() => null);
const savedCoins = async () => (await save()).playerState.coins;
const UP = '−';

try {
  await page.goto(base + '/');
  await wait(2500);
  await page.locator('[data-testid=nickname-dialog] input').fill('Teste');
  await click('CONFIRMAR');
  await page.evaluate(() => localStorage.setItem('meme_fighter_settings_v1', JSON.stringify({ tips: false, autoSaveSeconds: 15, shortCutscenes: false })));
  await click('JOGAR');
  await click('HISTÓRIA');
  await click('NOVO MUNDO', false);
  await click('CRIAR E JOGAR');
  check('mundo criado pela tela', !!(await slotKey()));

  // 1. Abrir o mundo com saldo salvo não é ganho
  await enter(null, 1000, 40);
  await wait(300);
  check('HUD mostra o saldo do save', (await hud()).trim() === '1000', await hud());
  await wait(1800);
  check('carregar o save não mostra "+N" nem destaque', (await page.getByTestId('hud-coins-delta').count()) === 0 && (await page.getByTestId('hud-coins-glow').count()) === 0);
  await shot('01-hud-saldo');

  // 2. Ganho real: câmbio de diamantes no menu de pausa (dois ganhos seguidos, sem pausa entre eles)
  await page.getByTestId('pause-button').click();
  await wait(500);
  await page.getByText('CÂMBIO 💎', { exact: true }).click();
  await wait(500);
  const pack = page.getByText(/^1 💎\s+→\s+100 MC$/);
  await pack.click();
  await wait(200);
  check('ganho: aviso "+100" no câmbio', (await deltaOf('exchange-coins-delta')) === '+100', await deltaOf('exchange-coins-delta'));
  check('ganho: mesmo aviso no contador do HUD', (await deltaOf('hud-coins-delta')) === '+100', await deltaOf('hud-coins-delta'));
  check('ganho: destaque temporário aceso', (await page.getByTestId('hud-coins-glow').count()) === 1);
  await shot('02-ganho');
  await pack.click();
  await wait(250);
  check('dois ganhos seguidos somam "+200"', (await deltaOf('exchange-coins-delta')) === '+200', await deltaOf('exchange-coins-delta'));
  check('só um aviso na tela por contador', (await page.getByTestId('exchange-coins-delta').count()) === 1);
  await wait(2800);
  check('o aviso e o destaque somem sozinhos', (await page.getByTestId('exchange-coins-delta').count()) === 0 && (await page.getByTestId('hud-coins-glow').count()) === 0);
  check('o saldo mostrado é o real depois de rolar', (await page.getByTestId('exchange-coins').innerText()).trim() === '1200 MC', await page.getByTestId('exchange-coins').innerText());
  await shot('03-ganho-assentado');
  await page.getByText('VOLTAR', { exact: true }).last().click();
  await wait(400);
  await page.getByText('VOLTAR', { exact: true }).last().click();
  await wait(600);
  check('HUD mostra o mesmo saldo da economia', (await hud()).trim() === '1200', await hud());
  await wait(17000); // salvamento automático
  check('o salvamento automático grava o saldo exibido', (await savedCoins()) === 1200, `${await savedCoins()}`);

  // 3. Gasto real na loja (dentro da loja o HUD do mundo fica escondido; vale o contador da própria loja)
  await enter(PLAZA, 1200);
  await click('ABRIR LOJA');
  const items = page.locator('[data-testid^="buy-item_"]');
  const p1 = await priceOf(items.nth(0));
  const p2 = await priceOf(items.nth(1));
  await items.nth(0).click();
  await wait(250);
  check(`gasto: aviso "${UP}${p1}" na loja`, (await deltaOf('shop-coins-delta')) === `${UP}${p1}`, await deltaOf('shop-coins-delta'));
  await items.nth(1).click(); // logo em seguida, dentro da janela de soma
  await wait(250);
  check(`compras seguidas somam: "${UP}${p1 + p2}"`, (await deltaOf('shop-coins-delta')) === `${UP}${p1 + p2}`, await deltaOf('shop-coins-delta'));
  check('só um aviso na tela', (await page.getByTestId('shop-coins-delta').count()) === 1);
  await shot('04-compras-seguidas');
  await wait(2800);
  check('o aviso some sozinho', (await page.getByTestId('shop-coins-delta').count()) === 0);
  check('o contador da loja mostra o saldo real', (await coins()) === 1200 - p1 - p2, `${await coins()}`);
  const left = 1200 - p1 - p2;

  // 4. Outra compra, depois que o aviso anterior já sumiu: começa um aviso novo (não soma com o velho)
  await items.nth(0).click();
  await wait(250);
  check(`aviso novo depois da pausa: "${UP}${p1}" (não "${UP}${2 * p1 + p2}")`, (await deltaOf('shop-coins-delta')) === `${UP}${p1}`, await deltaOf('shop-coins-delta'));
  await wait(2800);
  check('o contador da loja segue o saldo real', (await coins()) === left - p1, `${await coins()}`);

  // 5. Voltar ao mundo: o HUD mostra o saldo da economia
  await click('SAIR DA LOJA');
  await click('SAIR', false);
  await wait(1500);
  const finalCoins = left - p1;
  check('de volta ao mundo, o HUD mostra o saldo real', (await hud()).trim() === String(finalCoins), `${await hud()} (esperado ${finalCoins})`);
  await wait(17000);
  check('o salvamento automático grava o mesmo saldo do HUD', (await savedCoins()) === finalCoins, `${await savedCoins()}`);
  await enter(null, null);
  await wait(300);
  check('depois de recarregar o HUD mostra o saldo salvo', (await hud()).trim() === String(finalCoins), await hud());
  await wait(1800);
  check('recarregar não mostra ganho falso', (await page.getByTestId('hud-coins-delta').count()) === 0);
  const box = await page.getByTestId('hud-coins').boundingBox();
  check('o contador cabe na tela', !!box && box.x >= 0 && box.x + box.width <= 1280 && box.y >= 0);

  // 6. Tela pequena: o aviso à esquerda da cápsula não sai da tela
  await page.setViewportSize({ width: 740, height: 360 });
  await wait(600);
  await page.getByTestId('pause-button').click();
  await wait(400);
  await page.getByText('CÂMBIO 💎', { exact: true }).click();
  await wait(300);
  await page.getByText(/^1 💎\s+→\s+100 MC$/).click();
  await wait(250);
  const chip = await page.getByTestId('hud-coins-delta').boundingBox();
  check('740x360: o aviso do HUD fica dentro da tela', !!chip && chip.x >= 0 && chip.x + chip.width <= 740 && chip.y >= 0, JSON.stringify(chip));
  await shot('05-tela-pequena');

  const other = errors.filter((e) => !e.includes('play()') && !e.includes('#418'));
  check('sem erro de JavaScript na página', other.length === 0, other.slice(0, 2).join(' | '));
} finally {
  await browser.close();
  server.close();
}
console.log(failed ? `\n${failed} FALHA(S)` : '\nTudo passou');
process.exit(failed ? 1 : 0);
