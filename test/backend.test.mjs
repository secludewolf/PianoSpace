import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, readFileSync, readdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { zipSync } from 'fflate';
import midiFile from 'midi-file';

process.env.PIANO_DATA_DIR = mkdtempSync(path.join(tmpdir(), 'pianospace-test-'));
const { createApp } = await import('../server/app.mjs');
const app = createApp();
await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${app.address().port}`;
const request = (route, options) => fetch(base + route, options);
const json = (route, method, value) => request(route, {
  method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value),
});
const xml = readFileSync(new URL('./fixtures/simple.musicxml', import.meta.url));
const midi = readFileSync(new URL('./fixtures/simple.mid', import.meta.url));
const brokenXml = Buffer.from('<score-partwise><part><measure><note><pitch><step>C</step></pitch></note>');
const container = Buffer.from('<container><rootfiles><rootfile full-path="score.musicxml"/></rootfiles></container>');
const note = '<note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration></note>';
const wrappedXml = Buffer.from(`<wrapper><score-partwise><part><measure>${note}</measure></part></score-partwise></wrapper>`);
const misplacedXml = Buffer.from(`<score-partwise>${note}</score-partwise>`);

test('共享曲库的上传、编辑、文件夹、读取和错误反馈', async t => {
  t.after(() => app.close());
  let response = await request('/api/songs');
  assert.equal(response.status, 200);
  const initial = (await response.json()).songs;
  assert.equal(initial.length, 1);
  assert.equal(initial[0].builtinKey, 'hanon-01');
  assert.equal(initial[0].source, 'builtin');

  response = await request('/assets/index-CP54DnDJ.js');
  assert.equal(response.headers.get('cache-control'), 'no-cache');
  const worker = readFileSync(new URL('../web/sw.js', import.meta.url), 'utf8');
  assert.doesNotMatch(worker, /self\.skipWaiting\(\)|self\.clients\.claim\(\)/);

  response = await json('/api/folders', 'POST', { name: '练习' });
  assert.equal(response.status, 201);
  const folder = await response.json();
  assert.ok(folder.id);

  response = await request(`/api/songs?filename=test.musicxml&title=小测试&folder=${folder.id}&from=file`, {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: xml,
  });
  assert.equal(response.status, 201);
  const item = await response.json();
  assert.equal(item.folderId, folder.id);

  response = await request(`/api/songs/${item.id}`);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), xml);
  response = await request(`/api/songs/${item.id}/file`, {
    method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' },
    body: Buffer.from('<score-partwise><note><rest/></note></score-partwise>'),
  });
  assert.equal(response.status, 400);
  response = await request(`/api/songs/${item.id}`);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), xml);
  response = await request(`/api/songs/${item.id}/file`, {
    method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' },
    body: brokenXml,
  });
  assert.equal(response.status, 400);
  response = await request(`/api/songs/${item.id}`);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), xml);
  for (const filename of ['simple.mxl', 'simple.mid']) {
    response = await request(`/api/songs?filename=${filename}&title=${filename}`, {
      method: 'POST', headers: { 'Content-Type': 'application/octet-stream' },
      body: readFileSync(new URL(`./fixtures/${filename}`, import.meta.url)),
    });
    assert.equal(response.status, 201);
  }
  const chordPro = Buffer.from('{title: 小星星}\n[C]一闪一闪[Am]亮晶晶');
  for (const filename of ['song.cho', 'song.chopro', 'song.chordpro', 'song.crd']) {
    response = await request(`/api/songs?filename=${filename}&title=${filename}`, {
      method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: chordPro,
    });
    assert.equal(response.status, 201);
    const created = await response.json();
    response = await request(`/api/songs/${created.id}`);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), chordPro);
    response = await request(`/api/songs/${created.id}/file`, {
      method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: Buffer.from('[Q#m13]无效'),
    });
    assert.equal(response.status, 400);
    response = await request(`/api/songs/${created.id}`);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), chordPro);
    response = await request(`/api/songs/${created.id}`, { method: 'DELETE' });
    assert.equal(response.status, 200);
  }
  response = await request('/api/songs?filename=advanced.cho&title=advanced', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' },
    body: Buffer.from('{key: Am}\n{time: 6/8}\n{tempo: 120}\n[C6/9]开始[G/B:1]经过[FΔ7]结束'),
  });
  assert.equal(response.status, 201);
  response = await request(`/api/songs/${(await response.json()).id}`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  for (const value of ['没有和弦', '[N.C.]休止', '[Q#m13]无效', '[Cfoo]无效',
    '{key: H}\n[C]无效', '{time: 3/5}\n[C]无效', '{tempo: 999}\n[C]无效']) {
    response = await request('/api/songs?filename=invalid.cho&title=invalid', {
      method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: Buffer.from(value),
    });
    assert.equal(response.status, 400);
  }
  response = await json(`/api/songs/${item.id}`, 'PATCH', { title: '新曲名' });
  assert.equal(response.status, 200);
  response = await json('/api/songs/move', 'POST', { ids: [item.id], folderId: null });
  assert.equal(response.status, 200);
  response = await request('/api/songs');
  const library = await response.json();
  assert.equal(library.songs.find(song => song.id === item.id).title, '新曲名');
  assert.equal(library.songs.find(song => song.id === item.id).folderId, null);
  assert.equal(library.usage.songs, 4);

  response = await json(`/api/folders/${folder.id}`, 'PATCH', { name: '新文件夹' });
  assert.equal(response.status, 200);
  response = await request(`/api/folders/${folder.id}`, { method: 'DELETE' });
  assert.equal(response.status, 200);

  response = await request('/api/songs?filename=bad.mid&title=bad', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: Buffer.from('invalid'),
  });
  assert.equal(response.status, 400);
  response = await request('/api/songs?filename=truncated.mid&title=truncated', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: Buffer.from('MThd'),
  });
  assert.equal(response.status, 400);
  response = await request('/api/songs?filename=short-track.mid&title=short-track', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: midi.subarray(0, midi.length - 1),
  });
  assert.equal(response.status, 400);
  response = await request('/api/songs?filename=no-notes.mid&title=no-notes', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' },
    body: Buffer.from(midiFile.writeMidi({ header: { format: 0, numTracks: 1, ticksPerBeat: 480 }, tracks: [[{ deltaTime: 0, meta: true, type: 'endOfTrack' }]] })),
  });
  assert.equal(response.status, 400);
  response = await request('/api/songs?filename=bad.mxl&title=bad', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: Buffer.from('PKnot a zip'),
  });
  assert.equal(response.status, 400);
  response = await request('/api/songs?filename=broken.mxl&title=broken', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' },
    body: zipSync({ 'META-INF/container.xml': container, 'score.musicxml': brokenXml }),
  });
  assert.equal(response.status, 400);
  response = await request('/api/songs?filename=bomb.mxl&title=bomb', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' },
    body: zipSync({ 'META-INF/container.xml': container, 'score.musicxml': Buffer.alloc(9 * 1024 * 1024) }),
  });
  assert.equal(response.status, 413);
  response = await request('/api/songs?filename=empty.musicxml&title=empty', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' },
    body: Buffer.from('<score-partwise><part><measure><note><rest/></note></measure></part></score-partwise>'),
  });
  assert.equal(response.status, 400);
  response = await request('/api/songs?filename=broken.musicxml&title=broken', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' },
    body: brokenXml,
  });
  assert.equal(response.status, 400);
  for (const [filename, bytes] of [['wrapped.musicxml', wrappedXml], ['misplaced.musicxml', misplacedXml],
    ['wrapped.mxl', zipSync({ 'META-INF/container.xml': container, 'score.musicxml': wrappedXml })]]) {
    response = await request(`/api/songs?filename=${filename}&title=${filename}`, {
      method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes,
    });
    assert.equal(response.status, 400);
  }
  response = await request('/api/songs?filename=large.musicxml&title=large', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: Buffer.alloc(2 * 1024 * 1024 + 1),
  });
  assert.equal(response.status, 413);
  await new Promise(resolve => {
    const upload = http.request(`${base}/api/songs?filename=partial.musicxml&title=partial`, {
      method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': xml.length },
    });
    upload.on('error', () => {});
    upload.on('close', resolve);
    upload.write(xml.subarray(0, 20), () => upload.destroy());
  });
  response = await request('/api/songs');
  assert.equal((await response.json()).songs.length, 4);

  response = await request('/api/songs?filename=race.musicxml&title=race', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: xml,
  });
  assert.equal(response.status, 201);
  const race = await response.json();
  const started = new Promise(resolve => app.prependOnceListener('request', resolve));
  const upload = http.request(`${base}/api/songs/${race.id}/file`, {
    method: 'PUT', headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': xml.length },
  });
  const uploaded = new Promise((resolve, reject) => {
    upload.on('response', result => { result.resume(); result.on('end', () => resolve(result.statusCode)); });
    upload.on('error', reject);
  });
  upload.write(xml.subarray(0, 20));
  await started;
  response = await request(`/api/songs/${race.id}`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  upload.end(xml.subarray(20));
  assert.equal(await uploaded, 404);
  assert.equal(readdirSync(path.join(process.env.PIANO_DATA_DIR, 'scores')).length, 4);

  response = await json('/api/folders', 'POST', { name: '并发文件夹' });
  assert.equal(response.status, 201);
  const transientFolder = await response.json();
  const folderUploadStarted = new Promise(resolve => app.prependOnceListener('request', resolve));
  const folderUpload = http.request(`${base}/api/songs?filename=late.musicxml&title=late&folder=${transientFolder.id}`, {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': xml.length },
  });
  const folderUploaded = new Promise((resolve, reject) => {
    folderUpload.on('response', result => { result.resume(); result.on('end', () => resolve(result.statusCode)); });
    folderUpload.on('error', reject);
  });
  folderUpload.write(xml.subarray(0, 20));
  await folderUploadStarted;
  response = await request(`/api/folders/${transientFolder.id}`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  folderUpload.end(xml.subarray(20));
  assert.equal(await folderUploaded, 400);
  assert.equal(readdirSync(path.join(process.env.PIANO_DATA_DIR, 'scores')).length, 4);

  response = await request('/api/songs?filename=parallel.musicxml&title=parallel', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: xml,
  });
  assert.equal(response.status, 201);
  const parallel = await response.json();
  const laterXml = Buffer.from(xml.toString('utf8').replaceAll('双手测试曲', '并发替换曲'));
  const beginPut = async bytes => {
    const started = new Promise(resolve => app.prependOnceListener('request', resolve));
    const upload = http.request(`${base}/api/songs/${parallel.id}/file`, {
      method: 'PUT', headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': bytes.length },
    });
    const result = new Promise((resolve, reject) => {
      upload.on('response', response => { response.resume(); response.on('end', () => resolve(response.statusCode)); });
      upload.on('error', reject);
    });
    upload.write(bytes.subarray(0, 20));
    await started;
    return { upload, result };
  };
  const firstPut = await beginPut(xml);
  const secondPut = await beginPut(laterXml);
  firstPut.upload.end(xml.subarray(20));
  assert.equal(await firstPut.result, 200);
  secondPut.upload.end(laterXml.subarray(20));
  assert.equal(await secondPut.result, 200);
  response = await request(`/api/songs/${parallel.id}`);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), laterXml);
  assert.equal(readdirSync(path.join(process.env.PIANO_DATA_DIR, 'scores')).length, 5);
  response = await request(`/api/songs/${parallel.id}`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  assert.equal(readdirSync(path.join(process.env.PIANO_DATA_DIR, 'scores')).length, 4);

  response = await request(`/api/songs/${item.id}`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  response = await request(`/api/songs/${item.id}`);
  assert.equal(response.status, 404);
  response = await json(`/api/songs/${item.id}`, 'PATCH', { title: '过期编辑' });
  assert.equal(response.status, 404);
  response = await request('/api/songs');
  assert.equal((await response.json()).usage.songs, 3);

  // 缺失磁盘文件的曲目仍可正常删除，不阻断清理
  response = await request('/api/songs?filename=ghost.musicxml&title=ghost', {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: xml,
  });
  assert.equal(response.status, 201);
  const ghost = await response.json();
  const scoreDir = path.join(process.env.PIANO_DATA_DIR, 'scores');
  const ghostFile = readdirSync(scoreDir).find(file => readFileSync(path.join(scoreDir, file)).equals(xml));
  assert.ok(ghostFile);
  unlinkSync(path.join(scoreDir, ghostFile));
  response = await request(`/api/songs/${ghost.id}`, { method: 'DELETE' });
  assert.equal(response.status, 200);

  // null JSON、非法 URL 编码、超限 JSON 报错与 HEAD 静态响应
  for (const [route, method] of [['/api/songs/move', 'POST'], ['/api/folders', 'POST']]) {
    response = await json(route, method, null);
    assert.equal(response.status, 400);
  }
  response = await request('/%E0%A4%A');
  assert.equal(response.status, 400);
  response = await json('/api/songs/batch', 'POST', { ids: Array.from({ length: 2500 }, (_, i) => `id-${i}`), action: 'hide' });
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error, '请求体过大');
  response = await request('/assets/index-CP54DnDJ.js', { method: 'HEAD' });
  assert.equal(response.status, 200);
  assert.ok(Number(response.headers.get('content-length')) > 0);
  assert.equal((await response.arrayBuffer()).byteLength, 0);
});
