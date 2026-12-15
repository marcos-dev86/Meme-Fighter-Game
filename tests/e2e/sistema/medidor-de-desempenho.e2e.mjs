/**
 * Teste de navegador da Parte 9: medidor de desempenho + capturas reais das telas.
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/sistema/medidor-de-desempenho.e2e.mjs dist
 *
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
page.on('pageerror', (e) => errors.push(String(e)));

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => SHOTS && (await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }));
const click = async (text) => {
  await page.getByText(text, { exact: true }).last().click();
  await wait(1200);
};
const fps = async () => parseInt(await page.getByTestId('perf-fps').last().innerText(), 10);
const meterCount = () => page.getByTestId('perf-meter').count();

try {
  await page.goto(base + '/');
  await wait(2500);
  await page.locator('[data-testid=nickname-dialog] input').fill('Teste');
  await click('CONFIRMAR');
  await wait(4000); // o aviso de conquista do apelido some
  check('desligado de fábrica', (await meterCount()) === 0);
  await shot('01-menu-principal');

  await click('OPÇÕES');
  await click('JOGO');
  const label = page.getByText('MEDIDOR DE DESEMPENHO', { exact: true });
  await label.scrollIntoViewIfNeeded();
  await shot('02-opcoes-medidor-desligado');
  await label.locator('xpath=following::div[text()="DESLIGADO"][1]').click();
  await wait(1500);
  check('liga em Opções > Jogo', (await meterCount()) === 1);
  await shot('03-opcoes-medidor-ligado');

  const idle = await fps();
  check('mostra FPS medido', idle > 0 && idle <= 250, `${idle} FPS`);

  // Carga real na thread principal: 40 ms ocupados por quadro. Um número fixo não cairia.
  await page.evaluate(() => {
    window.__load = true;
    const burn = () => {
      const end = performance.now() + 40;
      while (performance.now() < end);
      if (window.__load) requestAnimationFrame(burn);
    };
    requestAnimationFrame(burn);
  });
  await wait(2000);
  const loaded = await fps();
  check('cai quando o navegador está sobrecarregado', loaded <= 27, `${idle} -> ${loaded} FPS`);
  await shot('04-medidor-sob-carga');
  await page.evaluate(() => (window.__load = false));
  await wait(2000);
  const after = await fps();
  check('recupera quando a carga acaba', after > loaded * 1.5, `${after} FPS`);

  await page.goto(base + '/');
  await wait(3000);
  check('continua ligado depois de recarregar', (await meterCount()) === 1);
  await shot('05-menu-com-medidor');

  // Luta de verdade, pelo caminho dos menus.
  await click('JOGAR');
  await click('VERSUS');
  await click('VS CPU');
  await click('CONTINUAR');
  await page.getByText('OK', { exact: true }).click({ timeout: 3000 }).catch(() => {});
  await wait(500);
  for (const [x, y] of [[540, 105], [540, 105], [630, 105], [630, 105]]) {
    await page.mouse.click(x, y);
    await wait(1500);
    if (x === 540) await shot('06-versus-selecao');
  }
  await click('VILAREJO');
  await click('PRÓXIMO >');
  await click('COMEÇAR');
  await wait(9000);
  check('aparece na luta', (await meterCount()) === 1, `${await fps()} FPS`);
  await shot('07-luta-com-medidor');

  // Sobreposição: a caixa do medidor não pode cobrir nenhum botão de controle.
  const overlap = await page.evaluate(() => {
    const m = document.querySelector('[data-testid="perf-meter"] > div').getBoundingClientRect();
    return [...document.querySelectorAll('div')]
      .filter((d) => ['FLASH', 'SUPER', 'FORTE', 'PULO', 'ITEM', 'AURA', '▲', '▼', '◀', '▶'].includes(d.textContent.trim()) && !d.querySelector('div'))
      .map((d) => d.parentElement.getBoundingClientRect())
      .filter((r) => r.x < m.right && r.right > m.x && r.y < m.bottom && r.bottom > m.y).length;
  });
  check('não cobre os controles (1280x720)', overlap === 0, `${overlap} sobreposições`);

  await page.goto(base + '/world');
  await wait(5000);
  check('aparece no mundo', (await meterCount()) === 1);
  await shot('08-mundo-com-medidor');

  await page.setViewportSize({ width: 844, height: 390 });
  await wait(2000);
  await shot('09-mundo-celular-844x390');
  await page.goto(base + '/versus-ranking');
  await wait(3000);
  await shot('10-ranking-celular-844x390');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(base + '/exit-confirm');
  await wait(2500);
  await shot('11-confirmacao-de-saida');

  // Desliga de novo: some da tela.
  await page.goto(base + '/options');
  await wait(2500);
  await click('JOGO');
  const l2 = page.getByText('MEDIDOR DE DESEMPENHO', { exact: true });
  await l2.scrollIntoViewIfNeeded();
  await l2.locator('xpath=following::div[text()="LIGADO"][1]').click();
  await wait(1000);
  check('desliga em Opções e some', (await meterCount()) === 0);

  // #418 (texto da página estática diferente do salvo no aparelho) já acontece sem o medidor, ao recarregar uma rota com progresso salvo.
  const real = errors.filter((e) => !e.includes('play()'));
  const other = real.filter((e) => !e.includes('#418'));
  console.log(`AVISO  erros de hidratação preexistentes (#418): ${real.length - other.length}`);
  check('sem outro erro de JavaScript na página', other.length === 0, other.slice(0, 2).join(' | '));
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
