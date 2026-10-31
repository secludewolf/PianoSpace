import {enablePractice,decide} from './practice-ui-helpers.mjs';
import http from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const upstream=process.argv[2];if(!upstream||!process.argv.includes('--isolated'))throw new Error('Use isolated application URL and --isolated');
let revision='v0.2.0';const oldFiles=new Map();
const oldFile=path=>{if(!oldFiles.has(path))oldFiles.set(path,execFileSync('git',['show',`v0.2.0:web${path}`],{maxBuffer:20*1024*1024,stdio:['ignore','pipe','ignore']}));return oldFiles.get(path);};
const server=http.createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://local').pathname;
 if(path.startsWith('/api/')||path.startsWith('/samples/')){const response=await fetch(upstream+req.url);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;}
 const file=path==='/'?'/index.html':path;if(file.includes('..')){res.writeHead(400).end();return;}
 const bytes=revision==='v0.2.0'?oldFile(file):await readFile(new URL(`../../web${file}`,import.meta.url));
 const ext=file.split('.').at(-1),type={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2'}[ext]||'application/octet-stream';res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'});res.end(bytes);
 }catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const channel=process.argv.includes('--edge')?'msedge':'chrome',browser=await chromium.launch({channel}),checks=[];
const currentWorker=await readFile(new URL('../../web/sw.js',import.meta.url),'utf8'),oldWorker=oldFile('/sw.js').toString(),build=script=>script.match(/const BUILD = '([^']+)'/)[1];
try{
 const context=await browser.newContext();const errors=[];
 await context.addInitScript(()=>{window.sampleStarts=0;const create=AudioContext.prototype.createBufferSource;AudioContext.prototype.createBufferSource=function(...args){const source=create.apply(this,args),start=source.start.bind(source);source.start=(...args)=>{if(source.buffer)sampleStarts++;return start(...args);};return source;};});
 let page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(`${origin}/#/play/builtin/hanon-01`,{waitUntil:'domcontentloaded'});
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller);
 assert.equal(await page.locator('[data-mode]').count(),0,'released baseline has no practice UI');
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');const oldHash=hash(oldFile('/assets/page-Do55fU4S.js'));
 const assetHash=()=>page.evaluate(async()=>{const bytes=await (await fetch('/assets/page-Do55fU4S.js')).arrayBuffer();return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');});
 assert.equal(await assetHash(),oldHash);checks.push('v0.2.0 shell controls the original tab');console.log('old shell controlled');
 revision='current';await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});await page.waitForFunction(async()=>Boolean((await navigator.serviceWorker.getRegistration()).waiting));
 assert.equal(await assetHash(),oldHash);assert.equal(await page.locator('[data-mode]').count(),0);checks.push('new worker waits; old tab continues with old assets');console.log('new worker waiting');
 const workerBuilds=await Promise.all(context.serviceWorkers().map(async worker=>({worker,build:await worker.evaluate(()=>BUILD)})));console.log('worker builds',workerBuilds.map(w=>w.build));
 const waitingWorker=workerBuilds.find(w=>w.build===build(currentWorker))?.worker;assert.ok(waitingWorker,'new worker target exists');await page.close();
 // A registration wrapper in a worker can still describe the previous active
 // version. Observe the actual activate cleanup before opening a new client.
 const oldShell='piano-shell-'+build(oldWorker);
 for(let i=0;i<300;i++){if(!await waitingWorker.evaluate(async key=>(await caches.keys()).includes(key),oldShell))break;await new Promise(r=>setTimeout(r,100));}
 assert.ok(!await waitingWorker.evaluate(async key=>(await caches.keys()).includes(key),oldShell),'old shell removed by new worker activation');
 console.log('old tab closed, activation observed');page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>console.error('request failed',r.url(),r.failure()));await page.goto(`${origin}/#/play/builtin/hanon-01`,{waitUntil:'domcontentloaded'});console.log('served player hash',await assetHash());await page.locator('[data-mode]').waitFor({state:'attached',timeout:10000}).catch(async error=>{console.error({pageErrors:errors,body:(await page.locator('body').innerText()).slice(0,200),cacheKeys:await page.evaluate(()=>caches.keys())});throw error;});
 const currentHash=hash(await readFile(new URL('../../web/assets/page-Do55fU4S.js',import.meta.url)));assert.equal(await assetHash(),currentHash);
 const cached=await page.evaluate(async()=>{const keys=await caches.keys();const c=await caches.open(keys.find(k=>k.startsWith('piano-shell-')));return {keys,files:(await c.keys()).map(r=>new URL(r.url).pathname)};});assert.ok(cached.keys.includes('piano-shell-'+build(currentWorker)));assert.ok(!cached.keys.includes('piano-shell-'+build(oldWorker)));
 const assets=[...currentWorker.matchAll(/'(\/assets\/[^']+)'/g)].map(m=>m[1]);for(const file of assets)assert.ok(cached.files.includes(file),file);checks.push('closing old tab activates complete new shell and removes old shell');console.log('new shell verified');
 for(let i=0;i<3;i++){const tip=page.getByRole('button',{name:/知道了/});if(await tip.isVisible())await tip.click();}
 await page.getByRole('button',{name:'播放',exact:true}).click();await page.waitForFunction(()=>sampleStarts>0,{},{timeout:20000});await page.locator('button.play-btn[aria-label="暂停"]:visible').click();checks.push('current demonstration starts native sample sources');
 await page.reload();await page.locator('[data-mode]').waitFor({state:'attached'});await enablePractice(page);await context.setOffline(true);await page.reload();await page.locator('[data-mode]').waitFor({state:'attached'});await enablePractice(page);await page.getByRole('button',{name:'播放',exact:true}).click();await page.waitForFunction(()=>sampleStarts>0,{},{timeout:20000});await page.locator('button.play-btn[aria-label="暂停"]:visible').click();checks.push('offline reload renders built-in score and demonstration starts cached sample sources');
 assert.deepEqual(errors,[]);await mkdir('.local/practice-cache',{recursive:true});await page.screenshot({path:`.local/practice-cache/${channel}.png`,fullPage:true});await writeFile(`.local/practice-cache/${channel}.json`,JSON.stringify({date:new Date().toISOString(),channel,browserVersion:browser.version(),sourceCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),baseline:'v0.2.0',oldBuild:build(oldWorker),newBuild:build(currentWorker),checks,precacheAssets:assets,pageErrors:errors,layer:'real-service-worker-and-native-audio-no-MIDI-mock',status:'passed'},null,2));console.log(`${channel}: old/new cache isolation, upgrade activation and offline demo passed`);
}finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
