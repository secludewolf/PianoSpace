import { classifyDynamic, summarizeDynamics } from './practice-model.js';

export class RhythmPractice {
  constructor(index, difficulty = 'relaxed', options = {}) {
    this.index = index;
    this.difficulty = difficulty;
    this.accurate = difficulty === 'standard' ? 100 : 180;
    this.outer = difficulty === 'standard' ? 300 : 450;
    this.checkDuration = Boolean(options?.checkDuration);
    this.checkDynamics = Boolean(options?.checkDynamics);
    this.checkRest = Boolean(options?.checkRest);
    this.hasDynamicTargets = this.index.targets.some(t => (t.dynamicBand || 'medium') !== 'medium');
    this.minHoldRatio = typeof options?.minHoldRatio === 'number' && Number.isFinite(options.minHoldRatio)
      ? options.minHoldRatio
      : (difficulty === 'standard' ? 0.8 : 0.7);
    this.minDurationBeats = options?.minDurationBeats ?? 1;
    this.restGraceMs = difficulty === 'standard' ? 150 : 220;
    this.restLeadMs = difficulty === 'standard' ? 100 : 180;
    this.times = new Map();
    this.endTimes = new Map();
    this.restTimes = new Map();
    this.results = new Map();
    this.restResults = new Map();
    this.activeHolds = new Map();
    this.physicalHeld = new Set();
    this.extras = [];
    this.last = null;
  }
  setRestTimes(restTimes) {
    for (const [id, range] of restTimes) {
      if (!this.restResults.has(id)) this.restTimes.set(id, range);
    }
  }
  restCoreWindow(rest) {
    const range = this.restTimes.get(rest.id);
    if (!range) return null;
    const coreStart = range.startMs + this.restGraceMs;
    const coreEnd = range.endMs - (rest.trailing ? 0 : this.restLeadMs);
    if (coreEnd <= coreStart) return null;
    return { coreStart, coreEnd };
  }
  setTimes(times) {
    for (const [id, time] of times) {
      if (!this.results.has(id) || this.results.get(id).kind === 'missed') this.times.set(id, time);
    }
  }
  setEndTimes(endTimes) {
    for (const [id, time] of endTimes) {
      const res = this.results.get(id);
      if (!res || !res.duration || res.duration.status === 'holding') this.endTimes.set(id, time);
    }
  }
  bounds(target) {
    const same = this.index.targets.filter(t => t.midi === target.midi && this.times.has(t.id)).sort((a, b) => this.times.get(a.id) - this.times.get(b.id));
    const i = same.findIndex(t => t.id === target.id), time = this.times.get(target.id);
    const next = i + 1 < same.length ? (time + this.times.get(same[i + 1].id)) / 2 : Infinity;
    const previous = i > 0 ? (this.times.get(same[i - 1].id) + time) / 2 : -Infinity;
    return { start: Math.max(time - this.outer, previous), end: Math.min(time + this.outer, next), openEnd: next <= time + this.outer };
  }
  effectiveEndMs(target) {
    const rawEnd = this.endTimes.get(target.id);
    const startMs = this.times.get(target.id);
    if (rawEnd === undefined || startMs === undefined) return null;
    let cap = rawEnd;
    for (const other of this.index.targets) {
      if (other.id === target.id || other.midi !== target.midi || !this.times.has(other.id)) continue;
      const otherStart = this.times.get(other.id);
      if (otherStart > startMs) cap = Math.min(cap, otherStart - 60);
    }
    return Math.max(startMs, cap);
  }
  settleHold(targetId, releaseTimeMs, reachedEnd = false) {
    const res = this.results.get(targetId);
    const target = this.index.targets.find(t => t.id === targetId);
    if (!res?.duration || res.duration.status !== 'holding' || !target) return;
    const startMs = this.times.get(targetId) ?? res.duration.onsetTimeMs;
    const endMs = this.effectiveEndMs(target) ?? startMs;
    const expectedMs = Math.max(1, endMs - startMs);
    const heldMs = reachedEnd ? expectedMs : Math.max(0, releaseTimeMs - res.duration.onsetTimeMs);
    const ratio = Math.min(1, heldMs / expectedMs);
    const status = ratio + 1e-6 >= this.minHoldRatio ? 'held' : 'short';
    res.duration = { ...res.duration, expectedMs, heldMs, ratio, status };
    if (this.activeHolds.get(target.midi)?.targetId === targetId) this.activeHolds.delete(target.midi);
  }
  settleActive(timeMs) {
    for (const hold of [...this.activeHolds.values()]) {
      this.settleHold(hold.targetId, timeMs, false);
    }
  }
  accept(event, timeMs) {
    if (event.type === 'control' && [120, 123].includes(event.controller)) {
      this.physicalHeld.clear();
      return { kind: 'ignored' };
    }
    if (event.type === 'noteOff') {
      this.physicalHeld.delete(event.note);
      if (!this.checkDuration) return { kind: 'ignored' };
      const hold = this.activeHolds.get(event.note);
      if (!hold) return { kind: 'ignored' };
      this.settleHold(hold.targetId, timeMs, false);
      return { kind: 'release', targetId: hold.targetId, note: event.note, duration: this.results.get(hold.targetId)?.duration ?? null };
    }
    if (event.type !== 'noteOn') return { kind: 'ignored' };
    this.physicalHeld.add(event.note);
    if (this.checkRest && Array.isArray(this.index.rests)) {
      for (const rest of this.index.rests) {
        if (this.restResults.has(rest.id)) continue;
        const win = this.restCoreWindow(rest);
        if (win && timeMs >= win.coreStart && timeMs <= win.coreEnd) {
          this.restResults.set(rest.id, { status: 'violated', reason: 'struck_during' });
        }
      }
    }
    if (this.checkDuration && this.activeHolds.has(event.note)) {
      this.settleHold(this.activeHolds.get(event.note).targetId, timeMs, false);
    }
    const target = this.index.targets.find(t => {
      if (t.midi !== event.note || !this.times.has(t.id)) return false;
      const b = this.bounds(t);
      return timeMs >= b.start && (b.openEnd ? timeMs < b.end : timeMs <= b.end);
    });
    if (!target || ['accurate', 'early', 'late'].includes(this.results.get(target.id)?.kind)) {
      this.last = { kind: 'extra', note: event.note, timeMs };
      this.extras.push(this.last);
      return this.last;
    }
    const deltaMs = timeMs - this.times.get(target.id);
    const writtenBeats = target.writtenBeats ?? (target.endBeat - target.startBeat);
    let duration = null;
    if (this.checkDuration && writtenBeats >= this.minDurationBeats && this.endTimes.has(target.id)) {
      const endMs = this.effectiveEndMs(target);
      const expectedMs = Math.max(1, (endMs ?? this.times.get(target.id)) - this.times.get(target.id));
      duration = { status: 'holding', onsetTimeMs: timeMs, expectedMs, heldMs: 0, ratio: 0 };
      this.activeHolds.set(event.note, { targetId: target.id, onsetTimeMs: timeMs });
    }
    const dynamics = this.checkDynamics && this.hasDynamicTargets
      ? classifyDynamic(event.velocity, target.dynamicBand || 'medium', this.difficulty)
      : null;
    this.last = { kind: Math.abs(deltaMs) <= this.accurate ? 'accurate' : deltaMs < 0 ? 'early' : 'late', targetId: target.id, note: event.note, timeMs, deltaMs, duration, dynamics };
    this.results.set(target.id, this.last);
    return this.last;
  }
  advance(timeMs) {
    for (const target of this.index.targets) {
      if (!this.times.has(target.id) || this.results.has(target.id)) continue;
      if (timeMs > this.bounds(target).end) this.results.set(target.id, { kind: 'missed', targetId: target.id });
    }
    if (this.checkDuration) {
      for (const hold of [...this.activeHolds.values()]) {
        const target = this.index.targets.find(t => t.id === hold.targetId);
        if (!target) continue;
        const endMs = this.effectiveEndMs(target);
        if (timeMs === Infinity || (endMs !== null && timeMs >= endMs)) {
          this.settleHold(hold.targetId, endMs ?? timeMs, true);
        }
      }
    }
    if (this.checkRest && Array.isArray(this.index.rests)) {
      for (const rest of this.index.rests) {
        if (this.restResults.has(rest.id)) continue;
        const win = this.restCoreWindow(rest);
        if (!win) continue;
        if (timeMs !== Infinity && timeMs >= win.coreStart && timeMs <= win.coreEnd && this.physicalHeld.size > 0) {
          this.restResults.set(rest.id, { status: 'violated', reason: 'held_through' });
        } else if (timeMs === Infinity || timeMs > win.coreEnd) {
          this.restResults.set(rest.id, { status: 'clean', reason: null });
        }
      }
    }
    return this.snapshot();
  }
  clearKeys() {
    this.physicalHeld.clear();
  }
  snapshot() {
    const counts = { accurate: 0, early: 0, late: 0, missed: 0 };
    let durationChecked = 0, durationHeld = 0, shortHold = 0, durationHolding = 0;
    for (const r of this.results.values()) {
      counts[r.kind]++;
      if (r.duration) {
        durationChecked++;
        if (r.duration.status === 'held') durationHeld++;
        else if (r.duration.status === 'short') shortHold++;
        else if (r.duration.status === 'holding') durationHolding++;
      }
    }
    let restsChecked = 0, restsClean = 0, restViolations = 0;
    for (const rr of this.restResults.values()) {
      restsChecked++;
      if (rr.status === 'clean') restsClean++;
      else if (rr.status === 'violated') restViolations++;
    }
    const dyn = summarizeDynamics([...this.results.values()].map(r => r.dynamics));
    return {
      ...counts,
      matched: counts.accurate + counts.early + counts.late,
      total: this.index.targets.length,
      pending: this.index.targets.length - this.results.size,
      extra: this.extras.length,
      durationChecked,
      durationHeld,
      shortHold,
      durationHolding,
      restsChecked,
      restsClean,
      restViolations,
      ...dyn,
      last: this.last,
    };
  }
}
