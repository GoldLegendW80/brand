// doctor.mjs — preflight for /use-brand. Verifies the runtime that deterministic deliverables need,
// before any creative spend. FAIL aborts (exit 1); WARN is fine for surfaces you're not using.
//   node doctor.mjs            (general)
//   node doctor.mjs --bake     (also require Chrome + playwright-core, for PNG/PDF/deck bakes)
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from '../assets/_brand.mjs';

const SKILL = dirname(dirname(fileURLToPath(import.meta.url)));
const a = parseArgs();
let fail = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const warn = (m) => console.warn(`  ⚠ ${m}`);
const bad = (m) => { console.error(`  ✗ ${m}`); fail++; };

// Node
const major = +process.versions.node.split('.')[0];
major >= 20 ? ok(`Node ${process.versions.node}`) : major >= 18 ? warn(`Node ${process.versions.node} — 20+ recommended`) : bad(`Node ${process.versions.node} — need ≥ 18`);

// bundled templates (self-containment)
const tpl = ['assets/_brand.mjs', 'assets/_bake.mjs', 'assets/web/landing.tmpl.html', 'assets/social/card.tmpl.html', 'assets/deck/slide.tmpl.html', 'assets/pdf/doc.tmpl.html'];
const missing = tpl.filter((t) => !existsSync(join(SKILL, t)));
missing.length ? bad(`bundled templates missing: ${missing.join(', ')}`) : ok('bundled templates present');

// Chrome + playwright (only required for bakes)
let pw = false;
try { await import('playwright-core'); pw = true; } catch { /* optional */ }
const chromePaths = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
];
const chrome = chromePaths.find((p) => existsSync(p));
if (a.bake) {
  pw ? ok('playwright-core installed') : bad('playwright-core missing — `npm i -D playwright-core` (needed for PNG/PDF bakes)');
  chrome ? ok(`Chrome found: ${chrome}`) : bad('Google Chrome not found — install Chrome (drives all PNG/PDF bakes)');
} else {
  pw ? ok('playwright-core installed (bakes ready)') : warn('playwright-core not installed — only needed for PNG/PDF/deck bakes (`npm i -D playwright-core`)');
  chrome ? ok(`Chrome found`) : warn('Google Chrome not found — needed only for PNG/PDF bakes');
}

// pptxgenjs (only for native .pptx decks)
try { await import('pptxgenjs'); ok('pptxgenjs installed (native .pptx decks ready)'); }
catch { warn('pptxgenjs not installed — HTML decks always work; `npm i -D pptxgenjs` only if you want native .pptx'); }

console.log(fail ? `\ndoctor: ${fail} FAIL — fix before generating.` : '\ndoctor: ready.');
process.exit(fail ? 1 : 0);
