/**
 * Teste de navegador da loja em vitrine: abas por categoria, ficha com história e efeitos, compra com moedas e com diamantes, e os 5 idiomas.
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/itens/vitrine-da-loja.e2e.mjs dist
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

/** Põe o personagem um passo abaixo de uma porta, ajusta o saldo, carrega o mundo pelo menu e entra andando. */
async function enter(door, balance, onDoor = false) {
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
  if (!door || onDoor) return;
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

const PLAZA = { x: 872, y: 940 };
const SEWING = { x: 879, y: 940 };


const LANGS = {
  pt: { i: 0, hub: 'IDIOMA', name: 'Português (BR)', open: 'ABRIR LOJA', premium: 'PREMIUM', effects: 'EFEITOS', exit: 'SAIR DA LOJA' },
  en: { i: 1, hub: 'LANGUAGE', name: 'English', open: 'OPEN SHOP', premium: 'PREMIUM', effects: 'EFFECTS', exit: 'LEAVE SHOP' },
  es: { i: 2, hub: 'IDIOMA', name: 'Español', open: 'ABRIR TIENDA', premium: 'PREMIUM', effects: 'EFECTOS', exit: 'SALIR DE LA TIENDA' },
  fr: { i: 3, hub: 'LANGUE', name: 'Français', open: 'OUVRIR LA BOUTIQUE', premium: 'PREMIUM', effects: 'EFFETS', exit: 'QUITTER LA BOUTIQUE' },
  ja: { i: 4, hub: '言語', name: '日本語', open: '店を開く', premium: 'プレミアム', effects: '効果', exit: '店を出る' },
};
const nav = async (url) => {
  await page.evaluate((u) => { history.pushState({}, '', u); dispatchEvent(new PopStateEvent('popstate', { state: {} })); }, url);
  await wait(1500);
};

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

  // conta com 100 diamantes e todas as conquistas já ganhas (assim o saldo só muda pelas compras do teste)
  const ids = [...read('src/game/account/achievementDefs.ts').matchAll(/\n\s*A\('([a-z0-9_]+)'/g)].map((m) => m[1]);
  await page.evaluate(([k, ids]) => {
    const a = JSON.parse(localStorage.getItem(k));
    a.diamonds = 100;
    for (const id of ids) a.achievements[id] = 1;
    localStorage.setItem(k, JSON.stringify(a));
  }, ['meme_fighter_account_v1', ids]);

  // ───── Português: vitrine, ficha, compras ─────
  await enter(PLAZA, 1000);
  await click('ABRIR LOJA');
  await shot('01-vitrine-itens');
  check('a loja mostra as moedas e os diamantes da pessoa', (await coins()) === 1000 && (await gems()) === 100, `${await coins()} / ${await gems()}`);
  check('a loja mostra a ocupação da mochila', /\d+\/\d+/.test(await page.getByTestId('shop-bag-usage').innerText()));
  for (const c of ['items', 'bags', 'armors', 'premium']) check(`aba ${c}`, (await page.getByTestId(`shop-tab-${c}`).count()) === 1);
  check('a primeira aba é ITENS', (await page.locator('[data-testid^="buy-item_"]').count()) > 0 && (await page.locator('[data-testid^="buy-bag_"]').count()) === 0);

  const firstBuy = page.locator('[data-testid^="buy-item_"]').first();
  const itemId = (await firstBuy.getAttribute('data-testid')).replace('buy-item_', '');
  const card = await page.getByTestId(`card-item_${itemId}`).innerText();
  check('o cartão não escreve a raridade nem a descrição (só cor, nome e preço)', !RARITY_PT.some((r) => card.toUpperCase().includes(r)) && !/recupera|restaura|\+\d+ de/i.test(card), card.replace(/\s+/g, ' '));
  check('o cartão mostra o preço em MC', /\d+\s*MC/.test(card));

  await page.getByTestId(`row-item_${itemId}`).click();
  await wait(500);
  await shot('02-ficha');
  check('tocar no produto abre a ficha', (await page.getByTestId('shop-detail').count()) === 1);
  const sheet = await page.getByTestId('shop-detail').innerText();
  check('a ficha escreve a raridade', RARITY_PT.some((r) => sheet.toUpperCase().includes(r)), sheet.slice(0, 120));
  check('a ficha traz a história do produto', (await page.getByTestId('shop-detail-lore').innerText()).includes(loreOf(itemId, 0)));
  check('a ficha traz os efeitos', sheet.includes('EFEITOS'));
  check('a ficha mostra os dois jeitos de pagar', (await page.getByTestId(`buy-detail-item_${itemId}`).count()) === 1 && (await page.getByTestId(`buy-detail-gem-item_${itemId}`).count()) === 1);

  const mcPrice = parseInt((sheet.match(/(\d+)\s*MC/) || [])[1], 10);
  const c0 = await coins();
  await page.getByTestId(`buy-detail-item_${itemId}`).click();
  await wait(900);
  check('compra com moeda pela ficha: desconta o preço', (await coins()) === c0 - mcPrice, `${c0} → ${await coins()} (preço ${mcPrice})`);
  check('a ficha mostra a mensagem de compra', /comprou|comprad/i.test(await message()), await message());
  const gemBtn = await page.getByTestId(`buy-detail-gem-item_${itemId}`).innerText();
  const gemPrice = parseInt((gemBtn.match(/(\d+)\s*$/) || [])[1], 10);
  const g0 = await gems();
  await page.getByTestId(`buy-detail-gem-item_${itemId}`).click();
  await wait(900);
  check('compra do mesmo produto com diamante: desconta o preço em diamantes e não mexe nas moedas', (await gems()) === g0 - gemPrice && (await coins()) === c0 - mcPrice, `${g0} → ${await gems()} (preço ${gemPrice})`);
  check('a ficha mostra quantos a pessoa já tem (2)', /:\s*2/.test(await page.getByTestId('shop-detail').innerText()), (await page.getByTestId('shop-detail').innerText()).replace(/\s+/g, ' '));
  await page.getByTestId('shop-detail-close').click();
  await wait(400);
  check('fechar a ficha volta à vitrine', (await page.getByTestId('shop-detail').count()) === 0);

  await page.getByTestId('shop-tab-next').click();
  await wait(400);
  check('a seta avança para a próxima aba', (await page.locator('[data-testid^="buy-item_"]').count()) === 0 && (await page.locator('[data-testid^="buy-"]').count()) > 0);
  await page.getByTestId('shop-tab-bags').click();
  await wait(400);
  const bagBuy = page.locator('[data-testid^="buy-bag_"]').first();
  const bagId = (await bagBuy.getAttribute('data-testid')).replace('buy-bag_', '');
  const bagPrice = await priceOf(`buy-bag_${bagId}`);
  const c1 = await coins();
  await bagBuy.click();
  await wait(800);
  check('mochila comprada na vitrine com moeda', (await coins()) === c1 - bagPrice, `${c1} → ${await coins()}`);
  await wait(1500);
  check('depois de comprada o botão vira "JÁ TEM"', /JÁ TEM/.test(await page.getByTestId(`card-bag_${bagId}`).innerText()), await page.getByTestId(`card-bag_${bagId}`).innerText());

  // premium: câmbio e exclusivos em diamante
  await page.getByTestId('shop-tab-premium').click();
  await wait(500);
  await shot('03-premium');
  const g1 = await gems();
  const c2 = await coins();
  await page.getByTestId('buy-pack_pack_1').click();
  await wait(900);
  check('pacote de moedas: -1 diamante, +100 MC', (await gems()) === g1 - 1 && (await coins()) === c2 + 100, `${g1}→${await gems()} / ${c2}→${await coins()}`);
  const g2 = await gems();
  await page.getByTestId('buy-gem_item_night_brew').click();
  await wait(900);
  check('item exclusivo em diamante: desconta 3', (await gems()) === g2 - 3, `${g2}→${await gems()}`);
  await page.getByTestId('buy-gem_bag_bag_arcane').click();
  await wait(900);
  const g3 = await gems();
  check('mochila arcana em diamante: desconta 60', g3 === g2 - 3 - 60, `${g2}→${g3}`);
  await page.getByTestId('buy-gem_armor_armor_arcane').click();
  await wait(900);
  check('sem diamantes para a armadura: nada é cobrado', (await gems()) === g3, `${g3}→${await gems()}`);
  await page.getByTestId('row-gem_armor_armor_arcane').click();
  await wait(500);
  await page.getByTestId('buy-detail-gem_armor_armor_arcane').click();
  await wait(700);
  check('a ficha explica que faltam diamantes', /Diamond Meme/.test(await message()), await message());
  await page.getByTestId('shop-detail-close').click();
  await wait(300);
  check('o saldo da conta ficou salvo', (await page.evaluate(() => JSON.parse(localStorage.getItem('meme_fighter_account_v1')).diamonds)) === g3);
  await click('SAIR DA LOJA');

  // ───── Cinco idiomas: abas, história e efeitos ─────
  for (const code of ['pt', 'en', 'es', 'fr', 'ja']) {
    const L = LANGS[code];
    await enter(PLAZA, 1000, true);
    if (code !== 'pt') {
      await nav('/options');
      await page.getByText(LANGS.pt.hub, { exact: true }).first().click();
      await wait(500);
      await page.getByText(L.name, { exact: true }).first().click();
      await wait(400);
      await nav('/world');
      await wait(2500);
    }
    await walkUp();
    const open = page.getByText(L.open, { exact: true }).first();
    const seen = await open.isVisible().catch(() => false);
    check(`[${code}] botão "${L.open}" aparece na porta`, seen);
    if (!seen) continue;
    await open.click();
    await wait(1200);
    const tab = await page.getByTestId('shop-tab-premium').innerText();
    check(`[${code}] aba PREMIUM em "${L.premium}"`, tab.trim() === L.premium, tab);
    const id = (await page.locator('[data-testid^="buy-item_"]').first().getAttribute('data-testid')).replace('buy-item_', '');
    await page.getByTestId(`row-item_${id}`).click();
    await wait(500);
    await shot(`ficha_${code}`);
    const lore = await page.getByTestId('shop-detail-lore').innerText();
    check(`[${code}] história no idioma certo`, lore.includes(loreOf(id, L.i)), lore.slice(0, 80));
    if (code !== 'pt') check(`[${code}] história em português não aparece`, !lore.includes(loreOf(id, 0)));
    const full = await page.getByTestId('shop-detail').innerText();
    check(`[${code}] título dos efeitos "${L.effects}"`, full.includes(L.effects), full.replace(/\s+/g, ' ').slice(0, 160));
    await page.getByTestId('shop-detail-close').click();
    await wait(300);
    await page.getByText(L.exit, { exact: true }).last().click();
    await wait(600);
  }
} catch (e) {
  check('execução sem exceção', false, String(e).split('\n')[0]);
  await shot('erro');
}

check('sem erros de JavaScript na página', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();
server.close();
console.log(failed ? `\n${failed} FALHA(S)` : '\nTudo passou');
process.exit(failed ? 1 : 0);
