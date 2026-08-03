// Shared brand → CSS helpers for the mockup factory + board generator. Resolves a brand.spec.json into
// flat tokens (palette + fonts) and builds an @font-face block (relative src, or inlined data URIs for
// the standalone single-file variants). No hardcoded brand values.
import { readFileSync, existsSync } from 'node:fs';

// hex helpers for palette-derived tokens + craft lint. Tolerant: bad hex → null, never throws.
const hexRGB = (hex) => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex || ''); if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
export const rgba = (hex, a) => { const c = hexRGB(hex); return c ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : `rgba(230,232,230,${a})`; };
export const hexHue = (hex) => {
  const c = hexRGB(hex); if (!c) return null;
  const [r, g, b] = c.map((v) => v / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  return d ? 60 * (max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0;
};

// ---- palette-completeness math (H2): RGB / CMYK / WCAG contrast. All tolerant: bad hex → null, never throws.
// Shared by brand-kit.mjs designScaffold + manifest so the numbers match. Kept out of resolveBrand (untouched).
export const hexToRgbTriplet = (hex) => { const c = hexRGB(hex); return c ? `${c[0]}, ${c[1]}, ${c[2]}` : null; };
// Naive device-independent CMYK approximation (no ICC profile — labeled "approx" everywhere it surfaces).
export const cmykFromHex = (hex) => {
  const c = hexRGB(hex); if (!c) return null;
  const [r, g, b] = c.map((v) => v / 255), k = 1 - Math.max(r, g, b);
  if (k >= 1) return '0, 0, 0, 100'; // pure black — avoid /0
  const cy = (1 - r - k) / (1 - k), m = (1 - g - k) / (1 - k), y = (1 - b - k) / (1 - k);
  return [cy, m, y, k].map((v) => Math.round(v * 100)).join(', ');
};
// WCAG 2.x relative luminance + contrast ratio (1..21). fg/bg order does not matter.
const relLum = (hex) => {
  const c = hexRGB(hex); if (!c) return null;
  const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrastRatio = (a, b) => {
  const la = relLum(a), lb = relLum(b); if (la === null || lb === null) return null;
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
};
const BANNED_DISPLAY = ['inter', 'geist', 'spacegrotesk', 'instrumentserif', 'roboto', 'arial']; // anti-slop.md TYPE fails

export function resolveBrand(spec) {
  const p = spec.palette || {};
  const accents = Array.isArray(p.accents) ? p.accents : [];
  const role = (r) => accents.find((a) => a.role === r)?.hex;
  const list = accents.map((a) => a.hex);
  const grad = Array.isArray(spec.gradient) ? spec.gradient : [];
  const accSpec = p.accentSolid || role('focal') || role('data') || list[0] || grad[1];
  const acc = accSpec || '#5B8DEF';
  if (!accSpec || !p.bg || !p.fg) console.warn('[craft] palette missing from spec — dark/indigo fallback is a slop tell; author palette in brand.spec.json');
  const hue = hexHue(acc);
  if (hue !== null && hue >= 240 && hue <= 290) console.warn('[craft] accent sits in the indigo/violet AI-default band — confirm this is a deliberate, audited choice');
  if (grad.some((c) => { const h = hexHue(c); return h !== null && h >= 240 && h <= 290; })) console.warn('[craft] gradient has a stop in the indigo/violet band — blue-to-purple is the #1 AI tell (record any user-approved exception in category.overrides)');
  const f = spec.fonts || {};
  const nm = (file, fb) => (file ? file.replace(/\.woff2$/, '') : fb);
  const fd = f.display || nm(f.displayFile, 'Display');
  if (BANNED_DISPLAY.includes(fd.replace(/[\s-]+/g, '').toLowerCase())) console.warn(`[craft] display font ${fd} is a banned AI default (anti-slop.md) — choose a face with a point of view`);
  let accentMode = spec.accentMode;
  if (accentMode === undefined && grad.length) { console.warn('[craft] gradient auto-enabled from spec.gradient; set accentMode explicitly'); accentMode = 'gradient'; }
  return {
    bg: p.bg || '#08080A', bg2: p.bg2 || '#0E0D0E', panel: p.panel || '#111114', fg: p.fg || '#F5F6F8', dim: p.dim || '#8A8F98',
    acc, accData: role('data') || acc, accAlert: role('alert') || list[1] || acc, accFocal: role('focal') || acc,
    accents: list, gradient: grad, accentMode: accentMode || 'rationed-solids',
    fd, fm: f.mono || nm(f.monoFile, 'Mono'), fh: f.hand || (f.handFile ? nm(f.handFile) : null),
    ft: f.text || (f.textFile ? nm(f.textFile) : null),
    displayFile: f.displayFile, monoFile: f.monoFile, handFile: f.handFile, textFile: f.textFile,
    name: spec.name || spec.id, id: spec.id, lang: spec.language || 'en', tagline: spec.tagline || '',
    sig: spec.punctuationSignature || '', wordmark: spec.wordmark || null,
    pills: Array.isArray(spec.pills) ? spec.pills : [],
    glowOrbs: spec.mockups?.glowOrbs === true,
  };
}

// CSS custom properties for palette + font families. --line derives from fg so light palettes get correct hairlines.
export function rootVars(b) {
  return `--bg:${b.bg};--bg2:${b.bg2};--panel:${b.panel};--fg:${b.fg};--dim:${b.dim};--acc:${b.acc};--data:${b.accData};--alert:${b.accAlert};--focal:${b.accFocal};--line:${rgba(b.fg, .12)};--fd:'${b.fd}';--fm:'${b.fm}';--fh:'${b.fh || b.fd}';--ft:'${b.ft || b.fm}'`;
}

// @font-face block. mode 'standalone' → inline data URIs (needs absolute kit dir); else url(rel+file).
export function faceCSS(b, { dir, mode = 'regular', rel = '../fonts/' }) {
  const src = (file) => {
    if (mode === 'standalone') {
      const abs = `${dir}/assets/fonts/${file}`;
      if (!existsSync(abs)) return null;
      return `url(data:font/woff2;base64,${readFileSync(abs).toString('base64')}) format('woff2')`;
    }
    return `url(${rel}${file}) format('woff2')`;
  };
  const faces = [];
  const add = (family, file) => {
    if (!file) return;
    const s = src(file); if (!s) return;
    for (const w of [400, 500, 700]) faces.push(`@font-face{font-family:'${family}';font-weight:${w};font-style:normal;font-display:block;src:${s}}`);
  };
  add(b.fd, b.displayFile);
  add(b.fm, b.monoFile);
  if (b.handFile) add(b.fh, b.handFile);
  if (b.textFile) add(b.ft, b.textFile);
  return faces.join('');
}
