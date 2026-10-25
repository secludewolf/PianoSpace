// A voice may cross to the other staff without changing the playing hand.
// Keep the original score for notation; only adjust the timeline input.
export function scoreForPlayback(score) {
  if (score.parts.length !== 1 || (score.parts[0].staves ?? 1) < 2) return score;

  const home = new Map();
  const seen = new Map();
  const ambiguous = new Set();
  for (const note of score.notes) {
    const voice = note.voice;
    if (!voice || (note.staff !== 1 && note.staff !== 2)) continue;
    if (!home.has(voice)) home.set(voice, note.staff);
    const position = `${voice}:${note.measure}:${note.onset}`;
    const previous = seen.get(position);
    if (previous && previous.staff !== note.staff && !previous.chord && !note.chord)
      ambiguous.add(voice);
    else if (!previous) seen.set(position, note);
  }

  let changed = false;
  const notes = score.notes.map((note) => {
    const staff = home.get(note.voice);
    if (ambiguous.has(note.voice) || !staff || staff === note.staff) return note;
    changed = true;
    return { ...note, staff };
  });
  return changed ? { ...score, notes } : score;
}
