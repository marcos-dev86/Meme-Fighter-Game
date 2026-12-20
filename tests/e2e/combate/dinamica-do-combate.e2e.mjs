/**
 * Teste de navegador da dinâmica do combate: formas de partícula por tipo de golpe, variação de tom dos sons e MODO LEVE.
 *
 *   npx expo export --platform web --output-dir dist
 *   node tests/e2e/combate/dinamica-do-combate.e2e.mjs dist
 *
 * Abre /battle de verdade (Expo Web + Chromium), luta contra a CPU apertando FLASH, FORTE e SUPER, e observa o DOM e o áudio:
 *  - sem MODO LEVE: anéis de choque (golpe forte) e, no SUPER, riscos e brasas;
 *  - com MODO LEVE: só anéis, nada de riscos nem brasas;
 *  - os sons de golpe tocam com velocidades diferentes (variação de tom), todas dentro da faixa prevista.
 * Usa o Playwright do ambiente (não está no package.json).
 */
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve } from '../_support/serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const DIST = path.resolve(process.argv[2] || 'dist');

let failed = 0;
function check(name, ok, detail = '') {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  —  ' + detail : ''}`);
}

const server = await serve(DIST);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const IGNORED = /#418|play\(\)|NotAllowedError/;
const errors = [];

/** Roda antes do jogo: conta as formas vistas e guarda toda velocidade de reprodução aplicada a um elemento de áudio. */
const OBSERVER = () => {
  window.__seen = { ring: 0, streak: 0, ember: 0 };
  window.__rates = [];
  const desc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'playbackRate');
  if (desc && desc.set) {
    Object.defineProperty(HTMLMediaElement.prototype, 'playbackRate', {
      configurable: true,
      get: desc.get,
      set(v) {
        window.__rates.push(Math.round(v * 1000) / 1000);
        desc.set.call(this, v);
      },
    });
  }
  const scan = () => {
    for (const k of ['ring', 'streak', 'ember']) {
      const n = document.querySelectorAll(`[data-testid="fx-${k}"]`).length;
      if (n > window.__seen[k]) window.__seen[k] = n;
    }
    requestAnimationFrame(scan);
  };
  requestAnimationFrame(scan);
};

async function run(label, settings, ms) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));
  await page.addInitScript(OBSERVER);
  await page.goto(base + '/');
  await page.waitForTimeout(1200);
  await page.evaluate((s) => localStorage.setItem('meme_fighter_settings_v1', JSON.stringify({ tips: false, shortCutscenes: false, ...s })), settings);
  await page.goto(`${base}/battle?p1=dogge&p2=orc&p2Control=cpu&stageKey=stage_1`, { waitUntil: 'load' });
  await page.getByText('FLASH', { exact: true }).waitFor({ timeout: 30000 });
  await page.waitForFunction(() => !/ROUND 1|LUTE!/.test(document.body.innerText), null, { timeout: 30000 });
  // PREEXISTENTE da exportação web: se a arena abrir em scale(0), um resize da janela depois de hidratar corrige.
  await page.setViewportSize({ width: 1281, height: 720 });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(200);
  const t0 = Date.now();
  let i = 0;
  while (Date.now() - t0 < ms) {
    if (i % 3 === 1) {
      const box = await page.getByText('▶', { exact: true }).boundingBox().catch(() => null);
      if (box) {
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.waitForTimeout(260);
        await page.mouse.up();
      }
    }
    await page.getByText('FLASH', { exact: true }).click({ timeout: 1000, force: true }).catch(() => {});
    if (i % 3 === 0) await page.getByText('FORTE', { exact: true }).click({ timeout: 1000, force: true }).catch(() => {});
    if (i % 5 === 0) await page.getByText('SUPER', { exact: true }).click({ timeout: 1000, force: true }).catch(() => {});
    await page.waitForTimeout(110);
    i++;
  }
  const out = await page.evaluate(() => ({ seen: window.__seen, rates: window.__rates }));
  await page.close();
  console.log(`      ${label}: formas`, JSON.stringify(out.seen), '· velocidades distintas:', [...new Set(out.rates)].length);
  return out;
}

const normal = await run('normal', {}, 40000);
check('golpes fortes abrem anéis de choque', normal.seen.ring > 0, `anéis vistos: ${normal.seen.ring}`);
check('SUPER/crítico soltam riscos ou brasas (modo normal)', normal.seen.streak + normal.seen.ember > 0, `riscos ${normal.seen.streak}, brasas ${normal.seen.ember}`);
const efeito = normal.rates.filter((r) => r !== 1);
check('os sons de golpe tocam com velocidades diferentes', new Set(efeito).size >= 3, `${new Set(efeito).size} valores`);
check('todas as velocidades ficam na faixa prevista (0,75 a 1,25)', normal.rates.every((r) => r >= 0.75 && r <= 1.25), `min ${Math.min(...normal.rates)}, max ${Math.max(...normal.rates)}`);

const leve = await run('MODO LEVE', { lightMode: true }, 40000);
check('MODO LEVE: sem riscos nem brasas', leve.seen.streak === 0 && leve.seen.ember === 0, `riscos ${leve.seen.streak}, brasas ${leve.seen.ember}`);
check('MODO LEVE: o anel continua (versão enxuta)', leve.seen.ring > 0, `anéis vistos: ${leve.seen.ring}`);
const leveVar = leve.rates.filter((r) => r !== 1);
check('MODO LEVE: a variação de tom é menor', leveVar.length === 0 || Math.max(...leveVar.map((r) => Math.abs(r - 1))) <= Math.max(...efeito.map((r) => Math.abs(r - 1))) + 1e-9);

check('sem erros de página', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
server.close();
console.log(failed ? `\n${failed} FALHA(S)` : '\nTudo passou');
process.exit(failed ? 1 : 0);
