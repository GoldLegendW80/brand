// deck.mjs — turn an outline JSON into a self-contained, on-brand 16:9 slide deck (HTML),
// optionally a multi-page landscape PDF and/or a native .pptx. Themed 100% from the kit's vars.
//
// Usage:
//   node scripts/deck.mjs --kit brand/<id> [--in outline.json] [--out out/<id>/deck] [--pdf] [--pptx]
// Flags:
//   --kit  <dir|brand.json|id>   brand kit (required-ish; resolveKit throws if not a kit)
//   --in   <outline.json>        deck outline; if omitted, a sample is written to out/outline.sample.json and used
//   --out  <dir>                 output dir (default out/<id>/deck)
//   --pdf                        also bake a landscape PDF (one slide per page) — needs Chrome + playwright-core
//   --pptx                       also emit a native .pptx — only if pptxgenjs imports (warn + skip otherwise)
//
// Outline JSON: { title, subtitle?, slides:[ { type:'cover'|'section'|'content'|'quote'|'closing',
//                  title?, body?, bullets?:[], note? } ] }
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveKit, rootVars, faceCSS, logoSvg, bgUri, parseArgs, slug } from '../assets/_brand.mjs';

const SKILL = dirname(dirname(fileURLToPath(import.meta.url)));
const TPL = join(SKILL, 'assets', 'deck', 'slide.tmpl.html');

const a = parseArgs();
let ctx;
try { ctx = resolveKit(a.kit); }
catch (e) { console.error(`deck: ${e.message}`); process.exit(1); }

const outDir = a.out || `out/${ctx.id}/deck`;
mkdirSync(outDir, { recursive: true });

// ---- HTML escaping (content is author-supplied) ----------------------------
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// inline emphasis: *word* -> <em>word</em>, **n** -> <b>n</b> (numbers/proof). escape first, then mark.
const rich = (s) => esc(s)
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/\*([^*]+)\*/g, '<em>$1</em>');

// ---- sample outline (when --in is omitted) ---------------------------------
function sampleOutline() {
  const name = ctx.name || ctx.id;
  const tag = ctx.tagline || ctx.punctuationSignature || `${name}, applied.`;
  const dev = (ctx.signatureDevices || []).map((d) => d.name).filter(Boolean);
  return {
    title: name,
    subtitle: tag,
    slides: [
      { type: 'cover', title: name, body: tag, note: ctx.id },
      { type: 'section', title: 'The idea', note: '01' },
      {
        type: 'content', title: 'What this is',
        lead: tag,
        bullets: [
          'One *clear* promise, stated plainly.',
          'Proof in **real numbers**, not adjectives.',
          dev.length ? `Carried by signature devices: ${dev.slice(0, 3).join(', ')}.` : 'A consistent system, end to end.',
        ],
        note: 'edit me — replace with your real points',
      },
      { type: 'quote', body: `*${tag}*`, note: name },
      { type: 'closing', title: 'Let’s build it.', body: 'Start the conversation — *one hand, end to end.*', note: ctx.id },
    ],
  };
}

// ---- load / create outline -------------------------------------------------
let outline, inNote = '';
if (a.in) {
  try { outline = JSON.parse(readFileSync(a.in, 'utf8')); }
  catch (e) { console.error(`deck: could not read outline ${a.in}: ${e.message}`); process.exit(1); }
} else {
  outline = sampleOutline();
  const sampleDir = a.out ? outDir : `out/${ctx.id}`;
  mkdirSync(sampleDir, { recursive: true });
  const samplePath = join(sampleDir, 'outline.sample.json');
  writeFileSync(samplePath, JSON.stringify(outline, null, 2) + '\n');
  inNote = `no --in given → wrote sample outline ${samplePath} (edit it + rerun with --in)`;
}

const slides = Array.isArray(outline.slides) && outline.slides.length ? outline.slides : sampleOutline().slides;
const total = slides.length;
const counter = (i) => `<div class="count"><b>${String(i + 1).padStart(2, '0')}</b> / ${String(total).padStart(2, '0')}</div>`;
const bug = (svg) => svg ? `<div class="bug">${svg}</div>` : '';

// ---- per-type slide layouts (theme purely from vars) -----------------------
const LOGO = logoSvg(ctx);                                  // inline mark for closing/cover/bug
const PATH = (note) => note ? `<div class="eyebrow"><span class="s">${esc(ctx.id)}</span> / ${esc(note)}</div>`
  : `<div class="eyebrow"><span class="s">${esc(ctx.id)}</span> / ${esc(slug(outline.title || ctx.name))}</div>`;

function renderSlide(s, i) {
  const type = (s.type || 'content').toLowerCase();
  const cls = `slide s-${type}`;
  const themed = (inner, bg = false) =>
    `<section class="${cls}"${bg ? ' data-bg="1"' : ''}>${inner}${bug(LOGO)}${counter(i)}</section>`;

  if (type === 'cover') {
    return themed(
      `${LOGO ? `<div class="covlogo">${LOGO}</div>` : ''}` +
      `${PATH(s.note)}` +
      `<h1 class="title">${rich(s.title || outline.title || ctx.name)}</h1>` +
      `${s.body || outline.subtitle ? `<div class="lede">${rich(s.body || outline.subtitle)}</div>` : ''}`,
      true,
    );
  }
  if (type === 'section') {
    return themed(
      `${PATH(s.note)}` +
      `<h1 class="title">${rich(s.title || '')}</h1>` +
      `<div class="tick"></div>`,
      true,
    );
  }
  if (type === 'quote') {
    return themed(
      `<div class="mark">“</div>` +
      `<blockquote>${rich(s.body || s.title || '')}</blockquote>` +
      `${s.note ? `<div class="attr"><span class="s">—</span> ${esc(s.note)}</div>` : ''}`,
    );
  }
  if (type === 'closing') {
    return themed(
      `${PATH(s.note)}` +
      `<h1 class="title">${rich(s.title || 'Thank you.')}</h1>` +
      `${s.body ? `<div class="cta">${rich(s.body)}</div>` : ''}` +
      `${LOGO ? `<div class="endlogo">${LOGO}</div>` : ''}` +
      `${s.note ? `<div class="endnote">${esc(s.note)}</div>` : ''}`,
      true,
    );
  }
  // content (default): eyebrow + title + optional lead + bullets/body
  const bullets = Array.isArray(s.bullets) && s.bullets.length
    ? `<ul class="bullets">${s.bullets.map((b) => `<li>${rich(b)}</li>`).join('')}</ul>` : '';
  const body = !bullets && s.body ? `<div class="lead">${rich(s.body)}</div>` : '';
  const lead = s.lead ? `<div class="lead">${rich(s.lead)}</div>` : '';
  return themed(
    `${PATH(s.note)}` +
    `<h1 class="title">${rich(s.title || '')}</h1>` +
    `${lead}${bullets}${body}` +
    `${s.note && (bullets || body || lead) ? `<div class="foot note">${esc(s.note)}</div>` : ''}`,
  );
}

const slidesHtml = slides.map(renderSlide).join('\n');

// ---- inject tokens into the shell ------------------------------------------
let tpl;
try { tpl = readFileSync(TPL, 'utf8'); }
catch { console.error(`deck: template missing: ${TPL}`); process.exit(1); }

const BGVAR = bgUri(ctx); // first background, inlined; null-safe
const html = tpl
  .replaceAll('{{TITLE}}', esc(`${outline.title || ctx.name} — deck`))
  .replaceAll('{{ROOTVARS}}', () => `${rootVars(ctx)}${BGVAR ? `;--deck-bg:url(${BGVAR})` : ';--deck-bg:none'}`)
  .replaceAll('{{FONTS}}', () => faceCSS(ctx, { mode: 'inline' }))
  .replaceAll('{{LOGO}}', () => LOGO || '')
  .replaceAll('{{BG}}', () => BGVAR || '')
  .replaceAll('{{SLIDES}}', () => slidesHtml);

const deckPath = join(outDir, 'deck.html');
writeFileSync(deckPath, html);

const written = [deckPath];

// ---- optional: bake a landscape PDF (one slide per page) -------------------
if (a.pdf) {
  try {
    const { pdf } = await import('../assets/_bake.mjs');
    const pdfPath = join(outDir, 'deck.pdf');
    await pdf({ file: deckPath, out: pdfPath, format: 'A4', landscape: true });
    written.push(pdfPath);
  } catch (e) {
    console.warn(`deck: --pdf skipped (${e.message})`);
  }
}

// ---- optional: native .pptx (only if pptxgenjs imports) --------------------
if (a.pptx) {
  let PptxGenJS = null;
  try { ({ default: PptxGenJS } = await import('pptxgenjs')); }
  catch { console.warn('deck: --pptx skipped — pptxgenjs not installed (`npm i -D pptxgenjs`); HTML deck still written'); }
  if (PptxGenJS) {
    try {
      const pptxPath = join(outDir, 'deck.pptx');
      await buildPptx(PptxGenJS, slides, outline, ctx, pptxPath);
      written.push(pptxPath);
    } catch (e) { console.warn(`deck: --pptx failed (${e.message}) — HTML deck still written`); }
  }
}

// ---- summary ---------------------------------------------------------------
if (inNote) console.log(`deck: ${inNote}`);
console.log(`deck: ${ctx.name} (${ctx.id}) · ${total} slides`);
for (const f of written) console.log(`  wrote ${f.replace(process.cwd() + '/', '')}`);
console.log(`  open ${deckPath.replace(process.cwd() + '/', '')}  (←/→/space to navigate)`);

// ===========================================================================
// pptx builder — maps palette/fonts to a native deck. cover + content minimum.
// Logo image only if a PNG mark exists; never crash on a partial kit.
async function buildPptx(PptxGenJS, slides, outline, ctx, outPath) {
  const p = ctx.palette;
  const hx = (h, fb) => (typeof h === 'string' && /^#?[0-9a-fA-F]{6}$/.test(h) ? h.replace('#', '') : fb);
  const BG = hx(p.bg, 'F8F3EA'), FG = hx(p.fg, '1A1712'), DIM = hx(p.dim, '6E6657'), ACC = hx(p.focal || p.acc, '1B8A63');
  const FD = ctx.fonts.display || 'Arial', FM = ctx.fonts.mono || 'Courier New';

  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: 'WIDE', width: 13.333, height: 7.5 });
  pptx.layout = 'WIDE';
  pptx.author = ctx.name; pptx.company = ctx.name; pptx.title = outline.title || ctx.name;

  // logo PNG only (pptx can't take inline SVG reliably)
  let logoPng = null;
  const png = (ctx.logos || []).map((l) => l).find((l) => /\.png$/i.test(l));
  if (png && existsSync(join(ctx.dir, png))) logoPng = join(ctx.dir, png);

  const plain = (s) => String(s ?? '').replace(/\*\*?([^*]+)\*\*?/g, '$1');
  const eyebrow = (id, note) => `${id}${note ? ' / ' + note : ''}`.toLowerCase();

  for (const s of slides) {
    const type = (s.type || 'content').toLowerCase();
    const sl = pptx.addSlide();
    sl.background = { color: BG };

    if (type === 'cover' || type === 'closing' || type === 'section') {
      sl.addText(eyebrow(ctx.id, s.note), { x: 0.9, y: 0.7, w: 11.5, h: 0.4, fontFace: FM, fontSize: 12, color: ACC, charSpacing: 3 });
      sl.addText(plain(s.title || outline.title || ctx.name), {
        x: 0.9, y: type === 'cover' ? 3.6 : 2.7, w: 11.5, h: 2.2,
        fontFace: FD, fontSize: type === 'cover' ? 54 : 44, bold: true, color: FG,
        align: type === 'section' ? 'center' : 'left',
      });
      if (s.body || outline.subtitle) sl.addText(plain(s.body || outline.subtitle), {
        x: 0.9, y: type === 'cover' ? 5.6 : 4.9, w: 11.5, h: 1.2,
        fontFace: FD, fontSize: 22, italic: true, color: FG,
        align: type === 'section' ? 'center' : 'left',
      });
      if (logoPng) sl.addImage({ path: logoPng, x: 11.2, y: 6.6, h: 0.5, w: 1.8, sizing: { type: 'contain', w: 1.8, h: 0.5 } });
      continue;
    }
    if (type === 'quote') {
      sl.addText(plain(s.body || s.title || ''), { x: 1.0, y: 2.2, w: 11.3, h: 3.0, fontFace: FD, fontSize: 36, bold: true, color: FG });
      if (s.note) sl.addText('— ' + plain(s.note), { x: 1.0, y: 5.4, w: 11.3, h: 0.5, fontFace: FM, fontSize: 14, color: DIM });
      continue;
    }
    // content
    sl.addText(eyebrow(ctx.id, s.note), { x: 0.9, y: 0.7, w: 11.5, h: 0.4, fontFace: FM, fontSize: 12, color: ACC, charSpacing: 3 });
    sl.addText(plain(s.title || ''), { x: 0.9, y: 1.2, w: 11.5, h: 1.2, fontFace: FD, fontSize: 36, bold: true, color: FG });
    if (s.lead) sl.addText(plain(s.lead), { x: 0.9, y: 2.4, w: 11.5, h: 0.8, fontFace: FD, fontSize: 20, color: FG });
    const items = Array.isArray(s.bullets) ? s.bullets : (s.body ? [s.body] : []);
    if (items.length) sl.addText(
      items.map((b) => ({ text: plain(b), options: { bullet: { code: '2022', indent: 18 }, color: FG, fontFace: FD, fontSize: 20, paraSpaceAfter: 10 } })),
      { x: 0.9, y: s.lead ? 3.4 : 2.6, w: 11.0, h: 3.4 },
    );
    if (logoPng) sl.addImage({ path: logoPng, x: 11.2, y: 6.6, h: 0.5, w: 1.8, sizing: { type: 'contain', w: 1.8, h: 0.5 } });
  }
  await pptx.writeFile({ fileName: outPath });
}
