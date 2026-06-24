// woff2 → outlined SVG path data. Decompress (wawoff2) → parse (opentype.js) → serialize the raw
// command array ourselves (opentype's toPathData() emits NaN control points at some scales). Used by
// brand-kit.mjs to outline wordmarks/monograms so marks are font-independent and centered by bbox.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let opentype, wawoff2;
try { opentype = require('opentype.js'); wawoff2 = require('wawoff2'); }
catch { throw new Error('make-brand: outlining needs build-time deps — run `npm i -D opentype.js wawoff2` in the project root'); }

const cache = {};
export async function loadFont(fontsDir, file) {
  const key = fontsDir + '/' + file;
  if (cache[key]) return cache[key];
  const woff2 = readFileSync(key);
  const ttf = await wawoff2.decompress(woff2);
  const ab = ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength);
  return (cache[key] = opentype.parse(ab));
}

function cmdsToD(commands, p = 2) {
  const r = (n) => +(+n).toFixed(p);
  let d = '', bb = null;
  const ext = (x, y) => { bb = bb ? { x1: Math.min(bb.x1, x), y1: Math.min(bb.y1, y), x2: Math.max(bb.x2, x), y2: Math.max(bb.y2, y) } : { x1: x, y1: y, x2: x, y2: y }; };
  for (const c of commands) {
    if (c.type === 'M') { d += `M${r(c.x)} ${r(c.y)}`; ext(c.x, c.y); }
    else if (c.type === 'L') { d += `L${r(c.x)} ${r(c.y)}`; ext(c.x, c.y); }
    else if (c.type === 'C') { d += `C${r(c.x1)} ${r(c.y1)} ${r(c.x2)} ${r(c.y2)} ${r(c.x)} ${r(c.y)}`; ext(c.x1, c.y1); ext(c.x2, c.y2); ext(c.x, c.y); }
    else if (c.type === 'Q') { d += `Q${r(c.x1)} ${r(c.y1)} ${r(c.x)} ${r(c.y)}`; ext(c.x1, c.y1); ext(c.x, c.y); }
    else if (c.type === 'Z') { d += 'Z'; }
  }
  return { d, bb };
}

// path data for `text`, plus tight bbox + pen advance
export async function textPath(fontsDir, file, text, size, { x = 0, y = 0, letterSpacing = 0 } = {}) {
  const font = await loadFont(fontsDir, file);
  const scale = size / font.unitsPerEm;
  let cx = x, bb = null; const parts = [];
  for (const ch of text) {
    const g = font.charToGlyph(ch);
    const { d, bb: gb } = cmdsToD(g.getPath(cx, y, size).commands, 2);
    if (/NaN|Infinity|undefined/.test(d)) throw new Error(`bad path for '${ch}'@${size}`);
    if (d) parts.push(d);
    if (gb) bb = bb ? { x1: Math.min(bb.x1, gb.x1), y1: Math.min(bb.y1, gb.y1), x2: Math.max(bb.x2, gb.x2), y2: Math.max(bb.y2, gb.y2) } : gb;
    cx += g.advanceWidth * scale + letterSpacing;
  }
  return { d: parts.join(''), bbox: { ...bb, w: bb.x2 - bb.x1, h: bb.y2 - bb.y1 }, advance: cx - x - letterSpacing };
}

export const centerTranslate = (bbox, cx, cy) => ({
  dx: +(cx - (bbox.x1 + bbox.x2) / 2).toFixed(2),
  dy: +(cy - (bbox.y1 + bbox.y2) / 2).toFixed(2),
});
