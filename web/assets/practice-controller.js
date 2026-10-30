import { buildPracticeTargets } from './practice-model.js';
import { WaitPractice } from './practice-wait.js';

// The existing transport owns score/audio time. The caller invokes update from
// its existing RAF; the controller never creates another playback timer.
export function createPracticeController({ transport, timeline, MidiInput, requestAccess,
  inputAudio, accompaniment, audioNow, performanceNow = () => performance.now(), onChange = () => {}, onDevices = () => {} }) {
  let model=null,phase='ready',inputSound=false,config=null;
  const voices=new Map(), originalSound={...transport.opts.sound};
  const publish=()=>onChange({phase,model:model?.snapshot()??null,device:input.port?.name??null,inputSound});
  const silence=()=>{inputAudio.stopAll();voices.clear();};
  function syncSound(state){
    const live=new Set(state.notes.map(n=>`${n.deviceId}:${n.channel}:${n.note}`));
    for(const [key,voice] of voices)if(!live.has(key)){voice.release(audioNow());voices.delete(key);}
  }
  const input=new MidiInput({requestAccess,
    onDevices:ports=>{if(model&&!input.port){pause();phase='disconnected';silence();model.clearKeys();}onDevices(ports);publish();},
    onEvent:event=>{
      if(inputSound&&event.type==='noteOn'){
        const key=`${event.deviceId}:${event.channel}:${event.note}`;
        voices.get(key)?.stop(audioNow());voices.set(key,inputAudio.attack(event.note,audioNow(),event.velocity/127));
      }
      if(model){
        update();const active=phase==='running'||phase==='waiting';
        const eventAudio=audioNow()+(event.timeMs-performanceNow())/1000;
        const openedAt=model.group&&transport.segs.length?transport.timeAt(model.group.effectiveBeat,transport.segAt(audioNow())):Infinity;
        if(!active||eventAudio<openedAt)model.open=false;
        const result=model.accept(event);
        if(active&&result.releaseGate){transport.releasePracticeGate(model.group?.effectiveBeat??null);phase='running';}
      }
      publish();
    },
    onState:state=>{syncSound(state);publish();},
  });
  function update(){
    if(!model||!['running','waiting','countIn'].includes(phase))return;
    if(transport.practiceWaiting){model.advance(model.group?.effectiveBeat??transport.position);phase='waiting';}
    else if(transport.countdown()>0)phase='countIn';
    else if(transport.state==='playing')phase='running';
    else if(transport.position>=timeline.total){phase='ended';silence();}
    else{phase='paused';model.open=false;}
  }
  async function startWait(hand='R'){
    if(!input.port)throw new Error('请先连接 MIDI 输入设备');
    if(input.state.snapshot().notes.some(n=>n.held)){phase='releaseKeys';publish();return false;}
    transport.pause();silence();config={hand};
    model=new WaitPractice(buildPracticeTargets(timeline,{hand,from:transport.position,to:transport.loop?.b??timeline.total,speed:transport.speed}));
    transport.practiceAudio=accompaniment;
    transport.opts.sound={L:hand==='R',R:hand==='L'};
    transport.setPracticeGate(model.group?.effectiveBeat??null);
    phase='countIn';await transport.play();update();publish();return true;
  }
  function pause(){if(model){transport.pause();model.open=false;phase='paused';}publish();}
  async function resume(){
    if(!model||!input.port)throw new Error('请先连接 MIDI 输入设备');
    if(input.state.snapshot().notes.some(n=>n.held)){phase='releaseKeys';publish();return false;}
    model.clearKeys();phase='countIn';await transport.play();update();publish();return true;
  }
  function skip(){update();if(phase!=='waiting')return;model.skip();transport.releasePracticeGate(model.group?.effectiveBeat??null);phase='running';publish();}
  function end(){transport.pause();transport.practiceAudio=null;transport.setPracticeGate(null);transport.opts.sound={...originalSound};silence();phase='ended';publish();}
  return {input,update,startWait,pause,resume,skip,end,
    get phase(){return phase;},get model(){return model;},get config(){return config;},
    setInputSound(value){inputSound=Boolean(value);if(!inputSound)silence();publish();},
    async dispose(){end();await input.dispose();inputAudio.dispose();accompaniment.dispose();},
  };
}
