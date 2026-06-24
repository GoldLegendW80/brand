// Auto-vendor brand fonts from Fontsource (jsdelivr) by family name → brand/<id>/assets/fonts/*.woff2 +
// fonts.css, and write the resolved file names back into brand.spec.json (fonts.displayFile/monoFile/handFile).
// Offline? Hand-place woff2 in assets/fonts/ and set the *File fields yourself. Usage:
//   node vendor-fonts.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const specPath = resolve(args.spec);
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
const DIR = resolve(args.dir || dirname(specPath));
const FONTS = `${DIR}/assets/fonts`;
mkdirSync(FONTS, { recursive: true });

const id = (family) => family.toLowerCase().replace(/['’]/g, '').replace(/\s+/g, '-');
const url = (family, w) => `https://cdn.jsdelivr.net/fontsource/fonts/${id(family)}@latest/latin-${w}-normal.woff2`;

const f = spec.fonts || {};
const jobs = [
  { role: 'display', family: f.display, weights: f.weights?.display || [400, 700] },
  { role: 'mono', family: f.mono, weights: f.weights?.mono || [400, 700] },
  ...(f.hand ? [{ role: 'hand', family: f.hand, weights: f.weights?.hand || [400] }] : []),
].filter((j) => j.family);

const faces = [];
const resolved = {};
for (const job of jobs) {
  const fid = id(job.family);
  let heaviest = null;
  for (const w of job.weights) {
    const file = `${fid}-${w}.woff2`;
    try {
      const res = await fetch(url(job.family, w));
      if (!res.ok) { console.warn(`vendor-fonts: ${job.family} ${w} → HTTP ${res.status} (skipped)`); continue; }
      const buf = Buffer.from(await res.arrayBuffer());
      writeFileSync(`${FONTS}/${file}`, buf);
      faces.push(`@font-face{font-family:'${job.family}';font-weight:${w};font-style:normal;font-display:block;src:url('${file}') format('woff2')}`);
      heaviest = file; // last (weights ascending) → heaviest as displayFile
      console.log(`vendor-fonts: ${job.family} ${w} → ${file} (${buf.length} bytes)`);
    } catch (e) { console.warn(`vendor-fonts: fetch failed for ${job.family} ${w} — ${e.message} (offline? hand-place woff2)`); }
  }
  if (heaviest) resolved[job.role + 'File'] = heaviest;
}

if (!faces.length) { console.error('vendor-fonts: no fonts vendored (offline or unknown families). Hand-place woff2 in assets/fonts/ + set spec.fonts.displayFile/monoFile.'); process.exit(1); }

writeFileSync(`${FONTS}/fonts.css`, faces.join('\n') + '\n');
spec.fonts = { ...f, ...resolved };
writeFileSync(specPath, JSON.stringify(spec, null, 2) + '\n');
console.log(`vendor-fonts: wrote ${faces.length} @font-face → fonts.css; updated spec.fonts (${Object.entries(resolved).map(([k, v]) => k + '=' + v).join(', ')})`);
