import test from 'node:test';import assert from 'node:assert/strict';
import {bindPracticeControls} from '../web/assets/practice-controls.js';
test('native transport actions confirm new rounds while controller operations do not',async()=>{
  const calls=[];let accept=false;
  const transport={toggle(){calls.push('demo');},seek(n){calls.push(['seek',n]);},setLoop(n){calls.push(['loop',n]);}};
  const controller={model:{},phase:'running',config:{mode:'wait',hand:'R'},pause(){calls.push('pause');this.phase='paused';},end(){calls.push('end');this.phase='ended';},startWait(){calls.push('new');return Promise.resolve();},resume(){calls.push('resume');return Promise.resolve();}};
  const binding=bindPracticeControls(transport,()=>controller,{confirmChange:()=>accept,changed(){},failed:assert.fail});
  transport.seek(4);assert.deepEqual(calls,['pause']);
  binding.internalTransport.seek(2);assert.deepEqual(calls.at(-1),['seek',2]);
  accept=true;transport.seek(4);assert.deepEqual(calls.slice(-4),['pause','end',['seek',4],'new']);
  controller.phase='running';transport.toggle();assert.equal(calls.at(-1),'pause');transport.toggle();assert.equal(calls.at(-1),'resume');
  binding.destroy();transport.toggle();assert.equal(calls.at(-1),'demo');
});
