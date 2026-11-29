const glyphs={accurate:'✓',early:'←',late:'→',missed:'○漏',pending:'○',correct:'✓'};
// Render annotations next to existing glyphs; never recolor hand attribution or
// estimate a separate score layout. Both notation renderers expose glyph maps.
export function createScorePracticeFeedback(getRenderer,timeline,getShown){
  const starts=new Map();for(const visual of timeline.visuals){const key=Math.round(visual.start*1e7);if(!starts.has(key))starts.set(key,[]);starts.get(key).push(visual);}
  let owner=null,layer=null;
  return {update(controller,position){
    const renderer=getRenderer();
    if(owner!==renderer){layer?.remove();owner=renderer;layer=document.createElement('div');layer.className='practice-score-marks';renderer.overlay.append(layer);}
    layer.replaceChildren();if(!controller?.model)return;
    const {model,config}=controller,state=model.snapshot(),latest=new Map();
    const instance=timeline.instances.findLast(i=>i.start<=position),system=instance&&renderer.measureSystem[instance.measure];
    for(const target of model.index.targets){
      const res=config.mode==='rhythm'?model.results.get(target.id):null;
      const dyn=config.mode==='rhythm'?res?.dynamics:model.dynamicResults?.get(target.id);
      let kind=config.mode==='wait'?(target.groupId===model.group?.id?(state.correct.includes(target.midi)?'correct':'pending'):(dyn&&dyn.status!=='ok'?'correct':null)):res?.kind;
      const shortHold=Boolean(res?.duration?.status==='short');
      const dynWarn=dyn&&dyn.status!=='ok'?(dyn.status==='too_soft'?'偏轻':'偏重'):'';
      // A new occurrence takes ownership of its original notation even before
      // judgement, clearing annotations from an earlier performed repeat.
      if(config.mode==='rhythm'&&target.startBeat>position)continue;
      for(const visual of starts.get(Math.round(target.startBeat*1e7))||[]){
        const source=renderer.score.notes[visual.noteIndex];
        if(!source||source.midi!==target.midi||Math.abs(visual.start-target.startBeat)>1e-7||!target.hands.includes(visual.hand)||!getShown()[visual.hand])continue;
        if(renderer.measureSystem[source.measure]!==system)continue;
        latest.set(visual.noteIndex,{kind,shortHold,dynWarn,target});
      }
    }
    const origin=layer.getBoundingClientRect(),slots=new Map();
    const scale=Number(renderer.scroller.style.getPropertyValue('--score-fit'))||1;
    for(const [index,{kind,shortHold,dynWarn,target}] of latest){
      if(!kind)continue;let elements=renderer.noteHeads?.get(index)||renderer.digits?.get(index)||[];if(!elements.length&&renderer.noteOfGraphic){for(const [graphic,noteIndex] of renderer.noteOfGraphic)if(noteIndex===index){try{elements=graphic.getNoteheadSVGs()||[];}catch{elements=[];}break;}}
      const rects=elements.map(element=>element.getBoundingClientRect()).filter(rect=>rect.width&&rect.height);let fallback=false;if(!rects.length){const source=renderer.score.notes[index],geom=renderer.geom?.[source.measure];if(geom){let x=geom.noteLeft;for(const point of geom.points)if(point.beat<=source.onset)x=point.x;const key=source.measure+`:`+source.onset,slot=slots.get(key)||0;slots.set(key,slot+1);rects.push({right:origin.left+x+slot*44,top:origin.top+geom.top});fallback=true;}}for(const rect of rects){
        const badge=document.createElement('span');badge.className=`practice-score-badge ${kind}${shortHold?' short-hold':''}${dynWarn?' dyn-warn':''}`;badge.textContent=(glyphs[kind]||'')+(shortHold?'早放':'')+(dynWarn||'');
        if(fallback)badge.textContent+=' '+['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][target.midi%12]+(Math.floor(target.midi/12)-1);
        badge.title=`MIDI ${target.midi} · ${kind}${shortHold?' · 早放':''}${dynWarn?' · '+dynWarn:''}`;badge.dataset.practiceTarget=target.id;
        const fit=fallback?1:scale;
        badge.style.left=`${(rect.right-origin.left)/fit+3}px`;badge.style.top=`${(rect.top-origin.top)/fit-13}px`;layer.append(badge);
      }
    }
  },clear(){layer?.replaceChildren();},destroy(){layer?.remove();}};
}
