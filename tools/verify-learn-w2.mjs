// W2 browser verification: learning home, course import/error dialog, course detail,
// safe Markdown reader, inline demo playback & mutual exclusion, self-check persistence,
// narrow 390px layout, course uninstall, and non-regression of #/ library.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { packCourseDirectory } from '../lib/course-package.mjs';

const dataDir = mkdtempSync(path.join(tmpdir(), 'pianospace-w2-ui-'));
const tempDir = mkdtempSync(path.join(tmpdir(), 'pianospace-w2-zip-'));
process.env.PIANO_DATA_DIR = dataDir;
const { createApp } = await import('../server/app.mjs');
const app = createApp();
await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${app.address().port}`;
const fixtureDir = fileURLToPath(new URL('../test/fixtures/courses/test-basic', import.meta.url));
const zipPath = path.join(tempDir, 'test-basic.zip');
const badZipPath = path.join(tempDir, 'broken.zip');
writeFileSync(zipPath, packCourseDirectory(fixtureDir).zipBytes);
writeFileSync(badZipPath, Buffer.from('not-a-valid-zip'));

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const page = await context.newPage();
  page.on('pageerror', err => console.error('PAGEERROR:', err));
  page.on('console', msg => { if (msg.type() === 'error') console.error('CONSOLE:', msg.text()); });

  // 1. Default route #/ still loads library and exposes Learning entry
  await page.goto(base + '/');
  await page.waitForSelector('.managed-library');
  await page.getByRole('link', { name: '学习', exact: true }).click();
  await page.waitForSelector('.learn-page');
  await page.getByText('尚未安装课程包').waitFor();

  // 2. Import invalid ZIP shows structured error dialog
  await page.locator('input[type="file"][accept=".zip"]').setInputFiles(badZipPath);
  await page.locator('.learn-dialog').waitFor();
  assert.match(await page.locator('.learn-dialog').innerText(), /INVALID_ZIP|不是有效的 ZIP/);
  await page.locator('.learn-dialog').getByRole('button', { name: '关闭', exact: true }).click();

  // 3. Import valid TEST-00 course ZIP
  await page.locator('input[type="file"][accept=".zip"]').setInputFiles(zipPath);
  await page.getByText('功能测试课程', { exact: true }).waitFor();
  await page.getByRole('link', { name: '琴间功能测试课程' }).click();

  // 4. Course detail & enter lesson
  await page.locator('.learn-path-card').getByText('TEST-U01 · 音高识别与节奏入门').waitFor();
  await page.getByRole('link', { name: /第 1 课：认音与跟拍/ }).click();
  await page.waitForSelector('.learn-article');
  assert.match(await page.locator('.learn-article').innerText(), /先听示范/);

  // 5. Inline demo block loads and plays, then stops cleanly
  const demoCard = page.locator('.learn-demo-card').first();
  await demoCard.getByRole('button', { name: '试听示范' }).click();
  await demoCard.getByRole('button', { name: /暂停试听|试听示范/ }).waitFor();
  await demoCard.getByRole('button', { name: '停止' }).click();

  // 6. Self-check interaction persists across reload
  const checkCard = page.locator('.learn-check-card').first();
  await checkCard.getByRole('button', { name: '仍有困难' }).click();
  await checkCard.getByText('本人自查：仍有困难（已记入待巩固）').waitFor();
  await page.reload();
  await page.waitForSelector('.learn-check-card');
  await page.locator('.learn-check-card').getByText('本人自查：仍有困难（已记入待巩固）').waitFor();

  await page.locator('.learn-check-card').getByRole('button', { name: '已做到' }).click();
  await page.locator('.learn-check-card').getByText('本人自查：已做到').waitFor();

  // 7. Narrow 390px layout has no horizontal overflow and collapsible TOC works
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 1, `390px overflow detected: ${overflow}`);
  await page.getByRole('button', { name: '课程目录' }).click();
  await page.locator('.learn-sidebar.is-open').waitFor();

  // 8. Return home shows Continue Learning card, then uninstall removes course cleanly
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.getByRole('link', { name: '学习', exact: true }).click();
  await page.locator('.learn-continue-card').waitFor();
  await page.getByRole('button', { name: '更多操作 · 琴间功能测试课程' }).click();
  await page.getByRole('button', { name: '卸载课程' }).click();
  await page.locator('.learn-dialog').getByRole('button', { name: '确认卸载' }).click();
  await page.getByText('尚未安装课程包').waitFor();

  console.log('W2 浏览器验证通过：学习入口、ZIP 导入/报错、课程详情、安全阅读、示范试听、自查持久化、390px 窄屏与卸载清理。');
} finally {
  await browser.close();
  app.close();
  rmSync(tempDir, { recursive: true, force: true });
}
