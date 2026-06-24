// _bake.mjs — deterministic Chrome rasteriser (PNG) + print-to-PDF for /use-brand deliverables.
// Drives the user's installed Google Chrome via playwright-core (no browser download). CPU raster
// (--disable-gpu, srgb), animations frozen, fonts awaited → repeatable output. Prefer baking a file
// on disk ({file}) so relative asset URLs resolve; {html} strings are fine when fully self-contained.
//
//   screenshot({ file|html, out, width, height, dsf=2, fullPage=false, selector })
//   pdf({ file|html, out, format='A4', landscape=false, margin, headerTemplate, footerTemplate })
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

async function loadChromium() {
  let pw;
  try { pw = await import('playwright-core'); }
  catch { throw new Error("playwright-core not installed — run `npm i -D playwright-core` in the use-brand skill dir (it drives your installed Chrome; no browser download)"); }
  return pw.chromium;
}

async function withPage({ width, height, dsf = 2 }, fn) {
  const chromium = await loadChromium();
  const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu', '--force-color-profile=srgb', '--hide-scrollbars'] });
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dsf, reducedMotion: 'reduce' });
    return await fn(page);
  } finally { await browser.close(); }
}

async function load(page, { file, html }) {
  if (file) await page.goto(pathToFileURL(resolve(file)).href, { waitUntil: 'networkidle' });
  else if (html != null) await page.setContent(html, { waitUntil: 'networkidle' });
  else throw new Error('bake: pass {file} or {html}');
  await page.evaluate(async () => { try { await document.fonts.ready; } catch {} });
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
}

export async function screenshot({ file, html, out, width = 1200, height = 630, dsf = 2, fullPage = false, selector }) {
  return withPage({ width, height, dsf }, async (page) => {
    await load(page, { file, html });
    if (selector) await page.locator(selector).screenshot({ path: out, animations: 'disabled' });
    else await page.screenshot({ path: out, animations: 'disabled', fullPage });
    return out;
  });
}

export async function pdf({ file, html, out, format = 'A4', landscape = false, margin, headerTemplate, footerTemplate }) {
  return withPage({ width: 1280, height: 720, dsf: 2 }, async (page) => {
    await load(page, { file, html });
    await page.emulateMedia({ media: 'print' });
    await page.pdf({
      path: out, format, landscape, printBackground: true,
      margin: margin || { top: '0', right: '0', bottom: '0', left: '0' },
      displayHeaderFooter: !!(headerTemplate || footerTemplate),
      headerTemplate: headerTemplate || '<span></span>', footerTemplate: footerTemplate || '<span></span>',
    });
    return out;
  });
}
