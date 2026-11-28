// Unified W5 teaching platform verification suite.
import { execFileSync } from 'node:child_process';

const steps = [
  ['CLI validate test-basic', ['tools/course/validate.mjs', 'test/fixtures/courses/test-basic']],
  ['CLI validate test-suite', ['tools/course/validate.mjs', 'test/fixtures/courses/test-suite']],
  ['W2 browser verification', ['tools/verify-learn-w2.mjs']],
  ['W3 browser verification', ['tools/verify-learn-w3.mjs']],
  ['W5 full platform acceptance', ['tools/verify-learn-w5.mjs']],
];

for (const [label, args] of steps) {
  console.log(`RUN ${label}`);
  execFileSync(process.execPath, args, { stdio: 'inherit' });
}
console.log('ALL LEARN VERIFICATION STEPS PASSED');
