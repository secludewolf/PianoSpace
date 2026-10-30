export class RhythmPractice {
  constructor(index,difficulty='relaxed'){
    this.index=index;this.accurate=difficulty==='standard'?100:180;this.outer=difficulty==='standard'?300:450;
    this.times=new Map();this.results=new Map();this.extras=[];this.last=null;
  }
  setTimes(times){for(const [id,time] of times)if(!this.results.has(id)||this.results.get(id).kind==='missed')this.times.set(id,time);}
  bounds(target){
    const same=this.index.targets.filter(t=>t.midi===target.midi&&this.times.has(t.id)).sort((a,b)=>this.times.get(a.id)-this.times.get(b.id));
    const i=same.findIndex(t=>t.id===target.id),time=this.times.get(target.id);
    const next=i+1<same.length?(time+this.times.get(same[i+1].id))/2:Infinity;
    const previous=i>0?(time+this.times.get(same[i-1].id))/2:-Infinity;
    return {start:Math.max(time-this.outer,previous),end:Math.min(time+this.outer,next),openEnd:next<=time+this.outer};
  }
  accept(event,timeMs){
    if(event.type!=='noteOn')return {kind:'ignored'};
    const target=this.index.targets.find(t=>{
      if(t.midi!==event.note||!this.times.has(t.id))return false;
      const b=this.bounds(t);return timeMs>=b.start&&(b.openEnd?timeMs<b.end:timeMs<=b.end);
    });
    if(!target||['accurate','early','late'].includes(this.results.get(target.id)?.kind)){
      this.last={kind:'extra',note:event.note,timeMs};this.extras.push(this.last);return this.last;
    }
    const deltaMs=timeMs-this.times.get(target.id);
    this.last={kind:Math.abs(deltaMs)<=this.accurate?'accurate':deltaMs<0?'early':'late',targetId:target.id,note:event.note,timeMs,deltaMs};
    this.results.set(target.id,this.last);return this.last;
  }
  advance(timeMs){
    for(const target of this.index.targets){if(!this.times.has(target.id)||this.results.has(target.id))continue;
      if(timeMs>this.bounds(target).end)this.results.set(target.id,{kind:'missed',targetId:target.id});
    }
    return this.snapshot();
  }
  clearKeys(){} // Physical state belongs to MidiInput; rhythm scores Note On only.
  snapshot(){
    const counts={accurate:0,early:0,late:0,missed:0};for(const r of this.results.values())counts[r.kind]++;
    return {...counts,matched:counts.accurate+counts.early+counts.late,total:this.index.targets.length,
      pending:this.index.targets.length-this.results.size,extra:this.extras.length,last:this.last};
  }
}
