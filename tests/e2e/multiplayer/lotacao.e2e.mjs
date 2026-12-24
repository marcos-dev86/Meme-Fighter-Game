/** 5 jogadores reais na mesma sala e o 6º recusado. Mesmo preparo de sala.e2e.mjs. */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const open = async (name) => {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/online`);
  await page.getByLabel('Seu nome').fill(name);
  return page;
};
const join = async (code, name) => {
  const page = await open(name);
  await page.getByLabel('Código da sala').fill(code);
  await page.getByText('ENTRAR', { exact: true }).click();
  return page;
};
try {
  const host = await open('Host');
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  for (const n of [1, 2, 3, 4]) await (await join(code, `P${n}`)).getByTestId('room-code').waitFor({ timeout: 30000 });
  await host.getByTestId('room-players').getByText('P4').waitFor({ timeout: 15000 });
  console.log('PASS 5 jogadores conectados:', await host.getByTestId('room-players').innerText());
  await (await join(code, 'P5')).getByText('A sala está cheia (5 jogadores).').waitFor({ timeout: 30000 });
  console.log('PASS o 6º recebeu sala cheia');
} catch (e) {
  console.log('FAIL', e.message.slice(0, 300));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
