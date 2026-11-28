// A voice may cross to the other staff without changing the playing hand.
// Keep the original score for notation; only adjust the timeline input.
export function scoreForPlayback(score) {
  if (score.parts.length !== 1 || score.parts[0].staves !== 2) return score;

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

// Both renderers group notes by written staff. Adjust only cross-staff notes
// when a hand is hidden, leaving the original notation layout intact.
export function reconcileCrossStaffDim(renderer, score, visuals, shown) {
  if (score.parts.length !== 1 || score.parts[0].staves !== 2) return;
  const handByNote = new Map(visuals.map((note) => [note.noteIndex, note.hand]));
  if (renderer.digits && renderer.staffGroups) {
    renderer.svg.querySelector('g.jp-cross-staff')?.remove();
    for (const [index, digits] of renderer.digits)
      renderer.digits.set(index, digits.filter((digit) => !digit.closest('g.jp-cross-staff')));
    const top = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    top.setAttribute('class', 'jp-cross-staff');
    top.setAttribute('fill', renderer.staffGroups.get(0)?.getAttribute('fill') ?? '#222');
    for (let index = 0; index < score.notes.length; index++) {
      const note = score.notes[index];
      const hand = handByNote.get(index);
      if (!hand || note.staff === (hand === 'R' ? 1 : 2)) continue;
      for (const digit of [...(renderer.digits.get(index) ?? [])]) {
        digit.style.opacity = shown[hand] ? '' : '.22';
        if (shown[hand] && !shown[note.staff === 1 ? 'R' : 'L']) {
          const copy = digit.cloneNode(true);
          copy.style.opacity = '';
          copy.setAttribute('aria-hidden', 'true');
          top.appendChild(copy);
          renderer.digits.get(index).push(copy);
        }
      }
    }
    renderer.svg.appendChild(top);
    return;
  }
  if (!renderer.noteHeads || !renderer.dimLayer) return;
  const overlay = renderer.overlay.getBoundingClientRect();
  const scale = Number(renderer.scroller?.style?.getPropertyValue('--score-fit')) || 1;
  const windows = [];
  const covers = [];
  score.notes.forEach((note, index) => {
    const hand = handByNote.get(index);
    if (!hand || note.staff === (hand === 'R' ? 1 : 2)) return;
    const path = renderer.noteHeads.get(index)?.[0];
    const group = path?.closest('g.vf-note');
    if (!group) return;
    const box = group.getBoundingClientRect();
    const rect = { x: (box.left - overlay.left) / scale - 2, y: (box.top - overlay.top) / scale - 2,
      w: box.width / scale + 4, h: box.height / scale + 4 };
    if (shown[hand]) windows.push(rect);
    else covers.push(rect);
  });
  if (!windows.length && !covers.length) return;

  const place = (rect) => {
    if (rect.w <= 0 || rect.h <= 0) return;
    const element = document.createElement('div');
    element.className = 'staff-dim';
    element.style.transform = `translate(${rect.x}px, ${rect.y}px)`;
    element.style.width = `${rect.w}px`;
    element.style.height = `${rect.h}px`;
    renderer.dimLayer.appendChild(element);
  };
  for (const dim of [...renderer.dimLayer.querySelectorAll('.staff-dim')]) {
    const box = dim.getBoundingClientRect();
    let pieces = [{ x: (box.left - overlay.left) / scale, y: (box.top - overlay.top) / scale,
      w: box.width / scale, h: box.height / scale }];
    for (const hole of windows) {
      pieces = pieces.flatMap((piece) => {
        const left = Math.max(piece.x, hole.x);
        const top = Math.max(piece.y, hole.y);
        const right = Math.min(piece.x + piece.w, hole.x + hole.w);
        const bottom = Math.min(piece.y + piece.h, hole.y + hole.h);
        if (left >= right || top >= bottom) return [piece];
        return [
          { x: piece.x, y: piece.y, w: piece.w, h: top - piece.y },
          { x: piece.x, y: bottom, w: piece.w, h: piece.y + piece.h - bottom },
          { x: piece.x, y: top, w: left - piece.x, h: bottom - top },
          { x: right, y: top, w: piece.x + piece.w - right, h: bottom - top },
        ];
      });
    }
    dim.remove();
    pieces.forEach(place);
  }
  covers.forEach(place);
}
