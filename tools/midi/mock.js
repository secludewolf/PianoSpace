export function createMockAccess() {
  const access = { inputs: new Map(), onstatechange: null };
  access.add = (id = 'mock-1') => {
    const port = { id, name: `模拟琴 ${id}`, state: 'connected', connection: 'closed', onmidimessage: null,
      async open() { this.connection = 'open'; return this; },
      async close() { this.connection = 'closed'; return this; },
      emit(data, timeStamp) { if (this.state === 'connected' && this.connection === 'open') this.onmidimessage?.({ data: Uint8Array.from(data), timeStamp }); },
    };
    access.inputs.set(id, port); access.onstatechange?.({ port }); return port;
  };
  access.remove = id => {
    const port = access.inputs.get(id); if (!port) return;
    port.state = 'disconnected'; access.onstatechange?.({ port }); access.inputs.delete(id); access.onstatechange?.({ port });
  };
  return access;
}
