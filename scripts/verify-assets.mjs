import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const { records } = JSON.parse(await readFile('web/upstream-manifest.json', 'utf8'));
for (const record of records) {
  const local = ['/', '/manifest.webmanifest', '/sw.js',
    '/assets/index-CP54DnDJ.js', '/assets/page-Do55fU4S.js'].includes(record.path)
    ? path.join('web/upstream', record.path === '/' ? 'index.html' : path.basename(record.path))
    : path.join('web', record.path.slice(1));
  const bytes = await readFile(local);
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (hash !== record.sha256 || bytes.length !== record.bytes)
    throw new Error(`参考资源校验失败：${local}`);
}
for (const file of ['web/index.html', 'web/manifest.webmanifest', 'web/sw.js',
  'web/assets/index-CP54DnDJ.js', 'web/assets/page-Do55fU4S.js']) {
  await readFile(file);
}
console.log(`${records.length} 项参考资源校验通过；本地适配产物齐全。`);
