// Scaffold the editorial/ engine for a brand: copy the universal skeleton templates, substitute the
// PARAMETER tokens (palette/fonts/WPM/devices/no-slop) from brand.spec.json, and LEAVE {{BRAND_FILL:...}}
// markers for the orchestrator (LLM) to author. Usage:
//   node editorial.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveBrand } from '../assets/_brandcss.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const TPL = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'editorial');
const OUT = `${DIR}/editorial`;
mkdirSync(OUT, { recursive: true });

const b = resolveBrand(spec);
const ed = spec.editorial || {};
const wpm = Array.isArray(ed.wpm) && ed.wpm.length === 2 ? ed.wpm : [200, 215];
const devices = Array.isArray(spec.signatureDevices) ? spec.signatureDevices : [];

if (devices.length > 0 && devices.length < 3) console.warn(`[craft] only ${devices.length} signature device(s) — CRAFT rubric #4 requires 3–5 across distinct modalities`);
const devicesTable = devices.length
  ? devices.map((d, i) => `${i + 1}. **${d.name}** \`${d.id || ''}\` — ${d.role || 'device'}${d.visualForm ? ' · ' + d.visualForm : ''}${d.animationRule ? ' · _anim:_ ' + d.animationRule : ''}${d.deployRule ? ' · _deploy:_ ' + d.deployRule : ''}${d.trace ? ' · _trace:_ ' + d.trace : ' · _trace:_ MISSING (G2)'}`).join('\n')
  : '_{{BRAND_FILL:invent 3–5 signature devices in brand.spec.json (signatureDevices[]) — each: name · role · visual form · color · deterministic animation · deploy rule · story trace}}_';
const deviceEnum = devices.length ? devices.map((d) => d.id || d.name).join(' | ') : '{{BRAND_FILL:device-ids}}';

const noSlop = (Array.isArray(ed.noSlop) && ed.noSlop.length ? ed.noSlop : [
  'sparkle / 4-point star', 'glowing brain', 'humanoid robot', 'cosmos/particle dust', 'neon wireframe', 'generic glass SaaS UI',
  'blue→purple/indigo gradient', 'cyan glow on dark', 'Inter/Geist/Space Grotesk/Instrument Serif type', 'uppercase eyebrow pill', 'row of three feature cards', 'oversized italic-serif hero', 'Corporate Memphis figures',
]).join('; ');
const hasDefects = Array.isArray(ed.brandDefects) && ed.brandDefects.length > 0;
if (!hasDefects) console.warn('[craft] editorial.brandDefects empty — leaving a BRAND_FILL marker in 04; /make-brand must author 2–3 brand-specific defects from the spec, not ship the gate universal-13-only');
const brandDefects = hasDefects
  ? ed.brandDefects.map((d) => `- **${d.code || d.name || 'DEFECT'}** — ${d.rule || d.definition || ''}`).join('\n')
  : '_{{BRAND_FILL:author 2–3 brand-specific defects from brand.spec.json (editorial.brandDefects[]) — each: **CODE** — one-line testable rule traced to the spec (devices, palette, voice)}}_';

// Brand lexicon → a two-column prefer/avoid table consumed by 04 (near the SLOP-COPY defect).
// Empty spec means the universal anti-slop list in craft/anti-slop.md is the only word-level gate.
const lex = ed.lexicon || {};
const preferred = Array.isArray(lex.preferred) ? lex.preferred : [];
const prohibited = Array.isArray(lex.prohibited) ? lex.prohibited : [];
if (!preferred.length && !prohibited.length) console.warn('[craft] editorial.lexicon empty — 04 falls back to the universal anti-slop list; author editorial.lexicon {preferred[], prohibited[]} for brand-specific word gates');
const lexTable = (preferred.length || prohibited.length)
  ? ['| Prefer | Avoid |', '|--------|-------|', ...Array.from({ length: Math.max(preferred.length, prohibited.length) }, (_, i) => `| ${preferred[i] || '—'} | ${prohibited[i] || '—'} |`)].join('\n')
  : '_(no brand lexicon set — the universal list in craft/anti-slop.md is the gate)_';

const TOK = {
  NAME: b.name, LANG: b.lang,
  WPM_LOW: String(wpm[0]), WPM_HIGH: String(wpm[1]), MEDIAN_SHOT: String(ed.medianShot ?? 0.7),
  ACC_DATA: b.accData, ACC_ALERT: b.accAlert, ACC_FOCAL: b.accFocal,
  DEVICES_TABLE: devicesTable, DEVICE_ENUM: deviceEnum, NOSLOP_LIST: noSlop, BRAND_DEFECTS: brandDefects,
  LEXICON_TABLE: lexTable,
};

for (const f of readdirSync(TPL).filter((f) => f.endsWith('.tmpl.md'))) {
  let md = readFileSync(`${TPL}/${f}`, 'utf8');
  for (const [k, v] of Object.entries(TOK)) md = md.replaceAll(`{{${k}}}`, v);
  writeFileSync(`${OUT}/${f.replace('.tmpl.md', '.md')}`, md);
}
console.log(`editorial: wrote ${readdirSync(OUT).length} docs → ${OUT} (PARAMETER tokens substituted; {{BRAND_FILL}} markers left for authoring)`);
