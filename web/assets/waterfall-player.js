// Read-only display boundary. The caller supplies the player's audio clock;
// this module never advances the transport or schedules sound.
export function readPlayerFrame(transport, audioNow, showHands) {
  const playing = transport.state === 'playing';
  const segment = playing ? transport.segAt(audioNow) : null;
  const remaining = segment ? Math.max(0, segment.anchorTime - audioNow) : 0;
  const position = transport.position;
  const loop = transport.loop ? { ...transport.loop } : null;
  let phase = playing ? 'playing' : 'paused';
  if (remaining > 0) phase = segment.displayPhase;
  if (!playing && position >= transport.tl.total) phase = 'ended';
  return {
    phase, position, currentSpeed: segment?.speed ?? transport.speed,
    countdown: transport.countdown(), waitingSeconds: remaining,
    showHands: { ...showHands }, loop,
    loopGap: Boolean(transport.opts.loopGap),
    loopAccel: Boolean(transport.opts.loopAccel),
    accelBase: transport.accelBase,
  };
}

export function readKeyboardGeometry(keyboard) {
  return {
    cssWidth: keyboard.cssW, cssHeight: keyboard.cssH,
    lo: keyboard.lo, hi: keyboard.hi,
    keys: new Map([...keyboard.geom].map(([midi, key]) => [midi, { ...key }])),
  };
}

export function readScoreSystem(renderer, measure) {
  const index = renderer.measureSystem[measure];
  const system = renderer.systems[index];
  return system ? { index, top: system.top, bottom: system.bottom,
    measures: [...system.measures] } : null;
}
