// Read-only display boundary. The caller supplies the player's audio clock;
// this module never advances the transport or schedules sound.
export function readPlayerFrame(transport, audioNow, showHands) {
  const playing = transport.state === 'playing';
  const segment = playing ? transport.segAt(audioNow) : transport.pausedDisplaySegment;
  const remaining = segment ? Math.max(0, segment.anchorTime - (playing ? audioNow : transport.pausedDisplayTime)) : 0;
  const position = transport.position;
  const loop = transport.loop ? { ...transport.loop } : null;
  let phase = playing ? 'playing' : 'paused';
  if (playing && remaining > 0) phase = segment.displayPhase;
  if (!playing && position >= transport.tl.total) phase = 'ended';
  return {
    phase, position, currentSpeed: playing ? segment.speed : transport.speed,
    countdown: transport.countdown(), waitingSeconds: remaining,
    showHands: { ...showHands }, loop,
    loopGap: Boolean(transport.opts.loopGap),
    loopAccel: Boolean(transport.opts.loopAccel),
    accelBase: transport.accelBase,
    entryBeat: segment?.entryBeat,
  };
}

export function readKeyboardGeometry(keyboard) {
  return {
    cssWidth: keyboard.cssW, cssHeight: keyboard.cssH,
    lo: keyboard.lo, hi: keyboard.hi,
    keys: new Map([...keyboard.geom].map(([midi, key]) => [midi, { ...key }])),
  };
}

const scoreInk = new WeakMap();

export function readScoreSystem(renderer, measure, includeInk = false) {
  const index = renderer.measureSystem[measure];
  const system = renderer.systems[index];
  if (!system) return null;
  let { top, bottom } = system;
  if (includeInk && renderer.osmd && renderer.host) {
    let layout = scoreInk.get(renderer.systems);
    if (!layout) {
      const systems = renderer.osmd.GraphicSheet.MusicPages.flatMap(page => page.MusicSystems);
      const groups = [...renderer.host.querySelectorAll('svg > .staffline')];
      let offset = 0;
      const rows = systems.map(row => {
        const end = offset + row.StaffLines.length;
        const staff = groups.slice(offset, end);
        offset = end;
        return staff;
      });
      layout = { rows: offset === groups.length && rows.length === renderer.systems.length ? rows : [], bounds: new Map() };
      scoreInk.set(renderer.systems, layout);
    }
    if (!layout.bounds.has(index) && layout.rows[index]?.length) {
      const origin = renderer.content.getBoundingClientRect().top;
      const scale = Number(renderer.scroller?.style.getPropertyValue('--score-fit')) || 1;
      const boxes = layout.rows[index].map(group => group.getBoundingClientRect());
      if (boxes.some(box => box.height > 0)) {
        layout.bounds.set(index, {
          top: Math.min(...boxes.map(box => (box.top - origin) / scale)),
          bottom: Math.max(...boxes.map(box => (box.bottom - origin) / scale)),
        });
      }
    }
    const ink = layout.bounds.get(index);
    if (ink) {
      top = Math.min(top, ink.top);
      bottom = Math.max(bottom, ink.bottom);
    }
  }
  return { index, top, bottom, measures: [...system.measures] };
}
