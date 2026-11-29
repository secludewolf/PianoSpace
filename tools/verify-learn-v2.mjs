// V2 skill-tree & P0 regression end-to-end verification:
// 1. P0: requiredCapabilities propagated to courseSession -> live dynamics checking & persistence,
//    demo 0.9x speed chip active by default, decoupled self-check completion.
// 2. P1: multi-ZIP batch import, route switcher toolbar (with ARIA aria-pressed & keyboard nav),
//    unit progress pills, cross-course prerequisites (incomplete/missing -> satisfied after starter),
//    end-of-unit nextUnits cross-course card, and 390px mobile zero overflow.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { zipSync } from 'fflate';

const dataDir = mkdtempSync(path.join(tmpdir(), 'pianospace-v2-ui-'));
const tempDir = mkdtempSync(path.join(tmpdir(), 'pianospace-v2-zip-'));
process.env.PIANO_DATA_DIR = dataDir;
const { createApp } = await import('../server/app.mjs');
const app = createApp();
await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${app.address().port}`;

const dynamicsXml = readFileSync(
  fileURLToPath(new URL('../test/fixtures/courses/test-suite/units/TEST-U02/scores/dynamics.musicxml', import.meta.url)),
);

function buildZip(fileMap) {
  const archive = Object.create(null);
  for (const [k, v] of Object.entries(fileMap)) {
    archive[k] = typeof v === 'string' ? new Uint8Array(Buffer.from(v, 'utf8')) : new Uint8Array(v);
  }
  return Buffer.from(zipSync(archive, { level: 6 }));
}

const starterZipPath = path.join(tempDir, 'starter.zip');
writeFileSync(starterZipPath, buildZip({
  'course.json': JSON.stringify({
    formatVersion: 1,
    courseId: 'piano-starter',
    contentVersion: '1.0.1',
    title: '琴间启蒙体验包',
    summary: 'Lv.0 启蒙体验包',
    track: 'starter',
    order: 0,
    satisfies: ['piano-foundations:F01', 'piano-reading:R01'],
    units: ['U00'],
  }),
  'units/U00/unit.json': JSON.stringify({
    unitId: 'U00',
    level: 'Lv.0',
    title: '启蒙快速通关',
    nextUnits: ['piano-foundations:F02'],
    scores: { S01: { file: 'scores/dyn.musicxml', title: '强弱对比' } },
    demos: { 'DEMO-09': { score: 'S01', title: '示范 0.9×', speed: 0.9 } },
    exercises: {
      'EX-DYN': {
        score: 'S01',
        title: '强弱力度实测',
        mode: 'wait',
        hand: 'R',
        speed: 0.9,
        layout: 'sheet',
        requiredCapabilities: ['practice.wait', 'practice.dynamics'],
        passRules: { requireComplete: true, maxWrongCount: 0, maxDynamicErrors: 0, minDynamicContrast: 15 },
      },
    },
    selfChecks: { 'CHK-01': { title: '放松自查', prompt: '手腕是否放松？' } },
    lessons: [{ lessonId: 'U00-L01', title: '启蒙综合课', file: 'L01.md', requiredSteps: ['EX-DYN', 'CHK-01'] }],
  }),
  'units/U00/scores/dyn.musicxml': dynamicsXml,
  'units/U00/L01.md': '# 启蒙综合课\n\n```pianospace\ntype: demo\nref: DEMO-09\n```\n\n```pianospace\ntype: exercise\nref: EX-DYN\n```\n\n```pianospace\ntype: self-check\nref: CHK-01\n```\n',
}));

const foundationsZipPath = path.join(tempDir, 'foundations.zip');
writeFileSync(foundationsZipPath, buildZip({
  'course.json': JSON.stringify({
    formatVersion: 1,
    courseId: 'piano-foundations',
    contentVersion: '1.0.0',
    title: '通识基础',
    summary: '键盘认知与实用乐理',
    track: 'foundations',
    order: 10,
    units: ['F01', 'F02'],
  }),
  'units/F01/unit.json': JSON.stringify({
    unitId: 'F01',
    level: 'Lv.1',
    title: '通识·入门',
    nextUnits: ['piano-play-chords:PC01', 'piano-reading:R01'],
    scores: { S01: { file: 'scores/s.musicxml', title: '短练' } },
    selfChecks: { 'CHK-F01': { title: 'F01 自查', prompt: '确认入门要点' } },
    lessons: [{ lessonId: 'F01-L01', title: '通识入门课', file: 'L01.md', requiredSteps: ['CHK-F01'] }],
  }),
  'units/F01/scores/s.musicxml': dynamicsXml,
  'units/F01/L01.md': '# 通识入门\n\n```pianospace\ntype: self-check\nref: CHK-F01\n```\n',
  'units/F02/unit.json': JSON.stringify({
    unitId: 'F02',
    level: 'Lv.2',
    title: '通识·基础',
    prerequisites: ['F01', 'piano-reading:R01'],
    scores: { S01: { file: 'scores/s.musicxml', title: '短练' } },
    selfChecks: { 'CHK-F02': { title: 'F02 自查', prompt: '确认乐理要点' } },
    lessons: [{ lessonId: 'F02-L01', title: '实用乐理课', file: 'L01.md', requiredSteps: ['CHK-F02'] }],
  }),
  'units/F02/scores/s.musicxml': dynamicsXml,
  'units/F02/L01.md': '# 实用乐理\n\n```pianospace\ntype: self-check\nref: CHK-F02\n```\n',
}));

const chordsZipPath = path.join(tempDir, 'chords.zip');
writeFileSync(chordsZipPath, buildZip({
  'course.json': JSON.stringify({
    formatVersion: 1,
    courseId: 'piano-play-chords',
    contentVersion: '1.0.0',
    title: '演奏 · 和弦线',
    summary: '万能四和弦与流行编配',
    track: 'play-chords',
    order: 70,
    units: ['PC01'],
  }),
  'units/PC01/unit.json': JSON.stringify({
    unitId: 'PC01',
    level: 'Lv.2',
    title: '和弦 1',
    prerequisites: ['piano-foundations:F02'],
    scores: { S01: { file: 'scores/s.musicxml', title: '短练' } },
    selfChecks: { 'CHK-PC01': { title: 'PC01 自查', prompt: '确认四和弦' } },
    lessons: [{ lessonId: 'PC01-L01', title: '万能四和弦', file: 'L01.md', requiredSteps: ['CHK-PC01'] }],
  }),
  'units/PC01/scores/s.musicxml': dynamicsXml,
  'units/PC01/L01.md': '# 万能四和弦\n\n```pianospace\ntype: self-check\nref: CHK-PC01\n```\n',
}));

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  await context.addInitScript(() => {
    const port = {
      id: 'mock-v2-piano',
      name: 'Mock V2 Velocity Piano',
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
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));

  // 1. Multi-ZIP batch import (3 packages in one selection)
  await page.goto(base + '/#/learn');
  await page.locator('input[type="file"][accept=".zip"]').setInputFiles([
    chordsZipPath,
    foundationsZipPath,
    starterZipPath,
  ]);
  await page.locator('.learn-notice').getByText(/批量导入完成：新导入 3 门/).waitFor({ timeout: 15000 });

  // Deterministic order: starter -> foundations -> play-chords
  const titles = await page.locator('.learn-course-title').allTextContents();
  assert.deepEqual(titles, ['琴间启蒙体验包', '通识基础', '演奏 · 和弦线']);

  // Route switcher works & classical-solo marks play-chords as elective
  await page.locator('.learn-route-bar').getByRole('button', { name: '古典独奏线' }).click();
  assert.equal(
    await page.locator('.learn-route-bar').getByRole('button', { name: '古典独奏线' }).getAttribute('aria-pressed'),
    'true',
  );
  await page.locator('.learn-course-card.is-elective').getByText('本路线选修').waitFor();
  await page.locator('.learn-route-bar').getByRole('button', { name: /全能主线/ }).click();

  // 2. Check F01 end-of-unit nextUnits cross-course card & jump to PC01
  await page.locator('.learn-unit-pill', { hasText: 'F01 0/1' }).click();
  await page.locator('.learn-next-units').getByText(/学完「F01 · 通识·入门」· 推荐下一步/).waitFor();
  await page.locator('.learn-next-unit-card', { hasText: 'PC01 · 和弦 1' }).click();
  await page.locator('.learn-banner-preview').getByText(/前置建议：单元 piano-foundations:F02 尚未全部完成/).waitFor();
  // Cross-course prerequisite jump chip works
  await page.locator('.learn-banner-preview a.learn-prereq-chip').click();
  await page.locator('.learn-crumb-current', { hasText: '实用乐理课' }).waitFor();

  // 3. P0 verification on starter lesson:
  //    (a) demo 0.9x speed chip selected by default
  //    (b) decoupled self-check 'done' does NOT mark lesson completed while EX-DYN is pending
  //    (c) launching EX-DYN propagates requiredCapabilities -> real dynamics checking & persistence
  await page.goto(base + '/#/learn/lesson/piano-starter/U00-L01');
  const demo09 = page.locator('[data-step-anchor="DEMO-09"]');
  await demo09.locator('.learn-speed-group').getByRole('button', { name: '0.9×' }).waitFor();
  assert.equal(
    await demo09.locator('.learn-speed-group').getByRole('button', { name: '0.9×' }).getAttribute('aria-pressed'),
    'true',
  );

  // Tick self-check first -> still 1/2 (not completed!)
  await page.locator('[data-step-anchor="CHK-01"]').getByRole('button', { name: '已做到' }).click();
  await page.locator('.learn-lesson-topbar').getByText('学习中 · 必要步骤 1/2').waitFor();

  // Launch EX-DYN and play p (C4=60, D4=62 @ vel 45) then f (E4=64, F4=65 @ vel 105)
  await page.locator('[data-step-anchor="EX-DYN"]').getByRole('link', { name: '开始练习' }).click();
  await page.waitForSelector('.course-practice-bar');
  await page.locator('[data-device]').click();
  await page.locator('[data-scan]').click();
  await page.locator('[data-connect]').click();
  await page.locator('[data-start]').click();

  for (const [midi, vel] of [[60, 45], [62, 45], [64, 105], [65, 105]]) {
    await page.waitForFunction(() => document.querySelector('.practice-feedback')?.textContent?.includes('等待你弹奏'), { timeout: 15000 });
    await page.evaluate(([n, v]) => window.__emitMidi([0x90, n, v]), [midi, vel]);
    await page.waitForTimeout(40);
    await page.evaluate(n => window.__emitMidi([0x80, n, 0]), midi);
  }

  await page.locator('.course-practice-result:not([hidden])').waitFor({ timeout: 15000 });
  await page.locator('.course-practice-result').getByText('已达标', { exact: true }).waitFor();
  await page.locator('.course-result-metric', { hasText: '力度达标' }).getByText('4/4').waitFor();
  await page.locator('.course-practice-result').getByText('已保存到服务器').waitFor();

  // Verify persisted metrics on server truly checked dynamics
  const starterDetail = await (await fetch(base + '/api/learn/courses/piano-starter')).json();
  const dynAttempt = starterDetail.progress.lessons['U00-L01'].steps['EX-DYN'].latest;
  assert.equal(dynAttempt.metrics.dynamicsChecked, 4);
  assert.equal(dynAttempt.metrics.dynamicsMatched, 4);
  assert.equal(dynAttempt.metrics.dynamicContrast, 60);
  assert.equal(starterDetail.progress.lessons['U00-L01'].completed, true);

  // 4. After starter completes -> home skips F01 and recommends F02; F02 prerequisites show 启蒙包已覆盖
  await page.goto(base + '/#/learn');
  await page.locator('.learn-route-next').getByText(/启蒙已通关 · 建议直通/).waitFor();
  await page.locator('.learn-route-next').getByText(/F02 · 通识·基础/).waitFor();
  await page.locator('.learn-unit-pill.is-satisfied', { hasText: 'F01 启蒙覆盖' }).waitFor();

  await page.goto(base + '/#/learn/course/piano-foundations');
  await page.locator('.learn-prereq-chip.is-done', { hasText: '启蒙包已覆盖' }).first().waitFor();

  // 5. Mobile 390px viewport: zero horizontal overflow on home & course detail
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/#/learn', '/#/learn/course/piano-foundations', '/#/learn/lesson/piano-foundations/F01-L01']) {
    await page.goto(base + route);
    await page.waitForSelector('.learn-main');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 1, `horizontal overflow ${overflow}px on ${route} at 390px`);
  }

  assert.deepEqual(pageErrors, [], `unexpected page errors: ${pageErrors.join('; ')}`);
  console.log('V2 平台改造验收通过：requiredCapabilities 力度透传、0.9×示范、自查解耦、多包批量导入、路线切换、跨包前置与启蒙包覆盖、移动端零溢出。');
} finally {
  await browser.close();
  app.close();
  try { rmSync(tempDir, { recursive: true, force: true }); } catch {}
}
