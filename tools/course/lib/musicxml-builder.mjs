// Programmatic MusicXML 3.1 builder & musicality linter for PianoSpace v2 courses.
// Enforces all empirically verified engine rules:
// - Explicit <alter> + minimal accurate <accidental> per key signature & measure state
// - Exact measure beat-sum check (with explicit pickup measure support)
// - 61-key MIDI range C2–C7 (36–96) enforcement by default
// - Automatic <staves>2</staves> grand staff with upper-staff whole rest for LH-only scores
// - Automatic 6/8 compound-time <sound tempo> conversion (dottedQuarterBpm * 1.5)
// - Rejects bare <grace/> in practice scores (use explicit written-out 16th-note ornaments)
// - XML entity escaping and capability readiness audits (dynamics / rest / duration)

const STEP_SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

// Duration tokens in quarter-beat units (beats) + written MusicXML <type>/<dot/>
const DUR_MAP = {
  w: { beats: 4, type: 'whole', dots: 0 },
  'h.': { beats: 3, type: 'half', dots: 1 },
  h: { beats: 2, type: 'half', dots: 0 },
  'q.': { beats: 1.5, type: 'quarter', dots: 1 },
  q: { beats: 1, type: 'quarter', dots: 0 },
  'e.': { beats: 0.75, type: 'eighth', dots: 1 },
  e: { beats: 0.5, type: 'eighth', dots: 0 },
  s: { beats: 0.25, type: '16th', dots: 0 },
};

const DYNAMICS_BAND = {
  pp: 'soft', p: 'soft',
  mp: 'medium', mf: 'medium',
  f: 'loud', ff: 'loud',
};

export const KEYBOARD_61_MIN_MIDI = 36; // C2
export const KEYBOARD_61_MAX_MIDI = 96; // C7

export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function keySignatureAlters(fifths = 0) {
  const map = { C: 0, D: 0, E: 0, F: 0, G: 0, A: 0, B: 0 };
  if (fifths > 0) {
    for (let i = 0; i < Math.min(7, fifths); i++) map[SHARP_ORDER[i]] = 1;
  } else if (fifths < 0) {
    for (let i = 0; i < Math.min(7, -fifths); i++) map[FLAT_ORDER[i]] = -1;
  }
  return map;
}

export function parsePitch(raw) {
  const m = /^([A-Ga-g])(#|♯|b|♭)?(-?\d)$/.exec(String(raw || '').trim());
  if (!m) throw new Error(`无效音高记号：${raw}`);
  const step = m[1].toUpperCase();
  const alter = (m[2] === '#' || m[2] === '♯') ? 1 : (m[2] === 'b' || m[2] === '♭') ? -1 : 0;
  const octave = Number(m[3]);
  const midi = (octave + 1) * 12 + STEP_SEMITONES[step] + alter;
  return { step, alter, octave, midi, key: `${step}${octave}` };
}

function accidentalName(alter) {
  if (alter === 1) return 'sharp';
  if (alter === -1) return 'flat';
  return 'natural';
}

// Parse compact DSL token string or object into normalized event item(s):
// Examples:
//   "C4:q"  "F#4:q(3)"  "[C3,E3,G3]:h(5,3,1)"  "E4:h~"  "R:q"  "C4:q."
//   "t3(C4,E4,G4):q"  (1-beat eighth-note triplet)
//   "t3(C4,E4,G4):h"  (2-beat quarter-note triplet)
export function parseDslToken(token) {
  if (typeof token === 'object' && token !== null) {
    if (token.grace && !token.allowGrace) {
      throw new Error('跟弹谱禁止使用裸 <grace/>（会与主音合进同一齐按目标组），请改用显式十六分音符展开记谱');
    }
    if (token.tuplet) return expandTupletObject(token);
    if (token.rest) {
      const d = DUR_MAP[token.dur || 'q'];
      if (!d) throw new Error(`无效休止时值：${token.dur}`);
      return [{ kind: 'rest', beats: d.beats, type: d.type, dots: d.dots, measureRest: Boolean(token.measureRest) }];
    }
    const pitches = Array.isArray(token.chord)
      ? token.chord.map(parsePitch)
      : [parsePitch(token.pitch)];
    const d = DUR_MAP[token.dur || 'q'];
    if (!d) throw new Error(`无效音符时值：${token.dur}`);
    const fingerings = Array.isArray(token.fingering)
      ? token.fingering
      : (token.fingering !== undefined ? [token.fingering] : []);
    return [{
      kind: 'note',
      pitches,
      beats: d.beats,
      type: d.type,
      dots: d.dots,
      fingerings,
      tieStart: Boolean(token.tieStart || token.tie === 'start' || token.tie === 'both'),
      tieStop: Boolean(token.tieStop || token.tie === 'stop' || token.tie === 'both'),
      staccato: Boolean(token.staccato),
      slurStart: Boolean(token.slurStart || token.slur === 'start'),
      slurStop: Boolean(token.slurStop || token.slur === 'stop'),
      arpeggiate: Boolean(token.arpeggiate),
      harmony: token.harmony || null,
      dynamics: token.dynamics || null,
      wedge: token.wedge || null,
      pedal: token.pedal || null,
    }];
  }

  const raw = String(token || '').trim();
  if (!raw) return [];

  // Triplet DSL: t3(C4,E4,G4):q or t3(C4(1),E4(3),G4(5)):q or t3(C4,E4,G4):h
  const tripMatch = /^t3\((.+)\)(?::(q|h))?$/.exec(raw);
  if (tripMatch) {
    const span = tripMatch[2] || 'q';
    const noteSpecs = tripMatch[1].split(',').map(s => s.trim()).filter(Boolean);
    if (noteSpecs.length !== 3) throw new Error(`三连音必须包含 3 个音：${raw}`);
    return expandTupletObject({ tuplet: noteSpecs, span });
  }

  // Standard note/chord/rest token:
  //   (R | Pitch | [Pitch,Pitch,...]) : dur [(fingerings)] [~] [!]
  let restStr = raw;

  let staccato = false;
  if (restStr.endsWith('!')) {
    staccato = true;
    restStr = restStr.slice(0, -1);
  }
  let tieStart = false;
  if (restStr.endsWith('~')) {
    tieStart = true;
    restStr = restStr.slice(0, -1);
  }
  let fingerings = [];
  const fMatch = /\(([1-5](?:,[1-5])*)\)$/.exec(restStr);
  if (fMatch) {
    fingerings = fMatch[1].split(',').map(Number);
    restStr = restStr.slice(0, fMatch.index);
  }

  const colonIdx = restStr.lastIndexOf(':');
  if (colonIdx < 1) throw new Error(`音符 DSL 缺少时值（如 C4:q）：${raw}`);
  const head = restStr.slice(0, colonIdx).trim();
  const durKey = restStr.slice(colonIdx + 1).trim();
  const d = DUR_MAP[durKey];
  if (!d) throw new Error(`不支持的时值代码 "${durKey}"（位于 ${raw}）`);

  if (head === 'R' || head === 'r') {
    return [{ kind: 'rest', beats: d.beats, type: d.type, dots: d.dots, measureRest: false }];
  }

  let pitches;
  if (head.startsWith('[') && head.endsWith(']')) {
    pitches = head.slice(1, -1).split(',').map(s => parsePitch(s.trim()));
    if (!pitches.length) throw new Error(`空和弦：${raw}`);
  } else {
    pitches = [parsePitch(head)];
  }
  return [{
    kind: 'note',
    pitches,
    beats: d.beats,
    type: d.type,
    dots: d.dots,
    fingerings,
    tieStart,
    tieStop: false,
    staccato,
    slurStart: false,
    slurStop: false,
    arpeggiate: false,
    harmony: null,
    dynamics: null,
    wedge: null,
    pedal: null,
  }];
}

function expandTupletObject({ tuplet, span = 'q' }) {
  const totalBeats = span === 'h' ? 2 : 1;
  const noteType = span === 'h' ? 'quarter' : 'eighth';
  const eachBeats = totalBeats / 3;
  return tuplet.map((item, idx) => {
    let raw = typeof item === 'string' ? item.trim() : item;
    let fingerings = [];
    if (typeof raw === 'string') {
      const fm = /\(([1-5])\)$/.exec(raw);
      if (fm) {
        fingerings = [Number(fm[1])];
        raw = raw.slice(0, fm.index);
      }
    }
    const isRest = raw === 'R' || raw === 'r' || (typeof raw === 'object' && raw?.rest);
    if (isRest) {
      return {
        kind: 'rest',
        beats: eachBeats,
        type: noteType,
        dots: 0,
        tuplet: { actual: 3, normal: 2, edge: idx === 0 ? 'start' : idx === 2 ? 'stop' : 'mid' },
      };
    }
    const pitches = typeof raw === 'string'
      ? [parsePitch(raw)]
      : Array.isArray(raw.chord) ? raw.chord.map(parsePitch) : [parsePitch(raw.pitch)];
    return {
      kind: 'note',
      pitches,
      beats: eachBeats,
      type: noteType,
      dots: 0,
      fingerings: typeof raw === 'object' && raw.fingering ? [raw.fingering] : fingerings,
      tieStart: false,
      tieStop: false,
      staccato: false,
      slurStart: false,
      slurStop: false,
      arpeggiate: false,
      harmony: null,
      dynamics: null,
      wedge: null,
      pedal: null,
      tuplet: { actual: 3, normal: 2, edge: idx === 0 ? 'start' : idx === 2 ? 'stop' : 'mid' },
    };
  });
}

export function parseVoiceLine(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input.flatMap(parseDslToken);
  if (typeof input === 'string') {
    const tokens = [];
    let buf = '';
    let depth = 0;
    for (const ch of input.trim()) {
      if (ch === '[' || ch === '(') depth++;
      else if (ch === ']' || ch === ')') depth = Math.max(0, depth - 1);
      if (/\s/.test(ch) && depth === 0) {
        if (buf) { tokens.push(buf); buf = ''; }
      } else {
        buf += ch;
      }
    }
    if (buf) tokens.push(buf);
    return tokens.flatMap(parseDslToken);
  }
  throw new Error('声部输入必须是字符串或音符数组');
}

export function buildHarmonyXml(symbol) {
  const m = /^([A-G])(#|♯|b|♭)?(maj7|m7|dim7|m|7|dim|aug|sus4|sus2)?(?:\/([A-G])(#|♯|b|♭)?)?$/.exec(String(symbol || '').trim());
  if (!m) throw new Error(`无效和弦符号：${symbol}`);
  const [, rootStep, rootAcc, quality = '', bassStep, bassAcc] = m;
  const rootAlter = (rootAcc === '#' || rootAcc === '♯') ? 1 : (rootAcc === 'b' || rootAcc === '♭') ? -1 : 0;
  const kindMap = {
    '': { kind: 'major', text: '' },
    m: { kind: 'minor', text: 'm' },
    '7': { kind: 'dominant', text: '7' },
    maj7: { kind: 'major-seventh', text: 'maj7' },
    m7: { kind: 'minor-seventh', text: 'm7' },
    dim: { kind: 'diminished', text: 'dim' },
    dim7: { kind: 'diminished-seventh', text: 'dim7' },
    aug: { kind: 'augmented', text: 'aug' },
    sus4: { kind: 'suspended-fourth', text: 'sus4' },
    sus2: { kind: 'suspended-second', text: 'sus2' },
  };
  const k = kindMap[quality];
  let xml = `<harmony><root><root-step>${rootStep}</root-step>${rootAlter ? `<root-alter>${rootAlter}</root-alter>` : ''}</root>`;
  xml += `<kind text="${escapeXml(k.text)}">${k.kind}</kind>`;
  if (bassStep) {
    const bassAlter = (bassAcc === '#' || bassAcc === '♯') ? 1 : (bassAcc === 'b' || bassAcc === '♭') ? -1 : 0;
    xml += `<bass><bass-step>${bassStep}</bass-step>${bassAlter ? `<bass-alter>${bassAlter}</bass-alter>` : ''}</bass>`;
  }
  xml += '</harmony>';
  return xml;
}

function chooseDivisions(allEvents) {
  let hasTriplet = false;
  let has16th = false;
  let has8th = false;
  for (const ev of allEvents) {
    if (ev.tuplet) hasTriplet = true;
    else if (ev.beats === 0.25 || ev.beats === 0.75) has16th = true;
    else if (ev.beats === 0.5 || ev.beats === 1.5) has8th = true;
  }
  if (hasTriplet && has16th) return 12;
  if (hasTriplet) return 6;
  if (has16th) return 4;
  if (has8th) return 2;
  return 1;
}

function parseTimeSig(time) {
  if (typeof time === 'string') {
    const m = /^(\d+)\/(\d+)$/.exec(time.trim());
    if (!m) throw new Error(`无效拍号：${time}`);
    return { beats: Number(m[1]), beatType: Number(m[2]) };
  }
  if (time && Number.isInteger(time.beats) && Number.isInteger(time.beatType)) {
    return { beats: time.beats, beatType: time.beatType };
  }
  return { beats: 4, beatType: 4 };
}

function barQuarterBeats({ beats, beatType }) {
  return beats * (4 / beatType);
}

/**
 * Build a validated MusicXML 3.1 score string from a declarative measure-by-measure spec.
 *
 * @param {object} spec
 * @param {string} spec.title
 * @param {string} [spec.composer]
 * @param {number} [spec.keyFifths=0]         -7..+7
 * @param {string|{beats:number,beatType:number}} [spec.time='4/4']
 * @param {number} [spec.bpm=80]              Quarter BPM (or dotted-quarter BPM when 6/8 + dottedQuarterBpm)
 * @param {number} [spec.dottedQuarterBpm]    Explicit dotted-quarter BPM for 6/8 (auto-converts sound tempo x1.5)
 * @param {1|2} [spec.staves]                 Auto-detected: 2 if any measure uses lh or lhOnly=true
 * @param {boolean} [spec.lhOnly=false]       Force grand staff with silent RH staff=1 so score-hands maps to "L"
 * @param {boolean} [spec.allowExtendedRange=false]
 * @param {string[]} [spec.auditCapabilities] Optional ['practice.dynamics','practice.rest','practice.duration']
 * @param {Array<object>} spec.measures
 *   Each measure: { rh, lh, keyFifths?, time?, bpm?, pickup?, dynamics?, wedge?,
 *                   repeatStart?, repeatEnd?, ending?, harmonies?: [{beat, symbol}], pedal?: [{beat, type}] }
 */
export function buildMusicXml(spec) {
  if (!spec || !spec.title) throw new Error('spec.title 必填');
  if (!Array.isArray(spec.measures) || !spec.measures.length) throw new Error('spec.measures 必须为非空数组');

  const lhOnly = Boolean(spec.lhOnly);
  const usesLh = lhOnly || spec.measures.some(m => m.lh && (Array.isArray(m.lh) ? m.lh.length : String(m.lh).trim().length));
  const staves = spec.staves === 2 || usesLh ? 2 : 1;
  const initTime = parseTimeSig(spec.time || '4/4');
  const initKey = Number.isInteger(spec.keyFifths) ? spec.keyFifths : 0;
  const minMidi = spec.allowExtendedRange ? 21 : KEYBOARD_61_MIN_MIDI;
  const maxMidi = spec.allowExtendedRange ? 108 : KEYBOARD_61_MAX_MIDI;

  // First pass: parse all measure voices & resolve cross-event tieStop links
  const parsedMeasures = [];
  const allEvents = [];
  const pendingTies = { 1: new Set(), 2: new Set() };
  let activeTime = initTime;
  let activeKey = initKey;

  for (let i = 0; i < spec.measures.length; i++) {
    const m = spec.measures[i];
    if (m.time) activeTime = parseTimeSig(m.time);
    if (Number.isInteger(m.keyFifths)) activeKey = m.keyFifths;

    const expectedBeats = barQuarterBeats(activeTime);
    const rhEvents = lhOnly ? [] : parseVoiceLine(m.rh);
    const lhEvents = staves === 2 ? parseVoiceLine(m.lh) : [];

    // Attach pending ties from previous note/measure
    for (const [staffNum, list] of [[1, rhEvents], [2, lhEvents]]) {
      for (const ev of list) {
        if (ev.kind === 'note') {
          for (const p of ev.pitches) {
            if (p.midi < minMidi || p.midi > maxMidi) {
              throw new Error(`第 ${i + 1} 小节音高 ${p.step}${p.alter === 1 ? '#' : p.alter === -1 ? 'b' : ''}${p.octave} (MIDI ${p.midi}) 超出 61 键允许范围 C2–C7 (${minMidi}–${maxMidi})`);
            }
            if (pendingTies[staffNum].has(p.midi)) {
              ev.tieStop = true;
              pendingTies[staffNum].delete(p.midi);
            }
            if (ev.tieStart) pendingTies[staffNum].add(p.midi);
          }
        } else {
          pendingTies[staffNum].clear();
        }
        allEvents.push(ev);
      }
    }

    // Validate measure beat sums
    const isPickup = Boolean(m.pickup && i === 0);
    const isLast = i === spec.measures.length - 1;
    const hasPickupInScore = Boolean(spec.measures[0]?.pickup);
    const rhSum = rhEvents.reduce((s, e) => s + e.beats, 0);
    const lhSum = lhEvents.reduce((s, e) => s + e.beats, 0);

    const checkSum = (sum, label) => {
      if (isPickup) {
        if (sum <= 1e-6 || sum >= expectedBeats - 1e-6) {
          throw new Error(`弱起第 1 小节 ${label} 拍数 ${sum} 必须严格小于整小节拍数 ${expectedBeats}`);
        }
      } else if (isLast && hasPickupInScore) {
        const pickupBeats = (parsedMeasures[0]?.barBeats ?? 0);
        const complement = expectedBeats - pickupBeats;
        if (Math.abs(sum - complement) > 1e-4 && Math.abs(sum - expectedBeats) > 1e-4) {
          throw new Error(`含弱起的末小节 ${label} 拍数 ${sum} 应等于互补拍数 ${complement} 或完整小节 ${expectedBeats}`);
        }
      } else if (Math.abs(sum - expectedBeats) > 1e-4) {
        throw new Error(`第 ${i + 1} 小节 ${label} 拍数之和为 ${sum}，与拍号 ${activeTime.beats}/${activeTime.beatType}（${expectedBeats} 四分拍）不符`);
      }
    };

    if (!lhOnly && (staves === 1 || rhEvents.length > 0 || lhEvents.length === 0)) checkSum(rhSum, 'RH');
    if (staves === 2 && lhEvents.length) checkSum(lhSum, 'LH');
    if (staves === 2 && !lhOnly && rhEvents.length && lhEvents.length && Math.abs(rhSum - lhSum) > 1e-4) {
      throw new Error(`第 ${i + 1} 小节 RH (${rhSum}) 与 LH (${lhSum}) 总拍数不一致`);
    }

    const barBeats = lhOnly ? lhSum : (rhSum || lhSum || expectedBeats);
    parsedMeasures.push({
      raw: m,
      index: i,
      time: { ...activeTime },
      keyFifths: activeKey,
      isPickup,
      barBeats,
      rhEvents,
      lhEvents,
    });
  }

  // Capability readiness audit (optional)
  const caps = Array.isArray(spec.auditCapabilities) ? spec.auditCapabilities : [];
  if (caps.length) runCapabilityAudit(parsedMeasures, caps, staves, lhOnly);

  const divisions = chooseDivisions(allEvents);
  const toDiv = beats => {
    const v = Math.round(beats * divisions);
    if (Math.abs(v - beats * divisions) > 1e-4) {
      throw new Error(`无法用 divisions=${divisions} 精确表示时值 ${beats}`);
    }
    return v;
  };

  // Tempo metadata
  const isCompound68 = initTime.beats === 6 && initTime.beatType === 8;
  const displayBpm = isCompound68 && spec.dottedQuarterBpm ? spec.dottedQuarterBpm : (spec.bpm ?? 80);
  const soundTempo = isCompound68 && spec.dottedQuarterBpm
    ? Math.round(spec.dottedQuarterBpm * 1.5)
    : (spec.bpm ?? 80);

  // Build XML string
  const lines = [];
  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push('<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">');
  lines.push('<score-partwise version="3.1">');
  lines.push(`  <work><work-title>${escapeXml(spec.title)}</work-title></work>`);
  lines.push(`  <identification><creator type="composer">${escapeXml(spec.composer || 'PianoSpace 原创教学谱')}</creator></identification>`);
  lines.push('  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>');
  lines.push('  <part id="P1">');

  let prevKey = initKey;
  let prevTime = initTime;
  let measureNum = spec.measures[0]?.pickup ? 0 : 1;

  for (const pm of parsedMeasures) {
    const m = pm.raw;
    const implicitAttr = pm.isPickup ? ' implicit="yes"' : '';
    lines.push(`    <measure number="${measureNum}"${implicitAttr}>`);
    measureNum++;

    // Left barline: forward repeat and/or ending start
    if (m.repeatStart || m.ending) {
      let leftBar = '      <barline location="left">';
      if (m.repeatStart) leftBar += '<bar-style>heavy-light</bar-style><repeat direction="forward"/>';
      if (m.ending) leftBar += `<ending number="${m.ending}" type="start"/>`;
      leftBar += '</barline>';
      lines.push(leftBar);
    }

    // Attributes on first measure or on key/time change
    const keyChanged = pm.index > 0 && pm.keyFifths !== prevKey;
    const timeChanged = pm.index > 0 && (pm.time.beats !== prevTime.beats || pm.time.beatType !== prevTime.beatType);
    if (pm.index === 0) {
      let attrs = `      <attributes><divisions>${divisions}</divisions><key><fifths>${pm.keyFifths}</fifths></key><time><beats>${pm.time.beats}</beats><beat-type>${pm.time.beatType}</beat-type></time>`;
      if (staves === 2) {
        attrs += '<staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef>';
      } else {
        attrs += '<clef><sign>G</sign><line>2</line></clef>';
      }
      attrs += '</attributes>';
      lines.push(attrs);

      // Metronome direction
      const dotTag = isCompound68 && spec.dottedQuarterBpm ? '<beat-unit-dot/>' : '';
      lines.push(`      <direction placement="above"><direction-type><metronome parentheses="no"><beat-unit>quarter</beat-unit>${dotTag}<per-minute>${displayBpm}</per-minute></metronome></direction-type><sound tempo="${soundTempo}"/></direction>`);
    } else if (keyChanged || timeChanged) {
      let attrs = '      <attributes>';
      if (keyChanged) attrs += `<key><fifths>${pm.keyFifths}</fifths></key>`;
      if (timeChanged) attrs += `<time><beats>${pm.time.beats}</beats><beat-type>${pm.time.beatType}</beat-type></time>`;
      attrs += '</attributes>';
      lines.push(attrs);
    }
    prevKey = pm.keyFifths;
    prevTime = pm.time;

    if (pm.index > 0 && m.bpm) {
      lines.push(`      <direction placement="above"><direction-type><metronome parentheses="no"><beat-unit>quarter</beat-unit><per-minute>${m.bpm}</per-minute></metronome></direction-type><sound tempo="${m.bpm}"/></direction>`);
    }

    // Measure-level dynamics / wedge at beat 0
    if (m.dynamics) {
      lines.push(`      <direction placement="below"><direction-type><dynamics><${m.dynamics}/></dynamics></direction-type>${staves === 2 ? '<staff>1</staff>' : ''}</direction>`);
    }
    if (m.wedge === 'crescendo' || m.wedge === 'diminuendo' || m.wedge === 'stop') {
      lines.push(`      <direction placement="below"><direction-type><wedge type="${m.wedge}"/></direction-type>${staves === 2 ? '<staff>1</staff>' : ''}</direction>`);
    }

    const baseAlters = keySignatureAlters(pm.keyFifths);
    const barAccState = { 1: new Map(), 2: new Map() };

    const emitStaff = (events, staffNum, voiceNum) => {
      if (staffNum === 1 && lhOnly) {
        if (Array.isArray(m.harmonies)) {
          for (const h of m.harmonies) {
            if ((h.beat || 0) === 0) lines.push(`      ${buildHarmonyXml(h.symbol)}`);
          }
        }
        lines.push(`      <note><rest measure="yes"/><duration>${toDiv(pm.barBeats)}</duration><voice>1</voice><staff>1</staff></note>`);
        return;
      }
      if (!events.length && staves === 2) {
        if (staffNum === 1 && Array.isArray(m.harmonies)) {
          for (const h of m.harmonies) {
            if ((h.beat || 0) === 0) lines.push(`      ${buildHarmonyXml(h.symbol)}`);
          }
        }
        if (staffNum === staves && Array.isArray(m.pedal)) {
          for (const pd of m.pedal) {
            if ((pd.beat || 0) === 0) {
              lines.push(`      <direction placement="below"><direction-type><pedal type="${pd.type}" line="yes"/></direction-type><staff>${staffNum}</staff></direction>`);
            }
          }
        }
        lines.push(`      <note><rest measure="yes"/><duration>${toDiv(pm.barBeats)}</duration><voice>${voiceNum}</voice><staff>${staffNum}</staff></note>`);
        return;
      }
      const harmonyByBeat = new Map();
      if (staffNum === 1 && Array.isArray(m.harmonies)) {
        for (const h of m.harmonies) harmonyByBeat.set(Math.round(h.beat * 1000), h.symbol);
      }
      const pedalByBeat = new Map();
      if (staffNum === staves && Array.isArray(m.pedal)) {
        for (const pd of m.pedal) pedalByBeat.set(Math.round(pd.beat * 1000), pd.type);
      }

      let beatCursor = 0;
      for (const ev of events) {
        const beatKey = Math.round(beatCursor * 1000);
        const hSym = ev.harmony || harmonyByBeat.get(beatKey);
        if (hSym && staffNum === 1) lines.push(`      ${buildHarmonyXml(hSym)}`);
        const pedType = ev.pedal || pedalByBeat.get(beatKey);
        if (pedType) {
          lines.push(`      <direction placement="below"><direction-type><pedal type="${pedType}" line="yes"/></direction-type>${staves === 2 ? `<staff>${staffNum}</staff>` : ''}</direction>`);
        }
        if (ev.dynamics) {
          lines.push(`      <direction placement="below"><direction-type><dynamics><${ev.dynamics}/></dynamics></direction-type>${staves === 2 ? `<staff>${staffNum}</staff>` : ''}</direction>`);
        }
        if (ev.wedge) {
          lines.push(`      <direction placement="below"><direction-type><wedge type="${ev.wedge}"/></direction-type>${staves === 2 ? `<staff>${staffNum}</staff>` : ''}</direction>`);
        }

        const durDiv = toDiv(ev.beats);
        if (ev.kind === 'rest') {
          let xml = `      <note><rest${ev.measureRest ? ' measure="yes"' : ''}/><duration>${durDiv}</duration><voice>${voiceNum}</voice>`;
          if (!ev.measureRest) xml += `<type>${ev.type}</type>${'<dot/>'.repeat(ev.dots || 0)}`;
          if (ev.tuplet) xml += `<time-modification><actual-notes>${ev.tuplet.actual}</actual-notes><normal-notes>${ev.tuplet.normal}</normal-notes></time-modification>`;
          if (staves === 2) xml += `<staff>${staffNum}</staff>`;
          if (ev.tuplet && (ev.tuplet.edge === 'start' || ev.tuplet.edge === 'stop')) {
            xml += `<notations><tuplet type="${ev.tuplet.edge}"${ev.tuplet.edge === 'start' ? ' bracket="yes"' : ''}/></notations>`;
          }
          xml += '</note>';
          lines.push(xml);
        } else {
          ev.pitches.forEach((p, pIdx) => {
            const expectedAlter = barAccState[staffNum].has(p.key)
              ? barAccState[staffNum].get(p.key)
              : baseAlters[p.step];
            let accTag = '';
            if (p.alter !== expectedAlter) {
              accTag = `<accidental>${accidentalName(p.alter)}</accidental>`;
              barAccState[staffNum].set(p.key, p.alter);
            }

            let xml = '      <note>';
            if (pIdx > 0) xml += '<chord/>';
            xml += `<pitch><step>${p.step}</step>${p.alter ? `<alter>${p.alter}</alter>` : ''}<octave>${p.octave}</octave></pitch>`;
            xml += `<duration>${durDiv}</duration>`;
            if (ev.tieStop) xml += '<tie type="stop"/>';
            if (ev.tieStart) xml += '<tie type="start"/>';
            xml += `<voice>${voiceNum}</voice><type>${ev.type}</type>${'<dot/>'.repeat(ev.dots || 0)}`;
            if (accTag) xml += accTag;
            if (ev.tuplet) xml += `<time-modification><actual-notes>${ev.tuplet.actual}</actual-notes><normal-notes>${ev.tuplet.normal}</normal-notes></time-modification>`;
            if (staves === 2) xml += `<staff>${staffNum}</staff>`;
            if (ev.tuplet && pIdx === 0) {
              const beamVal = ev.tuplet.edge === 'start' ? 'begin' : ev.tuplet.edge === 'stop' ? 'end' : 'continue';
              xml += `<beam number="1">${beamVal}</beam>`;
            }

            const notations = [];
            if (ev.tieStop) notations.push('<tied type="stop"/>');
            if (ev.tieStart) notations.push('<tied type="start"/>');
            if (ev.slurStart && pIdx === 0) notations.push('<slur type="start"/>');
            if (ev.slurStop && pIdx === 0) notations.push('<slur type="stop"/>');
            if (ev.staccato && pIdx === 0) notations.push('<articulations><staccato/></articulations>');
            if (ev.arpeggiate) notations.push('<arpeggiate/>');
            if (ev.tuplet && pIdx === 0 && (ev.tuplet.edge === 'start' || ev.tuplet.edge === 'stop')) {
              notations.push(`<tuplet type="${ev.tuplet.edge}"${ev.tuplet.edge === 'start' ? ' bracket="yes"' : ''}/>`);
            }
            const finger = ev.fingerings?.[pIdx];
            if (finger !== undefined && finger !== null) {
              notations.push(`<technical><fingering>${finger}</fingering></technical>`);
            }
            if (notations.length) xml += `<notations>${notations.join('')}</notations>`;
            xml += '</note>';
            lines.push(xml);
          });
        }
        beatCursor += ev.beats;
      }

      // Support pedal stop at bar end if declared at barBeats
      const endPed = pedalByBeat.get(Math.round(pm.barBeats * 1000));
      if (endPed) {
        lines.push(`      <direction placement="below"><direction-type><pedal type="${endPed}" line="yes"/></direction-type>${staves === 2 ? `<staff>${staffNum}</staff>` : ''}</direction>`);
      }
    };

    emitStaff(pm.rhEvents, 1, 1);
    if (staves === 2) {
      lines.push(`      <backup><duration>${toDiv(pm.barBeats)}</duration></backup>`);
      emitStaff(pm.lhEvents, 2, 2);
    }

    if (m.wedgeEnd) {
      lines.push(`      <direction placement="below"><direction-type><wedge type="stop"/></direction-type>${staves === 2 ? '<staff>1</staff>' : ''}</direction>`);
    }

    // Right barline: repeatEnd, ending stop/discontinue, or final barline
    const isFinal = pm.index === parsedMeasures.length - 1;
    const endingNum = m.ending !== undefined && m.ending !== null && m.ending !== '' ? Number(m.ending) : null;
    if (m.repeatEnd || endingNum !== null || isFinal) {
      let rightBar = '      <barline location="right">';
      if (m.repeatEnd || isFinal) rightBar += '<bar-style>light-heavy</bar-style>';
      if (endingNum === 1) rightBar += '<ending number="1" type="stop"/>';
      else if (endingNum !== null && endingNum > 1) rightBar += `<ending number="${endingNum}" type="discontinue"/>`;
      if (m.repeatEnd) rightBar += '<repeat direction="backward"/>';
      rightBar += '</barline>';
      lines.push(rightBar);
    }

    lines.push('    </measure>');
  }

  lines.push('  </part>');
  lines.push('</score-partwise>');
  return lines.join('\n') + '\n';
}

function runCapabilityAudit(parsedMeasures, caps, staves, lhOnly) {
  if (caps.includes('practice.dynamics')) {
    const bandCounts = { soft: 0, medium: 0, loud: 0 };
    let curBand = 'medium';
    for (const pm of parsedMeasures) {
      if (pm.raw.dynamics && DYNAMICS_BAND[pm.raw.dynamics]) curBand = DYNAMICS_BAND[pm.raw.dynamics];
      const staffLists = lhOnly ? [pm.lhEvents] : (staves === 2 ? [pm.rhEvents, pm.lhEvents] : [pm.rhEvents]);
      let endBand = curBand;
      for (const [si, list] of staffLists.entries()) {
        let b = curBand;
        for (const ev of list) {
          if (ev.dynamics && DYNAMICS_BAND[ev.dynamics]) b = DYNAMICS_BAND[ev.dynamics];
          if (ev.kind === 'note') bandCounts[b] += ev.pitches.length;
        }
        if (si === 0) endBand = b;
      }
      curBand = endBand;
    }
    if (bandCounts.soft === 0 || bandCounts.loud === 0) {
      throw new Error(`启用 practice.dynamics 的谱例必须同时包含 soft (p/pp) 与 loud (f/ff) 对比音符（当前 soft=${bandCounts.soft}, loud=${bandCounts.loud}）`);
    }
  }

  if (caps.includes('practice.duration')) {
    const hasLongNote = parsedMeasures.some(pm =>
      [...pm.rhEvents, ...pm.lhEvents].some(ev => ev.kind === 'note' && ev.beats >= 1 - 1e-6),
    );
    if (!hasLongNote) {
      throw new Error('启用 practice.duration 的谱例至少需要包含 1 个 ≥ 1 四分拍的长音符');
    }
  }

  if (caps.includes('practice.rest')) {
    // Check whether at least one simultaneous silence window >= 1 beat exists across active staves
    const intervals = [];
    let offset = 0;
    for (const pm of parsedMeasures) {
      const lists = lhOnly ? [pm.lhEvents] : (staves === 2 ? [pm.rhEvents, pm.lhEvents] : [pm.rhEvents]);
      for (const list of lists) {
        let t = offset;
        for (const ev of list) {
          if (ev.kind === 'note') intervals.push([t, t + ev.beats]);
          t += ev.beats;
        }
      }
      offset += pm.barBeats;
    }
    intervals.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const merged = [];
    for (const [s, e] of intervals) {
      const prev = merged.at(-1);
      if (!prev || s > prev[1] + 1e-6) merged.push([s, e]);
      else prev[1] = Math.max(prev[1], e);
    }
    let hasCleanRest = false;
    for (let i = 0; i < merged.length - 1; i++) {
      if (merged[i + 1][0] - merged[i][1] + 1e-6 >= 1) hasCleanRest = true;
    }
    if (merged.length && offset - merged.at(-1)[1] + 1e-6 >= 1) hasCleanRest = true;
    if (!hasCleanRest) {
      throw new Error('启用 practice.rest 的谱例缺少 ≥ 1 拍的同步静默窗口（双手练习须保证左右手同时休止）');
    }
  }
}
