/**
 * Teste de navegador do mundo (celular deitado, 818x390): entrar nas casas, sair sem entrar de novo, letreiro LOJA nas lojas e só os
 * blocos do mapa perto da tela montados (menos elementos na tela = mais quadros por segundo).
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/mundo/portas-letreiro-e-blocos.e2e.mjs dist
 *
 * O mundo é criado pela própria tela; depois o teste só muda no save a posição do personagem (um passo abaixo de cada porta).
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
const page = await browser.newPage({ viewport: { width: 818, height: 390 } });
const errors = [];
const IGNORED = /play\(\) failed|#418|NotAllowedError/i;
page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => SHOTS && (await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }));
const click = async (text, last = true) => {
  const l = page.getByText(text, { exact: true });
  await (last ? l.last() : l.first()).click();
  await wait(1200);
};
const slotKey = () => page.evaluate(() => Object.keys(localStorage).find((k) => /^meme_fighter_slot_\d+_v2$/.test(k)));
const dismiss = async () => {
  for (const t of ['DESATIVAR DICAS', 'OK']) {
    const l = page.getByText(t, { exact: true });
    if (await l.count()) await l.last().click().catch(() => {});
  }
};
const inside = async () => (await page.getByText('SAIR', { exact: true }).count()) > 0;

/** Põe o personagem um passo abaixo da porta e carrega o mundo pelo menu. */
async function load(door) {
  const key = await slotKey();
  const data = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), key));
  data.player = { x: door.x * 32 + 16 - 15, y: (door.y + 1) * 32 + 16 - 21, facing: 'up' };
  await page.goto(base + '/');
  await wait(1500);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(data)]);
  await click('JOGAR');
  await click('HISTÓRIA');
  await click('JOGAR');
  await wait(4000);
  await dismiss();
}
const hold = async (testId, ms) => {
  const b = await page.getByTestId(testId).first().boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await wait(ms);
  await page.mouse.up();
};

// Portas (em tiles) como em worldGen.ts (BUILDING_DOORS).
const DOORS = {
  casa_dogge: { x: 872, y: 932 },
  casa_gadigago: { x: 879, y: 932 },
  plaza_shop: { x: 872, y: 940 },
  casa_iracema: { x: 879, y: 940 },
  casa_vila_2: { x: 847, y: 931 },
  casa_vila_6: { x: 840, y: 945 },
  casa_vila_7: { x: 889, y: 949 },
  caverna: { x: 518, y: 833 },
  salao_geral: { x: 1228, y: 683 },
  guilda: { x: 1236, y: 683 },
  descanso_vulcao: { x: 1881, y: 308 },
  loja_gelo: { x: 114, y: 977 },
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

  /* ---------- praça: letreiro LOJA e contagem de elementos ---------- */
  // colado na porta, o letreiro (sobre o telhado, acima do beiral) já aparece inteiro na tela do celular deitado
  await load(DOORS.plaza_shop);
  const dom = await page.evaluate(() => document.getElementsByTagName('*').length);
  const imgs = await page.evaluate(() => document.images.length);
  check('na praça há menos de 3.000 elementos na tela (antes: ~7.800)', dom < 3000, `${dom} elementos, ${imgs} imagens`);
  check('letreiro LOJA sobre a porta da loja da praça', (await page.getByTestId('shop-sign-plaza_shop').count()) === 1);
  check('letreiro LOJA sobre a casa da costureira', (await page.getByTestId('shop-sign-casa_iracema').count()) === 1);
  check('casa comum não tem letreiro', (await page.getByTestId('shop-sign-casa_dogge').count()) === 0);
  check('loja distante (Gelo) nem está montada na tela', (await page.getByTestId('shop-sign-loja_gelo').count()) === 0);
  const sign = await page.getByTestId('shop-sign-plaza_shop').boundingBox();
  check('o letreiro está inteiro dentro da tela', !!sign && sign.x >= 0 && sign.y >= 0 && sign.x + sign.width <= 818 && sign.y + sign.height <= 390, JSON.stringify(sign));
  const other = await page.getByTestId('shop-sign-casa_iracema').boundingBox();
  // as duas casas têm alturas de telhado diferentes e cada letreiro flutua com fase própria: basta os dois estarem no alto da tela, acima das portas (porta ~ 3/4 da altura)
  check('os letreiros da praça e da costureira estão sobre os telhados (acima das portas)', !!other && sign.y + sign.height < 195 && other.y + other.height < 195, `${sign.y} / ${other && other.y}`);
  const coinInSign = await page.getByTestId('shop-sign-plaza_shop').locator('img, [role=img], div[style*="background-image"]').count();
  check('o "O" do letreiro é a moeda (imagem dentro do letreiro)', coinInSign >= 1, `${coinInSign}`);
  await shot('mundo_praca_letreiros');

  /* ---------- entrar e sair: sem reentrada ---------- */
  await hold('dpad-up', 1300);
  await wait(1500);
  check('entra na loja da praça ao andar para a porta', await inside());
  await shot('interior_loja_praca');
  await page.getByText('SAIR', { exact: true }).last().click();
  await wait(1800);
  check('SAIR leva para fora', !(await inside()));
  // andar para o lado e para baixo logo depois de sair não pode abrir o prédio de novo
  await hold('dpad-left', 700);
  await wait(800);
  check('andar para o lado logo após sair não entra de novo', !(await inside()));
  await hold('dpad-down', 500);
  await wait(800);
  check('andar para baixo logo após sair não entra de novo', !(await inside()));
  await shot('mundo_depois_de_sair');
  // segurar a seta para cima ao apertar SAIR também não pode reabrir de imediato (a trava dura um instante)
  await hold('dpad-up', 1300);
  await wait(1200);
  check('voltar a andar para a porta entra normalmente (a trava solta)', await inside());
  await page.getByText('SAIR', { exact: true }).last().click();
  await wait(1500);
  check('e sair de novo funciona', !(await inside()));

  /* ---------- todas as portas testadas abrem ---------- */
  const results = [];
  for (const [id, d] of Object.entries(DOORS)) {
    if (id === 'plaza_shop') continue;
    await load(d);
    await hold('dpad-up', 1400);
    await wait(1500);
    const ok = await inside();
    results.push([id, ok]);
    if (SHOTS && ok) await shot(`interior_${id}`);
    if (ok) {
      await page.getByText('SAIR', { exact: true }).last().click();
      await wait(1500);
      results.push([`${id} (sair)`, !(await inside())]);
    }
  }
  for (const [id, ok] of results) check(`porta ${id}`, ok);
} catch (e) {
  failed++;
  console.log('FAIL  erro no teste —', e.message.split('\n')[0]);
}

check('sem erros de JavaScript no navegador', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
server.close();
console.log(failed ? `\n${failed} verificação(ões) com falha` : '\nTodas as verificações passaram');
process.exit(failed ? 1 : 0);
