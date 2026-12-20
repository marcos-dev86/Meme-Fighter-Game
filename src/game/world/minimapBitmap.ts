/**
 * Minimapa como uma única imagem. A grade antiga montava milhares de Views (uma por trecho de cor) e era refeita a cada
 * área descoberta; agora o mapa vira um PNG minúsculo (1 pixel por chunk) gerado em memória, sem dependências.
 */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array, start: number, end: number): number {
  let c = 0xffffffff;
  for (let i = start; i < end; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(data: Uint8Array): number {
  let a = 1;
  let b = 0;
  for (let i = 0; i < data.length; i++) {
    a = (a + data[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

/** Hex "#rrggbb" → [r,g,b]. Cor fora do padrão vira cinza. */
export function hexToRgb(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return [128, 128, 128];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mistura a cor com o fundo escuro do minimapa (substitui o `opacity` das Views antigas). */
export function blendOver(rgb: [number, number, number], opacity: number, bg: [number, number, number] = [10, 10, 18]): [number, number, number] {
  return [0, 1, 2].map((i) => Math.round(rgb[i] * opacity + bg[i] * (1 - opacity))) as [number, number, number];
}

/** PNG RGB 8 bits sem compressão (blocos "stored" do deflate). `rgb` tem width*height*3 bytes. */
export function encodePng(width: number, height: number, rgb: Uint8Array): Uint8Array {
  const stride = width * 3 + 1;
  const raw = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filtro "nenhum"
    raw.set(rgb.subarray(y * width * 3, (y + 1) * width * 3), y * stride + 1);
  }
  const blocks = Math.max(1, Math.ceil(raw.length / 65535));
  const z = new Uint8Array(2 + raw.length + blocks * 5 + 4);
  let p = 0;
  z[p++] = 0x78;
  z[p++] = 0x01;
  for (let b = 0; b < blocks; b++) {
    const chunk = raw.subarray(b * 65535, Math.min(raw.length, (b + 1) * 65535));
    z[p++] = b === blocks - 1 ? 1 : 0;
    z[p++] = chunk.length & 255;
    z[p++] = chunk.length >> 8;
    z[p++] = ~chunk.length & 255;
    z[p++] = (~chunk.length >> 8) & 255;
    z.set(chunk, p);
    p += chunk.length;
  }
  const ad = adler32(raw);
  z[p++] = ad >>> 24;
  z[p++] = (ad >>> 16) & 255;
  z[p++] = (ad >>> 8) & 255;
  z[p++] = ad & 255;

  const out = new Uint8Array(8 + 25 + (12 + z.length) + 12);
  out.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  let o = 8;
  const chunk = (type: string, data: Uint8Array) => {
    const len = data.length;
    out[o++] = len >>> 24;
    out[o++] = (len >>> 16) & 255;
    out[o++] = (len >>> 8) & 255;
    out[o++] = len & 255;
    const s = o;
    for (let i = 0; i < 4; i++) out[o++] = type.charCodeAt(i);
    out.set(data, o);
    o += len;
    const c = crc32(out, s, o);
    out[o++] = c >>> 24;
    out[o++] = (c >>> 16) & 255;
    out[o++] = (c >>> 8) & 255;
    out[o++] = c & 255;
  };
  const ihdr = new Uint8Array(13);
  ihdr[0] = width >>> 24; ihdr[1] = (width >>> 16) & 255; ihdr[2] = (width >>> 8) & 255; ihdr[3] = width & 255;
  ihdr[4] = height >>> 24; ihdr[5] = (height >>> 16) & 255; ihdr[6] = (height >>> 8) & 255; ihdr[7] = height & 255;
  ihdr[8] = 8; // 8 bits por canal
  ihdr[9] = 2; // RGB
  chunk('IHDR', ihdr);
  chunk('IDAT', z);
  chunk('IEND', new Uint8Array(0));
  return out;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    s += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)] + (i + 1 < bytes.length ? B64[((b & 15) << 2) | (c >> 6)] : '=') + (i + 2 < bytes.length ? B64[c & 63] : '=');
  }
  return s;
}

/** Monta o `data:` URI do minimapa. `colorAt(cx, cy)` devolve [r,g,b] já misturado com o fundo. */
export function minimapDataUri(width: number, height: number, colorAt: (cx: number, cy: number) => [number, number, number]): string {
  const px = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = colorAt(x, y);
      const i = (y * width + x) * 3;
      px[i] = r;
      px[i + 1] = g;
      px[i + 2] = b;
    }
  }
  return `data:image/png;base64,${toBase64(encodePng(width, height, px))}`;
}
