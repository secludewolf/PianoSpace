import {enablePractice,decide} from './practice-ui-helpers.mjs';
import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.argv[2];if(!origin||!process.argv.includes('--isolated'))throw new Error('Use an isolated server URL and --isolated; this uploads a self-authored score.');
const response=await fetch(`${origin}/api/songs?filename=practice-wait.musicxml&title=Waiting-acceptance`,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:await readFile(new URL('../../test/fixtures/practice-wait.musicxml',import.meta.url))});assert.equal(response.status,201);const song=await response.json();
const channel=process.argv.includes('--edge')?'msedge':'chrome',browser=await chromium.launch({channel});
const checkpoints=[],errors=[];
try{
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:1000}});
 await context.addInitScript(()=>{window.testAudioContexts=[];const Native=window.AudioContext;window.AudioContext=new Proxy(Native,{construct(target,args){const instance=Reflect.construct(target,args);testAudioContexts.push(instance);return instance;}});});
 const mock=(await readFile(new URL('mock.js',import.meta.url),'utf8')).replace('export function','function');
 await context.addInitScript(`${mock};window.testMidi=createMockAccess();window.testPort=testMidi.add('wait-test');navigator.requestMIDIAccess=async()=>testMidi;`);
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(`${origin}/#/play/cloud/${song.id}`);
 await page.locator('[data-mode]').waitFor({state:'attached'});await enablePractice(page);for(let i=0;i<3;i++){const tip=page.getByRole('button',{name:/知道了/});if(await tip.isVisible())await tip.click();}
 await page.locator('[data-mode]').selectOption('wait');await page.locator('[data-device]').click();await page.locator('[data-scan]').click();await page.locator('[data-ports] option').waitFor({state:'attached'});await page.locator('[data-connect]').click();await page.locator('[data-start]').click();
 const send=async(...messages)=>page.evaluate(list=>{for(const data of list)testPort.emit(data,performance.now());},messages);
 const wait=async text=>page.waitForFunction(text=>document.querySelector('.practice-feedback').textContent.includes(text),text,{timeout:15000});
 const record=async name=>checkpoints.push({name,text:await page.locator('.practice-feedback').innerText()});
 await wait('0/3');await page.waitForFunction(()=>document.querySelectorAll('.practice-score-badge.pending').length>=3,{},{timeout:3000});
 await page.getByRole('button',{name:'三段同屏',exact:true}).click();assert.ok(await page.locator('.waterfall-region').isVisible());await wait('0/3');
 await page.getByRole('button',{name:'设置',exact:true}).click();await wait('已暂停');await page.getByRole('button',{name:'简谱',exact:true}).click();
 await page.locator('.jp-svg').waitFor();await page.locator('.backdrop').click({position:{x:2,y:2}});
 await page.waitForFunction(()=>document.querySelectorAll('.practice-score-badge.pending').length>=3);
 await page.getByRole('button',{name:'右手隐藏',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('.practice-score-badge').length===0);
 await page.getByRole('button',{name:'右手显示',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('.practice-score-badge.pending').length>=3);
 await mkdir('.local/practice-wait',{recursive:true});
 for(const [width,height] of [[1024,768],[390,844]]){await page.setViewportSize({width,height});await page.waitForTimeout(300);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:`.local/practice-wait/view-${width}.png`,fullPage:true});await record(`layout-${width}x${height}-notation-and-input-aligned`);}
 await page.setViewportSize({width:1280,height:1000});await page.locator('[data-start]').click();await wait('0/3');
 await send([144,60,90],[176,64,127],[128,60,0],[144,64,90],[144,67,90]);await wait('2/3');await wait('还需 C4');assert.ok(await page.locator('.practice-score-badge.correct').count()>=2);await record('pedal-does-not-replace-physical-C');
 await send([144,63,90],[144,60,90]);await wait('请先松开 D♯4');await record('wrong-key-blocks-complete-chord');
 await send([128,63,0],[128,64,0],[128,67,0],[176,64,0]);await wait('还需 C4');
 await send([144,60,90]);await wait('0/1');await record('held-C-cannot-satisfy-next-onset');
 await send([128,60,0],[144,60,90]);
 await page.waitForTimeout(350);await wait('还需 C4');await send([144,60,90]);await wait('0/1');await record('duplicate-note-on-does-not-advance');
 await send([128,60,0],[144,60,90],[128,60,0]);await wait('还需 D4');
 await page.evaluate(async()=>{const context=testAudioContexts.find(c=>c.state==='running');if(!context)throw new Error('No real running audio context');await context.suspend();});
 await wait('已暂停');await record('real-audio-context-suspension-pauses-judgement');
 await page.evaluate(async()=>{for(const context of testAudioContexts)if(context.state==='suspended')await context.resume();});
 await page.locator('[data-start]').click();await wait('还需 D4');
 await page.locator('[data-pause]').click();await wait('已暂停');await page.locator('[data-start]').click();await wait('还需 D4');await record('pause-and-count-in-restore-current-target');
 await page.locator('[data-skip]').click();await send([144,64,90]);await page.waitForTimeout(550);await wait('还需 E4');await send([144,64,90]);await wait('0/1');await record('early-held-E-does-not-bank-credit');
 await send([128,64,0],[144,64,90],[128,64,0]);await page.waitForFunction(()=>!document.querySelector('.practice-summary').hidden,{},{timeout:15000});
 const summary=await page.locator('.practice-summary').innerText();for(const text of ['完成 4/5','跳过 1','错音 1'])assert.ok(summary.includes(text),summary);
 assert.deepEqual(errors,[]);await mkdir('.local/practice-wait',{recursive:true});await page.screenshot({path:'.local/practice-wait/summary.png',fullPage:true});
 await writeFile(`.local/practice-wait/${channel}.json`,JSON.stringify({date:new Date().toISOString(),channel,version:browser.version(),layer:'product-ui-mock',checkpoints,summary,status:'passed',errors},null,2));console.log(`${channel}: full waiting chord/repeat/pedal/pause/skip acceptance passed`);
}finally{await browser.close();}
