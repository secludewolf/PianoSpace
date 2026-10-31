import test from 'node:test';import assert from 'node:assert/strict';
import {bindPracticeControls} from '../web/assets/practice-controls.js';
test('page confirmation defers loop changes until accepted and preserves state on cancel',async()=>{
  const calls=[];let resolve;
  const transport={toggle(){},seek(n){calls.push(['seek',n]);},setLoop(n){calls.push(['loop',n]);}};
  const c={model:{},phase:'waiting',config:{mode:'wait',hand:'R'},pause(){this.phase='paused';},end(){this.phase='ended';},startWait(){calls.push('start');this.phase='waiting';return Promise.resolve();}};
  bindPracticeControls(transport,()=>c,{confirmChange:()=>new Promise(r=>resolve=r),changed:change=>calls.push(change.method),failed:assert.fail});
  assert.equal(transport.setLoop({a:1,b:2}),false);assert.deepEqual(calls,[]);resolve(false);await Promise.resolve();assert.deepEqual(calls,[]);
  transport.setLoop({a:1,b:2});resolve(true);await Promise.resolve();assert.deepEqual(calls,[['loop',{a:1,b:2}],'setLoop',['seek',1],'start']);
});
test('native transport actions confirm new rounds while controller operations do not',async()=>{
  const calls=[];let accept=false;
  const transport={toggle(){calls.push('demo');},seek(n){calls.push(['seek',n]);},setLoop(n){calls.push(['loop',n]);}};
  const controller={model:{},phase:'running',config:{mode:'wait',hand:'R'},pause(){calls.push('pause');this.phase='paused';},end(){calls.push('end');this.phase='ended';},startWait(){calls.push('new');return Promise.resolve();},resume(){calls.push('resume');return Promise.resolve();}};
  const binding=bindPracticeControls(transport,()=>controller,{confirmChange:()=>accept,changed(){},failed:assert.fail});
  assert.equal(transport.seek(4),false);assert.deepEqual(calls,['pause']);
  binding.internalTransport.seek(2);assert.deepEqual(calls.at(-1),['seek',2]);
  accept=true;assert.equal(transport.seek(4),true);assert.deepEqual(calls.slice(-4),['pause','end',['seek',4],'new']);
  controller.phase='running';transport.toggle();assert.equal(calls.at(-1),'pause');transport.toggle();assert.equal(calls.at(-1),'resume');
  binding.destroy();transport.toggle();assert.equal(calls.at(-1),'demo');
});

test('committing a loop positions the new round at A once; cancelling exit leaves it intact',()=>{
  const calls=[];let accept=true,prompts=0;
  const transport={toggle(){},seek(n){calls.push(['seek',n]);},setLoop(n){calls.push(['loop',n]);}};
  const controller={model:{},phase:'waiting',config:{mode:'wait',hand:'R'},pause(){this.phase='paused';},end(){this.phase='ended';},startWait(){this.phase='waiting';calls.push('new');return Promise.resolve();}};
  bindPracticeControls(transport,()=>controller,{confirmChange:()=>{prompts++;return accept;},changed(){},failed:assert.fail});
  assert.equal(transport.setLoop({a:2,b:4}),true);assert.deepEqual(calls,[['loop',{a:2,b:4}],['seek',2],'new']);assert.equal(prompts,1);
  accept=false;assert.equal(transport.setLoop(null),false);assert.equal(calls.length,3);assert.equal(controller.phase,'paused');
});

test('native play follows selected practice mode before a model exists and after a round ends',()=>{
  let controller=null,practice=true,starts=0,demos=0;
  const transport={toggle(){demos++;},seek(){},setLoop(){}};
  bindPracticeControls(transport,()=>controller,{confirmChange:()=>true,changed(){},failed:assert.fail,isPractice:()=>practice,startNew:()=>starts++});
  transport.toggle();assert.equal(starts,1);assert.equal(demos,0);
  controller={model:{},phase:'ended'};transport.toggle();assert.equal(starts,2);assert.equal(demos,0);
  practice=false;transport.toggle();assert.equal(demos,1);assert.equal(starts,2);
});
