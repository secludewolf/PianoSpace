import {spawn} from 'node:child_process';import {mkdir,copyFile,writeFile} from 'node:fs/promises';import path from 'node:path';
const directory=path.resolve('.local',`practice-suite-${new Date().toISOString().replace(/[:.]/g,'-')}`);await mkdir(directory,{recursive:true});
const report={date:new Date().toISOString(),directory,system:process.argv.includes('--system')?'requested':'not-run',hardware:'not-tested',checks:[]};
async function run(args){console.log('RUN',args.join(' '));await new Promise((resolve,reject)=>{const child=spawn(process.execPath,args,{stdio:'inherit'});child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(new Error(`exit ${code}: ${args.join(' ')}`)));});report.checks.push({command:args,status:'passed'});}
let server;
try{
 await run(['--test']);await run(['scripts/verify-assets.mjs']);await run(['scripts/check-docs.mjs']);
 process.env.PIANO_DATA_DIR=path.join(directory,'data');const {createApp}=await import('../../server/app.mjs');server=createApp();await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;report.origin=origin;
 for(const channel of ['chrome','msedge'])for(const [name,folder] of [['states','states'],['wait','wait'],['controls','controls'],['summary','summary'],['range','range'],['performance','performance'],['formats','formats'],['cache','cache']]){
  await run([`tools/midi/verify-practice-${name}.mjs`,origin,'--isolated',...(channel==='msedge'?['--edge']:[])]);await copyFile(`.local/practice-${folder}/${channel}.json`,path.join(directory,`${name}-${channel}.json`));
 }
 await run(['tools/midi/verify-audio.mjs']);await run(['tools/midi/verify-practice-targets.mjs',origin]);
 if(process.argv.includes('--system'))for(const channel of ['chrome','msedge']){await run(['tools/midi/verify-practice-hotplug.mjs',origin,'--isolated','--restart-loopmidi',...(channel==='msedge'?['--edge']:[])]);await copyFile(`.local/practice-hotplug/${channel}.json`,path.join(directory,`hotplug-${channel}.json`));}
 report.status='passed';
}catch(error){report.status='failed';report.error=error.message;process.exitCode=1;}
finally{if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}await writeFile(path.join(directory,'report.json'),JSON.stringify(report,null,2));console.log('REPORT',path.join(directory,'report.json'),report.status);}
