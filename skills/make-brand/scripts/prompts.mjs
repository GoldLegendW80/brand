// Scaffold the PORTABLE prompts/ pack for a brand: the paste-anywhere BRAND CONTEXT block
// (system-prompt.md) + task starters (tweet · landing-hero · email · error-message · imagery),
// interpolated from brand.spec.json. These are used OUTSIDE the /make-brand + /use-brand skills —
// any LLM, any tool — so the templates are self-contained prose; this script only substitutes the
// PARAMETER tokens and LEAVES the one {{BRAND_FILL:...}} exemplar marker per starter for the
// orchestrator (LLM) to author. Missing voice/lexicon fields → loud '[craft]' warn + graceful
// placeholder, NEVER a throw. Usage:
//   node prompts.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveBrand } from '../assets/_brandcss.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const TPL = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'prompts');
const OUT = `${DIR}/prompts`;
mkdirSync(OUT, { recursive: true });

const b = resolveBrand(spec);
const ed = spec.editorial || {};
const voice = spec.voice || {};
const lex = ed.lexicon || {};

// ---- voice fields (tolerant: missing → '[craft]' warn + graceful placeholder, never a throw) ----
function spectra() {
  // NN/g four spectra as coordinates; accept either a prose string or a machine object on the spec.
  if (typeof voice.spectra === 'string' && voice.spectra.trim()) return voice.spectra.trim();
  if (voice.spectra && typeof voice.spectra === 'object') {
    const parts = Object.entries(voice.spectra).map(([axis, val]) => `${axis}: ${val}`);
    if (parts.length) return parts.join(' · ');
  }
  console.warn('[craft] voice.spectra missing from spec — leaving a placeholder; author the four NN/g coordinates (funny↔serious · formal↔casual · respectful↔irreverent · enthusiastic↔matter-of-fact) in editorial/03');
  return 'funny↔serious · formal↔casual · respectful↔irreverent · enthusiastic↔matter-of-fact (author the exact coordinates — see editorial/03)';
}
// We-Are / We-Are-Not (T3): array of rows shaped {are, gloss, areNot, boundary} (guidelines.mjs canon;
// legacy aliases attribute/shadow/we/not accepted), or two flat lists — degrade gracefully.
// Precedence matches guidelines.mjs: spec.voice.weAreWeAreNot FIRST, then spec.editorial.weAreWeAreNot.
function weAre(which) {
  const rows = Array.isArray(voice.weAreWeAreNot) ? voice.weAreWeAreNot : (Array.isArray(ed.weAreWeAreNot) ? ed.weAreWeAreNot : null);
  if (rows && rows.length) {
    const vals = rows.map((r) => (which === 'are' ? (r.are || r.attribute || r.we) : (r.areNot || r.shadow || r.boundary || r.notAttribute || r.not))).filter(Boolean);
    if (vals.length) return vals.join(' · ');
  }
  const flat = which === 'are' ? (voice.weAre || ed.weAre) : (voice.weAreNot || ed.weAreNot);
  if (Array.isArray(flat) && flat.length) return flat.join(' · ');
  if (typeof flat === 'string' && flat.trim()) return flat.trim();
  console.warn(`[craft] voice We-Are${which === 'are' ? '' : '-Not'} table missing from spec — placeholder left; author weAreWeAreNot[] in editorial/03`);
  return which === 'are' ? '(author the We-Are attributes — editorial/03)' : '(author the We-Are-Not boundaries — editorial/03)';
}
function guardrails() {
  const g = voice.guardrails || ed.guardrails;
  if (Array.isArray(g) && g.length) return g.join(' · ');
  if (typeof g === 'string' && g.trim()) return g.trim();
  console.warn('[craft] voice guardrails ("X but not Y" per trait) missing from spec — placeholder left; author them in editorial/03');
  return '(author the "X but not Y" guardrail per trait — Mailchimp-style — in editorial/03)';
}
function prohibited() {
  const p = lex.prohibited || ed.prohibited;
  if (Array.isArray(p) && p.length) return p.join(' · ');
  if (typeof p === 'string' && p.trim()) return p.trim();
  console.warn('[craft] editorial.lexicon.prohibited missing from spec — no brand-specific banned words; the universal AI-slop tier below is still the gate');
  return 'none declared — the universal AI-slop tier is the gate';
}

// ---- signature devices (deploy rules for the system block; names for the starters) ----
const devices = Array.isArray(spec.signatureDevices) ? spec.signatureDevices : [];
if (devices.length > 0 && devices.length < 3) console.warn(`[craft] only ${devices.length} signature device(s) — CRAFT rubric #4 wants 3–5 across distinct modalities`);
const devicesBlock = devices.length
  ? devices.map((d) => `- **${d.name}**${d.role ? ` — ${d.role}` : ''}${d.deployRule ? ` · deploy: ${d.deployRule}` : ''}${d.visualForm ? ` · form: ${d.visualForm}` : ''}`).join('\n')
  : '- (no signature devices declared — lean on palette, type hierarchy, and the punctuation signature)';
const deviceNames = devices.length ? devices.map((d) => d.name || d.id).filter(Boolean).join(' · ') : 'none declared — lean on the punctuation signature';

// ---- palette + type blocks (roles + hexes; faces + what they signal) ----
const accents = Array.isArray(spec.palette?.accents) ? spec.palette.accents : [];
const paletteRows = [
  `- bg \`${b.bg}\` — canvas`,
  `- panel \`${b.panel}\` — cards / panels`,
  `- fg \`${b.fg}\` — primary text`,
  `- dim \`${b.dim}\` — secondary / mono`,
  ...accents.map((a) => `- ${a.role || 'accent'} \`${a.hex}\`${a.role === 'focal' ? ' — the focal accent (one per surface)' : ' accent'}`),
];
if (!accents.length) console.warn('[craft] no palette accents in spec — the block ships bg/fg/dim only; author palette.accents[] with roles + hexes');
const paletteBlock = paletteRows.join('\n');

const traces = spec.traces || {};
const typeRows = [`- **Display: ${b.fd}** — ${traces.display || traces.type || '{{BRAND_FILL:what the display face signals for this brand (traces.type)}}'}`];
typeRows.push(`- **Mono: ${b.fm}** — ${traces.mono || 'data / code / metadata voice; tabular-nums for numbers'}`);
if (b.ft) typeRows.push(`- **Text: ${b.ft}** — ${traces.text || 'long-copy face'}`);
if (b.fh) typeRows.push(`- **Hand: ${b.fh}** — ${traces.hand || 'tonal / annotation contrast'}`);
if (!traces.display && !traces.type) console.warn('[craft] traces.type (what the display face signals) missing from spec — placeholder left in system-prompt.md');
const typeBlock = typeRows.join('\n');

if (!spec.tagline) console.warn('[craft] spec.tagline empty — the BRAND CONTEXT block ships a placeholder tagline');
if (!spec.positioning) console.warn('[craft] spec.positioning missing — the BRAND CONTEXT block ships a placeholder positioning trace');
if (!b.sig) console.warn('[craft] punctuationSignature empty — starters render "(none)" for it');

// positioning: seed from spec.positioning, folding in the audience model (spec.audience) when present.
// spec.audience may be a string, an array of segments/personas, or {segment, persona} — flatten tolerantly.
function audienceLine() {
  const a = spec.audience;
  if (typeof a === 'string' && a.trim()) return a.trim();
  if (Array.isArray(a) && a.length) return a.map((x) => (typeof x === 'string' ? x : (x?.persona || x?.segment || x?.name))).filter(Boolean).join(' · ');
  if (a && typeof a === 'object') { const parts = [a.segment, a.persona].filter(Boolean); if (parts.length) return parts.join(' — '); }
  return '';
}
const aud = audienceLine();
const positioning = spec.positioning
  ? (aud ? `${spec.positioning} — for ${aud}` : spec.positioning)
  : '(author spec.positioning — who this is for, against what, and why it wins)';

const TOK = {
  NAME: b.name,
  TAGLINE: spec.tagline || '(author spec.tagline — the one-line register)',
  POSITIONING: positioning,
  PALETTE_BLOCK: paletteBlock,
  TYPE_BLOCK: typeBlock,
  VOICE_SPECTRA: spectra(),
  WE_ARE: weAre('are'),
  WE_ARE_NOT: weAre('not'),
  VOICE_GUARDRAILS: guardrails(),
  PROHIBITED_LEXICON: prohibited(),
  DEVICES_BLOCK: devicesBlock,
  DEVICE_NAMES: deviceNames,
  PUNCTUATION: b.sig || '(none)',
};

for (const f of readdirSync(TPL).filter((f) => f.endsWith('.tmpl.md'))) {
  let md = readFileSync(`${TPL}/${f}`, 'utf8');
  for (const [k, v] of Object.entries(TOK)) md = md.replaceAll(`{{${k}}}`, v);
  writeFileSync(`${OUT}/${f.replace('.tmpl.md', '.md')}`, md);
}
console.log(`prompts: wrote ${readdirSync(OUT).length} portable prompts → ${OUT} (PARAMETER tokens substituted; one {{BRAND_FILL}} exemplar left per starter for authoring)`);
