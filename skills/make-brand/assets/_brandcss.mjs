// Shared brand → CSS helpers for the mockup factory + board generator. Resolves a brand.spec.json into
// flat tokens (palette + fonts) and builds an @font-face block (relative src, or inlined data URIs for
// the standalone single-file variants). No hardcoded brand values.
import { readFileSync, existsSync } from 'node:fs';

export function resolveBrand(spec) {
  const p = spec.palette || {};
  const accents = Array.isArray(p.accents) ? p.accents : [];
  const role = (r) => accents.find((a) => a.role === r)?.hex;
  const list = accents.map((a) => a.hex);
  const grad = Array.isArray(spec.gradient) ? spec.gradient : [];
  const acc = p.accentSolid || role('focal') || role('data') || list[0] || grad[1] || '#5B8DEF';
  const f = spec.fonts || {};
  const nm = (file, fb) => (file ? file.replace(/\.woff2$/, '') : fb);
  return {
    bg: p.bg || '#08080A', bg2: p.bg2 || '#0E0D0E', panel: p.panel || '#111114', fg: p.fg || '#F5F6F8', dim: p.dim || '#8A8F98',
    acc, accData: role('data') || acc, accAlert: role('alert') || list[1] || acc, accFocal: role('focal') || acc,
    accents: list, gradient: grad, accentMode: spec.accentMode || (grad.length ? 'gradient' : 'rationed-solids'),
    fd: f.display || nm(f.displayFile, 'Display'), fm: f.mono || nm(f.monoFile, 'Mono'), fh: f.hand || (f.handFile ? nm(f.handFile) : null),
    displayFile: f.displayFile, monoFile: f.monoFile, handFile: f.handFile,
    name: spec.name || spec.id, id: spec.id, lang: spec.language || 'en', tagline: spec.tagline || '',
    sig: spec.punctuationSignature || '', wordmark: spec.wordmark || null,
  };
}

// CSS custom properties for palette + font families
export function rootVars(b) {
  return `--bg:${b.bg};--bg2:${b.bg2};--panel:${b.panel};--fg:${b.fg};--dim:${b.dim};--acc:${b.acc};--data:${b.accData};--alert:${b.accAlert};--focal:${b.accFocal};--line:rgba(230,232,230,.12);--fd:'${b.fd}';--fm:'${b.fm}';--fh:'${b.fh || b.fd}'`;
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
  return faces.join('');
}
