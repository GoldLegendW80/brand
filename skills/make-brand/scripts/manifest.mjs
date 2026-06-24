// Emit brand.json — the brand → video manifest /make-video (or a future use-brand) reads to consume any
// kit uniformly. Built from brand.spec.json + the on-disk inventory; warns on any referenced path missing.
// Usage:  node manifest.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { resolveBrand } from '../assets/_brandcss.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const b = resolveBrand(spec);
const has = (rel) => existsSync(`${DIR}/${rel}`);
const warnIfMissing = [];
const ref = (rel) => { if (!has(rel)) warnIfMissing.push(rel); return rel; };

const mockDir = `${DIR}/assets/mockups`;
const mockDevices = existsSync(mockDir) ? [...new Set(readdirSync(mockDir).filter((f) => /\.(png|html)$/.test(f)).map((f) => f.replace(/\.(png|html)$/, '')))] : [];
const bgNames = (spec.background?.families || []).map((f) => (typeof f === 'string' ? `bg-${f}` : f.name));

const manifest = {
  id: spec.id,
  name: spec.name || spec.id,
  version: spec.version || '1.0.0',
  language: b.lang,
  design: { design_md: ref('design.md'), editorial_dir: ref('editorial'), assets_dir: 'assets' },
  voice: { lock: ref('voice/voice.lock.json'), reference_clip: spec.voice?.referenceClip || null, language: spec.voice?.language || b.lang },
  mockups: { dir: 'assets/mockups', devices: mockDevices },
  backgrounds: bgNames,
  signature_devices: (spec.signatureDevices || []).map((d) => ({ id: d.id || d.name, name: d.name, role: d.role || '', colors: d.colorRole ? [d.colorRole] : [], notes: d.visualForm || '' })),
  palette: { bg: b.bg, bg2: b.bg2, panel: b.panel, fg: b.fg, dim: b.dim, accents: spec.palette?.accents || [], accentMode: b.accentMode, gradient: b.gradient },
  typography: { display: b.fd, mono: b.fm, hand: b.fh || null, files: { display: b.displayFile || null, mono: b.monoFile || null, hand: b.handFile || null } },
  boards: { board: has('brand-board.html') ? 'brand-board.html' : null, sheet: has('brand-sheet.html') ? 'brand-sheet.html' : null },
  license: spec.license || {},
  _generated_by: 'make-brand',
};

writeFileSync(`${DIR}/brand.json`, JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest: wrote brand.json → ${DIR}`);
if (warnIfMissing.length) console.warn(`manifest: WARNING — referenced paths not found yet: ${warnIfMissing.join(', ')} (run the matching generators)`);
