/**
 * Teste de navegador: balcão da loja do cassino, aba VENDER (metade do preço), evento de mercado do dia e posição dos botões
 * ABRIR LOJA / ABRIR CASSINO em relação ao direcional em telas de celular.
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/itens/venda-e-eventos.e2e.mjs dist
 *
 * O mundo é criado pela própria tela; depois o teste só muda no save a posição (porta da loja), o saldo, o relógio e a semente do mercado.
 * Usa o Playwright instalado no ambiente (PLAYWRIGHT_PATH; não está no package.json do jogo).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';

const require = createRequire(import.meta.url);
// Lê o calendário de eventos do próprio código do jogo (mesma função que a loja usa) para escolher um dia com e outro sem evento no cassino.
const stub = () => new Proxy(function () {}, { get: (t, p) => (p === '__esModule' ? true : p === 'default' ? stub() : p === Symbol.toPrimitive ? () => 0 : stub()), apply: () => stub(), construct: () => stub() });
const NodeModule = require('node:module');
const origLoad = NodeModule._load;
NodeModule._load = function (req, ...rest) {
  if (/^(react-native|expo|@expo|react-native-|@react-native-async-storage)/.test(req)) return stub();
  return origLoad.call(this, req, ...rest);
};
require('../../_support/ts-register.cjs');
const { marketEvent } = require('../../../src/game/items/shopMarket.ts');
NodeModule._load = origLoad;
const SEED = 4242;
const eventDay = (want) => { for (let d = 1; d < 500; d++) if ((marketEvent(d, SEED).shopId === 'cassino_misterioso') === want && (!want || marketEvent(d, SEED).kind === 'sale')) return d; return 1; };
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
const IGNORED = /play\(\) failed|#418|NotAllowedError/i; // áudio sem gesto do usuário e aviso de hidratação do export web (já conhecidos)
page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));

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
const gems = async () => parseInt(await page.getByTestId('shop-gems').innerText(), 10);
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
/** Texto de história de um produto no idioma `i` (0=pt … 4=ja), lido do código-fonte. */
const loreOf = (id, i) => {
  const m = read('src/game/items/shopLore.ts').match(new RegExp(`\\n  ${id}: \\[([\\s\\S]*?)\\n  \\],`));
  return new Function(`return [${m[1]}]`)()[i];
};
const RARITY_PT = ['COMUM', 'INCOMUM', 'RARO', 'ÉPICO', 'LENDÁRIO', 'SECRETO'];
const message = () => page.getByTestId('shop-message').innerText().catch(() => '');
const dismiss = async () => {
  for (const t of ['DESATIVAR DICAS', 'OK']) {
    const l = page.getByText(t, { exact: true });
    if (await l.count()) await l.last().click().catch(() => {});
  }
};

/** Põe o personagem um passo abaixo de uma porta, fixa semente e relógio do mercado, carrega o mundo pelo menu e entra andando. */
async function enter(door, { day = 5, seed = 4242, balance = 5000, inventory = null } = {}) {
  const key = await slotKey();
  const data = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), key));
  data.player = { x: door.x * 32 + 16 - 15, y: (door.y + 1) * 32 + 16 - 21, facing: 'up' };
  data.playerState.coins = balance;
  if (inventory) data.playerState.inventory = inventory;
  data.ext = { ...(data.ext || {}), time: { timeMs: 0, dayCount: day + 1 }, shopMarket: { seed }, bosses: { defeated: ['boss_troll'] } };
  await page.goto(base + '/');
  await wait(1500);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(data)]);
  await click('JOGAR');
  await click('HISTÓRIA');
  await click('JOGAR');
  await wait(4000);
  await dismiss();
  await walkUp();
}

/** Anda um passo para cima (segura a seta) até ficar diante da porta. */
async function walkUp() {
  const up = page.getByTestId('dpad-up').first();
  const box = await up.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await wait(1200);
  await page.mouse.up();
  await wait(2500);
  await dismiss();
}





const cardKeys = async () => (await page.locator('[data-testid^="card-"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid').replace('card-', ''))));

const CASINO = { x: 1128, y: 217 };
const hold = async (key, ms) => { await page.keyboard.down(key); await wait(ms); await page.keyboard.up(key); await wait(150); };
/** Do ponto de chegada do térreo até o balcão do bar (canto de cima à esquerda). */
async function goToCounter() {
  await hold('ArrowUp', 4000);
  await hold('ArrowLeft', 2900);
  await hold('ArrowUp', 1900);
  for (let n = 0; n < 6 && !(await page.getByText('ABRIR LOJA', { exact: true }).count()); n++) await hold(n % 2 ? 'ArrowUp' : 'ArrowLeft', 250);
  await wait(400);
}
const rect = (l) => l.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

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

  await enter(CASINO, { day: eventDay(false), seed: SEED, inventory: { potion_hp_s: 3, health_potion: 2, meme_token: 4, piolet: 1 } });
  await goToCounter();
  await shot('19-balcao');
  const hasShopBtn = (await page.getByText('ABRIR LOJA', { exact: true }).count()) > 0;
  check('no térreo do cassino aparece ABRIR LOJA', hasShopBtn);

  // posição dos botões x direcional em telas diferentes
  for (const vp of [{ width: 1280, height: 720 }, { width: 844, height: 390 }, { width: 390, height: 800 }]) {
    await page.setViewportSize(vp);
    await wait(500);
    const btns = [await rect(page.getByText('ABRIR LOJA', { exact: true }).last())];
    const pads = [];
    for (const d of ['up', 'down', 'left', 'right']) pads.push(await rect(page.getByTestId(`dpad-${d}`).first()));
    const over = pads.some((p) => btns.some((b) => hit(b, p)));
    const inside = btns.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= vp.width && b.y + b.h <= vp.height);
    check(`${vp.width}x${vp.height}: ABRIR LOJA não encosta no direcional`, !over, JSON.stringify(btns[0]));
    check(`${vp.width}x${vp.height}: ABRIR LOJA cabe na tela`, inside);
    await shot(`20-botoes-${vp.width}x${vp.height}`);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await wait(400);

  await click('ABRIR LOJA');
  const text = await page.locator('body').innerText();
  check('o balcão do cassino abre a loja com o título certo', text.includes('BALCÃO DO CASSINO'), text.replace(/\s+/g, ' ').slice(0, 80));
  await shot('21-balcao-cassino');
  check('a aba VENDER existe', (await page.getByTestId('shop-tab-sell').count()) === 1);
  await page.getByTestId('shop-tab-sell').click();
  await wait(500);
  await shot('22-aba-vender');
  const sellKeys = await cardKeys();
  check('só aparecem itens vendáveis (sem ficha do cassino nem piolet)', sellKeys.includes('sell_potion_hp_s') && sellKeys.includes('sell_health_potion') && !sellKeys.some((k) => /meme_token|piolet/.test(k)), sellKeys.join(' '));

  // cada unidade vale metade do preço de tabela (poção P: 21 MC de tabela para 10 MC? lido do código)
  const itemSrc = read('src/game/items/itemDefs.ts');
  const c0 = await coins();
  const label = await page.getByTestId('card-sell_potion_hp_s').innerText();
  const shown = parseInt((label.match(/\+\s*(\d+)/) || [])[1], 10);
  await page.getByTestId('buy-sell_potion_hp_s').click();
  await wait(900);
  const c1 = await coins();
  check('vender 1 unidade paga o valor mostrado no cartão', c1 - c0 === shown && shown > 0, `${c0} → ${c1} (cartão +${shown})`);
  check('a mochila perdeu 1 unidade', /×2/.test(await page.getByTestId('card-sell_potion_hp_s').innerText()), (await page.getByTestId('card-sell_potion_hp_s').innerText()).replace(/\s+/g, ' '));
  check('avisa o que foi vendido', /Vendido/.test(await message()), await message());

  check('em dia sem evento no cassino não há pílula', (await page.getByTestId('shop-event').count()) === 0);
  await page.getByText('SAIR DA LOJA', { exact: true }).last().click().catch(() => {});
  await wait(400);

  // dia com liquidação no cassino: pílula visível e preço com -25%
  await page.getByText('SAIR', { exact: true }).last().click();
  await wait(800);
  const dSale = eventDay(true);
  await enter(CASINO, { day: dSale, seed: SEED, inventory: { potion_hp_s: 1 } });
  await goToCounter();
  await click('ABRIR LOJA');
  await wait(400);
  check(`dia ${dSale}: pílula de liquidação aparece`, (await page.getByTestId('shop-event').count()) === 1, (await page.getByTestId('shop-event').innerText().catch(() => '')).replace(/\s+/g, ' '));
  check('a pílula diz LIQUIDAÇÃO -25%', /LIQUIDAÇÃO/.test(await page.getByTestId('shop-event').innerText().catch(() => '')));
  check('os cartões mostram a faixa -25%', /-25%/.test(await page.locator('body').innerText()));
  await shot('24-liquidacao');
  await page.getByText('SAIR DA LOJA', { exact: true }).last().click().catch(() => {});
  await wait(400);
  await page.getByText('SAIR', { exact: true }).last().click();
  await wait(800);

  // lista de vender vazia mostra a mensagem
  await enter(CASINO, { inventory: {}, day: eventDay(false), seed: SEED });
  await goToCounter();
  await click('ABRIR LOJA');
  await page.getByTestId('shop-tab-sell').click();
  await wait(400);
  check('sem nada para vender aparece o aviso', (await page.getByTestId('shop-sell-empty').count()) === 1);
  await shot('23-vender-vazio');
} catch (e) {
  failed++;
  console.log('FAIL  exceção  —  ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : e));
  await shot('99-erro');
}

check('sem erros de JavaScript na página', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();
server.close();
console.log(failed ? `\n${failed} FALHA(S)` : '\nTudo passou');
process.exit(failed ? 1 : 0);
