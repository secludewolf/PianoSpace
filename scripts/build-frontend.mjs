// Adapt the pinned public build for a shared local library. Assert every patch
// so a changed upstream build cannot silently produce the wrong behavior.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const upstream = 'web/upstream/index-CP54DnDJ.js';
const output = 'web/assets/index-CP54DnDJ.js';
let source = await readFile(upstream, 'utf8');
function replace(oldText, newText) {
  const first = source.indexOf(oldText);
  if (first < 0 || source.indexOf(oldText, first + oldText.length) >= 0)
    throw new Error(`前端适配点不存在或不唯一：${oldText.slice(0, 70)}`);
  source = source.slice(0, first) + newText + source.slice(first + oldText.length);
}
replace('function Su(e,t=``,n=!1){Q(`POST`,`events`,{name:e,detail:t},n).catch(()=>{})}',
  'function Su(){}');
replace('function pp(){let e=Wl(`上传说明`);', 'function pp(){let e=Wl(`上传说明`);');
const helpStart = source.indexOf('function pp(){');
const helpEnd = source.indexOf('var mp=2097152', helpStart);
if (helpStart < 0 || helpEnd < 0) throw new Error('上传帮助适配点不存在');
source = source.slice(0, helpStart) +
  'function pp(){let e=Wl(`上传说明`);Y(`p`,``,e.body,`支持 MusicXML、MXL、MIDI 和 ChordPro；单文件最大 2MB。上传后曲谱保存在本机服务器，局域网设备可共用。图片或 PDF 需先在站外转换为 MusicXML。`)}' +
  source.slice(helpEnd);
replace('return X(`button`,`text-btn`,Y(`div`,`help-foot`,i),`联系我们`).addEventListener(`click`,Cu),()=>n.remove()',
  'return()=>n.remove()');
replace(',{title:`分享`,img:`share`,text:[`登录后，点击谱子右侧的分享按钮生成链接。对方无需登录即可打开练习。`,`在同一位置点击「关闭分享」，链接立即失效。`]}', '');
replace('`未登录时谱子保存在本机浏览器中；登录后保存到账号，可在其他设备上使用。`',
  '`上传后的谱子保存在本机服务器，局域网中的设备共用同一曲库。`');
replace('`图片或 PDF 版乐谱的转换方法见「上传」旁的「?」。`',
  '`图片或 PDF 版乐谱需先在站外转换为 MusicXML。`');
replace('`在曲库页点击「上传」，选择 MusicXML（.musicxml .xml .mxl）或 MIDI（.mid .midi）文件。`',
  '`在曲库页点击「上传」，选择 MusicXML（.musicxml .xml .mxl）、MIDI（.mid .midi）或 ChordPro 和弦谱（.cho .chopro .chordpro .crd）文件。`');
replace('w=()=>{g.textContent=``,n?(g.href=`#/account`,g.innerHTML=J.user,X(`span`,``,g,n.nickname||n.email.split(`@`)[0])):(g.href=`#/login`,X(`span`,``,g,`登录`))}',
  'w=()=>{g.remove()}');
replace('a&&A(f,Vf,Hf,null,[]);','');
replace('else Ep=bp(Tp)', 'else if(t.startsWith(`#/learn`))Ep=mountLearn(Tp,t);else Ep=mountLibrary(Tp,async(song,refresh)=>{let source=song?await fetch(`/api/songs/${encodeURIComponent(song.id)}`):null;if(source&&!source.ok)throw Error(`无法读取曲谱`);Wf(song?{title:song.title,text:await source.text()}:null,async({title,text})=>{let data=new TextEncoder().encode(text).buffer;if(song){await Kf.replaceFile(song.id,data);if(title!==song.title)await Kf.rename(song.id,title)}else await Kf.add({title,filename:Date.now()+`.cho`,format:`chordpro`,data});await refresh()})})');
source = 'import{mountLibrary}from"./library-management.js";import{mountLearn}from"./learn-view.js";' + source;
replace('if(n.source===`cloud`){let e=Y(`button`,`icon-btn row-btn ${t.shareToken?`sharing`:``}`,o,J.share);e.setAttribute(`aria-label`,`分享`),e.addEventListener(`click`,e=>{e.preventDefault(),dp(t,()=>void j())})}', '');
replace('v.hidden=!0,n){if(a.songs.length&&!c){', 'v.hidden=!0,!0){if(!1&&a.songs.length&&!c){');
replace('re(`我的曲库`', 're(`共享曲库`');
replace('X(`div`,`song-meta`,s,l.filter(Boolean).join(` · `)),!n||a',
  'X(`div`,`song-meta`,s,[...l,t.filename].filter(Boolean).join(` · `)),!n||a');
replace('`已保存到账号：${t}`', '`已保存到共享曲库：${t}`');
replace('j=async()=>{n=await iu();try{a=await up.list(),o=!0}catch{a={songs:[],folders:[]},o=!1}if(n)try{r=await Kf.list(),i=``}catch(e){r=null,ou(e)?n=null:i=Ul(e,`无法连接服务器`)}else r=null;c?.store.source===`cloud`&&!r&&(c=null),ae()}',
  'j=async()=>{n=null;try{a=await up.list(),o=!0}catch{a={songs:[],folders:[]},o=!1}try{r=await Kf.list(),i=``}catch(e){r=null,i=Ul(e,`无法连接服务器`)}c?.store.source===`cloud`&&!r&&(c=null),ae()}');
replace('let t=n&&r?Kf:up;for(let n of e)', 'let t=Kf;for(let n of e)');
replace('D=()=>{let e=n&&r?Kf:up;', 'D=()=>{let e=Kf;');
replace('else if(t===`#/login`||t===`#/register`||t===`#/forgot`)Ep=xu(Tp,t.slice(2));else if(t===`#/account`)Ep=gu(Tp);',
  'else if(t===`#/login`||t===`#/register`||t===`#/forgot`||t===`#/account`)location.hash=`#/`;');
replace('else if(t===`#/stats`){let{mountStats:t}=await wp(async()=>{let{mountStats:e}=await import(`./stats-page-DPUXxWQ1.js`);return{mountStats:e}},[]);if(e!==Dp)return;Ep=t(Tp)}',
  'else if(t===`#/stats`)location.hash=`#/`;');
source = source.replaceAll('此瞬练琴', '琴间 PianoSpace');
source = 'import{createPracticeVoices}from"./practice-audio.js";\n' + source;
source += '\nexport async function createPracticeAudioBank(){await kl();await jl();const buffers=new Map();for(let midi=21;midi<=108;midi++){const name=gl(midi);if(hl()[name])buffers.set(midi,Tl.get(name).get())}return createPracticeVoices(Us().rawContext,buffers,10**(El/20))}\n';
await writeFile(output, source);
let player = (await readFile('web/upstream/page-Do55fU4S.js', 'utf8'))
  .replaceAll('此瞬练琴', '琴间 PianoSpace');
const playerImport = 'from"./table-CqKatb6L.js";var ye=';
const playerTimeline = 'A=me(k),!A.events.length';
const playerDim = 'st=()=>L.setDimmedStaves(ot.flatMap((e,t)=>j.show[e]?[]:[t])),ct=';
if (player.split(playerImport).length !== 2 || player.split(playerTimeline).length !== 2 ||
  player.split(playerDim).length !== 2)
  throw new Error('跨谱表播放适配点不存在或不唯一');
player = player.replace(playerImport,
  'from"./table-CqKatb6L.js";import{scoreForPlayback,reconcileCrossStaffDim}from"./score-hands.js";var ye=');
player = player.replace(playerTimeline, 'A=me(scoreForPlayback(k)),!A.events.length');
player = player.replace(playerDim,
  'st=()=>{L.setDimmedStaves(ot.flatMap((e,t)=>j.show[e]?[]:[t]));reconcileCrossStaffDim(L,k,A.visuals,j.show)},ct=');
function patchPlayer(before, after) {
  if (player.split(before).length !== 2) throw new Error(`瀑布流适配点不存在或不唯一：${before}`);
  player = player.replace(before, after);
}
patchPlayer('function Jt(t,r,o){', 'function Jt(t,r,o,courseSession=null){');
patchPlayer('u.href=`#/`,u.setAttribute(`aria-label`,`返回曲库`)', 'u.href=courseSession?.returnHash||`#/`,u.setAttribute(`aria-label`,courseSession?`返回教材`:`返回曲库`)');
patchPlayer('if(r===`local`){', 'if(r===`course`&&courseSession){let resp=await fetch(courseSession.scoreUrl,{cache:`no-store`});if(!resp.ok)throw Error(`无法加载课程乐谱`);e=await resp.arrayBuffer(),O=courseSession.scoreUrl.split(`/`).at(-1)||`course.musicxml`,t=courseSession.format,y.textContent=courseSession.title,He={speed:courseSession.speed??1,metronome:Boolean(courseSession.sounds?.metronome)}}else if(r===`local`){');
patchPlayer('let Ue=`${r}/${o}`,j=x(Ue,He);', 'let Ue=`${r}/${o}`,j=courseSession?{...x(`__course__`,He),speed:courseSession.speed??1,metronome:Boolean(courseSession.sounds?.metronome),loop:null}:x(Ue,He);{let kb=null;try{let v=localStorage.getItem(`pianospace.keyboard.range.v1`);if([`auto`,`61`,`76`,`full`].includes(v))kb=v}catch{}j.keyboard=kb||`auto`}');
patchPlayer('let M=()=>_(Ue,j),N=new Se', 'let M=()=>{if(!courseSession)_(Ue,j)},N=new Se');
patchPlayer('let n=ne.find(e=>e.id===o);if(!n)throw Error(`找不到这首曲子`);let r=await fetch(n.url);if(!r.ok)throw Error(`乐谱加载失败，请检查网络`);e=await r.arrayBuffer(),O=n.filename,t=n.format,y.textContent=n.title,He={speed:n.speed}', 'let bundled=ne.find(item=>item.id===o),response=await fetch(`/api/builtin/${encodeURIComponent(o)}`).catch(()=>null);if(!response){if(!bundled||localStorage.getItem(`pianospace.builtin.deleted:${o}`))throw Error(`无法连接服务器`);let cached=await fetch(bundled.url);if(!cached.ok)throw Error(`离线曲谱不可用`);e=await cached.arrayBuffer(),O=bundled.filename,t=bundled.format,y.textContent=bundled.title}else{if(response.status===410){localStorage.setItem(`pianospace.builtin.deleted:${o}`,`1`);throw Error(`曲谱已删除`)}if(!response.ok)throw Error(`找不到这首曲子`);localStorage.removeItem(`pianospace.builtin.deleted:${o}`);let n=await response.json();e=await te(n.id),O=n.filename,t=n.format,y.textContent=n.title}He={speed:bundled?.speed??1}');
patchPlayer('let[n,r]=await Promise.all([te(o),ee.list()]);e=n;let i=r.songs.find(e=>e.id===o);O=i?.filename??`song.musicxml`,t=i?.format??``,y.textContent=i?.title??``','let[n,response]=await Promise.all([te(o),fetch(`/api/songs/${encodeURIComponent(o)}/meta`)]);if(!response.ok)throw Error(`无法加载曲目信息`);let i=await response.json();e=n;O=i.filename,t=i.format,y.textContent=i.title;if(i.builtinKey){r=`builtin`;o=i.builtinKey;He={speed:ne.find(item=>item.id===o)?.speed??1}}');
patchPlayer('waiting:t>n}', 'waiting:t>n,displayPhase:`countIn`,entryBeat:e}');
patchPlayer('return;await c();let e=this.pos;', 'return;let allowed=this.practiceStartAllowed;await c();if(allowed&&!allowed())return;let e=this.pos;');
patchPlayer('waiting:n>l}', 'waiting:n>l,displayPhase:`loopGap`,entryBeat:this.loop.a}');
patchPlayer('anchorBeat:n,speed:e,waiting:!1}', 'anchorBeat:n,speed:e,waiting:!1,entryBeat:this.segAt(t).entryBeat}');
patchPlayer('this.pos=this.beatAt(y()).beat,this.stopTimer()', 'this.pausedDisplayTime=y(),this.pausedDisplaySegment={...this.segAt(this.pausedDisplayTime)},this.pos=this.beatAt(this.pausedDisplayTime).beat,this.stopTimer()');
patchPlayer('else this.pos=e}', 'else this.pausedDisplaySegment=null,this.pos=e}');
// A practice boundary limits both audio lookahead and score time. It is dormant
// in demonstration mode and must be installed before scheduling past its beat.
patchPlayer('tickStarts;constructor(e,t)', 'practiceGate=null;get practiceWaiting(){return this.practiceGate!==null&&this.state===`playing`&&y()>=this.timeAt(this.practiceGate,this.segAt(y()))}setPracticeGate(e){if(e!==null&&(!Number.isFinite(e)||e<0||e>this.tl.total))throw new Error(`Invalid practice gate`);if(e!==null&&this.state===`playing`&&this.scheduledTo>e+1e-7)throw new Error(`Practice gate is behind scheduled audio`);this.practiceGate=e}releasePracticeGate(e=null){if(!this.practiceWaiting)return;let n=this.practiceGate;this.practiceGate=e;let r=y()+.01;this.startAt(n,r,r);for(let i of this.tl.events){if(i.start>=n||i.end<=n||!this.opts.sound[i.hand])continue;let a=Math.min(i.end,e??this.tl.total);a>n&&ce(i.midi,r,this.timeAt(a,this.segs[0])-r,i.velocity)}this.pump()}tickStarts;constructor(e,t)');
patchPlayer('i=this.loop?this.loop.b:this.tl.total;return r>i', 'i=Math.min(this.loop?this.loop.b:this.tl.total,this.practiceGate??Infinity);return r>i');
patchPlayer('a=this.loop?this.loop.b:this.tl.total;if(n<t.anchorTime)', 'a=Math.min(this.loop?this.loop.b:this.tl.total,this.practiceGate??Infinity);if(n<t.anchorTime)');
patchPlayer('let l=this.timeAt(a,t);if(this.loop)', 'let l=this.timeAt(a,t);if(this.practiceGate!==null&&a===this.practiceGate)break;if(this.loop)');
patchPlayer('practiceGate=null;', 'practiceAudio=null;schedulePracticeNote(...args){return this.practiceAudio?this.practiceAudio.schedule(...args):ce(...args)}practiceGate=null;');
patchPlayer('a>n&&ce(i.midi,r,this.timeAt(a,this.segs[0])-r,i.velocity)', 'if(a>n){let e=i.arpIndex?i.arpIndex*be/Math.sqrt(this.speed):0,t=Math.max(r,this.timeAt(i.start,this.segs[0])+e),n=this.timeAt(a,this.segs[0]);n>t&&this.schedulePracticeNote(i.midi,t,n-t,i.velocity)}');
patchPlayer('ce(n.midi,Math.max(i+c,e),s-i-c,n.velocity)', 's>Math.max(i+c,e)&&this.schedulePracticeNote(n.midi,Math.max(i+c,e),s-Math.max(i+c,e),n.velocity)');
patchPlayer('dispose(){this.stopTimer(),t()', 'dispose(){this.stopTimer(),this.practiceAudio?.stopAll(),t()');
patchPlayer('this.pos=this.beatAt(this.pausedDisplayTime).beat,this.stopTimer(),t()', 'this.pos=this.beatAt(this.pausedDisplayTime).beat,this.stopTimer(),this.practiceAudio?.stopAll(),t()');
patchPlayer('this.state===`playing`){t();let n=y()+.05;', 'this.state===`playing`){this.practiceAudio?.stopAll();t();let n=y()+.05;');
patchPlayer('this.speed=e,this.accelBase=e,this.state===`playing`){let t=y(),n=this.segAt(t);', 'this.speed=e,this.accelBase=e,this.state===`playing`){let t=y(),n=this.segAt(t);if(this.practiceAudio&&t>=n.anchorTime){let r=this.beatAt(t).beat,i=t+.01;this.practiceAudio.stopAll();this.startAt(r,i,i);for(let n of this.tl.events){if(n.start>=r||n.end<=r||!this.opts.sound[n.hand])continue;let t=Math.min(n.end,this.practiceGate??(this.loop?this.loop.b:this.tl.total));if(t<=r)continue;let a=n.arpIndex?n.arpIndex*be/Math.sqrt(e):0,o=Math.max(i,this.timeAt(n.start,this.segs[0])+a),s=this.timeAt(t,this.segs[0]);s>o&&this.schedulePracticeNote(n.midi,o,s-o,n.velocity)}this.lastDisplaySpeed=e;this.onSpeedChange();this.pump();return}');
patchPlayer('let l=this.geom.get(60);l&&!s.get(60)&&(',
  'if(this.waterfallLabels){for(let[e,t]of this.geom)if(e%12===0&&!s.get(e)){n.fillStyle=`#9aa0a8`;n.font=`600 ${Math.min(14,t.w*.5)}px -apple-system, system-ui, sans-serif`;n.textAlign=`center`;n.textBaseline=`alphabetic`;n.fillText(`C${Math.floor(e/12)-1}`,t.x+t.w/2,4+a-6)}}let l=this.geom.get(60);!this.waterfallLabels&&l&&!s.get(60)&&(');
patchPlayer('from"./score-hands.js";', 'from"./score-hands.js";import{mountWaterfall}from"./waterfall-view.js";');
patchPlayer('from"./waterfall-view.js";', 'from"./waterfall-view.js";import{keyboardRange}from"./waterfall-model.js";');
patchPlayer('import{keyboardRange}from', 'import{keyboardRange,arpeggioOffset}from');
patchPlayer('from"./waterfall-model.js";', 'from"./waterfall-model.js";import{mountPractice}from"./practice-view.js";');
patchPlayer('c=n.arpIndex?n.arpIndex*be/Math.sqrt(t.speed):0', 'c=arpeggioOffset(n,t.speed)');
patchPlayer('let e=i.arpIndex?i.arpIndex*be/Math.sqrt(this.speed):0', 'let e=arpeggioOffset(i,this.speed)');
patchPlayer('let a=n.arpIndex?n.arpIndex*be/Math.sqrt(e):0', 'let a=arpeggioOffset(n,e)');
patchPlayer('practiceAudio=null;', 'practiceAudio=null;schedulePracticeTick(at,accent,until=Infinity){return this.practiceAudio?.tick?this.practiceAudio.tick(at,accent,until):s(at,accent)}');
patchPlayer('s(Math.max(this.timeAt(n.beat,t),e),n.accent)', 'this.schedulePracticeTick(Math.max(this.timeAt(n.beat,t),e),n.accent,this.practiceGate===null?Infinity:this.timeAt(this.practiceGate,t))');
patchPlayer('s(t+e*i,e===0)', 'this.schedulePracticeTick(t+e*i,e===0,t+r.sec)');
patchPlayer('s(l+n*e,n===0)', 'this.schedulePracticeTick(l+n*e,n===0,l+t.sec)');
patchPlayer('j.keyboard===`full`?z.setRange(21,108):z.setRange(...Pe(A.minMidi,A.maxMidi))',
  'z.setRange(...keyboardRange(A,j.keyboard))');
patchPlayer('function Pe(e,t){let n=Math.floor(e/12)*12,r=Math.floor(t/12)*12+11;for(;r-n+1<48;)(n+r)/2>65.5&&n-12>=12?n-=12:r+12<=119?r+=12:n-=12;return n=Math.max(21,n),r=Math.min(108,r),[n,r]}', '');
patchPlayer('n=[[`auto`,`按曲子音域`],[`full`,`88 键`]]',
  'n=[[`auto`,`按曲子音域`],[`61`,`61 键`],[`76`,`76 键`],[`full`,`88 键`]]');
patchPlayer('a.addEventListener(`click`,()=>{j.keyboard=e,M(),Xe(),Q=``,r.forEach((t,r)=>t.classList.toggle(`on`,n[r][0]===e))})',
  'a.addEventListener(`click`,()=>{j.keyboard=e;try{localStorage.setItem(`pianospace.keyboard.range.v1`,e)}catch{}M(),Xe(),Q=``,r.forEach((t,r)=>t.classList.toggle(`on`,n[r][0]===e))})');
patchPlayer('$(`div`,`row`,V);$(`span`,``,e).textContent=`键盘`;',
  '$(`div`,`row keyboard-range`,V);$(`span`,``,e).textContent=`键盘`;');
patchPlayer('it.addEventListener(`click`,()=>{G===`off`?G=`pickA`:(G=`off`,K=null,N.setLoop(null),j.loop=null,M()),q()})',
  'it.addEventListener(`click`,()=>{if(G===`off`)G=`pickA`;else{K=null;const e=N.loop?N.setLoop(null):void 0;if(e!==false){j.loop=null;M()}G=N.loop?`on`:`off`}q()})');
patchPlayer('K=null,G=`on`,N.setLoop(t),j.loop=t,M(),N.state!==`playing`&&N.seek(t.a)',
  'K=null;const n=N.setLoop(t);if(n!==false){j.loop=t;M();n!==true&&N.state!==`playing`&&N.seek(t.a)}G=N.loop?`on`:`off`');
patchPlayer('e.code===`Space`&&!(e.target instanceof HTMLInputElement)',
  'e.code===`Space`&&!(e.target instanceof Element&&e.target.closest(`input,select,textarea,button`))');
patchPlayer('let Q=``,Ft=-1', 'let waterfallView=null,practiceView=null;let Q=``,Ft=-1');
patchPlayer('We=()=>j.zoom>0?j.zoom:P()', 'We=()=>j.zoom>0?j.zoom:Math.min(1.6,P()*(s.dataset.waterfall===`combined`?1.25:1))');
patchPlayer('$(`span`,``,t).textContent=`谱面大小`', 't.classList.add(`score-size-row`),$(`span`,``,t).textContent=`谱面大小`');
const scoreFit = '(Number(this.scroller.style.getPropertyValue(`--score-fit`))||1)';
for (const target of ['board', 'content']) {
  patchPlayer('let t=this.' + target + '.getBoundingClientRect(),n=e.clientX-t.left,r=e.clientY-t.top;',
    'let t=this.' + target + '.getBoundingClientRect(),n=(e.clientX-t.left)/' + scoreFit +
    ',r=(e.clientY-t.top)/' + scoreFit + ';');
}
patchPlayer('a=i.left-r.left,o=i.top-r.top;this.origin',
  'a=(i.left-r.left)/' + scoreFit + ',o=(i.top-r.top)/' + scoreFit + ';this.origin');
patchPlayer('let t=e.getBoundingClientRect();return!t.width&&!t.height?null:{x:t.left-a.left,y:t.top-a.top,w:t.width,h:t.height}',
  'let t=e.getBoundingClientRect(),scale=Number(e.closest(`.score-scroller`)?.style.getPropertyValue(`--score-fit`))||1;return!t.width&&!t.height?null:{x:(t.left-a.left)/scale,y:(t.top-a.top)/scale,w:t.width/scale,h:t.height/scale}');
patchPlayer('L.highlightNotes(d);let f=e;', 'L.highlightNotes(d);practiceView?.update();waterfallView?.update(o);let f=e;');
patchPlayer('if(E)return Le;be.remove(),q();',
  'if(E)return Le;if(!Ve){waterfallView=mountWaterfall({root:s,toolbar:c,scoreWrap:T,keyboardWrap:Ie,timeline:A,songKey:Ue,transport:N,keyboard:z,getRenderer:()=>L,getShown:()=>j.show,restoreRange:Xe,onLayout:()=>{Q=``;H();L.relayout()},setMetronome:e=>{j.metronome=e;N.opts.metronome=e;M()},courseSession});practiceView=mountPractice({root:s,transport:N,timeline:A,keyboard:z,keyboardWrap:Ie,getRenderer:()=>L,getShown:()=>j.show,setKeyboardAuto:()=>{j.keyboard=`auto`;try{localStorage.setItem(`pianospace.keyboard.range.v1`,`auto`)}catch{}Xe();M()},onRangeChange:()=>{G=N.loop?`on`:`off`;j.loop=N.loop?{...N.loop}:null;M();q()},courseSession,getLayout:()=>waterfallView?.mode});D.push(()=>{practiceView.destroy();waterfallView.destroy()})}be.remove(),q();');
patchPlayer('let n=e+ye,r=this.tl.events,i=this.tl.ticks;',
  'let n=e+(typeof document===`object`&&document.hidden&&!this.practiceAudio?2:ye),r=this.tl.events,i=this.tl.ticks;');
patchPlayer('dt(`节拍器`,()=>j.metronome,e=>j.metronome=N.opts.metronome=e)',
  'dt(`节拍器`,()=>j.metronome,e=>j.metronome=N.opts.metronome=e),(()=>{let k=`pianospace.backgroundDemoPlay.v1`,r=$(`label`,`row`,V);$(`span`,``,r).textContent=`失焦继续播放示例`;let i=$(`input`,`switch`,r);i.type=`checkbox`,i.dataset.backgroundDemoPlay=``;let rd=()=>{try{return localStorage.getItem(k)===`1`}catch{return!1}};i.checked=rd(),i.addEventListener(`change`,()=>{try{localStorage.setItem(k,i.checked?`1`:`0`)}catch{}})})()');
patchPlayer('let $t=()=>{if(!document.hidden){Zt=performance.now();return}N.pause(),Qt()};',
  'let $t=()=>{if(!document.hidden){Zt=performance.now();return}let bg=!1;try{bg=localStorage.getItem(`pianospace.backgroundDemoPlay.v1`)===`1`}catch{}if(bg&&!N.practiceAudio){N.state===`playing`&&N.pump();Qt();return}N.pause(),Qt()};');
// Named boundaries allow browser verification against the actual parser,
// transport and renderers without creating a parallel playback engine.
player += '\nexport{Se as PlayerTransport,Oe as PlayerKeyboard,Ge as JianpuRenderer,yt as StaffRenderer};\n';
await writeFile('web/assets/page-Do55fU4S.js', player);
const html = (await readFile('web/upstream/index.html', 'utf8')).replaceAll('此瞬练琴', '琴间 PianoSpace')
  .replace('</head>', '<link rel="stylesheet" href="/assets/theme-tokens.css"><link rel="stylesheet" href="/assets/waterfall.css"><link rel="stylesheet" href="/assets/practice.css"><link rel="stylesheet" href="/assets/library-management.css"><link rel="stylesheet" href="/assets/learn.css"></head>');
await writeFile('web/assets/midi-input.js',(await readFile('lib/midi-input.js','utf8')).replaceAll('\r\n','\n'));
await writeFile('web/index.html', html);
const manifest = JSON.parse(await readFile('web/upstream/manifest.webmanifest', 'utf8'));
manifest.name = '琴间 PianoSpace';
manifest.short_name = 'PianoSpace';
await writeFile('web/manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
let worker = await readFile('web/upstream/sw.js', 'utf8');
worker = worker.replace("'/icons/icon-192.png', ...ASSETS", "'/icons/icon-192.png', '/builtin/hanon-01.musicxml', ...ASSETS");
const oldAssets = "'/assets/table-CqKatb6L.js'];";
if (!worker.includes(oldAssets)) throw new Error('播放模块预缓存适配点不存在');
worker = worker.replace(oldAssets,
  "'/assets/table-CqKatb6L.js', '/assets/theme-tokens.css', '/assets/practice-feedback.js', '/assets/practice-controls.js', '/assets/practice-view.js', '/assets/practice-controller.js', '/assets/practice-model.js', '/assets/practice-wait.js', '/assets/practice-rhythm.js', '/assets/midi-input.js', '/assets/practice.css', '/assets/practice-audio.js', '/assets/score-hands.js', '/assets/waterfall-player.js', '/assets/waterfall-model.js', '/assets/waterfall-view.js', '/assets/waterfall.css', '/assets/library-management.js', '/assets/library-management.css', '/assets/learn-markdown.js', '/assets/learn-demo.js', '/assets/learn-practice.js', '/assets/learn-routes.js', '/assets/learn-view.js', '/assets/learn.css'];");
for (const step of ['.then(() => self.skipWaiting())', '\n      .then(() => self.clients.claim())']) {
  if (!worker.includes(step)) throw new Error(`service worker 适配点不存在：${step}`);
  worker = worker.replace(step, '');
}
const oldNavigation = "  } else {\n    event.respondWith(networkFirst(req));";
if (!worker.includes(oldNavigation)) throw new Error('service worker 页面缓存适配点不存在');
worker = worker.replace(oldNavigation,
  "  } else if (url.pathname === '/' || url.pathname === '/index.html') {\n    event.respondWith(cacheFirst(req, SHELL));\n  } else {\n    event.respondWith(networkFirst(req));");
worker = worker.replace('// - 页面与其它壳文件：network-first，离线时用缓存',
  '// - 页面壳：cache-first，避免旧页面混入新模块；其它文件：network-first');
worker = worker.replace('// - /assets/（带哈希的构建产物）：cache-first',
  '// - /assets/（本地构建产物）：cache-first，随 SHELL 版本更新');
const shellFiles = ['web/index.html', 'web/manifest.webmanifest',
  'web/assets/theme-tokens.css', 'web/assets/index-CP54DnDJ.js', 'web/assets/page-Do55fU4S.js',
  'web/assets/practice-feedback.js', 'web/assets/practice-controls.js', 'web/assets/practice-view.js', 'web/assets/practice-controller.js', 'web/assets/practice-model.js', 'web/assets/practice-wait.js', 'web/assets/practice-rhythm.js', 'web/assets/midi-input.js', 'web/assets/practice.css', 'web/assets/practice-audio.js', 'web/assets/score-hands.js', 'web/assets/waterfall-player.js', 'web/assets/waterfall-model.js', 'web/assets/waterfall-view.js', 'web/assets/waterfall.css', 'web/assets/library-management.js', 'web/assets/library-management.css', 'web/assets/learn-markdown.js', 'web/assets/learn-demo.js', 'web/assets/learn-practice.js', 'web/assets/learn-routes.js', 'web/assets/learn-view.js', 'web/assets/learn.css', 'web/assets/index-GEgUKeLJ.css', 'web/assets/stats-page-DPUXxWQ1.js',
  'web/assets/table-CqKatb6L.js', 'web/icons/icon-180.png', 'web/icons/icon-192.png', 'web/builtin/hanon-01.musicxml'];
const shellHash = createHash('sha256');
for (const file of shellFiles) shellHash.update(await readFile(file));
shellHash.update(worker.replace(/const BUILD = '[^']+';/, ''));
const version = shellHash.digest('hex').slice(0, 12);
worker = worker.replace(/const BUILD = '[^']+';/, `const BUILD = 'pianospace-${version}';`);
await writeFile('web/sw.js', worker);
console.log(`已生成 ${output}，基于 ${upstream}`);
