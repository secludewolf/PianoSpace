import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { chromium } from 'playwright';

let current = false;
const historical = new Map();
const read = async file => {
  if (current) return readFile('web' + file);
  if (!historical.has(file)) historical.set(file, execFileSync('git', ['show', 'v0.3.2:web' + file], {
    maxBuffer: 20 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'],
  }));
  return historical.get(file);
};
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css',
  json: 'application/json', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
const server = http.createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://local').pathname;
    const file = pathname === '/' ? '/index.html' : pathname;
    if (pathname === '/api/songs') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ songs: [], folders: [], tags: [], usage: { songs: 0, bytes: 0 },
        limits: { songs: 10000, bytes: 2147483648 } }));
      return;
    }
    const bytes = await read(file);
    res.writeHead(200, { 'Content-Type': types[file.split('.').at(-1)] || 'application/octet-stream',
      'Cache-Control': 'no-cache' });
    res.end(bytes);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext();
  let page = await context.newPage();
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  assert.equal(await page.locator('.managed-library').count(), 0);
  const old = await page.evaluate(async () => (await caches.keys()).find(key => key.startsWith('piano-shell-')));
  current = true;
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration()).waiting));
  await page.reload();
  assert.equal(await page.locator('.managed-library').count(), 0);
  const nextBuild = (await readFile('web/sw.js', 'utf8')).match(/const BUILD = '([^']+)'/)[1];
  const workers = await Promise.all(context.serviceWorkers().map(async worker =>
    ({ worker, build: await worker.evaluate(() => BUILD) })));
  const worker = workers.find(item => item.build === nextBuild)?.worker;
  assert.ok(worker, '新版 worker 已安装');
  await page.close();
  for (let i = 0; i < 100; i++) {
    if (!await worker.evaluate(async key => (await caches.keys()).includes(key), old)) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  page = await context.newPage();
  await page.goto(url);
  await page.getByRole('searchbox').waitFor();
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  const cached = await page.evaluate(async () => {
    const keys = (await caches.keys()).filter(key => key.startsWith('piano-shell-'));
    const cache = await caches.open(keys[0]);
    return { keys, files: (await cache.keys()).map(req => new URL(req.url).pathname) };
  });
  assert.equal(cached.keys.length, 1);
  assert.ok(!cached.keys.includes(old));
  for (const file of ['/assets/library-management.js', '/assets/library-management.css']) {
    assert.ok(cached.files.includes(file));
  }
  console.log('v0.3.2 缓存隔离、新曲库接管、旧缓存清理、新模块预缓存通过。');
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
