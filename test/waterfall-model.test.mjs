import test from 'node:test';
import assert from 'node:assert/strict';
import { projectWindow, keyboardRange, scoreSeconds, beatAtSeconds } from '../web/assets/waterfall-model.js';

const timeline = { minMidi: 60, maxMidi: 62, total: 8,
  tempo: [{ beat: 0, bpm: 120 }], ticks: [{ beat: 0, accent: true }],
  instances: [{ start: 0, length: 4, measure: 0, beats: 4, beatType: 4 },
    { start: 4, length: 4, measure: 0, beats: 4, beatType: 4 }],
  events: [{ midi: 60, hand: 'R', start: 0, end: 2 },
    { midi: 48, hand: 'L', start: 0, end: 1 },
    { midi: 62, hand: 'R', start: 2, end: 3 }] };
const frame = { phase: 'paused', position: 0, currentSpeed: 1,
  waitingSeconds: 0, showHands: { L: true, R: true }, loop: null };

test('keyboard presets use standard fixed ranges and auto follows the whole song', () => {
  for (const [mode, range, keys] of [
    ['full', [21, 108], 88], ['76', [28, 103], 76], ['61', [36, 96], 61],
  ]) {
    const actual = keyboardRange({ minMidi: 0, maxMidi: 127 }, mode);
    assert.deepEqual(actual, range);
    assert.equal(actual[1] - actual[0] + 1, keys);
  }
  const song = { minMidi: 48, maxMidi: 84 };
  assert.deepEqual(keyboardRange(song, 'auto'), keyboardRange(song));
  assert.deepEqual(keyboardRange(song, 'unknown'), keyboardRange(song));
  const [lo, hi] = keyboardRange(song);
  assert.ok(lo < song.minMidi && hi > song.maxMidi);
});

test('score progress integrates tempo changes instead of assuming a single BPM', () => {
  const changing = { ...timeline, tempo: [{ beat: 0, bpm: 120 }, { beat: 4, bpm: 60 }] };
  assert.equal(scoreSeconds(changing, 2), 1);
  assert.equal(scoreSeconds(changing, 6), 4);
  assert.equal(scoreSeconds(changing, 8), 6);
  assert.equal(beatAtSeconds(changing, 4), 6);
});

test('arpeggio onset across a tempo boundary matches the audio seconds offset', () => {
  const changing = { ...timeline, tempo: [{ beat: 0, bpm: 120 }, { beat: 1, bpm: 60 }],
    events: [{ midi: 64, hand: 'R', start: .99, end: 2, arpIndex: 2 }] };
  const note = projectWindow(changing, frame).notes[0];
  assert.ok(Math.abs(note.startDistance - 1.055) < 1e-6);
});

test('simultaneous hands on the same pitch remain two distinct notes', () => {
  const overlap = { ...timeline, events: [
    { midi: 60, hand: 'L', start: 0, end: 2 },
    { midi: 60, hand: 'R', start: 0, end: 1 }] };
  const notes = projectWindow(overlap, frame).notes;
  assert.deepEqual(notes.map(note => note.hand), ['L', 'R']);
  assert.equal(notes[0].startDistance, notes[1].startDistance);
  for (const [minMidi, maxMidi] of [[0, 0], [127, 127], [21, 108]]) {
    const [lo, hi] = keyboardRange({ minMidi, maxMidi });
    assert.ok(lo >= 0 && hi <= 127 && lo <= minMidi && hi >= maxMidi);
  }
});

test('chords arrive together, sustained notes cross the line and rest remains empty', () => {
  const result = projectWindow(timeline, { ...frame, position: .5 });
  assert.equal(result.notes[0].startDistance, -.5);
  assert.equal(result.notes[1].startDistance, -.5);
  assert.equal(result.notes[0].endDistance, 1.5);
  assert.equal(result.notes[2].endDistance, 2.5);
  assert.deepEqual(result.boundaries, [{ kind: 'repeat', distance: 3.5 }]);
});

test('short loops repeat within four beats and clip sustained notes at B', () => {
  const result = projectWindow(timeline, { ...frame, loop: { a: 0, b: 1 } });
  assert.equal(result.spans.length, 4);
  assert.equal(result.notes.length, 8);
  assert.equal(result.notes[0].endDistance, 1);
  assert.equal(new Set(result.notes.map(note => note.id)).size, 8);
});

test('loop does not retrigger notes that began before A', () => {
  const result = projectWindow(timeline, { ...frame, position: 1, loop: { a: 1, b: 2 } });
  assert.equal(result.notes.length, 1);
});

test('entry floor persists after a loop gap or seek, including a speed segment', () => {
  const result = projectWindow(timeline, { ...frame, phase: 'playing', position: 1.5,
    entryBeat: 1, currentSpeed: 1.25 });
  assert.ok(result.notes.every(note => note.midi !== 60));
  assert.ok(result.notes.some(note => note.midi === 62));
});

test('waiting at loop A does not preview pre-A sustained notes as retriggered', () => {
  const result = projectWindow(timeline, { ...frame, phase: 'loopGap', position: 1,
    waitingSeconds: .25, loop: { a: 1, b: 2 }, loopGap: true });
  assert.equal(result.notes.length, 0);
  assert.equal(result.spans[0].kind, 'gap');
  assert.equal(result.spans[1].fresh, true);
  assert.equal(result.boundaries[0].kind, 'loop');
});

test('waiting uses the entry tempo and speed; hidden hands do not change range', () => {
  const result = projectWindow(timeline, { ...frame, waitingSeconds: 1,
    currentSpeed: .5, showHands: { L: false, R: true } });
  assert.equal(result.spans[0].windowEnd, 1);
  assert.equal(result.notes[0].startDistance, 1);
  assert.ok(result.notes.every(note => note.hand === 'R'));
  const [lo, hi] = keyboardRange(timeline);
  assert.ok(hi - lo >= 12 && lo < 60 && hi > 62);
  assert.equal(projectWindow(timeline, { ...frame, phase: 'ended' }).notes.length, 0);
});

test('waterfall preserves explicit fingering for both hands and leaves missing fingers empty', () => {
  const source = { ...timeline, events: [
    { midi: 60, hand: 'R', start: 0, end: 2, finger: '3' },
    { midi: 60, hand: 'L', start: 0, end: 2, finger: '1' },
    { midi: 64, hand: 'R', start: 0, end: 2 },
  ] };
  assert.deepEqual(projectWindow(source, frame).notes.map(n => [n.hand, n.finger]),
    [['R', '3'], ['L', '1'], ['R', '']]);
});
