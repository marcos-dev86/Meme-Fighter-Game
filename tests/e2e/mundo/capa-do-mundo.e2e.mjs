/** Capa do mundo: cria, pausa e confere a captura salva. Uso: node tests/e2e/mundo/capa-do-mundo.e2e.mjs dist */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
try {
  await page.goto(`${base}/slots`);
  await page.getByText('NOVO MUNDO', { exact: true }).first().click();
  await page.screenshot({ path: '/tmp/criar.png' });
  await page.getByText('CRIAR E JOGAR', { exact: true }).click();
  await page.getByText('PULAR TUTORIAL ›').first().click({ timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(3500);
  await page.screenshot({ path: '/tmp/jogo.png' });
  await page.mouse.click(422, 58); // botão de pausa
  await page.waitForTimeout(500);
  if (!(await page.evaluate(() => localStorage.getItem('meme_fighter_cover_1')))) {
    await page.screenshot({ path: '/tmp/pausa.png' });
    throw new Error('sem capa após pausar');
  }
  const uri = await page.evaluate(() => localStorage.getItem('meme_fighter_cover_1'));
  fs.writeFileSync('/tmp/capa.jpg', Buffer.from(uri.split(',')[1], 'base64'));
  await page.goto(`${base}/slots`);
  await page.getByTestId('slot-cover-0').waitFor();
  await page.screenshot({ path: '/tmp/lista.png' });
  console.log('PASS capa salva e exibida após recarregar', uri.length);
} catch (e) {
  console.log('FAIL', e.message.slice(0, 300));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
