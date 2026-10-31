import { scoreSeconds, beatAtSeconds, arpeggioOffset } from './waterfall-model.js';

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
    if (!target) {
      target = { id: `event-${index}`, occurrenceIndex: index, midi: event.midi,
        startBeat: event.start, effectiveBeat, endBeat: Math.min(event.end, to),
        arpIndex, onsetSeconds: scoreSeconds(timeline, event.start) / speed + offset,
        hands: [], sourceIndices: [] };
      merged.set(key, target);
    }
    if (!target.hands.includes(event.hand)) target.hands.push(event.hand);
    target.sourceIndices.push(index);
    target.endBeat = Math.max(target.endBeat, Math.min(event.end, to));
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
  return { targets, groups };
}

export function targetAudioTime(timeline, target, segment) {
  return segment.anchorTime + (scoreSeconds(timeline, target.startBeat) - scoreSeconds(timeline, segment.anchorBeat)) / segment.speed
    + arpeggioOffset(target, segment.speed);
}
