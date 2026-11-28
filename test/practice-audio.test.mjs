import test from 'node:test';
import assert from 'node:assert/strict';
import { createPracticeVoices } from '../web/assets/practice-audio.js';
function fixture(){
  const sources=[];
  const context={currentTime:0,destination:{},createGain(){return {gain:{value:1,setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}};},
    createBufferSource(){const s={playbackRate:{value:1},connect(){},disconnect(){},start(t){this.startTime=t;},stop(t){this.stopTime=t;}};sources.push(s);return s;}};
  return {context,sources,bank:createPracticeVoices(context,new Map([[60,{}]]))};
}
test('practice sound preserves short durations and cancels a future voice at a gate',()=>{
  const {bank,sources}=fixture();bank.schedule(60,1,.01,.8);assert.equal(sources[0].stopTime,1.01);
  bank.schedule(64,2,1,1);bank.stopAll(1.5);assert.equal(sources[1].stopTime,1.5);
  assert.equal(sources[0].stopTime,1.01);
  assert.ok(Math.abs(sources[1].playbackRate.value-2**(4/12))<1e-9);
});
test('live input release and accompaniment cancellation have separate ownership',()=>{
  const {context,bank}=fixture();const input=createPracticeVoices(context,new Map([[60,{}]]));
  const held=input.attack(60,0,1);bank.schedule(60,0,4,1);bank.stopAll(1);
  assert.equal(input.activeCount,1);assert.equal(bank.activeCount,1);
  held.release(2,.03);assert.equal(held.end,2.03);input.dispose();assert.equal(input.activeCount,0);
});
test('empty buffer map returns silent voice without throwing',()=>{
  const {context}=fixture();const silent=createPracticeVoices(context,new Map());
  const voice=silent.schedule(60,0,1,.8);assert.equal(voice.midi,60);assert.equal(silent.activeCount,0);
  voice.release();voice.stop();silent.dispose();
});
