import test from 'node:test';import assert from 'node:assert/strict';
import {WaitPractice} from '../web/assets/practice-wait.js';
import {buildPracticeTargets} from '../web/assets/practice-model.js';
function setup(notes=[60,64,67]){
  const index=buildPracticeTargets({total:4,tempo:[{beat:0,bpm:120}],events:notes.map(midi=>({midi,hand:'R',start:0,end:1}))});
  const model=new WaitPractice(index);let time=0;
  return {model,send:(type,note,channel=1)=>model.accept({type,note,channel,deviceId:'p',timeMs:time++})};
}
test('chord requires all keys held and wrong key released',()=>{
  const {model,send}=setup();model.advance(0);send('noteOn',63);send('noteOn',60);send('noteOn',64);
  const wrong=send('noteOn',67);assert.deepEqual(wrong.wrong,[63]);assert.equal(wrong.completed,0);
  const done=send('noteOff',63);assert.equal(done.releaseGate,true);assert.equal(done.completed,1);assert.equal(done.wrongCount,1);
});
test('pedal does not replace a held key and duplicate channels remain physical holds',()=>{
  const {model,send}=setup();model.advance(0);send('noteOn',60);send('noteOn',60,2);send('noteOff',60);
  send('noteOn',64);const done=send('noteOn',67);assert.equal(done.completed,1);
  const next=setup();next.model.advance(0);next.send('noteOn',60);next.model.accept({type:'control',controller:64,value:127});next.send('noteOff',60);
  next.send('noteOn',64);assert.deepEqual(next.send('noteOn',67).remaining,[60]);
});
test('early held pitch and duplicate NoteOn cannot pass a future target',()=>{
  const {model,send}=setup([60]);send('noteOn',60);model.advance(0);
  assert.equal(send('noteOn',60).completed,0);send('noteOff',60);assert.equal(send('noteOn',60).completed,1);
});
test('skip and disconnect clear state without marking completion',()=>{
  const {model,send}=setup();model.advance(0);send('noteOn',60);model.clearKeys();assert.deepEqual(model.snapshot().correct,[]);
  assert.equal(model.skip().skipped,1);assert.equal(model.completed,0);
});
test('a prior sustained score note is allowed only until its written end',()=>{
  const index=buildPracticeTargets({total:8,tempo:[{beat:0,bpm:120}],events:[{midi:60,hand:'R',start:0,end:4},{midi:62,hand:'R',start:1,end:2},{midi:64,hand:'R',start:5,end:6}]});
  const model=new WaitPractice(index);const send=(type,note)=>model.accept({type,note,channel:1,deviceId:'p'});
  model.advance(0);send('noteOn',60);model.advance(1);assert.equal(send('noteOn',62).completed,2);
  model.advance(5);assert.deepEqual(send('noteOn',64).wrong,[60,62]);send('noteOff',60);assert.equal(send('noteOff',62).completed,3);
});
test('wait mode evaluates practice.dynamics without blocking progression',()=>{
  const index=buildPracticeTargets({total:4,tempo:[{beat:0,bpm:120}],events:[
    {midi:60,hand:'R',start:0,end:1,velocity:0.35},
    {midi:64,hand:'R',start:1,end:2,velocity:0.88},
  ]});
  const model=new WaitPractice(index,{checkDynamics:true});
  model.advance(0);
  model.accept({type:'noteOn',note:60,velocity:42,channel:1,deviceId:'p'});
  model.accept({type:'noteOff',note:60,velocity:0,channel:1,deviceId:'p'});
  model.advance(1);
  const done=model.accept({type:'noteOn',note:64,velocity:96,channel:1,deviceId:'p'});
  assert.equal(done.completed,2);
  assert.equal(done.dynamicsChecked,2);
  assert.equal(done.dynamicsMatched,2);
  assert.equal(done.dynamicsErrors,0);
  assert.equal(done.dynamicContrast,54);
});
