// Preflight for /make-brand. Verifies the toolchain + bundled templates before any creative spend.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url); // resolve deps from THIS skill's node_modules, not CWD
const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = [];
const ok = (l) => out.push('PASS  ' + l);
const bad = (l) => out.push('FAIL  ' + l);

const [maj] = process.versions.node.split('.').map(Number);
maj >= 18 ? ok(`node ${process.versions.node}`) : bad(`node ${process.versions.node} (need ≥18)`);

let pw;
try { pw = require('playwright-core'); ok('playwright-core resolves'); }
catch { bad('playwright-core not found — `npm i -D playwright-core` in the skill (needed to bake backgrounds/mockups)'); }
if (pw) {
  try { const b = await pw.chromium.launch({ channel: 'chrome', headless: true }); await b.close(); ok('Chrome channel launches'); }
  catch (e) { bad('Chrome did not launch (install Google Chrome): ' + (e.message || '').split('\n')[0]); }
}
for (const dep of ['opentype.js', 'wawoff2']) {
  try { require(dep); ok(dep + ' resolves'); }
  catch { bad(dep + ' not found — `npm i -D opentype.js wawoff2` (needed to outline logos)'); }
}

// self-containment: the bundled template library must be present (the skill reads NOTHING from a reference kit)
const TPL = [
  'assets/icons/default.json', 'assets/patterns/_families.mjs', 'assets/mockups/_factory.mjs',
  'assets/board/board.tmpl.mjs', 'assets/design/design.tmpl.md', 'assets/voice/voice.lock.tmpl.json',
  'assets/vendor/gsap.min.js', 'assets/editorial/04-LLM-PLAYBOOK.tmpl.md', 'assets/_brandcss.mjs',
  'assets/craft/CRAFT.md', 'assets/craft/anti-slop.md',
  'assets/guidelines/guidelines.tmpl.md', 'assets/editorial/05-MICROCOPY.tmpl.md', 'assets/prompts/system-prompt.tmpl.md',
];
const missing = TPL.filter((f) => !existsSync(`${SKILL}/${f}`));
missing.length ? bad('bundled templates missing: ' + missing.join(', ')) : ok(`bundled template library intact (${TPL.length} checks)`);

console.log(out.join('\n'));
console.log('note: fonts are vendored from Fontsource (needs network) or hand-placed; kits output to brand/<id>/ (must be writable).');
process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
