import test from 'node:test';import assert from 'node:assert/strict';
import {RhythmPractice} from '../web/assets/practice-rhythm.js';
const index={targets:[{id:'a',midi:60},{id:'b',midi:60}]};
for(const [difficulty,accurate,outer] of [['standard',100,300],['relaxed',180,450]]){
  for(const [offset,status] of [[0,'accurate'],[accurate,'accurate'],[-accurate,'accurate'],[accurate+1,'late'],[-accurate-1,'early'],[outer,'late'],[-outer,'early'],[outer+1,'extra'],[-outer-1,'extra']]){
    test(`${difficulty} offset ${offset} = ${status}`,()=>{
      const m=new RhythmPractice({targets:[index.targets[0]]},difficulty);m.setTimes(new Map([['a',1000]]));
      assert.equal(m.accept({type:'noteOn',note:60},1000+offset).kind,status);
      m.advance(2000);assert.equal(m.snapshot().missed,status==='extra'?1:0);
    });
  }
}
test('same-pitch midpoint belongs to next target and consumed region counts extra',()=>{
  const m=new RhythmPractice(index,'standard');m.setTimes(new Map([['a',1000],['b',1200]]));
  assert.equal(m.accept({type:'noteOn',note:60},1099).targetId,'a');
  assert.equal(m.accept({type:'noteOn',note:60},1099).kind,'extra');
  assert.equal(m.accept({type:'noteOn',note:60},1100).targetId,'b');
  assert.equal(m.snapshot().matched,2);
});
test('late callback uses original timestamp to replace a provisional miss',()=>{
  const m=new RhythmPractice({targets:[index.targets[0]]});m.setTimes(new Map([['a',1000]]));
  m.advance(1600);assert.equal(m.snapshot().missed,1);
  m.accept({type:'noteOn',note:60},1000);assert.equal(m.snapshot().missed,0);assert.equal(m.snapshot().matched,1);
});
test('noteOff does not score and retiming preserves existing matches',()=>{
  const m=new RhythmPractice(index);m.setTimes(new Map([['a',1000],['b',2000]]));
  m.accept({type:'noteOff',note:60},1000);assert.equal(m.snapshot().matched,0);
  m.accept({type:'noteOn',note:60},1000);m.setTimes(new Map([['a',5000],['b',6000]]));
  assert.equal(m.times.get('a'),1000);assert.equal(m.times.get('b'),6000);
});
test('thirteen target summary uses targets as denominator and counts extras separately',()=>{
  const targets=Array.from({length:13},(_,i)=>({id:String(i),midi:60}));const model=new RhythmPractice({targets});
  model.setTimes(new Map(targets.map((t,i)=>[t.id,1000+i*1000])));
  for(let i=0;i<11;i++)model.accept({type:'noteOn',note:60},1000+i*1000+(i===8?-250:i>=9?250:0));
  for(let i=0;i<3;i++)model.accept({type:'noteOn',note:90},1000+i*1000);
  model.advance(20000);const s=model.snapshot();
  assert.deepEqual([s.accurate,s.early,s.late,s.missed,s.matched,s.extra,s.total,s.pending],[8,1,2,2,11,3,13,0]);
});
test('simultaneous chord pitches match independently and repeated input scores only once',()=>{
  const targets=[60,64,67].map(midi=>({id:String(midi),midi})),model=new RhythmPractice({targets},'standard');
  model.setTimes(new Map(targets.map(t=>[t.id,1000])));
  model.accept({type:'noteOn',note:60},1000);model.accept({type:'noteOn',note:64},1101);model.accept({type:'noteOn',note:67},1050);model.accept({type:'noteOn',note:67},1060);
  assert.deepEqual([model.snapshot().accurate,model.snapshot().late,model.snapshot().extra,model.snapshot().matched],[2,1,1,3]);
});

test('practice.duration settles full hold, early release, and advance-to-end hold', () => {
  const targets = [
    { id: 'n1', midi: 60, startBeat: 0, endBeat: 1, writtenBeats: 1 },
    { id: 'n2', midi: 64, startBeat: 1, endBeat: 3, writtenBeats: 2 },
    { id: 'n3', midi: 67, startBeat: 3, endBeat: 4, writtenBeats: 1 },
  ];
  const model = new RhythmPractice({ targets }, 'relaxed', { checkDuration: true });
  model.setTimes(new Map([['n1', 1000], ['n2', 2000], ['n3', 4000]]));
  model.setEndTimes(new Map([['n1', 2000], ['n2', 4000], ['n3', 5000]]));

  // n1: held 750ms / 1000ms (75% >= 70%) -> held
  model.accept({ type: 'noteOn', note: 60 }, 1000);
  model.accept({ type: 'noteOff', note: 60 }, 1750);
  // n2: held 800ms / 2000ms (40% < 70%) -> short
  model.accept({ type: 'noteOn', note: 64 }, 2000);
  model.accept({ type: 'noteOff', note: 64 }, 2800);
  // n3: held past endMs without noteOff -> auto-settled as held on advance
  model.accept({ type: 'noteOn', note: 67 }, 4000);
  const s = model.advance(5100);
  assert.deepEqual([s.durationChecked, s.durationHeld, s.shortHold, s.durationHolding], [3, 2, 1, 0]);
  assert.equal(model.results.get('n1').duration.status, 'held');
  assert.equal(model.results.get('n2').duration.status, 'short');
  assert.equal(model.results.get('n3').duration.status, 'held');
});

test('practice.duration exempts short notes (< 1 beat) and caps same-pitch re-strike', () => {
  const targets = [
    { id: 'short', midi: 60, startBeat: 0, endBeat: 0.5, writtenBeats: 0.5 },
    { id: 'rep1', midi: 62, startBeat: 1, endBeat: 2, writtenBeats: 1 },
    { id: 'rep2', midi: 62, startBeat: 2, endBeat: 3, writtenBeats: 1 },
  ];
  const model = new RhythmPractice({ targets }, 'standard', { checkDuration: true });
  model.setTimes(new Map([['short', 1000], ['rep1', 2000], ['rep2', 3000]]));
  model.setEndTimes(new Map([['short', 1500], ['rep1', 3000], ['rep2', 4000]]));

  // short note exempt even if released immediately
  model.accept({ type: 'noteOn', note: 60 }, 1000);
  model.accept({ type: 'noteOff', note: 60 }, 1050);
  // rep1 capped at 3000 - 60 = 2940ms (expected 940ms); releasing at 2760ms = 760/940 = 80.8% >= 80% -> held
  model.accept({ type: 'noteOn', note: 62 }, 2000);
  model.accept({ type: 'noteOff', note: 62 }, 2760);
  // rep2 settled via settleActive while holding early -> short
  model.accept({ type: 'noteOn', note: 62 }, 3000);
  model.settleActive(3300);
  const s = model.snapshot();
  assert.deepEqual([s.durationChecked, s.durationHeld, s.shortHold, s.durationHolding], [2, 1, 1, 0]);
  assert.equal(model.results.get('short').duration, null);
  assert.equal(model.results.get('rep1').duration.status, 'held');
  assert.equal(model.results.get('rep2').duration.status, 'short');
});

test('practice.dynamics evaluates soft/loud ranges, contrast, and flat velocity detection', () => {
  const targets = [
    { id: 's1', midi: 60, dynamicBand: 'soft' },
    { id: 's2', midi: 62, dynamicBand: 'soft' },
    { id: 'l1', midi: 64, dynamicBand: 'loud' },
    { id: 'l2', midi: 65, dynamicBand: 'loud' },
  ];
  const m = new RhythmPractice({ targets }, 'relaxed', { checkDynamics: true });
  m.setTimes(new Map([['s1', 1000], ['s2', 2000], ['l1', 3000], ['l2', 4000]]));
  m.accept({ type: 'noteOn', note: 60, velocity: 40 }, 1000); // soft ok
  m.accept({ type: 'noteOn', note: 62, velocity: 80 }, 2000); // too_loud
  m.accept({ type: 'noteOn', note: 64, velocity: 95 }, 3000); // loud ok
  m.accept({ type: 'noteOn', note: 65, velocity: 50 }, 4000); // too_soft
  const snap = m.snapshot();
  assert.deepEqual([snap.dynamicsChecked, snap.dynamicsMatched, snap.dynamicsErrors, snap.flatVelocityDetected], [4, 2, 2, false]);
  assert.equal(m.results.get('s2').dynamics.status, 'too_loud');
  assert.equal(m.results.get('l2').dynamics.status, 'too_soft');
  assert.equal(snap.dynamicContrast, Math.round((95 + 50) / 2) - Math.round((40 + 80) / 2));

  // Constant velocity keyboard triggers flatVelocityDetected
  const flat = new RhythmPractice({ targets }, 'relaxed', { checkDynamics: true });
  flat.setTimes(new Map([['s1', 1000], ['s2', 2000], ['l1', 3000], ['l2', 4000]]));
  for (const [n, t] of [[60, 1000], [62, 2000], [64, 3000], [65, 4000]]) {
    flat.accept({ type: 'noteOn', note: n, velocity: 64 }, t);
  }
  assert.equal(flat.snapshot().flatVelocityDetected, true);
});

test('practice.rest verifies clean silence, release grace window, held_through, and struck_during', () => {
  const index = {
    targets: [
      { id: 'n1', midi: 60, startBeat: 0, endBeat: 1 },
      { id: 'n2', midi: 64, startBeat: 2, endBeat: 3 },
    ],
    rests: [
      { id: 'rest-0', startBeat: 1, endBeat: 2, writtenBeats: 1, trailing: false },
      { id: 'rest-1', startBeat: 3, endBeat: 4, writtenBeats: 1, trailing: true },
    ],
  };

  // Case 1: clean release within grace window (220ms relaxed) -> both rests clean
  const clean = new RhythmPractice(index, 'relaxed', { checkRest: true });
  clean.setTimes(new Map([['n1', 1000], ['n2', 3000]]));
  clean.setRestTimes(new Map([['rest-0', { startMs: 2000, endMs: 3000 }], ['rest-1', { startMs: 4000, endMs: 5000 }]]));
  clean.accept({ type: 'noteOn', note: 60 }, 1000);
  clean.accept({ type: 'noteOff', note: 60 }, 2180); // within 220ms grace
  clean.advance(2500);
  clean.accept({ type: 'noteOn', note: 64 }, 3000);
  clean.accept({ type: 'noteOff', note: 64 }, 4100);
  const sClean = clean.advance(5100);
  assert.deepEqual([sClean.restsChecked, sClean.restsClean, sClean.restViolations], [2, 2, 0]);

  // Case 2: rest-0 held_through, rest-1 struck_during -> 2 violations
  const bad = new RhythmPractice(index, 'relaxed', { checkRest: true });
  bad.setTimes(new Map([['n1', 1000], ['n2', 3000]]));
  bad.setRestTimes(new Map([['rest-0', { startMs: 2000, endMs: 3000 }], ['rest-1', { startMs: 4000, endMs: 5000 }]]));
  bad.accept({ type: 'noteOn', note: 60 }, 1000);
  bad.advance(2300); // still holding key 60 past coreStart (2220ms) -> held_through
  bad.accept({ type: 'noteOff', note: 60 }, 2400);
  bad.accept({ type: 'noteOn', note: 64 }, 3000);
  bad.accept({ type: 'noteOff', note: 64 }, 3900);
  bad.accept({ type: 'noteOn', note: 67 }, 4500); // struck inside rest-1 core window -> struck_during
  bad.accept({ type: 'noteOff', note: 67 }, 4600);
  const sBad = bad.advance(5100);
  assert.deepEqual([sBad.restsChecked, sBad.restsClean, sBad.restViolations], [2, 0, 2]);
  assert.equal(bad.restResults.get('rest-0').reason, 'held_through');
  assert.equal(bad.restResults.get('rest-1').reason, 'struck_during');
});
