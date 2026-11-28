// Author CLI: validate a course directory or ZIP package against the W0 contract.
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { readCourseDirectory, readCourseZip } from '../../lib/course-package.mjs';

const target = process.argv[2];
if (!target) {
  console.error('用法：node tools/course/validate.mjs <课程目录或.zip路径>');
  process.exit(1);
}

const resolved = path.resolve(target);
let result;
try {
  const stat = statSync(resolved);
  result = stat.isDirectory()
    ? readCourseDirectory(resolved)
    : readCourseZip(readFileSync(resolved));
} catch (error) {
  console.error(JSON.stringify({ ok: false, errors: [{ code: 'READ_FAILED', file: target, pointer: '', message: error.message }] }, null, 2));
  process.exit(1);
}

if (!result.ok) {
  console.error(JSON.stringify({ ok: false, errors: result.errors }, null, 2));
  process.exit(1);
}

const { manifest } = result;
const totalLessons = manifest.units.reduce((sum, u) => sum + u.lessons.length, 0);
console.log(JSON.stringify({
  ok: true,
  courseId: manifest.courseId,
  contentVersion: manifest.contentVersion,
  title: manifest.title,
  isTestCourse: manifest.isTestCourse,
  units: manifest.units.length,
  lessons: totalLessons,
  unsupportedCapabilities: manifest.unsupportedCapabilities,
}, null, 2));
