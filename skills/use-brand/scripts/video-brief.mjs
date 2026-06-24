// video-brief.mjs — assemble a /make-video-shaped brief.json straight from a brand kit, so the
// brand hands off to the video pipeline with its design.md as the visual source of truth and its
// editorial/ + voice lock driving motion and narration. Pure JSON + console (no template, no bake).
//
// Usage:
//   node scripts/video-brief.mjs --kit brand/<id> [--out out/<id>/video/brief.json]
//     [--platform tiktok|reels|shorts|youtube|square] [--id <projectId>]
//     [--story "<one-line story/topic>"] [--source script|topic|codebase] [--duration <seconds>]
// Then: /make-video <briefPath>
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, relative, isAbsolute } from 'node:path';
import { resolveKit, abs, slug, parseArgs } from '../assets/_brand.mjs';

const a = parseArgs();
let ctx;
try { ctx = resolveKit(a.kit); }
catch (e) { console.error(`video-brief: ${e.message}`); process.exit(1); }

// ---- inputs (all defaulted; never crash on a partial kit) ------------------
const PLATFORMS = ['tiktok', 'reels', 'shorts', 'youtube', 'square'];
const platform = PLATFORMS.includes(a.platform) ? a.platform : 'tiktok';
const id = slug(a.id || `${ctx.id}-promo`);
const sourceType = ['script', 'topic', 'codebase'].includes(a.source) ? a.source : 'script';
const duration_s = Math.min(600, Math.max(5, Number(a.duration) > 0 ? Number(a.duration) : 30));
// A tasteful default story when none is given: lead with the brand, then the tagline.
const story = (typeof a.story === 'string' && a.story.trim())
  ? a.story.trim()
  : (ctx.tagline ? `${ctx.name} — ${ctx.tagline}` : `An on-brand promo for ${ctx.name}.`);

const outPath = a.out || join(`out/${ctx.id}`, 'video', 'brief.json');
const outAbs = isAbsolute(outPath) ? outPath : join(process.cwd(), outPath);
const outDir = dirname(outAbs);

// ---- brand paths: kit-relative-to-brief if practical, else absolute --------
// (design.md / brand.json are always under ctx.dir; emit the absolute path even if missing so
//  /make-video reports a clear "not found" rather than a silently-wrong relative guess.)
const fileAbs = (rel) => (rel ? abs(ctx, rel) : null);
// Prefer a clean relative path when the brief lives at/under the kit (≤1 hop up); else absolute.
const link = (target) => {
  if (!target) return null;
  try {
    const r = relative(outDir, target);
    const ups = r.split('/').filter((s) => s === '..').length;
    return r && ups <= 1 ? r : target;
  } catch { return target; }
};
const designMd = link(abs(ctx, 'design.md'));
const brandJson = link(abs(ctx, 'brand.json'));

// ---- source: type-aware so it stays as close to the make-video contract as we can ----
const source = sourceType === 'topic'
  ? { type: 'topic', query: story }
  : sourceType === 'codebase'
    ? { type: 'codebase', path: process.cwd() }   // present this repo; user retargets as needed
    : { type: 'script', text: story };

// ---- voice hint pulled from the kit's lock --------------------------------
const voiceHint = {
  lock: fileAbs(ctx.voice.lock) ? link(fileAbs(ctx.voice.lock)) : null,
  language: ctx.voice.language || ctx.language || 'en',
  mode: ctx.voice.mode || 'tts-preset',
  persona: ctx.voice.persona || null,
};

// ---- editorial + signature-device note so /make-video adopts the engine ----
const editorialDir = ctx.editorial.dir ? link(abs(ctx, ctx.editorial.dir)) : null;
const _brand = {
  note: 'style.design_md is the visual source of truth; editorial/ + voice lock drive motion + narration. Adopt verbatim.',
  id: ctx.id,
  name: ctx.name,
  editorial_dir: editorialDir,
  editorial_files: ctx.editorial.files || {},
  signature_devices: (ctx.signatureDevices || []).map((d) => ({ id: d.id, name: d.name, role: d.role, notes: d.notes })),
  punctuation_signature: ctx.punctuationSignature || '',
};

const brief = {
  id,
  title: `${ctx.name} promo`,
  platform,
  duration_s,
  story: { text: story },
  source,
  audience: 'general',
  tone: voiceHint.persona ? voiceHint.persona : `on-brand for ${ctx.name}`,
  narration: { mode: 'tts', language: voiceHint.language, voice_lock: voiceHint.lock, voice_mode: voiceHint.mode },
  captions: { enabled: true },
  music: { enabled: false },
  style: {
    design_md: designMd,
    brand_json: brandJson,
    voice: voiceHint,
  },
  _brand,
};

mkdirSync(outDir, { recursive: true });
writeFileSync(outAbs, JSON.stringify(brief, null, 2) + '\n');

// ---- handoff ---------------------------------------------------------------
const rel = relative(process.cwd(), outAbs) || outAbs;
console.log(`video-brief: wrote ${rel}`);
console.log(`  brand     ${ctx.name} (${ctx.id}) · platform ${platform} · ${duration_s}s · source ${source.type} · narration tts`);
console.log(`  style     design_md ${designMd}${voiceHint.lock ? ` · voice ${voiceHint.lock}` : ''}${editorialDir ? ` · editorial ${editorialDir}` : ''}`);
console.log('');
console.log(`Hand off to the video pipeline:`);
console.log(`  /make-video ${rel}`);
console.log(`style.design_md is the brand's visual source of truth; editorial/ + the voice lock drive motion + voice.`);
