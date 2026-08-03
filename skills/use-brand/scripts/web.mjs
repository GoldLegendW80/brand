// web.mjs — render a self-contained, on-brand web page from a bundled template.
// Emits one .html (landing | hero | page) themed entirely from the kit's vars; optional fullPage PNG.
// Usage:  node scripts/web.mjs --kit brand/<id> [--kind landing|hero|page] [--out out/<id>/web]
//                              [--headline "…"] [--subhead "…"] [--cta "…"] [--eyebrow "…"] [--bake]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveKit, rootVars, faceCSS, logoSvg, bgUri, parseArgs } from '../assets/_brand.mjs';
import { screenshot } from '../assets/_bake.mjs';

const SKILL = dirname(dirname(fileURLToPath(import.meta.url)));
const a = parseArgs();
let ctx;
try { ctx = resolveKit(a.kit); }
catch (e) { console.error(`web: ${e.message}`); process.exit(1); }

const kind = ['landing', 'hero', 'page'].includes(a.kind) ? a.kind : 'landing';
const outDir = a.out || `out/${ctx.id}/web`;
mkdirSync(outDir, { recursive: true });

const esc = (s) => String(s == null ? '' : s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// ---- content (flags → ctx defaults → tasteful placeholders) ----------------
const name = ctx.name || ctx.id || 'Brand';
const tagline = ctx.tagline || '';
const ph = {
  landing: { headline: name, subhead: tagline || `What ${name} makes, and why it matters.`, cta: 'Get started' },
  hero:    { headline: name, subhead: tagline || `A single line that earns the scroll.`, cta: 'Get started' },
  page:    { headline: tagline ? name : `${name} — notes`, subhead: tagline || `A clean place to read.`, cta: 'Read more' },
};
const c = ph[kind];
const headline = a.headline || c.headline;
const subhead  = a.subhead  || c.subhead;
const cta      = a.cta      || c.cta;
// eyebrow is OPT-IN (the uppercase eyebrow-above-hero is an anti-slop.md tell): rendered only when
// --eyebrow is passed — the orchestrator passes it only when the kit has a label/pill signature device.
const eyebrow  = typeof a.eyebrow === 'string' ? a.eyebrow : '';

// ---- background: data URI, or a flat vars-driven layer ---------------------
// gradient-wash hero only for accentMode 'gradient' kits (SKILL.md Phase 4 gate)
const bg = bgUri(ctx);
const bgLayer = bg
  ? `background:url(${bg}) center/cover no-repeat;`
  : ctx.palette.accentMode === 'gradient'
    ? `background:radial-gradient(120% 90% at 78% 8%, color-mix(in srgb, var(--acc) 16%, transparent), transparent 60%), linear-gradient(180deg, var(--bg2), var(--bg));`
    : `background:linear-gradient(180deg, var(--bg2), var(--bg));`;

// ---- a comment the content-author can read to deploy signature devices -----
const devNote = ctx.signatureDevices.length
  ? `Signature devices to deploy in slots below (from this kit):\n${ctx.signatureDevices.map((d) => `       • ${d.name} — ${d.role}${d.notes ? ` (${d.notes})` : ''}`).join('\n')}`
  : 'No signature devices declared in this kit — lean on type hierarchy, the logo, and the background.';
const accentNote = ctx.palette.accentMode === 'rationed-solids'
  ? 'accentMode = rationed-solids → use var(--acc) sparingly as a single focal hit per section; let bg/fg carry the page.'
  : 'accentMode = gradient → var(--grad) is available for focal surfaces; still keep it intentional.';
const ACCENT_ROLE_NOTE = `<!-- on-brand authoring notes (safe to delete)\n       ${accentNote}\n       ${devNote}\n  -->`;

// ---- fill the template -----------------------------------------------------
const tplPath = join(SKILL, 'assets', 'web', `${kind}.tmpl.html`);
let html = readFileSync(tplPath, 'utf8');
const tokens = {
  ROOTVARS: rootVars(ctx),
  FONTS: faceCSS(ctx, { mode: 'inline' }),
  LOGO: logoSvg(ctx) || `<span style="font-family:var(--fd);font-weight:700;font-size:22px">${esc(name)}</span>`,
  BGLAYER: bgLayer,
  NAME: esc(name),
  TAGLINE: esc(tagline || subhead),
  EYEBROW: esc(eyebrow),
  HEADLINE: esc(headline),
  SUBHEAD: esc(subhead),
  CTA: esc(cta),
  YEAR: String(new Date().getFullYear()),
  ACCENT_ROLE_NOTE,
};
for (const [k, v] of Object.entries(tokens)) html = html.replaceAll(`{{${k}}}`, v);
// no --eyebrow → remove the element entirely (the documented opt-out), not an empty label
if (!eyebrow) html = html.replace(/[ \t]*<div class="eyebrow">.*<\/div>\n?/g, '');
// kit favicons: inject the head snippet when the kit ships one (favicons.mjs output)
if (ctx.favicons) {
  const headSnippet = join(ctx.dir, ctx.favicons, 'favicon-head.html');
  try {
    const snip = readFileSync(headSnippet, 'utf8').trim();
    if (snip) html = html.replace('</title>', '</title>\n' + snip);
  } catch { /* kit lists favicons dir but no head snippet — skip */ }
}

const written = [];
const htmlPath = join(outDir, `${kind}.html`);
writeFileSync(htmlPath, html);
written.push(htmlPath);

// ---- optional bake (fullPage PNG via Chrome) -------------------------------
if (a.bake) {
  const pngPath = join(outDir, `${kind}.png`);
  try {
    await screenshot({ file: htmlPath, out: pngPath, width: 1440, height: kind === 'hero' ? 900 : 1024, dsf: 2, fullPage: kind !== 'hero' });
    written.push(pngPath);
  } catch (e) { console.error(`web: bake failed (html still written) — ${e.message}`); }
}

const rel = (p) => relative(SKILL, p);
console.log(`web: ${kind} for ${ctx.name}`);
for (const p of written) console.log(`  wrote  ${rel(p)}`);
