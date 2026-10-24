// Download the public runtime assets needed by the pinned reference build.
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const origin = 'https://piano.cishoon.top';
const assets = ['/', '/manifest.webmanifest', '/sw.js',
  '/assets/index-CP54DnDJ.js', '/assets/index-GEgUKeLJ.css',
  '/assets/page-Do55fU4S.js', '/assets/stats-page-DPUXxWQ1.js',
  '/assets/table-CqKatb6L.js', '/builtin/hanon-01.musicxml',
  '/icons/icon-180.png', '/icons/icon-192.png', '/icons/icon-512.png'];
for (const image of ['upload', 'play', 'speed', 'loop', 'hands', 'explain'])
  assets.push(`/help/${image}.jpg`);
const notes = ['C', 'Ds', 'Fs', 'A'];
assets.push('/samples/salamander/A0.mp3', '/samples/salamander/C8.mp3');
for (let octave = 1; octave <= 7; octave++) {
  for (const note of notes) assets.push(`/samples/salamander/${note}${octave}.mp3`);
}
const root = path.resolve('web');
const records = [];
for (const resource of assets) {
  const response = await fetch(origin + resource, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${resource}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const local = ['/', '/manifest.webmanifest', '/sw.js',
    '/assets/index-CP54DnDJ.js', '/assets/page-Do55fU4S.js'].includes(resource)
    ? path.join(root, `upstream/${resource === '/' ? 'index.html' : path.basename(resource)}`)
    : path.join(root, resource === '/' ? 'index.html' : resource.slice(1));
  await mkdir(path.dirname(local), { recursive: true });
  await writeFile(local, bytes);
  records.push({ path: resource, bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex') });
  console.log(`${resource}: ${bytes.length}`);
}
await writeFile(path.join(root, 'upstream-manifest.json'), JSON.stringify({origin,
  capturedAt: new Date().toISOString(), records}, null, 2) + '\n');
