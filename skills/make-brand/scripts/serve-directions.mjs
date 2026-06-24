// Handoff server for the inspiration board. Serves directions.html, and when the user clicks
// "Send my choices" the board POSTs to /choices — we write <dir>/selection.json and exit. The
// orchestrator runs this in the background and polls for selection.json (the user's decision).
// Dependency-free (node:http). Usage:
//   node serve-directions.mjs --dir brand/<id> --board brand/<id>/directions.html [--port 4321]
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1]?.startsWith('--') ? true : arr[i + 1]]);
  return a;
}, []));
const dir = resolve(args.dir || '.');
const boardPath = resolve(args.board || `${dir}/directions.html`);
const startPort = parseInt(args.port || '4321', 10);
const selectionPath = `${dir}/selection.json`;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const server = createServer((req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }

  if (req.method === 'POST' && req.url === '/choices') {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => {
      let parsed;
      try { parsed = JSON.parse(body || '{}'); }
      catch { res.writeHead(400, { ...CORS, 'Content-Type': 'application/json' }); return res.end('{"ok":false,"error":"bad json"}'); }
      writeFileSync(selectionPath, JSON.stringify(parsed, null, 2));
      res.writeHead(200, { ...CORS, 'Content-Type': 'application/json' });
      res.end('{"ok":true}');
      console.log('SELECTION WRITTEN ' + selectionPath);
      // let the response flush, then shut down so the orchestrator's poll resolves
      setTimeout(() => { server.close(); process.exit(0); }, 250);
    });
    return;
  }

  if (req.method === 'GET') {
    if (req.url === '/favicon.ico') { res.writeHead(204, CORS); return res.end(); }
    try {
      const html = readFileSync(boardPath, 'utf8');
      res.writeHead(200, { ...CORS, 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    } catch (e) {
      res.writeHead(404, CORS); return res.end('board not found: ' + boardPath);
    }
  }
  res.writeHead(405, CORS); res.end();
});

function listen(port, triesLeft) {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && triesLeft > 0) return listen(port + 1, triesLeft - 1);
    console.log('SERVE FAILED ' + e.code + ' — fall back to copy-paste token');
    process.exit(1);
  });
  server.listen(port, () => console.log('MAKE-BRAND-SERVER LISTENING http://localhost:' + port + '  (waiting for Send my choices…)'));
}
listen(startPort, 8);
