// Native player controls and practice buttons share one transport. Controller
// operations use the internal proxy so a loop rollover does not prompt the user.
export function bindPracticeControls(transport, getController, { confirmChange, changed, failed }) {
  const original={toggle:transport.toggle,seek:transport.seek,setLoop:transport.setLoop};
  let internal=0;
  const active=()=>getController()?.model&&getController().phase!=='ended';
  const internalTransport=new Proxy(transport,{get(target,key){
    const value=Reflect.get(target,key,target);
    if(typeof value!=='function')return value;
    return (...args)=>{internal++;try{return (original[key]||value).apply(target,args);}finally{internal--;}};
  }});
  transport.toggle=function(){
    const c=getController();
    if(internal||!active())return original.toggle.call(transport);
    if(['running','waiting','countIn','loopGap'].includes(c.phase))c.pause();
    else void c.resume().catch(failed);
  };
  for(const method of ['seek','setLoop'])transport[method]=function(value){
    if(internal||!active())return original[method].call(transport,value);
    const c=getController(),settings={...c.config};c.pause();
    if(!confirmChange())return;
    c.end();original[method].call(transport,value);changed();
    // Leaving a loop shows the last completed lap and pauses for review.
    if(method==='setLoop'&&value===null)return;
    const start=settings.mode==='wait'?c.startWait(settings.hand):c.startRhythm(settings.hand,settings.difficulty);
    void start.catch(failed);
  };
  return {internalTransport,destroy(){Object.assign(transport,original);}};
}
