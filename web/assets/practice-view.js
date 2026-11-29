import { createPracticeController } from './practice-controller.js';
import { MidiInput } from './midi-input.js';
import { bindPracticeControls } from './practice-controls.js';
import { createScorePracticeFeedback } from './practice-feedback.js';
import { mountCoursePracticeBridge } from './learn-practice.js';
import { createPracticeAudioBank, j as audioNow } from './index-CP54DnDJ.js';

const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const note=n=>`${names[n%12]}${Math.floor(n/12)-1}`;
export function mountPractice({root,transport,timeline,keyboard,keyboardWrap,setKeyboardAuto,getRenderer,getShown,onRangeChange,courseSession=null,getLayout=null}){
  const host=document.createElement('section');host.className='practice-bar';host.setAttribute('aria-label','MIDI 跟弹');
  host.innerHTML=`<div class="practice-actions"><label>模式 <select data-mode><option value="demo">示范播放</option><option value="wait">等我弹</option><option value="rhythm">节奏跟弹</option></select></label><button data-device>MIDI · 未连接</button><label>练习 <select data-hand><option value="R">右手</option><option value="L">左手</option><option value="both">双手</option></select></label><label>难度 <select data-difficulty><option value="relaxed">宽松</option><option value="standard">标准</option></select></label><button data-start>开始练习</button><button data-pause>暂停</button><button data-skip>跳过当前组</button><button data-end>结束本轮</button></div><div class="practice-device" hidden><button data-scan>授权并扫描</button><select data-ports aria-label="MIDI 输入设备"></select><button data-connect>连接所选设备</button><button data-close>断开</button><label><input type="checkbox" data-sound>网页钢琴声</label><p>默认由琴自身发声；单手练习请只弹选定的手。</p></div><div class="practice-feedback" role="status">选择练习模式，然后连接 MIDI 键盘。</div><div class="practice-summary" hidden></div>`;
  const sounds=document.createElement('div');sounds.className='practice-sounds';
  sounds.innerHTML='<label><input type="checkbox" data-other-sound checked>另一手伴奏</label><label><input type="checkbox" data-demo-sound>练习手示范声</label><span data-pedal>踏板 ○ 松开</span>';
  host.querySelector('.practice-device').append(sounds);
  root.insertBefore(host,root.querySelector('.score-wrap'));
  let enabled=Boolean(courseSession);host.hidden=!enabled;
  const toggleRow=document.createElement('label');toggleRow.className='row practice-toggle-row';const toggleLabel=document.createElement('span');toggleLabel.textContent='MIDI 跟弹';const toggle=document.createElement('input');toggle.type='checkbox';toggle.className='switch';toggle.dataset.practiceEnabled='';toggle.checked=enabled;toggleRow.append(toggleLabel,toggle);root.querySelector('.panel .panel-title').after(toggleRow);
  const $=selector=>host.querySelector(selector),mode=$('[data-mode]'),hand=$('[data-hand]'),difficulty=$('[data-difficulty]'),feedback=$('.practice-feedback'),summary=$('.practice-summary');
  if(courseSession){
    mode.value=courseSession.mode||'wait';
    hand.value=courseSession.hand||'R';
    difficulty.value=courseSession.difficulty||'relaxed';
    $('[data-other-sound]').checked=courseSession.sounds?.otherHand!==false;
    $('[data-demo-sound]').checked=Boolean(courseSession.sounds?.demo);
  }
  const secondary=document.createElement('div');secondary.className='practice-secondary';secondary.append(difficulty.closest('label'),$('[data-end]'));
  const more=document.createElement('button');more.dataset.more='';more.className='practice-more';more.textContent='更多';more.setAttribute('aria-expanded','false');$('.practice-actions').append(more,secondary);
  function setPanel(open){$('.practice-device').hidden=!open;host.classList.toggle('more-open',open);more.setAttribute('aria-expanded',String(open));}
  const notice=document.createElement('div');notice.className='practice-notice';notice.setAttribute('role','alert');notice.hidden=true;host.insertBefore(notice,feedback);
  const rangeNotice=document.createElement('div');rangeNotice.className='practice-range';rangeNotice.hidden=true;rangeNotice.append(document.createTextNode('部分目标超出当前显示音域 '));
  const expandRange=document.createElement('button');expandRange.textContent='按曲子音域显示';expandRange.onclick=setKeyboardAuto;rangeNotice.append(expandRange);host.insertBefore(rangeNotice,summary);
  function showError(error){notice.textContent=typeof error==='string'?error:error.name==='NotAllowedError'?'未获得 MIDI 权限，请在浏览器站点设置中允许后重试。':error.message;notice.hidden=false;}
  const overlay=document.createElement('canvas');overlay.className='practice-key-overlay';keyboardWrap.append(overlay);
  const notation=createScorePracticeFeedback(getRenderer,timeline,getShown);
  const fallMark=document.createElement('span');fallMark.className='practice-fall-mark';root.querySelector('.waterfall-region')?.append(fallMark);
  let controller=null,loading=null,binding=null,disposed=false,summaryKey='',summaryDismissed=false,lastConfig={mode:mode.value,hand:hand.value,difficulty:difficulty.value};
  const courseBridge=courseSession?mountCoursePracticeBridge({root,courseSession,pausePractice:()=>controller?.pause(),onRestart:()=>$('[data-start]').click(),getLayout}):null;
  const dialog=document.createElement('dialog');dialog.className='practice-confirm';dialog.setAttribute('aria-label','确认练习操作');dialog.innerHTML='<h3>确认操作</h3><p></p><div><button data-cancel>取消</button><button data-confirm>确认</button></div>';root.append(dialog);
  let finishConfirmation=null;
  function isBackdrop(event) {
    const bounds = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < bounds.left || event.clientX >= bounds.right ||
      event.clientY < bounds.top || event.clientY >= bounds.bottom);
  }
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = isBackdrop(event); });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && isBackdrop(event)) finishConfirmation?.(false);
    pressedBackdrop = false;
  });
  function confirmChange(message='结束本轮，从当前位置开始新一轮？'){
    if(finishConfirmation||disposed)return Promise.resolve(false);
    return new Promise(resolve=>{dialog.querySelector('p').textContent=message;finishConfirmation=value=>{dialog.close();finishConfirmation=null;resolve(value);};dialog.showModal();dialog.querySelector('[data-cancel]').focus();});
  }
  dialog.querySelector('[data-cancel]').onclick=()=>finishConfirmation?.(false);dialog.querySelector('[data-confirm]').onclick=()=>finishConfirmation?.(true);dialog.addEventListener('cancel',e=>{e.preventDefault();finishConfirmation?.(false);});
  toggle.onclick=async()=>{toggle.disabled=true;try{if(enabled){controller?.pause();if(controller?.model&&controller.phase!=='ended'&&!await confirmChange('关闭 MIDI 跟弹并结束本轮？'))return;enabled=false;controller?.end();await controller?.input.close();mode.value='demo';lastConfig.mode='demo';summaryDismissed=true;summary.hidden=true;setPanel(false);}else enabled=true;host.hidden=!enabled;toggle.checked=enabled;render();}finally{toggle.checked=enabled;toggle.disabled=false;}};
  const gear=root.querySelector('button[aria-label="设置"]'),pauseForSettings=()=>controller?.pause();gear?.addEventListener('click',pauseForSettings,true);
  async function ensure(){
    if(controller)return controller;
    if(!loading)loading=(async()=>{
      const inputAudio=await createPracticeAudioBank(),accompaniment=await createPracticeAudioBank();
      if(disposed||!enabled){inputAudio.dispose();accompaniment.dispose();throw new Error('播放器已关闭');}
      controller=createPracticeController({transport:binding.internalTransport,timeline,MidiInput,inputAudio,accompaniment,audioNow,
        requestAccess:options=>navigator.requestMIDIAccess(options),
        onDevices:ports=>{const selected=$('[data-ports]').value;$('[data-ports]').replaceChildren(...ports.filter(p=>p.state==='connected').map(p=>new Option(p.name,p.id)));if(ports.some(p=>p.id===selected))$('[data-ports]').value=selected;},
        onChange:snapshot=>{if(snapshot.error)showError(snapshot.error);render();},
      });controller.setInputSound($('[data-sound]').checked);controller.setSounds({otherHand:$('[data-other-sound]').checked,demo:$('[data-demo-sound]').checked});return controller;
    })().catch(error=>{loading=null;throw error;});
    return loading;
  }
  function action(selector,fn){$(selector).onclick=async()=>{notice.hidden=true;const button=$(selector);button.disabled=true;try{await fn();}catch(error){if(!disposed)showError(error);}finally{if(!disposed)button.disabled=false;}};}
  function showSummary(){
    if(!controller?.model||summaryDismissed)return;const result=controller.model.snapshot();
    if(courseBridge){summary.hidden=true;courseBridge.recordRound(controller);return;}
    summary.hidden=false;
    const key=JSON.stringify([controller.round,controller.lastRound,controller.lastCompleteRound]);if(key===summaryKey)return;summaryKey=key;
    const dynText=result.dynamicsChecked?` · 力度达标 ${result.dynamicsMatched}/${result.dynamicsChecked}（偏差 ${result.dynamicsErrors}）${result.dynamicContrast!==null?` · 强弱差 ${result.dynamicContrast>=0?'+':''}${result.dynamicContrast}`:''}${result.flatVelocityDetected?' · 检测到输入力度恒定（请确认设备支持力度感应）':''}`:'';
    const restText=result.restsChecked?` · 休止静音 ${result.restsClean}/${result.restsChecked}（未静音 ${result.restViolations}）`:'';
    let summaryText=controller.config.mode==='wait'?`本次等我弹：完成 ${result.completed}/${controller.model.index.groups.length} 组 · 跳过 ${result.skipped} · 错音 ${result.wrongCount}${dynText}`:`本次节奏跟弹：匹配 ${result.matched}/${result.total} 音 · 准确 ${result.accurate} · 偏早 ${result.early} · 偏晚 ${result.late} · 漏音 ${result.missed} · 多弹 ${result.extra} · 未练 ${result.pending}${result.durationChecked?` · 时值达标 ${result.durationHeld}/${result.durationChecked} · 早放 ${result.shortHold}`:''}${restText}${dynText}`;
    const config=controller.config,first=timeline.instances.findIndex(i=>i.start+i.length>config.from),last=timeline.instances.findLastIndex(i=>i.start<config.to);
    const range=config.from===0&&config.to===timeline.total?'全曲':`演奏顺序第 ${first+1}–${last+1} 小节（所选片段）`;
    const r=controller.round;summaryText+=` · 第 ${r.iteration} 遍 · 有效用时 ${r.elapsedSeconds.toFixed(1)} 秒 · 速度 ${r.speedMin===r.speedMax?r.speedMin:r.speedMin+'–'+r.speedMax}×`;
    if(controller.lastRound?.iteration===r.iteration&&!controller.lastRound.complete)summaryText+=' · 未完成';
    if(controller.lastCompleteRound?.iteration<r.iteration){const previous=controller.lastCompleteRound;const count=previous.results.completed??previous.results.matched;summaryText+=` · 最近完成第 ${previous.iteration} 遍：${count} ${previous.config.mode==='wait'?'组':'音'}`;}
    summary.replaceChildren();
    const card=document.createElement('div');card.className='practice-summary-card';
    const titleEl=document.createElement('h3');titleEl.className='practice-summary-title';titleEl.textContent='本轮练习总结';
    const details=document.createElement('div');details.className='practice-summary-sub';details.textContent=`${root.querySelector('.song-title').textContent} · ${range} · ${{R:'右手',L:'左手',both:'双手'}[config.hand]}${config.mode==='rhythm'?' · '+(config.difficulty==='standard'?'标准':'宽松'):''}`;
    const bodyEl=document.createElement('p');bodyEl.className='practice-summary-body';bodyEl.textContent=summaryText;
    const actionsEl=document.createElement('div');actionsEl.className='practice-summary-actions';
    for(const [label,wait] of [['再练一次',false],...(controller.config.mode==='rhythm'?[['切到等我弹',true]]:[])]){
      const button=document.createElement('button');button.textContent=label;if(!wait)button.className='primary';
      button.onclick=async()=>{notice.hidden=true;summaryDismissed=false;try{const settings={...controller.config};controller.end();transport.seek(settings.from);summary.hidden=true;if(wait)mode.value='wait';lastConfig.mode=mode.value;if(mode.value==='wait')await controller.startWait(settings.hand,settings.practiceOptions);else await controller.startRhythm(settings.hand,settings.difficulty,settings.practiceOptions);}catch(error){showError(error);}};
      actionsEl.append(button);
    }
    const back=document.createElement('button');back.textContent='返回乐谱';back.onclick=()=>{summaryDismissed=true;summary.hidden=true;};actionsEl.append(back);
    card.append(titleEl,details,bodyEl,actionsEl);
    summary.append(card);
    courseBridge?.recordRound(controller);
  }
  action('[data-device]',()=>{controller?.pause();setPanel($('.practice-device').hidden);});
  action('[data-more]',()=>{controller?.pause();setPanel($('.practice-device').hidden);});
  action('[data-scan]',async()=>{if(!isSecureContext||!navigator.requestMIDIAccess)throw new Error('当前环境无法连接 MIDI，请使用本机 Chrome 或 Edge。');const c=await ensure();await c.input.connect();feedback.textContent=$('[data-ports]').options.length?'请选择设备并连接。':'尚未发现输入设备，请检查连接后重新扫描。';});
  action('[data-connect]',async()=>{const c=await ensure();await c.input.select($('[data-ports]').value);setPanel(false);feedback.textContent='已连接，可以试按琴键，再开始练习。';});
  action('[data-close]',async()=>{if(controller){controller.pause();await controller.input.close();}render();});
  action('[data-start]',async()=>{
    if(mode.value==='demo')throw new Error('请先选择等我弹或节奏跟弹。');
    const c=await ensure();summaryDismissed=false;summary.hidden=true;
    if(['paused','releaseKeys','disconnected'].includes(c.phase)&&c.model){await c.resume();return;}
    const caps=courseSession?.requiredCapabilities||[];
    const practiceOptions=(caps.includes('practice.duration')||caps.includes('practice.dynamics')||caps.includes('practice.rest'))?{
      checkDuration:caps.includes('practice.duration'),
      minHoldRatio:courseSession.passRules?.minHoldRatio??null,
      checkDynamics:caps.includes('practice.dynamics'),
      checkRest:caps.includes('practice.rest'),
    }:null;
    if(mode.value==='wait')await c.startWait(hand.value,practiceOptions);else await c.startRhythm(hand.value,difficulty.value,practiceOptions);
  });
  action('[data-pause]',()=>controller?.pause());action('[data-skip]',()=>controller?.skip());
  action('[data-end]',()=>{summaryDismissed=false;controller?.end();showSummary();});
  $('[data-sound]').onchange=()=>{controller?.setInputSound($('[data-sound]').checked);};
  for(const selector of ['[data-other-sound]','[data-demo-sound]'])$(selector).onchange=()=>controller?.setSounds({otherHand:$('[data-other-sound]').checked,demo:$('[data-demo-sound]').checked});
  for(const field of [mode,hand,difficulty])field.onchange=async()=>{
    if(controller?.model&&controller.phase!=='ended'){
      controller.pause();if(!await confirmChange()){mode.value=lastConfig.mode;hand.value=lastConfig.hand;difficulty.value=lastConfig.difficulty;return;}
      summaryDismissed=false;controller.end();showSummary();
    }
    lastConfig={mode:mode.value,hand:hand.value,difficulty:difficulty.value};
    render();
  };
  function currentTargets(){
    if(!controller?.model)return [];
    if(controller.config.mode==='wait')return controller.model.targets;
    const pending=controller.model.index.targets.filter(t=>!controller.model.results.has(t.id));
    return pending.filter(t=>t.groupId===pending[0]?.groupId);
  }
  function draw(){
    const dpr=devicePixelRatio||1,w=keyboard.cssW,h=keyboard.cssH;if(!w||!h)return;
    if(overlay.width!==Math.round(w*dpr)||overlay.height!==Math.round(h*dpr)){overlay.width=Math.round(w*dpr);overlay.height=Math.round(h*dpr);}
    const ctx=overlay.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    if(!controller||mode.value==='demo')return;
    const held=controller.input.state.snapshot().notes.filter(n=>n.held),state=controller.model?.snapshot(),wrong=new Set(state?.wrong||[]);
    if(controller.config?.mode==='rhythm'&&state?.last?.kind==='extra')wrong.add(state.last.note);
    const targets=currentTargets().filter(t=>t.hands.some(h=>getShown()[h]));
    for(const target of targets){const key=keyboard.geom.get(target.midi);if(!key)continue;const hands=target.hands.filter(h=>getShown()[h]);
      if(hands.length>1){const gradient=ctx.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#2dd4a8');gradient.addColorStop(.5,'#2dd4a8');gradient.addColorStop(.5,'#f5a623');gradient.addColorStop(1,'#f5a623');ctx.strokeStyle=gradient;}else ctx.strokeStyle=hands[0]==='L'?'#2dd4a8':'#f5a623';
      ctx.lineWidth=3;ctx.strokeRect(key.x+2,5,key.w-4,(key.black?h*.62:h)-8);}
    for(const n of held){const key=keyboard.geom.get(n.note);if(!key)continue;const bottom=key.black?h*.62:h;ctx.fillStyle='#377eb6';ctx.fillRect(key.x+3,bottom-22,key.w-6,20);if(wrong.has(n.note)){ctx.strokeStyle='#cf514e';ctx.lineWidth=3;ctx.strokeRect(key.x+2,5,key.w-4,bottom-8);}ctx.fillStyle='white';ctx.textAlign='center';ctx.font='13px system-ui';ctx.fillText(wrong.has(n.note)?'×':state?.correct?.includes(n.note)?'✓':'',key.x+key.w/2,bottom-7);}
  }
  function render(){
    if(disposed)return;
    root.dataset.practice=enabled?mode.value:'demo';
    difficulty.disabled=mode.value!=='rhythm';
    $('[data-device]').textContent=`MIDI · ${controller?.input.port?.name||'未连接'}`;
    if(controller){const pressed=Object.values(controller.input.state.snapshot().pedals).some(Boolean);$('[data-pedal]').textContent=pressed?'踏板 ● 按下':'踏板 ○ 松开';}
    $('[data-other-sound]').disabled=hand.value==='both';
    rangeNotice.hidden=true;
    if(controller&&!controller.model){
      const c=controller;
      if(c.input.port)feedback.textContent=c.lastInput?`试按收到 ${note(c.lastInput.note)} · 力度 ${c.lastInput.velocity} · 可以开始练习。`:'已连接，可以试按琴键，再开始练习。';
      else feedback.textContent=c.input.access&&![...c.input.access.inputs.values()].some(p=>p.state==='connected')?'尚未发现输入设备，请检查连接后重新扫描。':'请选择设备并连接。';
    }
    if(controller?.model&&mode.value!=='demo'){
      const c=controller,s=c.model.snapshot();
      if(c.phase!=='ended')summary.hidden=true;
      if(c.phase==='waiting')feedback.textContent=s.wrong.length?`请先松开 ${s.wrong.map(note).join('、')}`:`等待你弹奏 · 已按对 ${s.correct.length}/${s.correct.length+s.remaining.length} · 还需 ${s.remaining.map(note).join('、')}`;
      else if(c.phase==='releaseKeys')feedback.textContent='请先松开所有琴键，再点击开始练习。';
      else if(c.phase==='disconnected')feedback.textContent='MIDI 设备已断开，练习已暂停。';
      else if(c.phase==='paused')feedback.textContent='已暂停 · 松键后点击开始练习继续。';
      else if(c.phase==='countIn')feedback.textContent=`预备拍 · ${transport.countdown()}`;
      else if(c.phase==='ended'){feedback.textContent='本轮已结束';showSummary();}
      else feedback.textContent=c.config.mode==='rhythm'?`第 ${c.round.iteration} 遍 · 跟着节拍继续 · 准确 ${s.accurate} · 偏早 ${s.early} · 偏晚 ${s.late} · 漏音 ${s.missed}${s.durationChecked?` · 早放 ${s.shortHold}`:''}`:`第 ${c.round.iteration} 遍 · 按设定速度前进，到下一目标时等待。`;
      if(c.config.mode==='rhythm'&&s.last){const labels={accurate:'✓ 准确',early:'← 偏早',late:'→ 偏晚',extra:'× 错音／多弹'};feedback.textContent+=` · ${note(s.last.note)} ${labels[s.last.kind]}${Number.isFinite(s.last.deltaMs)?' '+Math.round(s.last.deltaMs)+'ms':''}`;}
      const hidden=currentTargets().filter(t=>!keyboard.geom.has(t.midi));
      rangeNotice.hidden=hidden.length===0;
      $('[data-skip]').disabled=c.phase!=='waiting';
    }
    draw();
    if(mode.value==='demo'){notation.clear();fallMark.hidden=true;}
    else{
      notation.update(controller,transport.position);
      const result=controller?.config?.mode==='rhythm'?controller.model?.snapshot().last:null,key=result&&keyboard.geom.get(result.note);
      fallMark.dataset.kind=result?.kind||'';
      fallMark.hidden=!key||!result;
      if(key){fallMark.style.left=`${key.x+key.w/2}px`;fallMark.textContent=({accurate:'✓',early:'←偏早',late:'→偏晚',extra:'×错音'})[result.kind]||'';}
    }
  }
  binding=bindPracticeControls(transport,()=>controller,{confirmChange,changed:change=>{if(change?.method==='setLoop')onRangeChange();summaryDismissed=false;showSummary();},failed:showError,isPractice:()=>enabled&&mode.value!=='demo',startNew:()=>$('[data-start]').click()});
  render();
  return {update(){controller?.update();render();},destroy(){disposed=true;finishConfirmation?.(false);courseBridge?.destroy();dialog.remove();toggleRow.remove();delete root.dataset.practice;gear?.removeEventListener('click',pauseForSettings,true);controller?.dispose();binding?.destroy();notation.destroy();fallMark.remove();host.remove();overlay.remove();}};
}
