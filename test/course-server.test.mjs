import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { zipSync } from 'fflate';
import { packCourseDirectory, readCourseDirectory } from '../lib/course-package.mjs';

const dataDir = mkdtempSync(path.join(tmpdir(), 'pianospace-course-test-'));
process.env.PIANO_DATA_DIR = dataDir;
const { createApp } = await import('../server/app.mjs');
const app = createApp();
await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${app.address().port}`;
const fixtureDir = fileURLToPath(new URL('./fixtures/courses/test-basic', import.meta.url));

const request = (route, options) => fetch(base + route, options);
const json = (route, method, value) => request(route, {
  method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value),
});

function buildZipWithVersion(version) {
  const files = readCourseDirectory(fixtureDir).files;
  const course = JSON.parse(files.get('course.json').toString('utf8'));
  course.contentVersion = version;
  const archive = Object.create(null);
  for (const [k, v] of files.entries()) archive[k] = new Uint8Array(v);
  archive['course.json'] = new Uint8Array(Buffer.from(JSON.stringify(course, null, 2)));
  return Buffer.from(zipSync(archive, { level: 6 }));
}

after(() => app.close());

test('W1 course storage, SQLite v2 migration, REST API, idempotency, upgrade, and uninstall', async () => {

  // 1. Verify SQLite schema upgraded to v3 and builtin library still intact
  const db = new DatabaseSync(path.join(dataDir, 'piano.sqlite'), { readOnly: true });
  assert.equal(db.prepare('PRAGMA user_version').get().user_version, 3);
  db.close();
  const songsRes = await request('/api/songs');
  assert.equal(songsRes.status, 200);
  assert.equal((await songsRes.json()).songs.length, 1);

  // 2. Empty courses list initially
  let res = await request('/api/learn/courses');
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).courses, []);

  // 3. Import valid ZIP course
  const v1Zip = packCourseDirectory(fixtureDir).zipBytes;
  res = await request('/api/learn/courses/import', {
    method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: v1Zip,
  });
  assert.equal(res.status, 201);
  const imported = await res.json();
  assert.equal(imported.course.courseId, 'test-basic');
  assert.equal(imported.course.contentVersion, '1.0.0');

  // 4. Duplicate same version returns 409; invalid update returns 400 and preserves v1
  res = await request('/api/learn/courses/import', {
    method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: v1Zip,
  });
  assert.equal(res.status, 409);

  res = await request('/api/learn/courses/import', {
    method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: Buffer.from('not-a-zip'),
  });
  assert.equal(res.status, 400);
  const badBody = await res.json();
  assert.ok(Array.isArray(badBody.errors) && badBody.errors.length > 0);

  // 5. Asset serving, HEAD, and path traversal rejection
  res = await request('/api/learn/courses/test-basic/assets/units/TEST-U01/TEST-L01.md');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(await res.text(), /第 1 课：认音与跟拍/);

  res = await request('/api/learn/courses/test-basic/assets/units/TEST-U01/TEST-L01.md', { method: 'HEAD' });
  assert.equal(res.status, 200);
  assert.ok(Number(res.headers.get('content-length')) > 0);
  assert.equal((await res.arrayBuffer()).byteLength, 0);

  res = await request('/api/learn/courses/test-basic/assets/..%2Fpiano.sqlite');
  assert.equal(res.status, 403);

  // 6. Save reading state & verify preview scope isolation
  res = await json('/api/learn/state', 'PUT', {
    scope: 'default', courseId: 'test-basic', lessonId: 'TEST-L01', stepId: 'EX-WAIT-01',
  });
  assert.equal(res.status, 200);
  res = await request('/api/learn/courses?scope=preview');
  assert.equal((await res.json()).state, null);
  res = await request('/api/learn/courses?scope=default');
  assert.equal((await res.json()).state.stepId, 'EX-WAIT-01');

  // 7. Idempotent attempt submission (PUT /api/learn/attempts/:id)
  const waitPayload = {
    scope: 'default', courseId: 'test-basic', contentVersion: '1.0.0',
    lessonId: 'TEST-L01', exerciseId: 'EX-WAIT-01', status: 'completed',
    verifiedByMidi: true, elapsedSeconds: 12.5,
    actualSettings: { mode: 'wait', hand: 'R', speedMin: 0.8, speedMax: 0.8, layout: 'combined' },
    metrics: { totalGroups: 5, completed: 5, skipped: 0, wrongCount: 0 },
    evaluation: { outcome: 'passed', reasons: [] },
  };
  res = await json('/api/learn/attempts/attempt-wait-1', 'PUT', waitPayload);
  assert.equal(res.status, 201);
  assert.equal((await res.json()).duplicate, false);
  res = await json('/api/learn/attempts/attempt-wait-1', 'PUT', waitPayload);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).duplicate, true);

  // Rhythm retry -> reviewItems; then pass
  res = await json('/api/learn/attempts/attempt-rhythm-1', 'PUT', {
    ...waitPayload, exerciseId: 'EX-RHYTHM-01',
    actualSettings: { mode: 'rhythm', hand: 'R', difficulty: 'relaxed', speedMin: 0.8, speedMax: 0.8, layout: 'combined' },
    metrics: { total: 5, matched: 5, accurate: 3, early: 0, late: 2, missed: 0, extra: 0, pending: 0 },
    evaluation: { outcome: 'retry', reasons: ['准确 3 / 要求 ≥ 4'] },
  });
  assert.equal(res.status, 201);

  // Self-check 'hard' -> reviewItems, lesson not completed yet
  res = await json('/api/learn/self-checks', 'PUT', {
    scope: 'default', courseId: 'test-basic', lessonId: 'TEST-L01', checkId: 'CHK-POSTURE-01', result: 'hard',
  });
  assert.equal(res.status, 200);
  res = await request('/api/learn/courses/test-basic');
  let detail = await res.json();
  assert.equal(detail.progress.lessons['TEST-L01'].completed, false);
  assert.equal(detail.progress.reviewItems.length, 2);
  assert.equal(detail.progress.lessons['TEST-L01'].steps['EX-WAIT-01'].attemptCount, 1);

  // Complete rhythm + self-check 'done' -> lesson completed!
  res = await json('/api/learn/attempts/attempt-rhythm-2', 'PUT', {
    ...waitPayload, exerciseId: 'EX-RHYTHM-01',
    actualSettings: { mode: 'rhythm', hand: 'R', difficulty: 'relaxed', speedMin: 0.8, speedMax: 0.8, layout: 'combined' },
    metrics: { total: 5, matched: 5, accurate: 5, early: 0, late: 0, missed: 0, extra: 0, pending: 0 },
    evaluation: { outcome: 'passed', reasons: [] },
  });
  assert.equal(res.status, 201);
  res = await json('/api/learn/self-checks', 'PUT', {
    scope: 'default', courseId: 'test-basic', lessonId: 'TEST-L01', checkId: 'CHK-POSTURE-01', result: 'done',
  });
  assert.equal(res.status, 200);
  res = await request('/api/learn/courses/test-basic');
  detail = await res.json();
  assert.equal(detail.progress.lessons['TEST-L01'].completed, true);
  assert.equal(detail.course.completedLessons, 1);

  // 8. Upgrade course to 1.1.0 -> old attempts retained, steps marked needsRepractice, old dir cleaned
  const v2Zip = buildZipWithVersion('1.1.0');
  res = await request('/api/learn/courses/import', {
    method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: v2Zip,
  });
  assert.equal(res.status, 200);
  const upgraded = await res.json();
  assert.equal(upgraded.updated, true);
  assert.equal(upgraded.course.contentVersion, '1.1.0');
  assert.equal(upgraded.progress.lessons['TEST-L01'].completed, false);
  assert.equal(upgraded.progress.lessons['TEST-L01'].steps['EX-WAIT-01'].needsRepractice, true);
  assert.equal(readdirSync(path.join(dataDir, 'courses')).length, 1);

  // 8b. Manual lesson completion mark, scope isolation, and unmark
  res = await json('/api/learn/lesson-marks', 'PUT', {
    scope: 'default', courseId: 'test-basic', lessonId: 'TEST-L01', completed: true,
  });
  assert.equal(res.status, 200);
  const marked = await res.json();
  assert.equal(marked.progress.lessons['TEST-L01'].completed, true);
  assert.equal(marked.progress.lessons['TEST-L01'].manualCompleted, true);
  assert.equal(marked.progress.lessons['TEST-L01'].completionSource, 'manual');
  // Preview scope remains isolated
  res = await request('/api/learn/courses/test-basic?scope=preview');
  assert.equal((await res.json()).progress.lessons['TEST-L01'].completed, false);
  // Unmark reverts completion cleanly
  res = await json('/api/learn/lesson-marks', 'PUT', {
    scope: 'default', courseId: 'test-basic', lessonId: 'TEST-L01', completed: false,
  });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).progress.lessons['TEST-L01'].completed, false);

  // Self-check 'done' is decoupled from manual lesson marks: while MIDI steps remain pending, lesson stays incomplete
  res = await json('/api/learn/self-checks', 'PUT', {
    scope: 'default', courseId: 'test-basic', lessonId: 'TEST-L01', checkId: 'CHK-POSTURE-01', result: 'done',
  });
  assert.equal(res.status, 200);
  res = await request('/api/learn/courses/test-basic');
  const afterSelfCheckOnly = await res.json();
  assert.equal(afterSelfCheckOnly.progress.lessons['TEST-L01'].completed, false);
  assert.equal(afterSelfCheckOnly.progress.lessons['TEST-L01'].steps['CHK-POSTURE-01'].completed, true);
  assert.equal(afterSelfCheckOnly.progress.lessons['TEST-L01'].completedCount, 1);
  res = await json('/api/learn/self-checks', 'PUT', {
    scope: 'default', courseId: 'test-basic', lessonId: 'TEST-L01', checkId: 'CHK-POSTURE-01', result: 'later',
  });
  assert.equal(res.status, 200);
  res = await request('/api/learn/courses/test-basic');
  assert.equal((await res.json()).progress.lessons['TEST-L01'].completed, false);

  // 9. Backup and restore preserves courses directory
  const restoreTarget = path.join(mkdtempSync(path.join(tmpdir(), 'pianospace-restore-')), 'restored');
  const backupOut = execFileSync(process.execPath, ['scripts/backup.mjs'], {
    env: { ...process.env, PIANO_DATA_DIR: dataDir }, encoding: 'utf8',
  });
  const backupDir = backupOut.match(/备份完成：([^\s（]+)/)?.[1];
  assert.ok(backupDir && existsSync(path.join(backupDir, 'courses')));
  try {
    execFileSync(process.execPath, ['scripts/restore.mjs', backupDir, restoreTarget], { encoding: 'utf8' });
    assert.equal(existsSync(path.join(restoreTarget, 'courses')), true);
    assert.equal(readdirSync(path.join(restoreTarget, 'courses')).length, 1);
  } finally {
    rmSync(backupDir, { recursive: true, force: true });
    rmSync(path.dirname(restoreTarget), { recursive: true, force: true });
  }

  // 10. Uninstall course cascades delete of attempts, self-checks, state, and disk files
  res = await request('/api/learn/courses/test-basic', { method: 'DELETE' });
  assert.equal(res.status, 200);
  assert.equal(readdirSync(path.join(dataDir, 'courses')).length, 0);
  res = await request('/api/learn/courses');
  const afterDelete = await res.json();
  assert.deepEqual(afterDelete.courses, []);
  assert.equal(afterDelete.state.courseId, null);

  // Builtin song library remains completely untouched
  res = await request('/api/songs');
  assert.equal((await res.json()).songs.length, 1);
});

test('cross-course prerequisites, satisfies coverage, nextUnits, and deterministic course ordering', async () => {
  const scoreXml = readCourseDirectory(fixtureDir).files.get('units/TEST-U01/scores/c4-scale.musicxml');

  function makeMiniZip({ courseId, title, track, order, satisfies = [], units }) {
    const archive = Object.create(null);
    archive['course.json'] = new Uint8Array(Buffer.from(JSON.stringify({
      formatVersion: 1,
      courseId,
      contentVersion: '1.0.0',
      title,
      track,
      order,
      satisfies,
      isTestCourse: false,
      units: units.map(u => u.unitId),
    })));
    for (const u of units) {
      archive[`units/${u.unitId}/unit.json`] = new Uint8Array(Buffer.from(JSON.stringify({
        unitId: u.unitId,
        level: u.level || 'Lv.1',
        title: u.title,
        prerequisites: u.prerequisites || [],
        nextUnits: u.nextUnits || [],
        scores: { S01: { file: 'scores/s.musicxml', title: 'S' } },
        selfChecks: { CHK: { title: '自查', prompt: '确认完成' } },
        lessons: [{ lessonId: u.lessonId, title: u.lessonTitle || u.title, file: 'L.md', requiredSteps: ['CHK'] }],
      })));
      archive[`units/${u.unitId}/scores/s.musicxml`] = new Uint8Array(scoreXml);
      archive[`units/${u.unitId}/L.md`] = new Uint8Array(Buffer.from('# 课\n\n```pianospace\ntype: self-check\nref: CHK\n```\n'));
    }
    return Buffer.from(zipSync(archive, { level: 6 }));
  }

  // Import out of order to verify deterministic order sorting
  const foundationsZip = makeMiniZip({
    courseId: 'piano-foundations',
    title: '通识基础',
    track: 'foundations',
    order: 10,
    units: [
      { unitId: 'F01', level: 'Lv.1', title: '通识·入门', lessonId: 'F01-L01', nextUnits: ['piano-reading:R01'] },
      { unitId: 'F02', level: 'Lv.2', title: '通识·基础', lessonId: 'F02-L01', prerequisites: ['F01', 'piano-reading:R01'] },
    ],
  });
  const starterZip = makeMiniZip({
    courseId: 'piano-starter',
    title: '零基础启蒙包',
    track: 'starter',
    order: 0,
    satisfies: ['piano-foundations:F01', 'piano-reading:R01'],
    units: [
      { unitId: 'U00', level: 'Lv.0', title: '启蒙全集', lessonId: 'U00-L01', nextUnits: ['piano-foundations:F02'] },
    ],
  });

  for (const zip of [foundationsZip, starterZip]) {
    const r = await request('/api/learn/courses/import', {
      method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: zip,
    });
    assert.equal(r.status, 201);
  }

  // 1. Courses list sorts starter (order 0) before foundations (order 10) and includes unit summaries
  let list = await (await request('/api/learn/courses')).json();
  assert.deepEqual(list.courses.map(c => c.courseId), ['piano-starter', 'piano-foundations']);
  assert.equal(list.courses[1].units.length, 2);
  assert.deepEqual(list.satisfiedUnits, {});

  // 2. Before completing starter, F02 prerequisites show F01 incomplete & piano-reading:R01 not_installed
  let detail = await (await request('/api/learn/courses/piano-foundations')).json();
  assert.equal(detail.unitLinks.F02.prerequisites[0].status, 'incomplete');
  assert.equal(detail.unitLinks.F02.prerequisites[1].status, 'not_installed');
  assert.equal(detail.unitLinks.F01.nextUnits[0].status, 'not_installed');

  // 3. Complete starter in default scope -> satisfies covers F01 & uninstalled piano-reading:R01!
  const chkRes = await json('/api/learn/self-checks', 'PUT', {
    scope: 'default', courseId: 'piano-starter', lessonId: 'U00-L01', checkId: 'CHK', result: 'done',
  });
  assert.equal(chkRes.status, 200);

  list = await (await request('/api/learn/courses')).json();
  assert.equal(list.satisfiedUnits['piano-foundations:F01'].courseId, 'piano-starter');
  assert.equal(list.satisfiedUnits['piano-reading:R01'].courseId, 'piano-starter');

  detail = await (await request('/api/learn/courses/piano-foundations')).json();
  assert.equal(detail.unitLinks.F02.prerequisites[0].status, 'satisfied');
  assert.equal(detail.unitLinks.F02.prerequisites[1].status, 'satisfied');
  assert.equal(detail.unitLinks.F02.prerequisites[1].satisfiedBy.courseId, 'piano-starter');

  // Preview scope stays completely isolated (starter is NOT completed in preview)
  const previewDetail = await (await request('/api/learn/courses/piano-foundations?scope=preview')).json();
  assert.equal(previewDetail.unitLinks.F02.prerequisites[0].status, 'incomplete');
  assert.equal(previewDetail.unitLinks.F02.prerequisites[1].status, 'not_installed');

  // Clean up
  for (const id of ['piano-starter', 'piano-foundations']) {
    const d = await request(`/api/learn/courses/${id}`, { method: 'DELETE' });
    assert.equal(d.status, 200);
  }
});
