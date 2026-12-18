/**
 * Teste de navegador do ZIP 3: cena de entrada de chefe, de verdade, na versão web.
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/combate/cena-de-chefe.e2e.mjs dist
 *
 * Abre a luta pela mesma rota que o mundo usa (/battle?bossId=...). Usa o Playwright do ambiente (não está no package.json).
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
const errors = [];
// Erros que já existiam antes (hidratação da exportação web e áudio bloqueado até o 1º toque) não contam.
const IGNORED = /#418|play\(\)/;

async function open(url, { settings = {}, viewport = { width: 1280, height: 720 } } = {}) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));
  await page.goto(base + '/');
  await page.waitForTimeout(1200);
  await page.evaluate((s) => localStorage.setItem('meme_fighter_settings_v1', JSON.stringify({ tips: false, shortCutscenes: false, ...s })), settings);
  await page.goto(base + url);
  return page;
}
/** Entra na luta como o jogo faz: o app já está aberto (opções carregadas) e a rota troca sem recarregar a página. */
async function openInApp(url, settings = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));
  await page.goto(base + '/');
  await page.waitForTimeout(1200);
  await page.evaluate((s) => localStorage.setItem('meme_fighter_settings_v1', JSON.stringify({ tips: false, shortCutscenes: false, ...s })), settings);
  await page.goto(base + '/');
  await page.waitForTimeout(2500);
  await page.evaluate((u) => {
    history.pushState({}, '', u);
    dispatchEvent(new PopStateEvent('popstate', { state: {} }));
  }, url);
  return page;
}
const state = (page) =>
  page.evaluate(() => {
    const q = (id) => document.querySelector(`[data-testid=${id}]`);
    return {
      cine: !!q('boss-cine-skip'),
      black: !!q('boss-cine-black'),
      bars: !!q('boss-cine-bar-top'),
      hud: q('battle-hud') ? parseFloat(q('battle-hud').style.opacity || '1') : null,
      dpad: !!q('dpad-up'),
      text: document.body.innerText.replace(/\s+/g, ' '),
    };
  });
const until = async (page, fn, ms = 8000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await state(page);
    if (fn(s)) return Date.now() - t0;
    await page.waitForTimeout(50);
  }
  return -1;
};
const shot = async (page, name) => SHOTS && (await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }));

// 1. Entrada: a cena abre, mostra o chefe e passa para a luta
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&bossId=boss_troll');
  check('a cena abre com tela preta e faixas, sem HUD nem botões de luta', (await until(page, (s) => s.cine)) >= 0);
  let s = await state(page);
  check('durante a cena: HUD invisível e controles fora da tela', s.hud === 0 && !s.dpad, JSON.stringify({ hud: s.hud, dpad: s.dpad }));
  await page.waitForTimeout(500);
  await shot(page, '1-chefe-cai');
  await until(page, (x) => /TROLL FACE/.test(x.text) && x.cine);
  await page.waitForTimeout(700);
  s = await state(page);
  check('o painel mostra o nome do chefe', /TROLL FACE/i.test(s.text));
  await shot(page, '2-nome-do-chefe');
  const ended = await until(page, (x) => !x.cine, 5000);
  check('a cena termina sozinha e a luta pode começar', ended >= 0);
  s = await state(page);
  check('depois dela: HUD cheio e controles disponíveis', s.hud === 1 && s.dpad, JSON.stringify({ hud: s.hud, dpad: s.dpad }));
  check('segue para ROUND 1 e LUTE!', (await until(page, (x) => /LUTE!/.test(x.text), 4000)) >= 0);
  await shot(page, '3-lute');
  await page.close();
}

// 2. Pular: o toque da abertura não pula; um toque depois dela pula
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&bossId=boss_troll');
  await until(page, (s) => s.cine);
  await page.getByTestId('boss-cine-skip').click({ force: true });
  await page.waitForTimeout(150);
  check('toque logo no início não pula a cena', (await state(page)).cine);
  await page.waitForTimeout(500);
  await page.getByTestId('boss-cine-skip').click({ force: true });
  const gone = await until(page, (s) => !s.cine, 800);
  check('toque depois do começo pula a cena', gone >= 0, `${gone}ms`);
  check('depois de pular, a luta começa normalmente (LUTE!)', (await until(page, (s) => /LUTE!/.test(s.text), 3000)) >= 0);
  await page.close();
}

// 3. Pausa: a cena congela e retoma
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&bossId=boss_troll');
  await until(page, (s) => s.cine);
  await page.waitForTimeout(600);
  await page.getByTestId('pause-button').click();
  await page.waitForTimeout(3500);
  let s = await state(page);
  check('pausada, a cena não avança (continua na tela depois de 3,5 s)', s.cine && s.hud === 0, JSON.stringify({ cine: s.cine, hud: s.hud }));
  await shot(page, '4-pausa-na-cena');
  await page.getByText('CONTINUAR', { exact: true }).last().click();
  check('ao voltar, a cena termina e a luta começa', (await until(page, (x) => !x.cine, 5000)) >= 0 && (await until(page, (x) => /LUTE!/.test(x.text), 4000)) >= 0);
  await page.close();
}

// 4. Sair no meio da cena não deixa erro nem luta fantasma
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&bossId=boss_troll');
  await until(page, (s) => s.cine);
  await page.waitForTimeout(500);
  const before = errors.length;
  await page.goto(base + '/');
  await page.waitForTimeout(2500);
  check('sair no meio da cena: sem erros de JavaScript', errors.length === before, errors.slice(before).join(' | '));
  await page.close();
}

// 5. Reentrada: a cena toca de novo numa luta nova
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&bossId=boss_troll');
  await until(page, (s) => s.cine);
  await until(page, (s) => !s.cine, 5000);
  await page.goto(base + '/battle?p1=gadigago&p2Control=cpu&bossId=boss_troll');
  check('entrando de novo, a cena toca outra vez', (await until(page, (s) => s.cine)) >= 0);
  await page.close();
}

// 6. Luta comum e andar comum: sem cena
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&p2=orc');
  const ok = (await until(page, (s) => s.dpad, 6000)) >= 0;
  const s = await state(page);
  check('luta comum não tem cena de chefe e começa direto', ok && !s.cine && s.hud === 1);
  await page.close();
}

// 7. Reduzir tremor e clarão: versão calma, mais curta, sem tela preta de queda
{
  const page = await openInApp('/battle?p1=gadigago&p2Control=cpu&bossId=boss_troll', { reduceFx: true });
  await until(page, (s) => s.cine);
  const gone = await until(page, (s) => !s.cine, 4000); // contado a partir do primeiro quadro da cena
  check('REDUZIR TREMOR: a cena existe e é mais curta (menos de 1,9 s; a completa dura 2,6 s)', gone >= 0 && gone < 1900, `${gone}ms`);
  await page.close();
}

// 8. Chefes de missão ganham cena com o nome certo
for (const [url, name] of [['/battle?p1=gadigago&p2Control=cpu&questId=island_boss&p2=dogking', 'REI DOS CÃES'], ['/battle?p1=gadigago&p2Control=cpu&questId=vulcao_boss&p2=tank', 'GUARDIÃO DO VULCÃO']]) {
  const page = await open(url);
  await until(page, (s) => s.cine);
  await page.waitForSelector('[data-testid=boss-cine-panel]', { timeout: 4000 });
  await page.waitForTimeout(450);
  const s = await state(page);
  check(`chefe de missão: cena com o nome "${name}"`, s.cine && s.text.toUpperCase().includes(name));
  await shot(page, `5-missao-${name.split(' ')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`);
  await page.close();
}

// 9. Celular na horizontal
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&bossId=boss_trevas', { viewport: { width: 844, height: 390 } });
  await until(page, (s) => s.cine);
  await page.waitForSelector('[data-testid=boss-cine-panel]', { timeout: 4000 });
  await page.waitForTimeout(500);
  const box = await page.evaluate(() => {
    const e = document.querySelector('[data-testid=boss-cine-panel]');
    const r = e?.getBoundingClientRect();
    return r ? { l: r.left, r: r.right, t: r.top, b: r.bottom } : null;
  });
  check('844x390: o nome do chefe cabe na tela', !!box && box.l >= 0 && box.r <= 844 && box.t >= 0 && box.b <= 390, JSON.stringify(box));
  await shot(page, '6-celular-horizontal');
  await page.close();
}

// 10. Derrota (chefe forte, sem apertar nada) e nova entrada
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&bossId=boss_trevas');
  const down = await until(page, (s) => /ACEITAR A DERROTA/.test(s.text), 110000);
  check('derrota: aparece o aviso de derrota com o nome do chefe', down >= 0 && /Dragão Sombrio/.test((await state(page)).text));
  await shot(page, '7-derrota');
  await page.waitForTimeout(1200);
  await page.getByText('ACEITAR A DERROTA', { exact: true }).click();
  check('derrota: o painel final abre com a saída para o checkpoint', (await until(page, (s) => /DERROTA\.\.\./.test(s.text) && /VOLTAR AO CHECKPOINT/.test(s.text), 8000)) >= 0);
  await shot(page, '7b-derrota-painel');
  await page.close();
}

// 11. Vitória (chefe amigável de nível baixo, lutando de verdade com os botões)
{
  const page = await open('/battle?p1=gadigago&p2Control=cpu&bossId=boss_chill');
  await page.waitForSelector('[data-testid=dpad-right]', { timeout: 15000 });
  const r = await page.getByTestId('dpad-right').boundingBox();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  const t0 = Date.now();
  let won = false;
  while (Date.now() - t0 < 120000 && !won) {
    for (const t of ['FORTE', 'FLASH']) await page.getByText(t, { exact: true }).first().click({ timeout: 300, force: true }).catch(() => {});
    won = (await page.getByTestId('boss-victory-name').count()) > 0;
  }
  await page.mouse.up();
  const winText = (await state(page)).text;
  check('vitória: mostra só o nome do chefe, sem o título "CHEFE DERROTADO!"', won && /CARA TRANQUILO/.test(winText) && !/CHEFE DERROTADO/.test(winText), `${Date.now() - t0}ms`);
  await page.waitForTimeout(1500);
  await shot(page, '8-vitoria');
  await page.close();
}

check('nenhum erro de JavaScript novo em todo o teste', errors.length === 0, errors.join(' | '));
await browser.close();
server.close();
console.log(failed ? `\n${failed} FALHA(S)` : '\nTudo passou');
process.exit(failed ? 1 : 0);
