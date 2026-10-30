// Separate banks own accompaniment and physical MIDI input. Buffer sources are
// cancellable individually; no global sampler replacement or minimum note length.
export function createPracticeVoices(context, buffers, volume = 1) {
  const output = context.createGain(); output.gain.value = volume; output.connect(context.destination);
  const active = new Set();
  function attack(midi, when = context.currentTime, velocity = 1) {
    const pitch = [...buffers.keys()].reduce((best,n) => Math.abs(n-midi)<Math.abs(best-midi)?n:best);
    const source=context.createBufferSource(), gain=context.createGain();
    source.buffer=buffers.get(pitch);source.playbackRate.value=2**((midi-pitch)/12);
    gain.gain.setValueAtTime(Math.max(0,Math.min(1,velocity)),when);
    source.connect(gain);gain.connect(output);
    const voice={midi,start:when,end:Infinity,
      stop(at=context.currentTime){voice.end=Math.min(voice.end,at);source.stop(voice.end);},
      release(at=context.currentTime,tail=.04){gain.gain.cancelScheduledValues(at);gain.gain.setValueAtTime(Math.max(0,Math.min(1,velocity)),at);gain.gain.linearRampToValueAtTime(0,at+tail);voice.stop(at+tail);},
    };
    source.onended=()=>{active.delete(voice);source.disconnect();gain.disconnect();};
    active.add(voice);source.start(when);return voice;
  }
  return {attack,
    schedule(midi,when,duration,velocity){const voice=attack(midi,when,velocity);voice.stop(when+Math.max(0,duration));return voice;},
    stopAll(at=context.currentTime){for(const voice of active)voice.stop(at);},
    get activeCount(){return [...active].filter(voice=>voice.end>context.currentTime).length;},
    dispose(){this.stopAll();output.disconnect();},
  };
}
