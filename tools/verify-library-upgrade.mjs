import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

const workspace = mkdtempSync(path.join(tmpdir(), 'piano-library-upgrade-'));
const current = path.join(workspace, 'current');
const backup = path.join(workspace, 'backup');
const previous = execFileSync('git', ['show', 'v0.3.2:server/app.mjs'], { encoding: 'utf8' });
const schema = previous.match(/db\.exec\(\x60(PRAGMA foreign_keys[\s\S]*?)\x60\);/)?.[1];
assert.ok(schema, '无法定位旧版数据库建表定义');
const text = readFileSync('test/fixtures/simple.musicxml', 'utf8')
  .replace(/<work-title>[^<]*<\/work-title>/, '<work-title>Original Sonata</work-title>');
const bytes = Buffer.from(text);
mkdirSync(path.join(current, 'scores'), { recursive: true });
writeFileSync(path.join(current, 'scores', 'legacy-key'), bytes);
const db = new DatabaseSync(path.join(current, 'piano.sqlite'));
db.exec(schema);
db.prepare('INSERT INTO folders VALUES (?,?,?)').run('legacy-folder', '旧目录', 1);
db.prepare('INSERT INTO songs VALUES (?,?,?,?,?,?,?,?)')
  .run('legacy-song', '我的旧名称', 'original.musicxml', 'musicxml', 2, 'legacy-folder', bytes.length, 'legacy-key');
db.close();
cpSync(current, backup, { recursive: true });
mkdirSync('.local', { recursive: true });
const rollbackDir = mkdtempSync(path.join(path.resolve('.local'), 'library-rollback-'));
const firstManaged = path.join(rollbackDir, 'first-managed.mjs');
writeFileSync(firstManaged, execFileSync('git', ['show', 'e5db60f:server/app.mjs']));
const start = async module => {
  const args = module ? ['--input-type=module', '-e',
    'const {createApp}=await import(process.argv[1]);const server=createApp();server.listen(0,"127.0.0.1",()=>console.log("http://127.0.0.1:"+server.address().port));',
    pathToFileURL(module).href] : ['server/app.mjs'];
  const child = spawn(process.execPath, args, {
    env: { ...process.env, PIANO_PORT: '0', PIANO_HOST: '127.0.0.1', PIANO_DATA_DIR: current },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const [out] = await Promise.race([
    once(child.stdout, 'data'),
    once(child, 'exit').then(([code]) => { throw Error('服务提前退出 ' + code); }),
  ]);
  return { child, base: out.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0] };
};
const stop = async child => {
  const ended = once(child, 'exit');
  child.kill();
  await ended;
};
let builtinId;
for (let pass = 0; pass < 4; pass++) {
  const { child, base } = await start(pass === 1 ? firstManaged : undefined);
  try {
    const { songs, folders } = await (await fetch(base + '/api/songs')).json();
    const legacy = songs.find(row => row.id === 'legacy-song');
    assert.equal(legacy.title, '我的旧名称');
    assert.equal(legacy.originalTitle, 'Original Sonata');
    assert.equal(legacy.filename, 'original.musicxml');
    assert.equal(legacy.folderId, 'legacy-folder');
    assert.equal(folders.find(row => row.id === legacy.folderId).name, '旧目录');
    assert.deepEqual(Buffer.from(await (await fetch(base + '/api/songs/legacy-song/download')).arrayBuffer()), bytes);
    const builtin = await fetch(base + '/api/builtin/hanon-01');
    if (pass === 0) {
      assert.equal(builtin.status, 200);
      builtinId = (await builtin.json()).id;
    } else if (pass === 1) {
      assert.equal(builtin.status, 200);
      assert.equal((await builtin.json()).id, builtinId);
      const change = async action => {
        const response = await fetch(base + '/api/songs/batch', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: [builtinId], action }),
        });
        assert.equal((await response.json()).results[0].ok, true);
      };
      await change('hide');
      assert.ok((await (await fetch(base + '/api/songs?visibility=hidden')).json()).songs.some(row => row.id === builtinId));
      await change('restore');
      assert.ok((await (await fetch(base + '/api/songs')).json()).songs.some(row => row.id === builtinId));
      await change('delete');
    } else {
      assert.equal(builtin.status, 410);
      assert.ok(!songs.some(row => row.source === 'builtin'));
      assert.equal((await fetch(base + '/api/songs/' + builtinId)).status, 404);
    }
  } finally { await stop(child); }
}
const restored = new DatabaseSync(path.join(backup, 'piano.sqlite'), { readOnly: true });
assert.equal(restored.prepare('PRAGMA user_version').get().user_version, 0);
assert.equal(restored.prepare('SELECT title FROM songs WHERE id = ?').get('legacy-song').title, '我的旧名称');
restored.close();
assert.deepEqual(readFileSync(path.join(backup, 'scores', 'legacy-key')), bytes);
const oldModule = path.join(rollbackDir, 'app.mjs');
writeFileSync(oldModule, previous);
const old = spawn(process.execPath, ['--input-type=module', '-e',
  'const {createApp}=await import(process.argv[1]);const server=createApp();server.listen(0,"127.0.0.1",()=>console.log(server.address().port));',
  pathToFileURL(oldModule).href], { env: { ...process.env, PIANO_DATA_DIR: backup } });
try {
  const [output] = await Promise.race([
    once(old.stdout, 'data'),
    once(old, 'exit').then(([code]) => { throw Error('旧版服务提前退出 ' + code); }),
  ]);
  const base = 'http://127.0.0.1:' + Number(output.toString().trim());
  const { songs } = await (await fetch(base + '/api/songs')).json();
  assert.deepEqual(songs.map(row => [row.id, row.title]), [['legacy-song', '我的旧名称']]);
  assert.deepEqual(Buffer.from(await (await fetch(base + '/api/songs/legacy-song')).arrayBuffer()), bytes);
} finally {
  if (old.exitCode === null && old.signalCode === null) await stop(old);
}
console.log('旧库迁移、原谱字节、早期曲库版本删除后升级及重启、v0.3.2 使用旧备份启动通过。');
