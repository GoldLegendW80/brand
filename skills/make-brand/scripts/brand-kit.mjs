// Parameterized brand-asset generator. Reads brand.spec.json + the brand's vendored fonts, emits the
// render-safe identity core: outlined logos, line-art stickers + status pills, and a design.md scaffold.
// Self-contained — reads templates from this skill's assets/, never from any reference kit. Backgrounds
// are generated separately by backgrounds.mjs; mockups by mockups.mjs; board by board.mjs. Usage:
//   node brand-kit.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { textPath, centerTranslate } from './font2path.mjs';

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
const [VIO, BLU] = Array.isArray(spec.gradient) ? spec.gradient : [ACCENT_SOLID, ACCENT_SOLID];
P.accentSolid = P.accentSolid || ACCENT_SOLID;
const DEFS = accentMode === 'gradient'
  ? `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${VIO}"/><stop offset="1" stop-color="${BLU}"/></linearGradient>`
  : '';
const ACCENT = accentMode === 'gradient' ? 'url(#g)' : ACCENT_SOLID; // the brand accent fill, mode-aware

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
const W1 = spec.wordmark?.first || spec.name?.split(/\s+/)[0]?.toLowerCase() || 'brand';
const W2 = spec.wordmark?.second || spec.name?.split(/\s+/)[1]?.toLowerCase() || '';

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

const ST = `fill="none" stroke="${ACCENT}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`;
function stickerIcons() {
  const set = spec.icons?.set || 'default';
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
  let md = readFileSync(`${TPL}/design/design.tmpl.md`, 'utf8');
  const accentLine = accentMode === 'gradient'
    ? `Gradient (the one accent): \`linear-gradient(135deg, ${VIO} 0%, ${BLU} 100%)\`. Anchor: \`${ACCENT_SOLID}\`.`
    : `Rationed solids — accents used like a referee's cards, never a gradient fill. Anchor: \`${ACCENT_SOLID}\`.`;
  const paletteRows = [
    ['bg', P.bg, 'canvas'], ['panel', P.panel, 'cards / panels'], ['fg', P.fg, 'primary text'], ['fg-dim', P.dim, 'secondary / mono'],
    ...accents.map((a) => [a.role, a.hex, `${a.role} accent`]),
  ].map(([k, v, u]) => `| ${k} | \`${v}\` | ${u} |`).join('\n');
  const devicesList = (spec.signatureDevices || []).length
    ? spec.signatureDevices.map((d, i) => `${i + 1}. **${d.name}** — ${d.role || ''}${d.visualForm ? ' — ' + d.visualForm : ''}`).join('\n')
    : '<!-- author 3–5 signature devices, each: visual form · role · color · deterministic animation · deploy rule -->';
  const tok = {
    NAME: spec.name || spec.id, ID: spec.id, LANG: spec.language || 'en',
    TAGLINE: spec.tagline || '<one-paragraph voice + the core tension>',
    ACCENT_LINE: accentLine, PALETTE_ROWS: paletteRows,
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
stickerIcons();
const DEFAULT_PILLS = [['pill-live', 'LIVE', { solid: true, dot: true }], ['pill-prod', 'PROD', { solid: true, dot: true }], ['pill-shipped', 'SHIPPED', { solid: true, dot: true }], ['pill-wip', 'WIP', { solid: false }], ['pill-beta', 'BETA', { solid: false }], ['pill-new', 'NEW', { solid: false }]];
const pills = Array.isArray(spec.pills) && spec.pills.length
  ? spec.pills.map((p) => [p.id || ('pill-' + String(p.label || '').toLowerCase()), p.label, { solid: !!p.solid, dot: !!p.dot }])
  : DEFAULT_PILLS;
for (const [n, l, o] of pills) await pill(n, l, o);
copyVendorGsap();
designScaffold();
console.log(`brand-kit: wrote logos + stickers (${spec.icons?.set || 'default'} icons) + pills + design.md scaffold for "${spec.name || spec.id}" → ${DIR}`);
console.log('next: backgrounds.mjs (patterns) · mockups.mjs · board.mjs · editorial.mjs · voice-scaffold.mjs · manifest.mjs');
