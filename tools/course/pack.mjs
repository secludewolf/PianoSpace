// Author CLI: validate and pack a course directory into a distributable ZIP.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { packCourseDirectory } from '../../lib/course-package.mjs';

const [sourceDir, outputZip] = process.argv.slice(2);
if (!sourceDir || !outputZip) {
  console.error('用法：node tools/course/pack.mjs <课程目录> <输出.zip路径>');
  process.exit(1);
}

const result = packCourseDirectory(sourceDir);
if (!result.ok) {
  console.error(JSON.stringify({ ok: false, errors: result.errors }, null, 2));
  process.exit(1);
}

const dest = path.resolve(outputZip);
mkdirSync(path.dirname(dest), { recursive: true });
writeFileSync(dest, result.zipBytes);
console.log(JSON.stringify({
  ok: true,
  output: dest,
  bytes: result.zipBytes.length,
  sha256: result.sha256,
  courseId: result.manifest.courseId,
  contentVersion: result.manifest.contentVersion,
}, null, 2));
