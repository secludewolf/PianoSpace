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
