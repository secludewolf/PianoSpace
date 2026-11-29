import { buildPracticeTargets, targetAudioTime, targetEndAudioTime, beatAudioTime } from './practice-model.js';
import { WaitPractice } from './practice-wait.js';
import { RhythmPractice } from './practice-rhythm.js';

// The existing transport owns score/audio time. The caller invokes update from
// its existing RAF; the controller never creates another playback timer.
export function createPracticeController({ transport, timeline, MidiInput, requestAccess,
  inputAudio, accompaniment, audioNow, performanceNow = () => performance.now(), onChange = () => {}, onDevices = () => {} }) {
  let model=null,phase='ready',inputSound=false,config=null,pendingStart=null,lastInput=null;
  let elapsed=0,lastClock=null,iteration=1,lastRound=null,lastCompleteRound=null,closed=false,cycling=false;
  let acceptanceFrom=Infinity,revision=0;
  let speedMin=transport.speed,speedMax=transport.speed;
  function account(){
    const now=audioNow();
    if(lastClock!==null&&['running','waiting','countIn'].includes(phase)&&transport.segs.length){
      let until=transport.state==='playing'?now:transport.position>=timeline.total?Math.min(now,transport.timeAt(timeline.total,transport.segAt(now))):Math.min(now,transport.pausedDisplayTime??now);
      if(transport.loop&&transport.practiceGate===transport.loop.b&&transport.practiceWaiting)until=Math.min(until,transport.timeAt(transport.loop.b,transport.segAt(now)));
      elapsed+=Math.max(0,until-Math.max(lastClock,transport.segAt(until).anchorTime));
    }
    lastClock=now;if(!closed){speedMin=Math.min(speedMin,transport.speed);speedMax=Math.max(speedMax,transport.speed);}
  }
  const round=()=>({iteration,elapsedSeconds:elapsed,speedMin,speedMax,config:{...config},results:model?.snapshot()??null});
  function archive(complete){if(!closed){lastRound={...round(),complete};if(complete)lastCompleteRound=lastRound;closed=true;}}
  const nextGate=()=>model.group?.effectiveBeat??transport.loop?.b??null;
  const voices=new Map(), originalSound={...transport.opts.sound};
  let otherHandSound=true,practiceDemoSound=false;
  function applySounds(){
    if(!config)return;
    transport.opts.sound={L:config.hand==='R'?otherHandSound:practiceDemoSound,R:config.hand==='L'?otherHandSound:practiceDemoSound};
  }
  const publish=()=>onChange({phase,model:model?.snapshot()??null,device:input.port?.name??null,inputSound});
  const silence=()=>{inputAudio.stopAll();voices.clear();};
  function syncSound(state){
    const live=new Set(state.notes.map(n=>`${n.deviceId}:${n.channel}:${n.note}`));
    for(const [key,voice] of voices)if(!live.has(key)){voice.release(audioNow());voices.delete(key);}
  }
  const input=new MidiInput({requestAccess,
    onDevices:ports=>{if(model&&!input.port&&phase!=='ended'){pause();phase='disconnected';silence();model.clearKeys();}onDevices(ports);publish();},
    onEvent:event=>{
      if(event.type==='noteOn')lastInput=event;
      if(inputSound&&event.type==='noteOn'){
        const key=`${event.deviceId}:${event.channel}:${event.note}`;
        voices.get(key)?.stop(audioNow());voices.set(key,inputAudio.attack(event.note,audioNow(),event.velocity/127));
      }
      if(model){
        update();const active=phase==='running'||phase==='waiting';
        const eventAudio=audioNow()+(event.timeMs-performanceNow())/1000;
        if(config.mode==='rhythm'){
          if(active&&eventAudio>=acceptanceFrom&&(event.type==='noteOff'||!transport.loop||eventAudio<transport.timeAt(transport.loop.b,transport.segAt(audioNow()))))model.accept(event,eventAudio*1000);
        }else{
          const openedAt=model.group&&transport.segs.length?transport.timeAt(model.group.effectiveBeat,transport.segAt(audioNow())):Infinity;
          if(!active||eventAudio<openedAt)model.open=false;
          const result=model.accept(event);
          if(active&&result.releaseGate){transport.releasePracticeGate(nextGate());phase='running';}
        }
      }
      publish();
    },
    onState:state=>{if(!input.port)lastInput=null;syncSound(state);publish();},
  });
  function retimeRhythm(all=false){
    if(config?.mode!=='rhythm'||!transport.segs.length)return;
    const now=audioNow(),segment=transport.segAt(now),times=new Map(),endTimes=new Map();
    for(const target of model.index.targets){
      if(all||!model.times.has(target.id)||model.times.get(target.id)>=now*1000)
        times.set(target.id,targetAudioTime(timeline,target,segment)*1000);
      if(config.practiceOptions?.checkDuration&&(all||!model.endTimes.has(target.id)||model.endTimes.get(target.id)>=now*1000))
        endTimes.set(target.id,targetEndAudioTime(timeline,target,segment)*1000);
    }
    model.setTimes(times);
    if(config.practiceOptions?.checkDuration)model.setEndTimes(endTimes);
    if(config.practiceOptions?.checkRest&&Array.isArray(model.index.rests)){
      const restTimes=new Map();
      for(const rest of model.index.rests){
        const prev=model.restTimes.get(rest.id);
        if(all||!prev||prev.endMs>=now*1000){
          restTimes.set(rest.id,{startMs:beatAudioTime(timeline,rest.startBeat,segment)*1000,endMs:beatAudioTime(timeline,rest.endBeat,segment)*1000});
        }
      }
      model.setRestTimes(restTimes);
    }
  }
  function update(){
    if(['running','waiting','countIn'].includes(phase)&&inputAudio.contextState&&inputAudio.contextState!=='running'){
      pause();silence();return;
    }
    account();
    if(!model||!['running','waiting','countIn'].includes(phase))return;
    if(transport.loop&&transport.practiceGate===transport.loop.b&&transport.practiceWaiting){
      if(config.mode==='rhythm')model.advance(Infinity);
      archive(true);phase='loopGap';
      if(!cycling){cycling=true;void cycle().catch(error=>{phase='paused';onChange({phase,error:error.message});}).finally(()=>{cycling=false;});}
      return;
    }
    if(config.mode==='rhythm'){
      retimeRhythm();
      if(transport.countdown()>0){phase='countIn';return;}
      model.advance(audioNow()*1000);
      if(transport.state==='playing')phase='running';
      else if(transport.position>=timeline.total){const snap=model.snapshot();phase=snap.pending||snap.durationHolding?'running':'ended';if(phase==='ended'){silence();archive(true);}}
      else phase='paused';
      return;
    }
    if(transport.practiceWaiting){model.advance(model.group?.effectiveBeat??transport.position);phase='waiting';}
    else if(transport.countdown()>0)phase='countIn';
    else if(transport.state==='playing')phase='running';
    else if(transport.position>=timeline.total){phase='ended';silence();archive(true);}
    else{phase='paused';model.open=false;}
  }
  async function cycle(){
    const saved=transport.opts.countIn,settings={...config};
    transport.pause();transport.setPracticeGate(null);transport.seek(transport.loop.a);
    if(transport.opts.loopAccel&&transport.speed<1)transport.setSpeed(Math.min(1,Math.round((transport.speed+.05)*100)/100));
    transport.opts.countIn=Boolean(transport.opts.loopGap);
    try{await start(settings.mode,settings.hand,settings.difficulty,true,settings.practiceOptions);}finally{transport.opts.countIn=saved;}
  }
  async function start(mode,hand='R',difficulty='relaxed',nextIteration=false,practiceOptions=null){
    const operation=++revision;
    if(!input.port)throw new Error('请先连接 MIDI 输入设备');
    if(!nextIteration&&input.state.snapshot().notes.some(n=>n.held)){pendingStart=[mode,hand,difficulty,nextIteration,practiceOptions];phase='releaseKeys';publish();return false;}
    pendingStart=null;
    transport.pause();silence();config={mode,hand,difficulty,practiceOptions:practiceOptions?{...practiceOptions}:null};
    elapsed=0;lastClock=null;closed=false;speedMin=speedMax=transport.speed;
    if(nextIteration)iteration++;else{iteration=1;lastRound=null;lastCompleteRound=null;}
    if(transport.loop&&(transport.position<transport.loop.a||transport.position>=transport.loop.b))transport.seek(transport.loop.a);
    else if(!transport.loop&&transport.position>=timeline.total)transport.seek(0);
    config.from=transport.position;config.to=transport.loop?.b??timeline.total;
    const index=buildPracticeTargets(timeline,{hand,from:transport.position,to:transport.loop?.b??timeline.total,speed:transport.speed});
    model=mode==='rhythm'?new RhythmPractice(index,difficulty,practiceOptions||{}):new WaitPractice(index,{...practiceOptions,difficulty});
    transport.practiceAudio=accompaniment;
    applySounds();
    transport.setPracticeGate(mode==='wait'?nextGate():transport.loop?.b??null);
    // Held keys entering a loop must be released and re-struck; do not bank them.
    if(mode==='wait')for(const n of input.state.snapshot().notes.filter(n=>n.held))model.accept({type:'noteOn',deviceId:n.deviceId,channel:n.channel,note:n.note});
    transport.practiceStartAllowed=()=>operation===revision;
    phase='countIn';await transport.play();if(operation!==revision){transport.pause();return false;}acceptanceFrom=transport.segs[0].anchorTime;retimeRhythm(true);update();publish();return true;
  }
  function pause(){revision++;account();model?.settleActive?.(audioNow()*1000);transport.pause();if(model&&phase!=='ended'){model.open=false;phase='paused';}publish();}
  async function resume(){
    if(pendingStart)return start(...pendingStart);
    if(!model||!input.port)throw new Error('请先连接 MIDI 输入设备');
    if(input.state.snapshot().notes.some(n=>n.held)){phase='releaseKeys';publish();return false;}
    const operation=++revision;transport.practiceStartAllowed=()=>operation===revision;model.clearKeys();lastClock=null;phase='countIn';await transport.play();if(operation!==revision){transport.pause();return false;}acceptanceFrom=transport.segs[0].anchorTime;retimeRhythm(true);update();publish();return true;
  }
  function skip(){update();if(phase!=='waiting')return;model.skip();transport.releasePracticeGate(nextGate());phase='running';publish();}
  function end(){revision++;transport.practiceStartAllowed=null;account();pendingStart=null;model?.settleActive?.(audioNow()*1000);if(model)archive(false);transport.pause();transport.practiceAudio=null;transport.setPracticeGate(null);transport.opts.sound={...originalSound};silence();phase='ended';publish();}
  return {input,update,startWait:(hand,practiceOptions=null)=>start('wait',hand,'relaxed',false,practiceOptions),startRhythm:(hand,difficulty,practiceOptions=null)=>start('rhythm',hand,difficulty,false,practiceOptions),pause,resume,skip,end,
    get phase(){return phase;},get model(){return model;},get config(){return config;},
    get lastInput(){return lastInput;},
    get round(){return round();},get lastRound(){return lastRound;},
    get lastCompleteRound(){return lastCompleteRound;},
    setSounds({otherHand=otherHandSound,demo=practiceDemoSound}={}){
      otherHandSound=Boolean(otherHand);practiceDemoSound=Boolean(demo);applySounds();
      if(transport.practiceAudio&&transport.state==='playing')transport.setSpeed(transport.speed);
      publish();
    },
    setInputSound(value){inputSound=Boolean(value);if(!inputSound)silence();publish();},
    async dispose(){end();await input.dispose();inputAudio.dispose();accompaniment.dispose();},
  };
}
