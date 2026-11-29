// W5 full platform acceptance test against test-suite (TEST-01~08):
// SVG image rendering, dual-demo audio mutual exclusion, unsupported capability
// fallback self-check, jump-ahead prerequisite banner without auto-completing
// prerequisites, preview scope isolation, course version upgrade (needsRepractice),
// and cascading uninstall.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { zipSync } from 'fflate';
import { packCourseDirectory, readCourseDirectory } from '../lib/course-package.mjs';

const dataDir = mkdtempSync(path.join(tmpdir(), 'pianospace-w5-ui-'));
const tempDir = mkdtempSync(path.join(tmpdir(), 'pianospace-w5-zip-'));
process.env.PIANO_DATA_DIR = dataDir;
const { createApp } = await import('../server/app.mjs');
const app = createApp();
await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${app.address().port}`;
const suiteDir = fileURLToPath(new URL('../test/fixtures/courses/test-suite', import.meta.url));
const v1ZipPath = path.join(tempDir, 'test-suite-1.0.0.zip');
const v2ZipPath = path.join(tempDir, 'test-suite-1.1.0.zip');
writeFileSync(v1ZipPath, packCourseDirectory(suiteDir).zipBytes);

const suiteFiles = readCourseDirectory(suiteDir).files;
const v2Course = JSON.parse(suiteFiles.get('course.json').toString('utf8'));
v2Course.contentVersion = '1.1.0';
const archiveV2 = Object.create(null);
for (const [k, v] of suiteFiles.entries()) archiveV2[k] = new Uint8Array(v);
archiveV2['course.json'] = new Uint8Array(Buffer.from(JSON.stringify(v2Course, null, 2)));
writeFileSync(v2ZipPath, Buffer.from(zipSync(archiveV2, { level: 6 })));

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const page = await context.newPage();
  page.on('pageerror', err => console.error('W5 PAGEERROR:', err));

  // 1. Import test-suite 1.0.0
  await page.goto(base + '/#/learn');
  await page.locator('input[type="file"][accept=".zip"]').setInputFiles(v1ZipPath);
  await page.getByRole('link', { name: '琴间平台完整功能测试集' }).click();

  // 2. TEST-01/02: SVG image loads & dual demo blocks are mutually exclusive
  await page.getByRole('link', { name: /第 1 课：正文与双示范互斥/ }).click();
  await page.waitForSelector('.learn-md-img');
  const imgComplete = await page.locator('.learn-md-img').evaluate(img => img.complete && img.naturalWidth > 0);
  assert.equal(imgComplete, true, 'SVG image should load cleanly');

  const demo1 = page.locator('[data-step-anchor="DEMO-01"]');
  const demo2 = page.locator('[data-step-anchor="DEMO-02"]');
  await demo1.locator('.learn-demo-score svg .vf-stavenote').first().waitFor({ timeout: 15000 });
  const demo1Metrics = await demo1.locator('.learn-demo-score').evaluate(el => ({
    height: Math.round(el.getBoundingClientRect().height),
    notes: el.querySelectorAll('.vf-stavenote').length,
  }));
  assert.equal(demo1Metrics.notes, 4, `expected 4 rendered notes in demo1, got ${demo1Metrics.notes}`);
  assert.ok(demo1Metrics.height < 220, `expected compact demo score height < 220px, got ${demo1Metrics.height}px`);
  await demo1.locator('.learn-speed-group').getByRole('button', { name: '1.25×' }).click();
  assert.equal(
    await demo1.locator('.learn-speed-group').getByRole('button', { name: '1.25×' }).getAttribute('aria-pressed'),
    'true',
  );
  await demo1.getByRole('button', { name: '试听示范' }).click();
  await page.waitForFunction(() => document.querySelector('[data-step-anchor="DEMO-01"]')?.dataset.demoPlaying === 'true');
  await page.waitForFunction(() => document.querySelector('[data-step-anchor="DEMO-01"] .play-cursor')?.style.display === 'block');
  await demo2.getByRole('button', { name: '试听示范' }).click();
  await page.waitForFunction(() =>
    document.querySelector('[data-step-anchor="DEMO-02"]')?.dataset.demoPlaying === 'true' &&
    document.querySelector('[data-step-anchor="DEMO-01"]')?.dataset.demoPlaying === 'false',
  );
  await demo2.getByRole('button', { name: '停止' }).click();

  // Complete TEST-L01 self-check in default scope
  await page.locator('[data-step-anchor="CHK-READ-01"]').getByRole('button', { name: '已做到' }).click();
  await page.getByText('短课已完成（1/1）').waitFor();

  // 3. TEST-08: practice.duration, practice.dynamics & practice.rest are supported, while media.audio blocks auto-eval & offers fallback self-check
  await page.locator('.learn-sidebar').getByRole('link', { name: '第 2 课：练习与能力降级', exact: true }).click();
  const holdCard = page.locator('[data-step-anchor="EX-HOLD-01"]');
  await holdCard.waitFor();
  assert.equal(await holdCard.getByRole('link', { name: '开始练习' }).count(), 1);
  const dynCard = page.locator('[data-step-anchor="EX-DYN-01"]');
  assert.equal(await dynCard.getByRole('link', { name: '开始练习' }).count(), 1);
  const restCard = page.locator('[data-step-anchor="EX-REST-01"]');
  assert.equal(await restCard.getByRole('link', { name: '开始练习' }).count(), 1);
  const mediaCard = page.locator('[data-step-anchor="EX-MEDIA-01"]');
  await mediaCard.getByText(/media\.audio/).waitFor();
  assert.equal(await mediaCard.getByRole('link', { name: '开始练习' }).count(), 0);
  await mediaCard.getByRole('button', { name: '改为自查（未自动验证）' }).click();
  await page.locator('[data-step-anchor="CHK-HOLD-01"].is-anchored').waitFor();

  // Manual lesson completion toggle & revert
  await page.locator('.learn-lesson-topbar').getByRole('button', { name: '手动标记已完成' }).click();
  await page.locator('.learn-lesson-topbar').getByText(/已完成（手动/).waitFor();
  await page.locator('.learn-lesson-topbar').getByRole('button', { name: '取消手动标记' }).click();
  await page.locator('.learn-lesson-topbar').getByText(/学习中/).waitFor();

  // 4. TEST-06: Jump ahead to TEST-U03 shows prerequisite banner without blocking or faking prior completion
  await page.locator('.learn-sidebar').getByRole('link', { name: '第 3 课：自由跳课检查', exact: true }).click();
  await page.getByText(/前置建议：单元 TEST-U02 尚未全部完成/).waitFor();
  await page.locator('[data-step-anchor="CHK-JUMP-01"]').getByRole('button', { name: '已做到' }).click();
  await page.getByText('短课已完成（1/1）').waitFor();

  // 5. Author preview scope isolation: switching to preview shows 0/3 completed
  await page.getByRole('link', { name: '学习', exact: true }).click();
  await page.locator('.learn-course-card').getByText('已完成 2 / 3 课').waitFor();
  await page.getByRole('button', { name: '学习中心更多选项' }).click();
  await page.getByLabel('作者预览空间').check();
  await page.locator('.learn-course-card').getByText('已完成 0 / 3 课').waitFor();
  await page.getByRole('button', { name: '学习中心更多选项' }).click();
  await page.getByLabel('作者预览空间').uncheck();
  await page.locator('.learn-course-card').getByText('已完成 2 / 3 课').waitFor();

  // 6. TEST-07: Upgrade course to 1.1.0 retains history & resets current-version completion cleanly
  await page.locator('input[type="file"][accept=".zip"]').setInputFiles(v2ZipPath);
  await page.locator('.learn-course-card').getByText('v1.1.0').waitFor();
  await page.locator('.learn-course-card').getByText('已完成 0 / 3 课').waitFor();

  // 7. Uninstall removes course cleanly
  await page.getByRole('button', { name: '更多操作 · 琴间平台完整功能测试集' }).click();
  await page.getByRole('button', { name: '卸载课程' }).click();
  await page.locator('.learn-dialog').getByRole('button', { name: '确认卸载' }).click();
  await page.getByText('尚未安装课程包').waitFor();

  console.log('W5 完整平台验收通过：SVG 插图、双示范互斥、能力缺失替代自查、提前跳课前置提示、作者预览隔离、课程升级与卸载清理。');
} finally {
  await browser.close();
  app.close();
  rmSync(tempDir, { recursive: true, force: true });
}
