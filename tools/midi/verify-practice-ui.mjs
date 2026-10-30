import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin=process.argv[2];
if(!origin||!process.argv.includes('--isolated'))throw new Error('Specify an isolated test server URL and --isolated; this test uploads a self-authored fixture.');
const uploaded=await fetch(`${origin}/api/songs?filename=practice-test.musicxml&title=Practice-UI-check`,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:await readFile(new URL('../../test/fixtures/simple.musicxml',import.meta.url))});
assert.equal(uploaded.status,201);const song=await uploaded.json();
const source=(await readFile(new URL('mock.js',import.meta.url),'utf8')).replace('export function','function');
const browser=await chromium.launch({channel:'chrome'});const errors=[];
try{
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:1000}});
  await context.addInitScript(`${source};window.testMidi=createMockAccess();window.testPort=testMidi.add('ui-test');navigator.requestMIDIAccess=async()=>testMidi;`);
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${origin}/#/play/cloud/${song.id}`);
  await page.locator('[data-mode]').waitFor();
  for(let i=0;i<3;i++){const tip=page.getByRole('button',{name:/知道了/});if(await tip.isVisible())await tip.click();}
  await page.locator('[data-mode]').selectOption('wait');await page.locator('[data-device]').click();
  await page.locator('[data-scan]').click();await page.locator('[data-ports] option').waitFor({state:'attached'});await page.locator('[data-connect]').click();
  await page.locator('[data-start]').click();await page.waitForFunction(()=>document.querySelector('.practice-feedback').textContent.includes('等待你弹奏'),{},{timeout:15000});
  const before=await page.locator('.practice-feedback').innerText();assert.ok(before.includes('F4'));
  await page.evaluate(()=>testPort.emit([144,65,100],performance.now()));
  await page.waitForFunction(()=>!document.querySelector('.practice-feedback').textContent.includes('还需 F4'));
  await page.locator('[data-pause]').click();assert.ok((await page.locator('.practice-feedback').innerText()).includes('已暂停'));
  await page.evaluate(()=>testMidi.remove('ui-test'));assert.ok((await page.locator('[data-device]').innerText()).includes('未连接'));
  await mkdir('.local/practice-ui',{recursive:true});await page.screenshot({path:'.local/practice-ui/desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:'.local/practice-ui/narrow.png',fullPage:true});assert.deepEqual(errors,[]);
  await writeFile('.local/practice-ui/report.json',JSON.stringify({songId:song.id,layer:'browser-mock-through-product-ui',before,status:'passed',errors},null,2));
  console.log('Product UI wait, pause, disconnect and narrow layout passed');
}finally{await browser.close();}
