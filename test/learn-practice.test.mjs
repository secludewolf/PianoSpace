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

  // practice.duration maxShortHold rule
  const durEx = { mode: 'rhythm', passRules: { requireComplete: true, maxMissed: 0, maxShortHold: 0, minHoldRatio: 0.75 } };
  assert.equal(
    evaluatePracticePass(durEx, {
      status: 'completed', verifiedByMidi: true,
      metrics: { total: 3, matched: 3, accurate: 3, missed: 0, extra: 0, pending: 0, durationChecked: 3, durationHeld: 3, shortHold: 0 },
    }).outcome,
    'passed',
  );
  const shortFail = evaluatePracticePass(durEx, {
    status: 'completed', verifiedByMidi: true,
    metrics: { total: 3, matched: 3, accurate: 3, missed: 0, extra: 0, pending: 0, durationChecked: 3, durationHeld: 2, shortHold: 1 },
  });
  assert.equal(shortFail.outcome, 'retry');
  assert.match(shortFail.reasons[0], /早放 1 音/);

  // practice.dynamics maxDynamicErrors & minDynamicContrast
  const dynEx = { mode: 'wait', passRules: { requireComplete: true, maxWrongCount: 0, maxDynamicErrors: 0, minDynamicContrast: 15 } };
  assert.equal(
    evaluatePracticePass(dynEx, {
      status: 'completed', verifiedByMidi: true,
      metrics: { totalGroups: 4, completed: 4, skipped: 0, wrongCount: 0, dynamicsChecked: 4, dynamicsMatched: 4, dynamicsErrors: 0, dynamicContrast: 35 },
    }).outcome,
    'passed',
  );
  const dynFail = evaluatePracticePass(dynEx, {
    status: 'completed', verifiedByMidi: true,
    metrics: { totalGroups: 4, completed: 4, skipped: 0, wrongCount: 0, dynamicsChecked: 4, dynamicsMatched: 2, dynamicsErrors: 2, dynamicContrast: 8 },
  });
  assert.equal(dynFail.outcome, 'retry');
  assert.equal(dynFail.reasons.length, 2);

  // practice.rest maxRestViolations
  const restEx = { mode: 'rhythm', passRules: { requireComplete: true, maxMissed: 0, maxRestViolations: 0 } };
  assert.equal(
    evaluatePracticePass(restEx, {
      status: 'completed', verifiedByMidi: true,
      metrics: { total: 2, matched: 2, accurate: 2, missed: 0, extra: 0, pending: 0, restsChecked: 2, restsClean: 2, restViolations: 0 },
    }).outcome,
    'passed',
  );
  const restFail = evaluatePracticePass(restEx, {
    status: 'completed', verifiedByMidi: true,
    metrics: { total: 2, matched: 2, accurate: 2, missed: 0, extra: 0, pending: 0, restsChecked: 2, restsClean: 1, restViolations: 1 },
  });
  assert.equal(restFail.outcome, 'retry');
  assert.match(restFail.reasons[0], /休止未静音 1 处/);
});
