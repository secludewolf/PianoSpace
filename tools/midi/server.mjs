import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const files = new Map([
  ['/', ['index.html', 'text/html']], ['/sender', ['sender.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']], ['/mock.js', ['mock.js', 'text/javascript']],
  ['/cases.json', ['cases.json', 'application/json']],
  ['/midi-input.js', ['../../lib/midi-input.js', 'text/javascript']],
]);
export function createServer() {
  return http.createServer(async (req, res) => {
    const entry = files.get(new URL(req.url, 'http://localhost').pathname);
    if (!entry) { res.writeHead(404).end(); return; }
    try { res.writeHead(200, { 'Content-Type': `${entry[1]}; charset=utf-8`, 'Cache-Control': 'no-store' }); res.end(await readFile(new URL(entry[0], import.meta.url))); }
    catch { res.writeHead(500).end(); }
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createServer().listen(4201, '127.0.0.1', () => console.log('MIDI 诊断：http://127.0.0.1:4201/；发送页：/sender'));
}
