// load-kit.mjs — resolve a brand kit into a normalized brandContext.json: the contract every other
// /use-brand generator reads (palette, fonts, logos, backgrounds, mockups, voice, editorial, devices,
// all paths kit-relative; `dir` absolute). Generators can also import resolveKit() directly — this CLI
// just materializes + audits the context so you can eyeball what the kit exposes.
//
// Usage:  node load-kit.mjs --kit brand/<id> [--out brand/<id>/brandContext.json] [--quiet]
import { writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { resolveKit, abs, parseArgs } from '../assets/_brand.mjs';

const a = parseArgs();
let ctx;
try { ctx = resolveKit(a.kit); }
catch (e) { console.error(`load-kit: ${e.message}`); process.exit(1); }

const out = a.out || join(ctx.dir, 'brandContext.json');
writeFileSync(out, JSON.stringify(ctx, null, 2) + '\n');

// audit — warn (don't fail) on anything a generator might want but the kit lacks
const warn = [];
if (!ctx.logos.length) warn.push('no logos under assets/logos/');
if (!ctx.fonts.css && !ctx.fonts.files.display) warn.push('no vendored fonts (assets/fonts/) — text will fall back to system fonts');
if (!ctx.backgrounds.length) warn.push('no backgrounds under assets/patterns/');
if (ctx.palette.bg === '#08080A' && ctx._source === 'scan') warn.push('palette is a guessed default (no brand.json / brand.spec.json) — colors may be wrong');
for (const [k, rel] of Object.entries(ctx.editorial.files || {})) if (rel && !existsSync(abs(ctx, rel))) warn.push(`editorial ${k} missing: ${rel}`);

if (!a.quiet) {
  const p = ctx.palette;
  console.log(`load-kit: ${ctx.name} (${ctx.id}) ← ${ctx._source}`);
  console.log(`  dir       ${ctx.dir}`);
  console.log(`  palette   bg ${p.bg} · fg ${p.fg} · acc ${p.acc} · ${p.accentMode}`);
  console.log(`  fonts     ${ctx.fonts.display} / ${ctx.fonts.mono}${ctx.fonts.hand ? ' / ' + ctx.fonts.hand : ''}${ctx.fonts.css ? ' (fonts.css ✓)' : ''}`);
  console.log(`  assets    ${ctx.logos.length} logos · ${ctx.stickers.icons.length} icons · ${ctx.backgrounds.length} backgrounds · ${ctx.mockups.length} mockups`);
  console.log(`  voice     ${ctx.voice.lock ? 'lock ✓' : 'none'}${ctx.voice.mode ? ' (' + ctx.voice.mode + ')' : ''} · editorial ${ctx.editorial.dir ? '✓' : '—'} · ${ctx.signatureDevices.length} signature devices`);
  console.log(`  wrote     ${out}`);
  for (const w of warn) console.warn(`  ⚠ ${w}`);
}
