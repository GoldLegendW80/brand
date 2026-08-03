// tokens.mjs — export a brand kit into code tokens that drop into any app.
// Emits tokens.css (CSS custom properties), theme.css (Tailwind v4 @theme), tailwind.config.cjs
// (v3 extend), tokens.json (W3C DTCG), copies the kit's fonts/, and a README wiring guide.
// Deterministic, no bake.
//   Usage: node scripts/tokens.mjs --kit brand/<id> [--out out/<id>/tokens]
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { resolveKit, abs, copyInto, parseArgs } from '../assets/_brand.mjs';

const a = parseArgs();
const ctx = resolveKit(a.kit);
const outDir = a.out || `out/${ctx.id}/tokens`;
mkdirSync(outDir, { recursive: true });

const p = ctx.palette;
const f = ctx.fonts;
const stack = (fam, fallback) => `'${fam}', ${fallback}`;
const displayStack = stack(f.display, 'ui-sans-serif, system-ui, sans-serif');
const monoStack = stack(f.mono, 'ui-monospace, SFMono-Regular, Menlo, monospace');
const handStack = f.hand ? stack(f.hand, 'cursive') : displayStack;

// Core role colors (every kit has these) + role-keyed accents (varies per kit).
const coreColors = [
  ['bg', p.bg], ['bg2', p.bg2], ['panel', p.panel], ['fg', p.fg], ['dim', p.dim],
  ['acc', p.acc], ['data', p.data], ['alert', p.alert], ['focal', p.focal],
];
// Named accents from the kit, de-duped against the core role names above.
const coreNames = new Set(coreColors.map(([k]) => k));
const accentColors = (p.accents || [])
  .filter((x) => x && x.role && x.hex && !coreNames.has(x.role))
  .map((x) => [x.role, x.hex]);
// Gradient stops as numbered tokens (only if a real gradient exists).
const gradientStops = (p.gradient || []).map((hex, i) => [`grad-${i + 1}`, hex]);
const allColors = [...coreColors, ...accentColors, ...gradientStops];

const fontsList = [['display', displayStack], ['mono', monoStack]];
if (f.hand) fontsList.push(['hand', handStack]);

// Numeric type scale from the kit (spec.typeScale → ctx.typeScale): tiers with px/lh/tracking.
// Tolerant of both {display:{px,lh,tracking}} object-map and [{tier,px,...}] array shapes.
const tsRaw = ctx.typeScale || {};
const tsEntries = Array.isArray(tsRaw)
  ? tsRaw.filter((t) => t && t.tier && t.px != null).map((t) => [t.tier, t])
  : Object.entries(tsRaw).filter(([, v]) => v && v.px != null);
if (!tsEntries.length) console.log('note: kit declares no typeScale — no --text-* tokens emitted (author spec.typeScale in the kit for a numeric scale)');
const tsCss = tsEntries.map(([tier, t]) => {
  const lines = [`  --text-${tier}: ${t.px}px;`];
  if (t.lh != null) lines.push(`  --leading-${tier}: ${t.lh};`);
  if (t.tracking != null) lines.push(`  --tracking-${tier}: ${t.tracking};`);
  return lines.join('\n');
}).join('\n');

const stamp = `${ctx.name} v${ctx.version} — tokens exported by /use-brand. Edit the kit, re-run; don't hand-tune.`;

// ---- tokens.css : plain CSS custom properties + a small scale -------------
const tokensCss = `/* ${stamp} */
/* Drop-in design tokens. Import once at your app root, then reference var(--…) anywhere. */
:root {
  /* color — role-locked */
${allColors.map(([k, v]) => `  --color-${k}: ${v};`).join('\n')}
  /* type */
  --font-display: ${displayStack};
  --font-mono: ${monoStack};
  --font-hand: ${handStack};
${tsCss ? `  /* type scale (from the kit's numeric typeScale) */\n${tsCss}\n` : ''}  /* scale */
  --radius: 14px;
  --radius-sm: 8px;
  --radius-lg: 20px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 20px;
  --space-5: 32px;
  --space-6: 52px;
  --maxw: 1120px;
}
`;

// ---- theme.css : Tailwind v4 @theme block --------------------------------
const themeCss = `/* ${stamp} */
/* Tailwind v4: paste into your CSS after @import "tailwindcss". Tailwind reads @theme. */
@theme {
${allColors.map(([k, v]) => `  --color-${k}: ${v};`).join('\n')}
  --font-display: ${displayStack};
  --font-mono: ${monoStack};${f.hand ? `\n  --font-hand: ${handStack};` : ''}
${tsCss}${tsCss ? '\n' : ''}  --radius: 14px;
  --spacing: 4px;
  --container-brand: 1120px;
}
`;

// ---- tailwind.config.cjs : v3-compatible extend --------------------------
const colorObj = allColors.map(([k, v]) => `        '${k}': '${v}',`).join('\n');
const fontObj = fontsList.map(([k, v]) => `        ${k}: [${v.split(', ').map((s) => `'${s.replace(/^'|'$/g, '')}'`).join(', ')}],`).join('\n');
const twConfig = `/* ${stamp} */
/* Tailwind v3 (or v4 with a JS config). Spread into your config's theme.extend. */
module.exports = {
  theme: {
    extend: {
      colors: {
${colorObj}
      },
      fontFamily: {
${fontObj}
      },
      borderRadius: { brand: '14px' },
      maxWidth: { brand: '1120px' },
    },
  },
};
`;

// ---- tokens.json : W3C DTCG ----------------------------------------------
const colorTokens = {};
for (const [k, v] of allColors) colorTokens[k] = { $value: v, $type: 'color' };
const fontFamilyTokens = {};
for (const [k, v] of fontsList) fontFamilyTokens[k] = { $value: v.split(', ').map((s) => s.replace(/^'|'$/g, '')), $type: 'fontFamily' };
const dimVal = (v) => ({ $value: v, $type: 'dimension' });
const typeScaleTokens = {};
for (const [tier, t] of tsEntries) {
  typeScaleTokens[tier] = { size: dimVal(`${t.px}px`) };
  if (t.lh != null) typeScaleTokens[tier].lineHeight = { $value: t.lh, $type: 'number' };
  if (t.tracking != null) typeScaleTokens[tier].tracking = { $value: String(t.tracking), $type: 'dimension' };
}
const tokensJson = {
  $description: stamp,
  color: colorTokens,
  fontFamily: fontFamilyTokens,
  ...(tsEntries.length ? { typeScale: typeScaleTokens } : {}),
  radius: { sm: dimVal('8px'), DEFAULT: dimVal('14px'), lg: dimVal('20px') },
  space: { 1: dimVal('4px'), 2: dimVal('8px'), 3: dimVal('12px'), 4: dimVal('20px'), 5: dimVal('32px'), 6: dimVal('52px') },
  size: { maxw: dimVal('1120px') },
};

// ---- fonts/ : copy the vendored woff2 + fonts.css so tokens travel --------
let fontsCopied = false;
if (f.css && existsSync(abs(ctx, f.dir || 'assets/fonts'))) {
  fontsCopied = copyInto(abs(ctx, f.dir || 'assets/fonts'), join(outDir, 'fonts'));
}

// ---- README.md : wiring guide --------------------------------------------
const readme = `# ${ctx.name} — design tokens

Exported by \`/use-brand\` from the \`${ctx.id}\` kit (v${ctx.version}). Regenerate; don't hand-edit.

- \`tokens.css\` — plain CSS custom properties. \`@import\` it once at your app root, then use \`var(--color-fg)\`, \`var(--font-display)\`, \`var(--space-4)\`, \`var(--radius)\`.
- \`theme.css\` — Tailwind **v4**. Paste the \`@theme {…}\` block into your CSS after \`@import "tailwindcss";\` (utilities like \`bg-bg\`, \`text-fg\`, \`text-acc\`, \`font-display\`, \`font-mono\` come free).
- \`tailwind.config.cjs\` — Tailwind **v3**. Merge its \`theme.extend\` into your config (or \`require()\` and spread it).
- \`tokens.json\` — W3C DTCG tokens. Feed to Style Dictionary / any token pipeline to fan out to other platforms.${fontsCopied ? `\n- \`fonts/\` — the vendored woff2 + \`fonts.css\`. Link \`fonts/fonts.css\` (or self-host the woff2) so \`var(--font-display)\` / \`var(--font-mono)\` resolve offline.` : ''}

Roles are locked: \`fg\`/\`bg\` carry the page; \`acc\`/\`focal\` are accents used sparingly (\`accentMode: ${p.accentMode}\`). Set headlines in \`--font-display\`, data/labels/figures in \`--font-mono\`.
`;

const files = [
  ['tokens.css', tokensCss],
  ['theme.css', themeCss],
  ['tailwind.config.cjs', twConfig],
  ['tokens.json', JSON.stringify(tokensJson, null, 2) + '\n'],
  ['README.md', readme],
];
for (const [name, body] of files) writeFileSync(join(outDir, name), body);

const rel = (p2) => relative(process.cwd(), p2) || p2;
for (const [name] of files) console.log(`wrote ${rel(join(outDir, name))}`);
if (fontsCopied) console.log(`wrote ${rel(join(outDir, 'fonts'))}/ (vendored woff2 + fonts.css)`);
console.log(`tokens: ${allColors.length} colors, ${fontsList.length} font families`);
