import test from 'node:test';
import assert from 'node:assert/strict';
import { readPlayerFrame, readKeyboardGeometry, readScoreSystem } from '../web/assets/waterfall-player.js';

test('display reads the supplied audio segment and copies mutable hand/loop state', () => {
  const transport = { state: 'playing', position: 8, speed: 1,
    tl: { total: 24 }, loop: { a: 8, b: 10 },
    opts: { loopGap: true, loopAccel: true }, accelBase: .5,
    segAt: now => ({ anchorTime: now + .75, anchorBeat: 8, speed: .6, displayPhase: 'loopGap' }),
    countdown: () => 2 };
  const shown = { L: true, R: false };
  const frame = readPlayerFrame(transport, 12, shown);
  assert.equal(frame.phase, 'loopGap');
  assert.equal(frame.waitingSeconds, .75);
  assert.equal(frame.currentSpeed, .6);
  frame.loop.a = 1; frame.showHands.L = false;
  assert.equal(transport.loop.a, 8);
  assert.equal(shown.L, true);
  transport.state = 'stopped';
  assert.equal(readPlayerFrame(transport, 12, shown).phase, 'paused');
  transport.position = 24;
  assert.equal(readPlayerFrame(transport, 12, shown).phase, 'ended');
});

test('keyboard snapshot preserves actual black-key positions without sharing objects', () => {
  const keyboard = { cssW: 500, cssH: 100, lo: 60, hi: 72,
    geom: new Map([[61, { x: 30, w: 20, black: true }]]) };
  const result = readKeyboardGeometry(keyboard);
  assert.deepEqual(result.keys.get(61), { x: 30, w: 20, black: true });
  result.keys.get(61).x = 0;
  assert.equal(keyboard.geom.get(61).x, 30);
});

test('score system follows renderer mapping rather than estimated row height', () => {
  const renderer = { measureSystem: [0, 0, 1], systems: [
    { top: 10, bottom: 200, measures: [0, 1] },
    { top: 230, bottom: 440, measures: [2] }] };
  assert.deepEqual(readScoreSystem(renderer, 2), {
    index: 1, top: 230, bottom: 440, measures: [2] });
  assert.equal(readScoreSystem(renderer, 9), null);
});

test('combined score includes marks beyond both staff edges on the current system', () => {
  const first = { top: 20, bottom: 180, measures: [0] };
  const second = { top: 220, bottom: 380, measures: [1] };
  const renderer = {
    measureSystem: [0, 1], systems: [first, second],
    osmd: { GraphicSheet: { MusicPages: [{ MusicSystems: [
      { StaffLines: [{}] }, { StaffLines: [{}, {}] },
    ] }] } },
    content: { getBoundingClientRect: () => ({ top: -50 }) },
    host: { querySelectorAll: () => [
      { top: -48, bottom: 120, height: 168 },
      { top: 135, bottom: 230, height: 95 },
      { top: 240, bottom: 395, height: 155 },
    ].map(bounds => ({ getBoundingClientRect: () => bounds })) },
  };
  assert.deepEqual(readScoreSystem(renderer, 1, true), {
    index: 1, top: 185, bottom: 445, measures: [1],
  });
  assert.equal(readScoreSystem(renderer, 1).bottom, 380);
});
