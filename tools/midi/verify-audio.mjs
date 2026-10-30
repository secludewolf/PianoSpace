import http from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const module=await readFile(new URL('../../web/assets/practice-audio.js',import.meta.url));
const server=http.createServer((req,res)=>{res.setHeader('Content-Type',req.url==='/audio.js'?'text/javascript':'text/html');res.end(req.url==='/audio.js'?module:'<!doctype html><title>Practice audio verification</title>');});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const report={date:new Date().toISOString(),kind:'native-offline-audio',browsers:[]};
try{for(const channel of ['chrome','msedge']){
  const browser=await chromium.launch({channel});
  try{const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.address().port}`);
    const result=await page.evaluate(async()=>{
      const {createPracticeVoices}=await import('/audio.js');const context=new OfflineAudioContext(1,48000,48000);
      const buffer=context.createBuffer(1,96000,48000);buffer.getChannelData(0).fill(1);
      const buffers=new Map([[60,buffer]]),backing=createPracticeVoices(context,buffers),input=createPracticeVoices(context,buffers,.25);
      backing.schedule(60,.1,.01,1);backing.schedule(60,.8,.1,1);backing.stopAll(.4);
      input.schedule(60,.3,.3,1);
      const rendered=await context.startRendering(),data=rendered.getChannelData(0);
      const values=Object.fromEntries([.105,.12,.35,.45,.61,.85].map(t=>[t,data[Math.round(t*48000)]]));
      backing.dispose();input.dispose();return values;
    });
    assert.deepEqual(result,{'0.105':1,'0.12':0,'0.35':.25,'0.45':.25,'0.61':0,'0.85':0});
    report.browsers.push({channel,version:browser.version(),status:'passed',samples:result});
  }finally{await browser.close();}
}}finally{server.close();await mkdir('.local/midi-audio',{recursive:true});await writeFile('.local/midi-audio/report.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify(report,null,2));
