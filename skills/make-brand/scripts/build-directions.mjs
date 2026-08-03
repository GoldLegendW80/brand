// Builds the inspiration board (directions.html) from a directions.json the orchestrator authored.
// One page per direction (a distinct brand world), a Custom composer page, multi-select, and a
// "Send my choices" button that POSTs {selected, custom} to the handoff server (with a copy-paste
// token fallback if no server). Self-contained — no external deps, no network needed.
// Usage: node build-directions.mjs --in directions.json --out directions.html
import { readFileSync, writeFileSync } from 'node:fs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1]]);
  return a;
}, []));
const data = JSON.parse(readFileSync(args.in, 'utf8'));
const dirs = data.directions || [];
if (!dirs.length) { console.error('no directions in ' + args.in); process.exit(1); }

// ---- pre-render anti-slop lint (warn-only, never blocks; fail list: assets/craft/anti-slop.md) ----
const hue = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(String(hex).slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); return d ? ((mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) : 0; };
const BANNED_DISPLAY = ['inter', 'geist', 'spacegrotesk', 'instrumentserif', 'roboto', 'arial']; // normalized: lowercase, spaces/hyphens stripped (same rule as _brandcss.mjs)
const normFont = (s) => String(s || '').replace(/[\s-]+/g, '').toLowerCase();
const BUZZ = /\b(streamlin|empower|supercharg|unleash|world[- ]class|enterprise[- ]grade|seamless|effortless|frictionless|revolutioniz|unlock|elevat|game[- ]chang)\w*|\bfind your\b/gi;
for (const d of dirs) {
  // ANY stop in the violet band — blue(~220°)→purple is exactly the canonical banned pair
  if (Array.isArray(d.gradient) && d.gradient.some((c) => { const h = hue(c); return h >= 240 && h <= 290; }))
    console.warn(`[craft] ${d.id}: gradient ${d.gradient.join(' → ')} has a stop in the indigo/violet band — blue-to-purple is the #1 AI tell`);
  const disp = d.type && d.type.display;
  if (disp && BANNED_DISPLAY.includes(normFont(disp)))
    console.warn(`[craft] ${d.id}: display font "${disp}" is a banned AI default — anti-slop.md`);
  const copy = [d.hero, d.blurb, ...(Array.isArray(d.vibe) ? d.vibe : [])].filter(Boolean).join(' ');
  const hits = [...new Set((copy.match(BUZZ) || []).map((h) => h.toLowerCase()))];
  if (hits.length) console.warn(`[craft] ${d.id}: banned copy tells in vibe/hero/blurb: ${hits.join(', ')} (anti-slop.md)`);
  for (const k of ['codeBreak', 'anchorTrace', 'reference', 'intendedBehavior'])
    if (!d[k]) console.warn(`[craft] ${d.id}: missing rationale field "${k}" — every direction must argue its world (SKILL.md Phase 2.1)`);
}

// ---- H5: directions must EMBODY, not describe — layout archetype + adjective + markLane diversity ----
const LAYOUTS = ['masthead', 'hero', 'literary', 'doc-grid'];   // must match mock()'s branches
const LANES = ['wordmark-only', 'monogram', 'abstract-symbol', 'product-feature', 'container', 'hybrid'];
const norm = (s) => String(s || '').trim().toLowerCase();
// layout archetype: absent → cards render as one recolored template (the H5 tell)
for (const d of dirs) {
  if (!d.layout)
    console.warn(`[craft] ${d.id}: direction lacks layout archetype — cards render as one recolored template (upgrade-plan H5)`);
  else if (!LAYOUTS.includes(norm(d.layout)))
    console.warn(`[craft] ${d.id}: unknown layout "${d.layout}" — expected ${LAYOUTS.join(' | ')} (falls back to hero)`);
}
// adjective audit: any two directions sharing ≥2 vibe adjectives aren't far enough apart
for (let i = 0; i < dirs.length; i++) for (let j = i + 1; j < dirs.length; j++) {
  const a = new Set((Array.isArray(dirs[i].vibe) ? dirs[i].vibe : []).map(norm));
  const shared = (Array.isArray(dirs[j].vibe) ? dirs[j].vibe : []).map(norm).filter((v) => v && a.has(v));
  const uniq = [...new Set(shared)];
  if (uniq.length >= 2)
    console.warn(`[craft] ${dirs[i].id} and ${dirs[j].id} share adjectives [${uniq.join(', ')}] — push the directions apart`);
}
// markLane diversity: the mark strategy must differ per direction, and be declared
for (const d of dirs) {
  if (!d.markLane) console.warn(`[craft] ${d.id}: missing markLane — declare the mark strategy (${LANES.join(' | ')}) so directions don't converge on one lockup (upgrade-plan H5)`);
  else if (!LANES.includes(norm(d.markLane))) console.warn(`[craft] ${d.id}: unknown markLane "${d.markLane}" — expected ${LANES.join(' | ')}`);
}
for (let i = 0; i < dirs.length; i++) for (let j = i + 1; j < dirs.length; j++) {
  if (dirs[i].markLane && dirs[j].markLane && norm(dirs[i].markLane) === norm(dirs[j].markLane))
    console.warn(`[craft] ${dirs[i].id} and ${dirs[j].id} share markLane "${norm(dirs[i].markLane)}" — lane diversity required across directions (upgrade-plan H5)`);
}

const html = `<!doctype html><html lang="en"><head><meta charset="utf8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${(data.brand || 'Brand')} — pick a direction</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0b0b0e;color:#e9eaee;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif}
.nav{position:sticky;top:0;z-index:20;display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:14px 20px;background:rgba(11,11,14,.92);backdrop-filter:blur(8px);border-bottom:1px solid rgba(255,255,255,.08)}
.nav .title{font-weight:700;margin-right:14px;font-size:15px}
.nav button{background:#17171c;color:#aeb2bb;border:1px solid rgba(255,255,255,.08);border-radius:999px;padding:7px 14px;font-size:13px;cursor:pointer}
.nav button.on{background:#fff;color:#0b0b0e;border-color:#fff}
.nav button.sel{box-shadow:inset 0 0 0 2px #8b8f98}
.page{display:none;min-height:calc(100vh - 130px);padding:40px 6vw 120px}
.page.show{display:block}
.dirhead{display:flex;align-items:baseline;gap:16px;flex-wrap:wrap}
.dirhead h1{font-size:40px;font-weight:800;letter-spacing:-1px}
.dirhead .blurb{color:#9a9fab;font-size:15px;max-width:560px}
.grid{display:grid;grid-template-columns:360px 1fr;gap:34px;margin-top:30px;align-items:start}
@media(max-width:840px){.grid{grid-template-columns:1fr}}
.mock{aspect-ratio:9/16;border-radius:20px;overflow:hidden;position:relative;border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 80px rgba(0,0,0,.5)}
.mock .ov{position:absolute;inset:0;display:flex;flex-direction:column;padding:30px}
.mock .kick{font-family:ui-monospace,monospace;font-size:13px;letter-spacing:2px;text-transform:uppercase;opacity:.7}
.mock h2{font-weight:900;font-size:46px;line-height:1.0;letter-spacing:-1.5px;margin-top:auto}
.mock .car{display:inline-block;width:14px;height:38px;border-radius:3px;transform:translateY(6px);margin-left:4px}
.mock .chip{align-self:flex-start;margin-top:18px;font-family:ui-monospace,monospace;font-size:13px;font-weight:700;padding:6px 14px;border-radius:999px}
/* H5 layout archetypes — CSS-only structural differences on the shared mock (no new assets) */
.mock.hero{text-align:center}.mock.hero .ov{align-items:center}.mock.hero .kick{margin:0 auto}.mock.hero h2{text-align:center}
.mock.masthead .ov{padding:0}
.mock.masthead .rule{height:3px;background:currentColor;opacity:.9;margin:26px 26px 0}
.mock.masthead .kick{margin:14px 26px 0}
.mock.masthead h2{font-size:72px;line-height:.9;letter-spacing:-2.5px;margin:auto 22px 26px;text-transform:uppercase}
.mock.masthead .chip{margin:0 26px 30px}
.mock.literary .ov{align-items:center;text-align:center;padding:40px 34px}
.mock.literary .lede{font-style:italic;font-size:19px;line-height:1.5;max-width:82%;margin:auto auto 22px;opacity:.9}
.mock.literary h2{font-size:34px;line-height:1.1;letter-spacing:-.5px;margin:0 auto;text-align:center}
.mock.literary .chip{align-self:center;margin-top:22px}
.mock.doc-grid .ov{padding:30px}
.mock.doc-grid .ruleset{position:absolute;inset:0;pointer-events:none;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 47px,currentColor 47px,currentColor 48px);opacity:.12}
.mock.doc-grid .kick,.mock.doc-grid h2{text-align:left;position:relative}
.mock.doc-grid h2{font-size:40px;letter-spacing:-1px}
.panel{display:flex;flex-direction:column;gap:24px}
.sw{display:flex;gap:10px;flex-wrap:wrap}
.sw .c{width:88px}.sw .c .b{height:54px;border-radius:10px;border:1px solid rgba(255,255,255,.12)}
.sw .c .n{font-family:ui-monospace,monospace;font-size:11px;color:#9a9fab;margin-top:6px}
.gradbar{height:46px;border-radius:10px}
.spec .d{font-weight:800;font-size:34px;letter-spacing:-1px}
.spec .m{font-family:ui-monospace,monospace;font-size:16px;color:#9a9fab;margin-top:6px}
.meta{font-family:ui-monospace,monospace;font-size:13px;color:#9a9fab;line-height:1.7}
.selbtn{appearance:none;cursor:pointer;border:1px solid rgba(255,255,255,.16);background:#15151a;color:#e9eaee;border-radius:12px;padding:14px 18px;font-size:15px;font-weight:600;display:flex;align-items:center;gap:10px;width:fit-content}
.selbtn.on{background:linear-gradient(135deg,#8b8f98,#6b7280);color:#fff;border-color:transparent}
.selbtn .dot{width:16px;height:16px;border-radius:50%;border:2px solid currentColor}
.selbtn.on .dot{background:#fff;border-color:#fff}
/* custom composer */
.compose{display:grid;grid-template-columns:300px 1fr;gap:34px}
@media(max-width:840px){.compose{grid-template-columns:1fr}}
.ctrls{display:flex;flex-direction:column;gap:16px}
.ctrls label{font-size:13px;color:#9a9fab;display:flex;flex-direction:column;gap:6px}
.ctrls input,.ctrls select{background:#15151a;border:1px solid rgba(255,255,255,.12);color:#e9eaee;border-radius:8px;padding:8px;font-size:14px}
.ctrls input[type=color]{height:38px;padding:2px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
/* footer */
.foot{position:fixed;bottom:0;left:0;right:0;z-index:30;display:flex;align-items:center;gap:16px;padding:14px 20px;background:rgba(11,11,14,.95);border-top:1px solid rgba(255,255,255,.1);backdrop-filter:blur(8px)}
.foot .count{color:#9a9fab;font-size:14px}
.foot .send{margin-left:auto;background:linear-gradient(135deg,#8b8f98,#6b7280);color:#fff;border:0;border-radius:12px;padding:13px 26px;font-size:15px;font-weight:700;cursor:pointer}
.foot .send:disabled{opacity:.4;cursor:not-allowed}
.overlay{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;background:rgba(5,5,7,.86);backdrop-filter:blur(6px);padding:24px}
.overlay.show{display:flex}
.card2{max-width:560px;background:#15151a;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:30px;text-align:center}
.card2 h3{font-size:24px;margin-bottom:10px}
.card2 p{color:#9a9fab;font-size:15px;line-height:1.6}
.card2 textarea{width:100%;height:120px;margin-top:16px;background:#0b0b0e;border:1px solid rgba(255,255,255,.12);color:#9db8ff;border-radius:10px;padding:12px;font-family:ui-monospace,monospace;font-size:12px}
.card2 .copy{margin-top:12px;background:#fff;color:#0b0b0e;border:0;border-radius:10px;padding:10px 20px;font-weight:700;cursor:pointer}
</style></head><body>
<div class="nav"><span class="title">${(data.brand || 'Brand')} — pick a direction</span><span id="tabs"></span></div>
<div id="pages"></div>
<div class="foot"><span class="count" id="count">0 selected</span>
  <button class="send" id="send" disabled>Send my choices</button></div>
<div class="overlay" id="overlay"><div class="card2" id="ocard"></div></div>
<script id="data" type="application/json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>
const DATA = JSON.parse(document.getElementById('data').textContent);
const DIRS = DATA.directions;
const selected = new Set();
let custom = null;            // populated when the user touches the composer
let customEnabled = false;
const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const lum = (hex) => { const c = hex.replace('#',''); const r=parseInt(c.slice(0,2),16),g=parseInt(c.slice(2,4),16),b=parseInt(c.slice(4,6),16); return (0.299*r+0.587*g+0.114*b)/255; };

const LAYOUTS = ['masthead','hero','literary','doc-grid'];   // must match build-time LAYOUTS + the .mock.<layout> CSS
function mock(d) {
  const grad = 'linear-gradient(135deg,' + (d.gradient ? d.gradient.join(',') : (d.palette.accent + ',' + d.palette.accent)) + ')';
  const onDark = lum(d.palette.bg) < 0.5;
  const hero = d.hero || DATA.brand || 'your brand';
  const words = hero.split(' ');
  // accent word honors the direction's accentMode: gradient-clipped text ONLY for real gradient directions
  const accStyle = (d.accentMode==='rationed-solids' || !d.gradient)
    ? 'color:'+d.palette.accent
    : 'background:'+grad+';-webkit-background-clip:text;background-clip:text;color:transparent';
  const heroHtml = words.map((w,i)=> i===words.length-1 ? '<span style="'+accStyle+'">'+w+'</span>' : w).join(' ');
  const disp = 'font-family:'+dispStack(d), mon = 'font-family:'+monStack(d);
  const kick = '<div class="kick" style="'+mon+'">'+(d.vibe?d.vibe.join(' · '):'')+'</div>';
  const chip = '<span class="chip" style="background:'+grad+';color:'+(onDark?'#08080A':'#fff')+'">'+(d.motif||'signature')+'</span>';
  const h2 = (extra) => '<h2 style="'+disp+'">'+heroHtml+(extra||'')+'</h2>';
  const car = '<span class="car" style="background:'+grad+'"></span>';
  // H5 layout archetype: each direction embodies its code-break as structure, not one recolored template.
  let layout = (d.layout||'').trim().toLowerCase();
  if (!layout) { console.warn('[craft] '+(d.id||'?')+': direction lacks layout archetype — cards render as one recolored template (upgrade-plan H5)'); layout = 'hero'; }
  else if (!LAYOUTS.includes(layout)) { console.warn('[craft] '+(d.id||'?')+': unknown layout "'+d.layout+'" — falling back to hero'); layout = 'hero'; }
  const shell = (inner) => '<div class="mock '+layout+'" style="background:'+d.palette.bg+';color:'+d.palette.fg+'">'+inner+'</div>';
  if (layout === 'masthead')   // magazine cover: full-width top rule + huge condensed uppercase title
    return shell('<div class="ov"><div class="rule" style="background:'+grad+'"></div>'+kick+h2(car)+chip+'</div>');
  if (layout === 'literary')   // generous whitespace, italic serif-styled lede, smaller centered title
    return shell('<div class="ov"><div class="lede" style="'+disp+'">'+(d.lede||d.blurb||d.vibe&&d.vibe.join(', ')||'')+'</div>'+h2()+chip+'</div>');
  if (layout === 'doc-grid')   // left-aligned title over a thin ruled grid backdrop
    return shell('<div class="ruleset"></div><div class="ov">'+kick+h2(car)+chip+'</div>');
  return shell('<div class="ov">'+kick+h2(car)+chip+'</div>');   // hero (default): centered treatment
}
function dispStack(d){ return "'"+(d.type&&d.type.display||'system-ui')+"',system-ui,sans-serif"; }
function monStack(d){ return "'"+(d.type&&d.type.mono||'ui-monospace')+"',ui-monospace,monospace"; }

function renderDir(d, idx) {
  const grad = 'linear-gradient(135deg,' + (d.gradient ? d.gradient.join(',') : (d.palette.accent+','+d.palette.accent)) + ')';
  const swatches = Object.entries(d.palette).map(([k,v]) => '<div class="c"><div class="b" style="background:'+v+'"></div><div class="n">'+k+' '+v+'</div></div>').join('');
  const page = $('<div class="page" data-id="'+d.id+'"></div>');
  page.innerHTML =
    '<div class="dirhead"><h1>'+d.name+'</h1><div class="blurb">'+(d.blurb||'')+'</div></div>'
    + '<div class="grid"><div>'+mock(d)+'</div>'
    + '<div class="panel">'
    +   '<div><div class="meta" style="margin-bottom:8px">PALETTE + GRADIENT</div><div class="gradbar" style="background:'+grad+'"></div><div class="sw" style="margin-top:12px">'+swatches+'</div></div>'
    +   '<div class="spec"><div class="meta">TYPE</div><div class="d" style="font-family:'+dispStack(d)+'">'+(d.type&&d.type.display||'Display')+' — headline</div><div class="m" style="font-family:'+monStack(d)+'">'+(d.type&&d.type.mono||'Mono')+' — code · paths · 1.85 ▍</div></div>'
    +   '<div><div class="meta">SIGNATURE / MOTION</div><div class="meta" style="color:#cfd3d9">motif: '+(d.motif||'—')+' · motion: '+(d.motion||'—')+'</div></div>'
    +   '<div><div class="meta">LAYOUT / MARK</div><div class="meta" style="color:#cfd3d9">layout: '+(d.layout||'hero (default)')+' · mark lane: '+(d.markLane||'—')+'</div></div>'
    +   '<div><div class="meta">WHY THIS WORLD</div><div class="meta" style="color:#cfd3d9;text-transform:none;letter-spacing:0">'
    +     'breaks: '+(d.codeBreak||'—')+'<br>anchor: '+(d.anchorTrace||'—')+'<br>ref: '+(d.reference||'—')+'<br>enables: '+(d.intendedBehavior||'—')+'</div></div>'
    +   '<button class="selbtn" data-id="'+d.id+'"><span class="dot"></span><span class="t">Select this direction</span></button>'
    + '</div></div>';
  page.querySelector('.selbtn').onclick = (e) => toggle(d.id, e.currentTarget);
  return page;
}

function renderCustom() {
  const page = $('<div class="page" id="page-custom"></div>');
  page.innerHTML =
    '<div class="dirhead"><h1>Custom</h1><div class="blurb">Compose your own starting point. Touching anything here adds a “custom” direction to your choices.</div></div>'
    + '<div class="compose"><div class="ctrls">'
    +   '<label>Background<input type="color" id="c-bg" value="#08080A"></label>'
    +   '<label>Foreground (text)<input type="color" id="c-fg" value="#F5F6F8"></label>'
    +   '<div class="row2"><label>Gradient start<input type="color" id="c-g1" value="#8b8f98"></label><label>Gradient end<input type="color" id="c-g2" value="#6b7280"></label></div>'
    +   '<label>Display type<select id="c-disp"><option>Fraunces</option><option>Bricolage Grotesque</option><option>Clash Display</option><option>General Sans</option><option>Sentient</option><option>IBM Plex Sans</option></select></label>'
    +   '<label>…or any Fontsource family<input type="text" id="c-disp-free" placeholder="e.g. Instrument Sans, Newsreader"></label>'
    +   '<label>Mono type<select id="c-mono"><option>IBM Plex Mono</option><option>JetBrains Mono</option><option>Space Mono</option><option>Geist Mono</option></select></label>'
    +   '<label>Background motif<select id="c-motif"><option value="" selected disabled>choose a motif…</option><option>night-sky</option><option>grid</option><option>dots</option><option>blob-drift</option><option>none</option></select></label>'
    +   '<label>Hero line<input type="text" id="c-hero" value="'+(DATA.brand||'your brand')+'"></label>'
    + '</div><div id="custom-preview"></div></div>';
  page.querySelectorAll('input,select').forEach(el => el.addEventListener('input', updateCustom));
  setTimeout(previewCustom, 0);  // draw the preview on load WITHOUT selecting
  return page;
}
function readCustom() {
  const v = (id) => document.getElementById(id).value;
  return { id:'custom', name:'Custom', palette:{ bg:v('c-bg'), fg:v('c-fg'), accent:v('c-g1') },
    gradient:[v('c-g1'),v('c-g2')], type:{ display:v('c-disp-free').trim()||v('c-disp'), mono:v('c-mono') },
    motif:v('c-motif'), motion:'custom', hero:v('c-hero'), vibe:['custom'], layout:'hero' };
}
function previewCustom() { document.getElementById('custom-preview').innerHTML = mock(readCustom()); }
function updateCustom() {           // fires only when the user edits a control
  customEnabled = true; custom = readCustom();
  previewCustom();
  selected.add('custom'); syncSel();  // a touched custom counts as a choice
}

function toggle(id, btn) {
  if (selected.has(id)) { selected.delete(id); btn && btn.classList.remove('on'); btn && (btn.querySelector('.t').textContent='Select this direction'); }
  else { selected.add(id); btn && btn.classList.add('on'); btn && (btn.querySelector('.t').textContent='Selected ✓'); }
  syncSel();
}
function syncSel() {
  document.getElementById('count').textContent = selected.size + ' selected';
  document.getElementById('send').disabled = selected.size === 0;
  document.querySelectorAll('.nav [data-tab]').forEach(t => t.classList.toggle('sel', selected.has(t.dataset.tab)));
}

// build tabs + pages
const tabs = document.getElementById('tabs'), pages = document.getElementById('pages');
DIRS.forEach((d, i) => {
  const b = $('<button data-tab="'+d.id+'">'+d.name+'</button>'); b.onclick = () => show(d.id, b); tabs.appendChild(b);
  pages.appendChild(renderDir(d, i));
});
const cb = $('<button data-tab="custom">＋ Custom</button>'); cb.onclick = () => show('custom', cb); tabs.appendChild(cb);
pages.appendChild(renderCustom());
function show(id, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('show'));
  (id==='custom'?document.getElementById('page-custom'):document.querySelector('.page[data-id="'+id+'"]')).classList.add('show');
  document.querySelectorAll('.nav [data-tab]').forEach(t => t.classList.toggle('on', t.dataset.tab===id));
}
show(DIRS[0].id, tabs.firstChild);

// SEND
document.getElementById('send').onclick = async () => {
  const payload = { selected: [...selected].filter(x => x!=='custom'), custom: (customEnabled && selected.has('custom')) ? custom : null };
  try {
    const r = await fetch('/choices', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    if (!r.ok) throw new Error('bad status');
    sent('<h3>✓ Choices sent</h3><p>Return to Claude Code — it has your selection and will generate the brand.</p>');
  } catch (e) {
    // fallback: no server reachable → show a token to paste back
    const token = JSON.stringify(payload);
    sent('<h3>Copy your choices</h3><p>No local server detected. Copy this and paste it back into Claude Code:</p>'
      + '<textarea readonly>'+token.replace(/</g,'\\u003c')+'</textarea><button class="copy" id="cp">Copy</button>');
    setTimeout(() => { const c=document.getElementById('cp'); if(c) c.onclick=()=>{navigator.clipboard.writeText(token); c.textContent='Copied ✓';}; }, 0);
  }
};
function sent(html){ document.getElementById('ocard').innerHTML = html; document.getElementById('overlay').classList.add('show'); }
</script></body></html>`;

writeFileSync(args.out, html);
console.log('wrote ' + args.out + ' (' + dirs.length + ' directions + custom)');
