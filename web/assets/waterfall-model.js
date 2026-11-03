const EPS = 1e-7;
export function arpeggioOffset(event, speed) {
  return (event.arpIndex || 0) * .03 / Math.sqrt(speed);
}
const black = midi => [1, 3, 6, 8, 10].includes(midi % 12);

export function keyboardRange(timeline, mode = 'auto') {
  if (mode === 'full') return [21, 108];
  if (mode === '76') return [28, 103];
  if (mode === '61') return [36, 96];
  let lo = Math.max(0, timeline.minMidi - 2);
  let hi = Math.min(127, timeline.maxMidi + 2);
  while (hi - lo < 12) {
    if (lo > 0) lo--;
    if (hi < 127) hi++;
  }
  while (black(lo) && lo > 0) lo--;
  while (black(hi) && hi < 127) hi++;
  return [lo, hi];
}

export function tempoAt(timeline, beat) {
  let bpm = timeline.tempo[0]?.bpm ?? 120;
  for (const tempo of timeline.tempo) {
    if (tempo.beat > beat) break;
    bpm = tempo.bpm;
  }
  return bpm;
}

export function scoreSeconds(timeline, beat) {
  let seconds = 0, previous = 0, bpm = timeline.tempo[0]?.bpm ?? 120;
  for (const point of timeline.tempo) {
    if (point.beat > beat) break;
    seconds += (point.beat - previous) * 60 / bpm;
    previous = point.beat; bpm = point.bpm;
  }
  return seconds + (beat - previous) * 60 / bpm;
}

export function beatAtSeconds(timeline, seconds) {
  let beat = 0, remaining = seconds, bpm = timeline.tempo[0]?.bpm ?? 120;
  for (const point of timeline.tempo) {
    const duration = (point.beat - beat) * 60 / bpm;
    if (remaining < duration) return beat + remaining * bpm / 60;
    remaining -= duration; beat = point.beat; bpm = point.bpm;
  }
  return beat + remaining * bpm / 60;
}

function instanceAt(timeline, beat) {
  return timeline.instances.findLast(instance => instance.start <= beat + EPS);
}

// Distances are quarter beats along the actual future route, not source
// measure numbers. This allows a short loop to appear repeatedly in one view.
export function previewSpans(timeline, frame, horizon = 4) {
  if (frame.phase === 'ended') return [];
  const spans = [];
  let distance = 0, source = frame.position, speed = frame.currentSpeed;
  const gap = (length) => {
    const end = Math.min(horizon, distance + length);
    if (end > distance) spans.push({ kind: 'gap', windowStart: distance, windowEnd: end });
    distance = end;
  };
  gap(frame.waitingSeconds * tempoAt(timeline, source) * speed / 60);
  let boundary = frame.phase === 'loopGap' ? 'loop' : null;
  let fresh = frame.phase === 'loopGap' || frame.phase === 'countIn';
  const loop = frame.loop;
  if (loop && loop.b - loop.a <= EPS) return spans;
  while (distance < horizon - EPS) {
    const end = Math.min(loop?.b ?? timeline.total, source + horizon - distance);
    if (end > source + EPS) {
      spans.push({ kind: 'music', sourceStart: source, sourceEnd: end,
        windowStart: distance, windowEnd: distance + end - source,
        boundary, fresh, speed, entryBeat: fresh ? source : frame.entryBeat });
      distance += end - source;
    }
    if (!loop || distance >= horizon - EPS) break;
    source = loop.a;
    boundary = 'loop'; fresh = true;
    if (frame.loopAccel && frame.accelBase < 1 && speed < 1)
      speed = Math.min(1, Math.round((speed + .05) * 100) / 100);
    if (frame.loopGap) {
      const instance = instanceAt(timeline, source);
      gap(instance ? instance.beats * 4 / instance.beatType : 4);
    }
  }
  return spans;
}

export function projectWindow(timeline, frame, horizon = 4) {
  const spans = previewSpans(timeline, frame, horizon);
  const notes = [], grid = [], boundaries = [];
  for (const [occurrence, span] of spans.entries()) {
    if (span.kind !== 'music') continue;
    const distanceAt = beat => span.windowStart + beat - span.sourceStart;
    if (span.boundary) boundaries.push({ kind: span.boundary, distance: span.windowStart });
    for (const [index, event] of timeline.events.entries()) {
      if (event.start >= span.sourceEnd) break;
      if (event.end <= span.sourceStart || !frame.showHands[event.hand]) continue;
      if (span.entryBeat !== undefined && event.start < span.entryBeat - EPS) continue;
      if (span.fresh && event.start < span.sourceStart - EPS) continue;
      const onsetSeconds = arpeggioOffset(event, span.speed);
      const start = onsetSeconds ? beatAtSeconds(timeline,
        scoreSeconds(timeline, event.start) + onsetSeconds * span.speed) : event.start;
      const end = Math.min(event.end, span.sourceEnd);
      if (start >= end || end <= span.sourceStart) continue;
      notes.push({ id: `${occurrence}:${index}`, midi: event.midi, hand: event.hand, finger: event.finger ?? '',
        startDistance: distanceAt(start), endDistance: distanceAt(end) });
    }
    for (const tick of timeline.ticks) {
      if (tick.beat < span.sourceStart - EPS || tick.beat >= span.sourceEnd - EPS) continue;
      grid.push({ distance: distanceAt(tick.beat), accent: tick.accent });
    }
    timeline.instances.forEach((instance, index) => {
      if (index && instance.measure <= timeline.instances[index - 1].measure &&
          instance.start >= span.sourceStart && instance.start < span.sourceEnd)
        boundaries.push({ kind: 'repeat', distance: distanceAt(instance.start) });
    });
  }
  return { spans, notes, grid, boundaries };
}
