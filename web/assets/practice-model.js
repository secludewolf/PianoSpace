import { scoreSeconds, beatAtSeconds, arpeggioOffset } from './waterfall-model.js';

export function dynamicBandForVelocity(vel) {
  const v = typeof vel === 'number' && Number.isFinite(vel) ? vel : 0.65;
  if (v < 0.45) return 'soft';
  if (v > 0.72) return 'loud';
  return 'medium';
}

export function classifyDynamic(midiVelocity, band = 'medium', difficulty = 'relaxed') {
  const v = typeof midiVelocity === 'number' && Number.isFinite(midiVelocity) ? midiVelocity : 64;
  const ranges = difficulty === 'standard'
    ? { soft: [1, 56], medium: [48, 90], loud: [82, 127] }
    : { soft: [1, 62], medium: [42, 96], loud: [74, 127] };
  const [min, max] = ranges[band] || ranges.medium;
  const status = v < min ? 'too_soft' : v > max ? 'too_loud' : 'ok';
  return { status, band, actualVelocity: v, min, max };
}

export function summarizeDynamics(entries) {
  let dynamicsChecked = 0, dynamicsMatched = 0, dynamicsErrors = 0;
  let softSum = 0, softCount = 0, loudSum = 0, loudCount = 0;
  const velocities = [];
  for (const d of entries) {
    if (!d) continue;
    dynamicsChecked++;
    if (d.status === 'ok') dynamicsMatched++;
    else dynamicsErrors++;
    velocities.push(d.actualVelocity);
    if (d.band === 'soft') { softSum += d.actualVelocity; softCount++; }
    else if (d.band === 'loud') { loudSum += d.actualVelocity; loudCount++; }
  }
  const avgSoftVelocity = softCount ? Math.round(softSum / softCount) : null;
  const avgLoudVelocity = loudCount ? Math.round(loudSum / loudCount) : null;
  const dynamicContrast = (avgSoftVelocity !== null && avgLoudVelocity !== null)
    ? avgLoudVelocity - avgSoftVelocity
    : null;
  const flatVelocityDetected = velocities.length >= 3 && velocities.every(v => v === velocities[0]);
  return { dynamicsChecked, dynamicsMatched, dynamicsErrors, avgSoftVelocity, avgLoudVelocity, dynamicContrast, flatVelocityDetected };
}

// Consume the existing hand-corrected, repeat-expanded, tie-merged timeline.
// Times are score seconds unless explicitly named audio/onsetSeconds.
export function buildPracticeTargets(timeline, { hand = 'R', from = 0, to = timeline.total, speed = 1 } = {}) {
  const merged = new Map();
  timeline.events.forEach((event, index) => {
    if (hand !== 'both' && event.hand !== hand) return;
    if (event.start < from || event.start >= to) return;
    const arpIndex = event.arpIndex || 0;
    const offset = arpeggioOffset(event, speed);
    const effectiveBeat = beatAtSeconds(timeline, scoreSeconds(timeline, event.start) + offset * speed);
    if (effectiveBeat >= to) return;
    const key = `${event.start}:${arpIndex}:${event.midi}`;
    let target = merged.get(key);
    const vel = typeof event.velocity === 'number' && Number.isFinite(event.velocity) ? event.velocity : 0.65;
    if (!target) {
      target = { id: `event-${index}`, occurrenceIndex: index, midi: event.midi,
        startBeat: event.start, effectiveBeat, endBeat: Math.min(event.end, to),
        writtenBeats: Math.min(event.end, to) - event.start,
        velocity: vel, dynamicBand: dynamicBandForVelocity(vel),
        arpIndex, onsetSeconds: scoreSeconds(timeline, event.start) / speed + offset,
        hands: [], sourceIndices: [] };
      merged.set(key, target);
    }
    if (!target.hands.includes(event.hand)) target.hands.push(event.hand);
    target.sourceIndices.push(index);
    target.endBeat = Math.max(target.endBeat, Math.min(event.end, to));
    target.writtenBeats = target.endBeat - target.startBeat;
    target.velocity = Math.max(target.velocity, vel);
    target.dynamicBand = dynamicBandForVelocity(target.velocity);
  });
  const targets = [...merged.values()].sort((a,b) => a.onsetSeconds-b.onsetSeconds || a.midi-b.midi || a.occurrenceIndex-b.occurrenceIndex);
  const groups = [];
  for (const target of targets) {
    let group = groups.at(-1);
    if (!group || Math.abs(group.onsetSeconds-target.onsetSeconds) > 1e-9) {
      group = { id: `group-${target.id}`, onsetSeconds: target.onsetSeconds,
        effectiveBeat: target.effectiveBeat, targetIds: [] };
      groups.push(group);
    }
    target.groupId = group.id; group.targetIds.push(target.id);
  }
  const rests = extractPracticeRests(targets, to);
  return { targets, groups, rests };
}

export function targetAudioTime(timeline, target, segment) {
  return segment.anchorTime + (scoreSeconds(timeline, target.startBeat) - scoreSeconds(timeline, segment.anchorBeat)) / segment.speed
    + arpeggioOffset(target, segment.speed);
}

export function targetEndAudioTime(timeline, target, segment) {
  return segment.anchorTime + (scoreSeconds(timeline, target.endBeat) - scoreSeconds(timeline, segment.anchorBeat)) / segment.speed
    + arpeggioOffset(target, segment.speed);
}

export function extractPracticeRests(targets, to, minRestBeats = 1) {
  if (!targets.length) return [];
  const intervals = targets
    .map(t => [t.startBeat, t.endBeat])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [];
  for (const [s, e] of intervals) {
    const prev = merged.at(-1);
    if (!prev || s > prev[1] + 1e-6) merged.push([s, e]);
    else prev[1] = Math.max(prev[1], e);
  }
  const rests = [];
  for (let i = 0; i < merged.length - 1; i++) {
    const startBeat = merged[i][1], endBeat = merged[i + 1][0];
    if (endBeat - startBeat + 1e-6 >= minRestBeats) {
      rests.push({ id: `rest-${rests.length}`, startBeat, endBeat, writtenBeats: endBeat - startBeat, trailing: false });
    }
  }
  const lastEnd = merged.at(-1)[1];
  if (typeof to === 'number' && to - lastEnd + 1e-6 >= minRestBeats) {
    rests.push({ id: `rest-${rests.length}`, startBeat: lastEnd, endBeat: to, writtenBeats: to - lastEnd, trailing: true });
  }
  return rests;
}

export function beatAudioTime(timeline, beat, segment) {
  return segment.anchorTime + (scoreSeconds(timeline, beat) - scoreSeconds(timeline, segment.anchorBeat)) / segment.speed;
}
