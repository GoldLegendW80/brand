// Scaffold the engine-agnostic voice lock for a brand. ALWAYS writes voice/voice.lock.json (+ VOICE-SETUP.md);
// mode = 'clone' if the user provided a reference clip, else 'tts-preset' (zero setup). Never installs or
// runs a clone runtime. Usage:  node voice-scaffold.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
const TPL = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'voice');
const OUT = `${DIR}/voice`;
mkdirSync(OUT, { recursive: true });

const v = spec.voice || {};
const lock = JSON.parse(readFileSync(`${TPL}/voice.lock.tmpl.json`, 'utf8'));
lock.id = `${spec.id}-voice`;
lock.name = `${spec.name || spec.id} voice`;
lock.language = v.language || spec.language || 'en';
lock.persona = v.persona || '';
lock.reference_clip = v.referenceClip || null;
lock.reference_notes = v.referenceNotes || '';
lock.mode = v.mode || (v.referenceClip ? 'clone' : 'tts-preset');
if (v.output) lock.output = { ...lock.output, ...v.output };
if (v.engines?.clone) lock.engines.clone = { ...lock.engines.clone, ...v.engines.clone };
if (v.engines?.tts) lock.engines.tts = { ...lock.engines.tts, ...v.engines.tts };
writeFileSync(`${OUT}/voice.lock.json`, JSON.stringify(lock, null, 2) + '\n');

let setup = readFileSync(`${TPL}/VOICE-SETUP.tmpl.md`, 'utf8');
for (const [k, val] of [['NAME', spec.name || spec.id], ['LANG', lock.language]]) setup = setup.replaceAll(`{{${k}}}`, val);
writeFileSync(`${OUT}/VOICE-SETUP.md`, setup);

console.log(`voice-scaffold: wrote voice/voice.lock.json (mode: ${lock.mode}, lang: ${lock.language}) + VOICE-SETUP.md → ${OUT}`);
