import {enablePractice,decide} from './practice-ui-helpers.mjs';
import {chromium} from 'playwright';import {readFile,mkdir,writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const origin=process.argv[2];if(!origin||!process.argv.includes('--isolated'))throw new Error('Specify isolated test server URL and --isolated');
const uploaded=await fetch(`${origin}/api/songs?filename=states.musicxml&title=Practice-state-check`,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:await readFile(new URL('../../test/fixtures/simple.musicxml',import.meta.url))});assert.equal(uploaded.status,201);const song=await uploaded.json();
const channel=process.argv.includes('--edge')?'msedge':'chrome',browser=await chromium.launch({channel}),checks=[];
await mkdir('.local/practice-states',{recursive:true});
const mock=(await readFile(new URL('mock.js',import.meta.url),'utf8')).replace('export function','function');
try{for(const state of ['unsupported','denied','empty','normal']){
 const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage(),errors=[];let trial=null;page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(`${mock};window.testAccess=createMockAccess();${state==='normal'?"window.testPort=testAccess.add('states');":''}navigator.requestMIDIAccess=${state==='unsupported'?'undefined':state==='denied'?"async()=>{throw new DOMException('denied','NotAllowedError')}":'async()=>testAccess'};`);
 await page.goto(`${origin}/#/play/cloud/${song.id}`);await page.locator('[data-mode]').waitFor({state:'attached'});await enablePractice(page);
 for(let i=0;i<3;i++){const tip=page.getByRole('button',{name:/知道了/});if(await tip.isVisible())await tip.click();}
 await page.locator('[data-mode]').selectOption('wait');await page.locator('[data-device]').click();await page.locator('[data-scan]').click();
 if(state==='unsupported'||state==='denied'){
   const expected=state==='unsupported'?'当前环境无法连接 MIDI':'未获得 MIDI 权限';await page.waitForFunction(text=>document.querySelector('[role=alert]').textContent.includes(text),expected);
   await page.waitForTimeout(350);assert.ok((await page.locator('[role=alert]').innerText()).includes(expected));
 }else if(state==='empty'){
   await page.waitForFunction(()=>document.querySelector('.practice-feedback').textContent.includes('尚未发现输入设备'));
   await page.evaluate(()=>testAccess.add('added-later'));await page.locator('[data-ports] option').waitFor({state:'attached'});await page.locator('[data-connect]').click();assert.ok((await page.locator('[data-device]').innerText()).includes('模拟琴'));
 }else{
   await page.locator('[data-ports] option').waitFor({state:'attached'});await page.locator('[data-connect]').click();
   await page.evaluate(()=>{testPort.emit([144,60,73],performance.now());testPort.emit([128,60,0],performance.now());});await page.waitForFunction(()=>document.querySelector('.practice-feedback').textContent.includes('收到 C4 · 力度 73'),{},{timeout:3000});
   trial=await page.locator('.practice-feedback').innerText();
   await page.locator('[data-start]').click();await page.waitForFunction(()=>document.querySelector('.practice-feedback').textContent.includes('等待你弹奏'));
   await decide(page,()=>page.locator('[data-hand]').selectOption('L'), false);assert.equal(await page.locator('[data-hand]').inputValue(),'R');assert.ok((await page.locator('.practice-feedback').innerText()).includes('已暂停'));
   await decide(page,()=>page.locator('[data-hand]').selectOption('L'), true);await page.locator('[data-start]').click();await page.waitForFunction(()=>document.querySelector('.practice-feedback').textContent.includes('还需 C3'));
   await page.getByRole('button',{name:'三段同屏',exact:true}).click();await page.getByRole('button',{name:'瀑布流',exact:true}).click();assert.ok((await page.locator('.practice-feedback').innerText()).includes('C3'));
   await decide(page,()=>page.locator('[data-mode]').selectOption('rhythm'), false);assert.equal(await page.locator('[data-mode]').inputValue(),'wait');assert.ok((await page.locator('.practice-feedback').innerText()).includes('已暂停'));
   await decide(page,()=>page.locator('[data-mode]').selectOption('rhythm'), true);assert.ok((await page.locator('.practice-summary').innerText()).includes('未完成'));await page.locator('[data-start]').click();await page.locator('[data-pause]').click();
   await decide(page,()=>page.locator('[data-difficulty]').selectOption('standard'), false);assert.equal(await page.locator('[data-difficulty]').inputValue(),'relaxed');assert.ok((await page.locator('.practice-feedback').innerText()).includes('已暂停'));
   await decide(page,()=>page.locator('[data-difficulty]').selectOption('standard'), true);assert.equal(await page.locator('[data-difficulty]').inputValue(),'standard');assert.ok((await page.locator('.practice-summary').innerText()).includes('未完成'));await page.locator('[data-start]').click();await page.locator('[data-pause]').click();
   await page.evaluate(()=>testAccess.remove('states'));await page.locator('[data-start]').click();await page.waitForFunction(()=>document.querySelector('[role=alert]').textContent.includes('请先连接'));
   await page.waitForTimeout(350);assert.ok((await page.locator('[role=alert]').innerText()).includes('请先连接'));
 }
 const layouts=[];for(const [width,height] of [[1280,1000],[1024,768],[390,844]]){await page.setViewportSize({width,height});await page.waitForTimeout(100);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${state}: overflow at ${width}`);layouts.push({width,height,horizontalOverflow:false});}
 await page.screenshot({path:`.local/practice-states/${channel}-${state}.png`,fullPage:true});
 assert.deepEqual(errors,[]);checks.push({state,status:'passed',layouts,trial,notice:await page.locator('[role=alert]').textContent(),pageErrors:errors});await context.close();
}}finally{await browser.close();}
await writeFile(`.local/practice-states/${channel}.json`,JSON.stringify({date:new Date().toISOString(),channel,browserVersion:browser.version(),sourceCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceWorktree:'includes preparation feedback and responsive More controls',layer:'product-ui-mock',fixture:'test/fixtures/simple.musicxml',configurationChecks:['trial raw C4 velocity 73','hand cancel/confirm','mode cancel/confirm','difficulty cancel/confirm','layout preserves target','disconnected start notice persists'],checks,status:'passed'},null,2));console.log(`${channel}: permission, devices, configuration confirmation and persistent notices passed`);
