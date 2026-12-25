/** Convidado no mundo do host: o progresso é salvo no host e nada no convidado. Mesmo preparo de sala.e2e.mjs. */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/npm-tools/node_modules/playwright');
const server = await serve(path.resolve(process.argv[2] || 'dist'));
const browser = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
const open = async () => {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 } });
  await context.addInitScript(() => {
    const create = window.RTCPeerConnection.prototype.createDataChannel;
    window.RTCPeerConnection.prototype.createDataChannel = function (label, o) {
      const ch = create.call(this, label, o);
      if (label === 'a') {
        window.__safe = ch;
        ch.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.k === 'flags') window.__w = m.w; });
      }
      return ch;
    };
  });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/slots`);
  await page.getByTestId('friends-tab').click();
  return page;
};
const saves = (page) => page.evaluate(() => Object.entries(localStorage).filter(([k]) => /meme_fighter_(slot|cover)/.test(k)));
try {
  const host = await open();
  await host.getByText('CRIAR SALA', { exact: true }).click();
  const code = await host.getByTestId('room-code').innerText({ timeout: 15000 });
  await host.getByText('< VOLTAR', { exact: true }).last().click();
  await host.getByText('NOVO MUNDO', { exact: true }).first().click();
  await host.getByText('CRIAR E JOGAR', { exact: true }).click();
  await host.getByText('PULAR TUTORIAL ›').first().click({ timeout: 15000 }).catch(() => {});
  const guest = await open();
  await guest.getByLabel('Código da sala').fill(code);
  await guest.getByText('ENTRAR', { exact: true }).click();
  await guest.getByText('ENTRAR NO MUNDO DO HOST', { exact: true }).click({ timeout: 30000 });
  await guest.getByTestId('remote-player').waitFor({ timeout: 30000 });
  console.log('PASS convidado entrou no mundo do host');
  await guest.waitForFunction(() => window.__w, null, { timeout: 20000 });
  await guest.evaluate(() => window.__safe.send(JSON.stringify({ k: 'flags', w: window.__w, f: { bosses: ['nao-existe'], elites: ['elite-teste'], lore: ['fragA'] } })));
  await host.waitForFunction(() => Object.values(localStorage).some((v) => v.includes('elite-teste')), null, { timeout: 20000 });
  const gravado = (await saves(host)).map(([, v]) => v).join('');
  if (gravado.includes('nao-existe') || !gravado.includes('"fragA":true')) throw new Error('validação ou fragmento');
  console.log('PASS progresso do convidado salvo no mundo do host, id inválido ignorado');
  await guest.mouse.click(422, 58); // pausa: não pode gravar capa nem save
  await guest.waitForTimeout(2500);
  const meus = await saves(guest);
  if (meus.length) throw new Error('convidado gravou ' + meus.map(([k]) => k));
  console.log('PASS nada gravado no convidado');
} catch (e) {
  console.log('FAIL', e.message.slice(0, 300));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
