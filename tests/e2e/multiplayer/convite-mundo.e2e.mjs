/** Convite de mundo pelo código de amigo: recusar, aceitar e entrar. Preparo igual a sala.e2e.mjs. */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const open = async (name) => {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await page.getByTestId('friends-tab').click();
  await page.getByLabel('Seu nome').fill(name);
  return page;
};
try {
  const host = await open('Ana');
  await host.getByText('CRIAR SALA', { exact: true }).click();
  await host.getByTestId('room-code').waitFor({ timeout: 15000 });
  const guest = await open('Beto');
  await guest.waitForFunction(() => /[0-9A-F]{8}/.test(document.querySelector('[data-testid="friend-code"]')?.textContent ?? ''));
  const code = await guest.getByTestId('friend-code').innerText();
  await guest.getByText('< VOLTAR', { exact: true }).last().click(); // o convite chega em qualquer tela
  const convidar = async () => {
    await host.getByLabel('Código do amigo').fill(code);
    await host.getByText('CONVIDAR', { exact: true }).click();
    await host.getByTestId('invite-status').waitFor();
  };
  await convidar();
  await guest.getByTestId('world-no').click({ timeout: 20000 });
  await host.getByText('Seu convite de mundo foi recusado.').waitFor({ timeout: 20000 });
  console.log('PASS recusa chega ao dono do mundo');
  await convidar();
  await guest.getByText('Ana convidou você para o mundo dele!').waitFor({ timeout: 20000 });
  await guest.screenshot({ path: '/tmp/convite-mundo.png' });
  await guest.getByTestId('world-yes').click();
  await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).waitFor({ timeout: 30000 });
  console.log('PASS aceito: entrou na sala sem digitar o código');
  await host.getByText('CONVIDAR: Beto', { exact: true }).waitFor({ timeout: 10000 });
  console.log('PASS amigo fica salvo para o próximo convite');
} catch (e) {
  console.log('FAIL', e.message.slice(0, 300));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
