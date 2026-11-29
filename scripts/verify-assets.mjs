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
  'web/assets/index-CP54DnDJ.js', 'web/assets/page-Do55fU4S.js',
  'web/assets/practice-feedback.js', 'web/assets/practice-controls.js', 'web/assets/practice-view.js', 'web/assets/practice-controller.js', 'web/assets/practice-model.js', 'web/assets/practice-wait.js', 'web/assets/practice-rhythm.js', 'web/assets/midi-input.js', 'web/assets/practice.css', 'web/assets/practice-audio.js', 'web/assets/score-hands.js', 'web/assets/waterfall-player.js']) {
  await readFile(file);
}
const shellFiles = ['web/index.html', 'web/manifest.webmanifest',
  'web/assets/theme-tokens.css',
  'web/assets/index-CP54DnDJ.js', 'web/assets/page-Do55fU4S.js',
  'web/assets/practice-feedback.js', 'web/assets/practice-controls.js', 'web/assets/practice-view.js', 'web/assets/practice-controller.js', 'web/assets/practice-model.js', 'web/assets/practice-wait.js', 'web/assets/practice-rhythm.js', 'web/assets/midi-input.js', 'web/assets/practice.css', 'web/assets/practice-audio.js', 'web/assets/score-hands.js', 'web/assets/waterfall-player.js', 'web/assets/waterfall-model.js', 'web/assets/waterfall-view.js', 'web/assets/waterfall.css', 'web/assets/library-management.js', 'web/assets/library-management.css', 'web/assets/learn-markdown.js', 'web/assets/learn-demo.js', 'web/assets/learn-practice.js', 'web/assets/learn-routes.js', 'web/assets/learn-view.js', 'web/assets/learn.css', 'web/assets/index-GEgUKeLJ.css', 'web/assets/stats-page-DPUXxWQ1.js',
  'web/assets/table-CqKatb6L.js', 'web/icons/icon-180.png', 'web/icons/icon-192.png', 'web/builtin/hanon-01.musicxml'];
const shellHash = createHash('sha256');
if ((await readFile('lib/midi-input.js','utf8')).replaceAll('\r\n','\n') !== await readFile('web/assets/midi-input.js','utf8'))
  throw new Error('生产 MIDI 输入模块与共用源码不一致');
for (const file of shellFiles) shellHash.update(await readFile(file));
const worker = await readFile('web/sw.js', 'utf8');
if (!worker.includes("'/assets/score-hands.js'"))
  throw new Error('跨谱表播放模块未加入离线预缓存');
const version = worker.match(/const BUILD = 'pianospace-([a-f0-9]{12})';/);
if (!version) throw new Error('本地 service worker 缺少构建版本');
shellHash.update(worker.replace(version[0], ''));
if (version[1] !== shellHash.digest('hex').slice(0, 12))
  throw new Error('本地缓存版本与页面资源内容不一致');
console.log(`${records.length} 项参考资源校验通过；本地适配产物齐全。`);
