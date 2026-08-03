// Generic brand-board + brand-sheet generator. Emits FOUR files from brand.spec.json + the on-disk kit:
//   brand-board.html / .standalone.html  — full asset showcase
//   brand-sheet.html / .standalone.html   — condensed one-page spec
// Regular files reference assets by path; standalone inline fonts + SVGs + PNGs as data URIs.
// Fully spec-driven (palette/fonts/devices/backgrounds/mockups/don'ts) — no hardcoded brand values.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { rootVars, faceCSS } from '../_brandcss.mjs';

const CSS = `*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--fg);font-family:var(--fm),ui-monospace,monospace;-webkit-font-smoothing:antialiased}
.wrap{max-width:1120px;margin:0 auto;padding:56px 28px 110px}
.microlabel{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--dim)}.microlabel .r{color:var(--alert)}
h1{font-family:var(--fd),serif;font-weight:700;font-size:clamp(46px,8vw,104px);line-height:.92;letter-spacing:-.015em;margin:10px 0 0}
h1 b{color:var(--focal)}
.scrawl{font-family:var(--fh),cursive;font-size:30px;color:var(--acc);transform:rotate(-3deg);display:inline-block;margin-top:14px}
.lead{font-family:var(--fd),serif;font-size:21px;font-style:italic;color:var(--fg);opacity:.82;margin-top:8px;max-width:62ch}
.lbl{font-family:var(--fd),serif;font-weight:500;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--dim);margin:54px 0 16px;border-bottom:1px solid var(--line);padding-bottom:10px}
.panel{border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.022),transparent)}
.note{font-size:12.5px;color:var(--dim);margin-top:12px;line-height:1.6}
.pal{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}@media(max-width:760px){.pal{grid-template-columns:repeat(2,1fr)}}
.sw{border:1px solid var(--line);border-radius:14px;overflow:hidden}.sw .chip{height:84px}.sw .meta{padding:12px 14px}
.sw .hex{font-size:13px;color:var(--fg)}.sw .role{font-size:11px;color:var(--dim);margin-top:3px}
.logos{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}@media(max-width:780px){.logos{grid-template-columns:1fr 1fr}}
.lcell{border:1px solid var(--line);border-radius:14px;background:var(--bg2);min-height:128px;display:flex;align-items:center;justify-content:center;padding:22px;position:relative}
.lcell.light{background:var(--fg)}.lcell.mid{background:#1a1820}.lcell img{max-width:100%;max-height:84px}
.lcell .cap{position:absolute;bottom:8px;left:12px;font:11px var(--fm),monospace;color:var(--dim)}.lcell.light .cap{color:#5b5b5b}
.type{display:grid;gap:14px}.tcard{padding:26px 28px}.tcard .tlab{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--data);margin-bottom:14px}
.d-big{font-family:var(--fd),serif;font-weight:700;font-size:clamp(34px,5.4vw,60px);line-height:1;letter-spacing:-.01em}
.d-it{font-family:var(--fd),serif;font-style:italic;font-size:24px;color:var(--fg);opacity:.85;margin-top:10px}
.d-glyph{font-family:var(--fd),serif;font-size:22px;color:var(--dim);margin-top:12px;letter-spacing:.05em}
.jb{font-size:14px;line-height:1.8;font-family:var(--fm)}.jb .p{color:var(--dim)}.jb .k{color:var(--data)}.jb .v{color:var(--focal)}.jb .r{color:var(--alert)}
.dev{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}@media(max-width:760px){.dev{grid-template-columns:1fr}}
.dcard{padding:22px 24px;min-height:120px}.dcard .tag{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--focal)}
.dcard .nm{font-family:var(--fd),serif;font-size:22px;margin-top:10px}.dcard .ro{font-size:12.5px;color:var(--dim);margin-top:6px}
.bgs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}@media(max-width:780px){.bgs{grid-template-columns:1fr 1fr}}
.bgs figure{border:1px solid var(--line);border-radius:12px;overflow:hidden}.bgwrap{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:var(--bg)}
.bgwrap img{width:100%;height:100%;object-fit:cover;display:block}.bgs figcaption{font:11px var(--fm),monospace;color:var(--dim);padding:8px 10px;display:flex;justify-content:space-between}.bgs .dyn{color:var(--data)}
.applied{width:300px;aspect-ratio:9/16;border-radius:18px;overflow:hidden;position:relative;border:1px solid var(--line);background:var(--bg) center/cover}
.applied .ov{position:absolute;inset:0;display:flex;flex-direction:column;padding:22px}
.applied .top{display:flex;align-items:center;gap:10px}.applied .top img.m{width:38px;height:38px}.applied .top .chip{margin-left:auto}
.applied h2{font-family:var(--fd),serif;font-weight:700;font-size:34px;line-height:1.04;letter-spacing:-.01em;margin-top:42px}.applied h2 em{font-style:italic;color:var(--focal)}
.applied .foot{margin-top:auto;color:var(--dim);font:500 13px var(--fm),monospace}
.chip{display:inline-block;font-size:10.5px;letter-spacing:.12em;color:var(--bg);background:var(--acc);padding:3px 9px;border-radius:5px}
.mk{display:grid;grid-template-columns:1fr 300px;gap:28px;align-items:center;margin-bottom:16px}.mk img{width:100%;display:block}
.stk{display:flex;flex-wrap:wrap;gap:14px;align-items:center}.stk img{height:30px}.stk .ic{height:52px}
.donts{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}@media(max-width:760px){.donts{grid-template-columns:1fr}}
.dont{padding:14px 16px;font-size:13px;color:var(--fg);opacity:.85;display:flex;gap:10px;align-items:baseline}.dont .x{color:var(--alert);font-weight:700}
.logodont{display:grid;grid-template-columns:2fr 1fr;gap:16px;align-items:stretch}@media(max-width:780px){.logodont{grid-template-columns:1fr}}
.logodont figure{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--bg2)}.logodont .misuse{width:100%;display:block}
.logodont figcaption{font:11px var(--fm),monospace;color:var(--dim);padding:8px 12px}
.clearspace{border:1px solid var(--line);border-radius:14px;background:var(--bg2);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:22px;gap:12px}
/* clear-space: dashed box padded by exactly one monogram-height (the --mh var) on every side */
.clearspace .cs{--mh:56px;padding:var(--mh);border:2px dashed var(--acc);border-radius:10px;display:flex;align-items:center;justify-content:center}
.clearspace .cs img{height:var(--mh);width:auto;display:block}
.clearspace .cscap{font:11px var(--fm),monospace;color:var(--dim);text-align:center}
footer{margin-top:54px;font-size:11px;color:var(--dim);line-height:1.7}footer b{color:var(--fg)}`;

export function writeBoards({ spec, dir, brand }) {
  const b = brand;
  const A = dir + '/assets';
  const b64 = (rel) => readFileSync(`${dir}/${rel}`).toString('base64');
  const mkA = (mode) => (rel) => {
    if (mode !== 'standalone') return './' + rel;
    if (!existsSync(`${dir}/${rel}`)) return '';
    const mime = rel.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
    return `data:${mime};base64,${b64(rel)}`;
  };
  const has = (rel) => existsSync(`${dir}/${rel}`);

  // palette swatches
  const palRows = [['bg', b.bg, 'canvas'], ['panel', b.panel, 'panels'], ['fg', b.fg, 'text'], ['dim', b.dim, 'metadata']]
    .concat((spec.palette?.accents || []).map((a) => [a.role, a.hex, `${a.role} accent`]));
  const paletteBlock = () => `<div class="pal">${palRows.map(([role, hex]) =>
    `<div class="sw"><div class="chip" style="background:${hex}"></div><div class="meta"><div class="hex">${hex}</div><div class="role">${role}</div></div></div>`).join('')}</div>
    <div class="note">${b.fg} + ${b.bg} carry most of every frame; accents are role-locked. One focal use per frame; never animate a gradient fill.</div>`;

  // typography specimen (placeholder copy on a shipped board is a G1 leak — warn loudly, still render)
  if (!b.tagline) console.warn('[craft] placeholder copy shipped to board — author spec.tagline');
  const typeBlock = () => `<div class="type">
    <div class="panel tcard"><div class="tlab">${b.fd} — display</div>
      <div class="d-big">${spec.name || b.id}</div>
      <div class="d-it">${b.tagline || 'the brand voice, in one line'}</div>
      <div class="d-glyph">Aa Gg Qq Rr &nbsp;·&nbsp; 0123456789 &nbsp;·&nbsp; ? ! % &amp;</div>
    </div>
    <div class="dev">
      ${b.fh && b.handFile ? `<div class="panel tcard"><div class="tlab">${b.fh} — hand accent</div><div class="scrawl" style="margin:0">${b.tagline || 'the human mark'}</div><div class="note">Circles/underlines the one key thing. Sparing.</div></div>` : ''}
      <div class="panel tcard"><div class="tlab">${b.fm} — mono / code / numerals</div>
        <div class="jb"><span class="p">$</span> ${b.id} deploy<br><span class="k">metric</span> = <span class="v">42%</span> <span class="p"># tabular-nums</span></div>
        <div class="note">Numbers are heroes — tabular-nums, one focal digit.</div>
      </div>
    </div>
  </div>`;

  // signature devices (3–5 required — CRAFT.md rubric #4; empty spec ships a visible warning, not a quiet note)
  const ds = spec.signatureDevices || [];
  if (!ds.length) console.warn('[craft] signatureDevices[] empty — 3-5 signature devices required in brand.spec.json');
  else if (ds.length < 3) console.warn(`[craft] only ${ds.length} signature device(s) — CRAFT rubric #4 requires 3-5 across distinct modalities`);
  const devicesBlock = () => {
    if (!ds.length) return `<div class="panel dont" style="border-color:var(--alert)"><span class="x">✕</span><span>3-5 signature devices required — author signatureDevices[] in brand.spec.json</span></div>`;
    return `<div class="dev">${ds.map((d, i) => `<div class="panel dcard"><div class="tag">${i + 1} · ${d.role || 'device'}</div><div class="nm">${d.name}</div><div class="ro">${d.visualForm || ''}${d.deployRule ? ' — ' + d.deployRule : ''}</div></div>`).join('')}</div>`;
  };

  // logos (only those present; gradient wordmark cell only when accentMode is 'gradient' — rationed-solids brands get no gradient slot)
  const LOGOS = [
    ['wordmark-white', 'wordmark (dark bg)', ''], ['wordmark-dark', 'wordmark (light bg)', 'light'], ['wordmark-gradient', 'wordmark · accent', ''],
    ['monogram', 'monogram', ''], ['monogram-solid', 'monogram-solid', ''], ['monogram-white', 'monogram-white', 'mid'],
    ['lockup-horizontal', 'lockup-horizontal', ''], ['lockup-stacked', 'lockup-stacked', ''],
  ];
  const logosBlock = (A2) => `<div class="logos">${LOGOS.filter(([f]) => (f !== 'wordmark-gradient' || b.accentMode === 'gradient') && has(`assets/logos/${f}.svg`)).map(([f, cap, cls], i) =>
    `<div class="lcell ${cls}"${f === 'lockup-horizontal' ? ' style="grid-column:span 2"' : ''}><img src="${A2('assets/logos/' + f + '.svg')}"><span class="cap">${cap}</span></div>`).join('')}</div>`;

  // logo don'ts plate (misuse.svg from brand-kit) + clear-space diagram (dashed box = 1x monogram height)
  const logoDontBlock = (A2) => {
    const hasMisuse = has('assets/logos/misuse.svg'), hasMono = has('assets/logos/monogram.svg');
    if (!hasMisuse && !hasMono) return '';
    const clearRule = spec.logo?.clearSpace || '1x monogram height';
    return `<div class="logodont">
      ${hasMisuse ? `<figure><img class="misuse" src="${A2('assets/logos/misuse.svg')}"><figcaption>never — stretch · rotate · recolor · shadow · busy background</figcaption></figure>` : '<div></div>'}
      ${hasMono ? `<div class="clearspace"><div class="cs"><img src="${A2('assets/logos/monogram.svg')}"></div><div class="cscap">clear space = ${clearRule}, all sides</div></div>` : ''}
    </div>`;
  };

  // backgrounds (baked PNGs)
  const fams = (spec.background?.families || []).map((f) => (typeof f === 'string' ? `bg-${f}` : f.name));
  const bgBlock = (A2) => {
    const cells = fams.filter((n) => has(`assets/patterns/${n}.png`)).map((n) =>
      `<figure><div class="bgwrap"><img src="${A2('assets/patterns/' + n + '.png')}"></div><figcaption><span>${n}</span><span class="dyn">+ .dynamic</span></figcaption></figure>`);
    return cells.length ? `<div class="bgs">${cells.join('')}</div>` : '';
  };

  // applied 9:16
  const portrait = fams.map((n) => `assets/patterns/${n}-portrait.png`).find((p) => has(p)) || fams.map((n) => `assets/patterns/${n}.png`).find((p) => has(p));
  const appliedBlock = (A2) => `<div class="applied" style="${portrait ? `background-image:url(${A2(portrait)})` : ''}">
    <div class="ov"><div class="top">${has('assets/logos/monogram.svg') ? `<img class="m" src="${A2('assets/logos/monogram.svg')}">` : ''}${spec.pills?.[0]?.label ? `<span class="chip">${spec.pills[0].label}</span>` : ''}</div>
    <h2>${b.tagline || b.name}</h2>
    <div class="foot">applied · ${b.name}</div></div></div>`;

  // mockups
  const mks = (spec.mockups?.devices || []).filter((d) => has(`assets/mockups/${d}.png`));
  const mockBlock = (A2) => {
    if (!mks.length) return '';
    const big = mks.filter((d) => d !== 'iphone');
    const phone = mks.includes('iphone') ? `<img src="${A2('assets/mockups/iphone.png')}">` : '';
    const wide = big.map((d) => `<img src="${A2('assets/mockups/' + d + '.png')}" style="width:100%;display:block;margin-bottom:10px">`).join('');
    return `${phone ? `<div class="mk"><img src="${A2('assets/mockups/' + (big[0] || 'iphone') + '.png')}">${phone}</div>` : ''}${wide}`;
  };

  // stickers present
  const stickerFiles = has('assets/stickers') ? readdirSync(`${A}/stickers`).filter((f) => f.endsWith('.svg')) : [];
  const icons = stickerFiles.filter((f) => f.startsWith('icon-')), pills = stickerFiles.filter((f) => f.startsWith('pill-'));
  const stkBlock = (A2) => `<div class="stk">${icons.map((f) => `<img class="ic" src="${A2('assets/stickers/' + f)}">`).join('')}${pills.map((f) => `<img src="${A2('assets/stickers/' + f)}">`).join('')}</div>`;

  // don'ts — noSlop must be seeded per SKILL.md; the fallback mirrors editorial.mjs's seed list so the
  // board and editorial 02/04 never show two different gates for the same missing field
  if (!(spec.editorial?.noSlop && spec.editorial.noSlop.length)) console.warn('[craft] editorial.noSlop empty — SKILL.md says it is ALWAYS seeded from craft/anti-slop.md; board falls back to the shared seed list');
  const dontsArr = (spec.editorial?.noSlop && spec.editorial.noSlop.length) ? spec.editorial.noSlop : [
    'sparkle / 4-point star', 'glowing brain', 'humanoid robot', 'cosmos/particle dust', 'neon wireframe', 'generic glass SaaS UI',
    'blue→purple/indigo gradient', 'cyan glow on dark', 'Inter/Geist/Space Grotesk/Instrument Serif type', 'uppercase eyebrow pill', 'row of three feature cards', 'oversized italic-serif hero', 'Corporate Memphis figures',
  ];
  const dontsBlock = () => `<div class="donts">${dontsArr.map((d) => `<div class="panel dont"><span class="x">✕</span><span>${d}</span></div>`).join('')}</div>`;

  const boardBody = (mode) => { const A2 = mkA(mode); return `<div class="wrap">
<div class="microlabel">~/ ${b.id} ▸ brand board <span class="r">${b.sig || ''}</span></div>
<h1>${b.name}<b>${b.sig || ''}</b></h1>
${b.tagline ? `<div class="scrawl">${b.tagline}</div>` : ''}
<div class="lead">${b.fd} + ${b.fm}${b.handFile ? ' + ' + b.fh : ''} · ${palRows.length} role-locked colors · the full identity, applied.</div>
<div class="lbl">Logo system — outlined marks</div>${logosBlock(A2)}
${logoDontBlock(A2) ? `<div class="lbl">Logo don'ts + clear space</div>${logoDontBlock(A2)}` : ''}
<div class="lbl">Palette — role-locked</div>${paletteBlock()}
<div class="lbl">Typography — vendored (woff2, offline)</div>${typeBlock()}
<div class="lbl">Signature devices</div>${devicesBlock()}
${bgBlock(A2) ? `<div class="lbl">Backgrounds — static PNG + seek-safe .dynamic.html twin</div>${bgBlock(A2)}\n<div class="lbl">Applied (9:16)</div>${appliedBlock(A2)}` : ''}
${mockBlock(A2) ? `<div class="lbl">Mockups</div>${mockBlock(A2)}` : ''}
${(icons.length || pills.length) ? `<div class="lbl">Stickers</div>${stkBlock(A2)}` : ''}
<div class="lbl">Don'ts</div>${dontsBlock()}
<footer><b>source</b> — design.md · editorial/ · voice/voice.lock.json · brand.json.<br><b>assets</b> — fonts · logos · stickers · patterns (static + dynamic) · mockups · vendor.</footer>
</div>`; };

  const sheetBody = (mode) => { const A2 = mkA(mode); return `<div class="wrap">
<div class="microlabel">~/ ${b.id} ▸ brand sheet <span class="r">${b.sig || ''}</span></div>
<h1>${b.name}<b>${b.sig || ''}</b></h1>
${b.tagline ? `<div class="scrawl">${b.tagline}</div>` : ''}
<div class="lbl">Palette</div>${paletteBlock()}
<div class="lbl">Typography</div>${typeBlock()}
<div class="lbl">Signature devices</div>${devicesBlock()}
<div class="lbl">Don'ts</div>${dontsBlock()}
<footer>Source: <b>design.md</b> · full showcase: <b>brand-board.html</b>.</footer>
</div>`; };

  const page = (title, mode, body) => `<!doctype html><html lang="${b.lang}"><head><meta charset="utf8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>${faceCSS(b, { dir, mode, rel: './assets/fonts/' })}:root{${rootVars(b)}}${CSS}</style></head><body>${body}</body></html>`;

  writeFileSync(`${dir}/brand-board.html`, page(`${b.name} · brand board`, 'regular', boardBody('regular')));
  writeFileSync(`${dir}/brand-board.standalone.html`, page(`${b.name} · brand board`, 'standalone', boardBody('standalone')));
  writeFileSync(`${dir}/brand-sheet.html`, page(`${b.name} · brand sheet`, 'regular', sheetBody('regular')));
  writeFileSync(`${dir}/brand-sheet.standalone.html`, page(`${b.name} · brand sheet`, 'standalone', sheetBody('standalone')));
}
