// Emit brand.json — the brand → deliverable manifest /use-brand (and /make-video) reads to consume any
// kit uniformly. use-brand's _brand.mjs fromManifest() is the field contract — keep them in sync.
// Built from brand.spec.json + the on-disk inventory; warns on any referenced path missing.
// Contract note: the fields below are additive — new keys default to null / [] / {} so an older
// _brand.mjs consumer ignoring them still works, and a newer one may read prompts_dir, guidelines,
// favicons, logo{clearSpace,minSize,misuse}, lexicon{preferred,prohibited}, openQuestions, typeScale.
// Usage:  node manifest.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { resolveBrand, contrastRatio } from '../assets/_brandcss.mjs';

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
const hasDir = (rel) => { try { return readdirSync(`${DIR}/${rel}`).length >= 0; } catch { return false; } };

// computed WCAG contrast map — fg vs bg/panel + each accent role vs bg. 2-decimal numbers, null-tolerant.
const specAccents = Array.isArray(spec.palette?.accents) ? spec.palette.accents : [];
const round2 = (r) => (r == null ? null : Math.round(r * 100) / 100);
const contrastMap = {
  'fg/bg': round2(contrastRatio(b.fg, b.bg)),
  'fg/panel': round2(contrastRatio(b.fg, b.panel)),
  ...Object.fromEntries(specAccents.filter((a) => a.role && a.hex).map((a) => [`${a.role}/bg`, round2(contrastRatio(a.hex, b.bg))])),
};

const manifest = {
  id: spec.id,
  name: spec.name || spec.id,
  version: spec.version || '1.0.0',
  language: b.lang,
  tagline: spec.tagline || '',
  wordmark: spec.wordmark || null,
  monogram: spec.monogram || null,
  punctuationSignature: b.sig,
  design: { design_md: ref('design.md'), editorial_dir: ref('editorial'), assets_dir: 'assets', anti_slop: has('craft/anti-slop.md') ? 'craft/anti-slop.md' : null },
  voice: { lock: ref('voice/voice.lock.json'), mode: spec.voice?.mode || null, persona: spec.voice?.persona || null, reference_clip: spec.voice?.referenceClip || null, language: spec.voice?.language || b.lang },
  mockups: { dir: 'assets/mockups', devices: mockDevices },
  backgrounds: bgNames,
  signature_devices: (spec.signatureDevices || []).map((d) => ({ id: d.id || d.name, name: d.name, role: d.role || '', colors: d.colorRole ? [d.colorRole] : [], notes: d.visualForm || '', trace: d.trace || '' })),
  palette: { bg: b.bg, bg2: b.bg2, panel: b.panel, fg: b.fg, dim: b.dim, accentSolid: spec.palette?.accentSolid || null, accents: spec.palette?.accents || [], accentMode: b.accentMode, gradient: b.gradient, neverPair: spec.palette?.neverPair || [], contrast: contrastMap },
  typography: { display: b.fd, mono: b.fm, hand: b.fh || null, text: b.ft || null, files: { display: b.displayFile || null, mono: b.monoFile || null, hand: b.handFile || null, text: b.textFile || null } },
  boards: { board: has('brand-board.html') ? 'brand-board.html' : null, sheet: has('brand-sheet.html') ? 'brand-sheet.html' : null },
  // ---- final-boss additions (all tolerant of absence — a partial kit still emits a valid manifest) ----
  prompts_dir: hasDir('prompts') ? 'prompts' : null,       // portable paste-anywhere prompt pack (prompts.mjs) — null until emitted
  guidelines: has('GUIDELINES.md') ? 'GUIDELINES.md' : null, // client-facing brand manual (guidelines.mjs) — null until emitted
  favicons: hasDir('assets/favicons') ? 'assets/favicons' : null, // raster favicon tier (favicon export) — null until emitted
  logo: {                                                   // logo mechanics from spec.logo (H1) — nulls/[] when unspecified
    clearSpace: spec.logo?.clearSpace || null,
    minSize: spec.logo?.minSize || null,                    // { digitalPx, printMm|printIn }
    misuse: Array.isArray(spec.logo?.misuse) ? spec.logo.misuse : [],
  },
  lexicon: {                                                // per-brand verbal control (T3) — empty arrays when unspecified
    preferred: Array.isArray(spec.editorial?.lexicon?.preferred) ? spec.editorial.lexicon.preferred : [],
    prohibited: Array.isArray(spec.editorial?.lexicon?.prohibited) ? spec.editorial.lexicon.prohibited : [],
  },
  openQuestions: Array.isArray(spec.openQuestions) ? spec.openQuestions : [], // deferred-decision register (H10)
  typeScale: spec.typeScale || null,                        // numeric type scale (H3) — null until authored
  license: spec.license || {},
  _generated_by: 'make-brand',
};

writeFileSync(`${DIR}/brand.json`, JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest: wrote brand.json → ${DIR}`);
if (warnIfMissing.length) console.warn(`manifest: WARNING — referenced paths not found yet: ${warnIfMissing.join(', ')} (run the matching generators)`);
