// Parameterized brand-asset generator. Reads brand.spec.json + the brand's vendored fonts, emits the
// render-safe identity core: outlined logos, line-art stickers + status pills, and a design.md scaffold.
// Self-contained — reads templates from this skill's assets/, never from any reference kit. Backgrounds
// are generated separately by backgrounds.mjs; mockups by mockups.mjs; board by board.mjs. Usage:
//   node brand-kit.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { textPath, centerTranslate } from './font2path.mjs';
import { hexToRgbTriplet, cmykFromHex, contrastRatio } from '../assets/_brandcss.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const A = `${DIR}/assets`;
const TPL = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets'); // this skill's bundled templates
['logos', 'stickers', 'patterns', 'fonts', 'vendor'].forEach((d) => mkdirSync(`${A}/${d}`, { recursive: true }));

// ---- palette + accent resolution (generic: gradient OR rationed-solids; no brand defaults) ----
const P = { bg: '#08080A', bg2: '#0C0C10', panel: '#111114', fg: '#F5F6F8', dim: '#8A8F98', ...(spec.palette || {}) };
const accents = Array.isArray(spec.palette?.accents) ? spec.palette.accents : [];
const byRole = (r) => accents.find((a) => a.role === r)?.hex;
const ACCENT_SOLID = spec.palette?.accentSolid || byRole('focal') || byRole('data') || accents[0]?.hex || (Array.isArray(spec.gradient) ? spec.gradient[1] : '#5B8DEF');
const accentMode = spec.accentMode || (Array.isArray(spec.gradient) ? 'gradient' : 'rationed-solids');
const [STOP_A, STOP_B] = Array.isArray(spec.gradient) ? spec.gradient : [ACCENT_SOLID, ACCENT_SOLID];
P.accentSolid = P.accentSolid || ACCENT_SOLID;
const DEFS = accentMode === 'gradient'
  ? `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${STOP_A}"/><stop offset="1" stop-color="${STOP_B}"/></linearGradient>`
  : '';
const ACCENT = accentMode === 'gradient' ? 'url(#g)' : ACCENT_SOLID; // the brand accent fill, mode-aware
if (!spec.palette) console.warn('[craft] palette missing — dark #5B8DEF fallback is a slop tell');
const hue = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(String(hex).slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); return d ? ((mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) : 0; };
// ANY stop in the violet band flags it — blue(~220°)→purple is exactly the canonical banned pair
if (accentMode === 'gradient' && [STOP_A, STOP_B].some((c) => { const h = hue(c); return h >= 240 && h <= 290; })) console.warn('[craft] gradient has a stop in the indigo/violet band — blue-to-purple is the #1 AI tell; pick different stops or rationed-solids (record any user-approved exception in category.overrides)');

const svg = (vb, body, defs = DEFS) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;
const wr = (p, s) => writeFileSync(`${A}/${p}`, s);
const union = (...bb) => ({ x1: Math.min(...bb.map((b) => b.x1)), y1: Math.min(...bb.map((b) => b.y1)), x2: Math.max(...bb.map((b) => b.x2)), y2: Math.max(...bb.map((b) => b.y2)) });

// resolve vendored font files (heaviest display weight + a mono)
const fontFiles = existsSync(`${A}/fonts`) ? readdirSync(`${A}/fonts`).filter((f) => f.endsWith('.woff2')) : [];
const pick = (want, fallbacks) => spec.fonts?.[want] || fallbacks.find((f) => fontFiles.includes(f)) || fontFiles.find((f) => /800|900|700/.test(f)) || fontFiles[0];
const DISPLAY = pick('displayFile', fontFiles.filter((f) => !/mono/i.test(f)).sort().reverse());
const MONO = pick('monoFile', fontFiles.filter((f) => /mono/i.test(f)).sort().reverse());
if (!DISPLAY || !MONO) { console.error('brand-kit: need a display + a mono woff2 in ' + A + '/fonts (or set spec.fonts.displayFile/monoFile) — run vendor-fonts.mjs first'); process.exit(1); }

// monogram: letters in fg, the punctuation signature (or trailing char) in accent
const mono = spec.monogram || (spec.wordmark ? spec.wordmark.first.slice(0, 2) + (spec.punctuationSignature || '') : 'ab');
const sig = spec.punctuationSignature || (mono.includes('_') ? '_' : '');
const mAccentIdx = sig && mono.includes(sig) ? mono.indexOf(sig) : mono.length - 1;
const mBase = mono.slice(0, mAccentIdx), mAcc = mono.slice(mAccentIdx);
const wmCase = spec.wordmark?.case || 'lower'; // 'lower' (default, back-compat) | 'upper' | 'title'
const caseFn = { upper: (s) => s.toUpperCase(), title: (s) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s) }[wmCase] || ((s) => s.toLowerCase());
const W1 = caseFn(spec.wordmark?.first || spec.name?.split(/\s+/)[0] || 'brand');
const W2 = caseFn(spec.wordmark?.second || spec.name?.split(/\s+/)[1] || '');

async function wordmark(name, firstFill, secondFill) {
  const S = 160, LS = -6;
  const first = await textPath(`${A}/fonts`, DISPLAY, W1, S, { letterSpacing: LS });
  const gap = W2 ? (await textPath(`${A}/fonts`, DISPLAY, W1 + ' ', S, { letterSpacing: LS })).advance : first.advance;
  const second = W2 ? await textPath(`${A}/fonts`, DISPLAY, W2, S, { letterSpacing: LS, x: gap }) : null;
  const bb = second ? union(first.bbox, second.bbox) : first.bbox;
  const pad = 14;
  const vb = `${(bb.x1 - pad).toFixed(1)} ${(bb.y1 - pad).toFixed(1)} ${(bb.x2 - bb.x1 + 2 * pad).toFixed(1)} ${(bb.y2 - bb.y1 + 2 * pad).toFixed(1)}`;
  wr(`logos/${name}.svg`, svg(vb, `<path d="${first.d}" fill="${firstFill}"/>${second ? `<path d="${second.d}" fill="${secondFill}"/>` : ''}`));
}
async function monogram(name, { tileFill, tileStroke, base, acc }) {
  const S = 116, LS = -3, BOX = 240;
  const b = await textPath(`${A}/fonts`, MONO, mBase, S, { letterSpacing: LS });
  const a = mAcc ? await textPath(`${A}/fonts`, MONO, mAcc, S, { letterSpacing: LS, x: b.advance + LS }) : null;
  const bb = a ? union(b.bbox, a.bbox) : b.bbox, t = centerTranslate(bb, BOX / 2, BOX / 2 - 2);
  const tile = tileFill === 'none'
    ? `<rect x="8" y="8" width="224" height="224" rx="52" fill="none" stroke="${tileStroke}" stroke-width="4"/>`
    : `<rect x="6" y="6" width="228" height="228" rx="54" fill="${tileFill}"${tileStroke ? ` stroke="${tileStroke}" stroke-width="4"` : ''}/>`;
  wr(`logos/${name}.svg`, svg(`0 0 ${BOX} ${BOX}`, tile + `<g transform="translate(${t.dx} ${t.dy})"><path d="${b.d}" fill="${base}"/>${a ? `<path d="${a.d}" fill="${acc}"/>` : ''}</g>`));
}
async function lockups() {
  const S = 92, LS = -2;
  const b = await textPath(`${A}/fonts`, MONO, mBase, S, { letterSpacing: LS });
  const a = mAcc ? await textPath(`${A}/fonts`, MONO, mAcc, S, { letterSpacing: LS, x: b.advance + LS }) : null;
  const gbb = a ? union(b.bbox, a.bbox) : b.bbox;
  const WS = 104, WLS = -4;
  const first = await textPath(`${A}/fonts`, DISPLAY, W1, WS, { letterSpacing: WLS });
  const gap = W2 ? (await textPath(`${A}/fonts`, DISPLAY, W1 + ' ', WS, { letterSpacing: WLS })).advance : first.advance;
  const second = W2 ? await textPath(`${A}/fonts`, DISPLAY, W2, WS, { letterSpacing: WLS, x: gap }) : null;
  const wbb = second ? union(first.bbox, second.bbox) : first.bbox;
  const word = (dx, dy) => `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})"><path d="${first.d}" fill="${ACCENT}"/>${second ? `<path d="${second.d}" fill="${P.fg}"/>` : ''}</g>`;
  const glyphs = (dx, dy) => `<g transform="translate(${dx} ${dy})"><path d="${b.d}" fill="${P.fg}"/>${a ? `<path d="${a.d}" fill="${ACCENT}"/>` : ''}</g>`;
  // horizontal
  { const TILE = 180, cy = 140, tt = centerTranslate(gbb, 24 + TILE / 2, cy - 2);
    const tile = `<rect x="24" y="${cy - TILE / 2}" width="${TILE}" height="${TILE}" rx="42" fill="${P.panel}" stroke="${ACCENT}" stroke-width="3"/>` + glyphs(tt.dx, tt.dy);
    const wx = 24 + TILE + 44, W = wx + (wbb.x2 - wbb.x1) + 40;
    wr('logos/lockup-horizontal.svg', svg(`0 0 ${W.toFixed(0)} 280`, tile + word(wx - wbb.x1, cy - (wbb.y1 + wbb.y2) / 2))); }
  // stacked
  { const TILE = 168, W = 760, cx = W / 2, tileX = cx - TILE / 2, tileY = 40, tt = centerTranslate(gbb, cx, tileY + TILE / 2 - 2);
    const tile = `<rect x="${tileX}" y="${tileY}" width="${TILE}" height="${TILE}" rx="40" fill="${P.panel}" stroke="${ACCENT}" stroke-width="3"/>` + glyphs(tt.dx, tt.dy);
    const wcy = tileY + TILE + 96;
    wr('logos/lockup-stacked.svg', svg(`0 0 ${W} 420`, tile + word(cx - (wbb.x1 + wbb.x2) / 2, wcy - (wbb.y1 + wbb.y2) / 2))); }
}

// H1 — misuse gallery: the REAL wordmark rendered 5 ways wrong on one sheet, each tile marked with an
// outlined ✗ (stroke paths only — the render-safety contract bans <text>). Deterministic, no randomness.
async function misuseGallery() {
  const S = 96, LS = -4;
  const first = await textPath(`${A}/fonts`, DISPLAY, W1, S, { letterSpacing: LS });
  const gap = W2 ? (await textPath(`${A}/fonts`, DISPLAY, W1 + ' ', S, { letterSpacing: LS })).advance : first.advance;
  const second = W2 ? await textPath(`${A}/fonts`, DISPLAY, W2, S, { letterSpacing: LS, x: gap }) : null;
  const wbb = second ? union(first.bbox, second.bbox) : first.bbox;
  const wW = wbb.x2 - wbb.x1, wH = wbb.y2 - wbb.y1;
  // one wordmark instance, centered in a cell, with an optional per-tile transform + fill override
  const wm = (cx, cy, { transform = '', f1 = ACCENT, f2 = P.fg } = {}) => {
    const dx = cx - (wbb.x1 + wbb.x2) / 2, dy = cy - (wbb.y1 + wbb.y2) / 2;
    const inner = `<path d="${first.d}" fill="${f1}"/>${second ? `<path d="${second.d}" fill="${f2}"/>` : ''}`;
    return `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})${transform ? ' ' + transform : ''}">${inner}</g>`;
  };
  const CW = 520, CH = 300, COLS = 3, PADX = 40, PADY = 40, GAP = 32; // 5 tiles → 3×2 grid
  const cell = (c, r) => ({ x: PADX + c * (CW + GAP), y: PADY + r * (CH + GAP) });
  const scale = Math.min((CW - 120) / wW, (CH - 120) / wH); // fit the wordmark inside a tile with margin
  const fit = `scale(${scale.toFixed(4)})`;
  // outlined ✗ badge (two stroked diagonals) in the tile's top-right — the "wrong" mark
  const xMark = (x, y, s = 34) => `<g stroke="${P.dim}" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.9"><line x1="${x}" y1="${y}" x2="${x + s}" y2="${y + s}"/><line x1="${x + s}" y1="${y}" x2="${x}" y2="${y + s}"/></g>`;
  const tile = (c, r, inner) => {
    const { x, y } = cell(c, r), cx = x + CW / 2, cy = y + CH / 2;
    return `<clipPath id="clip${c}${r}"><rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="16"/></clipPath>`
      + `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="16" fill="${P.panel}"/>`
      + `<g clip-path="url(#clip${c}${r})">${typeof inner === 'function' ? inner(cx, cy) : inner}</g>`
      + `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="16" fill="none" stroke="${P.dim}" stroke-width="2" opacity="0.4"/>`
      + xMark(x + CW - 58, y + 24);
  };
  // busy diagonal-stripe background (deterministic) for tile 5
  const stripes = (x, y) => { let s = ''; for (let i = -CH; i < CW; i += 22) s += `<line x1="${x + i}" y1="${y}" x2="${x + i + CH}" y2="${y + CH}" stroke="${P.dim}" stroke-width="8" opacity="0.5"/>`; return s; };
  const grayLo = '#6b6b6b', grayHi = '#7a7a7a'; // deliberately low-contrast gray-on-gray (recolor misuse)
  const tiles = [
    // 1 — stretched (non-uniform scale)
    tile(0, 0, (cx, cy) => wm(cx, cy, { transform: `${fit} scale(1.6,1)` })),
    // 2 — rotated -15deg
    tile(1, 0, (cx, cy) => wm(cx, cy, { transform: `rotate(-15) ${fit}` })),
    // 3 — drop shadow (gray offset copy behind)
    tile(2, 0, (cx, cy) => wm(cx + 6, cy + 6, { transform: fit, f1: grayLo, f2: grayLo }) + wm(cx, cy, { transform: fit })),
    // 4 — recolored to low-contrast gray-on-gray
    tile(0, 1, (cx, cy) => wm(cx, cy, { transform: fit, f1: grayHi, f2: grayLo })),
    // 5 — on a busy striped background
    tile(1, 1, (cx, cy) => { const { x, y } = cell(1, 1); return stripes(x, y) + wm(cx, cy, { transform: fit }); }),
  ].join('');
  const W = PADX * 2 + COLS * CW + (COLS - 1) * GAP, H = PADY * 2 + 2 * CH + GAP;
  // full-bleed dark canvas so gray-on-gray + shadow read as intended; defs="" (no gradient needed on this sheet)
  wr('logos/misuse.svg', svg(`0 0 ${W} ${H}`, `<rect width="${W}" height="${H}" fill="${P.bg}"/>${tiles}`, ''));
}

const ST = `fill="none" stroke="${ACCENT}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`;
function stickerIcons() {
  const set = spec.icons?.set || 'default';
  if (!spec.icons?.set) console.warn('[craft] dev icon set used by default — set spec.icons.set deliberately (default|geometric)');
  const path = `${TPL}/icons/${set}.json`;
  if (!existsSync(path)) { console.error(`brand-kit: unknown icon set "${set}" (no ${path})`); process.exit(1); }
  const ICONS = JSON.parse(readFileSync(path, 'utf8'));
  const motifs = Array.isArray(spec.icons?.motifs) ? spec.icons.motifs : null;
  for (const [n, raw] of Object.entries(ICONS)) {
    if (n.startsWith('_')) continue; // _note etc
    if (motifs && !motifs.includes(n.replace(/^icon-/, ''))) continue;
    const body = String(raw).replaceAll('__STROKE__', ST).replaceAll('__ACCENT__', ACCENT);
    wr(`stickers/${n}.svg`, svg('0 0 120 120', body));
  }
}
async function pill(name, label, { solid, dot }) {
  const S = 30, LS = 1.5, H = 76, PAD = 30, GAP = 16, R = 9;
  const tp = await textPath(`${A}/fonts`, MONO, label, S, { letterSpacing: LS });
  const textW = tp.bbox.x2 - tp.bbox.x1, dotW = dot ? R + GAP : 0, W = Math.round(PAD * 2 + dotW + textW);
  const bg = solid ? `<rect width="${W}" height="${H}" rx="38" fill="${ACCENT}"/>` : `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="36" fill="${P.panel}" stroke="${ACCENT}" stroke-width="3"/>`;
  const dotEl = dot ? `<circle cx="${PAD + R}" cy="${H / 2}" r="${R}" fill="${solid ? P.bg : ACCENT}" opacity="${solid ? 0.6 : 1}"/>` : '';
  wr(`stickers/${name}.svg`, svg(`0 0 ${W} ${H}`, bg + dotEl + `<g transform="translate(${(PAD + dotW - tp.bbox.x1).toFixed(1)} ${(H / 2 - (tp.bbox.y1 + tp.bbox.y2) / 2).toFixed(1)})"><path d="${tp.d}" fill="${solid ? P.bg : ACCENT}"/></g>`));
}

function copyVendorGsap() {
  const src = `${TPL}/vendor/gsap.min.js`;
  if (existsSync(src) && !existsSync(`${A}/vendor/gsap.min.js`)) copyFileSync(src, `${A}/vendor/gsap.min.js`);
}

function designScaffold() {
  if (existsSync(`${DIR}/design.md`)) return; // never clobber an authored one
  if (!spec.tagline) console.warn('[craft] design.md TAGLINE renders the literal placeholder "<one-paragraph voice + the core tension>" — author spec.tagline');
  let md = readFileSync(`${TPL}/design/design.tmpl.md`, 'utf8');
  const accentLine = accentMode === 'gradient'
    ? `Gradient (the one accent): \`linear-gradient(135deg, ${STOP_A} 0%, ${STOP_B} 100%)\`. Anchor: \`${ACCENT_SOLID}\`.`
    : `Rationed solids — accents used like a referee's cards, never a gradient fill. Anchor: \`${ACCENT_SOLID}\`.`;
  // H2 — palette completeness: Role | Hex | RGB | CMYK | Use (RGB/CMYK computed; '—' on a bad hex, never crash)
  const paletteRows = [
    ['bg', P.bg, 'canvas'], ['panel', P.panel, 'cards / panels'], ['fg', P.fg, 'primary text'], ['fg-dim', P.dim, 'secondary / mono'],
    ...accents.map((a) => [a.role, a.hex, `${a.role} accent`]),
  ].map(([k, v, u]) => `| ${k} | \`${v}\` | ${hexToRgbTriplet(v) || '—'} | ${cmykFromHex(v) || '—'} | ${u} |`).join('\n');
  // H2 — WCAG contrast notes for the declared pairs; ✓ AA (4.5 body / 3 large·UI), ⚠ below. neverPair from spec.
  const fmt = (r) => (r === null ? '—' : `${r.toFixed(2)}:1`);
  const mark = (r) => (r === null ? '?' : r >= 4.5 ? '✓' : r >= 3 ? '✓ (large/UI only)' : '⚠');
  const pair = (label, a, bg) => { const r = contrastRatio(a, bg); return `${label} ${fmt(r)} ${mark(r)}`; };
  const contrastNotes = [
    pair('fg/bg', P.fg, P.bg),
    pair('fg/panel', P.fg, P.panel),
    ...accents.map((a) => pair(`${a.role}/bg`, a.hex, P.bg)),
  ].join(' · ');
  const neverPair = Array.isArray(spec.palette?.neverPair) && spec.palette.neverPair.length
    ? spec.palette.neverPair.map((n) => (Array.isArray(n) ? n.join(' + ') : String(n))).join(' · ')
    : '—';
  // H3 — numeric type scale from spec.typeScale, with sane per-tier defaults (+ warn) when absent.
  const TS_DEFAULTS = {
    display: { px: 72, lh: 1.05, tracking: '-0.02em', min: '40px', notes: 'display face; hero only' },
    h1: { px: 40, lh: 1.1, tracking: '-0.01em', min: '28px', notes: 'display face' },
    h2: { px: 28, lh: 1.2, tracking: '-0.005em', min: '20px', notes: 'display face' },
    body: { px: 16, lh: 1.55, tracking: '0', min: '14px', notes: 'text/body face' },
    caption: { px: 13, lh: 1.4, tracking: '0.01em', min: '11px', notes: 'mono for metadata/numbers' },
  };
  const ts = spec.typeScale && typeof spec.typeScale === 'object' ? spec.typeScale : null;
  if (!ts) console.warn('[craft] spec.typeScale absent — shipping default display/h1/h2/body/caption scale; author it to own the rhythm');
  const typeScaleRows = ['display', 'h1', 'h2', 'body', 'caption'].map((tier) => {
    const d = TS_DEFAULTS[tier], u = { ...d, ...(ts?.[tier] || {}) };
    return `| ${tier} | ${u.px} | ${u.lh} | ${u.tracking} | ${u.min} | ${u.notes} |`;
  }).join('\n');
  // H1 — logo mechanics: clear space, min size (digital px + print mm), misuse list. warn-fallback defaults.
  const logo = spec.logo && typeof spec.logo === 'object' ? spec.logo : null;
  if (!logo) console.warn('[craft] spec.logo absent — shipping default clear-space / min-size / misuse; author spec.logo:{clearSpace,minSize,misuse[]}');
  const clearSpace = logo?.clearSpace || '1x monogram height';
  const minDigital = logo?.minSize?.digitalPx ?? 24;
  // print unit: prefer printMm; accept printIn (inches) — mirror guidelines.mjs. No-spec default 10mm.
  const minPrintStr = logo?.minSize?.printIn != null
    ? `${logo.minSize.printIn}in`
    : `${logo?.minSize?.printMm ?? 10}mm`;
  const minSizeRow = `wordmark ≥ **${minDigital}px** digital · ≥ **${minPrintStr}** print — below this, use the monogram.`;
  // unify no-spec default misuse with guidelines.mjs (the 7 canonical misuses)
  const DEFAULT_MISUSE = ['stretch', 'rotate', 'recolor', 'drop-shadow', 'busy-background', 'crop', 'rearrange'];
  const misuseItems = Array.isArray(logo?.misuse) && logo.misuse.length ? logo.misuse : DEFAULT_MISUSE;
  // gloss canonical keys to verbs so bare tokens read as prose (mirrors guidelines.mjs); free text passes through
  const MISUSE_GLOSS = {
    stretch: 'stretch or condense the mark (lock the aspect ratio)', rotate: 'rotate or skew the mark off its baseline',
    recolor: 'recolor outside the palette (incl. low-contrast gray-on-gray)', 'drop-shadow': 'add a drop shadow, glow, or bevel',
    'busy-background': 'place on a busy / low-contrast background without a solid holding shape', crop: 'crop, mask, or cut off any part of the mark',
    rearrange: 'rearrange, resize, or re-space the lockup elements',
  };
  const misuseList = misuseItems.map((m, i) => `${i + 1}. Never ${typeof m === 'string' ? (MISUSE_GLOSS[m] || m) : (m.rule || m.name || m)}.`).join('\n');
  const nDev = (spec.signatureDevices || []).length;
  if (nDev > 0 && nDev < 3) console.warn(`[craft] only ${nDev} signature device(s) — CRAFT rubric #4 requires 3–5 across distinct modalities`);
  const devicesList = nDev
    ? spec.signatureDevices.map((d, i) => `${i + 1}. **${d.name}** — ${d.role || ''}${d.visualForm ? ' — ' + d.visualForm : ''}${d.trace ? ` — *trace: ${d.trace}*` : ' — *trace: MISSING (G2)*'}`).join('\n')
    : '<!-- author 3–5 signature devices, each: visual form · role · color · deterministic animation · deploy rule · story trace -->';
  const tok = {
    NAME: spec.name || spec.id, ID: spec.id, LANG: spec.language || 'en',
    TAGLINE: spec.tagline || '<one-paragraph voice + the core tension>',
    ACCENT_LINE: accentLine, PALETTE_ROWS: paletteRows,
    CONTRAST_NOTES: contrastNotes, NEVER_PAIR: neverPair, TYPE_SCALE_ROWS: typeScaleRows,
    CLEAR_SPACE: clearSpace, MIN_SIZE_ROW: minSizeRow, MISUSE_LIST: misuseList,
    DISPLAY: spec.fonts?.display || (DISPLAY || '').replace(/\.woff2$/, ''), MONO: spec.fonts?.mono || (MONO || '').replace(/\.woff2$/, ''),
    WORDMARK_FIRST: W1, WORDMARK_SECOND: W2, MONOGRAM: mono, DEVICES_LIST: devicesList,
  };
  for (const [k, v] of Object.entries(tok)) md = md.replaceAll(`{{${k}}}`, v);
  writeFileSync(`${DIR}/design.md`, md);
}

// ===== run =====
await wordmark('wordmark-white', ACCENT, P.fg);
await wordmark('wordmark-dark', ACCENT, P.bg);
await wordmark('wordmark-gradient', ACCENT, ACCENT); // accent-only variant (kept name for compat)
await monogram('monogram', { tileFill: P.panel, tileStroke: ACCENT, base: P.fg, acc: ACCENT });
await monogram('monogram-solid', { tileFill: ACCENT, tileStroke: null, base: P.bg, acc: P.bg });
await monogram('monogram-white', { tileFill: 'none', tileStroke: P.fg, base: P.fg, acc: P.fg });
await lockups();
await misuseGallery();
stickerIcons();
// pills are brand-real labels only — no generic LIVE/PROD/SHIPPED/BETA fallback (that writes banned chrome into every kit, contradicts craft/anti-slop.md). Empty spec.pills → emit nothing + warn.
const pills = Array.isArray(spec.pills) && spec.pills.length
  ? spec.pills.map((p) => [p.id || ('pill-' + String(p.label || '').toLowerCase()), p.label, { solid: !!p.solid, dot: !!p.dot }])
  : [];
if (!pills.length) console.warn('[craft] no spec.pills — no pills emitted; generic LIVE/PROD/SHIPPED labels are a G1 fail, author brand-real labels');
for (const [n, l, o] of pills) await pill(n, l, o);
copyVendorGsap();
designScaffold();
console.log(`brand-kit: wrote logos + misuse sheet + stickers (${spec.icons?.set || 'default'} icons) + pills + design.md scaffold for "${spec.name || spec.id}" → ${DIR}`);
console.log('next: backgrounds.mjs (patterns) · mockups.mjs · board.mjs · editorial.mjs · voice-scaffold.mjs · manifest.mjs');
