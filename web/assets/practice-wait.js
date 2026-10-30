// MIDI physical keys, not sustained sound, satisfy a waiting target.
export class WaitPractice {
  constructor(index) {
    this.index=index;this.cursor=0;this.keys=new Map();this.qualified=new Set();
    this.open=false;this.completed=0;this.skipped=0;this.wrongCount=0;
  }
  get group(){return this.index.groups[this.cursor]||null;}
  get targets(){return this.group?this.index.targets.filter(t=>t.groupId===this.group.id):[];}
  get held(){return new Set(this.keys.values());}
  advance(beat){if(this.group&&beat>=this.group.effectiveBeat)this.open=true;return this.snapshot();}
  accept(event){
    const id=`${event.deviceId}:${event.channel}:${event.note}`,before=this.held;
    if(event.type==='noteOff')this.keys.delete(id);
    if(event.type==='noteOn')this.keys.set(id,event.note);
    if(event.type==='control'&&[120,123].includes(event.controller)){
      const prefix=`${event.deviceId}:${event.channel}:`;for(const key of this.keys.keys())if(key.startsWith(prefix))this.keys.delete(key);
    }
    const held=this.held;for(const note of this.qualified)if(!held.has(note))this.qualified.delete(note);
    if(!this.open)return this.snapshot();
    if(event.type==='noteOn'&&!before.has(event.note)){
      if(this.targets.some(t=>t.midi===event.note))this.qualified.add(event.note);
      else if(!this.allowed.has(event.note))this.wrongCount++;
    }
    const state=this.snapshot();
    if(state.remaining.length===0&&state.wrong.length===0){
      const completedGroup=this.group.id;this.completed++;this.cursor++;this.open=false;this.qualified.clear();
      return {...this.snapshot(),releaseGate:true,completedGroup};
    }
    return state;
  }
  get allowed(){
    const beat=this.group?.effectiveBeat??Infinity;
    return new Set(this.index.targets.filter(t=>t.groupId===this.group?.id||(t.effectiveBeat<beat&&t.endBeat>beat)).map(t=>t.midi));
  }
  skip(){if(!this.open)return this.snapshot();this.skipped++;this.cursor++;this.open=false;this.qualified.clear();return {...this.snapshot(),releaseGate:true};}
  clearKeys(){this.keys.clear();this.qualified.clear();}
  snapshot(){
    const held=this.held,targets=this.targets;
    return {groupId:this.group?.id??null,waiting:this.open,ended:!this.group,
      correct:targets.filter(t=>held.has(t.midi)&&this.qualified.has(t.midi)).map(t=>t.midi),
      remaining:targets.filter(t=>!held.has(t.midi)||!this.qualified.has(t.midi)).map(t=>t.midi),
      wrong:[...held].filter(n=>!this.allowed.has(n)),completed:this.completed,skipped:this.skipped,wrongCount:this.wrongCount};
  }
}
