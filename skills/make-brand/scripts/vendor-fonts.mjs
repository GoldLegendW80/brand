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
const BANNED_DISPLAY = ['inter', 'geist', 'spacegrotesk', 'instrumentserif', 'roboto', 'arial']; // anti-slop.md TYPE fail list — normalized: lowercase, spaces/hyphens stripped (same rule as _brandcss.mjs)
if (f.display && BANNED_DISPLAY.includes(String(f.display).replace(/[\s-]+/g, '').toLowerCase())) console.warn(`[craft] display font ${f.display} is a banned AI default — anti-slop.md`);
const jobs = [
  { role: 'display', family: f.display, weights: f.weights?.display || [400, 700] },
  { role: 'mono', family: f.mono, weights: f.weights?.mono || [400, 700] },
  ...(f.hand ? [{ role: 'hand', family: f.hand, weights: f.weights?.hand || [400] }] : []),
  ...(f.text ? [{ role: 'text', family: f.text, weights: f.weights?.text || [400, 700] }] : []),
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
// display vendored nothing while other roles succeeded → hard fail: the distinctive face silently
// disappearing (and a fallback standing in) is worse than failing the run.
if (jobs.some((j) => j.role === 'display') && !resolved.displayFile) { console.error(`vendor-fonts: display family "${f.display}" vendored ZERO faces while other roles succeeded. Check the Fontsource family name, or hand-place woff2 in assets/fonts/ + set spec.fonts.displayFile.`); process.exit(1); }

// ---- multi-script fallback chains (M4) ----
// The brand faces cover Latin only. When spec.languages names a non-Latin script, non-Latin glyphs would
// otherwise render as tofu (□). We do NOT download Noto (the kit stays lean) — instead we DOCUMENT the
// per-script fallback chain as a comment block in fonts.css so /use-brand renderers can add font-family
// fallbacks that resolve missing glyphs to the reader's system Noto/CJK fonts, never tofu.
const SCRIPTS = { // language/locale code (normalized) → { label, noto family for the display slot }
  zh: { label: 'Chinese (Simplified)', noto: "'Noto Sans SC'" }, 'zh-cn': { label: 'Chinese (Simplified)', noto: "'Noto Sans SC'" },
  'zh-hans': { label: 'Chinese (Simplified)', noto: "'Noto Sans SC'" }, 'zh-tw': { label: 'Chinese (Traditional)', noto: "'Noto Sans TC'" },
  'zh-hant': { label: 'Chinese (Traditional)', noto: "'Noto Sans TC'" }, 'zh-hk': { label: 'Chinese (Traditional)', noto: "'Noto Sans HK'" },
  ja: { label: 'Japanese', noto: "'Noto Sans JP'" }, ko: { label: 'Korean', noto: "'Noto Sans KR'" },
  ar: { label: 'Arabic', noto: "'Noto Sans Arabic'" }, fa: { label: 'Persian', noto: "'Noto Sans Arabic'" }, ur: { label: 'Urdu', noto: "'Noto Sans Arabic'" },
  he: { label: 'Hebrew', noto: "'Noto Sans Hebrew'" }, ru: { label: 'Russian (Cyrillic)', noto: "'Noto Sans'" }, uk: { label: 'Ukrainian (Cyrillic)', noto: "'Noto Sans'" },
  th: { label: 'Thai', noto: "'Noto Sans Thai'" }, hi: { label: 'Hindi (Devanagari)', noto: "'Noto Sans Devanagari'" }, el: { label: 'Greek', noto: "'Noto Sans'" },
};
const langs = (Array.isArray(spec.languages) ? spec.languages : [spec.language].filter(Boolean))
  .map((l) => String(l).toLowerCase().trim());
const seen = new Set();
const fallbackScripts = [];
for (const l of langs) {
  const hit = SCRIPTS[l] || SCRIPTS[l.split('-')[0]]; // exact locale, else base language
  if (hit && !seen.has(hit.label)) { seen.add(hit.label); fallbackScripts.push(hit); }
}
let fallbackBlock = '';
if (fallbackScripts.length) {
  const notos = [...new Set(fallbackScripts.map((s) => s.noto))];
  const displayFamily = f.display ? `'${f.display}'` : 'BrandDisplay';
  const displayChain = `${displayFamily}, ${notos.join(', ')}, system-ui, sans-serif`;
  fallbackBlock = [
    '',
    '/* ---- multi-script fallback chains (make-brand M4) ----',
    ` * spec.languages includes non-Latin script(s): ${fallbackScripts.map((s) => s.label).join(', ')}.`,
    ' * The vendored brand faces cover Latin only. Non-Latin glyphs resolve to the reader\'s system Noto',
    ' * fonts (per-script) rather than tofu (□). Noto is NOT bundled — the kit stays lean; add these',
    ' * fallbacks in /use-brand renderers by appending to the relevant font-family declarations:',
    ` *   --fd fallback: ${displayChain}`,
    ...fallbackScripts.map((s) => ` *   ${s.label}: ${s.noto}`),
    ' * These are documentation only; browsers pull the actual Noto/CJK glyphs from the OS font stack.',
    ' */',
  ].join('\n');
  console.warn(`[craft] non-Latin script(s) declared (${fallbackScripts.map((s) => s.label).join(', ')}) — brand faces are Latin-only; documented Noto system fallbacks in fonts.css so non-Latin glyphs resolve to Noto, not tofu (Noto NOT bundled — kit stays lean; /use-brand renderers must include the chain)`);
}

writeFileSync(`${FONTS}/fonts.css`, faces.join('\n') + '\n' + fallbackBlock + (fallbackBlock ? '\n' : ''));
spec.fonts = { ...f, ...resolved };
writeFileSync(specPath, JSON.stringify(spec, null, 2) + '\n');
console.log(`vendor-fonts: wrote ${faces.length} @font-face → fonts.css; updated spec.fonts (${Object.entries(resolved).map(([k, v]) => k + '=' + v).join(', ')})`);
