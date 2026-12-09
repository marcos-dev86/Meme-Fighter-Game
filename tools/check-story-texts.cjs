// Confere as traduções em tools/story-i18n contra os textos das campanhas.
// Uso: node tools/check-story-texts.cjs <campanha|todas>   Sai com 1 se houver erro.
const fs = require('fs');
const path = require('path');
const { collect } = require('./extract-story-texts.cjs');
const root = path.resolve(__dirname, '..');
const { CAMPAIGNS } = require(path.join(root, 'src/game/story/campaigns/registry.ts'));
const dir = path.join(root, 'tools/story-i18n');
const arg = process.argv[2] || 'todas';
const ids = arg === 'todas' ? Object.keys(CAMPAIGNS) : [arg];
const LANGS = ['en', 'es', 'fr', 'ja'];
const load = () => {
  const all = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const id = f.split('.')[0];
    try { Object.assign((all[id] = all[id] || {}), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); }
    catch (e) { console.log(`ERRO JSON ${f}: ${e.message}`); process.exitCode = 1; }
  }
  return all;
};
const all = load();
let errs = 0;
const err = (m) => { errs++; if (errs <= 60) console.log('ERRO', m); };
for (const id of ids) {
  const table = all[id] || {};
  const need = collect(id);
  const missing = need.filter((s) => !(s in table));
  if (missing.length) err(`${id}: faltam ${missing.length} (ex.: ${JSON.stringify(missing.slice(0, 3))})`);
  const extra = Object.keys(table).filter((k) => !need.includes(k));
  if (extra.length) console.log(`aviso ${id}: ${extra.length} chaves que não estão mais na campanha (ex.: ${JSON.stringify(extra.slice(0, 2))})`);
  let same = 0;
  for (const [k, v] of Object.entries(table)) {
    if (!Array.isArray(v) || v.length !== 4 || v.some((x) => typeof x !== 'string' || x.trim() === '')) { err(`${id}: valor inválido para ${JSON.stringify(k)}`); continue; }
    v.forEach((x, i) => {
      if (/[—–]/.test(x)) err(`${id}: travessão em ${LANGS[i]}: ${JSON.stringify(x)}`);
      if (/\{/.test(k) !== /\{/.test(x) && /\{/.test(k)) err(`${id}: marcador {…} perdido em ${LANGS[i]}: ${JSON.stringify(k)}`);
    });
    if (!/[぀-ヿ一-鿿]/.test(v[3])) err(`${id}: ja sem escrita japonesa: ${JSON.stringify(k)} -> ${JSON.stringify(v[3])}`);
    if (k.length > 12 && v[0] === k) same++;
    if (v[0].length > Math.max(60, k.length * 1.8)) err(`${id}: en muito longo para ${JSON.stringify(k)}`);
  }
  if (same) console.log(`aviso ${id}: ${same} traduções en idênticas ao português`);
  console.log(`${id}: ${need.length - missing.length}/${need.length} traduzidos`);
}
if (errs) { console.log(errs, 'erro(s)'); process.exit(1); } else console.log('OK');
