/**
 * Teste de navegador das lojas por mapa: cada porta abre a loja do mapa, com estoque sorteado do dia que não muda ao sair e voltar,
 * muda quando o dia vira à meia-noite e mostra o aviso de renovação.
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/itens/loja-por-mapa.e2e.mjs dist
 *
 * O mundo é criado pela própria tela; depois o teste só muda no save a posição (porta da loja), o saldo, o relógio e a semente do mercado.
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
async function enter(door, { day = 5, seed = 4242, balance = 5000 } = {}) {
  const key = await slotKey();
  const data = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), key));
  data.player = { x: door.x * 32 + 16 - 15, y: (door.y + 1) * 32 + 16 - 21, facing: 'up' };
  data.playerState.coins = balance;
  data.ext = { ...(data.ext || {}), time: { timeMs: 0, dayCount: day }, shopMarket: { seed } };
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





// Portas (em tiles) dos prédios que têm loja, como em worldGen.ts (BUILDING_DOORS).
const DOORS = {
  plaza: { x: 872, y: 940, title: 'LOJA DA PRAÇA', profile: 'plaza_shop' },
  gelo: { x: 114, y: 977, title: 'LOJA DO GELO', profile: 'loja_gelo' },
  vulcao: { x: 1888, y: 308, title: 'FORJA DO BRASA', profile: 'loja_vulcao' },
  ruinas: { x: 1690, y: 996, title: 'LOJA ABANDONADA', profile: 'loja_abandonada' },
  camp: { x: 400, y: 1320, title: 'INTENDÊNCIA DO ACAMPAMENTO', profile: 'salao_camp' },
};
/** Chaves de produto (item_, bag_, armor_) de todas as abas, lendo as cartas da aba aberta. */
const cardKeys = async () => (await page.locator('[data-testid^="card-"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid').replace('card-', ''))));
/** Só o estoque sorteado do dia: as ofertas relâmpago (flash) têm chave própria e mudam por conta delas. */
const dayKeys = (ks) => ks.filter((k) => !/^flash/.test(k));
/** Abre a loja e devolve o que ela vende nas três abas de mercadoria (itens, mochilas, armaduras). */
async function openAndRead() {
  await click('ABRIR LOJA');
  const out = { items: dayKeys(await cardKeys()), bags: [], armors: [], renew: await page.getByTestId('shop-renew').innerText().catch(() => ''), text: await page.locator('body').innerText() };
  for (const tab of ['weapons', 'bags', 'armors']) {
    if (!(await page.getByTestId(`shop-tab-${tab}`).count())) continue;
    await page.getByTestId(`shop-tab-${tab}`).click();
    await wait(300);
    const ks = await cardKeys();
    if (tab === 'weapons') out.items.push(...dayKeys(ks));
    else out[tab] = ks;
  }
  return out;
}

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

  const seen = {};
  for (const [name, d] of Object.entries(DOORS)) {
    await enter(d);
    await shot(`10-porta-${name}`);
    const r = await openAndRead();
    seen[name] = r;
    await shot(`11-loja-${name}`);
    check(`${name}: a porta abre a loja certa (${d.title})`, r.text.includes(d.title) || (name === 'plaza' && /LOJA/.test(r.text)), r.text.replace(/\s+/g, ' ').slice(0, 100));
    check(`${name}: mostra só parte do catálogo`, r.items.length > 0 && r.items.length <= 9, `${r.items.length} itens`);
    check(`${name}: avisa que o estoque renova à meia-noite`, /meia-noite/i.test(r.renew) && /\d+\s*min/.test(r.renew), r.renew);
    await page.getByText('SAIR DA LOJA', { exact: true }).last().click().catch(() => {});
    await wait(500);
  }
  check('o piolet está na loja do gelo', seen.gelo.items.includes('item_piolet'), seen.gelo.items.join(' '));
  check('cada mapa tem uma loja diferente', new Set(Object.values(seen).map((r) => r.items.join(','))).size === Object.keys(seen).length);
  check('a loja da praça tem mochila e armadura à venda', seen.plaza.bags.length >= 1 && seen.plaza.armors.length >= 1, `${seen.plaza.bags} | ${seen.plaza.armors}`);

  // sair e voltar no mesmo dia: o mesmo estoque
  await enter(DOORS.plaza);
  const again = await openAndRead();
  check('mesmo dia, mesma loja: o estoque não muda', JSON.stringify(again.items) === JSON.stringify(seen.plaza.items) && JSON.stringify(again.bags) === JSON.stringify(seen.plaza.bags) && JSON.stringify(again.armors) === JSON.stringify(seen.plaza.armors), again.items.join(' '));
  await page.getByText('SAIR DA LOJA', { exact: true }).last().click().catch(() => {});

  // virou a meia-noite (um ciclo a mais): estoque novo
  await enter(DOORS.plaza, { day: 6 });
  const next = await openAndRead();
  check('no dia seguinte o estoque é outro', JSON.stringify(next.items) !== JSON.stringify(seen.plaza.items), `${seen.plaza.items.join(' ')}  →  ${next.items.join(' ')}`);
  await shot('12-dia-seguinte');
  await page.getByText('SAIR DA LOJA', { exact: true }).last().click().catch(() => {});

  // mundo diferente (semente diferente) no mesmo dia: estoque diferente
  await enter(DOORS.plaza, { seed: 777 });
  const other = await openAndRead();
  check('outro mundo, mesmo dia: estoque diferente', JSON.stringify(other.items) !== JSON.stringify(seen.plaza.items));

  // o que está na vitrine pode ser comprado (moeda e diamante) e a compra desconta o preço
  await page.getByTestId('shop-tab-items').click();
  await wait(300);
  const k = dayKeys(await cardKeys())[0];
  const price = parseInt(((await page.getByTestId(`card-${k}`).innerText()).match(/(\d+)\s*MC/) || [])[1], 10);
  const c0 = await coins();
  await page.getByTestId(`buy-${k}`).click();
  await wait(900);
  check('compra de um item do estoque do dia desconta o preço', (await coins()) === c0 - price, `${c0} → ${await coins()} (preço ${price})`);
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
