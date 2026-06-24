// social.mjs — render a fixed-size, on-brand social / OG card from a brand kit and (optionally) bake
// it to a PNG at EXACT pixel dimensions (no retina doubling — platforms want exact W×H). The .html is
// self-contained (inlined fonts / logo / background) and SIZE-AGNOSTIC: one template, any aspect.
//
// Usage:
//   node scripts/social.mjs --kit brand/<id> [--size og|square|story|twitter|<WxH>] \
//        [--title "…"] [--subtitle "…"] [--kicker "…"] [--badge "…"] [--bg <bgName>] \
//        [--out out/<id>/social] [--bake]
// Flags:
//   --kit       kit dir / brand.json / brand id (required-ish; auto-detects ./brand/<id> if single)
//   --size      og=1200×630 (default) · square=1080×1080 · story=1080×1920 · twitter=1600×900
//               or a custom "WxH" e.g. 1080x1350. Drives both the filename and the bake dimensions.
//   --title     headline (default: kit tagline → name). Wrap focal punctuation in **…** to mark it.
//   --subtitle  supporting line (default: none)
//   --kicker    mono path-stamp kicker (default: "<id>/social"; slash auto-accented)
//   --badge     corner pill text (default: none)
//   --bg        background name from the kit (default: first; e.g. bg-canopy). Portrait variant is
//               auto-used for tall sizes when the kit ships one.
//   --out       output dir (default: out/<id>/social)
//   --bake      also write the .png at EXACT --size (needs Chrome + playwright-core)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveKit, rootVars, faceCSS, logoSvg, bgUri, slug, parseArgs } from '../assets/_brand.mjs';

const SKILL = dirname(dirname(fileURLToPath(import.meta.url)));
const TMPL = join(SKILL, 'assets', 'social', 'card.tmpl.html');

const SIZES = { og: [1200, 630], square: [1080, 1080], story: [1080, 1920], twitter: [1600, 900] };
const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// token fill: function-replacement (NOT $-pattern-interpreting) so data-URIs / SVGs that contain
// "$" or "$1" can't corrupt output. Each {{TOKEN}} must appear once in the template.
function fill(tpl, map) {
  return tpl.replace(/\{\{([A-Z]+)\}\}/g, (m, k) => (k in map ? map[k] : m));
}

// "**foo**" → focal <b>foo</b>; otherwise pull a trailing run of punctuation onto the accent so a
// headline like "Range without thrash." reads with the brand's punctuation signature emphasized.
function titleHtml(raw, sig) {
  let s = esc(raw);
  if (/\*\*.+?\*\*/.test(s)) return s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const m = s.match(/^(.*?)([.!?/—:]+)$/);
  if (m && m[1].trim()) return `${m[1]}<b>${m[2]}</b>`;
  if (sig) { const t = esc(sig); return s.endsWith(t) ? s.slice(0, -t.length) + `<b>${t}</b>` : `${s}<b>${t}</b>`; }
  return s;
}

function parseSize(arg) {
  const key = String(arg || 'og').toLowerCase();
  if (SIZES[key]) return { name: key, w: SIZES[key][0], h: SIZES[key][1] };
  const m = key.match(/^(\d{2,5})\s*[x×]\s*(\d{2,5})$/);
  if (m) return { name: `${m[1]}x${m[2]}`, w: +m[1], h: +m[2] };
  throw new Error(`bad --size "${arg}" — use og|square|story|twitter or WxH (e.g. 1080x1350)`);
}

async function main() {
  const a = parseArgs();
  const ctx = resolveKit(a.kit);
  const { name: sizeName, w, h } = parseSize(a.size);
  const portrait = h > w;

  const title = a.title || ctx.tagline || ctx.name;
  const kicker = a.kicker !== undefined && a.kicker !== true ? a.kicker : `${ctx.id}/social`;
  const subtitle = a.subtitle !== undefined && a.subtitle !== true ? a.subtitle : '';
  const badge = a.badge !== undefined && a.badge !== true ? a.badge : '';

  // kicker as a path-stamp: accent every slash (signature device), keep mono lowercase
  const kickHtml = kicker
    ? `<div class="kicker"><span class="bar"></span>${esc(kicker).replace(/\//g, '<span class="s">/</span>')}</div>`
    : '';
  const subHtml = subtitle ? `<p class="subtitle">${esc(subtitle)}</p>` : '';
  // badge slot: a pill + a quiet mono signature (brand name) for balance at the bottom corner
  const badgeHtml = [
    badge ? `<span class="badge">${esc(badge)}</span>` : '',
    `<span class="sig">${esc(ctx.name)}<b> /</b></span>`,
  ].filter(Boolean).join('');

  const bg = bgUri(ctx, a.bg !== true ? a.bg : undefined, { portrait });
  const bgCss = bg ? `background-image:url(${bg})` : '';

  const html = fill(readFileSync(TMPL, 'utf8'), {
    ROOTVARS: rootVars(ctx),
    FONTS: faceCSS(ctx, { mode: 'inline' }),
    LOGO: logoSvg(ctx) || `<span style="font-family:var(--fd);font-weight:700;font-size:5vmin;color:var(--fg)">${esc(ctx.name)}</span>`,
    BG: bgCss,
    KICKER: kickHtml,
    TITLE: titleHtml(title, ctx.punctuationSignature),
    SUBTITLE: subHtml,
    BADGE: badgeHtml,
  });

  const outDir = a.out && a.out !== true ? a.out : join('out', ctx.id, 'social');
  mkdirSync(outDir, { recursive: true });
  const base = `${slug(ctx.id)}-${sizeName}`;
  const htmlPath = join(outDir, `${base}.html`);
  writeFileSync(htmlPath, html);
  const written = [htmlPath];

  if (a.bake) {
    const { screenshot } = await import('../assets/_bake.mjs');
    const pngPath = join(outDir, `${base}.png`);
    await screenshot({ file: htmlPath, out: pngPath, width: w, height: h, dsf: 1 });
    written.push(pngPath);
  }

  for (const f of written) console.log(`social: wrote ${f}  (${w}×${h}${f.endsWith('.png') ? ' exact' : ''})`);
  if (!a.bake) console.log(`social: open ${htmlPath} or re-run with --bake for a ${w}×${h} PNG`);
}

main().catch((e) => { console.error(`social: ${e.message}`); process.exit(1); });
