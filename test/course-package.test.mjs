import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';
import { packCourseDirectory, readCourseDirectory, readCourseZip, validateCourseFiles } from '../lib/course-package.mjs';

const fixtureDir = fileURLToPath(new URL('./fixtures/courses/test-basic', import.meta.url));

test('TEST-00 fixture directory validates, packs to ZIP, and round-trips cleanly', () => {
  const dirResult = readCourseDirectory(fixtureDir);
  assert.equal(dirResult.ok, true, JSON.stringify(dirResult.errors));
  assert.equal(dirResult.manifest.courseId, 'test-basic');
  assert.equal(dirResult.manifest.isTestCourse, true);
  assert.equal(dirResult.manifest.units.length, 1);

  const packed = packCourseDirectory(fixtureDir);
  assert.equal(packed.ok, true);
  assert.match(packed.sha256, /^[a-f0-9]{64}$/);

  const zipResult = readCourseZip(packed.zipBytes);
  assert.equal(zipResult.ok, true);
  assert.deepEqual(zipResult.manifest, dirResult.manifest);
});

test('course package validation rejects unsafe paths, disallowed files, broken refs, and bad MusicXML', () => {
  const base = readCourseDirectory(fixtureDir).files;

  // Path traversal & disallowed extension
  const badPath = new Map(base);
  badPath.set('../escape.md', Buffer.from('# bad'));
  badPath.set('units/TEST-U01/evil.js', Buffer.from('alert(1)'));
  const res1 = validateCourseFiles(badPath);
  assert.equal(res1.ok, false);
  assert.ok(res1.errors.some(e => e.code === 'INVALID_PATH'));
  assert.ok(res1.errors.some(e => e.code === 'DISALLOWED_EXTENSION'));

  // Case-insensitive duplicate path
  const dupPath = new Map(base);
  dupPath.set('COURSE.JSON', base.get('course.json'));
  const res2 = validateCourseFiles(dupPath);
  assert.equal(res2.ok, false);
  assert.ok(res2.errors.some(e => e.code === 'DUPLICATE_PATH'));

  // Broken MusicXML score
  const badScore = new Map(base);
  badScore.set('units/TEST-U01/scores/c4-scale.musicxml', Buffer.from('<score-partwise><part><measure><note><rest/></note></measure></part></score-partwise>'));
  const res3 = validateCourseFiles(badScore);
  assert.equal(res3.ok, false);
  assert.ok(res3.errors.some(e => e.code === 'INVALID_SCORE_CONTENT'));

  // Duplicate step anchor & unreferenced required step
  const badMd = new Map(base);
  badMd.set('units/TEST-U01/TEST-L01.md', Buffer.from('```pianospace\ntype: exercise\nref: EX-WAIT-01\n```\n```pianospace\ntype: exercise\nref: EX-WAIT-01\n```\n'));
  const res4 = validateCourseFiles(badMd);
  assert.equal(res4.ok, false);
  assert.ok(res4.errors.some(e => e.code === 'DUPLICATE_STEP_ANCHOR'));
  assert.ok(res4.errors.some(e => e.code === 'UNREFERENCED_REQUIRED_STEP'));

  // Known unsupported capability is allowed and reported; practice.duration requires rhythm mode; unknown capability fails
  const withUnsupported = new Map(base);
  const unitObj = JSON.parse(base.get('units/TEST-U01/unit.json').toString('utf8'));
  unitObj.exercises['EX-WAIT-01'].requiredCapabilities = ['practice.wait', 'media.audio'];
  withUnsupported.set('units/TEST-U01/unit.json', Buffer.from(JSON.stringify(unitObj)));
  const res5 = validateCourseFiles(withUnsupported);
  assert.equal(res5.ok, true);
  assert.deepEqual(res5.manifest.units[0].exercises['EX-WAIT-01'].unsupportedCapabilities, ['media.audio']);

  unitObj.exercises['EX-WAIT-01'].requiredCapabilities = ['practice.wait', 'practice.rest'];
  withUnsupported.set('units/TEST-U01/unit.json', Buffer.from(JSON.stringify(unitObj)));
  const resRestWait = validateCourseFiles(withUnsupported);
  assert.equal(resRestWait.ok, false);
  assert.ok(resRestWait.errors.some(e => e.code === 'INVALID_CAPABILITY_MODE'));

  unitObj.exercises['EX-WAIT-01'].requiredCapabilities = ['practice.wait', 'practice.duration'];
  withUnsupported.set('units/TEST-U01/unit.json', Buffer.from(JSON.stringify(unitObj)));
  const resDurWait = validateCourseFiles(withUnsupported);
  assert.equal(resDurWait.ok, false);
  assert.ok(resDurWait.errors.some(e => e.code === 'INVALID_CAPABILITY_MODE'));

  unitObj.exercises['EX-WAIT-01'].requiredCapabilities = ['practice.unknown'];
  withUnsupported.set('units/TEST-U01/unit.json', Buffer.from(JSON.stringify(unitObj)));
  const res6 = validateCourseFiles(withUnsupported);
  assert.equal(res6.ok, false);
  assert.ok(res6.errors.some(e => e.code === 'UNKNOWN_CAPABILITY'));

  // Invalid / empty ZIP
  assert.equal(readCourseZip(Buffer.alloc(0)).ok, false);
  assert.equal(readCourseZip(Buffer.from('not-a-zip')).ok, false);
  assert.equal(readCourseZip(Buffer.from(zipSync({ 'readme.md': new Uint8Array([35]) }))).ok, false);
});

test('author CLI tools validate and pack fixture course end-to-end', () => {
  const tempDir = mkdtempSync(path.join(tmpdir(), 'pianospace-cli-'));
  const zipOut = path.join(tempDir, 'test-basic.zip');
  try {
    const valOut = JSON.parse(execFileSync(process.execPath, ['tools/course/validate.mjs', fixtureDir], { encoding: 'utf8' }));
    assert.equal(valOut.ok, true);
    assert.equal(valOut.courseId, 'test-basic');

    const packOut = JSON.parse(execFileSync(process.execPath, ['tools/course/pack.mjs', fixtureDir, zipOut], { encoding: 'utf8' }));
    assert.equal(packOut.ok, true);
    assert.ok(packOut.bytes > 0);

    const valZipOut = JSON.parse(execFileSync(process.execPath, ['tools/course/validate.mjs', zipOut], { encoding: 'utf8' }));
    assert.equal(valZipOut.ok, true);
    assert.equal(valZipOut.contentVersion, '1.0.0');
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('v2 skill-tree metadata (track, order, satisfies, level, cross-course refs) and difficulty/rhythmTolerance compatibility', () => {
  const base = readCourseDirectory(fixtureDir).files;

  // Valid v2 metadata + legacy rhythmTolerance fallback
  const validFiles = new Map(base);
  const courseObj = JSON.parse(base.get('course.json').toString('utf8'));
  courseObj.track = 'starter';
  courseObj.order = 0;
  courseObj.satisfies = ['piano-foundations:F01', 'piano-reading:R01'];
  validFiles.set('course.json', Buffer.from(JSON.stringify(courseObj)));

  const unitObj = JSON.parse(base.get('units/TEST-U01/unit.json').toString('utf8'));
  unitObj.level = 'Lv.1';
  unitObj.prerequisites = ['TEST-U00', 'piano-reading:R01'];
  unitObj.nextUnits = ['piano-rhythm:B01', 'piano-technique:T01'];
  delete unitObj.exercises['EX-RHYTHM-01'].difficulty;
  unitObj.exercises['EX-RHYTHM-01'].rhythmTolerance = 'standard';
  validFiles.set('units/TEST-U01/unit.json', Buffer.from(JSON.stringify(unitObj)));

  const okRes = validateCourseFiles(validFiles);
  assert.equal(okRes.ok, true, JSON.stringify(okRes.errors));
  assert.equal(okRes.manifest.track, 'starter');
  assert.equal(okRes.manifest.order, 0);
  assert.deepEqual(okRes.manifest.satisfies, ['piano-foundations:F01', 'piano-reading:R01']);
  assert.equal(okRes.manifest.units[0].level, 'Lv.1');
  assert.deepEqual(okRes.manifest.units[0].prerequisites, ['TEST-U00', 'piano-reading:R01']);
  assert.deepEqual(okRes.manifest.units[0].nextUnits, ['piano-rhythm:B01', 'piano-technique:T01']);
  assert.equal(okRes.manifest.units[0].exercises['EX-RHYTHM-01'].difficulty, 'standard');

  // Invalid v2 fields & conflicting difficulty/rhythmTolerance
  const badFiles = new Map(base);
  const badCourse = JSON.parse(base.get('course.json').toString('utf8'));
  badCourse.track = 'invalid-track';
  badCourse.order = -1;
  badCourse.satisfies = ['F01']; // must include courseId:unitId
  badFiles.set('course.json', Buffer.from(JSON.stringify(badCourse)));

  const badUnit = JSON.parse(base.get('units/TEST-U01/unit.json').toString('utf8'));
  badUnit.level = 'Lv.9';
  badUnit.prerequisites = ['bad:ref:extra'];
  badUnit.nextUnits = ['bad/ref'];
  badUnit.exercises['EX-RHYTHM-01'].difficulty = 'relaxed';
  badUnit.exercises['EX-RHYTHM-01'].rhythmTolerance = 'standard';
  badFiles.set('units/TEST-U01/unit.json', Buffer.from(JSON.stringify(badUnit)));

  const badRes = validateCourseFiles(badFiles);
  assert.equal(badRes.ok, false);
  for (const code of ['INVALID_TRACK', 'INVALID_ORDER', 'INVALID_SATISFIES', 'INVALID_LEVEL', 'INVALID_PREREQUISITES', 'INVALID_NEXT_UNITS', 'CONFLICTING_DIFFICULTY']) {
    assert.ok(badRes.errors.some(e => e.code === code), `expected error code ${code}, got ${JSON.stringify(badRes.errors)}`);
  }
});
