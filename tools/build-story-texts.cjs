// Gera src/game/story/texts/<campanha>.ts e index.ts a partir de tools/story-i18n/<campanha>[.N].json (a fonte editável).
// Uso: node tools/build-story-texts.cjs
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'tools/story-i18n');
const outDir = path.join(root, 'src/game/story/texts');
fs.mkdirSync(outDir, { recursive: true });
const groups = {};
// O texto em português é a chave de TODAS as campanhas juntas: o mesmo texto não pode ter duas traduções diferentes.
const owner = {};
const conflicts = [];
for (const f of fs.readdirSync(srcDir).filter((x) => x.endsWith('.json')).sort()) {
  const id = f.split('.')[0];
  const data = JSON.parse(fs.readFileSync(path.join(srcDir, f), 'utf8'));
  for (const [k, v] of Object.entries(data)) {
    const prev = owner[k];
    if (prev && JSON.stringify(prev.v) !== JSON.stringify(v)) conflicts.push(`${JSON.stringify(k)}: ${prev.id} x ${id}`);
    else owner[k] = { id, v };
  }
  groups[id] = Object.assign(groups[id] || {}, data);
}
if (conflicts.length) {
  console.error(`ERRO: ${conflicts.length} texto(s) com traduções diferentes entre campanhas (use a mesma tradução em todas):\n  ${conflicts.join('\n  ')}`);
  process.exit(1);
}
const camel = (id) => id.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
const upper = (id) => id.toUpperCase();
const ids = Object.keys(groups).sort();
for (const id of ids) {
  const keys = Object.keys(groups[id]).sort((a, b) => a.localeCompare(b, 'pt'));
  const lines = keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(groups[id][k])},`);
  fs.writeFileSync(path.join(outDir, `${camel(id)}.ts`),
    `import type { CutsceneTexts } from '../cutsceneText';\n\n/** GERADO por tools/build-story-texts.cjs a partir de tools/story-i18n/${id}*.json. Não edite à mão. Chave: texto em português. Valor: [en, es, fr, ja]. */\nexport const ${upper(id)}_STORY_TEXTS: CutsceneTexts = {\n${lines.join('\n')}\n};\n`);
}
fs.writeFileSync(path.join(outDir, 'index.ts'),
  `import type { CutsceneTexts } from '../cutsceneText';\n${ids.map((id) => `import { ${upper(id)}_STORY_TEXTS } from './${camel(id)}';`).join('\n')}\n\n/** GERADO por tools/build-story-texts.cjs. Todas as tabelas de tradução das missões e falas, juntas. */\nexport const STORY_TEXTS: CutsceneTexts = Object.assign(\n  {} as CutsceneTexts,\n${ids.map((id) => `  ${upper(id)}_STORY_TEXTS,`).join('\n')}\n);\n`);
console.log('gerado:', ids.join(', '));
