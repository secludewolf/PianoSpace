import {enablePractice,decide} from './practice-ui-helpers.mjs';
import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.argv[2];
if(!origin||!process.argv.includes('--isolated'))throw new Error('Specify an isolated test server URL and --isolated; this test uploads a self-authored fixture.');
const uploaded=await fetch(`${origin}/api/songs?filename=practice-test.musicxml&title=Practice-UI-check`,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:await readFile(new URL('../../test/fixtures/simple.musicxml',import.meta.url))});
assert.equal(uploaded.status,201);const song=await uploaded.json();
const source=(await readFile(new URL('mock.js',import.meta.url),'utf8')).replace('export function','function');
const system=process.argv.includes('--system'),channel=process.argv.includes('--edge')?'msedge':'chrome';
const rhythm=process.argv.includes('--rhythm');
const browser=await chromium.launch({channel,headless:!system});const errors=[];
try{
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:1000}});
  if(system)await context.grantPermissions(['midi','midi-sysex'],{origin});
  else await context.addInitScript(`${source};window.testMidi=createMockAccess();window.testPort=testMidi.add('ui-test');navigator.requestMIDIAccess=async()=>testMidi;`);
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${origin}/#/play/cloud/${song.id}`);
  await page.locator('[data-mode]').waitFor({state:'attached'});await enablePractice(page);
  for(let i=0;i<3;i++){const tip=page.getByRole('button',{name:/知道了/});if(await tip.isVisible())await tip.click();}
  await page.locator('[data-mode]').selectOption(rhythm?'rhythm':'wait');await page.locator('[data-device]').click();
  await page.locator('[data-scan]').click();await page.locator('[data-ports] option').first().waitFor({state:'attached'});
  if(system){const port=page.locator('[data-ports] option').filter({hasText:'PianoSpace-Test'});assert.equal(await port.count(),1);await page.locator('[data-ports]').selectOption(await port.getAttribute('value'));}
  await page.locator('[data-connect]').click();
  if(rhythm){
    assert.equal(system,false,'rhythm vector currently uses controlled mock timestamps');
    await page.locator('[data-start]').click();
    await page.waitForFunction(()=>document.querySelector('.practice-feedback').textContent.includes('跟着节拍继续'),{},{timeout:15000});
    await page.evaluate(()=>{
      for(const [ms,pitch] of [[0,65],[150,90],[60/90*1000-250,67],[2*60/90*1000+250,69]]){
        setTimeout(()=>{testPort.emit([144,pitch,100],performance.now());testPort.emit([128,pitch,0],performance.now());},ms);
      }
    });
    await page.waitForFunction(()=>!document.querySelector('.practice-summary').hidden,{},{timeout:15000});
    const text=await page.locator('.practice-summary').innerText();
    for(const value of ['匹配 3/4','准确 1','偏早 1','偏晚 1','漏音 1','多弹 1'])assert.ok(text.includes(value),text);
    for(const value of ['Practice-UI-check','全曲','右手','宽松'])assert.ok(text.includes(value),`summary metadata missing ${value}: ${text}`);
    await page.locator('[data-device]').click();assert.ok((await page.locator('.practice-feedback').innerText()).includes('本轮已结束'));
    await page.getByRole('button',{name:'再练一次',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('.practice-summary').hidden);
    await page.locator('[data-end]').click();assert.ok((await page.locator('.practice-summary').innerText()).includes('未完成'));
    await page.getByRole('button',{name:'返回乐谱',exact:true}).click();await page.waitForTimeout(350);assert.ok(await page.locator('.practice-summary').isHidden(),'dismissed summary remains closed during RAF');
    await page.locator('[data-end]').click();assert.ok(await page.locator('.practice-summary').isVisible());
    await page.getByRole('button',{name:'切到等我弹',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.practice-feedback').textContent.includes('还需 F4'));assert.equal(await page.locator('[data-mode]').inputValue(),'wait');assert.ok(await page.locator('[data-difficulty]').isDisabled());await page.locator('[data-end]').click();
    for(const value of ['本次等我弹','Practice-UI-check','全曲','右手','未完成'])assert.ok((await page.locator('.practice-summary').innerText()).includes(value),value);
    await mkdir('.local/practice-ui',{recursive:true});await page.screenshot({path:'.local/practice-ui/rhythm-summary.png',fullPage:true});
    assert.deepEqual(errors,[]);await writeFile('.local/practice-ui/rhythm-report.json',JSON.stringify({date:new Date().toISOString(),channel,version:browser.version(),layer:'browser-mock-through-product-ui',summary:text,status:'passed',errors},null,2));
    console.log('Full rhythm performance and summary passed');
  }else{
  await page.locator('[data-start]').click();await page.waitForFunction(()=>document.querySelector('.practice-feedback').textContent.includes('等待你弹奏'),{},{timeout:15000});
  const before=await page.locator('.practice-feedback').innerText();assert.ok(before.includes('F4'));
  if(system)await page.evaluate(async()=>{const access=await navigator.requestMIDIAccess({sysex:false});const output=[...access.outputs.values()].find(p=>p.name?.includes('PianoSpace-Test'));if(!output)throw new Error('No isolated test output');await output.open();output.send([144,65,100]);output.send([128,65,0],performance.now()+100);});
  else await page.evaluate(()=>testPort.emit([144,65,100],performance.now()));
  await page.waitForFunction(()=>!document.querySelector('.practice-feedback').textContent.includes('还需 F4'));
  await page.locator('[data-pause]').click();assert.ok((await page.locator('.practice-feedback').innerText()).includes('已暂停'));
  if(system){await page.locator('[data-device]').click();await page.locator('[data-close]').click();}else await page.evaluate(()=>testMidi.remove('ui-test'));
  assert.ok((await page.locator('[data-device]').innerText()).includes('未连接'));
  await mkdir('.local/practice-ui',{recursive:true});await page.screenshot({path:'.local/practice-ui/desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:'.local/practice-ui/narrow.png',fullPage:true});assert.deepEqual(errors,[]);
  await writeFile('.local/practice-ui/report.json',JSON.stringify({songId:song.id,channel,version:browser.version(),layer:system?'real-web-midi-loopback-through-product-ui':'browser-mock-through-product-ui',disconnect:system?'manual-close':'mock-port-removal',before,status:'passed',errors},null,2));
  console.log('Product UI wait, pause, disconnect and narrow layout passed');
  }
}catch(error){for(const context of browser.contexts())for(const page of context.pages())console.error(await page.locator('.practice-feedback').innerText().catch(()=>''));throw error;}finally{await browser.close();}
