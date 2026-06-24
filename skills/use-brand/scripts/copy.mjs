// copy.mjs — render-safe marketing-COPY scaffolds in the brand voice. Copies a bundled Markdown
// template (taglines | launch-post | tweet-thread | landing-copy | ad-variations | email), injects a
// VOICE INPUTS header built from the kit (name, tagline, voice.lock summary, ABSOLUTE editorial-file
// paths, signature devices, punctuation signature, topic), then tells the running agent to fill the
// {{SLOT}} markers IN VOICE and run the VALIDATE checklist. The words are authored by that agent —
// this only guarantees on-voice scaffolding + a self-check. No bake (Markdown out).
//
// Usage:
//   node copy.mjs --kit brand/<id> --kind taglines --topic "what the message is about" [--out out/<id>/copy]
//   --kind: taglines (default) | launch-post | tweet-thread | landing-copy | ad-variations | email
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveKit, abs, parseArgs } from '../assets/_brand.mjs';

const SKILL = dirname(dirname(fileURLToPath(import.meta.url)));
const KINDS = ['taglines', 'launch-post', 'tweet-thread', 'landing-copy', 'ad-variations', 'email'];

const a = parseArgs();
let ctx;
try { ctx = resolveKit(a.kit); }
catch (e) { console.error(`copy: ${e.message}`); process.exit(1); }

const kind = typeof a.kind === 'string' ? a.kind : 'taglines';
if (!KINDS.includes(kind)) { console.error(`copy: unknown --kind "${kind}" — use one of: ${KINDS.join(', ')}`); process.exit(1); }

const tplPath = join(SKILL, 'assets', 'copy', `${kind}.md`);
if (!existsSync(tplPath)) { console.error(`copy: bundled template missing: ${relative(SKILL, tplPath)}`); process.exit(1); }
let tpl = readFileSync(tplPath, 'utf8');

// --- voice lock summary (read the JSON if present; never crash on partial) ---
function voiceLockSummary() {
  const rel = ctx.voice.lock;
  const bits = [];
  if (rel && existsSync(abs(ctx, rel))) {
    try {
      const v = JSON.parse(readFileSync(abs(ctx, rel), 'utf8'));
      if (v.language) bits.push(`language ${v.language}`);
      if (Array.isArray(v.languages) && v.languages.length > 1) bits.push(`(+ ${v.languages.filter((l) => l !== v.language).join(', ')})`);
      if (v.mode) bits.push(`mode ${v.mode}`);
      if (v.persona) bits.push(`persona: ${v.persona}`);
    } catch { /* fall through to ctx */ }
  }
  if (!bits.length) {
    if (ctx.voice.language) bits.push(`language ${ctx.voice.language}`);
    if (ctx.voice.mode) bits.push(`mode ${ctx.voice.mode}`);
    if (ctx.voice.persona) bits.push(`persona: ${ctx.voice.persona}`);
  }
  return bits.length ? bits.join(' · ') : 'no voice.lock — infer the register from the editorial files below';
}

// --- ABSOLUTE paths of the editorial files to read (helpers default missing → null) ---
const ed = ctx.editorial.files || {};
const edAbs = (rel, label) => (rel && existsSync(abs(ctx, rel)) ? abs(ctx, rel) : `(${label} not in this kit — infer from design.md)`);
const VOICE_FILE = edAbs(ed.voice, 'editorial 03 voice');
const LINE_FILE = edAbs(ed.line, 'editorial 00 line');
const PLAYBOOK_FILE = edAbs(ed.playbook, 'editorial 04 playbook / no-slop list');

// --- signature devices, terse ---
const devices = (ctx.signatureDevices || []).map((d) => d.name || d.id).filter(Boolean);
const DEVICES = devices.length ? devices.join(' · ') : 'none declared — lean on palette, type hierarchy, and the punctuation signature';

const fields = {
  BRAND: ctx.name || ctx.id,
  TAGLINE: ctx.tagline || '(no tagline set)',
  VOICE_LOCK: voiceLockSummary(),
  VOICE_FILE, LINE_FILE, PLAYBOOK_FILE,
  DEVICES,
  PUNCT: ctx.punctuationSignature || '(none)',
  TOPIC: typeof a.topic === 'string' ? a.topic : '(no --topic given — author should ask the user or infer)',
};

// inject only the header fields we own; leave the creative {{SLOT}} markers for the running agent
for (const [k, val] of Object.entries(fields)) tpl = tpl.split(`{{${k}}}`).join(val);

const outDir = a.out || join('out', ctx.id, 'copy');
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `${kind}.md`);
writeFileSync(outFile, tpl);

// --- summary + instructions to the running agent ---
console.log(`copy: ${fields.BRAND} → ${kind}`);
console.log(`  wrote  ${relative(process.cwd(), outFile)}`);
console.log('');
console.log('NEXT (you, the agent running /use-brand):');
console.log(`  1. Read the brand voice before writing:`);
console.log(`       ${VOICE_FILE}`);
console.log(`       ${PLAYBOOK_FILE}`);
if (ctx.voice.lock && existsSync(abs(ctx, ctx.voice.lock))) console.log(`       ${abs(ctx, ctx.voice.lock)}`);
console.log(`  2. Fill every {{SLOT}} in ${relative(process.cwd(), outFile)} in the ${fields.BRAND} voice`);
console.log(`     (topic: ${fields.TOPIC}).`);
console.log(`  3. Run the VALIDATE checklist at the bottom of that file before delivering —`);
console.log(`     on-voice, no AI-slop / banned words, claims true, length fits the channel,`);
console.log(`     signature device or punctuation signature used where natural.`);
