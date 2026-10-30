import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPracticeTargets, targetAudioTime } from '../web/assets/practice-model.js';

const timeline = { total:8,tempo:[{beat:0,bpm:120}],events:[
  {midi:60,hand:'R',start:0,end:2},
  {midi:60,hand:'L',start:0,end:4},
  {midi:64,hand:'R',start:0,end:1},
  {midi:60,hand:'R',start:4,end:5},
] };
test('practice targets filter voice hand and merge only simultaneous same pitch',()=>{
  const right=buildPracticeTargets(timeline,{hand:'R'});
  assert.equal(right.targets.length,3);assert.equal(right.groups.length,2);
  const both=buildPracticeTargets(timeline,{hand:'both'});
  assert.equal(both.targets.length,3);
  assert.deepEqual(both.targets[0].hands,['R','L']);
  assert.equal(both.targets[0].endBeat,4);
  assert.notEqual(both.targets[0].id,both.targets[2].id);
});
test('range excludes sustained entry and B onset without mutating source',()=>{
  const before=JSON.stringify(timeline);
  const result=buildPracticeTargets(timeline,{hand:'both',from:1,to:4});
  assert.equal(result.targets.length,0);assert.equal(JSON.stringify(timeline),before);
});
test('expanded repeated occurrences and merged ties are not re-expanded',()=>{
  const repeated={...timeline,events:[{midi:60,hand:'R',start:0,end:3},{midi:60,hand:'R',start:4,end:7}]};
  const result=buildPracticeTargets(repeated,{hand:'R'});
  assert.deepEqual(result.targets.map(t=>t.startBeat),[0,4]);
  assert.deepEqual(result.targets.map(t=>t.sourceIndices),[[0],[1]]);
});
test('arpeggio uses actual onset and tempo integration at the selected speed',()=>{
  const tl={total:4,tempo:[{beat:0,bpm:120},{beat:1,bpm:60}],events:[
    {midi:60,hand:'R',start:.98,end:3},
    {midi:64,hand:'R',start:.98,end:3,arpIndex:2},
  ]};
  const result=buildPracticeTargets(tl,{hand:'R',speed:1});
  assert.equal(result.groups.length,2);
  assert.ok(Math.abs(result.targets[1].onsetSeconds-.55)<1e-9);
  assert.ok(Math.abs(result.targets[1].effectiveBeat-1.05)<1e-9);
  const fast=buildPracticeTargets(tl,{hand:'R',speed:4});
  assert.ok(Math.abs(fast.targets[1].onsetSeconds-(.49/4+.03))<1e-9);
});
test('audio clock mapping anchors score time to the actual transport segment',()=>{
  const target=buildPracticeTargets(timeline,{hand:'R'}).targets.at(-1);
  assert.equal(targetAudioTime(timeline,target,{anchorBeat:2,anchorTime:10,speed:2}),10.5);
});
