// Emit the brand-board + brand-sheet (regular + standalone) from brand.spec.json + the on-disk kit.
// Usage:  node board.mjs --spec brand/<id>/brand.spec.json [--dir brand/<id>]
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { resolveBrand } from '../assets/_brandcss.mjs';
import { writeBoards } from '../assets/board/board.tmpl.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) { const nx = arr[i + 1]; a.push([v.slice(2), (nx === undefined || nx.startsWith('--')) ? true : nx]); } return a; }, []));
const spec = JSON.parse(readFileSync(args.spec, 'utf8'));
const DIR = resolve(args.dir || dirname(args.spec));
writeBoards({ spec, dir: DIR, brand: resolveBrand(spec) });
console.log(`board: wrote brand-board(.standalone).html + brand-sheet(.standalone).html → ${DIR}`);
