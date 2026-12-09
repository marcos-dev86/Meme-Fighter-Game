// Lista os textos em português de uma campanha (missões, falas, NPCs, escolhas) que precisam de tradução.
// Uso: node tools/extract-story-texts.cjs <idDaCampanha|todas> [--missing]   (--missing: só o que ainda não tem tradução)
// Ignora ids, cutscenes e os campos que já vêm nos 5 idiomas (summary, tagline, finais).
require('./ts-register.cjs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const { CAMPAIGNS } = require(path.join(root, 'src/game/story/campaigns/registry.ts'));
const idLike = (s) => /^[a-z0-9_:.\-]+$/.test(s);
const SKIP_KEYS = new Set(['cutscenes', 'summary', 'tagline', 'endings']);
function walk(o, out) {
  if (typeof o === 'string') { if (!idLike(o) && o.trim() !== '') out.add(o); return; }
  if (Array.isArray(o)) { o.forEach((x) => walk(x, out)); return; }
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!SKIP_KEYS.has(k)) walk(v, out);
}
function rulesLines(c, out) {
  for (const ov of Object.values(c.npcOverrides || {})) for (const r of ov.rules || []) walk(r.lines, out);
}
function collect(id) {
  const c = CAMPAIGNS[id];
  const out = new Set();
  walk(c.missions, out); walk(c.choices, out);
  for (const ov of Object.values(c.npcOverrides || {})) { const { rules, ...rest } = ov; walk(rest, out); }
  rulesLines(c, out);
  return [...out];
}
module.exports = { collect };
if (require.main === module) {
  const arg = process.argv[2] || 'todas';
  let known = {};
  if (process.argv.includes('--missing')) {
    try { known = require(path.join(root, 'src/game/story/storyText.ts')).STORY_TEXTS; } catch (e) { known = {}; }
  }
  const ids = arg === 'todas' ? Object.keys(CAMPAIGNS) : [arg];
  const all = new Set();
  for (const id of ids) {
    const list = collect(id).filter((s) => !known[s]);
    list.forEach((s) => all.add(s));
    if (arg !== 'todas') console.log(JSON.stringify(list, null, 1));
    else console.log(id, list.length);
  }
  if (arg === 'todas') console.log('TOTAL unicas', all.size, 'chars', [...all].reduce((a, s) => a + s.length, 0));
}
