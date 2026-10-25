import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreForPlayback } from '../web/assets/score-hands.js';

test('cross-staff notes keep their voice hand without moving the written note', () => {
  const score = {
    parts: [{ staves: 2 }],
    notes: [
      { voice: '1', staff: 1, measure: 0, onset: 0 },
      { voice: '1', staff: 2, measure: 1, onset: 2 },
      { voice: '2', staff: 2, measure: 1, onset: 0 },
    ],
  };
  const playback = scoreForPlayback(score);
  assert.equal(playback.notes[1].staff, 1);
  assert.equal(score.notes[1].staff, 2);
  assert.equal(playback.notes[2].staff, 2);
});

test('simultaneous unchorded notes sharing a voice stay staff-assigned', () => {
  const score = {
    parts: [{ staves: 2 }],
    notes: [
      { voice: '1', staff: 1, measure: 0, onset: 0 },
      { voice: '1', staff: 2, measure: 0, onset: 0 },
    ],
  };
  assert.equal(scoreForPlayback(score), score);
});

test('scores with separate parts retain part-based hand assignment', () => {
  const score = { parts: [{ staves: 1 }, { staves: 1 }], notes: [] };
  assert.equal(scoreForPlayback(score), score);
});
