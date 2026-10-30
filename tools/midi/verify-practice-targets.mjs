import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const results=[];
try{
  const page=await browser.newPage();await page.goto(process.argv[2]||'http://127.0.0.1:4210/');
  for(const name of ['pickup-cross-staff','waterfall-unison','rhythm-repeats','repeat-endings']){
    const xml=await readFile(new URL(`../../test/fixtures/${name}.musicxml`,import.meta.url),'utf8');
    const result=await page.evaluate(async xml=>{
      const parser=await import('/assets/index-CP54DnDJ.js'),table=await import('/assets/table-CqKatb6L.js');
      const {scoreForPlayback}=await import('/assets/score-hands.js'),{buildPracticeTargets}=await import('/assets/practice-model.js');
      const timeline=table.o(scoreForPlayback(parser._(xml)));
      return {right:buildPracticeTargets(timeline,{hand:'R'}),left:buildPracticeTargets(timeline,{hand:'L'}),both:buildPracticeTargets(timeline,{hand:'both'}),instances:timeline.instances.map(i=>i.measure)};
    },xml);
    if(name==='pickup-cross-staff'){
      assert.equal(result.right.targets.length,5);assert.equal(result.left.targets.length,2);
      assert.ok(result.right.targets.some(t=>t.midi===67));
    }
    if(name==='waterfall-unison')assert.ok(result.both.targets.some(t=>t.midi===60&&t.hands.includes('L')&&t.hands.includes('R')));
    if(name==='repeat-endings')assert.deepEqual(result.instances,[0,1,0,2]);
    if(name==='rhythm-repeats'){
      assert.equal(result.instances.length,8);
      const tied=result.right.targets.filter(t=>t.midi===72&&t.endBeat-t.startBeat>1);
      assert.equal(tied.length,2); // One cross-bar tied C5 in each performed repeat.
      assert.ok(tied.every(t=>t.endBeat-t.startBeat===2));
      assert.deepEqual(tied.map(t=>[t.startBeat,t.endBeat]),[[7,9],[22,24]]);
      assert.ok(!result.right.targets.some(t=>t.midi===72&&[8,23].includes(t.startBeat)));
    }
    results.push({name,status:'passed',...result});
  }
}finally{await browser.close();}
await mkdir('.local/midi-targets',{recursive:true});await writeFile('.local/midi-targets/report.json',JSON.stringify({date:new Date().toISOString(),layer:'actual-parser-browser',results},null,2));
console.log(results.map(r=>({name:r.name,R:r.right.targets.length,L:r.left.targets.length,instances:r.instances})));
