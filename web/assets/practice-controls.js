// Native player controls and practice buttons share one transport. Controller
// operations use the internal proxy so a loop rollover does not prompt the user.
export function bindPracticeControls(transport, getController, { confirmChange, changed, failed, isPractice=()=>Boolean(getController()?.model), startNew }) {
  const original={toggle:transport.toggle,seek:transport.seek,setLoop:transport.setLoop};
  let internal=0;
  const active=()=>isPractice()&&getController()?.model&&getController().phase!=='ended';
  const internalTransport=new Proxy(transport,{get(target,key){
    const value=Reflect.get(target,key,target);
    if(typeof value!=='function')return value;
    return (...args)=>{internal++;try{return (original[key]||value).apply(target,args);}finally{internal--;}};
  }});
  transport.toggle=function(){
    const c=getController();
    if(internal||!isPractice())return original.toggle.call(transport);
    if(!c?.model||c.phase==='ended')return startNew?startNew():original.toggle.call(transport);
    if(['running','waiting','countIn','loopGap'].includes(c.phase))c.pause();
    else void c.resume().catch(failed);
  };
  for(const method of ['seek','setLoop'])transport[method]=function(value){
    if(internal||!active())return original[method].call(transport,value);
    const c=getController(),settings={...c.config};c.pause();
    if(!confirmChange())return false;
    c.end();original[method].call(transport,value);changed();
    // Leaving a loop shows the last completed lap and pauses for review.
    if(method==='setLoop'&&value===null)return true;
    if(method==='setLoop')original.seek.call(transport,value.a);
    const start=settings.mode==='wait'?c.startWait(settings.hand):c.startRhythm(settings.hand,settings.difficulty);
    void start.catch(failed);
    // true tells the original range picker that the practice controller already
    // positioned/started the new round; it must not perform another seek.
    return true;
  };
  return {internalTransport,destroy(){Object.assign(transport,original);}};
}
