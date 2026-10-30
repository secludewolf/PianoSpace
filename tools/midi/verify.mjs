import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import { createServer } from './server.mjs';

const system = process.argv.includes('--system');
const unit = spawnSync(process.execPath, ['--test', 'test/midi-input.test.mjs'], { encoding: 'utf8' });
process.stdout.write(unit.stdout); process.stderr.write(unit.stderr);
if (unit.status !== 0) process.exit(1);
const server = createServer(); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const samples = JSON.parse(await readFile(new URL('cases.json', import.meta.url)));
const directory = `.local/midi/${new Date().toISOString().replace(/[:.]/g,'-')}`;
await mkdir(directory, { recursive: true });
const report = { date: new Date().toISOString(), platform: `${os.platform()} ${os.release()}`, unit: 'passed', browsers: [], physicalHardware: 'not-tested' };
try {
  for (const channel of ['chrome','msedge']) {
    const result = { channel, simulation: 'not-run', system: 'not-run', scenarios: [] }; report.browsers.push(result);
    let browser;
    try {
      browser = await chromium.launch({ channel, headless: !system }); result.version = browser.version();
      const context = await browser.newContext({ viewport: { width: 1100, height: 850 } });
      const page = await context.newPage(), errors = []; page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${origin}/?mode=mock`); await page.waitForFunction(() => window.midiDiagnostic);
      result.capabilities = await page.evaluate(() => ({ secureContext: isSecureContext, midi: typeof navigator.requestMIDIAccess === 'function' }));
      await page.click('#connect'); assert.equal(await page.locator('#devices option').count(),0);
      await page.click('#add'); await page.click('#select');
      for (const sample of samples) {
        await page.click('#clear'); await page.selectOption('#scenario',sample.id); await page.click('#replay');
        await page.waitForFunction(() => !document.querySelector('#replay').disabled);
        const actual = await page.evaluate(() => window.midiDiagnostic.report());
        assert.deepEqual(actual.records.map(e=>[e.type,e.raw]),sample.messages.map(m=>[m.type,m.data]),sample.id);
        assert.equal(actual.state.notes.length,0,sample.id);
        assert.ok(actual.records.every(e=>e.renderedMs>=e.handledMs && e.handledMs>=e.timeMs));
        result.scenarios.push({id:sample.id,status:'passed',records:actual.records});
      }
      await page.evaluate(() => window.midiDiagnostic.input.port.emit([144,60,90],performance.now()));
      await page.click('#remove'); assert.equal((await page.evaluate(()=>window.midiDiagnostic.report())).state.notes.length,0);
      await page.click('#add'); await page.click('#select'); await page.click('#add');
      await page.evaluate(() => window.midiDiagnostic.input.port.emit([144,64,90],performance.now()));
      await page.selectOption('#devices','mock-3'); await page.click('#select');
      assert.equal((await page.evaluate(()=>window.midiDiagnostic.report())).state.notes.length,0);
      await page.click('#deny'); await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('NotAllowedError'));
      await page.click('#connect'); await page.click('#select');
      const downloadEvent=page.waitForEvent('download'); await page.click('#export'); const download=await downloadEvent;
      await download.saveAs(`${directory}/${channel}-export.json`);
      const exported = JSON.parse(await readFile(`${directory}/${channel}-export.json`, 'utf8'));
      assert.equal(exported.layer, 'browser-simulation');
      assert.deepEqual(exported.records, (await page.evaluate(() => window.midiDiagnostic.report())).records);
      assert.deepEqual(exported.state.notes, []);
      await page.screenshot({ path: `${directory}/${channel}.png`, fullPage:true });
      await page.setViewportSize({width:390,height:844});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.screenshot({path:`${directory}/${channel}-narrow.png`,fullPage:true});
      assert.deepEqual(errors,[]); result.simulation='passed';
      // Probe the real API even when the system loopback has not been installed.
      // Chromium automation currently needs both grants. The application still
      // requests sysex:false; grants exist only in this disposable test context.
      await context.grantPermissions(['midi','midi-sysex'],{origin});
      await page.goto(origin); await page.waitForFunction(()=>window.midiDiagnostic); await page.click('#connect');
      await page.waitForFunction(()=>window.midiDiagnostic.input.access || document.querySelector('#status').textContent.includes('Error'));
      assert.equal(await page.evaluate(()=>Boolean(window.midiDiagnostic.input.access)),true,await page.locator('#status').innerText());
      result.realPorts=await page.evaluate(()=>[...(window.midiDiagnostic.input.access?.inputs.values()||[])].map(p=>({id:p.id,name:p.name,state:p.state})));
      if(system){
        const port=result.realPorts.find(p=>p.name?.includes('PianoSpace-Test'));
        assert.ok(port,'PianoSpace-Test virtual input must exist');
        await page.selectOption('#devices',port.id); await page.click('#select');
        const sender=await context.newPage(); await sender.goto(`${origin}/sender`); await sender.click('#scan');
        await sender.waitForFunction(()=>document.querySelector('#ports').options.length>0);
        result.systemScenarios=[];
        for(const sample of samples){
          await page.click('#clear'); await sender.selectOption('#cases',sample.id); await sender.click('#send');
          await sender.waitForFunction(()=>!document.querySelector('#send').disabled);
          await page.waitForFunction(n=>window.midiDiagnostic.report().records.length>=n,sample.messages.length);
          const received=await page.evaluate(()=>window.midiDiagnostic.report()); const sent=await sender.evaluate(()=>window.sentRecords);
          assert.deepEqual(received.records.map(e=>e.raw),sample.messages.map(m=>m.data)); assert.equal(received.state.notes.length,0);
          const latency=received.records.map((r,i)=>received.timeOrigin+r.timeMs-sent[i].timeOrigin-sent[i].scheduledMs).sort((a,b)=>a-b);
          result.systemScenarios.push({id:sample.id,status:'passed',sent,received,scheduleOffsetMs:{min:latency[0],median:latency[Math.floor(latency.length/2)],p95:latency[Math.ceil(latency.length*.95)-1],max:latency.at(-1)}});
        }
        await page.click('#close'); assert.equal((await page.evaluate(()=>window.midiDiagnostic.report())).state.notes.length,0);
        result.system='message-loopback-passed'; result.systemHotplug='not-tested';
        if(process.argv.includes('--hotplug')){
          await page.selectOption('#devices',port.id); await page.click('#select');
          await sender.evaluate(async()=>{const a=await navigator.requestMIDIAccess({sysex:false});const p=[...a.outputs.values()].find(p=>p.name?.includes('PianoSpace-Test'));await p.open();p.send([144,60,90]);});
          await page.waitForFunction(()=>window.midiDiagnostic.report().state.notes.length===1);
          console.log(`${channel}: HOTPLUG_READY - restart loopMIDI now`);
          await page.waitForFunction(()=>!window.midiDiagnostic.input.port,{},{timeout:60000});
          assert.equal((await page.evaluate(()=>window.midiDiagnostic.report())).state.notes.length,0);
          await page.waitForFunction(()=>[...window.midiDiagnostic.input.access.inputs.values()].some(p=>p.name?.includes('PianoSpace-Test')&&p.state==='connected'),{},{timeout:60000});
          const reconnected=await page.evaluate(()=>[...window.midiDiagnostic.input.access.inputs.values()].find(p=>p.name?.includes('PianoSpace-Test')&&p.state==='connected').id);
          await page.selectOption('#devices',reconnected);await page.click('#select');
          await sender.click('#scan');await sender.selectOption('#cases','basic');await page.click('#clear');await sender.click('#send');
          await sender.waitForFunction(()=>!document.querySelector('#send').disabled);
          await page.waitForFunction(()=>window.midiDiagnostic.report().records.length===4);
          assert.equal((await page.evaluate(()=>window.midiDiagnostic.report())).state.notes.length,0);
          result.systemHotplug='disconnect-cleanup-reconnect-passed';
        }
      }
    } catch(error) { result.error=error.stack; process.exitCode=1; }
    finally { await browser?.close(); }
  }
} finally {
  server.close(); await writeFile(`${directory}/report.json`,JSON.stringify(report,null,2));
  console.log(`MIDI report: ${directory}/report.json`);
  console.log(JSON.stringify(report.browsers.map(({channel,simulation,system,error})=>({channel,simulation,system,error})),null,2));
}
