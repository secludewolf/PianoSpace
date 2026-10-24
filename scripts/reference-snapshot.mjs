// 只读取公开静态资源，不调用账号、上传、统计等业务 API，不执行下载的代码。
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const origin = 'https://piano.cishoon.top';
const stamp = new Date().toISOString().replaceAll(':', '-');
const root = path.resolve('.reference', stamp);
await mkdir(root, { recursive: true });
const pending = ['/', '/manifest.webmanifest', '/sw.js'];
const seen = new Set();
const entries = [];
while (pending.length) {
  const resource = pending.shift();
  if (seen.has(resource)) continue;
  seen.add(resource);
  const url = new URL(resource, origin);
  if (url.origin !== origin || url.pathname.startsWith('/api/')) continue;
  const relative = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const destination = path.resolve(root, relative);
  if (!destination.startsWith(root + path.sep)) throw new Error('资源路径越界');
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${url.pathname}: HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, buffer);
  entries.push({ path: url.pathname, url: url.href, bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
    contentType: response.headers.get('content-type') });
  // 收集入口和 service worker 明确列出的构建资源，非整站镜像。
  if (resource === '/' || resource === '/sw.js') {
    for (const match of buffer.toString('utf8').matchAll(/\/assets\/[A-Za-z0-9_.-]+\.(?:js|css)/g)) {
      pending.push(match[0]);
    }
  }
  console.log(`${url.pathname}: ${buffer.length} bytes`);
}
await writeFile(path.join(root, 'manifest.json'), JSON.stringify({
  capturedAt: new Date().toISOString(), origin,
  scope: '入口、manifest、service worker 及其直接列出的 JS/CSS；不含完整音色、字体、图标、乐谱和 API',
  entries,
}, null, 2) + '\n');
console.log(`快照：${root}`);
