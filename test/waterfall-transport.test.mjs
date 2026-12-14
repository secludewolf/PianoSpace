import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { readPlayerFrame } from '../web/assets/waterfall-player.js';
import { createPracticeController } from '../web/assets/practice-controller.js';
import { MidiInput } from '../lib/midi-input.js';
import { createMockAccess } from '../tools/midi/mock.js';
import { arpeggioOffset } from '../web/assets/waterfall-model.js';

// Exercise the actual generated transport, with only the audio hardware and
// clock replaced. No browser/application global is exposed in production.
function transportHarness(extraContext = {}) {
  const source = readFileSync(new URL('../web/assets/page-Do55fU4S.js', import.meta.url), 'utf8');
  const start = source.indexOf('var ye=.15,T=25');
  const end = source.indexOf(',Ce={R:', start);
  assert.ok(start >= 0 && end > start, 'pinned transport boundary exists');
  let now = 0;
  const sounds = [];
  const ticks = [];
  const context = {
    arpeggioOffset,
    y: () => now, o: () => 0, c: async () => {}, t: () => {}, s: (...args) => ticks.push(args),
    ce: (...args) => sounds.push(args),
    le: () => 120, ue: (_tl, beat) => beat / 2, de: (_tl, sec) => sec * 2,
    ge: () => 0, w: (events, beat) => {
      const index = events.findIndex(event => event.start >= beat);
      return index < 0 ? events.length : index;
    },
    window: { setInterval: () => 1, clearInterval: () => {} }, clearInterval: () => {},
    ...extraContext,
  };
  const Transport = runInNewContext(`${source.slice(start, end)};Se`, context);
  const timeline = { total: 8, events: [{ midi: 60, hand: 'R', start: 0, end: .5, velocity: .8 }],
    ticks: [], instances: [{ start: 0, beats: 4, beatType: 4 }] };
  const player = new Transport(timeline, { countIn: true, sound: { L: true, R: true }, loopGap: true, loopAccel: true });
  return { player, sounds, ticks, clock: value => { now = value; } };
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

test('practice gate clips lookahead sound and ticks before the boundary even with delayed UI', async () => {
  const {player,clock,sounds,ticks}=transportHarness();
  player.opts.countIn=false;
  player.opts.metronome=true;
  player.tl.ticks=[{beat:0,accent:true},{beat:1,accent:false}];
  player.tickStarts=player.tl.ticks.map(t=>({start:t.beat}));
  player.tl.events=[{midi:48,hand:'L',start:0,end:4,velocity:.8},{midi:60,hand:'R',start:1,end:2,velocity:.8}];
  player.setPracticeGate(1);
  await player.play(); clock(.5); player.pump();
  assert.equal(sounds.length,1);
  assert.equal(ticks.length,1);
  assert.equal(sounds[0][2],.5);
  clock(5);player.pump();
  assert.equal(player.position,1);
  assert.equal(player.practiceWaiting,true);
  assert.equal(sounds.length,1);
  player.releasePracticeGate(3);
  clock(5.1);player.pump();
  assert.equal(sounds.filter(s=>s[0]===60).length,1);
  assert.equal(ticks.length,2);
  assert.equal(sounds.filter(s=>s[0]===48).length,2);
  assert.ok(player.position>1);
  player.dispose();
});

test('gate at entry releases exactly once without count-in or position restart', async()=>{
  const {player,clock,sounds}=transportHarness();player.opts.countIn=false;
  player.setPracticeGate(0);await player.play();clock(.2);player.pump();
  assert.equal(player.position,0);assert.equal(sounds.length,0);
  player.releasePracticeGate(null);clock(.3);player.pump();
  assert.equal(sounds.length,1);assert.ok(player.position>0);
  player.dispose();
});

test('practice speed change cancels committed voices and reschedules at the same beat',async()=>{
  const {player,clock}=transportHarness();player.opts.countIn=false;
  const notes=[],cancellations=[];
  player.practiceAudio={schedule:(...args)=>notes.push(args),stopAll:()=>cancellations.push(true)};
  player.tl.events=[{midi:48,hand:'L',start:0,end:4,velocity:.8},{midi:60,hand:'R',start:1,end:2,velocity:.8}];
  await player.play();clock(.48);player.pump();
  const beat=player.beatAt(.48).beat;
  player.setSpeed(2);
  assert.equal(cancellations.length,1);
  assert.equal(player.segs[0].anchorBeat,beat);
  assert.equal(player.segs[0].speed,2);
  clock(.7);player.pump();
  const restarted=notes.filter(n=>n[0]===60).at(-1);
  assert.ok(Math.abs(restarted[1]-(.49+(1-beat)/4))<1e-9);
  player.dispose();assert.equal(cancellations.length,2);
});

test('arpeggio delayed past a gate is not scheduled with a negative duration',async()=>{
  const {player,clock,sounds}=transportHarness();player.opts.countIn=false;
  player.tl.events=[{midi:64,hand:'L',start:0,end:2,arpIndex:4,velocity:.8}];
  player.setPracticeGate(.1);await player.play();clock(.2);player.pump();
  assert.equal(sounds.length,0);
  player.releasePracticeGate(null);clock(.4);player.pump();
  assert.equal(sounds.length,1);assert.ok(sounds[0][1]>.21);assert.ok(sounds[0][2]>0);
  player.dispose();
});

test('practice speed change during count-in preserves its deadline and first gate',async()=>{
  const {player,clock}=transportHarness();const notes=[];
  player.practiceAudio={schedule:(...args)=>notes.push(args),stopAll:()=>{}};
  player.setPracticeGate(0);await player.play();const deadline=player.segs[0].anchorTime;
  clock(.5);player.setSpeed(1.25);
  assert.equal(player.segAt(.5).anchorTime,deadline);assert.equal(notes.length,0);
  clock(deadline+.01);player.pump();assert.equal(player.practiceWaiting,true);
  player.releasePracticeGate(null);clock(deadline+.05);player.pump();
  assert.equal(notes.length,1);assert.equal(player.currentSpeed,1.25);player.dispose();
});

test('MIDI device events release real transport gates and disconnect pauses without restarting',async()=>{
  const {player,clock}=transportHarness();let now=0;player.opts.countIn=false;
  player.tl.minMidi=60;player.tl.maxMidi=60;player.tl.tempo=[{beat:0,bpm:120}];
  player.tl.events=[{midi:60,hand:'R',start:0,end:.5},{midi:60,hand:'R',start:1,end:1.5}];
  const access=createMockAccess(),port=access.add('p');let attacks=0,stops=0;
  const bank=()=>({schedule(){},attack(){attacks++;return {release(){},stop(){}};},stopAll(){stops++;},dispose(){}});
  const controller=createPracticeController({transport:player,timeline:player.tl,MidiInput,requestAccess:async()=>access,inputAudio:bank(),accompaniment:bank(),audioNow:()=>now,performanceNow:()=>now*1000});
  await controller.input.connect();await controller.input.select('p');controller.setInputSound(true);
  await controller.startWait();now=.2;clock(now);port.emit([144,60,90],0);
  assert.equal(controller.lastInput.note,60);assert.equal(controller.lastInput.velocity,90);
  assert.equal(controller.model.completed,0);port.emit([128,60,0],190);port.emit([144,60,90],200);
  assert.equal(controller.model.completed,1);assert.equal(player.practiceGate,1);assert.equal(attacks,2);
  now=.8;clock(now);port.emit([144,60,90],800);assert.equal(controller.model.completed,1);
  port.emit([128,60,0],801);port.emit([144,60,90],802);assert.equal(controller.model.completed,2);
  access.remove('p');assert.equal(player.state,'stopped');assert.equal(controller.phase,'disconnected');
  assert.equal(controller.lastInput,null);
  assert.equal(controller.model.held.size,0);assert.ok(stops>0);
  controller.setSounds({otherHand:false,demo:true});assert.equal(player.opts.sound.L,false);assert.equal(player.opts.sound.R,true);
  await controller.dispose();assert.equal(player.opts.sound.L,true);assert.equal(player.opts.sound.R,true);
});

test('rhythm controller maps MIDI timestamp to actual transport and resumes pending targets',async()=>{
  const {player,clock}=transportHarness();let now=0;player.opts.countIn=false;
  player.tl.tempo=[{beat:0,bpm:120}];player.tl.events=[{midi:60,hand:'R',start:1,end:1.5},{midi:62,hand:'R',start:2,end:2.5}];
  const access=createMockAccess(),port=access.add('p');
  const bank=()=>({schedule(){},attack(){return {release(){},stop(){}};},stopAll(){},dispose(){}});
  const controller=createPracticeController({transport:player,timeline:player.tl,MidiInput,requestAccess:async()=>access,inputAudio:bank(),accompaniment:bank(),audioNow:()=>now,performanceNow:()=>now*1000});
  await controller.input.connect();await controller.input.select('p');await controller.startRhythm('R','standard');
  now=.7;clock(now);port.emit([144,60,90],560);
  assert.equal(controller.model.snapshot().accurate,1);port.emit([128,60,0],701);
  now=.8;clock(now);controller.pause();now=10;clock(now);controller.update();assert.equal(controller.model.snapshot().missed,0);
  await controller.resume();const target=controller.model.index.targets.find(t=>t.midi===62),at=controller.model.times.get(target.id);
  assert.ok(at>10000);now=at/1000;clock(now);port.emit([144,62,90],at);
  assert.equal(controller.model.snapshot().accurate,2);assert.equal(controller.model.snapshot().extra,0);
  await controller.dispose();
});

test('waiting loop archives each round, applies acceleration, and excludes active pause time',async()=>{
  const {player,clock}=transportHarness();let now=0;player.opts.countIn=false;player.opts.loopGap=false;player.speed=.75;
  player.loop={a:0,b:1};player.tl.tempo=[{beat:0,bpm:120}];player.tl.events=[{midi:60,hand:'R',start:0,end:.5}];
  const access=createMockAccess(),port=access.add('p');const bank=()=>({schedule(){},attack(){return {release(){},stop(){}};},stopAll(){},dispose(){}});
  const controller=createPracticeController({transport:player,timeline:player.tl,MidiInput,requestAccess:async()=>access,inputAudio:bank(),accompaniment:bank(),audioNow:()=>now,performanceNow:()=>now*1000});
  await controller.input.connect();await controller.input.select('p');await controller.startWait();
  now=.2;clock(now);controller.update();const waiting=controller.round.elapsedSeconds;assert.ok(waiting>0);
  controller.pause();now=5;clock(now);controller.update();assert.equal(controller.round.elapsedSeconds,waiting);
  await controller.resume();now=5.2;clock(now);port.emit([144,60,90],5200);port.emit([128,60,0],5201);
  assert.equal(player.practiceGate,1);now=6;clock(now);player.pump();controller.update();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(controller.lastRound.complete,true);assert.equal(controller.lastRound.results.completed,1);
  assert.equal(controller.round.iteration,2);assert.equal(player.speed,.8);assert.equal(controller.model.completed,0);
  assert.equal(player.practiceGate,0);controller.end();assert.equal(controller.lastRound.complete,false);
  assert.equal(controller.lastCompleteRound.iteration,1);controller.pause();assert.equal(controller.phase,'ended');
  const speeds=[controller.round.speedMin,controller.round.speedMax];player.setSpeed(1.5);controller.update();
  assert.deepEqual([controller.round.speedMin,controller.round.speedMax],speeds);await controller.dispose();
});

test('practice metronome gets the same hard boundary as scheduled piano notes',async()=>{
  const {player}=transportHarness();const ticks=[];player.opts.countIn=false;player.opts.metronome=true;
  player.tl.events=[];player.tl.ticks=[{beat:0,accent:true},{beat:.05,accent:false}];player.tickStarts=player.tl.ticks.map(t=>({start:t.beat}));
  player.practiceAudio={schedule(){},stopAll(){},tick:(...args)=>ticks.push(args)};
  player.setPracticeGate(.1);await player.play();assert.equal(ticks.length,2);
  assert.ok(ticks.every(t=>Math.abs(t[2]-.11)<1e-9));player.dispose();
});

test('suspended audio pauses judgement until explicit resume',async()=>{
  const {player,clock}=transportHarness();let now=0;player.opts.countIn=false;player.tl.tempo=[{beat:0,bpm:120}];
  const access=createMockAccess(),port=access.add('p');const bank=()=>({contextState:'running',schedule(){},attack(){return {release(){},stop(){}};},stopAll(){},dispose(){}}),inputAudio=bank();
  const c=createPracticeController({transport:player,timeline:player.tl,MidiInput,requestAccess:async()=>access,inputAudio,accompaniment:bank(),audioNow:()=>now,performanceNow:()=>now*1000});
  await c.input.connect();await c.input.select('p');await c.startWait();now=.2;clock(now);inputAudio.contextState='suspended';c.update();
  assert.equal(c.phase,'paused');port.emit([144,60,90],200);assert.equal(c.model.completed,0);
  port.emit([128,60,0],201);inputAudio.contextState='running';await c.resume();now=.4;clock(now);port.emit([144,60,90],400);assert.equal(c.model.completed,1);await c.dispose();
});

test('rhythm loops settle unfinished notes and reject input timestamps from the previous lap',async()=>{
  const {player,clock}=transportHarness();let now=0;player.opts.countIn=false;player.opts.loopGap=false;player.opts.loopAccel=false;
  player.loop={a:0,b:1};player.tl.tempo=[{beat:0,bpm:120}];player.tl.events=[{midi:60,hand:'R',start:0,end:.25},{midi:62,hand:'R',start:.5,end:.75},{midi:64,hand:'R',start:1,end:2}];
  const access=createMockAccess(),port=access.add('p');const bank=()=>({contextState:'running',schedule(){},attack(){return {release(){},stop(){}};},stopAll(){},dispose(){}});
  const c=createPracticeController({transport:player,timeline:player.tl,MidiInput,requestAccess:async()=>access,inputAudio:bank(),accompaniment:bank(),audioNow:()=>now,performanceNow:()=>now*1000});
  await c.input.connect();await c.input.select('p');await c.startRhythm();now=.1;clock(now);port.emit([144,60,90],60);port.emit([128,60,0],61);
  now=.7;clock(now);player.pump();c.update();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(c.lastCompleteRound.results.accurate,1);assert.equal(c.lastCompleteRound.results.missed,1);assert.equal(c.lastCompleteRound.results.total,2);assert.equal(c.round.iteration,2);
  now=.9;clock(now);port.emit([144,60,90],60);assert.equal(c.model.snapshot().extra,0);assert.equal(c.model.snapshot().matched,0);
  port.emit([144,60,90],760);assert.equal(c.model.snapshot().accurate,1);await c.dispose();
});

test('ending while audio start is pending cannot schedule sounds or restart transport',async()=>{
  const {player,sounds}=transportHarness();player.opts.countIn=false;player.tl.tempo=[{beat:0,bpm:120}];
  const access=createMockAccess();access.add('p');const bank=()=>({contextState:'running',schedule(){},attack(){},stopAll(){},dispose(){}});
  const c=createPracticeController({transport:player,timeline:player.tl,MidiInput,requestAccess:async()=>access,inputAudio:bank(),accompaniment:bank(),audioNow:()=>0,performanceNow:()=>0});
  await c.input.connect();await c.input.select('p');const pending=c.startRhythm();c.end();await pending;
  assert.equal(player.state,'stopped');assert.equal(c.phase,'ended');assert.equal(sounds.length,0);await c.dispose();
});

test('background demo playback widens lookahead to survive throttled hidden-tab timers without affecting MIDI practice', async () => {
  const doc = { hidden: false };
  const { player, sounds, clock } = transportHarness({ document: doc });
  player.opts.countIn = false;
  player.tl.total = 8;
  player.tl.events = [
    { midi: 60, hand: 'R', start: 0, end: .5, velocity: .8 },
    { midi: 62, hand: 'R', start: 1, end: 1.5, velocity: .8 }, // 0.5s
    { midi: 64, hand: 'R', start: 2, end: 2.5, velocity: .8 }, // 1.0s
    { midi: 65, hand: 'R', start: 3, end: 3.5, velocity: .8 }, // 1.5s
    { midi: 67, hand: 'R', start: 5, end: 5.5, velocity: .8 }, // 2.5s
  ];
  // Foreground: 0.15s lookahead schedules only beat 0 (0.0s..0.15s)
  await player.play();
  assert.equal(sounds.length, 1);

  // Switch to hidden tab in demo mode (practiceAudio === null): 2.0s lookahead pre-schedules beats 1, 2, 3 immediately!
  doc.hidden = true;
  player.pump();
  assert.equal(sounds.length, 4);
  assert.deepEqual(sounds.map(args => args[0]), [60, 62, 64, 65]);

  // Simulated 1-second background timer tick still stays cleanly ahead of beat 5 (2.5s) with zero dropped/bunched notes
  clock(1.0);
  player.pump();
  assert.equal(sounds.length, 5);
  assert.ok(sounds[4][1] > 2.5, 'beat 5 scheduled cleanly ahead of 1.0s clock');

  // Active MIDI practice keeps tight 0.15s lookahead even when hidden
  player.pause();
  sounds.length = 0;
  clock(0);
  const practiceScheduled = [];
  player.practiceAudio = { schedule: (...args) => practiceScheduled.push(args), stopAll() {} };
  player.seek(0);
  await player.play();
  assert.equal(practiceScheduled.length, 1);
  player.dispose();
});
