import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreForPlayback, reconcileCrossStaffDim } from '../web/assets/score-hands.js';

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

test('reconcileCrossStaffDim converts rects back to unscaled coordinates under --score-fit', () => {
  const created = [];
  const prevDocument = globalThis.document;
  globalThis.document = {
    createElement() {
      const node = { className: '', style: {} };
      created.push(node);
      return node;
    },
  };
  try {
    const score = { parts: [{ staves: 2 }], notes: [{ staff: 2 }] };
    const visuals = [{ noteIndex: 0, hand: 'R' }];
    const renderer = {
      overlay: { getBoundingClientRect: () => ({ left: 100, top: 50 }) },
      scroller: { style: { getPropertyValue: prop => (prop === '--score-fit' ? '0.5' : '') } },
      noteHeads: new Map([[0, [{ closest: () => ({ getBoundingClientRect: () => ({ left: 120, top: 70, width: 10, height: 8 }) }) }]]]),
      dimLayer: { querySelectorAll: () => [], appendChild() {} },
    };
    reconcileCrossStaffDim(renderer, score, visuals, { R: false, L: true });
    assert.equal(created.length, 1);
    assert.equal(created[0].style.transform, 'translate(38px, 38px)');
    assert.equal(created[0].style.width, '24px');
    assert.equal(created[0].style.height, '20px');
  } finally {
    globalThis.document = prevDocument;
  }
});
