// MIDI 1.0 messages delivered by Web MIDI (already framed by the browser).
export function parseMessage(data, deviceId, timeMs) {
  const raw = Array.from(data || []);
  const invalid = reason => ({ type: 'invalid', reason, raw, deviceId, timeMs });
  if (!Number.isFinite(timeMs) || !raw.length || raw.some(x => !Number.isInteger(x) || x < 0 || x > 255)) return invalid('invalid bytes or timestamp');
  const status = raw[0], kind = status & 240, channel = (status & 15) + 1;
  if (status < 128 || raw.slice(1).some(x => x > 127)) return invalid('invalid status or data');
  const length = status < 240 ? ([192, 208].includes(kind) ? 2 : 3) : ({ 241: 2, 242: 3, 243: 2, 246: 1, 248: 1, 250: 1, 251: 1, 252: 1, 254: 1, 255: 1 })[status];
  if (length && raw.length !== length) return invalid('invalid message length');
  const base = { deviceId, timeMs, raw, channel };
  if (kind === 144 || kind === 128) return { ...base, type: kind === 128 || raw[2] === 0 ? 'noteOff' : 'noteOn', note: raw[1], velocity: raw[2] };
  if (kind === 176) return { ...base, type: 'control', controller: raw[1], value: raw[2] };
  return { ...base, type: 'ignored' };
}

export class MidiState {
  constructor() { this.clear(); }
  clear() { this.notes = new Map(); this.pedals = new Map(); }
  apply(event) {
    const group = `${event.deviceId}:${event.channel}`, key = `${group}:${event.note}`;
    if (event.type === 'noteOn') this.notes.set(key, { deviceId: event.deviceId, channel: event.channel, note: event.note, velocity: event.velocity, held: true, sustained: false });
    if (event.type === 'noteOff' && this.notes.has(key)) {
      if (this.pedals.get(group)) Object.assign(this.notes.get(key), { held: false, sustained: true });
      else this.notes.delete(key);
    }
    if (event.type !== 'control') return;
    if (event.controller === 64) {
      this.pedals.set(group, event.value >= 64);
      if (event.value < 64) for (const [id, note] of this.notes) if (id.startsWith(`${group}:`) && !note.held) this.notes.delete(id);
    }
    if (event.controller === 120 || event.controller === 123) {
      for (const [id, note] of this.notes) if (id.startsWith(`${group}:`)) {
        if (event.controller === 123 && this.pedals.get(group)) Object.assign(note, { held: false, sustained: true });
        else this.notes.delete(id);
      }
    }
  }
  snapshot() { return { notes: [...this.notes.values()].map(x => ({ ...x })), pedals: Object.fromEntries(this.pedals) }; }
}

export class MidiInput {
  constructor({ requestAccess, onDevices = () => {}, onEvent = () => {}, onState = () => {} }) {
    Object.assign(this, { requestAccess, onDevices, onEvent, onState });
    this.state = new MidiState(); this.port = null; this.access = null; this.selectToken = 0;
  }
  async connect() {
    if (this.access) return this.refresh();
    this.access = await this.requestAccess({ sysex: false });
    this.access.onstatechange = () => this.refresh();
    this.refresh();
  }
  refresh() {
    if (this.port?.state === 'disconnected') void this.close().catch(() => {});
    this.onDevices([...this.access.inputs.values()].map(p => ({ id: p.id, name: p.name || p.id, state: p.state })));
  }
  async select(id) {
    await this.close();
    const token = ++this.selectToken;
    const port = this.access?.inputs.get(id);
    if (!port || port.state !== 'connected') throw new Error('输入设备未连接');
    await port.open();
    if (token !== this.selectToken) { await port.close().catch(() => {}); return; }
    this.port = port;
    port.onmidimessage = message => {
      const event = parseMessage(message.data, port.id, message.timeStamp);
      this.state.apply(event); this.onEvent(event); this.onState(this.state.snapshot());
    };
    this.onState(this.state.snapshot());
  }
  async close() {
    this.selectToken++;
    const port = this.port; this.port = null;
    if (port) port.onmidimessage = null;
    this.state.clear(); this.onState(this.state.snapshot());
    if (port) await port.close();
  }
  async dispose() {
    if (this.access) this.access.onstatechange = null;
    await this.close(); this.access = null;
  }
}

// Sample performance/audio clocks together; re-sample after audio suspend/resume.
// This is a clock conversion, not a measurement of physical key-to-sound latency.
export function toAudioSeconds(timeMs, anchor) {
  return anchor.audioSeconds + (timeMs - anchor.performanceMs) / 1000;
}
