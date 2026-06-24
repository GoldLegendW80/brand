// Generate brand device mockups from brand.spec.json: a self-contained HTML per device (always) +
// a transparent PNG with --bake. Palette/fonts/sample-copy driven. Usage:
//   node mockups.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>] [--bake]
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { resolveBrand } from '../assets/_brandcss.mjs';
import { mockup, DEVICE_NAMES } from '../assets/mockups/_factory.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const MK = `${DIR}/assets/mockups`;
mkdirSync(MK, { recursive: true });

const b = resolveBrand(spec);
const copy = spec.mockups?.sampleCopy || {};
const devices = (spec.mockups?.devices?.length ? spec.mockups.devices : DEVICE_NAMES).filter((d) => {
  if (!DEVICE_NAMES.includes(d)) { console.error(`mockups: unknown device "${d}" — have ${DEVICE_NAMES.join(', ')}`); process.exit(1); }
  return true;
});

const sizes = {};
for (const d of devices) {
  const { w, h, html } = mockup(d, b, DIR, 'regular', copy);
  writeFileSync(`${MK}/${d}.html`, html);
  sizes[d] = { w, h };
  console.log(`mockups: wrote ${d}.html (${w}x${h})`);
}

if (args.bake) {
  let chromium;
  try { ({ chromium } = await import('playwright-core')); }
  catch { console.error('mockups: --bake needs playwright-core. HTML written; skipping PNG bake.'); process.exit(0); }
  const LAUNCH = { headless: true, args: ['--disable-gpu', '--force-color-profile=srgb', '--disable-skia-runtime-opts', '--hide-scrollbars'] };
  let browser;
  try { browser = await chromium.launch({ channel: 'chrome', ...LAUNCH }); }
  catch (e) {
    try { browser = await chromium.launch({ channel: 'msedge', ...LAUNCH }); }
    catch { console.error('mockups: --bake needs system Chrome/Edge. HTML written; skipping PNG bake.\n  ' + e.message); process.exit(0); }
  }
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  for (const d of devices) {
    const { w, h } = sizes[d];
    const page = await ctx.newPage();
    await page.setViewportSize({ width: w, height: h });
    await page.goto(pathToFileURL(`${MK}/${d}.html`).href, { waitUntil: 'load' });
    await page.waitForTimeout(300); // settle fonts + any seeded script
    await page.screenshot({ path: `${MK}/${d}.png`, clip: { x: 0, y: 0, width: w, height: h }, omitBackground: true });
    await page.close();
    console.log(`mockups: baked ${d}.png (${w}x${h})`);
  }
  await browser.close();
}
