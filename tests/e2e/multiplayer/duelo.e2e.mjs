/** Convite 1v1 com dois navegadores: recusar, aceitar e golpear com modo seguro ligado. Preparo igual a sala.e2e.mjs. */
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
const enterWorld = async (page) => {
  await page.getByText('< VOLTAR', { exact: true }).last().click();
  await page.getByText('NOVO MUNDO', { exact: true }).first().click();
  await page.getByText('CRIAR E JOGAR', { exact: true }).click();
  await page.getByText('PULAR TUTORIAL ›').first().click({ timeout: 15000 }).catch(() => {});
};
try {
  const host = await open('Ana');
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  const guest = await open('Beto');
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByTestId('room-code').waitFor({ timeout: 30000 });
  await enterWorld(host);
  await enterWorld(guest);
  await guest.getByTestId('duel-invite').click({ timeout: 20000 });
  await host.getByTestId('duel-no').click();
  await guest.getByText('Ana recusou o desafio.').waitFor();
  console.log('PASS recusa chega a quem convidou');
  await guest.getByTestId('duel-invite').click();
  await host.getByTestId('duel-card').waitFor();
  await host.getByTestId('duel-yes').click();
  await host.getByTestId('duel-team-1').getByText('Ana').waitFor();
  await host.screenshot({ path: '/tmp/sala.png' });
  await guest.getByTestId('duel-ready').click();
  await guest.waitForTimeout(1500);
  if (await guest.getByTestId('duel-status').count()) throw new Error('começou sem todos prontos');
  await host.getByTestId('duel-ready').click();
  await guest.getByText('Duelo contra Ana').waitFor();
  console.log('PASS aceito: duelo começou nos dois');
  const vida = () => host.getByTestId('hp-Ana').last().boundingBox().then((b) => b.width);
  const antes = await vida();
  for (let i = 0; i < 3; i++) {
    await guest.mouse.click(653, 284); // FORTE
    await guest.waitForTimeout(900);
  }
  const depois = await vida();
  if (!(depois < antes)) throw new Error(`sem dano ${antes} -> ${depois}`);
  console.log('PASS golpe valeu no duelo com modo seguro ligado', Math.round(antes), '->', Math.round(depois));
  await guest.getByTestId('duel-quit').click();
  await host.getByText('Você venceu Beto!').waitFor();
  console.log('PASS desistência dá a vitória ao outro');
} catch (e) {
  console.log('FAIL', e.message.slice(0, 300));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
