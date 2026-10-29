import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { readPlayerFrame } from '../web/assets/waterfall-player.js';

// Exercise the actual generated transport, with only the audio hardware and
// clock replaced. No browser/application global is exposed in production.
function transportHarness() {
  const source = readFileSync(new URL('../web/assets/page-Do55fU4S.js', import.meta.url), 'utf8');
  const start = source.indexOf('var ye=.15,T=25');
  const end = source.indexOf(',Ce={R:', start);
  assert.ok(start >= 0 && end > start, 'pinned transport boundary exists');
  let now = 0;
  const sounds = [];
  const context = {
    y: () => now, o: () => 0, c: async () => {}, t: () => {}, s: () => {},
    ce: (...args) => sounds.push(args),
    le: () => 120, ue: (_tl, beat) => beat / 2, de: (_tl, sec) => sec * 2,
    ge: () => 0, w: (events, beat) => {
      const index = events.findIndex(event => event.start >= beat);
      return index < 0 ? events.length : index;
    },
    window: { setInterval: () => 1, clearInterval: () => {} }, clearInterval: () => {},
  };
  const Transport = runInNewContext(`${source.slice(start, end)};Se`, context);
  const timeline = { total: 8, events: [{ midi: 60, hand: 'R', start: 0, end: .5, velocity: .8 }],
    ticks: [], instances: [{ start: 0, beats: 4, beatType: 4 }] };
  const player = new Transport(timeline, { countIn: true, sound: { L: true, R: true }, loopGap: true, loopAccel: true });
  return { player, sounds, clock: value => { now = value; } };
}

test('real transport count-in, loop gap and acceleration retain the display phase', async () => {
  const { player, clock } = transportHarness();
  player.loop = { a: 0, b: 1 }; player.speed = .5;
  await player.play();
  let frame = readPlayerFrame(player, 0, { L: true, R: true });
  assert.equal(frame.phase, 'countIn');
  assert.ok(frame.waitingSeconds > 4);
  clock(4.95); player.pump();
  clock(5.1); player.pump();
  frame = readPlayerFrame(player, 5.1, { L: true, R: true });
  assert.equal(frame.phase, 'loopGap');
  assert.equal(frame.currentSpeed, .55);
  assert.equal(frame.position, 0);
  assert.ok(frame.waitingSeconds > 3);
  player.setSpeed(.75);
  assert.equal(readPlayerFrame(player, 5.1, { L: true, R: true }).phase, 'loopGap');
  player.pause();
  const paused = readPlayerFrame(player, 5.1, { L: true, R: true });
  assert.equal(paused.phase, 'paused');
  assert.equal(readPlayerFrame(player, 50, { L: true, R: true }).waitingSeconds, paused.waitingSeconds);
  player.dispose();
});

test('real transport seek preserves playback and replaces obsolete segments', async () => {
  const { player, clock } = transportHarness();
  player.opts.countIn = false;
  await player.play(); clock(.3); player.seek(4);
  assert.equal(player.state, 'playing');
  assert.equal(player.segs.length, 1);
  assert.equal(player.segs[0].anchorBeat, 4);
  player.setSpeed(1.25);
  assert.equal(readPlayerFrame(player, .3, { L: true, R: true }).entryBeat, 4);
  player.pause();
  assert.equal(player.state, 'stopped');
  assert.ok(player.position >= 4);
  assert.equal(readPlayerFrame(player, 9, { L: true, R: true }).entryBeat, 4);
  player.seek(2);
  assert.equal(readPlayerFrame(player, 9, { L: true, R: true }).entryBeat, undefined);
  player.dispose();
});
