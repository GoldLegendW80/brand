// Generate render-safe brand backgrounds from brand.spec.json: a seek-safe dynamic twin per family
// (always) + static PNGs (landscape + portrait) with --bake. Palette/motif driven — no reference kit.
// Usage:  node backgrounds.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>] [--bake]
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { dynamicTwin, resolvePalette, FAMILY_NAMES } from '../assets/patterns/_families.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const PAT = `${DIR}/assets/patterns`;
mkdirSync(PAT, { recursive: true });

const pal = resolvePalette(spec);
const families = (spec.background?.families?.length ? spec.background.families : [{ name: 'bg-primary', family: 'blob-drift' }])
  .map((f) => (typeof f === 'string' ? { name: `bg-${f}`, family: f } : f));

for (const entry of families) {
  if (!FAMILY_NAMES.includes(entry.family)) { console.error(`backgrounds: unknown family "${entry.family}" — have ${FAMILY_NAMES.join(', ')}`); process.exit(1); }
  writeFileSync(`${PAT}/${entry.name}.dynamic.html`, dynamicTwin(pal, entry));
  console.log(`backgrounds: wrote ${entry.name}.dynamic.html (${entry.family})`);
}

if (args.bake) {
  let chromium;
  try { ({ chromium } = await import('playwright-core')); }
  catch { console.error('backgrounds: --bake needs playwright-core (npm i -D playwright-core). HTML twins written; skipping PNG bake.'); process.exit(0); }
  // CPU raster + fixed color profile → deterministic (byte-identical) screenshots of blurs/filters
  const LAUNCH = { headless: true, args: ['--disable-gpu', '--force-color-profile=srgb', '--disable-skia-runtime-opts', '--hide-scrollbars'] };
  let browser;
  try { browser = await chromium.launch({ channel: 'chrome', ...LAUNCH }); }
  catch (e) {
    try { browser = await chromium.launch({ channel: 'msedge', ...LAUNCH }); }
    catch { console.error('backgrounds: --bake needs system Chrome/Edge for playwright-core. HTML twins written; skipping PNG bake.\n  ' + e.message); process.exit(0); }
  }
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  // hold the timeline at t=0 so the bake is deterministic + byte-identical
  await ctx.addInitScript(() => { window.__hfSeek = true; });
  for (const entry of families) {
    const fileUrl = pathToFileURL(`${PAT}/${entry.name}.dynamic.html`).href;
    for (const [suffix, w, h, hash] of [['', 1920, 1080, ''], ['-portrait', 1080, 1920, '#port']]) {
      const page = await ctx.newPage();
      await page.setViewportSize({ width: w, height: h });
      await page.goto(fileUrl + hash, { waitUntil: 'load' });
      await page.waitForFunction(() => window.__hfDuration !== undefined, { timeout: 8000 }).catch(() => {});
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // 2 frames
      await page.waitForTimeout(300); // settle heavy filter/blur raster before snapshot
      await page.screenshot({ path: `${PAT}/${entry.name}${suffix}.png`, clip: { x: 0, y: 0, width: w, height: h } });
      await page.close();
      console.log(`backgrounds: baked ${entry.name}${suffix}.png (${w}x${h})`);
    }
  }
  await browser.close();
}
