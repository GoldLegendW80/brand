// Brand-agnostic mockup factory. Each device is a pure function of the brand (resolveBrand) + sample
// copy, returning { w, h, html } — a self-contained, fixed-size page so a screenshot clip == the device.
// Device-frame geometry is universal; palette/fonts/sample-copy are injected. Consumed by mockups.mjs.
// Physical/print devices (business-card, poster, sticker-sheet) also take the kit `dir` to read on-disk
// SVGs (the sticker-sheet inlines assets/stickers/*.svg) — read-only, no network, render-safe.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { rootVars, faceCSS, rgba } from '../_brandcss.mjs';

export const DEVICE_NAMES = ['laptop', 'iphone', 'youtube-banner', 'voice-visualizer', 'captions', 'business-card', 'poster', 'sticker-sheet'];

function head(b, dir, mode, title) {
  return `<!doctype html><meta charset="utf8"><title>${title}</title>
<style>${faceCSS(b, { dir, mode, rel: '../fonts/' })}
:root{${rootVars(b)}}*{box-sizing:border-box;margin:0;padding:0}
html,body{background:transparent;font-family:var(--ft),var(--fm),ui-monospace,monospace;-webkit-font-smoothing:antialiased}</style>`;
}

// `used` = which demo-fallback fields the calling device actually renders. Fallbacks keep a partial
// spec rendering (never crash), but placeholder copy shipping is a G1 craft fail — warn LOUD, once per device.
function sample(b, copy, used) {
  const c = copy || {};
  const demo = { stat: !c.stat, statLabel: !c.statLabel, rows: !(c.rows && c.rows.length), tags: !(c.tags && c.tags.length), kicker: !c.kicker && !b.tagline };
  if ((used || []).some((k) => demo[k])) console.warn('[craft] mockup shipped with placeholder demo copy — author spec.mockups.sampleCopy');
  return {
    appTitle: c.appTitle || b.name,
    kicker: c.kicker || (b.tagline || 'the brand, applied'),
    headline: c.headline || b.tagline || b.name,
    stat: c.stat || '42%',
    statLabel: c.statLabel || 'key metric',
    pill: c.pill || b.pills?.[0]?.label || '', // spec.pills label when resolveBrand exposes it; no label → device drops the pill element
    rows: c.rows && c.rows.length ? c.rows : [
      { label: 'Alpha', value: '42', pct: 100 }, { label: 'Bravo', value: '31', pct: 74 },
      { label: 'Charlie', value: '24', pct: 57 }, { label: 'Delta', value: '11', pct: 26 },
    ],
    tags: c.tags && c.tags.length ? c.tags : ['design', 'system', 'video'],
    sig: c.sig || '',
  };
}

const barList = (s) => s.rows.map((r, i) => `<div class="bar${i === 0 ? ' win' : ''}"><span class="nm">${r.label}</span><span class="tr"><span class="fl" style="width:${r.pct}%"></span></span><span class="vv">${r.value}</span></div>`).join('');

// ---- laptop (1600x1000): aluminium lid + deck, 16:10 screen running the brand app ----
function laptop(b, dir, mode, copy) {
  const s = sample(b, copy, ['statLabel', 'rows', 'kicker']);
  const html = `${head(b, dir, mode, b.name + ' · laptop')}
<style>
  body{width:1600px;height:1000px;display:flex;align-items:center;justify-content:center}
  .lap{width:1380px}
  .lid{background:linear-gradient(180deg,#3a3d40,#26282b);border-radius:26px;padding:16px;box-shadow:0 40px 120px rgba(0,0,0,.5)}
  .screen{background:var(--bg);border-radius:12px;aspect-ratio:16/10;overflow:hidden;position:relative;border:1px solid rgba(255,255,255,.04)}
  .notch{position:absolute;left:50%;top:0;transform:translateX(-50%);width:150px;height:22px;background:#26282b;border-radius:0 0 12px 12px;z-index:3}
  .deck{height:26px;background:linear-gradient(180deg,#c9ccce,#9a9da0);border-radius:0 0 22px 22px;margin:0 -1px;position:relative}
  .deck::after{content:"";position:absolute;left:50%;top:0;transform:translateX(-50%);width:160px;height:9px;background:#7e8184;border-radius:0 0 10px 10px}
  .app{position:absolute;inset:0;padding:54px 58px;display:flex;flex-direction:column;color:var(--fg)}
  .top{display:flex;align-items:center;gap:14px}.mono{font-family:var(--fm)}
  .pa{color:var(--dim);font-size:18px;letter-spacing:.04em}.pa b{color:var(--alert)}
  .pill{margin-left:auto;font-size:14px;letter-spacing:.1em;color:var(--bg);background:var(--acc);padding:5px 13px;border-radius:7px}
  h1{font-family:var(--fd);font-weight:700;font-size:62px;line-height:1.02;letter-spacing:-.01em;margin-top:34px}
  h1 em{font-style:italic;color:var(--focal)}
  .bars{margin-top:34px;display:flex;flex-direction:column;gap:14px;max-width:760px}
  .bar{display:flex;align-items:center;gap:16px;font-size:20px}
  .bar .nm{width:150px;color:var(--dim)}.bar .tr{flex:1;height:16px;background:${rgba(b.fg, .08)};border-radius:8px;overflow:hidden}
  .bar .fl{height:100%;background:var(--data)}.bar.win .fl{background:var(--focal)}.bar .vv{width:64px;text-align:right;font-variant-numeric:tabular-nums}
  .foot{margin-top:auto;color:var(--dim);font-size:16px}
</style>
<div class="lap"><div class="lid"><div class="screen">
  <div class="notch"></div>
  <div class="app">
    <div class="top"><span class="pa">~/ ${s.appTitle} <b>▸</b> ${s.statLabel}</span>${s.pill ? `<span class="pill">${s.pill}</span>` : ''}</div>
    <h1>${s.headline}</h1>
    <div class="bars">${barList(s)}</div>
    <div class="foot mono">${s.kicker}</div>
  </div>
</div></div><div class="deck"></div></div>`;
  return { w: 1600, h: 1000, html };
}

// ---- iphone (760x1540): titanium rail + dynamic island, app with a stat card + list ----
function iphone(b, dir, mode, copy) {
  const s = sample(b, copy, ['stat', 'statLabel', 'rows', 'kicker']);
  const html = `${head(b, dir, mode, b.name + ' · iphone')}
<style>
  body{width:760px;height:1540px;display:flex;align-items:center;justify-content:center}
  .ph{width:460px;height:946px;background:linear-gradient(160deg,#3a3d40,#202225);border-radius:74px;padding:14px;box-shadow:0 40px 120px rgba(0,0,0,.5)}
  .scr{position:relative;width:100%;height:100%;background:var(--bg);border-radius:60px;overflow:hidden;color:var(--fg)}
  .isl{position:absolute;left:50%;top:14px;transform:translateX(-50%);width:118px;height:32px;background:#000;border-radius:18px;z-index:4}
  .status{position:absolute;top:0;left:0;right:0;height:54px;display:flex;align-items:center;justify-content:space-between;padding:18px 30px 0;font-size:15px;color:var(--fg);font-variant-numeric:tabular-nums}
  .app{position:absolute;inset:0;padding:78px 30px 34px;display:flex;flex-direction:column}
  .pa{color:var(--dim);font-size:15px}.pa b{color:var(--alert)}
  .card{margin-top:22px;background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:24px}
  .card .lab{color:var(--dim);font-size:14px;letter-spacing:.08em;text-transform:uppercase}
  .card .big{font-family:var(--fd);font-weight:700;font-size:72px;line-height:1;margin-top:8px;font-variant-numeric:tabular-nums}
  .card .big b{color:var(--focal)}
  .list{margin-top:24px;display:flex;flex-direction:column;gap:14px}
  .row{display:flex;align-items:center;gap:12px;font-size:17px}.row .nm{flex:1;color:var(--fg)}.row .nm s{color:var(--dim);text-decoration:none;font-size:13px;margin-left:8px}
  .row .tr{width:120px;height:10px;background:${rgba(b.fg, .08)};border-radius:5px;overflow:hidden}.row .fl{height:100%;background:var(--data)}.row:first-child .fl{background:var(--focal)}
  .foot{margin-top:auto;color:var(--dim);font-size:14px}
</style>
<div class="ph"><div class="scr">
  <div class="isl"></div>
  <div class="status"><span>9:41</span>${s.pill ? `<span>${s.pill}</span>` : ''}</div>
  <div class="app">
    <div class="pa">~/ ${s.appTitle} <b>▸</b> ${s.statLabel}</div>
    <div class="card"><div class="lab">${s.statLabel}</div><div class="big"><b>${s.stat}</b></div></div>
    <div class="list">${s.rows.map((r, i) => `<div class="row"><span class="nm">${r.label}<s>${r.value}</s></span><span class="tr"><span class="fl" style="width:${r.pct}%"></span></span></div>`).join('')}</div>
    <div class="foot">${s.kicker}</div>
  </div>
</div></div>`;
  return { w: 760, h: 1540, html };
}

// ---- youtube-banner (2560x1440): full-bleed, brand glow + grain, centered safe area ----
function youtubeBanner(b, dir, mode, copy) {
  const s = sample(b, copy, ['tags']);
  // blurred glow orbs on a dark canvas are the stock AI-banner recipe (anti-slop.md) — flat wash is
  // the DEFAULT; orbs only when the spec explicitly opts in (spec.mockups.glowOrbs: true).
  const flatWash = !b.glowOrbs;
  const glowCSS = flatWash
    ? `.wash{position:absolute;inset:0;background:linear-gradient(160deg,${rgba(b.accData, .06)},transparent 55%),linear-gradient(340deg,${rgba(b.acc, .05)},transparent 55%)}`
    : `.glow{position:absolute;border-radius:50%;filter:blur(180px);mix-blend-mode:screen}
  .g1{width:1200px;height:1200px;left:-200px;top:-300px;background:radial-gradient(circle,var(--data),transparent 64%);opacity:.16}
  .g2{width:1000px;height:1000px;right:-160px;bottom:-300px;background:radial-gradient(circle,var(--acc),transparent 64%);opacity:.14}`;
  const html = `${head(b, dir, mode, b.name + ' · youtube banner')}
<style>
  body{width:2560px;height:1440px;background:var(--bg);position:relative;overflow:hidden}
  ${glowCSS}
  .grain{position:absolute;inset:0;opacity:.05;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
  .vig{position:absolute;inset:0;background:radial-gradient(120% 110% at 50% 46%,transparent 52%,rgba(0,0,0,.6))}
  .safe{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:1546px;height:423px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:var(--fg)}
  .kick{font-family:var(--fm);font-size:22px;letter-spacing:.22em;text-transform:uppercase;color:var(--dim)}
  .wm{font-family:var(--fd);font-weight:700;font-size:120px;line-height:1;letter-spacing:-.015em;margin-top:14px}
  .wm b{color:var(--focal)}
  .tag{font-family:var(--fh);font-size:34px;color:var(--acc);margin-top:18px}
  .tags{margin-top:20px;font-family:var(--fm);font-size:20px;color:var(--dim);letter-spacing:.06em}
</style>
${flatWash ? '<div class="wash"></div>' : '<div class="glow g1"></div><div class="glow g2"></div>'}
<div class="safe">
  <div class="kick">~/ ${s.appTitle} · ${s.tags.join(' · ')}</div>
  <div class="wm">${b.name}<b>${b.sig || ''}</b></div>
  <div class="tag">${s.headline}</div>
  <div class="tags">${s.tags.join('  ·  ')}</div>
</div>
<div class="grain"></div><div class="vig"></div>`;
  return { w: 2560, h: 1440, html };
}

// ---- voice-visualizer (1280x420): seeded focal bars (narration meter), deterministic ----
function voiceVisualizer(b, dir, mode, copy) {
  const html = `${head(b, dir, mode, b.name + ' · voice')}
<style>
  body{width:1280px;height:420px;background:var(--bg);display:flex;align-items:center;justify-content:center;gap:6px;padding:0 60px}
  .bar{width:8px;border-radius:4px;background:var(--focal)}
  .lbl{position:absolute;left:60px;bottom:28px;font-family:var(--fm);font-size:16px;color:var(--dim);letter-spacing:.1em}
</style>
<div class="lbl">~/ ${b.name} ▸ narration</div>
<script>
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd=mulberry32(42), N=72, body=document.body, mid=(N-1)/2;
for(let i=0;i<N;i++){const d=document.createElement('div');d.className='bar';
  const center=1-Math.abs(i-mid)/mid;const h=24+center*240+rnd()*90*center;
  d.style.height=h.toFixed(0)+'px';d.style.opacity=(0.45+center*0.55).toFixed(2);body.appendChild(d);}
</script>`;
  return { w: 1280, h: 420, html };
}

// ---- captions (1600x900): karaoke caption spec — active focal, past fg, future dim ----
function captions(b, dir, mode, copy) {
  if (!copy?.caption) console.warn('[craft] captions mockup using the universal default line — author spec.mockups.sampleCopy.caption');
  const words = (copy?.caption || 'one message per scene the number is the hero').split(/\s+/);
  const active = Math.min(5, words.length - 1);
  const html = `${head(b, dir, mode, b.name + ' · captions')}
<style>
  body{width:1600px;height:900px;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:120px;color:var(--fg)}
  .cap{font-family:var(--fm);font-weight:700;font-size:58px;text-align:center;max-width:1200px;line-height:1.3;text-shadow:0 4px 24px rgba(0,0,0,.6)}
  .w{color:var(--dim)}.w.past{color:var(--fg)}.w.act{color:var(--focal);position:relative}
  .w.act::after{content:"";position:absolute;left:0;right:0;bottom:-10px;height:6px;background:var(--focal);border-radius:3px}
  .legend{margin-top:54px;font-family:var(--fm);font-size:18px;color:var(--dim);letter-spacing:.04em}
  .legend b{color:var(--fg)}.legend i{color:var(--focal);font-style:normal}
</style>
<div class="cap">${words.map((w, i) => `<span class="w ${i < active ? 'past' : i === active ? 'act' : ''}">${w}</span>`).join(' ')}</div>
<div class="legend"><b>spoken</b> · <i>active</i> · next · word-synced karaoke (faster-whisper timing)</div>`;
  return { w: 1600, h: 900, html };
}

// ---- business-card (1050x600): front card on a neutral surface — wordmark + name/role/URL in brand
// type, clear space respected. Card is a print artifact: paper-white face, NO gradient wash on the surface. ----
function businessCard(b, dir, mode, copy) {
  const s = sample(b, copy, ['kicker']);
  const c = copy || {};
  const person = c.cardName || 'First Last';
  const role = c.cardRole || (b.tagline ? '' : 'Role · Team');
  const urlText = c.cardUrl || `${b.id}.com`;
  if (!c.cardName && !c.cardRole && !c.cardUrl) console.warn('[craft] business-card using placeholder name/role/url — author spec.mockups.sampleCopy.cardName/cardRole/cardUrl');
  // Ink on the card = brand fg; the face is a neutral card stock (light), so a dark-mode wordmark
  // would vanish — use the wordmark-color logic directly (name in fg-ink, signature glyph in accent).
  const wm = b.wordmark || {};
  const w1 = wm.first || b.name.split(/\s+/)[0] || b.name;
  const w2 = wm.second || b.name.split(/\s+/)[1] || '';
  const html = `${head(b, dir, mode, b.name + ' · business card')}
<style>
  body{width:1050px;height:600px;background:linear-gradient(135deg,#e9eae6,#d5d6d1);display:flex;align-items:center;justify-content:center}
  /* neutral surface = flat stone; the card carries the identity, not the backdrop */
  .card{width:820px;height:472px;background:#faf9f6;border-radius:14px;box-shadow:0 30px 70px rgba(0,0,0,.28),0 2px 0 rgba(0,0,0,.05);position:relative;overflow:hidden;color:#141414}
  /* clear space: mark sits inset one cap-height from every edge (56px pad ≈ wordmark height) */
  .card .inner{position:absolute;inset:56px;display:flex;flex-direction:column}
  .wm{font-family:var(--fd);font-weight:700;font-size:58px;line-height:1;letter-spacing:-.015em}
  .wm b{color:var(--acc)}
  .rail{position:absolute;left:0;top:56px;bottom:56px;width:5px;background:var(--acc);border-radius:3px}
  .who{margin-top:auto}
  .who .nm{font-family:var(--fd);font-weight:500;font-size:26px;letter-spacing:-.01em}
  .who .ro{font-family:var(--fm);font-size:15px;color:#5a5a5a;letter-spacing:.03em;margin-top:5px}
  .who .url{font-family:var(--fm);font-size:15px;color:var(--acc);letter-spacing:.02em;margin-top:14px}
</style>
<div class="card"><div class="rail"></div><div class="inner">
  <div class="wm">${w1}${w2 ? ' ' + w2 : ''}<b>${b.sig || ''}</b></div>
  <div class="who">
    <div class="nm">${person}</div>
    ${role ? `<div class="ro">${role}</div>` : ''}
    <div class="url">${urlText}</div>
  </div>
</div></div>`;
  return { w: 1050, h: 600, html };
}

// ---- poster (800x1131, A-series √2 ratio): one big statement — headline in the display face + one
// accent hit + logo small at base. NO gradient washes (anti-slop.md); the type IS the poster. ----
function poster(b, dir, mode, copy) {
  const s = sample(b, copy, ['headline', 'kicker']);
  // split the headline so ONE word carries the accent hit (the single focal move), never a wash
  const words = s.headline.split(/\s+/);
  const hitIdx = words.length > 1 ? words.length - 1 : 0;
  const headHtml = words.map((w, i) => `<span${i === hitIdx ? ' class="hit"' : ''}>${w}</span>`).join(' ');
  const html = `${head(b, dir, mode, b.name + ' · poster')}
<style>
  body{width:800px;height:1131px;background:var(--bg);color:var(--fg);position:relative;overflow:hidden;display:flex;flex-direction:column;padding:84px 72px}
  .kick{font-family:var(--fm);font-size:19px;letter-spacing:.22em;text-transform:uppercase;color:var(--dim)}
  h1{font-family:var(--fd);font-weight:700;font-size:128px;line-height:.94;letter-spacing:-.02em;margin-top:auto;margin-bottom:auto}
  h1 .hit{color:var(--focal)}
  .rule{height:3px;background:var(--acc);width:120px;margin-top:14px}
  .foot{display:flex;align-items:baseline;justify-content:space-between;font-family:var(--fm);font-size:17px;color:var(--dim);letter-spacing:.04em}
  .foot .wm{font-family:var(--fd);font-weight:700;font-size:26px;color:var(--fg);letter-spacing:-.01em}
  .foot .wm b{color:var(--focal)}
</style>
<div class="kick">${s.kicker}</div>
<div><h1>${headHtml}</h1><div class="rule"></div></div>
<div class="foot"><span class="wm">${b.name}<b>${b.sig || ''}</b></span><span>${b.id}.com</span></div>`;
  return { w: 800, h: 1131, html };
}

// ---- sticker-sheet (1200x900): the kit's actual sticker SVGs arranged as a die-cut sheet. Reads
// dir/assets/stickers/*.svg (like the board does); falls back to palette-swatch tiles if none present. ----
function stickerSheet(b, dir, mode, copy) {
  let svgs = [];
  try {
    const sdir = `${dir}/assets/stickers`;
    if (existsSync(sdir)) svgs = readdirSync(sdir).filter((f) => f.endsWith('.svg')).sort()
      .map((f) => ({ name: f, body: readFileSync(`${sdir}/${f}`, 'utf8') }));
  } catch (e) { console.warn(`[craft] sticker-sheet could not read assets/stickers — ${e.message}`); }
  // die-cut cell: each sticker floats on a white peel-tile with a dashed cut outline
  let cells;
  if (svgs.length) {
    cells = svgs.map((s) => `<div class="cut"><div class="art">${s.body}</div></div>`).join('');
  } else {
    // fallback: tile the palette (never crash on a stickerless kit); loud so it isn't shipped silently
    console.warn('[craft] sticker-sheet found no assets/stickers/*.svg — tiling palette swatches (run brand-kit.mjs first for real stickers)');
    const pal = [['bg', b.bg], ['panel', b.panel], ['fg', b.fg], ['acc', b.acc], ['data', b.accData], ['alert', b.accAlert], ['focal', b.accFocal]];
    cells = pal.map(([role, hex]) => `<div class="cut"><div class="art swatch" style="background:${hex}"><span>${role}</span></div></div>`).join('');
  }
  const html = `${head(b, dir, mode, b.name + ' · sticker sheet')}
<style>
  body{width:1200px;height:900px;background:linear-gradient(135deg,#e9eae6,#d7d8d3);padding:56px 60px;color:var(--fg)}
  .head{display:flex;align-items:baseline;justify-content:space-between;color:#3a3a3a;margin-bottom:26px}
  .head .wm{font-family:var(--fd);font-weight:700;font-size:32px;letter-spacing:-.01em}.head .wm b{color:var(--acc)}
  .head .meta{font-family:var(--fm);font-size:14px;color:#6a6a6a;letter-spacing:.08em;text-transform:uppercase}
  .sheet{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
  /* peel-tile: white die-cut with a dashed kiss-cut border, mark centered with margin */
  .cut{background:#fff;border:2px dashed #b9bab5;border-radius:18px;min-height:150px;display:flex;align-items:center;justify-content:center;padding:20px;box-shadow:0 8px 18px rgba(0,0,0,.12)}
  .cut .art{display:flex;align-items:center;justify-content:center;max-width:100%;max-height:110px}
  .cut .art svg{max-width:150px;max-height:110px;height:auto;width:auto}
  .cut .art.swatch{width:100%;height:96px;border-radius:12px;position:relative}
  .cut .art.swatch span{position:absolute;left:12px;bottom:10px;font-family:var(--fm);font-size:13px;color:#fff;mix-blend-mode:difference;letter-spacing:.06em}
</style>
<div class="head"><span class="wm">${b.name}<b>${b.sig || ''}</b></span><span class="meta">sticker sheet · die-cut</span></div>
<div class="sheet">${cells}</div>`;
  return { w: 1200, h: 900, html };
}

const GEN = { laptop, iphone, 'youtube-banner': youtubeBanner, 'voice-visualizer': voiceVisualizer, captions, 'business-card': businessCard, poster, 'sticker-sheet': stickerSheet };

export function mockup(name, b, dir, mode, copy) {
  const gen = GEN[name];
  if (!gen) throw new Error(`make-brand mockups: unknown device "${name}" (have: ${DEVICE_NAMES.join(', ')})`);
  return gen(b, dir, mode, copy);
}
