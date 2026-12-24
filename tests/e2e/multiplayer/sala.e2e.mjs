/** Dois jogadores de verdade. API local (APP_KEY=dev-key) e build com EXPO_PUBLIC_API_URL=http://localhost:8787 EXPO_PUBLIC_APP_KEY=dev-key */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const open = async () => {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
  await context.addInitScript(() => {
    const Real = window.RTCPeerConnection;
    window.__pcs = [];
    window.RTCPeerConnection = class extends Real { constructor(c) { super(c); window.__pcs.push(this); } };
  });
  const page = await context.newPage();
  await page.goto(`${base}/slots`);
  await page.getByTestId('friends-tab').click();
  return page;
};
const enterWorld = async (page) => {
  await page.getByText('< VOLTAR', { exact: true }).last().click();
  await page.getByText('NOVO MUNDO', { exact: true }).first().click();
  await page.getByText('CRIAR E JOGAR', { exact: true }).click();
  await page.getByText('PULAR TUTORIAL ›').first().click({ timeout: 15000 }).catch(() => {});
};
try {
  const host = await open();
  await host.getByLabel('Seu nome').fill('Ana');
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  const guest = await open();
  await guest.getByLabel('Seu nome').fill('Beto');
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByTestId('room-code').waitFor({ timeout: 30000 });
  console.log('PASS convidado entrou na sala', code);
  await enterWorld(host);
  await enterWorld(guest);
  const ana = guest.getByTestId('remote-player');
  await ana.waitFor({ timeout: 20000 });
  await host.getByTestId('remote-player').waitFor({ timeout: 20000 });
  console.log('PASS os dois se veem no mundo');
  await guest.waitForTimeout(1500);
  const before = await ana.boundingBox();
  await host.bringToFront();
  await host.mouse.move(160, 283);
  await host.mouse.down();
  await host.waitForTimeout(700);
  await host.mouse.up();
  await guest.waitForTimeout(1000);
  const after = await ana.boundingBox();
  if (after.x - before.x < 10) throw new Error(`movimento não chegou ${before.x} -> ${after.x}`);
  console.log('PASS movimento do host chegou ao convidado', Math.round(after.x - before.x));
  await guest.getByTestId('online-roster').getByText('Ana (host)').waitFor();
  console.log('PASS lista mostra quem é o host');
  await guest.screenshot({ path: '/tmp/dois.png' });
  await guest.evaluate(() => window.__pcs[0].close()); // derruba a ligação do convidado
  await guest.waitForFunction(() => window.__pcs.length > 1, null, { timeout: 25000 });
  await ana.waitFor({ timeout: 25000 });
  await host.getByTestId('remote-player').waitFor({ timeout: 25000 });
  console.log('PASS convidado reconectou sozinho');
} catch (e) {
  console.log('FAIL', e.message.slice(0, 300));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
