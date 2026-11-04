import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { unzipSync } from 'fflate';

const dir = mkdtempSync(path.join(tmpdir(), 'pianospace-library-ui-'));
const service = spawn(process.execPath, ['server/app.mjs'], {
  env: { ...process.env, PIANO_DATA_DIR: dir, PIANO_HOST: '127.0.0.1', PIANO_PORT: '0' },
});
let browser;
try {
  const output = await Promise.race([
    once(service.stdout, 'data').then(([bytes]) => bytes.toString()),
    once(service, 'exit').then(([code]) => { throw Error('测试服务退出 ' + code); }),
  ]);
  const base = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base && !base.endsWith(':0'), output);
  browser = await chromium.launch({ channel: 'chrome' });
  const p = await browser.newPage({ viewport: { width: 390, height: 820 } });
  const original = readFileSync('test/fixtures/simple.musicxml');
  await p.goto(base);
  await p.getByRole('button', { name: /哈农.*1 首/ }).waitFor();
  await p.locator('.manage-folder').evaluate((row, source) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([source], '同名.musicxml'));
    transfer.items.add(new File(['invalid'], 'notes.txt'));
    row.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }));
  }, original.toString());
  await p.getByRole('dialog', { name: '部分文件上传失败' }).getByText(/notes.txt.*不支持/).waitFor();
  await p.locator('dialog input[type=file]').setInputFiles({
    name: '同名.musicxml', mimeType: 'application/octet-stream', buffer: original,
  });
  await p.getByRole('link', { name: '同名', exact: true }).last().waitFor();
  await p.waitForFunction(() => document.querySelectorAll('.manage-song').length === 2);
  const items = (await (await fetch(base + '/api/songs')).json()).songs.filter(s => s.source === 'imported');
  assert.equal(items.length, 2);
  assert.ok(items.every(s => s.folderId === null));
  await p.getByRole('button', { name: '选择', exact: true }).click();
  for (const check of await p.getByRole('checkbox', { name: '选择 同名' }).all()) await check.check();
  const saved = p.waitForEvent('download');
  await p.getByRole('button', { name: '导出', exact: true }).click();
  const file = await saved;
  assert.equal(file.suggestedFilename(), 'PianoSpace-scores.zip');
  const entries = unzipSync(readFileSync(await file.path()));
  assert.deepEqual(Object.keys(entries), ['同名.musicxml', '同名 (2).musicxml']);
  for (const bytes of Object.values(entries)) assert.deepEqual(Buffer.from(bytes), original);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('A01: 混合拖入、失败项更换、根目录和无重复通过。A04: 同名 ZIP 及字节一致通过。');
} finally {
  await browser?.close();
  service.kill();
}
