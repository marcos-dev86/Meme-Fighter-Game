/**
 * Teste de navegador do ZIP 2: compras de verdade na loja da praça e na costureira, com cliques na tela.
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/itens/compra-na-loja.e2e.mjs dist
 *
 * O mundo é criado pela própria tela; depois o teste só muda no save a posição (porta da loja) e o saldo.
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
const coins = async () => parseInt(await page.getByTestId('shop-coins').innerText(), 10);
/** Preço em MC lido da própria vitrine (o botão da carta só diz COMPRAR). */
const priceOf = async (buyId) => parseInt(((await page.getByTestId(buyId.replace('buy-', 'card-')).innerText()).match(/(\d+)\s*MC/) || [])[1], 10);
const message = () => page.getByTestId('shop-message').innerText().catch(() => '');
const dismiss = async () => {
  for (const t of ['DESATIVAR DICAS', 'OK']) {
    const l = page.getByText(t, { exact: true });
    if (await l.count()) await l.last().click().catch(() => {});
  }
};

/** Põe o personagem um passo abaixo de uma porta, ajusta o saldo, carrega o mundo pelo menu e entra andando. */
async function enter(door, balance) {
  const key = await slotKey();
  const data = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), key));
  if (door) data.player = { x: door.x * 32 + 16 - 15, y: (door.y + 1) * 32 + 16 - 21, facing: 'up' };
  if (balance !== null) data.playerState.coins = balance;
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
const SEWING = { x: 879, y: 940 };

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

  await enter(PLAZA, 1000);
  await click('ABRIR LOJA');
  check('loja aberta com o saldo do save', (await coins()) === 1000, `${await coins()} MC`);
  await shot('01-loja-aberta');

  const first = page.locator('[data-testid^="buy-item_"]').first();
  const id = (await first.getAttribute('data-testid')).replace('buy-item_', '');
  const price = await priceOf(`buy-item_${id}`);
  await first.click();
  await wait(120);
  await shot('02-compra-concluida');
  await wait(900);
  check('compra válida desconta o preço', (await coins()) === 1000 - price, `1000 -> ${await coins()} (preço ${price})`);
  check('mensagem de sucesso', /^Comprou/.test(await message()), await message());

  // Toque duplo de verdade: só uma unidade.
  await first.dblclick();
  await wait(1200);
  check('toque duplo compra uma vez só', (await coins()) === 1000 - 2 * price, `${await coins()} MC`);

  await page.getByTestId('shop-tab-bags').click();
  await wait(400);
  const bag = page.locator('[data-testid^="buy-bag_"]').first();
  await bag.scrollIntoViewIfNeeded();
  const bagId = (await bag.getAttribute('data-testid')).replace('buy-bag_', '');
  const bagPrice = await priceOf(`buy-bag_${bagId}`);
  const before = await coins();
  await bag.click();
  await wait(1500);
  check('mochila comprada', (await coins()) === before - bagPrice, `${before} -> ${await coins()}`);
  check('mochila já adquirida: botão bloqueado', /JÁ TEM/.test(await bag.innerText()), await bag.innerText());
  await bag.click({ force: true });
  await wait(800);
  check('tocar de novo não cobra', (await coins()) === before - bagPrice);
  await shot('03-item-ja-adquirido');

  const spent = await coins();
  await click('SAIR DA LOJA');
  await wait(17000); // salvamento automático (15 s)
  const data = await save();
  check('salvamento automático grava saldo, item e mochila', data.playerState.coins === spent && data.playerState.inventory[id] === 2 && data.playerState.bags.includes(bagId), `${data.playerState.coins} MC, ${id} x${data.playerState.inventory[id]}`);

  await enter(PLAZA, null);
  await click('ABRIR LOJA');
  check('saldo continua depois de recarregar', (await coins()) === spent, `${await coins()} MC`);

  await enter(PLAZA, 3);
  await click('ABRIR LOJA');
  const poor = page.locator('[data-testid^="buy-item_"]').first();
  const poorPrice = await priceOf(await poor.getAttribute('data-testid'));
  await poor.click();
  await wait(120);
  await shot('04-saldo-insuficiente');
  await wait(700);
  check('saldo insuficiente não cobra', (await coins()) === 3);
  check('diz quanto falta', (await message()).includes(`Faltam ${poorPrice - 3} MC`), await message());

  // Costureira (cosméticos).
  await enter(SEWING, 2000);
  await click('COSTUREIRA');
  const card = page.getByText(/^\d+ MC$/).nth(1);
  const cosPrice = parseInt(await card.innerText(), 10);
  await card.click();
  await wait(600);
  await shot('05-costureira-prova');
  const buy = page.locator('[data-testid^="buy-cos_"]');
  await buy.dblclick();
  await wait(1200);
  check('cosmético comprado uma vez e continua vestido após toque duplo', /TIRAR/i.test(await buy.innerText()), await buy.innerText());
  check('costureira desconta o preço', (await page.getByText(`${2000 - cosPrice} MC`, { exact: true }).count()) > 0, `2000 - ${cosPrice}`);
  await shot('06-costureira-comprado');

  const other = errors.filter((e) => !e.includes('play()') && !e.includes('#418'));
  check('sem erro de JavaScript na página', other.length === 0, other.slice(0, 2).join(' | '));
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
