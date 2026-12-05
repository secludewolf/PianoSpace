// Reusable 5-template SVG diagram kit for PianoSpace v2 courses.
// Matches courses/piano-starter visual design tokens:
// - Fixed 760px card width (viewBox="0 0 760 H"), rounded #f8fafc card with #e2e8f0 border
// - Pure system CJK/Latin sans-serif font stack (zero external fonts, offline-ready)
// - Semantic PianoSpace palette (RH amber, LH green, landmark blue, warn red)
// - Accessible role="img" + aria-label, strict XML escaping, multi-line text support

export const CANVAS_WIDTH = 760;

export const FONT_SANS = '"Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif';
export const FONT_UI = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
export const FONT_SYMBOL = "'Segoe UI Symbol', 'Apple Symbols', Georgia, serif";

export const PALETTE = {
  rh: { fill: '#f59e0b', dark: '#b45309', soft: '#fef3c7', border: '#d97706', text: '#ffffff' },
  lh: { fill: '#10b981', dark: '#047857', soft: '#d1fae5', border: '#059669', primary: '#285646', text: '#ffffff' },
  blue: { fill: '#2563eb', dark: '#1d4ed8', soft: '#dbeafe', border: '#60a5fa', text: '#ffffff' },
  red: { fill: '#dc2626', dark: '#b91c1c', soft: '#fee2e2', border: '#f87171', text: '#ffffff' },
  muted: { fill: '#64748b', dark: '#334155', soft: '#f1f5f9', border: '#cbd5e1', text: '#ffffff' },
  neutral: {
    bg: '#f8fafc',
    card: '#ffffff',
    border: '#e2e8f0',
    borderStrong: '#cbd5e1',
    keyStroke: '#94a3b8',
    staffLine: '#64748b',
    blackKey: '#1e293b',
    ink: '#0f172a',
    subInk: '#334155',
    muted: '#475569',
    subtle: '#64748b',
    dimKey: '#f1f5f9',
  },
};

const STEP_SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const DIATONIC_ORDER = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);
const PC_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Standard treble/bass key signature diatonic steps (stepIndex = octave * 7 + diatonicIndex)
// Treble lines: E4(30), G4(32), B4(34), D5(36), F5(38)
const TREBLE_SHARP_STEPS = [38, 35, 39, 36, 33, 37, 34]; // F5 C5 G5 D5 A4 E5 B4
const TREBLE_FLAT_STEPS = [34, 37, 33, 36, 32, 35, 31];  // B4 E5 A4 D5 G4 C5 F4
// Bass lines: G2(18), B2(20), D3(22), F3(24), A3(26)
const BASS_SHARP_STEPS = [24, 21, 25, 22, 19, 23, 20];   // F3 C3 G3 D3 A2 E3 B2
const BASS_FLAT_STEPS = [20, 23, 19, 22, 18, 21, 17];    // B2 E3 A2 D3 G2 C3 F2

export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function resolveTone(tone = 'blue') {
  if (typeof tone === 'object' && tone !== null && tone.fill) return tone;
  switch (String(tone || 'blue').toLowerCase()) {
    case 'rh':
    case 'amber':
    case 'orange':
      return PALETTE.rh;
    case 'lh':
    case 'green':
    case 'emerald':
      return PALETTE.lh;
    case 'red':
    case 'warn':
    case 'danger':
      return PALETTE.red;
    case 'muted':
    case 'neutral':
    case 'gray':
      return PALETTE.muted;
    case 'blue':
    case 'landmark':
    case 'primary':
    default:
      return PALETTE.blue;
  }
}

export function noteToMidi(input) {
  if (typeof input === 'number' && Number.isFinite(input)) return Math.round(input);
  const m = /^([A-Ga-g])(#|♯|b|♭)?(-?\d)$/.exec(String(input || '').trim());
  if (!m) throw new Error(`无效音名：${input}`);
  const step = m[1].toUpperCase();
  const alter = (m[2] === '#' || m[2] === '♯') ? 1 : (m[2] === 'b' || m[2] === '♭') ? -1 : 0;
  const octave = Number(m[3]);
  return (octave + 1) * 12 + STEP_SEMITONES[step] + alter;
}

export function midiToNoteName(midi) {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return `${PC_NAMES_SHARP[pc]}${octave}`;
}

function parseDiatonicPitch(raw) {
  const m = /^([A-Ga-g])(#|♯|b|♭|n|♮)?(-?\d)$/.exec(String(raw || '').trim());
  if (!m) throw new Error(`无效五线谱音高：${raw}`);
  const step = m[1].toUpperCase();
  const accRaw = m[2] || '';
  const accidental = (accRaw === '#' || accRaw === '♯')
    ? '#'
    : (accRaw === 'b' || accRaw === '♭')
      ? 'b'
      : (accRaw === 'n' || accRaw === '♮')
        ? 'n'
        : null;
  const octave = Number(m[3]);
  const diatonic = octave * 7 + DIATONIC_ORDER.indexOf(step);
  return { step, accidental, octave, diatonic };
}

function renderMultilineText({ x, y, text, cls = '', fill = '', size = 12, weight = 400, anchor = 'middle', lineHeight = 16, style = '' }) {
  const lines = String(text ?? '').split('\n');
  const attrs = [
    `x="${fmt(x)}"`,
    `y="${fmt(y)}"`,
    cls ? `class="${cls}"` : '',
    fill ? `fill="${fill}"` : '',
    `text-anchor="${anchor}"`,
    `font-size="${size}"`,
    weight ? `font-weight="${weight}"` : '',
    style ? `style="${style}"` : '',
  ].filter(Boolean).join(' ');

  if (lines.length === 1) {
    return `<text ${attrs}>${escapeXml(lines[0])}</text>`;
  }
  const tspans = lines.map((line, i) => (
    `<tspan x="${fmt(x)}" dy="${i === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`
  )).join('');
  return `<text ${attrs}>${tspans}</text>`;
}

function fmt(n) {
  const r = Math.round(Number(n) * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
}

function estimateLabelWidth(text, fontSize = 12) {
  let w = 0;
  for (const ch of String(text ?? '')) {
    w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? fontSize * 1.04 : fontSize * 0.62;
  }
  return w;
}

function arrowMarkerDefs() {
  const entries = [
    ['arrow-blue', PALETTE.blue.fill],
    ['arrow-rh', PALETTE.rh.dark],
    ['arrow-lh', PALETTE.lh.dark],
    ['arrow-red', PALETTE.red.fill],
    ['arrow-muted', PALETTE.muted.fill],
  ];
  return entries.map(([id, color]) => (
    `    <marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">`
    + `<path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${color}"/></marker>`
  )).join('\n');
}

function markerIdForTone(tone) {
  switch (String(tone || 'blue').toLowerCase()) {
    case 'rh':
    case 'amber':
    case 'orange':
      return 'arrow-rh';
    case 'lh':
    case 'green':
    case 'emerald':
      return 'arrow-lh';
    case 'red':
    case 'warn':
    case 'danger':
      return 'arrow-red';
    case 'muted':
    case 'neutral':
    case 'gray':
      return 'arrow-muted';
    default:
      return 'arrow-blue';
  }
}

export function svgFrame({
  width = CANVAS_WIDTH,
  height = 260,
  ariaLabel,
  title = '',
  subtitle = '',
  footer = '',
  footerAnchor = 'start',
  extraStyle = '',
  body = '',
}) {
  if (!ariaLabel) throw new Error('SVG 缺少必填 ariaLabel');
  const h = Math.round(height);
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" role="img" aria-label="${escapeXml(ariaLabel)}">`);
  parts.push('  <defs>');
  parts.push('    <style>');
  parts.push(`      text { font-family: ${FONT_SANS}; }`);
  parts.push(`      .ps-title { font: 700 16px ${FONT_SANS}; fill: ${PALETTE.neutral.ink}; }`);
  parts.push(`      .ps-subtitle { font: 400 12px ${FONT_SANS}; fill: ${PALETTE.neutral.muted}; }`);
  parts.push(`      .ps-footer { font: 400 12px ${FONT_SANS}; fill: ${PALETTE.neutral.muted}; }`);
  parts.push(`      .ps-label { font: 700 13px ${FONT_UI}; text-anchor: middle; }`);
  parts.push(`      .ps-note { font: 600 12px ${FONT_SANS}; text-anchor: middle; }`);
  if (extraStyle) parts.push(`      ${extraStyle}`);
  parts.push('    </style>');
  parts.push(arrowMarkerDefs());
  parts.push('  </defs>');
  parts.push(`  <rect width="${width}" height="${h}" rx="14" fill="${PALETTE.neutral.bg}" stroke="${PALETTE.neutral.border}" stroke-width="1.5"/>`);
  if (title) {
    parts.push(`  <text x="28" y="34" class="ps-title">${escapeXml(title)}</text>`);
  }
  if (subtitle) {
    parts.push(`  <text x="28" y="54" class="ps-subtitle">${escapeXml(subtitle)}</text>`);
  }
  if (body) parts.push(body);
  if (footer) {
    const fx = footerAnchor === 'middle' ? width / 2 : 28;
    parts.push(`  <text x="${fmt(fx)}" y="${h - 16}" class="ps-footer" text-anchor="${footerAnchor}">${escapeXml(footer)}</text>`);
  }
  parts.push('</svg>');
  return `${parts.join('\n')}\n`;
}

// ============================================================================
// Template 1: Keyboard Diagram (close-up 1–2 octaves OR full 61-key C2–C7)
// ============================================================================
export function renderKeyboardDiagram({
  ariaLabel,
  title = '',
  subtitle = '',
  footer = '',
  height,
  startNote = 'B3',
  endNote = 'F5',
  startMidi,
  endMidi,
  highlights = [],
  brackets = [],
  arrows = [],
  legend = [],
  showWhiteLabels = 'auto',
}) {
  const minMidi = startMidi !== undefined ? noteToMidi(startMidi) : noteToMidi(startNote);
  const maxMidi = endMidi !== undefined ? noteToMidi(endMidi) : noteToMidi(endNote);
  if (maxMidi <= minMidi) throw new Error(`键盘音域无效：${minMidi}..${maxMidi}`);

  const whiteKeys = [];
  const blackKeys = [];
  for (let m = minMidi; m <= maxMidi; m++) {
    const pc = ((m % 12) + 12) % 12;
    if (BLACK_PITCH_CLASSES.has(pc)) {
      blackKeys.push({ midi: m, pc, name: midiToNoteName(m) });
    } else {
      whiteKeys.push({ midi: m, pc, name: midiToNoteName(m) });
    }
  }
  if (whiteKeys.length === 0) throw new Error('键盘音域内缺少白键');

  const hasTopBrackets = brackets.some(b => (b.position || 'top') === 'top');
  const hasBottomBrackets = brackets.some(b => b.position === 'bottom');
  const hasArrowsUp = arrows.some(a => (a.curve || 'up') === 'up');
  const hasArrowsDown = arrows.some(a => a.curve === 'down');
  const hasLegend = legend.length > 0;

  const topPad = (subtitle ? 64 : 48) + (hasTopBrackets || hasArrowsUp ? 34 : 8);
  const isCompact = whiteKeys.length > 20;
  const keyH = isCompact ? 116 : 146;
  const bottomExtra = (hasBottomBrackets || hasArrowsDown ? 30 : 0) + (hasLegend ? 24 : 0) + (footer ? 30 : 14);
  const totalHeight = height || (topPad + keyH + bottomExtra + 12);

  const availW = 704;
  const whiteW = Math.min(58, availW / whiteKeys.length);
  const totalW = whiteW * whiteKeys.length;
  const startX = (CANVAS_WIDTH - totalW) / 2;
  const keyY = topPad;
  const blackW = whiteW * 0.62;
  const blackH = keyH * 0.62;

  const keyGeom = new Map();
  whiteKeys.forEach((wk, i) => {
    const x = startX + i * whiteW;
    keyGeom.set(wk.midi, { isBlack: false, x, y: keyY, w: whiteW, h: keyH, cx: x + whiteW / 2, name: wk.name, pc: wk.pc });
  });
  for (const bk of blackKeys) {
    const leftWhite = keyGeom.get(bk.midi - 1);
    const rightWhite = keyGeom.get(bk.midi + 1);
    let cx;
    if (leftWhite && rightWhite) {
      cx = leftWhite.x + leftWhite.w;
    } else if (leftWhite) {
      cx = leftWhite.x + leftWhite.w;
    } else if (rightWhite) {
      cx = rightWhite.x;
    } else {
      continue;
    }
    const x = cx - blackW / 2;
    keyGeom.set(bk.midi, { isBlack: true, x, y: keyY, w: blackW, h: blackH, cx, name: bk.name, pc: bk.pc });
  }

  const hlMap = new Map();
  for (const hl of highlights) {
    const midi = hl.midi !== undefined ? noteToMidi(hl.midi) : noteToMidi(hl.note);
    hlMap.set(midi, hl);
  }

  const labelMode = showWhiteLabels === 'auto'
    ? (whiteW >= 34 ? 'all' : 'c-only')
    : showWhiteLabels;

  const lines = [];

  // Top & bottom brackets
  for (const br of brackets) {
    const g1 = keyGeom.get(noteToMidi(br.from));
    const g2 = keyGeom.get(noteToMidi(br.to));
    if (!g1 || !g2) continue;
    const tone = resolveTone(br.tone || 'blue');
    const x1 = Math.min(g1.x, g2.x) + 4;
    const x2 = Math.max(g1.x + g1.w, g2.x + g2.w) - 4;
    const midX = (x1 + x2) / 2;
    if (br.position === 'bottom') {
      const y0 = keyY + keyH + 5;
      const y1 = y0 + 9;
      lines.push(`  <path d="M${fmt(x1)} ${fmt(y0)} L${fmt(x1)} ${fmt(y1)} L${fmt(x2)} ${fmt(y1)} L${fmt(x2)} ${fmt(y0)}" fill="none" stroke="${tone.fill}" stroke-width="2"/>`);
      if (br.label) {
        lines.push(`  <text x="${fmt(midX)}" y="${fmt(y1 + 14)}" font-size="12" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(br.label)}</text>`);
      }
    } else {
      const y0 = keyY - 5;
      const y1 = y0 - 10;
      lines.push(`  <path d="M${fmt(x1)} ${fmt(y0)} L${fmt(x1)} ${fmt(y1)} L${fmt(x2)} ${fmt(y1)} L${fmt(x2)} ${fmt(y0)}" fill="none" stroke="${tone.fill}" stroke-width="2.2"/>`);
      if (br.label) {
        lines.push(`  <text x="${fmt(midX)}" y="${fmt(y1 - 5)}" font-size="12" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(br.label)}</text>`);
      }
    }
  }

  // White keys
  for (const wk of whiteKeys) {
    const g = keyGeom.get(wk.midi);
    const hl = hlMap.get(wk.midi);
    let fill = '#ffffff';
    let stroke = PALETTE.neutral.keyStroke;
    let strokeW = whiteW < 24 ? 1 : 1.5;
    let textColor = PALETTE.neutral.subInk;
    if (hl) {
      const tone = resolveTone(hl.tone || 'blue');
      if (hl.soft) {
        fill = tone.soft;
        stroke = tone.border;
        textColor = tone.dark;
      } else {
        fill = tone.fill;
        stroke = tone.dark;
        strokeW = whiteW < 24 ? 1.4 : 2;
        textColor = '#ffffff';
      }
    } else if (wk.midi === minMidi || wk.midi === maxMidi) {
      if (whiteKeys.length <= 16 && !hlMap.has(wk.midi) && wk.pc !== 0) {
        fill = '#ffffff';
      }
    }

    const rx = whiteW < 24 ? 2 : 4;
    lines.push(`  <rect x="${fmt(g.x)}" y="${fmt(g.y)}" width="${fmt(g.w)}" height="${fmt(g.h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>`);

    const labelText = hl?.label ?? (labelMode === 'all' ? wk.name : (labelMode === 'c-only' && wk.pc === 0 ? wk.name : ''));
    const sublabel = hl?.sublabel || '';

    if (hl?.finger) {
      const fr = whiteW < 26 ? 7.5 : 11.5;
      const fy = g.y + g.h - (sublabel ? 50 : 40);
      const circleFill = hl.soft ? resolveTone(hl.tone || 'blue').fill : '#ffffff';
      const circleText = hl.soft ? '#ffffff' : resolveTone(hl.tone || 'blue').dark;
      lines.push(`  <circle cx="${fmt(g.cx)}" cy="${fmt(fy)}" r="${fmt(fr)}" fill="${circleFill}" stroke="${stroke}" stroke-width="1.4"/>`);
      lines.push(`  <text x="${fmt(g.cx)}" y="${fmt(fy + (whiteW < 26 ? 3.5 : 4.5))}" font-size="${whiteW < 26 ? 10 : 12}" font-weight="700" fill="${circleText}" text-anchor="middle">${escapeXml(hl.finger)}</text>`);
    }

    if (labelText) {
      const fontSize = whiteW < 22 ? 9.5 : whiteW < 34 ? 11 : 13.5;
      const ly = sublabel ? (g.y + g.h - 28) : (g.y + g.h - 14);
      lines.push(`  <text x="${fmt(g.cx)}" y="${fmt(ly)}" font-size="${fontSize}" font-weight="700" fill="${textColor}" text-anchor="middle">${escapeXml(labelText)}</text>`);
    }
    if (sublabel && whiteW >= 28) {
      lines.push(`  <text x="${fmt(g.cx)}" y="${fmt(g.y + g.h - 11)}" font-size="11" font-weight="600" fill="${textColor}" text-anchor="middle">${escapeXml(sublabel)}</text>`);
    }
  }

  // Black keys
  for (const bk of blackKeys) {
    const g = keyGeom.get(bk.midi);
    if (!g) continue;
    const hl = hlMap.get(bk.midi);
    let fill = PALETTE.neutral.blackKey;
    let stroke = 'none';
    let strokeW = 0;
    if (hl) {
      const tone = resolveTone(hl.tone || 'blue');
      if (hl.outlineOnly) {
        stroke = tone.fill;
        strokeW = 2;
      } else {
        fill = tone.fill;
        stroke = tone.dark;
        strokeW = 1.6;
      }
    }
    const rx = whiteW < 24 ? 1.5 : 3;
    const strokeAttr = stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${strokeW}"` : '';
    lines.push(`  <rect x="${fmt(g.x)}" y="${fmt(g.y)}" width="${fmt(g.w)}" height="${fmt(g.h)}" rx="${rx}" fill="${fill}"${strokeAttr}/>`);

    if (hl?.finger && g.w >= 18) {
      const fr = Math.min(10, g.w * 0.36);
      const fy = g.y + g.h - 24;
      lines.push(`  <circle cx="${fmt(g.cx)}" cy="${fmt(fy)}" r="${fmt(fr)}" fill="#ffffff"/>`);
      lines.push(`  <text x="${fmt(g.cx)}" y="${fmt(fy + 3.8)}" font-size="${g.w < 24 ? 9.5 : 11}" font-weight="700" fill="${PALETTE.neutral.ink}" text-anchor="middle">${escapeXml(hl.finger)}</text>`);
    }
    if (hl?.label && g.w >= 20) {
      lines.push(`  <text x="${fmt(g.cx)}" y="${fmt(g.y + g.h - 7)}" font-size="${g.w < 28 ? 9.5 : 10.5}" font-weight="700" fill="#ffffff" text-anchor="middle">${escapeXml(hl.label)}</text>`);
    }
  }

  // Curved arrows (hand shift, thumb-under, half/whole step, voice leading)
  for (const ar of arrows) {
    const g1 = keyGeom.get(noteToMidi(ar.from));
    const g2 = keyGeom.get(noteToMidi(ar.to));
    if (!g1 || !g2) continue;
    const tone = resolveTone(ar.tone || 'rh');
    const up = (ar.curve || 'up') !== 'down';
    const yBase = up ? keyY - 3 : keyY + keyH + 4;
    const ctrlY = up ? yBase - 24 : yBase + 24;
    const midX = (g1.cx + g2.cx) / 2;
    lines.push(`  <path d="M${fmt(g1.cx)} ${fmt(yBase)} Q${fmt(midX)} ${fmt(ctrlY)} ${fmt(g2.cx)} ${fmt(yBase)}" fill="none" stroke="${tone.dark}" stroke-width="2.2" marker-end="url(#${markerIdForTone(ar.tone || 'rh')})"/>`);
    if (ar.label) {
      const ly = up ? ctrlY + 6 : ctrlY + 6;
      lines.push(`  <text x="${fmt(midX)}" y="${fmt(ly)}" font-size="11.5" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(ar.label)}</text>`);
    }
  }

  // Optional legend row
  if (hasLegend) {
    const ly = totalHeight - (footer ? 38 : 18);
    let lx = 28;
    for (const item of legend) {
      const tone = resolveTone(item.tone || 'blue');
      lines.push(`  <rect x="${fmt(lx)}" y="${fmt(ly - 10)}" width="12" height="12" rx="3" fill="${item.soft ? tone.soft : tone.fill}" stroke="${tone.dark}" stroke-width="1"/>`);
      lines.push(`  <text x="${fmt(lx + 18)}" y="${fmt(ly)}" font-size="12" font-weight="600" fill="${PALETTE.neutral.subInk}">${escapeXml(item.label)}</text>`);
      lx += 36 + String(item.label).length * 12;
    }
  }

  return svgFrame({
    height: totalHeight,
    ariaLabel,
    title,
    subtitle,
    footer,
    body: lines.join('\n'),
  });
}

// ============================================================================
// Template 2: Staff / Grand Staff Diagram (20px single, 16px grand)
// ============================================================================
export function renderStaffDiagram({
  ariaLabel,
  title = '',
  subtitle = '',
  footer = '',
  height,
  clef = 'treble',
  grandStaff = false,
  keyFifths = 0,
  timeSig = null,
  highlightLines = [],
  showLineNumbers = false,
  barlines = [],
  items = [],
  brackets = [],
}) {
  const isGrand = grandStaff || clef === 'grand';
  const sp = isGrand ? 16 : 20; // spacing between adjacent staff lines
  const halfSp = sp / 2;
  let maxAboveTopLine = 0;
  let maxBelowBottomLine = 0;
  let maxBottomLabelLines = 0;
  for (const it of items) {
    const isBottomStaff = isGrand ? (it.staff === 2) : true;
    if (isBottomStaff && it.label) {
      const linesCount = String(it.label).split('\n').length;
      if (linesCount > maxBottomLabelLines) maxBottomLabelLines = linesCount;
    }
    if (it.kind === 'rest') continue;
    const rawP = Array.isArray(it.pitches) ? it.pitches : (it.pitch ? [it.pitch] : []);
    if (!isGrand || (it.staff || 1) === 1) {
      const topLineD = (!isGrand && clef === 'bass') ? 26 : 38;
      for (const rp of rawP) {
        const above = parseDiatonicPitch(rp).diatonic - topLineD;
        if (above > maxAboveTopLine) maxAboveTopLine = above;
      }
    }
    if (isBottomStaff) {
      const botLineD = ((!isGrand && clef === 'bass') || (isGrand && it.staff === 2)) ? 18 : 30;
      for (const rp of rawP) {
        const below = botLineD - parseDiatonicPitch(rp).diatonic;
        if (below > maxBelowBottomLine) maxBelowBottomLine = below;
      }
    }
  }
  const topExtra = maxAboveTopLine > 1 ? Math.ceil((maxAboveTopLine - 1) * halfSp + 10) : 0;
  const cardTop = subtitle ? 64 : 52;
  const staff1Top = (isGrand ? (cardTop + 34) : (cardTop + 36)) + topExtra;
  const staff1Bottom = staff1Top + sp * 4;
  const staff2Top = isGrand ? (staff1Bottom + 56) : staff1Top;
  const staff2Bottom = staff2Top + sp * 4;
  const lowestStaffBottom = isGrand ? staff2Bottom : staff1Bottom;
  const belowNotesPx = maxBelowBottomLine > 0 ? Math.ceil(maxBelowBottomLine * halfSp) : 0;
  const labelRoom = maxBottomLabelLines >= 2 ? 58 : maxBottomLabelLines === 1 ? 42 : 20;
  const neededCardBottom = lowestStaffBottom + Math.max(30, belowNotesPx + 24) + (labelRoom - 22);
  const footerPad = footer ? 38 : 18;
  const totalHeight = height || Math.max((isGrand ? 340 : 275) + topExtra, neededCardBottom + footerPad);
  const cardH = totalHeight - cardTop - footerPad;

  const staffLeft = 72;
  const staffRight = showLineNumbers ? 678 : 706;

  // Map diatonic index to y coordinate
  // Treble bottom line (line 1) = E4 = 4*7+2 = 30
  // Bass bottom line (line 1) = G2 = 2*7+4 = 18
  function yForPitch(diatonic, staffNum) {
    const isBass = (!isGrand && clef === 'bass') || (isGrand && staffNum === 2);
    const baseDiatonic = isBass ? 18 : 30;
    const bottomY = (isGrand && staffNum === 2) ? staff2Bottom : staff1Bottom;
    return bottomY - (diatonic - baseDiatonic) * halfSp;
  }

  const lines = [];
  lines.push(`  <rect x="28" y="${fmt(cardTop)}" width="704" height="${fmt(cardH)}" rx="10" fill="#ffffff" stroke="${PALETTE.neutral.borderStrong}" stroke-width="1.2"/>`);

  function drawFiveLines(topY, staffNum, isBassClef) {
    for (let i = 0; i < 5; i++) {
      const lineNum = 5 - i; // 5=top, 1=bottom
      const y = topY + i * sp;
      const hl = highlightLines.find(h => (h.staff || 1) === staffNum && h.line === lineNum);
      const stroke = hl ? resolveTone(hl.tone || 'blue').fill : PALETTE.neutral.staffLine;
      const sw = hl ? 2.4 : 1.5;
      lines.push(`  <line x1="${staffLeft}" y1="${fmt(y)}" x2="${staffRight}" y2="${fmt(y)}" stroke="${stroke}" stroke-width="${sw}"/>`);
      if (showLineNumbers) {
        const lbl = hl?.label || `第${lineNum}线`;
        const fill = hl ? resolveTone(hl.tone || 'blue').dark : PALETTE.neutral.subtle;
        lines.push(`  <text x="${staffRight + 8}" y="${fmt(y + 4)}" font-size="11" font-weight="${hl ? 700 : 600}" fill="${fill}">${escapeXml(lbl)}</text>`);
      }
    }
    // Clef glyph
    if (isBassClef) {
      lines.push(`  <text x="${staffLeft + 8}" y="${fmt(topY + sp * 3.15)}" font-family="${FONT_SYMBOL}" font-size="${isGrand ? 58 : 70}" fill="${PALETTE.neutral.blackKey}">𝄢</text>`);
    } else {
      lines.push(`  <text x="${staffLeft + 6}" y="${fmt(topY + sp * 3.85)}" font-family="${FONT_SYMBOL}" font-size="${isGrand ? 76 : 94}" fill="${PALETTE.neutral.blackKey}">𝄞</text>`);
    }
  }

  if (isGrand) {
    // Left brace line
    lines.push(`  <line x1="${staffLeft}" y1="${fmt(staff1Top)}" x2="${staffLeft}" y2="${fmt(staff2Bottom)}" stroke="${PALETTE.neutral.ink}" stroke-width="2.5"/>`);
    lines.push(`  <path d="M${staffLeft - 6} ${fmt(staff1Top)} C${staffLeft - 18} ${fmt(staff1Top + 30)} ${staffLeft - 8} ${fmt((staff1Bottom + staff2Top) / 2 - 8)} ${staffLeft - 20} ${fmt((staff1Bottom + staff2Top) / 2)} C${staffLeft - 8} ${fmt((staff1Bottom + staff2Top) / 2 + 8)} ${staffLeft - 18} ${fmt(staff2Bottom - 30)} ${staffLeft - 6} ${fmt(staff2Bottom)}" fill="none" stroke="${PALETTE.neutral.ink}" stroke-width="2.2"/>`);
    drawFiveLines(staff1Top, 1, false);
    drawFiveLines(staff2Top, 2, true);
  } else {
    drawFiveLines(staff1Top, 1, clef === 'bass');
  }

  // Key signature accidentals
  let contentStartX = staffLeft + (isGrand ? 54 : 64);
  if (keyFifths !== 0) {
    const count = Math.min(7, Math.abs(keyFifths));
    const isSharp = keyFifths > 0;
    const sym = isSharp ? '♯' : '♭';
    const drawKeySig = (staffNum, isBass) => {
      const steps = isBass
        ? (isSharp ? BASS_SHARP_STEPS : BASS_FLAT_STEPS)
        : (isSharp ? TREBLE_SHARP_STEPS : TREBLE_FLAT_STEPS);
      for (let i = 0; i < count; i++) {
        const ax = contentStartX + i * 14;
        const ay = yForPitch(steps[i], staffNum) + 6;
        lines.push(`  <text x="${fmt(ax)}" y="${fmt(ay)}" font-size="${isGrand ? 18 : 21}" font-weight="700" fill="${PALETTE.blue.dark}" text-anchor="middle">${sym}</text>`);
      }
    };
    if (isGrand) {
      drawKeySig(1, false);
      drawKeySig(2, true);
    } else {
      drawKeySig(1, clef === 'bass');
    }
    contentStartX += count * 14 + 12;
  }

  // Optional time signature
  if (timeSig) {
    const drawTs = (topY) => {
      lines.push(`  <text x="${fmt(contentStartX + 10)}" y="${fmt(topY + sp * 1.75)}" font-size="${isGrand ? 22 : 26}" font-weight="700" fill="${PALETTE.neutral.ink}" text-anchor="middle">${escapeXml(timeSig.beats)}</text>`);
      lines.push(`  <text x="${fmt(contentStartX + 10)}" y="${fmt(topY + sp * 3.75)}" font-size="${isGrand ? 22 : 26}" font-weight="700" fill="${PALETTE.neutral.ink}" text-anchor="middle">${escapeXml(timeSig.beatType)}</text>`);
    };
    drawTs(staff1Top);
    if (isGrand) drawTs(staff2Top);
    contentStartX += 32;
  }

  const contentLeft = contentStartX + 24;
  const contentRight = staffRight - 28;
  const contentSpan = Math.max(80, contentRight - contentLeft);

  // Barlines
  for (const bl of barlines) {
    const bx = contentLeft + bl.xRatio * contentSpan;
    const y1 = staff1Top;
    const y2 = isGrand ? staff2Bottom : staff1Bottom;
    if (bl.type === 'final') {
      lines.push(`  <line x1="${fmt(bx - 5)}" y1="${fmt(y1)}" x2="${fmt(bx - 5)}" y2="${fmt(y2)}" stroke="${PALETTE.neutral.ink}" stroke-width="1.5"/>`);
      lines.push(`  <line x1="${fmt(bx)}" y1="${fmt(y1)}" x2="${fmt(bx)}" y2="${fmt(y2)}" stroke="${PALETTE.neutral.ink}" stroke-width="4"/>`);
    } else if (bl.type === 'double') {
      lines.push(`  <line x1="${fmt(bx - 4)}" y1="${fmt(y1)}" x2="${fmt(bx - 4)}" y2="${fmt(y2)}" stroke="${PALETTE.neutral.ink}" stroke-width="1.6"/>`);
      lines.push(`  <line x1="${fmt(bx)}" y1="${fmt(y1)}" x2="${fmt(bx)}" y2="${fmt(y2)}" stroke="${PALETTE.neutral.ink}" stroke-width="1.6"/>`);
    } else if (bl.type === 'repeat-end' || bl.type === 'repeat-start') {
      const thickX = bl.type === 'repeat-end' ? bx : bx - 5;
      const thinX = bl.type === 'repeat-end' ? bx - 5 : bx;
      const dotX = bl.type === 'repeat-end' ? bx - 12 : bx + 7;
      lines.push(`  <line x1="${fmt(thickX)}" y1="${fmt(y1)}" x2="${fmt(thickX)}" y2="${fmt(y2)}" stroke="${PALETTE.neutral.ink}" stroke-width="4"/>`);
      lines.push(`  <line x1="${fmt(thinX)}" y1="${fmt(y1)}" x2="${fmt(thinX)}" y2="${fmt(y2)}" stroke="${PALETTE.neutral.ink}" stroke-width="1.5"/>`);
      const dotStaves = isGrand ? [staff1Top, staff2Top] : [staff1Top];
      for (const topY of dotStaves) {
        lines.push(`  <circle cx="${fmt(dotX)}" cy="${fmt(topY + sp * 1.5)}" r="2.8" fill="${PALETTE.neutral.ink}"/>`);
        lines.push(`  <circle cx="${fmt(dotX)}" cy="${fmt(topY + sp * 2.5)}" r="2.8" fill="${PALETTE.neutral.ink}"/>`);
      }
    } else {
      lines.push(`  <line x1="${fmt(bx)}" y1="${fmt(y1)}" x2="${fmt(bx)}" y2="${fmt(y2)}" stroke="${PALETTE.neutral.staffLine}" stroke-width="1.5"/>`);
    }
  }

  // Notes / chords / rests
  const itemXs = [];
  items.forEach((item, idx) => {
    const x = item.xRatio !== undefined
      ? contentLeft + item.xRatio * contentSpan
      : (items.length === 1
        ? (contentLeft + contentRight) / 2
        : contentLeft + ((idx + 0.5) / items.length) * contentSpan);
    itemXs.push(x);

    const staffNum = item.staff || 1;
    const tone = resolveTone(item.tone || (staffNum === 2 ? 'lh' : 'blue'));
    const topY = staffNum === 2 && isGrand ? staff2Top : staff1Top;
    const botY = staffNum === 2 && isGrand ? staff2Bottom : staff1Bottom;

    if (item.chordSymbol) {
      lines.push(`  <text x="${fmt(x)}" y="${fmt(staff1Top - 16)}" font-size="14" font-weight="700" fill="${PALETTE.blue.dark}" text-anchor="middle">${escapeXml(item.chordSymbol)}</text>`);
    }
    if (item.topLabel) {
      lines.push(`  <text x="${fmt(x)}" y="${fmt(topY - 12)}" font-size="12" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(item.topLabel)}</text>`);
    }

    if (item.kind === 'rest') {
      const cy = topY + sp * 2;
      if (item.restType === 'whole') {
        lines.push(`  <rect x="${fmt(x - 9)}" y="${fmt(topY + sp)}" width="18" height="${fmt(halfSp * 0.8)}" fill="${tone.dark}"/>`);
      } else if (item.restType === 'half') {
        lines.push(`  <rect x="${fmt(x - 9)}" y="${fmt(cy - halfSp * 0.8)}" width="18" height="${fmt(halfSp * 0.8)}" fill="${tone.dark}"/>`);
      } else {
        lines.push(`  <text x="${fmt(x)}" y="${fmt(cy + 10)}" font-family="${FONT_SYMBOL}" font-size="${isGrand ? 34 : 40}" fill="${tone.dark}" text-anchor="middle">𝄽</text>`);
      }
      if (item.label) {
        lines.push(`  <text x="${fmt(x)}" y="${fmt(botY + 34)}" font-size="12.5" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(item.label)}</text>`);
      }
      return;
    }

    const rawPitches = Array.isArray(item.pitches) ? item.pitches : [item.pitch];
    const parsed = rawPitches.map(parseDiatonicPitch);
    const rx = isGrand ? 8.5 : 10.5;
    const ry = isGrand ? 6.2 : 7.6;

    // Draw ledger lines for any pitch outside the 5 staff lines
    const isBass = (!isGrand && clef === 'bass') || (isGrand && staffNum === 2);
    const minLineD = isBass ? 18 : 30;
    const maxLineD = minLineD + 8;
    const ledgerDs = new Set();
    for (const p of parsed) {
      if (p.diatonic < minLineD) {
        for (let d = minLineD - 2; d >= p.diatonic; d -= 2) ledgerDs.add(d);
      } else if (p.diatonic > maxLineD) {
        for (let d = maxLineD + 2; d <= p.diatonic; d += 2) ledgerDs.add(d);
      }
    }
    for (const d of ledgerDs) {
      const ly = yForPitch(d, staffNum);
      lines.push(`  <line x1="${fmt(x - rx * 1.9)}" y1="${fmt(ly)}" x2="${fmt(x + rx * 1.9)}" y2="${fmt(ly)}" stroke="${tone.fill}" stroke-width="2.2"/>`);
    }

    const ys = parsed.map(p => yForPitch(p.diatonic, staffNum));
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    // Stem
    if (item.stem !== 'none') {
      const midStaffY = topY + sp * 2;
      const stemDir = item.stem || (((minY + maxY) / 2) > midStaffY ? 'up' : 'down');
      const stemLen = sp * 2.7;
      if (stemDir === 'up') {
        const sx = x + rx - 1;
        lines.push(`  <line x1="${fmt(sx)}" y1="${fmt(maxY)}" x2="${fmt(sx)}" y2="${fmt(minY - stemLen)}" stroke="${tone.fill}" stroke-width="2.1"/>`);
      } else {
        const sx = x - rx + 1;
        lines.push(`  <line x1="${fmt(sx)}" y1="${fmt(minY)}" x2="${fmt(sx)}" y2="${fmt(maxY + stemLen)}" stroke="${tone.fill}" stroke-width="2.1"/>`);
      }
    }

    // Noteheads + accidentals + dots
    parsed.forEach((p, pi) => {
      const ny = ys[pi];
      const acc = item.accidental || p.accidental;
      if (acc) {
        const sym = acc === '#' ? '♯' : acc === 'b' ? '♭' : '♮';
        lines.push(`  <text x="${fmt(x - rx - 11)}" y="${fmt(ny + 6)}" font-size="${isGrand ? 17 : 20}" font-weight="700" fill="${tone.dark}" text-anchor="middle">${sym}</text>`);
      }
      if (item.hollow) {
        lines.push(`  <ellipse cx="${fmt(x)}" cy="${fmt(ny)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="#ffffff" stroke="${tone.fill}" stroke-width="2.4"/>`);
      } else {
        lines.push(`  <ellipse cx="${fmt(x)}" cy="${fmt(ny)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${tone.fill}"/>`);
      }
      if (item.dot) {
        lines.push(`  <circle cx="${fmt(x + rx + 6)}" cy="${fmt(ny)}" r="2.8" fill="${tone.fill}"/>`);
      }
    });

    if (item.ornament) {
      const ornText = item.ornament === 'tr' ? 'tr' : item.ornament === 'mordent' ? '∿' : item.ornament;
      lines.push(`  <text x="${fmt(x)}" y="${fmt(Math.min(minY, topY) - 10)}" font-size="14" font-weight="700" font-style="italic" fill="${PALETTE.red.fill}" text-anchor="middle">${escapeXml(ornText)}</text>`);
    }

    if (item.label) {
      const labelY = Math.max(botY + 30, maxY + 26);
      lines.push(`  ${renderMultilineText({ x, y: labelY, text: item.label, fill: tone.dark, size: 12.5, weight: 700, lineHeight: 15 })}`);
    }
  });

  // Brackets (1./2. endings, phrase marks, interval spans)
  for (const br of brackets) {
    const x1 = br.fromXRatio !== undefined
      ? contentLeft + br.fromXRatio * contentSpan
      : (itemXs[br.fromIdx] !== undefined ? itemXs[br.fromIdx] - 24 : contentLeft);
    const x2 = br.toXRatio !== undefined
      ? contentLeft + br.toXRatio * contentSpan
      : (itemXs[br.toIdx] !== undefined ? itemXs[br.toIdx] + 24 : contentRight);
    const tone = resolveTone(br.tone || 'blue');
    const midX = (x1 + x2) / 2;
    if (br.position === 'bottom') {
      const y0 = (isGrand ? staff2Bottom : staff1Bottom) + 12;
      const y1 = y0 + 10;
      lines.push(`  <path d="M${fmt(x1)} ${fmt(y0)} L${fmt(x1)} ${fmt(y1)} L${fmt(x2)} ${fmt(y1)} L${fmt(x2)} ${fmt(y0)}" fill="none" stroke="${tone.fill}" stroke-width="2"/>`);
      if (br.label) {
        lines.push(`  <text x="${fmt(midX)}" y="${fmt(y1 + 14)}" font-size="12" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(br.label)}</text>`);
      }
    } else {
      const y0 = staff1Top - 10;
      const y1 = y0 - 14;
      lines.push(`  <path d="M${fmt(x1)} ${fmt(y0)} L${fmt(x1)} ${fmt(y1)} L${fmt(x2)} ${fmt(y1)} L${fmt(x2)} ${fmt(y0)}" fill="none" stroke="${tone.fill}" stroke-width="2"/>`);
      if (br.label) {
        lines.push(`  <text x="${fmt(x1 + 8)}" y="${fmt(y1 + 12)}" font-size="12" font-weight="700" fill="${tone.dark}" text-anchor="start">${escapeXml(br.label)}</text>`);
      }
    }
  }

  return svgFrame({
    height: totalHeight,
    ariaLabel,
    title,
    subtitle,
    footer,
    footerAnchor: 'middle',
    body: lines.join('\n'),
  });
}

// ============================================================================
// Template 3: Rhythm Subdivision Grid (1–2 tracks, strong/weak shading, ties)
// ============================================================================
export function renderRhythmGridDiagram({
  ariaLabel,
  title = '',
  subtitle = '',
  footer = '',
  height,
  timeSig = '4/4',
  slots = [],
  tracks = [],
}) {
  if (!slots.length) throw new Error('节奏网格缺少 slots');
  if (!tracks.length) throw new Error('节奏网格缺少 tracks');

  const topY = subtitle ? 68 : 54;
  const headerH = 38;
  const trackH = 54;
  const trackGap = 12;
  const gridH = headerH + tracks.length * trackH + Math.max(0, tracks.length - 1) * trackGap + 14;
  const totalHeight = height || (topY + gridH + (footer ? 42 : 20));

  const labelColW = 104;
  const gridLeft = 28 + labelColW;
  const gridRight = 732;
  const gridW = gridRight - gridLeft;
  const slotW = gridW / slots.length;

  const lines = [];
  // Outer white inner card
  lines.push(`  <rect x="28" y="${fmt(topY)}" width="704" height="${fmt(gridH)}" rx="10" fill="#ffffff" stroke="${PALETTE.neutral.borderStrong}" stroke-width="1.2"/>`);

  // Time signature badge in top-left cell
  lines.push(`  <rect x="36" y="${fmt(topY + 6)}" width="${labelColW - 16}" height="${headerH - 10}" rx="7" fill="${PALETTE.blue.soft}" stroke="${PALETTE.blue.border}" stroke-width="1.2"/>`);
  lines.push(`  <text x="${fmt(36 + (labelColW - 16) / 2)}" y="${fmt(topY + headerH / 2 + 5)}" font-size="14" font-weight="700" fill="${PALETTE.blue.dark}" text-anchor="middle">${escapeXml(timeSig)} 拍</text>`);

  // Slot background columns & header labels
  const bodyTop = topY + headerH;
  const bodyBottom = topY + gridH - 8;
  slots.forEach((slot, i) => {
    const x = gridLeft + i * slotW;
    let bg = 'none';
    let labelColor = PALETTE.neutral.subInk;
    if (slot.strength === 'strong') {
      bg = '#fffbeb';
      labelColor = PALETTE.rh.dark;
    } else if (slot.strength === 'medium') {
      bg = '#f0f9ff';
      labelColor = PALETTE.blue.dark;
    } else if (slot.strength === 'pickup') {
      bg = '#f8fafc';
      labelColor = PALETTE.neutral.subtle;
    }
    if (bg !== 'none') {
      lines.push(`  <rect x="${fmt(x)}" y="${fmt(topY + 2)}" width="${fmt(slotW)}" height="${fmt(gridH - 4)}" fill="${bg}"/>`);
    }
    // Vertical grid divider
    const lineColor = slot.barlineBefore ? PALETTE.neutral.ink : PALETTE.neutral.border;
    const lineW = slot.barlineBefore ? 2.4 : 1;
    lines.push(`  <line x1="${fmt(x)}" y1="${fmt(topY + 4)}" x2="${fmt(x)}" y2="${fmt(bodyBottom)}" stroke="${lineColor}" stroke-width="${lineW}"/>`);
    if (slot.barlineAfter) {
      lines.push(`  <line x1="${fmt(x + slotW)}" y1="${fmt(topY + 4)}" x2="${fmt(x + slotW)}" y2="${fmt(bodyBottom)}" stroke="${PALETTE.neutral.ink}" stroke-width="2.4"/>`);
    }
    // Header beat label & optional strength badge
    const cx = x + slotW / 2;
    lines.push(`  <text x="${fmt(cx)}" y="${fmt(topY + (slot.sub ? 18 : 24))}" font-size="13" font-weight="700" fill="${labelColor}" text-anchor="middle">${escapeXml(slot.label)}</text>`);
    if (slot.sub) {
      lines.push(`  <text x="${fmt(cx)}" y="${fmt(topY + 32)}" font-size="10.5" font-weight="600" fill="${PALETTE.neutral.subtle}" text-anchor="middle">${escapeXml(slot.sub)}</text>`);
    }
  });

  // Header horizontal rule
  lines.push(`  <line x1="36" y1="${fmt(bodyTop)}" x2="${gridRight - 4}" y2="${fmt(bodyTop)}" stroke="${PALETTE.neutral.borderStrong}" stroke-width="1.2"/>`);

  // Tracks & events
  tracks.forEach((track, ti) => {
    const ty = bodyTop + 8 + ti * (trackH + trackGap);
    const trackTone = resolveTone(track.tone || (ti === 0 ? 'rh' : 'lh'));
    lines.push(`  <text x="40" y="${fmt(ty + trackH / 2 + 4)}" font-size="13" font-weight="700" fill="${trackTone.dark}">${escapeXml(track.name)}</text>`);

    for (const ev of track.events || []) {
      const ex = gridLeft + ev.start * slotW + 3;
      const ew = Math.max(18, ev.span * slotW - 6);
      const eh = trackH - 10;
      const ey = ty + 5;
      const evTone = resolveTone(ev.tone || track.tone || (ti === 0 ? 'rh' : 'lh'));

      if (ev.kind === 'rest') {
        lines.push(`  <rect x="${fmt(ex)}" y="${fmt(ey)}" width="${fmt(ew)}" height="${fmt(eh)}" rx="8" fill="${PALETTE.neutral.dimKey}" stroke="${PALETTE.neutral.keyStroke}" stroke-width="1.5" stroke-dasharray="5 4"/>`);
        lines.push(`  <text x="${fmt(ex + ew / 2)}" y="${fmt(ey + eh / 2 + 4)}" font-size="12" font-weight="600" fill="${PALETTE.neutral.subtle}" text-anchor="middle">${escapeXml(ev.label || '休止')}</text>`);
      } else {
        const isSoft = Boolean(ev.soft);
        const fill = isSoft ? evTone.soft : evTone.fill;
        const stroke = isSoft ? evTone.border : evTone.dark;
        const textFill = isSoft ? evTone.dark : '#ffffff';
        lines.push(`  <rect x="${fmt(ex)}" y="${fmt(ey)}" width="${fmt(ew)}" height="${fmt(eh)}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`);
        if (ev.sublabel) {
          lines.push(`  <text x="${fmt(ex + ew / 2)}" y="${fmt(ey + eh / 2 - 2)}" font-size="12.5" font-weight="700" fill="${textFill}" text-anchor="middle">${escapeXml(ev.label || '')}</text>`);
          lines.push(`  <text x="${fmt(ex + ew / 2)}" y="${fmt(ey + eh / 2 + 13)}" font-size="10.5" font-weight="600" fill="${textFill}" text-anchor="middle">${escapeXml(ev.sublabel)}</text>`);
        } else if (ev.label) {
          lines.push(`  <text x="${fmt(ex + ew / 2)}" y="${fmt(ey + eh / 2 + 4.5)}" font-size="12.5" font-weight="700" fill="${textFill}" text-anchor="middle">${escapeXml(ev.label)}</text>`);
        }
      }

      if (ev.tieToNext) {
        const tx1 = ex + ew - 8;
        const tx2 = ex + ew + 14;
        const ty0 = ey + eh + 1;
        lines.push(`  <path d="M${fmt(tx1)} ${fmt(ty0)} Q${fmt((tx1 + tx2) / 2)} ${fmt(ty0 + 11)} ${fmt(tx2)} ${fmt(ty0)}" fill="none" stroke="${evTone.dark}" stroke-width="2.2"/>`);
      }
    }
  });

  return svgFrame({
    height: totalHeight,
    ariaLabel,
    title,
    subtitle,
    footer,
    body: lines.join('\n'),
  });
}

// ============================================================================
// Template 4: Timeline / Touch Mechanics / Voicing / Pedal Comparison Diagram
// Supports mode: 'bars' | 'tracks' | 'curve'
// ============================================================================
export function renderTimelineCompareDiagram({
  ariaLabel,
  title = '',
  subtitle = '',
  footer = '',
  height,
  mode = 'bars',
  bars = [],
  guides = [],
  axisLabels = [],
  lanes = [],
  callouts = [],
  panels = [],
}) {
  const topY = subtitle ? 66 : 52;
  const totalHeight = height || (mode === 'tracks' ? 290 : 275);
  const contentBottom = totalHeight - (footer ? 38 : 18);
  const cardH = contentBottom - topY;
  const lines = [];

  if (mode === 'bars') {
    lines.push(`  <rect x="28" y="${fmt(topY)}" width="704" height="${fmt(cardH)}" rx="10" fill="#ffffff" stroke="${PALETTE.neutral.borderStrong}" stroke-width="1.2"/>`);
    const chartLeft = 72;
    const chartRight = 702;
    const chartTop = topY + 26;
    const chartBottom = contentBottom - 44;
    const chartH = Math.max(60, chartBottom - chartTop);

    // Optional horizontal threshold guides (value 0..100)
    for (const g of guides) {
      const gy = chartBottom - (Math.max(0, Math.min(100, g.value)) / 100) * chartH;
      lines.push(`  <line x1="${chartLeft}" y1="${fmt(gy)}" x2="${chartRight}" y2="${fmt(gy)}" stroke="${PALETTE.neutral.borderStrong}" stroke-width="1.2" stroke-dasharray="5 4"/>`);
      if (g.label) {
        lines.push(`  <text x="${chartLeft - 8}" y="${fmt(gy + 4)}" font-size="11" font-weight="600" fill="${PALETTE.neutral.subtle}" text-anchor="end">${escapeXml(g.label)}</text>`);
      }
    }
    // Baseline
    lines.push(`  <line x1="${chartLeft}" y1="${fmt(chartBottom)}" x2="${chartRight}" y2="${fmt(chartBottom)}" stroke="${PALETTE.neutral.staffLine}" stroke-width="1.6"/>`);

    const count = Math.max(1, bars.length);
    const slotW = (chartRight - chartLeft) / count;
    const barW = Math.min(86, slotW * 0.56);

    bars.forEach((bar, i) => {
      const tone = resolveTone(bar.tone || 'blue');
      const pct = Math.max(4, Math.min(100, Number(bar.value ?? 50)));
      const bh = (pct / 100) * chartH;
      const cx = chartLeft + (i + 0.5) * slotW;
      const bx = cx - barW / 2;
      const by = chartBottom - bh;
      lines.push(`  <rect x="${fmt(bx)}" y="${fmt(by)}" width="${fmt(barW)}" height="${fmt(bh)}" rx="7" fill="${bar.soft ? tone.soft : tone.fill}" stroke="${tone.dark}" stroke-width="1.6"/>`);
      if (bar.valueLabel) {
        lines.push(`  <text x="${fmt(cx)}" y="${fmt(by - 7)}" font-size="12.5" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(bar.valueLabel)}</text>`);
      }
      if (bar.label) {
        lines.push(`  <text x="${fmt(cx)}" y="${fmt(chartBottom + 18)}" font-size="13" font-weight="700" fill="${PALETTE.neutral.ink}" text-anchor="middle">${escapeXml(bar.label)}</text>`);
      }
      if (bar.sublabel) {
        lines.push(`  <text x="${fmt(cx)}" y="${fmt(chartBottom + 34)}" font-size="11" font-weight="400" fill="${PALETTE.neutral.muted}" text-anchor="middle">${escapeXml(bar.sublabel)}</text>`);
      }
    });
  } else if (mode === 'tracks') {
    lines.push(`  <rect x="28" y="${fmt(topY)}" width="704" height="${fmt(cardH)}" rx="10" fill="#ffffff" stroke="${PALETTE.neutral.borderStrong}" stroke-width="1.2"/>`);
    const labelW = 112;
    const tlLeft = 28 + labelW;
    const tlRight = 716;
    const tlW = tlRight - tlLeft;
    const axisY = topY + 24;
    const steps = Math.max(1, axisLabels.length);

    axisLabels.forEach((lbl, i) => {
      const x = tlLeft + (i / steps) * tlW;
      lines.push(`  <line x1="${fmt(x)}" y1="${fmt(axisY + 6)}" x2="${fmt(x)}" y2="${fmt(contentBottom - 10)}" stroke="${PALETTE.neutral.border}" stroke-width="1.2" stroke-dasharray="4 4"/>`);
      lines.push(`  <text x="${fmt(x + tlW / steps / 2)}" y="${fmt(axisY)}" font-size="12" font-weight="700" fill="${PALETTE.neutral.subInk}" text-anchor="middle">${escapeXml(lbl)}</text>`);
    });

    const laneAreaH = contentBottom - axisY - 22;
    const laneCount = Math.max(1, lanes.length);
    const laneH = Math.min(48, (laneAreaH - (laneCount - 1) * 10) / laneCount);

    lanes.forEach((lane, li) => {
      const ly = axisY + 14 + li * (laneH + 10);
      const laneTone = resolveTone(lane.tone || (li === 0 ? 'rh' : li === 1 ? 'lh' : 'blue'));
      lines.push(`  <text x="40" y="${fmt(ly + laneH / 2 + 4)}" font-size="12.5" font-weight="700" fill="${laneTone.dark}">${escapeXml(lane.name)}</text>`);
      for (const seg of lane.segments || []) {
        const sx = tlLeft + (seg.start / steps) * tlW + 2;
        const sw = Math.max(16, ((seg.end - seg.start) / steps) * tlW - 4);
        const segTone = resolveTone(seg.tone || lane.tone || 'blue');
        const fill = seg.dashed ? PALETTE.neutral.dimKey : (seg.soft ? segTone.soft : segTone.fill);
        const stroke = seg.dashed ? PALETTE.neutral.keyStroke : segTone.dark;
        const textFill = seg.dashed ? PALETTE.neutral.muted : (seg.soft ? segTone.dark : '#ffffff');
        const dash = seg.dashed ? ' stroke-dasharray="4 3"' : '';
        lines.push(`  <rect x="${fmt(sx)}" y="${fmt(ly)}" width="${fmt(sw)}" height="${fmt(laneH)}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="1.5"${dash}/>`);
        if (seg.label) {
          lines.push(`  <text x="${fmt(sx + sw / 2)}" y="${fmt(ly + laneH / 2 + 4)}" font-size="11.5" font-weight="700" fill="${textFill}" text-anchor="middle">${escapeXml(seg.label)}</text>`);
        }
      }
    });

    for (const c of callouts) {
      const cx = tlLeft + (c.at / steps) * tlW;
      const tone = resolveTone(c.tone || 'red');
      lines.push(`  <line x1="${fmt(cx)}" y1="${fmt(axisY + 10)}" x2="${fmt(cx)}" y2="${fmt(contentBottom - 10)}" stroke="${tone.fill}" stroke-width="2" stroke-dasharray="3 3"/>`);
      if (c.label) {
        const cw = Math.min(260, Math.max(112, Math.ceil(estimateLabelWidth(c.label, 11) + 22)));
        const boxX = Math.max(36, Math.min(724 - cw, cx - cw / 2));
        lines.push(`  <rect x="${fmt(boxX)}" y="${fmt(contentBottom - 26)}" width="${fmt(cw)}" height="20" rx="10" fill="${tone.soft}" stroke="${tone.border}" stroke-width="1.2"/>`);
        lines.push(`  <text x="${fmt(boxX + cw / 2)}" y="${fmt(contentBottom - 12)}" font-size="11" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(c.label)}</text>`);
      }
    }
  } else if (mode === 'curve') {
    const count = Math.max(1, panels.length);
    const gap = 16;
    const panelW = (704 - gap * (count - 1)) / count;

    panels.forEach((panel, pi) => {
      const px = 28 + pi * (panelW + gap);
      const tone = resolveTone(panel.tone || 'blue');
      lines.push(`  <rect x="${fmt(px)}" y="${fmt(topY)}" width="${fmt(panelW)}" height="${fmt(cardH)}" rx="10" fill="#ffffff" stroke="${panel.highlight ? tone.border : PALETTE.neutral.borderStrong}" stroke-width="${panel.highlight ? 1.8 : 1.2}"/>`);
      if (panel.title) {
        lines.push(`  <text x="${fmt(px + 16)}" y="${fmt(topY + 24)}" font-size="13.5" font-weight="700" fill="${tone.dark}">${escapeXml(panel.title)}</text>`);
      }

      const plotLeft = px + 26;
      const plotRight = px + panelW - 26;
      const plotTop = topY + 42;
      const plotBottom = contentBottom - 36;
      const plotW = plotRight - plotLeft;
      const plotH = Math.max(50, plotBottom - plotTop);

      // Reference key-bed baseline
      lines.push(`  <line x1="${fmt(plotLeft)}" y1="${fmt(plotBottom)}" x2="${fmt(plotRight)}" y2="${fmt(plotBottom)}" stroke="${PALETTE.neutral.borderStrong}" stroke-width="1.4" stroke-dasharray="5 4"/>`);

      const pts = (panel.points || []).map(pt => ({
        x: plotLeft + pt.x * plotW,
        y: plotBottom - pt.y * plotH,
        label: pt.label || '',
      }));

      if (pts.length >= 2) {
        // Smooth quadratic polyline through midpoints
        let d = `M${fmt(pts[0].x)} ${fmt(pts[0].y)}`;
        if (pts.length === 2) {
          d += ` L${fmt(pts[1].x)} ${fmt(pts[1].y)}`;
        } else {
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i].x + pts[i + 1].x) / 2;
            const my = (pts[i].y + pts[i + 1].y) / 2;
            d += ` Q${fmt(pts[i].x)} ${fmt(pts[i].y)} ${fmt(mx)} ${fmt(my)}`;
          }
          const last = pts[pts.length - 1];
          d += ` T${fmt(last.x)} ${fmt(last.y)}`;
        }
        lines.push(`  <path d="${d}" fill="none" stroke="${tone.fill}" stroke-width="3" stroke-linecap="round"/>`);
      }

      for (const pt of pts) {
        lines.push(`  <circle cx="${fmt(pt.x)}" cy="${fmt(pt.y)}" r="5" fill="#ffffff" stroke="${tone.dark}" stroke-width="2.4"/>`);
        if (pt.label) {
          const ly = pt.y < plotTop + 18 ? pt.y + 18 : pt.y - 10;
          lines.push(`  <text x="${fmt(pt.x)}" y="${fmt(ly)}" font-size="11.5" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(pt.label)}</text>`);
        }
      }

      if (panel.caption) {
        lines.push(`  <text x="${fmt(px + panelW / 2)}" y="${fmt(contentBottom - 12)}" font-size="11.5" font-weight="600" fill="${PALETTE.neutral.muted}" text-anchor="middle">${escapeXml(panel.caption)}</text>`);
      }
    });
  } else {
    throw new Error(`不支持的时间轴/力学模板模式：${mode}`);
  }

  return svgFrame({
    height: totalHeight,
    ariaLabel,
    title,
    subtitle,
    footer,
    body: lines.join('\n'),
  });
}

// ============================================================================
// Template 5: Flow Steps / Musical Form / Transpose Table
// Supports mode: 'steps' | 'form' | 'table'
// ============================================================================
export function renderFlowOrTableDiagram({
  ariaLabel,
  title = '',
  subtitle = '',
  footer = '',
  height,
  mode = 'steps',
  steps = [],
  loopLabel = '',
  sections = [],
  columns = [],
  rows = [],
}) {
  const topY = subtitle ? 68 : 54;
  const lines = [];
  let totalHeight = height;

  if (mode === 'steps') {
    if (!steps.length) throw new Error('流程卡片缺少 steps');
    const cardH = 128;
    totalHeight = totalHeight || (topY + cardH + (loopLabel ? 46 : 16) + (footer ? 36 : 16));
    const arrowGap = 24;
    const count = steps.length;
    const cardW = (704 - arrowGap * (count - 1)) / count;

    steps.forEach((step, i) => {
      const x = 28 + i * (cardW + arrowGap);
      const tone = resolveTone(step.tone || (i === count - 1 ? 'lh' : i === 0 ? 'blue' : 'rh'));
      lines.push(`  <rect x="${fmt(x)}" y="${fmt(topY)}" width="${fmt(cardW)}" height="${fmt(cardH)}" rx="10" fill="#ffffff" stroke="${tone.border}" stroke-width="1.6"/>`);
      // Top color accent strip
      lines.push(`  <rect x="${fmt(x)}" y="${fmt(topY)}" width="${fmt(cardW)}" height="8" rx="4" fill="${tone.fill}"/>`);
      // Step badge circle
      const bx = x + 22;
      const by = topY + 30;
      lines.push(`  <circle cx="${fmt(bx)}" cy="${fmt(by)}" r="12" fill="${tone.soft}" stroke="${tone.fill}" stroke-width="1.6"/>`);
      lines.push(`  <text x="${fmt(bx)}" y="${fmt(by + 4.5)}" font-size="12.5" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(step.badge || String(i + 1))}</text>`);
      // Step title
      lines.push(`  <text x="${fmt(bx + 18)}" y="${fmt(by + 5)}" font-size="13.5" font-weight="700" fill="${PALETTE.neutral.ink}">${escapeXml(step.title)}</text>`);
      // Step body (supports multiline \n)
      if (step.desc) {
        lines.push(`  ${renderMultilineText({ x: x + 14, y: topY + 62, text: step.desc, fill: PALETTE.neutral.muted, size: 12, weight: 400, anchor: 'start', lineHeight: 17 })}`);
      }
      // Arrow to next card
      if (i < count - 1) {
        const ax1 = x + cardW + 3;
        const ax2 = x + cardW + arrowGap - 4;
        const ay = topY + cardH / 2;
        lines.push(`  <line x1="${fmt(ax1)}" y1="${fmt(ay)}" x2="${fmt(ax2)}" y2="${fmt(ay)}" stroke="${PALETTE.muted.fill}" stroke-width="2" marker-end="url(#arrow-muted)"/>`);
      }
    });

    if (loopLabel) {
      const y1 = topY + cardH + 6;
      const y2 = y1 + 20;
      const lx1 = 28 + cardW / 2;
      const lx2 = 732 - cardW / 2;
      const pillW = Math.min(640, Math.max(148, Math.ceil(estimateLabelWidth(loopLabel, 11.5) + 28)));
      lines.push(`  <path d="M${fmt(lx2)} ${fmt(y1)} L${fmt(lx2)} ${fmt(y2)} L${fmt(lx1)} ${fmt(y2)} L${fmt(lx1)} ${fmt(y1 + 2)}" fill="none" stroke="${PALETTE.blue.fill}" stroke-width="1.8" stroke-dasharray="5 3" marker-end="url(#arrow-blue)"/>`);
      lines.push(`  <rect x="${fmt((lx1 + lx2) / 2 - pillW / 2)}" y="${fmt(y2 - 11)}" width="${fmt(pillW)}" height="22" rx="11" fill="${PALETTE.blue.soft}" stroke="${PALETTE.blue.border}" stroke-width="1"/>`);
      lines.push(`  <text x="${fmt((lx1 + lx2) / 2)}" y="${fmt(y2 + 4)}" font-size="11.5" font-weight="700" fill="${PALETTE.blue.dark}" text-anchor="middle">${escapeXml(loopLabel)}</text>`);
    }
  } else if (mode === 'form') {
    if (!sections.length) throw new Error('曲式结构图缺少 sections');
    const blockTop = topY + 26;
    const blockH = 112;
    totalHeight = totalHeight || (blockTop + blockH + (footer ? 48 : 24));
    const totalWeight = sections.reduce((sum, s) => sum + (Number(s.weight) || 1), 0);
    const gap = 14;
    const availW = 704 - gap * (sections.length - 1);
    let curX = 28;

    sections.forEach((sec, i) => {
      const w = ((Number(sec.weight) || 1) / totalWeight) * availW;
      const tone = resolveTone(sec.tone || (i % 2 === 0 ? 'blue' : 'rh'));
      lines.push(`  <rect x="${fmt(curX)}" y="${fmt(blockTop)}" width="${fmt(w)}" height="${fmt(blockH)}" rx="12" fill="${tone.soft}" stroke="${tone.fill}" stroke-width="2"/>`);
      // Top pill badge
      if (sec.badge) {
        const pw = Math.min(w - 16, Math.max(54, sec.badge.length * 11 + 20));
        lines.push(`  <rect x="${fmt(curX + (w - pw) / 2)}" y="${fmt(blockTop - 14)}" width="${fmt(pw)}" height="24" rx="12" fill="${tone.fill}"/>`);
        lines.push(`  <text x="${fmt(curX + w / 2)}" y="${fmt(blockTop + 2)}" font-size="12.5" font-weight="700" fill="#ffffff" text-anchor="middle">${escapeXml(sec.badge)}</text>`);
      }
      lines.push(`  <text x="${fmt(curX + w / 2)}" y="${fmt(blockTop + 42)}" font-size="15" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(sec.title)}</text>`);
      if (sec.desc) {
        lines.push(`  ${renderMultilineText({ x: curX + w / 2, y: blockTop + 66, text: sec.desc, fill: PALETTE.neutral.subInk, size: 12, weight: 400, anchor: 'middle', lineHeight: 16 })}`);
      }
      if (i < sections.length - 1 && sec.arrowToNext !== false) {
        const ax1 = curX + w + 2;
        const ax2 = curX + w + gap - 3;
        const ay = blockTop + blockH / 2;
        lines.push(`  <line x1="${fmt(ax1)}" y1="${fmt(ay)}" x2="${fmt(ax2)}" y2="${fmt(ay)}" stroke="${PALETTE.muted.fill}" stroke-width="2" marker-end="url(#arrow-muted)"/>`);
      }
      curX += w + gap;
    });
  } else if (mode === 'table') {
    if (!columns.length || !rows.length) throw new Error('速查表缺少 columns 或 rows');
    const headerH = 38;
    const rowH = 38;
    const tableH = headerH + rows.length * rowH;
    totalHeight = totalHeight || (topY + tableH + (footer ? 42 : 20));

    const totalWeight = columns.reduce((sum, c) => sum + (Number(c.weight) || 1), 0);
    const colWidths = columns.map(c => ((Number(c.weight) || 1) / totalWeight) * 704);
    const colXs = [];
    let accX = 28;
    for (const w of colWidths) {
      colXs.push(accX);
      accX += w;
    }

    lines.push(`  <rect x="28" y="${fmt(topY)}" width="704" height="${fmt(tableH)}" rx="10" fill="#ffffff" stroke="${PALETTE.neutral.borderStrong}" stroke-width="1.2"/>`);
    // Header background
    lines.push(`  <path d="M38 ${fmt(topY)} L722 ${fmt(topY)} Q732 ${fmt(topY)} 732 ${fmt(topY + 10)} L732 ${fmt(topY + headerH)} L28 ${fmt(topY + headerH)} L28 ${fmt(topY + 10)} Q28 ${fmt(topY)} 38 ${fmt(topY)} Z" fill="${PALETTE.blue.soft}"/>`);

    columns.forEach((col, ci) => {
      const cx = colXs[ci] + colWidths[ci] / 2;
      lines.push(`  <text x="${fmt(cx)}" y="${fmt(topY + headerH / 2 + 5)}" font-size="13" font-weight="700" fill="${PALETTE.blue.dark}" text-anchor="middle">${escapeXml(col.label ?? col)}</text>`);
      if (ci > 0) {
        lines.push(`  <line x1="${fmt(colXs[ci])}" y1="${fmt(topY)}" x2="${fmt(colXs[ci])}" y2="${fmt(topY + tableH)}" stroke="${PALETTE.neutral.border}" stroke-width="1"/>`);
      }
    });

    rows.forEach((row, ri) => {
      const ry = topY + headerH + ri * rowH;
      if (ri % 2 === 1) {
        lines.push(`  <rect x="29" y="${fmt(ry)}" width="702" height="${fmt(rowH)}" fill="#f8fafc"/>`);
      }
      lines.push(`  <line x1="28" y1="${fmt(ry)}" x2="732" y2="${fmt(ry)}" stroke="${PALETTE.neutral.border}" stroke-width="1"/>`);
      row.forEach((cell, ci) => {
        const cx = colXs[ci] + colWidths[ci] / 2;
        const cy = ry + rowH / 2 + 4.5;
        const isObj = typeof cell === 'object' && cell !== null;
        const text = isObj ? cell.text : cell;
        const tone = isObj && cell.tone ? resolveTone(cell.tone) : null;
        if (tone && cell.pill) {
          const pw = Math.min(colWidths[ci] - 12, Math.max(44, Math.ceil(estimateLabelWidth(text, 12.5) + 20)));
          lines.push(`  <rect x="${fmt(cx - pw / 2)}" y="${fmt(ry + 7)}" width="${fmt(pw)}" height="${fmt(rowH - 14)}" rx="6" fill="${tone.soft}" stroke="${tone.border}" stroke-width="1"/>`);
          lines.push(`  <text x="${fmt(cx)}" y="${fmt(cy)}" font-size="12.5" font-weight="700" fill="${tone.dark}" text-anchor="middle">${escapeXml(text)}</text>`);
        } else {
          const fill = tone ? tone.dark : (ci === 0 ? PALETTE.neutral.ink : PALETTE.neutral.subInk);
          const weight = (ci === 0 || (isObj && cell.bold)) ? 700 : 500;
          lines.push(`  <text x="${fmt(cx)}" y="${fmt(cy)}" font-size="12.5" font-weight="${weight}" fill="${fill}" text-anchor="middle">${escapeXml(text)}</text>`);
        }
      });
    });
  } else {
    throw new Error(`不支持的流程/表格模板模式：${mode}`);
  }

  return svgFrame({
    height: totalHeight,
    ariaLabel,
    title,
    subtitle,
    footer,
    body: lines.join('\n'),
  });
}
