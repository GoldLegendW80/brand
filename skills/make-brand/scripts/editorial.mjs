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

const devicesTable = devices.length
  ? devices.map((d, i) => `${i + 1}. **${d.name}** \`${d.id || ''}\` — ${d.role || 'device'}${d.visualForm ? ' · ' + d.visualForm : ''}${d.animationRule ? ' · _anim:_ ' + d.animationRule : ''}${d.deployRule ? ' · _deploy:_ ' + d.deployRule : ''}`).join('\n')
  : '_{{BRAND_FILL:invent 3–5 signature devices in brand.spec.json (signatureDevices[]) — each: name · role · visual form · color · deterministic animation · deploy rule}}_';
const deviceEnum = devices.length ? devices.map((d) => d.id || d.name).join(' | ') : '{{BRAND_FILL:device-ids}}';

const noSlop = (Array.isArray(ed.noSlop) && ed.noSlop.length ? ed.noSlop : [
  'sparkle / 4-point star', 'glowing brain', 'humanoid robot', 'cosmos/particle dust', 'neon wireframe', 'generic glass SaaS UI',
]).join('; ');
const brandDefects = (Array.isArray(ed.brandDefects) && ed.brandDefects.length)
  ? ed.brandDefects.map((d) => `- **${d.code || d.name || 'DEFECT'}** — ${d.rule || d.definition || ''}`).join('\n')
  : '_(none beyond the 12 universal — add brand-specific defects here as the brand matures.)_';

const TOK = {
  NAME: b.name, ID: b.id, LANG: b.lang, TAGLINE: b.tagline || '',
  WPM_LOW: String(wpm[0]), WPM_HIGH: String(wpm[1]), MEDIAN_SHOT: String(ed.medianShot ?? 0.7),
  ACC_DATA: b.accData, ACC_ALERT: b.accAlert, ACC_FOCAL: b.accFocal,
  FD: b.fd, FM: b.fm, FH: b.fh || b.fd,
  DEVICES_TABLE: devicesTable, DEVICE_ENUM: deviceEnum, NOSLOP_LIST: noSlop, BRAND_DEFECTS: brandDefects,
};

for (const f of readdirSync(TPL).filter((f) => f.endsWith('.tmpl.md'))) {
  let md = readFileSync(`${TPL}/${f}`, 'utf8');
  for (const [k, v] of Object.entries(TOK)) md = md.replaceAll(`{{${k}}}`, v);
  writeFileSync(`${OUT}/${f.replace('.tmpl.md', '.md')}`, md);
}
console.log(`editorial: wrote ${readdirSync(OUT).length} docs → ${OUT} (PARAMETER tokens substituted; {{BRAND_FILL}} markers left for authoring)`);
