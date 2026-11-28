import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCourseAttemptPayload, evaluatePracticePass } from '../web/assets/learn-practice.js';

test('evaluatePracticePass handles wait mode pass, skip/wrong failures, and aborted attempts', () => {
  const ex = { mode: 'wait', passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 } };
  assert.deepEqual(
    evaluatePracticePass(ex, { status: 'completed', verifiedByMidi: true, metrics: { totalGroups: 5, completed: 5, skipped: 0, wrongCount: 1 } }),
    { outcome: 'passed', reasons: [] },
  );
  const failed = evaluatePracticePass(ex, {
    status: 'completed', verifiedByMidi: true,
    metrics: { totalGroups: 5, completed: 4, skipped: 1, wrongCount: 3 },
  });
  assert.equal(failed.outcome, 'retry');
  assert.equal(failed.reasons.length, 3);

  const aborted = evaluatePracticePass(ex, {
    status: 'aborted', verifiedByMidi: true,
    metrics: { totalGroups: 5, completed: 2, skipped: 0, wrongCount: 0 },
  });
  assert.equal(aborted.outcome, 'retry');
  assert.match(aborted.reasons[0], /未完整/);
});

test('evaluatePracticePass handles rhythm mode rules, rule-less practice, and unverified self-practice', () => {
  const ex = { mode: 'rhythm', passRules: { requireComplete: true, minMatched: 5, minAccurate: 4, maxMissed: 0, maxExtra: 1 } };
  assert.equal(
    evaluatePracticePass(ex, {
      status: 'completed', verifiedByMidi: true,
      metrics: { total: 5, matched: 5, accurate: 4, early: 0, late: 1, missed: 0, extra: 0, pending: 0 },
    }).outcome,
    'passed',
  );
  const lowAcc = evaluatePracticePass(ex, {
    status: 'completed', verifiedByMidi: true,
    metrics: { total: 5, matched: 5, accurate: 3, early: 0, late: 2, missed: 0, extra: 2, pending: 0 },
  });
  assert.equal(lowAcc.outcome, 'retry');
  assert.equal(lowAcc.reasons.length, 2);

  // No passRules -> practiced
  assert.equal(
    evaluatePracticePass({ mode: 'rhythm', passRules: null }, { status: 'completed', verifiedByMidi: true, metrics: { total: 5 } }).outcome,
    'practiced',
  );

  // Without MIDI -> unverified
  const payload = buildCourseAttemptPayload(
    { scope: 'default', courseId: 'test-basic', contentVersion: '1.0.0', lessonId: 'TEST-L01', exerciseId: 'EX-RHYTHM-01', mode: 'rhythm', passRules: ex.passRules },
    { attemptId: 'att-1', status: 'completed', verifiedByMidi: false, elapsedSeconds: 0, actualSettings: { mode: 'rhythm' }, metrics: {} },
  );
  assert.equal(payload.evaluation.outcome, 'unverified');
  assert.equal(payload.verifiedByMidi, false);
});
