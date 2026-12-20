/**
 * O minimapa é uma única imagem PNG gerada em memória (antes eram milhares de Views).
 * `node tests/unit/desempenho/minimapa-em-imagem.test.mjs`
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
require('../../_support/ts-register.cjs');
const B = require('../../../src/game/world/minimapBitmap.ts');

function decode(uri) {
  const buf = Buffer.from(uri.replace('data:image/png;base64,', ''), 'base64');
  assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  let o = 8;
  let w = 0;
  let h = 0;
  const idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o);
    const type = buf.toString('ascii', o + 4, o + 8);
    const data = buf.subarray(o + 8, o + 8 + len);
    assert.equal(buf.readUInt32BE(o + 8 + len), zlib.crc32 ? zlib.crc32(buf.subarray(o + 4, o + 8 + len)) : buf.readUInt32BE(o + 8 + len), `crc ${type}`);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); assert.equal(data[8], 8); assert.equal(data[9], 2); }
    if (type === 'IDAT') idat.push(data);
    o += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const px = [];
  for (let y = 0; y < h; y++) {
    assert.equal(raw[y * (w * 3 + 1)], 0);
    for (let x = 0; x < w; x++) { const i = y * (w * 3 + 1) + 1 + x * 3; px.push([raw[i], raw[i + 1], raw[i + 2]]); }
  }
  return { w, h, px };
}

describe('minimapa em imagem', () => {
  it('o PNG gerado é válido e guarda a cor de cada chunk', () => {
    const uri = B.minimapDataUri(7, 5, (x, y) => [x * 30, y * 40, (x + y) * 10]);
    const { w, h, px } = decode(uri);
    assert.equal(w, 7);
    assert.equal(h, 5);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) assert.deepEqual(px[y * 7 + x], [x * 30, y * 40, (x + y) * 10]);
  });
  it('funciona com imagem maior que um bloco de 64 KB (o tamanho real do mundo)', () => {
    const { WORLD_CHUNKS_W, WORLD_CHUNKS_H } = require('../../../src/game/world/worldGen.ts');
    const uri = B.minimapDataUri(WORLD_CHUNKS_W, WORLD_CHUNKS_H, (x, y) => [(x * 7) & 255, (y * 11) & 255, 99]);
    const { w, h, px } = decode(uri);
    assert.equal(w, WORLD_CHUNKS_W);
    assert.equal(h, WORLD_CHUNKS_H);
    assert.deepEqual(px[h * w - 1], [((w - 1) * 7) & 255, ((h - 1) * 11) & 255, 99]);
  });
  it('mistura com o fundo no lugar da opacidade e lê cores hex', () => {
    assert.deepEqual(B.hexToRgb('#ff8000'), [255, 128, 0]);
    assert.deepEqual(B.hexToRgb('azul'), [128, 128, 128]);
    assert.deepEqual(B.blendOver([200, 100, 50], 1), [200, 100, 50]);
    assert.deepEqual(B.blendOver([200, 100, 50], 0, [10, 10, 18]), [10, 10, 18]);
  });
  it('base64 bate com o do Node', () => {
    for (const n of [0, 1, 2, 3, 4, 5, 100]) {
      const a = Uint8Array.from({ length: n }, (_, i) => (i * 37) & 255);
      assert.equal(B.toBase64(a), Buffer.from(a).toString('base64'));
    }
  });
  it('a tela do minimapa usa a imagem e não monta Views por trecho', () => {
    const src = require('node:fs').readFileSync(new URL('../../../src/game/world/Minimap.tsx', import.meta.url), 'utf8');
    assert.match(src, /minimapDataUri/);
    assert.doesNotMatch(src, /runs\.map/);
  });
});
