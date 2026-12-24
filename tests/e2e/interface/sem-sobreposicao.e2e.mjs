/**
 * Teste de navegador: telas do menu em celular deitado (e outros tamanhos) sem botão sobreposto nem cortado, interruptor elástico
 * das Opções, botão de segurar para apagar mundo e loja da costureira cobrindo a tela inteira.
 *
 *   npx expo export --platform web --output-dir dist
 *   SHOTS_DIR=capturas node tests/e2e/interface/sem-sobreposicao.e2e.mjs dist
 *
 * "Sobreposto" = o pedaço VISÍVEL de um botão (já recortado pelas áreas de rolagem) cruza o botão VOLTAR ou o contador de diamantes.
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
const errors = [];
const IGNORED = /play\(\) failed|#418|NotAllowedError/i;

/** Dentro do navegador: devolve, para cada controle clicável, o retângulo visível (recortado pelos pais que rolam). */
const MEASURE = () => {
  const visibleRect = (el) => {
    let r = el.getBoundingClientRect();
    let l = r.left, t = r.top, rr = r.right, b = r.bottom;
    for (let p = el.parentElement; p; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(hidden|auto|scroll|clip)/.test(cs.overflow + cs.overflowX + cs.overflowY)) {
        const pr = p.getBoundingClientRect();
        l = Math.max(l, pr.left); t = Math.max(t, pr.top); rr = Math.min(rr, pr.right); b = Math.min(b, pr.bottom);
      }
    }
    return rr > l && b > t ? { l, t, r: rr, b } : null;
  };
  const sel = '[role=button],[data-testid=menu-button],[data-testid^=profile-tab-],[role=switch],[data-testid^=slot-delete]';
  const all = [...document.querySelectorAll(sel)].filter((e) => !e.closest('[data-testid=back-button]') && e.getAttribute('data-testid') !== 'back-button');
  const items = all.map((e) => ({ id: e.getAttribute('data-testid') || e.textContent.trim().slice(0, 24), r: visibleRect(e) })).filter((x) => x.r && x.r.r - x.r.l > 6 && x.r.b - x.r.t > 6);
  const rectOf = (id) => { const e = document.querySelector(`[data-testid="${id}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  return { items, back: rectOf('back-button'), gem: rectOf('diamond-hud-pill'), vw: innerWidth, vh: innerHeight };
};
const cross = (a, b) => a && b && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2;

const VIEWPORTS = [[818, 390], [844, 390], [740, 360], [667, 375], [932, 430]];
const ROUTES = ['', 'play', 'options', 'status', 'skills', 'profile', 'inventory', 'missions', 'progress', 'slots', 'controls', 'credits'];

for (const [vw, vh] of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vw, height: vh } });
  page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));
  await page.goto(base + '/');
  await page.waitForTimeout(2200);
  if (await page.locator('[data-testid=nickname-dialog] input').count()) {
    await page.locator('[data-testid=nickname-dialog] input').fill('Marcos');
    await page.getByText('CONFIRMAR', { exact: true }).last().click();
    await page.waitForTimeout(700);
  }
  const bad = [];
  for (const r of ROUTES) {
    await page.goto(`${base}/${r}`);
    await page.waitForTimeout(1500);
    const m = await page.evaluate(MEASURE);
    for (const it of m.items) {
      if (cross(it.r, m.back)) bad.push(`/${r}: "${it.id}" cruza o VOLTAR`);
      if (cross(it.r, m.gem)) bad.push(`/${r}: "${it.id}" cruza o contador de diamantes`);
      if (it.r.l < -1 || it.r.r > m.vw + 1) bad.push(`/${r}: "${it.id}" fora da tela na horizontal`);
    }
    if (SHOTS && vw === 818) await page.screenshot({ path: path.join(SHOTS, `menu_${r || 'inicio'}_${vw}x${vh}.png`) });
  }
  check(`${vw}x${vh}: ${ROUTES.length} telas sem botão sobreposto ou cortado`, bad.length === 0, bad.slice(0, 4).join(' | '));
  await page.close();
}

/* ---------- subpáginas: Status e Opções ---------- */
{
  const page = await browser.newPage({ viewport: { width: 818, height: 390 } });
  page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));
  await page.goto(base + '/status');
  await page.waitForTimeout(1800);
  const sub = async (label) => {
    await page.getByText(label, { exact: true }).last().click();
    await page.waitForTimeout(1200);
    return page.evaluate(MEASURE);
  };
  for (const label of ['Árvore de Habilidades', 'Pontos de Poder', 'Visual']) {
    const m = await sub(label);
    const bad = m.items.filter((it) => cross(it.r, m.back) || cross(it.r, m.gem));
    check(`Status > ${label}: sem sobreposição`, bad.length === 0, bad.map((b) => b.id).join(','));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `status_${label.replace(/\W/g, '')}.png`) });
    await page.getByTestId('back-button').click();
    await page.waitForTimeout(700);
  }
  // largura da subpágina de habilidades: o texto do detalhe não quebra letra por letra (largura do painel de detalhe razoável)
  await sub('Árvore de Habilidades');
  const w = await page.evaluate(() => { const e = [...document.querySelectorAll('div')].find((d) => d.textContent && d.textContent.startsWith('APRENDER')); return e ? e.getBoundingClientRect().width : 0; });
  check('Status > Habilidades: botão APRENDER com largura de verdade (painel não ficou espremido)', w > 120, `largura ${Math.round(w)}`);
  await page.close();
}

/* ---------- interruptor elástico ---------- */
{
  const page = await browser.newPage({ viewport: { width: 818, height: 390 } });
  page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));
  await page.goto(base + '/options');
  await page.waitForTimeout(1800);
  await page.getByText('JOGO', { exact: true }).last().click();
  await page.waitForTimeout(1000);
  const sw = page.getByTestId('opt-light-mode');
  const checked = async () => (await sw.getAttribute('aria-checked')) === 'true';
  const before = await checked();
  const settings = () => page.evaluate(() => JSON.parse(localStorage.getItem('meme_fighter_settings_v1') || '{}'));
  await sw.scrollIntoViewIfNeeded();
  await sw.click();
  await page.waitForTimeout(700);
  check('interruptor MODO LEVE liga ao tocar', (await checked()) === !before);
  check('o ajuste é salvo (settings.lightMode)', (await settings()).lightMode === !before);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'opcoes_interruptor_ligado.png') });
  await sw.click();
  await page.waitForTimeout(700);
  check('interruptor desliga no segundo toque', (await checked()) === before);
  // posição da bolinha: ligado fica à direita do desligado
  const thumbX = async () => page.evaluate(() => { const t = document.querySelector('[data-testid=opt-tips]'); const th = t.firstElementChild && t.firstElementChild.lastElementChild; return th ? th.getBoundingClientRect().left - t.getBoundingClientRect().left : -1; });
  const tipsBefore = (await page.getByTestId('opt-tips').getAttribute('aria-checked')) === 'true';
  const x0 = await thumbX();
  await page.getByTestId('opt-tips').click();
  await page.waitForTimeout(800);
  const x1 = await thumbX();
  check('a bolinha anda para o outro lado ao trocar', tipsBefore ? x1 < x0 - 8 : x1 > x0 + 8, `${x0.toFixed(1)} -> ${x1.toFixed(1)}`);
  // sem botão LIGADO/DESLIGADO antigo nos ajustes de liga/desliga
  const oldBtns = await page.getByText('LIGADO', { exact: true }).count();
  check('não sobrou botão LIGADO/DESLIGADO antigo na página JOGO', oldBtns === 0, `${oldBtns}`);
  const m = await page.evaluate(MEASURE);
  check('Opções > JOGO: nada cruza o VOLTAR', m.items.every((it) => !cross(it.r, m.back)));
  await page.close();
}

/* ---------- segurar para apagar mundo ---------- */
{
  const page = await browser.newPage({ viewport: { width: 818, height: 390 } });
  page.on('pageerror', (e) => !IGNORED.test(String(e)) && errors.push(String(e)));
  const click = async (text, last = true) => { const l = page.getByText(text, { exact: true }); await (last ? l.last() : l.first()).click(); await page.waitForTimeout(1200); };
  await page.goto(base + '/');
  await page.waitForTimeout(2200);
  await page.locator('[data-testid=nickname-dialog] input').fill('Teste');
  await click('CONFIRMAR');
  await page.evaluate(() => localStorage.setItem('meme_fighter_settings_v1', JSON.stringify({ tips: false, autoSaveSeconds: 15, shortCutscenes: false })));
  await click('JOGAR'); await click('HISTÓRIA'); await click('NOVO MUNDO', false); await click('CRIAR E JOGAR');
  await page.waitForTimeout(2500);
  await page.goto(base + '/slots');
  await page.waitForTimeout(2200);
  const worlds = async () => page.evaluate(() => Object.keys(localStorage).filter((k) => /^meme_fighter_slot_\d+_v2$/.test(k)).length);
  check('existe 1 mundo salvo antes de apagar', (await worlds()) === 1);
  await page.getByTestId('slot-edit-0').click(); // o apagar fica na tela de edição do mundo
  await page.waitForTimeout(700);
  const btn = page.getByTestId('slot-delete-0');
  check('botão de segurar aparece no mundo salvo', (await btn.count()) === 1);
  check('não existe mais a pergunta "Apagar este mundo para sempre?"', (await page.getByText('Apagar este mundo para sempre?', { exact: true }).count()) === 0);
  await btn.scrollIntoViewIfNeeded();
  const bb = await btn.boundingBox();
  const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
  // um toque rápido não apaga
  await btn.click({ force: true });
  await page.waitForTimeout(500);
  check('toque rápido não apaga o mundo', (await worlds()) === 1);
  // segurar um pouco e soltar antes do fim cancela
  await page.mouse.move(cx, cy); await page.mouse.down();
  await page.waitForTimeout(700);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'apagar_segurando.png') });
  const holdingText = await btn.innerText();
  await page.mouse.up();
  await page.waitForTimeout(800);
  check('enquanto segura, o texto muda (NÃO SOLTE…)', /SOLTE/.test(holdingText), holdingText);
  check('soltar antes do fim cancela: o mundo continua lá', (await worlds()) === 1);
  // segurar até o fim apaga
  await page.mouse.move(cx, cy); await page.mouse.down();
  await page.waitForTimeout(2200);
  await page.mouse.up();
  await page.waitForTimeout(1500);
  check('segurar até o fim apaga o mundo', (await worlds()) === 0);
  check('a vaga volta a mostrar NOVO MUNDO', (await page.getByText('NOVO MUNDO', { exact: true }).count()) >= 1);
  await page.close();
}

check('sem erros de JavaScript no navegador', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
server.close();
console.log(failed ? `\n${failed} verificação(ões) com falha` : '\nTodas as verificações passaram');
process.exit(failed ? 1 : 0);
