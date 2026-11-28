import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MidiInput, MidiState, parseMessage, toAudioSeconds } from '../lib/midi-input.js';
import { createMockAccess } from '../tools/midi/mock.js';
const cases = JSON.parse(readFileSync(new URL('../tools/midi/cases.json', import.meta.url)));
for (const sample of cases) test(`MIDI fixture: ${sample.id}`, async () => {
  const access = createMockAccess(), port = access.add(), events = [];
  const input = new MidiInput({ requestAccess: async () => access, onEvent: e => events.push(e) });
  await input.connect(); await input.select(port.id);
  for (const message of sample.messages) port.emit(message.data, message.at);
  assert.deepEqual(events.map(e => [e.timeMs, e.type, e.raw]), sample.messages.map(m => [m.at, m.type, m.data]));
  assert.equal(input.state.notes.size, 0); await input.dispose();
});
test('pedal release, repeated strike, channel isolation, All Notes Off vs All Sound Off', () => {
  const state = new MidiState(), send = data => state.apply(parseMessage(data, 'p', 0));
  send([176,64,127]); send([144,60,70]); send([145,60,80]); send([144,60,0]);
  assert.deepEqual([...state.notes.values()].map(n => [n.channel,n.held,n.sustained]), [[1,false,true],[2,true,false]]);
  send([144,60,100]); assert.equal(state.notes.get('p:1:60').velocity,100);
  assert.equal(state.notes.get('p:1:60').sustained,false);
  send([176,123,0]); assert.equal(state.notes.get('p:1:60').sustained,true);
  send([176,64,0]); assert.equal(state.notes.size,1);
  send([177,120,0]); assert.equal(state.notes.size,0);
});
test('invalid and unrelated messages do not change state; all channels keep raw pitch', () => {
  for (const data of [[],[60,90],[144,60],[144,128,1],[144,60,256]]) assert.equal(parseMessage(data,'p',0).type,'invalid');
  for (const data of [[248],[192,1],[224,0,64]]) assert.equal(parseMessage(data,'p',0).type,'ignored');
  assert.equal(parseMessage([159,127,127],'p',12).channel,16);
  assert.equal(parseMessage([128,0,127],'p',12).note,0);
});
test('disconnect, reconnect, switch and close remove stale state and listeners', async () => {
  const access=createMockAccess(), first=access.add('a'), second=access.add('b'), events=[];
  const input=new MidiInput({requestAccess:async()=>access,onEvent:e=>events.push(e)});
  await input.connect(); await input.select('a'); first.emit([144,60,90],0);
  access.remove('a'); assert.equal(input.state.notes.size,0); assert.equal(first.onmidimessage,null);
  const again=access.add('a'); await input.select('a'); again.emit([144,62,90],1);
  await input.select('b'); assert.equal(input.state.notes.size,0); again.emit([144,64,90],2);
  assert.equal(events.length,2); second.emit([144,67,90],3); await input.dispose();
  assert.equal(second.onmidimessage,null); assert.equal(access.onstatechange,null);
});
test('permission rejection is observable and no-device selection fails', async () => {
  const input=new MidiInput({requestAccess:async()=>{throw new Error('denied');}});
  await assert.rejects(input.connect(),/denied/);
  const empty=new MidiInput({requestAccess:async()=>createMockAccess()}); await empty.connect();
  await assert.rejects(empty.select('absent'),/未连接/);
});
test('malformed and realtime messages leave the port usable', async () => {
  const access=createMockAccess(), port=access.add(), events=[];
  const input=new MidiInput({requestAccess:async()=>access,onEvent:e=>events.push(e)});
  await input.connect(); await input.select(port.id);
  port.emit([144,60],0); port.emit([248],1); port.emit([144,60,90],2); port.emit([128,60,0],3);
  assert.deepEqual(events.map(e=>e.type),['invalid','ignored','noteOn','noteOff']);
  assert.equal(input.state.notes.size,0); await input.dispose();
});
test('clock conversion uses explicit anchor; input timestamps survive playback markers', () => {
  assert.equal(toAudioSeconds(1500,{performanceMs:1000,audioSeconds:20}),20.5);
  assert.equal(toAudioSeconds(1500,{performanceMs:1400,audioSeconds:30}),30.1);
  // Input time is independent of score seek, speed, loop, or repeat position.
  const sample=cases.find(c=>c.id==='transport');
  assert.deepEqual(sample.messages.map(m=>parseMessage(m.data,'p',m.at).timeMs),[50,250,350,450,550,650,750,800]);
});
test('concurrent close cancels in-flight port open', async () => {
  const access = createMockAccess(), port = access.add('slow');
  let releaseOpen, closed = false;
  port.open = () => new Promise(resolve => { releaseOpen = resolve; });
  port.close = async () => { closed = true; };
  const input = new MidiInput({ requestAccess: async () => access });
  await input.connect();
  const selecting = input.select('slow');
  await new Promise(resolve => setTimeout(resolve, 0));
  await input.close();
  releaseOpen();
  await selecting;
  assert.equal(input.port, null);
  assert.equal(port.onmidimessage, null);
  assert.equal(closed, true);
  await input.dispose();
});
