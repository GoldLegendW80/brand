// _brand.mjs — shared kit loader + brand→CSS/asset helpers for every /use-brand generator.
// Zero deps (node builtins only). The single source of truth for how a brand kit is read and how
// its palette / fonts / logos / backgrounds turn into render-safe, self-contained CSS.
//
// Public API (pinned — generators depend on these signatures):
//   resolveKitDir(kitArg)            -> absolute kit dir
//   resolveKit(kitArg)               -> normalized brandContext object (schema in load-kit.mjs)
//   rootVars(ctx)                    -> ";"-joined CSS custom properties (palette + fonts)
//   faceCSS(ctx, {mode,hrefBase})    -> @font-face block. mode 'inline' = data-URI (self-contained),
//                                       'link' = url(hrefBase/<file>) (caller must copy the woff2)
//   fontsCss(ctx)                    -> raw text of the kit's assets/fonts/fonts.css (or '')
//   logoSvg(ctx, prefer)             -> inline <svg> string of the best-matching mark
//   pickLogo(ctx, prefer)            -> kit-relative path of the best-matching mark
//   dataUri(absPath)                 -> data: URI for png/jpg/svg/woff2 (or null)
//   bgUri(ctx, name, {portrait})     -> data: URI of a background PNG (or null)
//   abs(ctx, rel)                    -> absolute path inside the kit
//   copyInto(srcAbs, destAbs)        -> recursive copy (mkdir -p semantics)
//   slug(s)                          -> filesystem-safe slug
import { readFileSync, existsSync, readdirSync, statSync, mkdirSync, cpSync } from 'node:fs';
import { resolve, dirname, basename, join } from 'node:path';

const isDir = (p) => { try { return statSync(p).isDirectory(); } catch { return false; } };
const isFile = (p) => { try { return statSync(p).isFile(); } catch { return false; } };
const rd = (p) => JSON.parse(readFileSync(p, 'utf8'));
export const abs = (ctx, rel) => join(ctx.dir, rel);
export const slug = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'untitled';

// ---- locate a kit ----------------------------------------------------------
export function resolveKitDir(kitArg) {
  if (!kitArg) {
    const root = resolve('brand');
    if (isDir(root)) {
      const kits = readdirSync(root).filter((d) => isDir(join(root, d)) &&
        (existsSync(join(root, d, 'brand.json')) || existsSync(join(root, d, 'design.md'))));
      if (kits.length === 1) return join(root, kits[0]);
      if (kits.length > 1) throw new Error(`multiple kits under brand/: ${kits.join(', ')} — pass --kit brand/<id>`);
    }
    throw new Error('no --kit given and no single kit found under ./brand/<id>');
  }
  let p = resolve(kitArg);
  if (isFile(p) && basename(p) === 'brand.json') p = dirname(p);
  if (isDir(p) && (existsSync(join(p, 'brand.json')) || existsSync(join(p, 'design.md')) || existsSync(join(p, 'brand.spec.json')))) return p;
  const asId = resolve('brand', kitArg);
  if (isDir(asId)) return asId;
  throw new Error(`not a brand kit (no brand.json / design.md): ${kitArg}`);
}

// ---- normalize a kit into brandContext -------------------------------------
function listAssets(dir, sub, re) {
  const d = join(dir, 'assets', sub);
  if (!isDir(d)) return [];
  return readdirSync(d).filter((f) => re.test(f)).sort().map((f) => `assets/${sub}/${f}`);
}
function paletteFrom(p = {}) {
  const accents = Array.isArray(p.accents) ? p.accents : [];
  const role = (r) => accents.find((a) => a.role === r)?.hex;
  const list = accents.map((a) => a.hex);
  const grad = Array.isArray(p.gradient) ? p.gradient : (Array.isArray(p.grad) ? p.grad : []);
  const acc = p.accentSolid || role('focal') || role('data') || list[0] || grad[1] || '#5B8DEF';
  return {
    bg: p.bg || '#08080A', bg2: p.bg2 || '#0E0D0E', panel: p.panel || '#111114',
    fg: p.fg || '#F5F6F8', dim: p.dim || '#8A8F98',
    acc, data: role('data') || acc, alert: role('alert') || list[1] || acc, focal: role('focal') || acc,
    accents, gradient: grad, accentMode: p.accentMode || (grad.length ? 'gradient' : 'rationed-solids'),
  };
}
function fontsFrom(dir, typo = {}) {
  const files = typo.files || {};
  const cssRel = 'assets/fonts/fonts.css';
  // never substitute a banned AI default (anti-slop.md TYPE) for a missing face — neutral placeholder + loud warn
  if (!typo.display) console.warn('[craft] kit has no display font — falling back to a neutral placeholder, NOT a banned default; fix the kit');
  return {
    display: typo.display || 'Display', mono: typo.mono || 'IBM Plex Mono', hand: typo.hand || null,
    text: typo.text || null,
    files: { display: files.display || null, mono: files.mono || null, hand: files.hand || null, text: files.text || null },
    dir: 'assets/fonts', css: existsSync(join(dir, cssRel)) ? cssRel : null,
  };
}
function backgroundsFrom(dir, names) {
  const pdir = join(dir, 'assets', 'patterns');
  const all = isDir(pdir) ? readdirSync(pdir) : [];
  let list = names && names.length ? names : [...new Set(all.filter((f) => /\.png$/.test(f)).map((f) => f.replace(/(-portrait)?\.png$/, '')))];
  return list.map((name) => {
    const f = (suf) => (all.includes(`${name}${suf}`) ? `assets/patterns/${name}${suf}` : null);
    return { name, png: f('.png'), portrait: f('-portrait.png'), dynamic: f('.dynamic.html') };
  }).filter((b) => b.png || b.dynamic);
}
function mockupsFrom(dir, devices) {
  const mdir = join(dir, 'assets', 'mockups');
  const all = isDir(mdir) ? readdirSync(mdir) : [];
  const names = devices && devices.length ? devices
    : [...new Set(all.filter((f) => /\.(png|html)$/.test(f)).map((f) => f.replace(/\.(png|html)$/, '')))];
  return names.map((device) => ({
    device,
    html: all.includes(`${device}.html`) ? `assets/mockups/${device}.html` : null,
    png: all.includes(`${device}.png`) ? `assets/mockups/${device}.png` : null,
  }));
}
function editorialFrom(dir) {
  const ed = join(dir, 'editorial');
  if (!isDir(ed)) return { dir: null, files: {} };
  const f = readdirSync(ed);
  const pick = (re) => { const m = f.find((x) => re.test(x)); return m ? `editorial/${m}` : null; };
  return {
    dir: 'editorial',
    files: {
      line: pick(/00.*EDITORIAL/i), rhythm: pick(/01.*RHYTHM/i), grammar: pick(/02.*VISUAL/i),
      voice: pick(/03.*VOICE/i), playbook: pick(/04.*PLAYBOOK/i), microcopy: pick(/05.*MICROCOPY/i),
      exemplars: pick(/EXEMPLARS/i), readme: pick(/README/i),
    },
  };
}
function stickersFrom(dir) {
  return { icons: listAssets(dir, 'stickers', /^icon-.*\.svg$/), pills: listAssets(dir, 'stickers', /^pill-.*\.svg$/) };
}
// per-brand preferred/prohibited vocabulary (tolerant of missing / partial shapes)
function lexiconFrom(lx = {}) {
  return { preferred: Array.isArray(lx.preferred) ? lx.preferred : [], prohibited: Array.isArray(lx.prohibited) ? lx.prohibited : [] };
}
// deferred decisions the kit still carries — each row: {question, recommendation, ...} (tolerant)
function openQuestionsFrom(oq) { return Array.isArray(oq) ? oq : []; }
// logo-usage spec (clear-space / min sizes / misuse list) — passed through, never invented
function logoFrom(lg = {}) {
  return {
    clearSpace: lg.clearSpace || null,
    minSize: lg.minSize && typeof lg.minSize === 'object' ? { digitalPx: lg.minSize.digitalPx ?? null, printMm: lg.minSize.printMm ?? null, printIn: lg.minSize.printIn ?? null } : null,
    misuse: Array.isArray(lg.misuse) ? lg.misuse : [],
  };
}
// numeric type scale (display/h1/h2/body/caption tiers) — passed through as given
function typeScaleFrom(ts) { return (ts && typeof ts === 'object') ? ts : {}; }

function fromManifest(m, dir) {
  return {
    id: m.id, name: m.name || m.id, version: m.version || '1.0.0', language: m.language || 'en',
    tagline: m.tagline || '', wordmark: m.wordmark || null, monogram: m.monogram || null,
    punctuationSignature: m.punctuationSignature || (m.design && m.design.punctuationSignature) || '',
    palette: paletteFrom(m.palette), fonts: fontsFrom(dir, m.typography),
    logos: listAssets(dir, 'logos', /\.svg$/), stickers: stickersFrom(dir),
    backgrounds: backgroundsFrom(dir, m.backgrounds), mockups: mockupsFrom(dir, (m.mockups && m.mockups.devices) || []),
    voice: { lock: (m.voice && m.voice.lock) || null, reference_clip: (m.voice && m.voice.reference_clip) || null,
      language: (m.voice && m.voice.language) || m.language || 'en', mode: (m.voice && m.voice.mode) || null, persona: (m.voice && m.voice.persona) || null },
    editorial: editorialFrom(dir), signatureDevices: m.signature_devices || m.signatureDevices || [],
    lexicon: lexiconFrom(m.lexicon || (m.editorial && m.editorial.lexicon)),
    openQuestions: openQuestionsFrom(m.openQuestions || m.open_questions),
    logo: logoFrom(m.logo), typeScale: typeScaleFrom((m.typography && m.typography.scale) || m.typeScale),
    prompts_dir: m.prompts_dir || null, guidelines: m.guidelines || null, favicons: m.favicons || null,
    boards: m.boards || { board: existsSync(join(dir, 'brand-board.html')) ? 'brand-board.html' : null, sheet: existsSync(join(dir, 'brand-sheet.html')) ? 'brand-sheet.html' : null },
    license: m.license || {}, _source: 'brand.json',
  };
}
function fromSpec(spec, dir) {
  return {
    id: spec.id, name: spec.name || spec.id, version: spec.version || '1.0.0', language: spec.language || 'en',
    tagline: spec.tagline || '', wordmark: spec.wordmark || null, monogram: spec.monogram || null,
    punctuationSignature: spec.punctuationSignature || '',
    palette: paletteFrom({ ...spec.palette, gradient: spec.gradient, accentMode: spec.accentMode }),
    fonts: fontsFrom(dir, { display: spec.fonts?.display, mono: spec.fonts?.mono, hand: spec.fonts?.hand, text: spec.fonts?.text,
      files: { display: spec.fonts?.displayFile, mono: spec.fonts?.monoFile, hand: spec.fonts?.handFile, text: spec.fonts?.textFile } }),
    logos: listAssets(dir, 'logos', /\.svg$/), stickers: stickersFrom(dir),
    backgrounds: backgroundsFrom(dir, (spec.background?.families || []).map((x) => (typeof x === 'string' ? `bg-${x}` : x.name))),
    mockups: mockupsFrom(dir, spec.mockups?.devices || []),
    voice: { lock: existsSync(join(dir, 'voice/voice.lock.json')) ? 'voice/voice.lock.json' : null,
      reference_clip: spec.voice?.referenceClip || null, language: spec.voice?.language || spec.language || 'en',
      mode: spec.voice?.mode || null, persona: spec.voice?.persona || null },
    editorial: editorialFrom(dir), signatureDevices: spec.signatureDevices || [],
    lexicon: lexiconFrom(spec.lexicon || (spec.editorial && spec.editorial.lexicon)),
    openQuestions: openQuestionsFrom(spec.openQuestions || spec.open_questions),
    logo: logoFrom(spec.logo), typeScale: typeScaleFrom(spec.typeScale || (spec.fonts && spec.fonts.scale) || (spec.typography && spec.typography.scale)),
    prompts_dir: existsSync(join(dir, 'prompts')) ? 'prompts' : null,
    guidelines: existsSync(join(dir, 'GUIDELINES.md')) ? 'GUIDELINES.md' : null,
    favicons: existsSync(join(dir, 'assets/favicons')) ? 'assets/favicons' : null,
    boards: { board: existsSync(join(dir, 'brand-board.html')) ? 'brand-board.html' : null, sheet: existsSync(join(dir, 'brand-sheet.html')) ? 'brand-sheet.html' : null },
    license: spec.license || {}, _source: 'brand.spec.json',
  };
}
function fromScan(dir) {
  // Last resort: no manifest. Scrape hexes from design.md, glob assets.
  let palette = {};
  const dmd = join(dir, 'design.md');
  if (existsSync(dmd)) {
    const hexes = [...readFileSync(dmd, 'utf8').matchAll(/#([0-9a-fA-F]{6})\b/g)].map((m) => `#${m[1]}`);
    if (hexes.length) palette = { bg: hexes[0], fg: hexes[1] || '#F5F6F8', accents: hexes.slice(2, 5).map((hex, i) => ({ role: ['focal', 'data', 'alert'][i], hex })) };
  }
  return {
    id: basename(dir), name: basename(dir), version: '1.0.0', language: 'en',
    tagline: '', wordmark: null, monogram: null, punctuationSignature: '',
    palette: paletteFrom(palette), fonts: fontsFrom(dir, {}),
    logos: listAssets(dir, 'logos', /\.svg$/), stickers: stickersFrom(dir),
    backgrounds: backgroundsFrom(dir, null), mockups: mockupsFrom(dir, []),
    voice: { lock: existsSync(join(dir, 'voice/voice.lock.json')) ? 'voice/voice.lock.json' : null, reference_clip: null, language: 'en', mode: null, persona: null },
    editorial: editorialFrom(dir), signatureDevices: [],
    lexicon: lexiconFrom({}), openQuestions: [], logo: logoFrom({}), typeScale: {},
    prompts_dir: existsSync(join(dir, 'prompts')) ? 'prompts' : null,
    guidelines: existsSync(join(dir, 'GUIDELINES.md')) ? 'GUIDELINES.md' : null,
    favicons: existsSync(join(dir, 'assets/favicons')) ? 'assets/favicons' : null,
    boards: {}, license: {}, _source: 'scan',
  };
}

export function resolveKit(kitArg) {
  const dir = resolveKitDir(kitArg);
  let ctx;
  if (existsSync(join(dir, 'brand.json'))) ctx = fromManifest(rd(join(dir, 'brand.json')), dir);
  else if (existsSync(join(dir, 'brand.spec.json'))) ctx = fromSpec(rd(join(dir, 'brand.spec.json')), dir);
  else ctx = fromScan(dir);
  ctx.dir = dir;
  return ctx;
}

// ---- CSS + asset helpers ---------------------------------------------------
export function rootVars(ctx) {
  const p = ctx.palette, f = ctx.fonts;
  return [
    `--bg:${p.bg}`, `--bg2:${p.bg2}`, `--panel:${p.panel}`, `--fg:${p.fg}`, `--dim:${p.dim}`,
    `--acc:${p.acc}`, `--data:${p.data}`, `--alert:${p.alert}`, `--focal:${p.focal}`,
    `--line:color-mix(in srgb, ${p.fg} 12%, transparent)`,
    p.gradient.length >= 2 ? `--grad:linear-gradient(135deg, ${p.gradient[0]}, ${p.gradient[1]})` : `--grad:${p.acc}`,
    `--fd:'${f.display}'`, `--fm:'${f.mono}'`, `--fh:'${f.hand || f.display}'`, `--ft:'${f.text || f.display}'`,
  ].join(';');
}
export function fontsCss(ctx) {
  return ctx.fonts.css && existsSync(abs(ctx, ctx.fonts.css)) ? readFileSync(abs(ctx, ctx.fonts.css), 'utf8') : '';
}
export function faceCSS(ctx, { mode = 'inline', hrefBase = 'assets/fonts' } = {}) {
  const fdir = abs(ctx, ctx.fonts.dir || 'assets/fonts');
  const css = fontsCss(ctx);
  if (css) {
    if (mode === 'inline') return css.replace(/url\((['"]?)([^'")]+\.woff2)\1\)/g, (mt, _q, file) => {
      const p = join(fdir, basename(file)); return existsSync(p) ? `url(data:font/woff2;base64,${readFileSync(p).toString('base64')})` : mt;
    });
    return css.replace(/url\((['"]?)([^'")]+\.woff2)\1\)/g, (_m, _q, file) => `url(${hrefBase}/${basename(file)})`);
  }
  const faces = [];
  const add = (fam, file) => {
    if (!file) return; const p = join(fdir, file); if (!existsSync(p)) return;
    const src = mode === 'inline'
      ? `url(data:font/woff2;base64,${readFileSync(p).toString('base64')}) format('woff2')`
      : `url(${hrefBase}/${file}) format('woff2')`;
    for (const w of [400, 500, 700]) faces.push(`@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;font-display:block;src:${src}}`);
  };
  add(ctx.fonts.display, ctx.fonts.files.display);
  add(ctx.fonts.mono, ctx.fonts.files.mono);
  if (ctx.fonts.files.hand) add(ctx.fonts.hand, ctx.fonts.files.hand);
  if (ctx.fonts.files.text) add(ctx.fonts.text, ctx.fonts.files.text);
  return faces.join('');
}
export function pickLogo(ctx, prefer = ['lockup-horizontal', 'lockup', 'wordmark', 'monogram']) {
  for (const pf of prefer) { const hit = ctx.logos.find((l) => basename(l).startsWith(pf)); if (hit) return hit; }
  return ctx.logos[0] || null;
}
export function logoSvg(ctx, prefer) {
  const p = pickLogo(ctx, prefer);
  return p && existsSync(abs(ctx, p)) ? readFileSync(abs(ctx, p), 'utf8') : '';
}
export function dataUri(absPath) {
  if (!absPath || !existsSync(absPath)) return null;
  const ext = absPath.split('.').pop().toLowerCase();
  const mime = ext === 'png' ? 'image/png' : ext === 'svg' ? 'image/svg+xml'
    : (ext === 'jpg' || ext === 'jpeg') ? 'image/jpeg' : ext === 'woff2' ? 'font/woff2' : 'application/octet-stream';
  return `data:${mime};base64,${readFileSync(absPath).toString('base64')}`;
}
export function bgUri(ctx, name, { portrait = false } = {}) {
  const bg = (name && ctx.backgrounds.find((b) => b.name === name)) || ctx.backgrounds[0];
  if (!bg) return null;
  const rel = portrait ? (bg.portrait || bg.png) : (bg.png || bg.portrait);
  return rel ? dataUri(abs(ctx, rel)) : null;
}
export function copyInto(srcAbs, destAbs) {
  if (!existsSync(srcAbs)) return false;
  mkdirSync(dirname(destAbs), { recursive: true });
  cpSync(srcAbs, destAbs, { recursive: true });
  return true;
}

// tiny CLI arg parser shared by every generator: --k v / --flag
export function parseArgs(argv = process.argv.slice(2)) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const nx = argv[i + 1];
      if (nx === undefined || nx.startsWith('--')) a[k] = true; else { a[k] = nx; i++; } }
  }
  return a;
}
