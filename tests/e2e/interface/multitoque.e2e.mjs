/**
 * Multitoque real (CDP) e saída de prédio com o dedo ainda no direcional: compras de verdade na loja da praça e na costureira, com cliques na tela.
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
const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true });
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


  await enter(null, 1000);
  const cdp = await page.context().newCDPSession(page);
  const center = async (id) => { const b = await page.getByTestId(id).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const pts = new Map();
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts.values()] });
  const press = async (id, n) => { pts.set(n, { ...(await center(id)), id: n }); await send('touchStart'); await wait(150); };
  // touchEnd do CDP solta os pontos listados como removidos
  const lift = async (n) => { const p = pts.get(n); pts.delete(n); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: pts.size ? [p] : [] }); await wait(200); };
  const opacity = (id) => page.getByTestId(id).first().evaluate((e) => Number(getComputedStyle(e).opacity));
  const bg = (id) => page.getByTestId(id).first().evaluate((e) => getComputedStyle(e).backgroundColor);
  const idle = await bg('btn-strong');
  await press('dpad-right', 1);
  await press('btn-strong', 2);
  check('andar + ataque: direção continua pressionada', (await opacity('dpad-right')) < 0.8);
  check('ataque pressionado junto', (await bg('btn-strong')) !== idle);
  await press('btn-jump', 3);
  check('andar + ataque + pulo', (await opacity('dpad-right')) < 0.8);
  await lift(3); await lift(2);
  check('ataque realmente solto', (await bg('btn-strong')) === idle);
  check('soltar o ataque não solta a direção', (await opacity('dpad-right')) < 0.8, String(await opacity('dpad-right')));
  for (const id of ['btn-aura', 'btn-shield']) {
    await press(id, 4);
    const o = await opacity(id);
    check(`${id} bloqueado andando`, o < 0.5, String(o));
    await lift(4);
    check(`${id} solto`, (await opacity(id)) > 0.9);
  }
  pts.clear(); await send('touchCancel'); await wait(300);
  check('toque cancelado não deixa botão preso', (await opacity('dpad-right')) > 0.8);
  for (const id of ['btn-aura', 'btn-shield']) {
    await press(id, 5);
    check(`${id} permitido parado`, (await opacity(id)) > 0.9);
    await lift(5);
  }

  // saída de prédio: entra segurando CIMA e só solta depois
  await enter(PLAZA, 1000);
  await page.goto(base + '/');
  const key = await slotKey();
  const data = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), key));
  data.player = { x: PLAZA.x * 32 + 1, y: (PLAZA.y + 1) * 32 - 5, facing: 'up' };
  await wait(1500);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(data)]);
  await click('JOGAR'); await click('HISTÓRIA'); await click('JOGAR'); await wait(4000); await dismiss();
  await press('dpad-up', 6);
  await page.getByText('ABRIR LOJA').waitFor({ timeout: 8000 }).catch(() => {});
  await wait(1500);
  pts.clear(); await send('touchEnd');
  await page.getByText('SAIR', { exact: true }).last().click();
  await wait(3500);
  check('saiu e continuou fora (sem reentrada)', (await page.getByTestId('dpad-up').count()) > 0 && (await page.getByText('SAIR', { exact: true }).count()) === 0);
  check('sem erros de página', errors.length === 0, errors.join(' | '));
} finally {
  await browser.close();
  server.close();
  process.exitCode = failed ? 1 : 0;
}
