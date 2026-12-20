/**
 * Contador FIXO de diamantes: onde aparece (todas as telas, menos luta, tutorial, mapa da história, cinemáticas e editor de controles).
 *   node tests/unit/hud/contador-de-diamantes.test.mjs
 */
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const R = require('../../../src/game/hud/diamondHudRules.ts');
const read = (p) => fs.readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');

describe('onde o contador aparece', () => {
  it('aparece em todas as telas fora da luta e do mapa', () => {
    for (const p of ['/', '/play', '/profile', '/versus', '/options', '/controls', '/credits', '/inventory', '/missions', '/progress', '/status', '/skills', '/slots', '/tower', '/exit-confirm']) {
      assert.equal(R.diamondHudVisible(p), true, p);
    }
  });
  it('some na luta, no tutorial, no mapa da história, nas cinemáticas e no editor de controles', () => {
    for (const p of ['/battle', '/tutorial', '/world', '/cutscene', '/ending', '/controls-edit']) assert.equal(R.diamondHudVisible(p), false, p);
  });
  it('barra final, parâmetros e âncora não enganam a regra; caminho vazio conta como a tela inicial', () => {
    assert.equal(R.diamondHudVisible('/battle/'), false);
    assert.equal(R.diamondHudVisible('/battle?p1=dogge'), false);
    assert.equal(R.diamondHudVisible('/world#x'), false);
    assert.equal(R.diamondHudVisible('/profile/'), true);
    assert.equal(R.diamondHudVisible(null), true);
    assert.equal(R.diamondHudVisible(undefined), true);
    assert.equal(R.diamondHudVisible(''), true);
  });
  it('rota parecida não é confundida (prefixo não esconde)', () => {
    assert.equal(R.diamondHudVisible('/battle-history'), true);
    assert.equal(R.diamondHudVisible('/worldmap'), true);
  });
  it('toda rota escondida existe de verdade no app', () => {
    for (const r of R.DIAMOND_HUD_HIDDEN_ROUTES) assert.ok(fs.existsSync(new URL(`../../../src/app${r}.tsx`, import.meta.url)), r);
  });
});

describe('estrutura do contador', () => {
  const hud = read('src/game/hud/DiamondHud.tsx');
  const layout = read('src/app/_layout.tsx');
  it('está no layout raiz (um só lugar) e não segura o toque', () => {
    assert.equal((layout.match(/<DiamondHud \/>/g) || []).length, 1);
    assert.match(hud, /pointerEvents="none"/);
  });
  it('usa a mesma cápsula azul do modo história e lê o saldo real da conta', () => {
    assert.match(hud, /<CurrencyPill kind="gem"/);
    assert.match(hud, /useAccount\(\)/);
    assert.match(hud, /account\.diamonds/);
  });
  it('fica no canto superior direito respeitando a área segura', () => {
    assert.match(hud, /useSafeAreaInsets/);
    assert.match(hud, /diamondHudPlacement\(\{ top: insets\.top, right: insets\.right \}, Platform\.OS !== 'web', isCompactHeight\(height\)\)/);
    assert.match(hud, /top: place\.top, right: place\.right, transform: \[\{ scale: place\.scale \}\]/);
  });
  it('o pulinho ao mudar de valor usa transform sempre em array e animação nativa', () => {
    assert.match(hud, /transform: \[\{ scale: pop \}\]/);
    assert.match(hud, /useNativeDriver: true/);
  });
  it('o modo história não foi mexido: o HUD do mapa continua com o mesmo contador no mesmo lugar', () => {
    const world = read('src/screens/WorldScreen.tsx');
    assert.match(world, /<CurrencyPill kind="gem" value=\{account\.diamonds\} testID="hud-gems" \/>/);
  });
});

describe('posição e tamanho do contador (afastado da barra de status e dos botões do sistema)', () => {
  it('no aparelho, mesmo com margens seguras 0, deixa folga de topo e de lado e fica maior', () => {
    const p = R.diamondHudPlacement({ top: 0, right: 0 }, true);
    assert.equal(p.top, R.DIAMOND_HUD_MIN_TOP + R.DIAMOND_HUD_GAP_TOP);
    assert.equal(p.right, R.DIAMOND_HUD_MIN_RIGHT + R.DIAMOND_HUD_GAP_RIGHT);
    assert.ok(p.scale > 1.2);
  });
  it('margens seguras maiores que a folga mínima vencem (recorte da câmera, barra de gestos)', () => {
    const p = R.diamondHudPlacement({ top: 48, right: 60 }, true);
    assert.equal(p.top, 48 + R.DIAMOND_HUD_GAP_TOP);
    assert.equal(p.right, 60 + R.DIAMOND_HUD_GAP_RIGHT);
  });
  it('na web não inventa barras do sistema, mas continua afastado do canto e maior', () => {
    const p = R.diamondHudPlacement({ top: 0, right: 0 }, false);
    assert.equal(p.top, R.DIAMOND_HUD_GAP_TOP);
    assert.equal(p.right, R.DIAMOND_HUD_GAP_RIGHT);
    assert.equal(p.scale, R.DIAMOND_HUD_SCALE);
  });
  it('valores inválidos nas margens (NaN) não quebram a posição', () => {
    const p = R.diamondHudPlacement({ top: NaN, right: undefined }, true);
    assert.ok(Number.isFinite(p.top) && Number.isFinite(p.right));
  });
});
