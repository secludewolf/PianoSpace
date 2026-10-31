import {enablePractice,decide} from './practice-ui-helpers.mjs';
import {chromium} from 'playwright';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const origin=process.argv[2];if(!origin||!process.argv.includes('--isolated'))throw new Error('Use isolated test server URL and --isolated');
// Independent extreme-pitch variant: A0, C8, A4, B4 in the right-hand voice.
const xml=(await readFile(new URL('../../test/fixtures/simple.musicxml',import.meta.url),'utf8')).replace('<step>F</step><octave>4</octave>','<step>A</step><octave>0</octave>').replace('<step>G</step><octave>4</octave>','<step>C</step><octave>8</octave>');
const response=await fetch(`${origin}/api/songs?filename=range.musicxml&title=Practice-range-check`,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:xml});assert.equal(response.status,201);const song=await response.json();
const channel=process.argv.includes('--edge')?'msedge':'chrome',browser=await chromium.launch({channel}),checks=[];
const mock=(await readFile(new URL('mock.js',import.meta.url),'utf8')).replace('export function','function');
try{
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:1000}});
 await context.addInitScript(`${mock};window.testAccess=createMockAccess();window.testPort=testAccess.add('range');navigator.requestMIDIAccess=async()=>testAccess;`);
 await context.addInitScript(()=>{
   // Observe actual Canvas calls; do not expose or replace the product model.
   for(const method of ['clearRect','strokeRect','fillRect','roundRect']){const original=CanvasRenderingContext2D.prototype[method];CanvasRenderingContext2D.prototype[method]=function(...args){if(this.canvas.classList.contains('practice-key-overlay')){if(method==='clearRect')window.practiceRects=[];else (window.practiceRects??=[]).push({method,args,color:method==='fillRect'?this.fillStyle:this.strokeStyle});}if(this.canvas.parentElement?.classList.contains('waterfall-region')){if(method==='fillRect'&&args[0]===0&&args[1]===0)window.fallRects=[];if(method==='roundRect')(window.fallRects??=[]).push({args,color:this.fillStyle});}return original.apply(this,args);};}
 });
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`${origin}/#/play/cloud/${song.id}`);await page.locator('[data-mode]').waitFor({state:'attached'});await enablePractice(page);
 for(let i=0;i<3;i++){const tip=page.getByRole('button',{name:/知道了/});if(await tip.isVisible())await tip.click();}
 await page.locator('[data-mode]').selectOption('wait');await page.locator('[data-device]').click();await page.locator('[data-scan]').click();await page.locator('[data-ports] option').waitFor({state:'attached'});await page.locator('[data-connect]').click();await page.locator('[data-start]').click();
 const wait=text=>page.waitForFunction(t=>document.querySelector('.practice-feedback').textContent.includes(t),text);
 const send=data=>page.evaluate(data=>testPort.emit(data,performance.now()),data);
 await wait('还需 A0');await page.locator('[data-pause]').click();await send([144,66,90]);
 const black=n=>[1,3,6,8,10].includes(n%12);
 function geometry(lo,hi,pitch,width){const whites=Array.from({length:hi-lo+1},(_,i)=>lo+i).filter(n=>!black(n)),unit=width/whites.length;return {x:whites.filter(n=>n<pitch).length*unit-(black(pitch)?unit*.31:0),w:unit*(black(pitch)?.62:1)};}
 for(const layout of ['谱面','三段同屏','瀑布流']){
   await page.getByRole('button',{name:layout,exact:true}).click();
   for(const [label,lo,hi] of [['按曲子音域',19,110],['61 键',36,96],['76 键',28,103],['88 键',21,108]]){
     await page.getByRole('button',{name:'设置',exact:true}).click();await page.locator('.keyboard-range').getByRole('button',{name:label,exact:true}).click();await page.locator('.backdrop').click({position:{x:2,y:2}});await page.waitForTimeout(120);
     const actual=await page.evaluate(()=>({width:document.querySelector('canvas.keyboard').getBoundingClientRect().width,rects:window.practiceRects,fallRects:window.fallRects}));
     const input=actual.rects.find(r=>r.method==='fillRect'&&r.color==='#377eb6');assert.ok(input,`${layout}/${label}: actual input missing ${JSON.stringify(actual.rects)}`);const key=geometry(lo,hi,66,actual.width);assert.ok(Math.abs(input.args[0]-(key.x+3))<.1);assert.ok(Math.abs(input.args[2]-(key.w-6))<.1);
     const wrong=actual.rects.find(r=>r.method==='strokeRect'&&r.color==='#cf514e');assert.ok(wrong);assert.ok(Math.abs(wrong.args[0]-(key.x+2))<.1);
     const targets=actual.rects.filter(r=>r.method==='strokeRect'&&r.color==='#f5a623');const visible=lo<=21&&hi>=21;assert.equal(targets.length,visible?1:0,`${layout}/${label}: target visibility`);
     if(visible){const key=geometry(lo,hi,21,actual.width);assert.ok(Math.abs(targets[0].args[0]-(key.x+2))<.1);assert.ok(Math.abs(targets[0].args[2]-(key.w-4))<.1);if(layout!=='谱面')assert.ok(actual.fallRects.some(r=>r.color==='#f5a623'&&Math.abs(r.args[0]-(key.x+1))<.1&&Math.abs(r.args[2]-(key.w-2))<.1),`${layout}/${label}: waterfall A0 alignment ${JSON.stringify(actual.fallRects)}`);}
     assert.equal(await page.locator('.practice-range').isVisible(),!visible);assert.ok((await page.locator('.practice-feedback').innerText()).includes('已暂停'));
     checks.push({layout,range:label,inputMidi:66,targetMidi:21,targetVisible:visible,geometry:'passed',paused:true});
   }
 }
 // Hidden hint does not change the target or range. Actual raw input still scores.
 await page.getByRole('button',{name:'右手隐藏',exact:true}).click();await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>practiceRects.filter(r=>r.method==='strokeRect'&&r.color==='#f5a623').length),0);
 await page.getByRole('button',{name:'右手显示',exact:true}).click();
 await page.getByRole('button',{name:'设置',exact:true}).click();await page.locator('.keyboard-range').getByRole('button',{name:'61 键',exact:true}).click();await page.locator('.backdrop').click({position:{x:2,y:2}});assert.ok(await page.locator('.practice-range').isVisible());
 await page.getByRole('button',{name:'按曲子音域显示',exact:true}).click();await page.waitForTimeout(100);assert.ok(!(await page.locator('.practice-range').isVisible()));
 await page.getByRole('button',{name:'设置',exact:true}).click();await page.locator('.keyboard-range').getByRole('button',{name:'61 键',exact:true}).click();await page.locator('.backdrop').click({position:{x:2,y:2}});
 await page.getByRole('button',{name:'右手隐藏',exact:true}).click();await send([128,66,0]);await page.locator('[data-start]').click();await wait('还需 A0');await send([144,21,90]);await send([128,21,0]);await wait('还需 C8');
 await page.reload();await page.locator('[data-mode]').waitFor({state:'attached'});await enablePractice(page);await page.locator('[data-mode]').selectOption('rhythm');await page.locator('[data-device]').click();await page.locator('[data-scan]').click();await page.locator('[data-ports] option').waitFor({state:'attached'});await page.locator('[data-connect]').click();
 await page.locator('[data-start]').click();await page.locator('[data-pause]').click();assert.ok(await page.locator('.practice-range').isVisible(),'rhythm has the same out-of-range warning');
 await page.getByRole('button',{name:'按曲子音域显示',exact:true}).click();await page.waitForTimeout(100);assert.ok(!(await page.locator('.practice-range').isVisible()));
 await page.getByRole('button',{name:'右手显示',exact:true}).click();await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>practiceRects.filter(r=>r.method==='strokeRect').length),1,'rhythm upcoming group has a target key outline');
 assert.deepEqual(errors,[]);await mkdir('.local/practice-range',{recursive:true});await page.screenshot({path:`.local/practice-range/${channel}.png`,fullPage:true});
 await writeFile(`.local/practice-range/${channel}.json`,JSON.stringify({date:new Date().toISOString(),sourceCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceWorktree:'includes uncommitted range notice and rhythm outline fixes',channel,browserVersion:browser.version(),layer:'product-ui-mock',fixture:'simple.musicxml with F4→A0, G4→C8',checks,automaticRangeShortcut:true,hiddenHintAndOutOfRangeKeepJudgement:true,rhythmRangeShortcut:true,rhythmUpcomingOutline:true,waterfallAlignment:'actual Canvas roundRect compared with independent key geometry',pageErrors:errors,status:'passed'},null,2));
 console.log(`${channel}: 3 layouts × 4 ranges, actual black-key geometry, hidden target and automatic range passed`);
}finally{await browser.close();}
