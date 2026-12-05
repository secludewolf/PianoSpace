// Unified W5 teaching platform verification suite.
import { execFileSync } from 'node:child_process';

const steps = [
  ['CLI validate test-basic', ['tools/course/validate.mjs', 'test/fixtures/courses/test-basic']],
  ['CLI validate test-suite', ['tools/course/validate.mjs', 'test/fixtures/courses/test-suite']],
  ['CLI validate piano-starter', ['tools/course/validate.mjs', 'courses/piano-starter']],
  ['CLI validate piano-foundations', ['tools/course/validate.mjs', 'courses/piano-foundations']],
  ['CLI validate piano-reading', ['tools/course/validate.mjs', 'courses/piano-reading']],
  ['CLI validate piano-rhythm', ['tools/course/validate.mjs', 'courses/piano-rhythm']],
  ['CLI validate piano-technique', ['tools/course/validate.mjs', 'courses/piano-technique']],
  ['CLI validate piano-integration', ['tools/course/validate.mjs', 'courses/piano-integration']],
  ['CLI validate piano-play-melody', ['tools/course/validate.mjs', 'courses/piano-play-melody']],
  ['CLI validate piano-play-chords', ['tools/course/validate.mjs', 'courses/piano-play-chords']],
  ['W2 browser verification', ['tools/verify-learn-w2.mjs']],
  ['W3 browser verification', ['tools/verify-learn-w3.mjs']],
  ['W5 full platform acceptance', ['tools/verify-learn-w5.mjs']],
  ['V2 skill-tree & P0 regression', ['tools/verify-learn-v2.mjs']],
];

for (const [label, args] of steps) {
  console.log(`RUN ${label}`);
  execFileSync(process.execPath, args, { stdio: 'inherit' });
}
console.log('ALL LEARN VERIFICATION STEPS PASSED');
