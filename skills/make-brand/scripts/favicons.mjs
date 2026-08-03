// Rasterize the brand favicon tier from the kit's monogram SVG. Renders monogram-solid.svg (fallback:
// monogram.svg, else wordmark-white/-dark) at 16/32/48/180/512 px via the same playwright-core CPU-raster
// path backgrounds.mjs/mockups.mjs use (--disable-gpu → deterministic). Emits the PNGs + site.webmanifest +
// favicon-head.html (a copy-paste <link> block). Output under brand/<id>/assets/favicons/.
// Skips gracefully (SVGs written to the wrapper, PNGs skipped) when playwright-core / system Chrome is absent.
// Usage:  node favicons.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { resolveBrand } from '../assets/_brandcss.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const FAV = `${DIR}/assets/favicons`;
mkdirSync(FAV, { recursive: true });

const b = resolveBrand(spec);
const SIZES = [16, 32, 48, 180, 512]; // favicon · retina · large · apple-touch · maskable/manifest

// source mark: prefer the solid monogram (fills the tile edge-to-edge → best at 16px), then the outlined
// monogram, then a wordmark. A wordmark squished into a square is a poor favicon — warn if that's all we have.
const LOGOS = `${DIR}/assets/logos`;
const candidates = [
  ['monogram-solid.svg', 'monogram-solid'], ['monogram.svg', 'monogram'],
  ['monogram-white.svg', 'monogram-white'], ['wordmark-white.svg', 'wordmark'], ['wordmark-dark.svg', 'wordmark'],
];
const found = candidates.find(([f]) => existsSync(`${LOGOS}/${f}`));
if (!found) {
  console.error(`favicons: no monogram/wordmark SVG in ${LOGOS} — run brand-kit.mjs first (need monogram-solid.svg or a wordmark). Skipping.`);
  process.exit(0);
}
const [srcFile, srcKind] = found;
if (srcKind === 'wordmark') console.warn(`[craft] favicons falling back to a wordmark (${srcFile}) — a monogram reads far better at 16px; author spec.monogram + rerun brand-kit.mjs`);
else console.log(`favicons: source mark = ${srcFile}`);
const markSVG = readFileSync(`${LOGOS}/${srcFile}`, 'utf8');

// One HTML wrapper per size: the SVG centered on the brand canvas, box exactly N×N so the screenshot clip
// == the icon. Solid marks already carry a tile; outlined/wordmark marks get the brand bg behind them so
// small sizes aren't transparent mush. No network, no script — pure static markup (render-safe).
const solid = srcKind === 'monogram-solid';
const wrapperHTML = (n) => `<!doctype html><meta charset="utf8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${n}px;height:${n}px;overflow:hidden}
.box{width:${n}px;height:${n}px;display:flex;align-items:center;justify-content:center;background:${solid ? 'transparent' : b.bg}}
.box svg{width:${solid ? n : Math.round(n * 0.82)}px;height:${solid ? n : Math.round(n * 0.82)}px;display:block}
</style><div class="box">${markSVG}</div>`;

for (const n of SIZES) writeFileSync(`${FAV}/_wrapper-${n}.html`, wrapperHTML(n));

// site.webmanifest — PWA icon manifest referencing the large rasters (512 doubles as maskable; 180 is the
// apple-touch/homescreen tier). Only sizes we actually raster are listed, so the manifest never 404s.
const manifest = {
  name: b.name, short_name: b.name.length > 12 ? (spec.wordmark?.first || b.name).slice(0, 12) : b.name,
  icons: [
    { src: 'favicon-180.png', sizes: '180x180', type: 'image/png' },
    { src: 'favicon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'favicon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  theme_color: b.bg, background_color: b.bg, display: 'standalone',
};
writeFileSync(`${FAV}/site.webmanifest`, JSON.stringify(manifest, null, 2) + '\n');

// copy-paste <head> block — assumes the PNGs sit at /assets/favicons/ ; a comment documents the path.
const headHTML = `<!-- ${b.name} favicons — copy into <head>. PNGs live in assets/favicons/ (adjust the href base to your deploy path). -->
<link rel="shortcut icon" href="/assets/favicons/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicons/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/favicons/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/favicons/favicon-180.png">
<link rel="manifest" href="/assets/favicons/site.webmanifest">
<meta name="theme-color" content="${b.bg}">
`;
writeFileSync(`${FAV}/favicon-head.html`, headHTML);
console.log(`favicons: wrote site.webmanifest + favicon-head.html + ${SIZES.length} render wrappers → ${FAV}`);

// ---- raster tier (same CPU-raster path as backgrounds.mjs/mockups.mjs → deterministic PNGs) ----
let chromium;
try { ({ chromium } = await import('playwright-core')); }
catch { console.error('favicons: PNG raster needs playwright-core (npm i -D playwright-core). Wrappers + manifest + head written; skipping PNG bake.'); process.exit(0); }
const LAUNCH = { headless: true, args: ['--disable-gpu', '--force-color-profile=srgb', '--disable-skia-runtime-opts', '--hide-scrollbars'] };
let browser;
try { browser = await chromium.launch({ channel: 'chrome', ...LAUNCH }); }
catch (e) {
  try { browser = await chromium.launch({ channel: 'msedge', ...LAUNCH }); }
  catch { console.error('favicons: PNG raster needs system Chrome/Edge for playwright-core. Wrappers + manifest + head written; skipping PNG bake.\n  ' + e.message); process.exit(0); }
}
const ctx = await browser.newContext({ deviceScaleFactor: 1 });
for (const n of SIZES) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: n, height: n });
  await page.goto(pathToFileURL(`${FAV}/_wrapper-${n}.html`).href, { waitUntil: 'load' });
  await page.waitForTimeout(120); // settle glyph raster before snapshot
  await page.screenshot({ path: `${FAV}/favicon-${n}.png`, clip: { x: 0, y: 0, width: n, height: n }, omitBackground: solid });
  await page.close();
  console.log(`favicons: baked favicon-${n}.png (${n}x${n})`);
}
await browser.close();

// ---- favicon.ico — pack the baked 16/32/48 PNGs into an ICO container (PNG-in-ICO is valid, deterministic) ----
// ICO = ICONDIR(6) + N×ICONDIRENTRY(16) + concatenated PNG blobs. width/height byte 0 means 256; ours are <256.
const icoSizes = [16, 32, 48].filter((n) => existsSync(`${FAV}/favicon-${n}.png`));
if (icoSizes.length) {
  const blobs = icoSizes.map((n) => readFileSync(`${FAV}/favicon-${n}.png`));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(icoSizes.length, 4); // reserved, type=icon, count
  let offset = 6 + icoSizes.length * 16; // first blob starts after header + all entries
  const entries = icoSizes.map((n, i) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(n >= 256 ? 0 : n, 0); e.writeUInt8(n >= 256 ? 0 : n, 1); // width, height
    e.writeUInt8(0, 2); e.writeUInt8(0, 3); // colorCount, reserved
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); // planes, bitCount
    e.writeUInt32LE(blobs[i].length, 8); e.writeUInt32LE(offset, 12); // bytesInRes, imageOffset
    offset += blobs[i].length;
    return e;
  });
  writeFileSync(`${FAV}/favicon.ico`, Buffer.concat([header, ...entries, ...blobs]));
  console.log(`favicons: packed favicon.ico (${icoSizes.join('/')} px, PNG-in-ICO)`);
}
