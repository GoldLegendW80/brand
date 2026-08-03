// Scaffold GUIDELINES.md — the client-facing brand manual. Reads brand.spec.json, substitutes the
// generated tokens (name, palette rows with computed RGB + CMYK + WCAG contrast, numeric type scale,
// logo mechanics, category/traces), and LEAVES {{BRAND_FILL:...}} markers for the orchestrator (LLM)
// to author. Conditional sections (Icons, Applications/Touchpoints) key off the domain archetype.
// NEVER crashes on a partial spec — loud console.warn('[craft] ...') fallbacks, never throws. Usage:
//   node guidelines.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveBrand } from '../assets/_brandcss.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const TPL = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'guidelines', 'guidelines.tmpl.md');

const b = resolveBrand(spec);

// ---- color math: hex → RGB / CMYK / relative-luminance WCAG contrast (tolerant: bad hex → null) ----
const toRGB = (hex) => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
// standard hex→CMYK approximation (k = 1 - max(r,g,b); c/m/y from the remainder). Rounded to %.
const toCMYK = (rgb) => {
  if (!rgb) return null;
  const [r, g, b] = rgb.map((v) => v / 255), k = 1 - Math.max(r, g, b);
  if (k >= 1) return [0, 0, 0, 100];
  const f = (x) => Math.round(((1 - x - k) / (1 - k)) * 100);
  return [f(r), f(g), f(b), Math.round(k * 100)];
};
// WCAG relative luminance + contrast ratio (WCAG 2.x, sRGB).
const lum = (rgb) => { const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (h1, h2) => { const a = toRGB(h1), c = toRGB(h2); if (!a || !c) return null; const l1 = lum(a), l2 = lum(c); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
const rgbStr = (rgb) => (rgb ? `${rgb[0]}, ${rgb[1]}, ${rgb[2]}` : '—');
const cmykStr = (c) => (c ? `${c[0]}, ${c[1]}, ${c[2]}, ${c[3]}` : '—');

// ---- palette rows (bg / panel / fg / dim + declared accents) ----
const accents = Array.isArray(spec.palette?.accents) ? spec.palette.accents : [];
const swatches = [
  ['Background', b.bg, 'canvas'], ['Panel', b.panel, 'cards / surfaces'],
  ['Text', b.fg, 'primary text'], ['Text dim', b.dim, 'secondary / metadata'],
  ...accents.map((a) => [`${a.role || 'accent'} accent`, a.hex, `${a.role || 'accent'} — ${a.use || 'lead / signal'}`]),
];
if (!accents.length) console.warn('[craft] no palette.accents in spec — color table has base tokens only; author accents in brand.spec.json (palette.accents[])');
const hasPantone = accents.some((a) => a.pantone);
const colorRows = swatches.map(([role, hex, use]) => {
  const rgb = toRGB(hex), cmyk = toCMYK(rgb);
  const pantone = hasPantone ? ` ${accents.find((a) => a.hex === hex)?.pantone || '—'} |` : '';
  return `| ${role} | \`${hex}\` | ${rgbStr(rgb)} | ${cmykStr(cmyk)} |${pantone} ${use} |`;
}).join('\n');

// ---- contrast notes: text/dim on bg + panel, each accent on bg. Warn below AA. ----
const AA = (r, large = false) => (r == null ? '—' : `${r.toFixed(2)}:1 ${r >= (large ? 3 : 4.5) ? '✓ AA' : '✗ below AA'}`);
const pairs = [
  ['Text on background', b.fg, b.bg, false], ['Text on panel', b.fg, b.panel, false],
  ['Dim text on background', b.dim, b.bg, false],
  ...accents.map((a) => [`${a.role || 'accent'} accent on background`, a.hex, b.bg, true]),
];
for (const [label, fg, bg, large] of pairs) { const r = contrast(fg, bg); if (r != null && r < (large ? 3 : 4.5)) console.warn(`[craft] ${label} is ${r.toFixed(2)}:1 — below WCAG AA (${large ? '3:1 large/UI' : '4.5:1 body'}); adjust the pair or restrict this color to non-text use`); }
const contrastNotes = pairs.map(([label, fg, bg, large]) => `- ${label}: ${AA(contrast(fg, bg), large)}`).join('\n');

// ---- logo mechanics (spec.logo may be missing on older specs → warned default) ----
const dLogo = { clearSpace: '1x monogram height', minSize: { digitalPx: 24, printMm: 10 }, misuse: ['stretch', 'rotate', 'recolor', 'drop-shadow', 'busy-background', 'crop', 'rearrange'] };
if (!spec.logo) console.warn('[craft] spec.logo missing (older spec) — defaulting clear space to "1x monogram height", min size 24px / 10mm, and the 7 canonical misuses; author spec.logo for real mechanics');
const logo = spec.logo || {};
const clearSpace = logo.clearSpace || dLogo.clearSpace;
const min = logo.minSize || {};
const digPx = min.digitalPx ?? dLogo.minSize.digitalPx;
const minDigital = `${digPx}px wide (wordmark) · ${Math.round(digPx * 0.66)}px (monogram)`;
// print unit: prefer mm; accept printIn (inches) if that's what the spec carries.
const minPrint = min.printIn != null
  ? `${min.printIn}in wide (wordmark) · ${(min.printIn * 0.66).toFixed(2)}in (monogram)`
  : (() => { const mm = min.printMm ?? dLogo.minSize.printMm; return `${mm}mm wide (wordmark) · ${Math.round(mm * 0.66)}mm (monogram)`; })();

// logo variants: the files brand-kit.mjs emits, each with a deploy rule (spec.logo.variants[] overrides notes)
const variantOverride = (file) => (Array.isArray(logo.variants) ? logo.variants.find((v) => v.file === file || v.name === file)?.rule : null);
const VARIANTS = [
  ['Wordmark (light bg)', 'wordmark-white.svg', 'primary lockup on light / neutral surfaces'],
  ['Wordmark (dark bg)', 'wordmark-dark.svg', 'primary lockup reversed on dark surfaces'],
  ['Wordmark (accent)', 'wordmark-gradient.svg', 'single-accent treatment — headers, covers, one focal use'],
  ['Monogram', 'monogram.svg', 'app icon, avatar, favicon — where the wordmark is too small'],
  ['Monogram (solid)', 'monogram-solid.svg', 'stamp / badge use on light surfaces'],
  ['Monogram (outline)', 'monogram-white.svg', 'reversed monogram on dark or photographic surfaces'],
  ['Lockup horizontal', 'lockup-horizontal.svg', 'monogram + wordmark side-by-side — wide placements'],
  ['Lockup stacked', 'lockup-stacked.svg', 'monogram over wordmark — square / centered placements'],
];
const logoVariants = VARIANTS.map(([name, file, rule]) => `| ${name} | \`assets/logos/${file}\` | ${variantOverride(file) || rule} |`).join('\n');

// logo don'ts (numbered) — spec.logo.misuse[] or the canonical default set
const misuseGloss = {
  stretch: 'stretch, squash, or change the aspect ratio', rotate: 'rotate or set at an angle',
  recolor: 'recolor outside the system, or apply a gradient not in the spec', 'drop-shadow': 'add a drop shadow, glow, bevel, or outline',
  'busy-background': 'place on a busy or low-contrast background that breaks clear space', crop: 'crop, mask, or cut off any part of the mark',
  rearrange: 'rearrange, resize, or re-space the lockup elements',
};
const misuseList = (Array.isArray(logo.misuse) && logo.misuse.length ? logo.misuse : dLogo.misuse);
const misuseLine = (m) => {
  if (typeof m !== 'string') return m.rule || m.name || 'misuse the mark'; // object → use its authored rule verbatim
  if (misuseGloss[m]) return misuseGloss[m];                              // known key → the full-verb gloss
  return `use the mark ${m}`;                                            // free text → grammatical after "Don't "
};
const logoMisuse = misuseList.map((m, i) => `${i + 1}. Don't ${misuseLine(m)}.`).join('\n');

// ---- type scale → numeric table. Accept array [{tier,px,...}] OR object map {display:{px,...}}. ----
let typeScale;
const rawTS = spec.typeScale || spec.typography?.scale;
const ts = Array.isArray(rawTS) ? rawTS
  : (rawTS && typeof rawTS === 'object' ? Object.entries(rawTS).map(([tier, v]) => ({ tier, ...(v && typeof v === 'object' ? v : { px: v }) })) : null);
if (ts && ts.length) {
  const rows = ts.map((t) => `| ${t.tier || t.name || '—'} | ${t.px != null ? t.px + 'px' : '—'} | ${t.lineHeight ?? t.line ?? t.lh ?? '—'} | ${t.letterSpacing ?? t.tracking ?? '—'} | ${t.min != null ? t.min + 'px' : '—'} | ${t.face || (/(display|h1|h2)/i.test(t.tier || t.name || '') ? b.fd : b.ft || b.fm)} |`).join('\n');
  typeScale = `| Tier | Size | Line height | Tracking | Min | Face |\n|---|---|---|---|---|---|\n${rows}`;
} else {
  console.warn('[craft] no numeric type scale in spec (typeScale[]) — leaving a BRAND_FILL marker; author a display/h1/h2/body/caption scale with px + line-height + tracking + min sizes');
  typeScale = '_{{BRAND_FILL:numeric type scale table — Tier | Size (px) | Line height | Tracking | Min (px) | Face — for display · h1 · h2 · body · caption, from brand.spec.json typeScale[]}}_';
}
const typeIntro = `Display: **${b.fd}** · Mono: **${b.fm}**${b.ft ? ` · Text: **${b.ft}**` : ''}. Vendored woff2 in \`assets/fonts/\` (offline, deterministic). The display face is a point-of-view choice — see \`traces.type\`; never re-set the wordmark in a system font.`;

// ---- voice summary from spectra + We-Are/We-Are-Not ----
const spectra = spec.voice?.spectra || spec.editorial?.spectra;
const guardrails = spec.voice?.guardrails || spec.editorial?.guardrails;
let voiceSpectra;
if (typeof spectra === 'string' && spectra.trim()) voiceSpectra = spectra.trim();
else if (Array.isArray(spectra) && spectra.length) voiceSpectra = spectra.map((s) => `${s.axis || s.name}: ${s.value ?? s.position}${s.guardrail ? ` (${s.guardrail})` : ''}`).join(' · ');
else if (spectra && typeof spectra === 'object' && Object.keys(spectra).length) voiceSpectra = Object.entries(spectra).map(([k, v]) => `${k}: ${v}`).join(' · ');
else voiceSpectra = '{{BRAND_FILL:the four NN/g spectrum coordinates (funny↔serious · formal↔casual · respectful↔irreverent · enthusiastic↔matter-of-fact) with an "X but not Y" guardrail each — see editorial/03}}';
if (Array.isArray(guardrails) && guardrails.length && voiceSpectra[0] !== '{') voiceSpectra += ` — guardrails: ${guardrails.join('; ')}`;
// We-Are/We-Are-Not: spec.voice precedence FIRST, then spec.editorial fallback. Render the boundary
// field alongside areNot when both are present (boundary = the shadow-failure line the brand must not cross).
const waWan = Array.isArray(spec.voice?.weAreWeAreNot) ? spec.voice.weAreWeAreNot : (Array.isArray(spec.editorial?.weAreWeAreNot) ? spec.editorial.weAreWeAreNot : null);
const wanCell = (w) => {
  const not = w.areNot || w.shadow || '';
  const bound = w.boundary && w.boundary !== not ? w.boundary : '';
  return [not, bound].filter(Boolean).join(' — ') || w.boundary || '';
};
const weAre = waWan && waWan.length
  ? '| We are | We are not |\n|---|---|\n' + waWan.map((w) => `| ${w.are || w.attribute || ''}${w.gloss ? ` — ${w.gloss}` : ''} | ${wanCell(w)} |`).join('\n')
  : '{{BRAND_FILL:the We-Are / We-Are-Not table — 3–5 rows, each an attribute + one-line gloss vs its shadow-failure boundary (see editorial/03)}}';

// ---- category / traces (generated where present) ----
const categoryCodes = Array.isArray(spec.category?.codes) && spec.category.codes.length ? spec.category.codes.join(' · ') : '{{BRAND_FILL:the category\'s converged codes — lead colors · type style · illustration style · tone, from the category audit}}';
const categoryBreak = spec.category?.break || '{{BRAND_FILL:the dominant category code this brand deliberately breaks, and how (G3)}}';
const trace = (key, label) => (spec.traces?.[key] ? `> _Trace: ${spec.traces[key]}_` : `> _{{BRAND_FILL:one-line ${label} trace to the discovery fact it derives from (G2)}}_`);

// ---- never-pair (spec.palette.neverPair[]) ----
const neverPair = Array.isArray(spec.palette?.neverPair) && spec.palette.neverPair.length
  ? spec.palette.neverPair.map((p) => (Array.isArray(p) ? p.join(' + ') : (p.pair ? (Array.isArray(p.pair) ? p.pair.join(' + ') : p.pair) : p))).join(' · ')
  : '{{BRAND_FILL:the color combinations that must never touch (vibration, low contrast, or off-brand), from palette.neverPair[]}}';

// ---- conditional sections keyed off the domain archetype ----
const archetype = String(spec.archetype || spec.domainArchetype || spec.discovery?.archetype || '').toLowerCase();
const iconSet = spec.icons?.set;
// digital = dev-tooling / consumer / data-media / agency / personal-creator; physical inferred from archetype or an explicit flag.
const isDigital = archetype ? /dev|tool|data|media|consumer|agency|creator|saas|software|app|web/.test(archetype) : (iconSet ? true : (console.warn('[craft] no spec.archetype and no spec.icons.set — treating brand as digital for conditional sections; set spec.archetype (dev-tooling|consumer|data-media|agency|personal-creator|physical) to control Icons/Applications'), true));
const isPhysical = /physical|packag|retail|product|apparel|food|beverage|hardware|print/.test(archetype) || spec.applications?.physical === true;

// Icons: digital brands only. Archetypes only (no code tokens — that's the dev surface, not the client manual).
const iconsSection = isDigital
  ? `\n## {{ICONS_NUM}}. Icons\n\nIcon set: \`${iconSet || 'default'}\` (line-art SVGs in \`assets/stickers/\`). Icons are a supporting system, not the mark.\n- One stroke weight, one corner treatment across the set; align to the mark's construction.\n- Icons carry meaning, never decoration — no 4-point sparkles, no glowing tiles (\`craft/anti-slop.md\`).\n- {{BRAND_FILL:the icon archetypes this brand uses and the rule that keeps them on-system}}\n`
  : `\n<!-- Icons section omitted: non-digital brand (archetype "${archetype || 'unset'}"). -->\n`;

// Applications/Touchpoints: physical brands add print/packaging rows.
const applicationsSection = isPhysical
  ? `\n## {{APPLICATIONS_NUM}}. Applications & touchpoints\n\nHow the identity holds across surfaces. Every application respects clear space, minimum size, and the color system.\n| Surface | Rule |\n|---|---|\n| Print collateral | CMYK values from §5; mark at print minimum or larger; clear space measured from the mark |\n| Packaging | {{BRAND_FILL:the packaging rule — mark placement, safe area, substrate/finish notes}} |\n| Signage / physical | {{BRAND_FILL:large-format rule — the mark scales up cleanly; state the wordmark-vs-monogram threshold}} |\n| {{BRAND_FILL:additional touchpoint row(s) for this brand — apparel, vehicle, retail, etc.}} | {{BRAND_FILL:its rule}} |\n`
  : `\n<!-- Applications/Touchpoints section omitted: digital-only brand (archetype "${archetype || 'unset'}"). Add print/packaging rows by setting spec.archetype to a physical type or spec.applications.physical=true. -->\n`;

// ---- section numbering: Icons is conditional, so Voice..Do&Don't shift by one when it's absent ----
let n = 7; // §1–6 are fixed (Strategy, Foundation, Logo, Don'ts, Color, Type)
const iconsNum = isDigital ? String(n++) : '';
const voiceNum = String(n++), imageryNum = String(n++);
const applicationsNum = isPhysical ? String(n++) : '';
const dodontNum = String(n++);

// positioning: seed from spec.positioning + spec.audience when present (generated line); the LLM only
// expands from the seed rather than re-deriving. audience may be a string or {segment, persona}.
const audienceSeed = (() => {
  const a = spec.audience;
  if (!a) return '';
  if (typeof a === 'string' && a.trim()) return a.trim();
  if (typeof a === 'object') return [a.segment, a.persona].filter(Boolean).join(' — ');
  return '';
})();
const posSeed = [spec.positioning, audienceSeed && `Audience: ${audienceSeed}.`].filter(Boolean).join(' ');
const positioning = posSeed
  ? `${posSeed}\n\n{{BRAND_FILL:expand the seed above into the full positioning — the audience model (primary segment + the anchor persona made concrete) and the one thing this brand stands for that the category does not}}`
  : '{{BRAND_FILL:the positioning in 2–3 sentences — who this is for (the audience model from discovery: primary segment + the anchor persona made concrete), what it does, and the one thing it stands for that the category does not}}';

const TOK = {
  NAME: b.name, VERSION: spec.version || '1.0.0', DATE: '{{BRAND_FILL:release date (YYYY-MM-DD)}}',
  TAGLINE: spec.tagline || '{{BRAND_FILL:the tagline / register line}}', POSITIONING: positioning,
  CATEGORY_CODES: categoryCodes, CATEGORY_BREAK: categoryBreak,
  TRACE_STRATEGY: trace('voice', 'strategy'), TRACE_PALETTE: trace('palette', 'palette'), TRACE_TYPE: trace('type', 'type'),
  LOGO_VARIANTS: logoVariants, CLEAR_SPACE: clearSpace, MIN_DIGITAL: minDigital, MIN_PRINT: minPrint, LOGO_MISUSE: logoMisuse,
  PANTONE_HEAD: hasPantone ? ' Pantone |' : '', PANTONE_RULE: hasPantone ? '---|' : '',
  COLOR_ROWS: colorRows, NEVER_PAIR: neverPair, CONTRAST_NOTES: contrastNotes,
  TYPE_INTRO: typeIntro, TYPE_SCALE: typeScale,
  ICONS_SECTION: iconsSection, ICONS_NUM: iconsNum,
  VOICE_NUM: voiceNum, VOICE_SPECTRA: voiceSpectra, WE_ARE: weAre,
  IMAGERY_NUM: imageryNum, APPLICATIONS_SECTION: applicationsSection, APPLICATIONS_NUM: applicationsNum,
  DODONT_NUM: dodontNum,
};

let md = readFileSync(TPL, 'utf8');
for (const [k, v] of Object.entries(TOK)) md = md.replaceAll(`{{${k}}}`, v);
mkdirSync(DIR, { recursive: true });
writeFileSync(`${DIR}/GUIDELINES.md`, md);
console.log(`guidelines: wrote GUIDELINES.md → ${DIR} (generated tokens substituted; {{BRAND_FILL}} markers left for authoring)`);
