// W3 browser end-to-end verification: launch course practice from lesson,
// verify preference isolation, explanation drawer pause/close, simulated MIDI
// wait completion -> pass persistence -> return to anchored lesson block, and
// save-failure idempotent retry.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { packCourseDirectory } from '../lib/course-package.mjs';

const dataDir = mkdtempSync(path.join(tmpdir(), 'pianospace-w3-ui-'));
const tempDir = mkdtempSync(path.join(tmpdir(), 'pianospace-w3-zip-'));
process.env.PIANO_DATA_DIR = dataDir;
const { createApp } = await import('../server/app.mjs');
const app = createApp();
await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${app.address().port}`;
const fixtureDir = fileURLToPath(new URL('../test/fixtures/courses/test-basic', import.meta.url));
const zipPath = path.join(tempDir, 'test-basic.zip');
writeFileSync(zipPath, packCourseDirectory(fixtureDir).zipBytes);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  // Inject deterministic mock Web MIDI input before page scripts run
  await context.addInitScript(() => {
    const port = {
      id: 'mock-piano-1',
      name: 'Mock W3 Piano',
      state: 'connected',
      onmidimessage: null,
      async open() {},
      async close() { this.onmidimessage = null; },
    };
    const inputs = new Map([[port.id, port]]);
    const access = { inputs, onstatechange: null };
    navigator.requestMIDIAccess = async () => access;
    window.__emitMidi = (bytes) => {
      port.onmidimessage?.({ data: new Uint8Array(bytes), timeStamp: performance.now() });
    };
  });

  const page = await context.newPage();
  page.on('pageerror', err => console.error('W3 PAGEERROR:', err));

  // 1. Seed a free-play preference in localStorage to verify isolation
  await page.goto(base + '/#/learn');
  await page.evaluate(() => {
    localStorage.setItem('pianospace.waterfall.view.v1:builtin/hanon-01', 'sheet');
  });

  // 2. Import TEST-00 course and navigate to TEST-L01
  await page.locator('input[type="file"][accept=".zip"]').setInputFiles(zipPath);
  await page.getByRole('link', { name: '琴间功能测试课程' }).click();
  await page.getByRole('link', { name: /第 1 课：认音与跟拍/ }).click();
  await page.waitForSelector('.learn-article');

  // 3. Enter EX-WAIT-01 course practice
  const waitCard = page.locator('[data-step-anchor="EX-WAIT-01"]');
  await waitCard.getByRole('link', { name: '开始练习' }).click();
  await page.waitForSelector('.course-practice-bar');
  await page.waitForSelector('.practice-bar:not([hidden])');
  assert.equal(await page.locator('[data-mode]').inputValue(), 'wait');
  assert.equal(await page.locator('[data-hand]').inputValue(), 'R');

  // 4. Open and close explanation drawer
  await page.getByRole('button', { name: '查看讲解' }).click();
  await page.locator('.course-explain-drawer:not([hidden])').waitFor();
  await page.locator('.course-explain-drawer').getByRole('button', { name: '收起讲解' }).click();
  await page.locator('.course-explain-drawer').waitFor({ state: 'hidden' });

  // 5. Connect mock MIDI, start wait practice, and play C4-D4-E4-F4-G4
  await page.locator('[data-device]').click();
  await page.locator('[data-scan]').click();
  await page.locator('[data-connect]').click();
  await page.locator('[data-start]').click();

  for (const midi of [60, 62, 64, 65, 67]) {
    await page.waitForFunction(() => document.querySelector('.practice-feedback')?.textContent?.includes('等待你弹奏'), { timeout: 15000 });
    await page.evaluate(n => window.__emitMidi([0x90, n, 100]), midi);
    await page.waitForTimeout(40);
    await page.evaluate(n => window.__emitMidi([0x80, n, 0]), midi);
  }

  // 6. Verify passed result & server persistence
  await page.locator('.course-practice-result:not([hidden])').waitFor({ timeout: 15000 });
  await page.locator('.course-practice-result').getByText('已达标', { exact: true }).waitFor();
  await page.locator('.course-practice-result').getByText('已保存到服务器').waitFor();

  // Verify free-play localStorage preference was untouched
  assert.equal(
    await page.evaluate(() => localStorage.getItem('pianospace.waterfall.view.v1:builtin/hanon-01')),
    'sheet',
  );

  // 7. Return to lesson block and verify anchored passed badge
  await page.locator('.course-practice-result').getByRole('link', { name: '返回原教材块' }).click();
  await page.waitForSelector('.learn-article');
  await page.locator('[data-step-anchor="EX-WAIT-01"].is-anchored').waitFor();
  await page.locator('[data-step-anchor="EX-WAIT-01"]').getByText('已达标', { exact: true }).waitFor();

  // 8. Enter EX-RHYTHM-01 and test save failure + idempotent retry via unverified self-practice
  await page.locator('[data-step-anchor="EX-RHYTHM-01"]').getByRole('link', { name: '开始练习' }).click();
  await page.waitForSelector('.course-practice-bar');
  let failOnce = true;
  await page.route('**/api/learn/attempts/*', async route => {
    if (failOnce) {
      failOnce = false;
      return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: '模拟离线' }) });
    }
    return route.continue();
  });

  await page.getByRole('button', { name: '无 MIDI 自主练完成' }).click();
  await page.locator('.course-practice-result').getByText(/尚未保存/).waitFor();
  await page.locator('.course-practice-result').getByRole('button', { name: '重试保存' }).click();
  await page.locator('.course-practice-result').getByText('已保存到服务器').waitFor();

  // Confirm server stored exactly 1 attempt for EX-RHYTHM-01
  const detail = await (await fetch(base + '/api/learn/courses/test-basic')).json();
  assert.equal(detail.progress.lessons['TEST-L01'].steps['EX-RHYTHM-01'].attemptCount, 1);

  console.log('W3 浏览器验证通过：课内练习桥接、偏好隔离、讲解侧栏、模拟 MIDI 等我弹达标、返回原块锚点及保存失败幂等重试。');
} finally {
  await browser.close();
  app.close();
  rmSync(tempDir, { recursive: true, force: true });
}
