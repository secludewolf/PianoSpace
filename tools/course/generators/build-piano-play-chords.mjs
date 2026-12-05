// Reproducible generator for courses/piano-play-chords/ (v2.0.0, PC01–PC03, 3 units, 13 lessons).
// Paradigm F (Pop Chords Matrix Progression): 4–5 interleaved stages per lesson, 6–8 visible exercises/lesson.
// 100% v1.0.0 ID preservation (units, lessons, S01–S13, P01–P13, DEMO-PC*, EX-PC*, REM-PC*, CHK-PC*).
// 10 original SVGs + 53 MusicXMLs (26 preserved S/P + 27 new chord/texture/transposition/improv scores),
// 94 visible exercises (64 required + 30 optional) + 14 hidden 0.75x remediations, all within 61-key C2–C7.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMusicXml } from '../lib/musicxml-builder.mjs';
import {
  PALETTE,
  escapeXml,
  midiToNoteName,
  noteToMidi,
  renderFlowOrTableDiagram,
  renderKeyboardDiagram,
  renderRhythmGridDiagram,
  resolveTone,
  svgFrame,
} from '../lib/svg-kit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const COURSE_DIR = path.join(REPO_ROOT, 'courses', 'piano-play-chords');
const PC01_DIR = path.join(COURSE_DIR, 'units', 'PC01');
const PC02_DIR = path.join(COURSE_DIR, 'units', 'PC02');
const PC03_DIR = path.join(COURSE_DIR, 'units', 'PC03');

function writeUtf8(filePath, content) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, 'utf8');
}

function writeJson(filePath, data) {
  writeUtf8(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

function writeMd(filePath, lines) {
  writeUtf8(filePath, `${lines.join('\n')}\n`);
}

function block(type, ref) {
  return ['```pianospace', `type: ${type}`, `ref: ${ref}`, '```', ''];
}

function fmt(n) {
  const r = Math.round(Number(n) * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
}

function mkWait(score, title, hand, { speed = 0.85, maxWrongCount = 2, otherHand = null } = {}) {
  return {
    score,
    title,
    mode: 'wait',
    hand,
    speed,
    layout: 'combined',
    sounds: { otherHand: otherHand ?? (hand === 'both'), demo: false, metronome: false },
    requiredCapabilities: ['practice.wait'],
    passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount },
  };
}

function mkRhythm(score, title, hand, {
  speed = 0.9,
  difficulty = 'relaxed',
  caps = ['practice.rhythm'],
  passRules = { requireComplete: true, maxMissed: 1, maxExtra: 2 },
  otherHand = null,
  remediationRef = null,
} = {}) {
  const ex = {
    score,
    title,
    mode: 'rhythm',
    hand,
    speed,
    difficulty,
    layout: 'combined',
    sounds: { otherHand: otherHand ?? (hand === 'both'), demo: false, metronome: true },
    requiredCapabilities: caps,
    passRules,
  };
  if (remediationRef) ex.remediationRef = remediationRef;
  return ex;
}

// Reusable 2x2 chord-keyboard card composer built on svg-kit primitives.
function renderChordCardsSvg({
  ariaLabel,
  title,
  subtitle = '',
  footer = '',
  startNote = 'F2',
  endNote = 'G3',
  cards = [],
}) {
  const minMidi = noteToMidi(startNote);
  const maxMidi = noteToMidi(endNote);
  const blackPcs = new Set([1, 3, 6, 8, 10]);
  const whiteKeys = [];
  const blackKeys = [];
  for (let m = minMidi; m <= maxMidi; m++) {
    const pc = ((m % 12) + 12) % 12;
    if (blackPcs.has(pc)) blackKeys.push({ midi: m, name: midiToNoteName(m) });
    else whiteKeys.push({ midi: m, name: midiToNoteName(m) });
  }

  const cardW = 344;
  const cardH = 142;
  const gapX = 16;
  const gapY = 14;
  const topY = subtitle ? 66 : 52;
  const rows = Math.ceil(cards.length / 2);
  const totalHeight = topY + rows * cardH + Math.max(0, rows - 1) * gapY + (footer ? 42 : 20);

  const lines = [];
  cards.forEach((card, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = 28 + col * (cardW + gapX);
    const cy = topY + row * (cardH + gapY);
    const cardTone = resolveTone(card.tone || 'lh');

    lines.push(`  <rect x="${fmt(cx)}" y="${fmt(cy)}" width="${cardW}" height="${cardH}" rx="10" fill="#ffffff" stroke="${cardTone.border}" stroke-width="1.5"/>`);

    const pillW = Math.max(48, String(card.symbol).length * 9 + 18);
    lines.push(`  <rect x="${fmt(cx + 12)}" y="${fmt(cy + 10)}" width="${fmt(pillW)}" height="24" rx="6" fill="${cardTone.fill}"/>`);
    lines.push(`  <text x="${fmt(cx + 12 + pillW / 2)}" y="${fmt(cy + 26.5)}" font-size="13" font-weight="700" fill="#ffffff" text-anchor="middle">${escapeXml(card.symbol)}</text>`);
    lines.push(`  <text x="${fmt(cx + 20 + pillW)}" y="${fmt(cy + 26)}" font-size="12" font-weight="700" fill="${PALETTE.neutral.ink}">${escapeXml(card.notesLabel || '')}</text>`);
    if (card.badge) {
      lines.push(`  <text x="${fmt(cx + cardW - 12)}" y="${fmt(cy + 26)}" font-size="11" font-weight="700" fill="${cardTone.dark}" text-anchor="end">${escapeXml(card.badge)}</text>`);
    }

    const availW = cardW - 28;
    const whiteW = Math.min(34, availW / whiteKeys.length);
    const kbW = whiteW * whiteKeys.length;
    const kbX = cx + (cardW - kbW) / 2;
    const kbY = cy + 44;
    const kbH = 86;
    const blackW = whiteW * 0.62;
    const blackH = kbH * 0.58;

    const hlMap = new Map();
    for (const hl of card.highlights || []) hlMap.set(noteToMidi(hl.note), hl);

    const keyGeom = new Map();
    whiteKeys.forEach((wk, i) => {
      const kx = kbX + i * whiteW;
      keyGeom.set(wk.midi, { x: kx, w: whiteW, cx: kx + whiteW / 2 });
      const hl = hlMap.get(wk.midi);
      let fill = '#ffffff';
      let stroke = PALETTE.neutral.keyStroke;
      let strokeW = 1.2;
      let labelFill = PALETTE.neutral.subtle;
      if (hl) {
        const t = resolveTone(hl.tone || card.tone || 'lh');
        fill = hl.soft ? t.soft : t.fill;
        stroke = t.dark;
        strokeW = 1.7;
        labelFill = hl.soft ? t.dark : '#ffffff';
      }
      lines.push(`  <rect x="${fmt(kx)}" y="${fmt(kbY)}" width="${fmt(whiteW)}" height="${kbH}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>`);
      if (hl?.finger) {
        const fy = kbY + kbH - 30;
        const t = resolveTone(hl.tone || card.tone || 'lh');
        lines.push(`  <circle cx="${fmt(kx + whiteW / 2)}" cy="${fmt(fy)}" r="8.5" fill="${hl.soft ? t.fill : '#ffffff'}" stroke="${stroke}" stroke-width="1.1"/>`);
        lines.push(`  <text x="${fmt(kx + whiteW / 2)}" y="${fmt(fy + 3.5)}" font-size="10.5" font-weight="700" fill="${hl.soft ? '#ffffff' : t.dark}" text-anchor="middle">${escapeXml(hl.finger)}</text>`);
      }
      const keyLbl = hl?.label ?? (wk.name.startsWith('C') ? wk.name : '');
      if (keyLbl) {
        lines.push(`  <text x="${fmt(kx + whiteW / 2)}" y="${fmt(kbY + kbH - 8)}" font-size="10" font-weight="700" fill="${labelFill}" text-anchor="middle">${escapeXml(keyLbl)}</text>`);
      }
    });

    for (const bk of blackKeys) {
      const lw = keyGeom.get(bk.midi - 1);
      const rw = keyGeom.get(bk.midi + 1);
      const bcx = lw ? lw.x + lw.w : (rw ? rw.x : null);
      if (bcx === null) continue;
      const hl = hlMap.get(bk.midi);
      const fill = hl ? resolveTone(hl.tone || card.tone || 'lh').fill : PALETTE.neutral.blackKey;
      lines.push(`  <rect x="${fmt(bcx - blackW / 2)}" y="${fmt(kbY)}" width="${fmt(blackW)}" height="${fmt(blackH)}" rx="2" fill="${fill}"/>`);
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
// 1. course.json (v2.0.0)
// ============================================================================
writeJson(path.join(COURSE_DIR, 'course.json'), {
  formatVersion: 1,
  courseId: 'piano-play-chords',
  contentVersion: '2.0.0',
  title: '流行和弦、伴奏织体与简易即兴',
  summary: '琴间 v2 技能树流行和弦与实用编配主线课程包（v2.0.0 五阶讲练穿插版：PC01 万能四和弦柱式 ＋ PC02 就近转位与伴奏织体 ＋ PC03 七和弦、移调与即兴，共 3 单元 13 节微课、94 项递增练习）。每课遵循「左手微抓握 → 左手自动驾驶 → 右手与双手初合 → 完整流行编配 → 变奏/移调/即兴延伸」五阶路径，分层必做与推荐可选，平滑打通自主配伴奏与五声音阶即兴。',
  isTestCourse: false,
  track: 'play-chords',
  order: 70,
  units: ['PC01', 'PC02', 'PC03'],
});

// ============================================================================
// 2. Unit PC01: 2 SVGs + 15 MusicXMLs (8 S/P + 7 micro-drills) + unit.json + L01–L04
// ============================================================================
writeUtf8(path.join(PC01_DIR, 'media/pop-chords-cgaf.svg'), renderChordCardsSvg({
  ariaLabel: '流行万能四和弦 C、G、Am、F 左手原位三和弦键位与 5-3-1 指法图',
  title: '万能四和弦：C / G / Am / F 原位键位与左手 5-3-1 指法',
  subtitle: '全部位于低音区 F2–G3，白键隔一键按三音；绿色为明亮大三和弦，蓝色为柔和抒情小三和弦',
  footer: '口诀：先用左手 5 指（小指）找准和弦字母同名根音，3 指与 1 指自然顺势落键',
  startNote: 'F2',
  endNote: 'G3',
  cards: [
    {
      symbol: 'C',
      notesLabel: 'C3 · E3 · G3',
      badge: '明亮主和弦 · 5-3-1',
      tone: 'lh',
      highlights: [
        { note: 'C3', finger: '5', label: 'C3' },
        { note: 'E3', finger: '3', label: 'E3' },
        { note: 'G3', finger: '1', label: 'G3' },
      ],
    },
    {
      symbol: 'G',
      notesLabel: 'G2 · B2 · D3',
      badge: '明朗属和弦 · 5-3-1',
      tone: 'lh',
      highlights: [
        { note: 'G2', finger: '5', label: 'G2' },
        { note: 'B2', finger: '3', label: 'B2' },
        { note: 'D3', finger: '1', label: 'D3' },
      ],
    },
    {
      symbol: 'Am',
      notesLabel: 'A2 · C3 · E3',
      badge: '抒情小三 · 5-3-1',
      tone: 'blue',
      highlights: [
        { note: 'A2', finger: '5', label: 'A2' },
        { note: 'C3', finger: '3', label: 'C3' },
        { note: 'E3', finger: '1', label: 'E3' },
      ],
    },
    {
      symbol: 'F',
      notesLabel: 'F2 · A2 · C3',
      badge: '温暖下属 · 5-3-1',
      tone: 'lh',
      highlights: [
        { note: 'F2', finger: '5', label: 'F2' },
        { note: 'A2', finger: '3', label: 'A2' },
        { note: 'C3', finger: '1', label: 'C3' },
      ],
    },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'media/chord-rhythm-patterns.svg'), renderRhythmGridDiagram({
  ariaLabel: '三种入门流行柱式伴奏节奏型对比图：整小节铺底、二分推进与四分脉冲',
  title: '流行柱式伴奏三阶推进：同一和弦的三种情绪节奏',
  subtitle: '以 4/4 拍 C 和弦为例，按「前奏铺底 → 主歌推进 → 副歌高潮」层层升温',
  footer: '伴奏音量控制在右手的 30% 左右，手腕随拍点柔和下沉，避免僵硬砸键',
  timeSig: '4/4',
  slots: [
    { label: '第 1 拍', sub: '强', strength: 'strong' },
    { label: '第 2 拍', sub: '弱' },
    { label: '第 3 拍', sub: '次强', strength: 'medium' },
    { label: '第 4 拍', sub: '弱' },
  ],
  tracks: [
    {
      name: '① 整小节铺底',
      tone: 'blue',
      events: [
        { start: 0, span: 4, label: '全音符和弦（按满 4 拍）', sublabel: '适用：抒情前奏 / 尾声', soft: true },
      ],
    },
    {
      name: '② 二分推进',
      tone: 'lh',
      events: [
        { start: 0, span: 2, label: '柱式 2 拍', sublabel: '强拍落稳' },
        { start: 2, span: 2, label: '柱式 2 拍', sublabel: '次强轻推', soft: true },
      ],
    },
    {
      name: '③ 四分脉冲',
      tone: 'rh',
      events: [
        { start: 0, span: 1, label: '重落', sublabel: '1' },
        { start: 1, span: 1, label: '轻推', sublabel: '2', soft: true },
        { start: 2, span: 1, label: '中落', sublabel: '3' },
        { start: 3, span: 1, label: '轻推', sublabel: '4', soft: true },
      ],
    },
  ],
}));

// PC01 Preserved Scores (S01–S04, P01–P04)
writeUtf8(path.join(PC01_DIR, 'scores/cg-chord-switch.musicxml'), buildMusicXml({
  title: 'C 与 G 切换',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 80,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h.(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/play-down-in-the-valley.musicxml'), buildMusicXml({
  title: '顺流而下（Down in the Valley）',
  composer: '美国传统民谣（公版旋律，PianoSpace C/G 伴奏简编）',
  keyFifths: 0,
  time: '3/4',
  bpm: 84,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G4:q(1) C5:q(3) D5:q(4)', lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:h.(5)', lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(5) D5:q(4) C5:q(3)', lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:h.(4)', lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(4) B4:q(2) G4:q(1)', lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:h.(4)', lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(4) C5:q(3) B4:q(2)', lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C5:h.(3)', lh: '[C3,E3,G3]:h.(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/four-chords-loop.musicxml'), buildMusicXml({
  title: '万能四和弦循环',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/play-starlight-diary.musicxml'), buildMusicXml({
  title: '星空日记',
  composer: 'PianoSpace 原创流行抒情小品',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(5) D5:q(4) C5:h(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(4) B4:q(2) G4:h(1)', lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:q(3) D5:q(4) E5:q(5) C5:q(3)', lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:h(1) C5:h(3)', lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(5) D5:q(4) C5:q(3) G4:q(1)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(4) C5:q(3) B4:h(2)', lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:q(1) C5:q(3) D5:q(4) C5:q(3)', lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C5:w(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/city-pulse.musicxml'), buildMusicXml({
  title: '城市心跳',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 82,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:h(5,3,1) [G2,B2,D3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:h(5,3,1) [A2,C3,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:h(5,3,1) [F2,A2,C3]:h' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:q(5,3,1) [C3,E3,G3]:q [C3,E3,G3]:q [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:q(5,3,1) [G2,B2,D3]:q [G2,B2,D3]:q [G2,B2,D3]:q' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:q(5,3,1) [F2,A2,C3]:q [F2,A2,C3]:q [F2,A2,C3]:q' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:q(5,3,1) [C3,E3,G3]:q [C3,E3,G3]:h' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/play-sunny-avenue.musicxml'), buildMusicXml({
  title: '阳光大道',
  composer: 'PianoSpace 原创流行轻摇滚小品',
  keyFifths: 0,
  time: '4/4',
  bpm: 86,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G4:q(1) C5:q(3) E5:h(5)', lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(4) D5:q(4) B4:h(2)', lh: '[G2,B2,D3]:h(5,3,1) [G2,B2,D3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:q(3) C5:q(3) B4:q(2) A4:q(1)', lh: '[A2,C3,E3]:h(5,3,1) [A2,C3,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:q(1) C5:q(3) C5:h(3)', lh: '[F2,A2,C3]:h(5,3,1) [F2,A2,C3]:h' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(5) E5:q(5) D5:q(4) C5:q(3)', lh: '[C3,E3,G3]:q(5,3,1) [C3,E3,G3]:q [C3,E3,G3]:q [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(4) D5:q(4) B4:q(2) G4:q(1)', lh: '[G2,B2,D3]:q(5,3,1) [G2,B2,D3]:q [G2,B2,D3]:q [G2,B2,D3]:q' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'C5:q(3) C5:q(3) A4:q(1) C5:q(3)', lh: '[F2,A2,C3]:q(5,3,1) [F2,A2,C3]:q [F2,A2,C3]:q [F2,A2,C3]:q' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(5) D5:q(4) C5:h(3)', lh: '[C3,E3,G3]:q(5,3,1) [C3,E3,G3]:q [C3,E3,G3]:h' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/cafe-waltz-chords.musicxml'), buildMusicXml({
  title: '午后咖啡馆',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 80,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:q(5) [E3,G3]:q(3,1) [E3,G3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:q(5) [C3,E3]:q(3,1) [C3,E3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: 'F2:q(5) [A2,C3]:q(3,1) [A2,C3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:q(5) [B2,D3]:q(3,1) [B2,D3]:q(3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/play-sea-breeze-letter.musicxml'), buildMusicXml({
  title: '海风来信',
  composer: 'PianoSpace 原创流行抒情编配（PC01 毕业曲）',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  auditCapabilities: ['practice.duration', 'practice.dynamics'],
  measures: [
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:h(5) D5:q(4) C5:q(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:h(4) B4:h(2)', lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:h(3) B4:q(2) A4:q(1)', lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:h(1) C5:h(3)', lh: '[F2,A2,C3]:w(5,3,1)' },
    { dynamics: 'mf', harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(5) E5:q(5) D5:q(4) C5:q(3)', lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(4) D5:q(4) B4:h(2)', lh: '[G2,B2,D3]:h(5,3,1) [G2,B2,D3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:q(3) D5:q(4) E5:q(5) C5:q(3)', lh: '[A2,C3,E3]:h(5,3,1) [A2,C3,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:q(1) C5:q(3) D5:h(4)', lh: '[F2,A2,C3]:h(5,3,1) [F2,A2,C3]:h' },
    { dynamics: 'f', harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G5:q(5) E5:q(3) D5:q(2) C5:q(1)', lh: '[C3,E3,G3]:q(5,3,1) [C3,E3,G3]:q [C3,E3,G3]:q [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(4) D5:q(4) E5:q(5) D5:q(4)', lh: '[G2,B2,D3]:q(5,3,1) [G2,B2,D3]:q [G2,B2,D3]:q [G2,B2,D3]:q' },
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'F' }], rh: 'C5:h(3) A4:h(1)', lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G4:h(1) C5:h(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
  ],
}));

// PC01 New v2.0.0 Micro-Drills (7 LH-only grand-staff scores)
writeUtf8(path.join(PC01_DIR, 'scores/w01a-lh-c-triad-land.musicxml'), buildMusicXml({
  title: '热身：左手 C 原位三和弦稳落',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h.(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/w01b-lh-cg-slow-switch.musicxml'), buildMusicXml({
  title: '热身：左手 C ↔ G 慢速切换',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:h.(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/w02a-lh-am-f-switch.musicxml'), buildMusicXml({
  title: '热身：新和弦 Am ↔ F 微切换',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/w02b-lh-g-am-f-bridge.musicxml'), buildMusicXml({
  title: '热身：G → Am → F → C 过渡桥',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/w03a-lh-half-pulse.musicxml'), buildMusicXml({
  title: '热身：左手二分柱式稳脉冲',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:h(5,3,1) [G2,B2,D3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:h(5,3,1) [A2,C3,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:h(5,3,1) [F2,A2,C3]:h' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/w03b-lh-quarter-pulse.musicxml'), buildMusicXml({
  title: '热身：左手四分流行推进脉冲',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:q(5,3,1) [C3,E3,G3]:q [C3,E3,G3]:q [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:q(5,3,1) [G2,B2,D3]:q [G2,B2,D3]:q [G2,B2,D3]:q' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:q(5,3,1) [A2,C3,E3]:q [A2,C3,E3]:q [A2,C3,E3]:q' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:q(5,3,1) [C3,E3,G3]:q [C3,E3,G3]:h' },
  ],
}));

writeUtf8(path.join(PC01_DIR, 'scores/w04a-lh-waltz-cg.musicxml'), buildMusicXml({
  title: '热身：左手 3/4 根音＋双音三拍摇摆',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:q(5) [E3,G3]:q(3,1) [E3,G3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:q(5) [E3,G3]:q(3,1) [E3,G3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:q(5) [B2,D3]:q(3,1) [B2,D3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:q(5) [E3,G3]:q(3,1) [E3,G3]:q(3,1)' },
  ],
}));

// PC01 unit.json (v2.0.0)
writeJson(path.join(PC01_DIR, 'unit.json'), {
  unitId: 'PC01',
  level: 'Lv.2',
  stage: 'Lv.2 · 流行入门',
  title: '演奏 · 和弦 1：万能四和弦与柱式伴奏',
  goals: [
    '牢记 C、G、Am、F 四个原位三和弦的键位、和弦符号与左手 5-3-1 换手落点',
    '通过五阶讲练穿插掌握整小节铺底、二分推进、四分脉冲与 3/4 华尔兹四种入门伴奏律动，稳托右手唱出流行主旋律',
  ],
  prerequisites: ['piano-integration:I01', 'piano-foundations:F02', 'piano-technique:T02'],
  nextUnits: ['PC02', 'piano-rhythm:B02', 'piano-technique:T03'],
  scores: {
    S01: { file: 'scores/cg-chord-switch.musicxml', title: 'C 与 G 切换（3/4 柱式）' },
    P01: { file: 'scores/play-down-in-the-valley.musicxml', title: '顺流而下（Down in the Valley）' },
    W01A: { file: 'scores/w01a-lh-c-triad-land.musicxml', title: '热身：左手 C 三和弦稳落' },
    W01B: { file: 'scores/w01b-lh-cg-slow-switch.musicxml', title: '热身：左手 C ↔ G 慢速切换' },
    S02: { file: 'scores/four-chords-loop.musicxml', title: '万能四和弦循环（C–G–Am–F）' },
    P02: { file: 'scores/play-starlight-diary.musicxml', title: '星空日记（流行抒情 8 小节）' },
    W02A: { file: 'scores/w02a-lh-am-f-switch.musicxml', title: '热身：新和弦 Am ↔ F 微切换' },
    W02B: { file: 'scores/w02b-lh-g-am-f-bridge.musicxml', title: '热身：G → Am → F → C 过渡桥' },
    S03: { file: 'scores/city-pulse.musicxml', title: '城市心跳（二分→四分脉冲）' },
    P03: { file: 'scores/play-sunny-avenue.musicxml', title: '阳光大道（流行轻摇滚 8 小节）' },
    W03A: { file: 'scores/w03a-lh-half-pulse.musicxml', title: '热身：左手二分柱式稳脉冲' },
    W03B: { file: 'scores/w03b-lh-quarter-pulse.musicxml', title: '热身：左手四分流行推进脉冲' },
    S04: { file: 'scores/cafe-waltz-chords.musicxml', title: '午后咖啡馆（3/4 根音＋双音）' },
    P04: { file: 'scores/play-sea-breeze-letter.musicxml', title: '海风来信（PC01 毕业曲 12 小节）' },
    W04A: { file: 'scores/w04a-lh-waltz-cg.musicxml', title: '热身：左手 3/4 根音＋双音三拍摇摆' },
  },
  lessons: [
    {
      lessonId: 'L01',
      title: '第 1 课：万能和弦第一步：C 与 G 柱式切换',
      file: 'L01.md',
      requiredSteps: ['EX-PC01-01', 'EX-PC01-L01-D1', 'EX-PC01-P01', 'EX-PC01-P01R'],
    },
    {
      lessonId: 'L02',
      title: '第 2 课：加入 Am 与 F：解锁 C–G–Am–F 万能流行进行',
      file: 'L02.md',
      requiredSteps: ['EX-PC01-02', 'EX-PC01-02R', 'EX-PC01-L02-D1', 'EX-PC01-L02-PW', 'EX-PC01-P02', 'CHK-PC01-02'],
    },
    {
      lessonId: 'L03',
      title: '第 3 课：流行柱式节奏推进（二分与四分脉冲伴奏）',
      file: 'L03.md',
      requiredSteps: ['EX-PC01-L03-S1', 'EX-PC01-03', 'EX-PC01-L03-D1', 'EX-PC01-L03-PW', 'EX-PC01-P03'],
    },
    {
      lessonId: 'L04',
      title: '第 4 课：3/4 拍三拍伴奏雏形与 PC01 毕业曲《海风来信》',
      file: 'L04.md',
      requiredSteps: ['EX-PC01-L04-S1', 'EX-PC01-04', 'EX-PC01-L04-D1', 'EX-PC01-L04-PW', 'EX-PC01-P04', 'CHK-PC01-04'],
    },
  ],
  demos: {
    'DEMO-PC01-01': { score: 'S01', title: '示范：左手 C 与 G 柱式切换', speed: 0.9 },
    'DEMO-PC01-P01': { score: 'P01', title: '示范：《顺流而下》3/4 民谣伴奏版', speed: 0.9 },
    'DEMO-PC01-02': { score: 'S02', title: '示范：左手 C–G–Am–F 万能四和弦循环', speed: 0.9 },
    'DEMO-PC01-P02': { score: 'P02', title: '示范：原创流行抒情《星空日记》', speed: 0.9 },
    'DEMO-PC01-03': { score: 'S03', title: '示范：《城市心跳》二分与四分柱式脉冲', speed: 0.9 },
    'DEMO-PC01-P03': { score: 'P03', title: '示范：原创流行轻摇滚《阳光大道》', speed: 0.9 },
    'DEMO-PC01-04': { score: 'S04', title: '示范：《午后咖啡馆》3/4 根音＋双音伴奏', speed: 0.9 },
    'DEMO-PC01-P04': { score: 'P04', title: '示范：PC01 毕业流行编配《海风来信》', speed: 0.9 },
  },
  exercises: {
    // L01 (6 visible + 1 REM)
    'EX-PC01-L01-W1': mkWait('W01A', '单手热身：左手 C 三和弦 5-3-1 齐落（4 小节）', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC01-L01-W2': mkRhythm('W01B', '切换热身：左手 C ↔ G 慢速跟拍换手（4 小节）', 'L', { speed: 0.85, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 1 } }),
    'EX-PC01-01': mkWait('S01', '等我弹：左手 C 与 G 原位三和弦齐按切换', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC01-L01-D1': mkRhythm('P01', '右手独立：《顺流而下》3/4 拍主旋律跟拍', 'R', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC01-P01': mkWait('P01', '等我弹：双手合手熟悉《顺流而下》', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC01-P01R': mkRhythm('P01', '跟拍长音：完整演奏《顺流而下》', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
      remediationRef: 'REM-PC01-P01',
    }),
    'REM-PC01-P01': mkRhythm('P01', '慢速补练（0.75×）：《顺流而下》', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),

    // L02 (7 visible + 2 REM)
    'EX-PC01-L02-W1': mkWait('W02A', '新和弦热身：左手 Am ↔ F 柱式微切换（4 小节）', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC01-L02-W2': mkWait('W02B', '衔接热身：G → Am → F → C 换手过渡桥（4 小节）', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC01-02': mkWait('S02', '等我弹：左手熟悉 C–G–Am–F 四个落点', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC01-02R': mkRhythm('S02', '跟拍换手：左手不断拍循环 C–G–Am–F', 'L', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
      remediationRef: 'REM-PC01-02',
    }),
    'REM-PC01-02': mkRhythm('S02', '慢速补练（0.75×）：万能四和弦循环', 'L', {
      speed: 0.75,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
    }),
    'EX-PC01-L02-D1': mkRhythm('P02', '右手独立：《星空日记》流行主旋律跟拍', 'R', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC01-L02-PW': mkWait('P02', '双手初合：《星空日记》等我弹对齐换和弦', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC01-P02': mkRhythm('P02', '跟拍长音：双手弹唱《星空日记》', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
      remediationRef: 'REM-PC01-P02',
    }),
    'REM-PC01-P02': mkRhythm('P02', '慢速补练（0.75×）：《星空日记》', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),

    // L03 (7 visible + 1 REM)
    'EX-PC01-L03-W1': mkRhythm('W03A', '柱式热身：左手二分脉冲稳推（4 小节）', 'L', { speed: 0.85, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC01-L03-W2': mkRhythm('W03B', '柱式热身：左手四分流行踩点（4 小节）', 'L', { speed: 0.85, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC01-L03-S1': mkWait('S03', '等我弹：左手慢速核对《城市心跳》切档点', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC01-03': mkRhythm('S03', '跟拍推进：左手《城市心跳》二分切四分脉冲', 'L', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 },
    }),
    'EX-PC01-L03-D1': mkRhythm('P03', '右手独立：《阳光大道》轻摇滚主旋律跟拍', 'R', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC01-L03-PW': mkWait('P03', '双手初合：《阳光大道》等我弹对齐二分→四分', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC01-P03': mkRhythm('P03', '跟拍演奏：双手流行轻摇滚《阳光大道》', 'both', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 },
      remediationRef: 'REM-PC01-P03',
    }),
    'REM-PC01-P03': mkRhythm('P03', '慢速补练（0.75×）：《阳光大道》', 'both', {
      speed: 0.75,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 },
    }),

    // L04 (7 visible + 1 REM)
    'EX-PC01-L04-W1': mkRhythm('W04A', '华尔兹热身：左手“低音＋双音”三拍摇摆（4 小节）', 'L', { speed: 0.85, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC01-L04-S1': mkWait('S04', '等我弹：左手定位《午后咖啡馆》四和弦根音与双音', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC01-04': mkRhythm('S04', '跟拍三拍：左手《午后咖啡馆》根音＋双音', 'L', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
    }),
    'EX-PC01-L04-D1': mkRhythm('P04', '右手独立：《海风来信》12 小节抒情长音旋律', 'R', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),
    'EX-PC01-L04-PW': mkWait('P04', '双手初合：《海风来信》12 小节等我弹过桥', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC01-P04': mkRhythm('P04', 'PC01 毕业验收：《海风来信》12 小节强弱长音编配', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
      remediationRef: 'REM-PC01-P04',
    }),
    'REM-PC01-P04': mkRhythm('P04', '慢速补练（0.75×）：《海风来信》12 小节', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
    }),
    'EX-PC01-L04-C1': mkRhythm('P04', '原速挑战（1.0×）：《海风来信》浪漫完整编配', 'both', {
      speed: 1.0,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.75, maxShortHold: 1, minDynamicContrast: 14 },
    }),
  },
  selfChecks: {
    'CHK-PC01-02': {
      title: '大三与小三和弦色彩听辨自查',
      prompt: '循环弹奏 C–G–Am–F 时，是否清楚听出 Am 柔和微忧的小三色彩与 C/G/F 明亮色彩的反差？',
    },
    'CHK-PC01-04': {
      title: 'PC01 结业平衡与预瞄习惯自查',
      prompt: '弹奏《海风来信》时，是否做到左手和弦轻柔托底不盖过右手，且换和弦前眼睛提前锁定下一根音？',
    },
  },
});

// PC01 Lessons (L01–L04, Paradigm F 4–5 Interleaved Stages)
writeMd(path.join(PC01_DIR, 'L01.md'), [
  '# 第 1 课：万能和弦第一步：C 与 G 柱式切换',
  '',
  '## 阶段 1 · C 与 G 左手单手抓握热身',
  '',
  '流行钢琴最省心的读法，是把左手三个音看成一整块「和弦手型」，而不是临时去数三个单音。先对照下面键位卡第一排的 `C（C3-E3-G3）` 与 `G（G2-B2-D3）`：小指（5 指）找准同名根音，3 指与 1 指自然隔一白键张开。',
  '',
  '![万能四和弦 C/G/Am/F 原位键位与左手 5-3-1 指法](media/pop-chords-cgaf.svg)',
  '',
  '先花 1 分钟做两项轻热身：把 `C` 三和弦按齐，再以整掌平行搬运的手感在 `C ↔ G` 之间慢速切换：',
  '',
  ...block('exercise', 'EX-PC01-L01-W1'),
  ...block('exercise', 'EX-PC01-L01-W2'),
  '## 阶段 2 · 左手柱式切换自动驾驶',
  '',
  '切换 `C → G → G → C` 时靠手臂自然下沉让三根手指同一瞬间落地，不要一根根摸键。先听示范，再用等我弹把四小节按到零错音：',
  '',
  ...block('demo', 'DEMO-PC01-01'),
  ...block('exercise', 'EX-PC01-01'),
  '## 阶段 3 · 右手主旋律与双手慢速初合',
  '',
  '美国民谣《顺流而下（Down in the Valley）》全程仅用 `C` 与 `G` 两个和弦！先单独唱顺 3/4 拍右手悠扬旋律，再打开等我弹把双手对准：前 3 小节左手留在 `C`，第 4–7 小节留在 `G`，末小节回 `C`。',
  '',
  ...block('exercise', 'EX-PC01-L01-D1'),
  ...block('exercise', 'EX-PC01-P01'),
  '## 阶段 4 · 完整演奏：《顺流而下》',
  '',
  '听一遍完整示范，记住「右手清晰歌唱（70%）＋ 左手温柔托底（30%）」的平衡，左手附点二分柱式按满整整 3 拍不早放：',
  '',
  ...block('demo', 'DEMO-PC01-P01'),
  ...block('exercise', 'EX-PC01-P01R'),
  '恭喜迈出流行伴奏第一步！下一课加入 `Am` 与 `F`，立刻解锁传唱数百首金曲的 `C–G–Am–F` 万能进行。',
]);

writeMd(path.join(PC01_DIR, 'L02.md'), [
  '# 第 2 课：加入 Am 与 F：解锁 C–G–Am–F 万能流行进行',
  '',
  '## 阶段 1 · 新和弦 Am 与 F 单手抓握热身',
  '',
  '在 `C / G` 基础上加入抒情小三和弦 `Am（A2-C3-E3）` 与温暖下属和弦 `F（F2-A2-C3）`，左手依然全部在白键上沿用 `5-3-1` 隔一键手架。先专攻 `Am ↔ F` 新手型，再跑通 `G → Am → F → C` 换手桥：',
  '',
  ...block('exercise', 'EX-PC01-L02-W1'),
  ...block('exercise', 'EX-PC01-L02-W2'),
  '## 阶段 2 · 左手 C–G–Am–F 四和弦自动驾驶',
  '',
  '每小节数到第 4 拍时眼睛立刻提前看向下一根音（`C3 → G2 → A2 → F2`），拍点一到果断搬手。先听示范，再用等我弹定准落点、切跟拍练到连续两轮 8 小节不断拍：',
  '',
  ...block('demo', 'DEMO-PC01-02'),
  ...block('exercise', 'EX-PC01-02'),
  ...block('exercise', 'EX-PC01-02R'),
  '## 阶段 3 · 右手旋律独立与双手慢速对齐',
  '',
  '原创流行抒情曲《星空日记》正是经典 1–5–6–4 骨架。先把右手清亮的主旋律跑顺，再用等我弹确认双手对齐点，特别是第 7 小节 `F` 铺垫到第 8 小节 `C` 的圆满回归：',
  '',
  ...block('exercise', 'EX-PC01-L02-D1'),
  ...block('exercise', 'EX-PC01-L02-PW'),
  '## 阶段 4 · 完整演奏：《星空日记》',
  '',
  '左手长音按满 4 拍温柔托底，留意大三和弦明亮与 `Am` 淡淡忧伤的情感反差，完成后勾选听辨自查：',
  '',
  ...block('demo', 'DEMO-PC01-P02'),
  ...block('exercise', 'EX-PC01-P02'),
  ...block('self-check', 'CHK-PC01-02'),
  '掌握 `C–G–Am–F` 就拥有了流行钢琴最经典的和声底座！下一课我们给柱式注入动感脉冲。',
]);

writeMd(path.join(PC01_DIR, 'L03.md'), [
  '# 第 3 课：流行柱式节奏推进（二分与四分脉冲伴奏）',
  '',
  '## 阶段 1 · 二分与四分柱式单手脉冲热身',
  '',
  '同一组 `C–G–Am–F` 只要改变左手按压密度，就能做出「前奏铺底 → 主歌二分推进 → 副歌四分脉冲」的乐队层次。手指贴近琴键、靠手腕弹性呼吸上下送力，切忌僵硬死砸：',
  '',
  '![流行柱式伴奏三阶推进：整小节铺底、二分推进与四分脉冲](media/chord-rhythm-patterns.svg)',
  '',
  '先分别热身 4 小节二分推进（1、3 拍）与 4 小节四分流行踩点（强–弱–次强–弱）：',
  '',
  ...block('exercise', 'EX-PC01-L03-W1'),
  ...block('exercise', 'EX-PC01-L03-W2'),
  '## 阶段 2 · 左手《城市心跳》切档自动驾驶',
  '',
  '《城市心跳》前 4 小节用二分推进、第 5 小节无缝切换四分脉冲。先听示范，用等我弹核对换档小节，再切跟拍把左手稳成精准的流行节奏机：',
  '',
  ...block('demo', 'DEMO-PC01-03'),
  ...block('exercise', 'EX-PC01-L03-S1'),
  ...block('exercise', 'EX-PC01-03'),
  '## 阶段 3 · 右手主旋律与双手初合',
  '',
  '轻摇滚小品《阳光大道》主歌舒展、副歌干脆利落。先独立跑顺右手旋律，再用等我弹把第 5 小节突然加密的四分伴奏对整齐：',
  '',
  ...block('exercise', 'EX-PC01-L03-D1'),
  ...block('exercise', 'EX-PC01-L03-PW'),
  '## 阶段 4 · 完整演奏：《阳光大道》',
  '',
  '带着阳光跃动感完整跟拍收官！第 5 小节进入副歌果断推强律动，注意左手仍保持轻弹不闷重：',
  '',
  ...block('demo', 'DEMO-PC01-P03'),
  ...block('exercise', 'EX-PC01-P03'),
  '你已掌握 4/4 拍三种核心柱式推进！下一课补齐 3/4 拍华尔兹伴奏雏形，并完成 `PC01` 毕业曲《海风来信》。',
]);

writeMd(path.join(PC01_DIR, 'L04.md'), [
  '# 第 4 课：3/4 拍三拍伴奏雏形与 PC01 毕业曲《海风来信》',
  '',
  '## 阶段 1 · 3/4 拍“低音＋双音”单手摇摆热身',
  '',
  '3/4 拍流行抒情歌常用「第 1 拍小指单弹根音 ＋ 第 2、3 拍 3/1 指轻点上方双音」的“咚–恰–恰”拆法（如 `C3 → [E3,G3] → [E3,G3]`）。第 1 拍稳落、2/3 拍轻巧回弹，先用 `C/G` 热身 4 小节：',
  '',
  ...block('exercise', 'EX-PC01-L04-W1'),
  '## 阶段 2 · 左手《午后咖啡馆》四和弦三拍循环',
  '',
  '把同样的“咚–恰–恰”套到 `C–Am–F–G` 四个和弦上。先听示范感受咖啡馆般的松弛摇摆，再经过等我弹定位与跟拍过关：',
  '',
  ...block('demo', 'DEMO-PC01-04'),
  ...block('exercise', 'EX-PC01-L04-S1'),
  ...block('exercise', 'EX-PC01-04'),
  '## 阶段 3 · 《海风来信》右手歌唱与 12 小节慢合',
  '',
  '`PC01` 毕业曲《海风来信》把整小节铺底（M1–4 `p`）、二分推进（M5–8 `mf`）、四分高潮（M9–10 `f`）与轻柔收尾（M11–12 `p`）串成完整故事。先独立练顺右手长音，再双手慢速合通全部 12 小节：',
  '',
  ...block('exercise', 'EX-PC01-L04-D1'),
  ...block('exercise', 'EX-PC01-L04-PW'),
  '## 阶段 4 · PC01 毕业演出：《海风来信》',
  '',
  '系统将同时检验节奏、长音保持与 `p / f` 强弱对比。前 4 小节与尾 2 小节真正放轻触键，第 9–10 小节饱满推向高潮，通关后完成结业自查：',
  '',
  ...block('demo', 'DEMO-PC01-P04'),
  ...block('exercise', 'EX-PC01-P04'),
  ...block('self-check', 'CHK-PC01-04'),
  '## 阶段 5 · 浪漫原速编配挑战（推荐可选）',
  '',
  '若 `0.9×` 已行云流水，不妨挑战 `1.0×` 原速与更鲜明的强弱层次，体验完整流行钢琴独奏的感染力：',
  '',
  ...block('exercise', 'EX-PC01-L04-C1'),
  '恭喜 `PC01` 毕业！下一单元 `PC02` 将带你用就近转位彻底告别左手大跳，解锁 `1-5-8` 流水分解与切分织体。',
]);

// ============================================================================
// 3. Unit PC02: 4 SVGs + 20 MusicXMLs (10 S/P + 10 micro/slice) + unit.json + L05–L09
// ============================================================================
writeUtf8(path.join(PC02_DIR, 'media/pop-voice-leading.svg'), renderChordCardsSvg({
  ariaLabel: '就近转位弹奏 C、G/B、Am、F/A 保留共同音的键位微调对比图',
  title: '告别左手大跳：C → G/B → Am → F/A 就近转位声部连接',
  subtitle: '整只左手稳停在 A2–G3 同一掌区内；琥珀色标注与上一和弦共享的「共同音」（手指无需离开）',
  footer: '低音线自然走出优美的下行级进 C3 → B2 → A2 → A2，既省力不出错，听感又丝滑高级',
  startNote: 'F2',
  endNote: 'G3',
  cards: [
    {
      symbol: 'C',
      notesLabel: 'C3 · E3 · G3',
      badge: '起点原位 · 5-3-1',
      tone: 'lh',
      highlights: [
        { note: 'C3', finger: '5', label: 'C3' },
        { note: 'E3', finger: '3', label: 'E3' },
        { note: 'G3', finger: '1', label: 'G3' },
      ],
    },
    {
      symbol: 'G/B',
      notesLabel: 'B2 · D3 · G3',
      badge: '1 指保留 G3！',
      tone: 'lh',
      highlights: [
        { note: 'B2', finger: '5', label: 'B2' },
        { note: 'D3', finger: '3', label: 'D3' },
        { note: 'G3', finger: '1', label: 'G3', tone: 'rh' },
      ],
    },
    {
      symbol: 'Am',
      notesLabel: 'A2 · C3 · E3',
      badge: '整手左滑 1 键',
      tone: 'blue',
      highlights: [
        { note: 'A2', finger: '5', label: 'A2' },
        { note: 'C3', finger: '3', label: 'C3' },
        { note: 'E3', finger: '1', label: 'E3' },
      ],
    },
    {
      symbol: 'F/A',
      notesLabel: 'A2 · C3 · F3',
      badge: '5/3 指保留 A2·C3！',
      tone: 'lh',
      highlights: [
        { note: 'A2', finger: '5', label: 'A2', tone: 'rh' },
        { note: 'C3', finger: '3', label: 'C3', tone: 'rh' },
        { note: 'F3', finger: '1', label: 'F3' },
      ],
    },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'media/chords-dm-em-g7.svg'), renderFlowOrTableDiagram({
  ariaLabel: 'C 大调六顺阶三和弦与属七和弦 G7 情感色彩及常用连接速查表',
  title: 'C 大调顺阶和弦家族：补齐 Dm / Em 与回家引力 G7',
  subtitle: '掌握这 6 个顺阶三和弦 ＋ 属七和弦 G7，即可覆盖 90% 以上的流行与经典卡农和声',
  footer: '小手提示：属七和弦 G7 完整四音为 G-B-D-F，弹伴奏时省略五音 D 弹「G2-B2-F3」更轻巧且色彩不减',
  mode: 'table',
  columns: [
    { label: '和弦', weight: 0.9 },
    { label: '级数', weight: 0.7 },
    { label: '左手推荐音位', weight: 1.5 },
    { label: '色彩情绪', weight: 1.4 },
    { label: '最常接去', weight: 1.2 },
  ],
  rows: [
    [{ text: 'C', tone: 'lh', pill: true }, 'I', 'C3 – E3 – G3', '明亮稳定 · 起点与家', 'G/B · Am · F'],
    [{ text: 'Dm', tone: 'blue', pill: true }, 'ii', 'D3 – F3 – A3', '温柔感伤 · 过渡桥梁', 'G7（黄金搭档）'],
    [{ text: 'Em', tone: 'blue', pill: true }, 'iii', 'E3 – G3 – B3', '清澈怀旧 · 延展过渡', 'Am · F'],
    [{ text: 'F', tone: 'lh', pill: true }, 'IV', 'F2 – A2 – C3', '开阔温暖 · 推升情绪', 'C · Dm · G7'],
    [{ text: 'G / G/B', tone: 'lh', pill: true }, 'V', 'B2 – D3 – G3', '明亮前行 · 悬念推进', 'Am · C'],
    [{ text: 'Am', tone: 'blue', pill: true }, 'vi', 'A2 – C3 – E3', '深情抒情 · 故事感强', 'Em · F · Dm'],
    [{ text: 'G7', tone: 'rh', pill: true }, 'V7', 'G2 – B2 – F3（省5音）', '强烈回家引力 · 终止', 'C（圆满解决）'],
  ],
}));

writeUtf8(path.join(PC02_DIR, 'media/broken-chord-158.svg'), renderKeyboardDiagram({
  ariaLabel: '流行抒情 1-5-8 流水分解伴奏型键盘指法与手腕转动示意图',
  title: '抒情流水分解（1-5-8）：左手 5 → 2 → 1 手腕微转图解',
  subtitle: '以 C 和弦为例：根音 C3（5指）→ 五音 G3（2指）→ 高八度根音 C4（1指），跨八度时靠手腕顺势右旋',
  footer: '同理套用：G = G2-D3-G3 ｜ Am = A2-E3-A3 ｜ F = F2-C3-F3，均用 5-2-1 均匀八分音符如溪水般流动',
  startNote: 'F2',
  endNote: 'D4',
  highlights: [
    { note: 'C3', tone: 'lh', finger: '5', label: '1', sublabel: 'C3' },
    { note: 'G3', tone: 'lh', finger: '2', label: '5', sublabel: 'G3', soft: true },
    { note: 'C4', tone: 'blue', finger: '1', label: '8', sublabel: 'C4' },
  ],
  arrows: [
    { from: 'C3', to: 'G3', tone: 'lh', curve: 'up', label: '5→2 五度' },
    { from: 'G3', to: 'C4', tone: 'blue', curve: 'up', label: '2→1 四度' },
  ],
  brackets: [
    { from: 'C3', to: 'C4', position: 'bottom', tone: 'lh', label: '1-5-8 跨八度：手腕柔和右转，不要硬扯虎口' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'media/alberti-vs-pop-sync.svg'), renderRhythmGridDiagram({
  ariaLabel: '阿尔贝蒂低音 1-5-3-5 与流行摇滚切分柱式拍点网格对照图',
  title: '轻快双面织体：阿尔贝蒂低音 vs 流行切分柱式',
  subtitle: '以 4/4 拍八分音符网格展示：上行均匀流动轻巧，下行靠「第 2 拍后半拍」切分瞬间点燃现代律动',
  footer: '实战搭配：轻快歌曲主歌常用阿尔贝蒂低音（轻盈前行），副歌切入切分柱式（动感推进）',
  timeSig: '4/4',
  slots: [
    { label: '1', sub: '强', strength: 'strong' },
    { label: '&' },
    { label: '2', sub: '弱' },
    { label: '&', sub: '切分', strength: 'medium' },
    { label: '3', sub: '次强', strength: 'medium' },
    { label: '&' },
    { label: '4', sub: '弱' },
    { label: '&' },
  ],
  tracks: [
    {
      name: '阿尔贝蒂低音',
      tone: 'lh',
      events: [
        { start: 0, span: 1, label: '1', sublabel: 'C3' },
        { start: 1, span: 1, label: '5', sublabel: 'G3', soft: true },
        { start: 2, span: 1, label: '3', sublabel: 'E3', soft: true },
        { start: 3, span: 1, label: '5', sublabel: 'G3', soft: true },
        { start: 4, span: 1, label: '1', sublabel: 'C3' },
        { start: 5, span: 1, label: '5', sublabel: 'G3', soft: true },
        { start: 6, span: 1, label: '3', sublabel: 'E3', soft: true },
        { start: 7, span: 1, label: '5', sublabel: 'G3', soft: true },
      ],
    },
    {
      name: '流行切分柱式',
      tone: 'rh',
      events: [
        { start: 0, span: 3, label: '柱式 1.5 拍（附点四分）', sublabel: '咚 ——' },
        { start: 3, span: 1, label: '切!', sublabel: '2&', tone: 'blue' },
        { start: 4, span: 2, label: '柱式 1 拍', sublabel: '咚' },
        { start: 6, span: 2, label: '柱式 1 拍', sublabel: '咚', soft: true },
      ],
    },
  ],
}));

// PC02 Preserved Scores (S05–S09, P05–P09)
writeUtf8(path.join(PC02_DIR, 'scores/smooth-four-chords.musicxml'), buildMusicXml({
  title: '丝滑四和弦转位',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], lh: '[B2,D3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F/A' }], lh: '[A2,C3,F3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], lh: '[B2,D3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F/A' }], lh: '[A2,C3,F3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/play-rainy-street.musicxml'), buildMusicXml({
  title: '雨后街道',
  composer: 'PianoSpace 原创流行抒情小品',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(5) D5:q(4) C5:h(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], rh: 'D5:q(4) C5:q(3) B4:h(2)', lh: '[B2,D3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:q(3) B4:q(2) A4:h(1)', lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F/A' }], rh: 'A4:q(1) C5:q(3) C5:h(3)', lh: '[A2,C3,F3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G4:q(1) C5:q(3) E5:h(5)', lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], rh: 'D5:q(4) E5:q(5) D5:h(4)', lh: '[B2,D3,G3]:h(5,3,1) [B2,D3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F/A' }], rh: 'C5:q(3) A4:q(1) C5:q(3) D5:q(4)', lh: '[A2,C3,F3]:h(5,3,1) [A2,C3,F3]:h' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C5:w(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/six-chords-walk.musicxml'), buildMusicXml({
  title: '六和弦色彩漫步',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], lh: '[B2,D3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Em' }], lh: '[E3,G3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Dm' }], lh: '[D3,F3,A3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }], lh: '[G2,B2,F3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/play-vintage-postcard.musicxml'), buildMusicXml({
  title: '旧时光明信片',
  composer: 'PianoSpace 原创卡农色彩流行小品',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:h(5) C5:h(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], rh: 'D5:h(4) B4:h(2)', lh: '[B2,D3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:h(3) A4:h(1)', lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Em' }], rh: 'B4:h(2) G4:h(1)', lh: '[E3,G3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:q(1) C5:q(3) D5:q(4) C5:q(3)', lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G4:q(1) C5:q(3) E5:h(5)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Dm' }, { beat: 2, symbol: 'G7' }], rh: 'F5:q(5) D5:q(3) D5:q(3) B4:q(1)', lh: '[D3,F3,A3]:h(5,3,1) [G2,B2,F3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C5:w(2)', lh: '[C3,E3,G3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/flowing-moonlight-158.musicxml'), buildMusicXml({
  title: '流动的月色（1-5-8 分解）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:e(5) D3:e(2) G3:e(1) D3:e(2) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) A3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: 'F2:e(5) C3:e(2) F3:e(1) C3:e(2) F3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:e(5) D3:e(2) G3:e(1) D3:e(2) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) A3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: 'F2:e(5) C3:e(2) F3:e(1) C3:e(2) F3:h(1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/play-goodnight-town.musicxml'), buildMusicXml({
  title: '晚安小城',
  composer: 'PianoSpace 原创现代流行抒情独奏',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:h(4) D5:q(3) C5:q(2)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:h(3) B4:h(1)', lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:h(2) D5:q(3) E5:q(4)', lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'C5:h.(2) A4:q(1)', lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G5:q(5) E5:q(3) D5:h(2)', lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(3) E5:q(4) B4:h(1)', lh: 'G2:e(5) D3:e(2) G3:e(1) D3:e(2) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:q(2) D5:q(3) E5:q(4) C5:q(2)', lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) A3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:h(1) C5:h(2)', lh: 'F2:e(5) C3:e(2) F3:e(1) C3:e(2) F3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(4) D5:q(3) C5:q(2) G4:q(1)', lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(3) C5:q(2) B4:h(1)', lh: 'G2:e(5) D3:e(2) G3:e(1) D3:e(2) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:q(1) C5:q(2) D5:h(3)', lh: 'F2:e(5) C3:e(2) F3:e(1) C3:e(2) F3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C5:w(2)', lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/dual-rhythm-box.musicxml'), buildMusicXml({
  title: '双面节奏盒',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 82,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:e(5) G3:e(1) E3:e(3) G3:e(1) C3:e(5) G3:e(1) E3:e(3) G3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:e(5) D3:e(1) B2:e(3) D3:e(1) G2:e(5) D3:e(1) B2:e(3) D3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:e(5) E3:e(1) C3:e(3) E3:e(1) A2:e(5) E3:e(1) C3:e(3) E3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: 'F2:e(5) C3:e(1) A2:e(3) C3:e(1) F2:e(5) C3:e(1) A2:e(3) C3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:q.(5,3,1) [C3,E3,G3]:e [C3,E3,G3]:q [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:q.(5,3,1) [G2,B2,D3]:e [G2,B2,D3]:q [G2,B2,D3]:q' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:q.(5,3,1) [F2,A2,C3]:e [F2,A2,C3]:q [F2,A2,C3]:q' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:q.(5,3,1) [C3,E3,G3]:e [C3,E3,G3]:h' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/play-weekend-bicycle.musicxml'), buildMusicXml({
  title: '周末单车',
  composer: 'PianoSpace 原创活力轻摇滚流行小品',
  keyFifths: 0,
  time: '4/4',
  bpm: 86,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(4) G5:q(5) E5:q(4) C5:q(2)', lh: 'C3:e(5) G3:e(1) E3:e(3) G3:e(1) C3:e(5) G3:e(1) E3:e(3) G3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(3) D5:q(3) B4:h(1)', lh: 'G2:e(5) D3:e(1) B2:e(3) D3:e(1) G2:e(5) D3:e(1) B2:e(3) D3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:q(2) D5:q(3) E5:q(4) C5:q(2)', lh: 'A2:e(5) E3:e(1) C3:e(3) E3:e(1) A2:e(5) E3:e(1) C3:e(3) E3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:q(1) C5:q(2) D5:h(3)', lh: 'F2:e(5) C3:e(1) A2:e(3) C3:e(1) F2:e(5) C3:e(1) A2:e(3) C3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q.(4) E5:e(4) D5:q(3) C5:q(2)', lh: '[C3,E3,G3]:q.(5,3,1) [C3,E3,G3]:e [C3,E3,G3]:q [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q.(3) D5:e(3) B4:h(1)', lh: '[G2,B2,D3]:q.(5,3,1) [G2,B2,D3]:e [G2,B2,D3]:q [G2,B2,D3]:q' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:q.(2) D5:e(3) E5:q(4) C5:q(2)', lh: '[A2,C3,E3]:q.(5,3,1) [A2,C3,E3]:e [A2,C3,E3]:q [A2,C3,E3]:q' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:q.(1) C5:e(2) C5:h(2)', lh: '[F2,A2,C3]:q.(5,3,1) [F2,A2,C3]:e [F2,A2,C3]:q [F2,A2,C3]:q' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G5:q(5) E5:q(3) D5:q(2) C5:q(1)', lh: '[C3,E3,G3]:q.(5,3,1) [C3,E3,G3]:e [C3,E3,G3]:q [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q(3) E5:q(4) D5:h(3)', lh: '[G2,B2,D3]:q.(5,3,1) [G2,B2,D3]:e [G2,B2,D3]:q [G2,B2,D3]:q' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'C5:q(2) A4:q(1) C5:q(2) D5:q(3)', lh: '[F2,A2,C3]:q.(5,3,1) [F2,A2,C3]:e [F2,A2,C3]:q [F2,A2,C3]:q' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(4) D5:q(3) C5:h(2)', lh: '[C3,E3,G3]:q.(5,3,1) [C3,E3,G3]:e [C3,E3,G3]:h' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/texture-cube-drill.musicxml'), buildMusicXml({
  title: '织体魔方',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 78,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:q(5) [C3,E3]:q(3,1) [C3,E3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:q(5) [B2,D3]:q(3,1) [B2,D3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: 'F2:e(5) C3:e(2) F3:e(1) C3:e(2) A2:e(3) C3:e(2)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) A3:q(1)' },
  ],
}));

// Strictly 17th-century traditional English Dorian folk melody ONLY (zero 1966 Canticle countermelody).
writeUtf8(path.join(PC02_DIR, 'scores/play-scarborough-fair-pop.musicxml'), buildMusicXml({
  title: '斯卡布罗集市（Scarborough Fair）',
  composer: '17 世纪英格兰传统民谣（多利亚公版主旋律，PianoSpace 现代钢琴编配）',
  keyFifths: 0,
  time: '3/4',
  bpm: 78,
  staves: 2,
  auditCapabilities: ['practice.duration', 'practice.dynamics'],
  measures: [
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'A4:h(1) A4:q(1)', lh: '[A2,C3,E3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'E5:h(5) E5:q(5)', lh: '[A2,C3,E3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'B4:q.(2) C5:e(3) B4:q(2)', lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'A4:h.(1)', lh: '[A2,C3,E3]:h.(5,3,1)' },
    { dynamics: 'f', harmonies: [{ beat: 0, symbol: 'C' }], rh: 'R:q E5:q(2) G5:q(4)', lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) E3:e(3) G3:e(2)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'A5:h(5) G5:q(4)', lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) C3:e(3) E3:e(2)' },
    { harmonies: [{ beat: 0, symbol: 'D' }], rh: 'E5:q(2) F#5:q(3) D5:q(1)', lh: 'D3:e(5) A3:e(2) D4:e(1) A3:e(2) F#3:e(3) A3:e(2)' },
    { harmonies: [{ beat: 0, symbol: 'Em' }], rh: 'E5:h.(2)', lh: 'E3:e(5) B3:e(2) E4:e(1) B3:e(2) G3:e(3) B3:e(2)' },
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'E5:q(5) D5:q(4) C5:q(3)', lh: 'A2:q(5) [C3,E3]:q(3,1) [C3,E3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'B4:h(2) G4:q(1)', lh: 'G2:q(5) [B2,D3]:q(3,1) [B2,D3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'B4:q(3) A4:q(2) G4:q(1)', lh: 'G2:q(5) [B2,D3]:q(3,1) [B2,D3]:q(3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'A4:h.(2)', lh: '[A2,C3,E3]:h.(5,3,1)' },
  ],
}));

// PC02 New v2.0.0 Micro-Drills & Climax Slice (10 scores)
writeUtf8(path.join(PC02_DIR, 'scores/w05a-lh-c-gb-slide.musicxml'), buildMusicXml({
  title: '热身：C → G/B 留 1 指 G3 顺滑下移',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], lh: '[B2,D3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], lh: '[B2,D3,G3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/w05b-lh-am-fa-common.musicxml'), buildMusicXml({
  title: '热身：Am → F/A 留 5/3 双共同音微调',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F/A' }], lh: '[A2,C3,F3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F/A' }], lh: '[A2,C3,F3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/w06a-lh-dm-em-minors.musicxml'), buildMusicXml({
  title: '热身：副三和弦 Dm ↔ Em 怀旧切换',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Dm' }], lh: '[D3,F3,A3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Em' }], lh: '[E3,G3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Dm' }], lh: '[D3,F3,A3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Em' }], lh: '[E3,G3,B3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/w06b-lh-g7-resolve.musicxml'), buildMusicXml({
  title: '热身：省五音 G7（G2-B2-F3）→ C 回家解决',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Dm' }], lh: '[D3,F3,A3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }], lh: '[G2,B2,F3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }, { beat: 2, symbol: 'C' }], lh: '[G2,B2,F3]:h(5,3,1) [C3,E3,G3]:h(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/w07a-lh-158-cg.musicxml'), buildMusicXml({
  title: '热身：C 与 G 左手 1-5-8 画弧分解',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:e(5) D3:e(2) G3:e(1) D3:e(2) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:e(5) D3:e(2) G3:e(1) D3:e(2) G3:h(1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/w07b-lh-158-amf.musicxml'), buildMusicXml({
  title: '热身：Am 与 F 左手 1-5-8 画弧分解',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) A3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) A3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: 'F2:e(5) C3:e(2) F3:e(1) C3:e(2) F3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: 'F2:e(5) C3:e(2) F3:e(1) C3:e(2) F3:h(1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/w08a-lh-alberti-pure.musicxml'), buildMusicXml({
  title: '热身：纯阿尔贝蒂低音 1-5-3-5（4 小节）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:e(5) G3:e(1) E3:e(3) G3:e(1) C3:e(5) G3:e(1) E3:e(3) G3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:e(5) D3:e(1) B2:e(3) D3:e(1) G2:e(5) D3:e(1) B2:e(3) D3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:e(5) E3:e(1) C3:e(3) E3:e(1) A2:e(5) E3:e(1) C3:e(3) E3:e(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: 'F2:e(5) C3:e(1) A2:e(3) C3:e(1) F2:e(5) C3:e(1) A2:e(3) C3:e(1)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/w08b-lh-sync-block-pure.musicxml'), buildMusicXml({
  title: '热身：纯流行摇滚切分柱式（4 小节）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:q.(5,3,1) [C3,E3,G3]:e [C3,E3,G3]:q [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:q.(5,3,1) [G2,B2,D3]:e [G2,B2,D3]:q [G2,B2,D3]:q' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:q.(5,3,1) [F2,A2,C3]:e [F2,A2,C3]:q [F2,A2,C3]:q' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:q.(5,3,1) [C3,E3,G3]:e [C3,E3,G3]:h' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/w09a-lh-block-to-arp-34.musicxml'), buildMusicXml({
  title: '热身：3/4 柱式无缝切流水分解（4 小节）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:h.(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) C3:e(3) E3:e(2)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: 'G2:e(5) D3:e(2) G3:e(1) D3:e(2) B2:e(3) D3:e(2)' },
  ],
}));

writeUtf8(path.join(PC02_DIR, 'scores/c09-scarborough-climax-slice.musicxml'), buildMusicXml({
  title: '精磨切片：《斯卡布罗集市》高潮分解段（M5–M8）',
  composer: '17 世纪英格兰传统民谣（多利亚公版主旋律，PianoSpace 切片精磨）',
  keyFifths: 0,
  time: '3/4',
  bpm: 78,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'R:q E5:q(2) G5:q(4)', lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) E3:e(3) G3:e(2)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'A5:h(5) G5:q(4)', lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) C3:e(3) E3:e(2)' },
    { harmonies: [{ beat: 0, symbol: 'D' }], rh: 'E5:q(2) F#5:q(3) D5:q(1)', lh: 'D3:e(5) A3:e(2) D4:e(1) A3:e(2) F#3:e(3) A3:e(2)' },
    { harmonies: [{ beat: 0, symbol: 'Em' }], rh: 'E5:h.(2)', lh: 'E3:e(5) B3:e(2) E4:e(1) B3:e(2) G3:e(3) B3:e(2)' },
  ],
}));

// PC02 unit.json (v2.0.0)
writeJson(path.join(PC02_DIR, 'unit.json'), {
  unitId: 'PC02',
  level: 'Lv.3',
  stage: 'Lv.3 · 伴奏织体进阶',
  title: '演奏 · 和弦 2：就近转位与流行伴奏织体',
  goals: [
    '用保留共同音的就近转位顺畅连接 C–G/B–Am–F/A，并补齐 Dm / Em / G7 驾驭流行卡农和声',
    '熟练切换 1-5-8 抒情流水分解、阿尔贝蒂低音与摇滚切分柱式三大实用伴奏织体，为经典曲目赋予丰富情绪层次',
  ],
  prerequisites: ['PC01', 'piano-rhythm:B02', 'piano-technique:T03'],
  nextUnits: ['PC03'],
  scores: {
    S05: { file: 'scores/smooth-four-chords.musicxml', title: '丝滑四和弦转位（C–G/B–Am–F/A）' },
    P05: { file: 'scores/play-rainy-street.musicxml', title: '雨后街道（就近转位流行抒情）' },
    W05A: { file: 'scores/w05a-lh-c-gb-slide.musicxml', title: '热身：C → G/B 留 1 指 G3 顺滑下移' },
    W05B: { file: 'scores/w05b-lh-am-fa-common.musicxml', title: '热身：Am → F/A 双共同音微调' },
    S06: { file: 'scores/six-chords-walk.musicxml', title: '六和弦色彩漫步（含 Dm/Em/G7）' },
    P06: { file: 'scores/play-vintage-postcard.musicxml', title: '旧时光明信片（卡农色彩流行曲）' },
    W06A: { file: 'scores/w06a-lh-dm-em-minors.musicxml', title: '热身：副三和弦 Dm ↔ Em 怀旧切换' },
    W06B: { file: 'scores/w06b-lh-g7-resolve.musicxml', title: '热身：省五音 G7 → C 回家解决' },
    S07: { file: 'scores/flowing-moonlight-158.musicxml', title: '流动的月色（1-5-8 流水分解）' },
    P07: { file: 'scores/play-goodnight-town.musicxml', title: '晚安小城（柱式→1-5-8 抒情独奏）' },
    W07A: { file: 'scores/w07a-lh-158-cg.musicxml', title: '热身：C 与 G 左手 1-5-8 画弧分解' },
    W07B: { file: 'scores/w07b-lh-158-amf.musicxml', title: '热身：Am 与 F 左手 1-5-8 画弧分解' },
    S08: { file: 'scores/dual-rhythm-box.musicxml', title: '双面节奏盒（阿尔贝蒂＋切分）' },
    P08: { file: 'scores/play-weekend-bicycle.musicxml', title: '周末单车（阿尔贝蒂→切分轻摇滚）' },
    W08A: { file: 'scores/w08a-lh-alberti-pure.musicxml', title: '热身：纯阿尔贝蒂低音 1-5-3-5' },
    W08B: { file: 'scores/w08b-lh-sync-block-pure.musicxml', title: '热身：纯流行摇滚切分柱式' },
    S09: { file: 'scores/texture-cube-drill.musicxml', title: '织体魔方（3/4 一曲三变奏）' },
    P09: { file: 'scores/play-scarborough-fair-pop.musicxml', title: '斯卡布罗集市（PC02 毕业现代编配）' },
    W09A: { file: 'scores/w09a-lh-block-to-arp-34.musicxml', title: '热身：3/4 柱式切流水分解' },
    C09: { file: 'scores/c09-scarborough-climax-slice.musicxml', title: '精磨切片：《斯卡布罗集市》高潮分解段' },
  },
  lessons: [
    {
      lessonId: 'L05',
      title: '第 5 课：就近转位弹 C–G–Am–F：告别左手大跳的丝滑声部',
      file: 'L05.md',
      requiredSteps: ['EX-PC02-05', 'EX-PC02-L05-S2', 'EX-PC02-L05-D1', 'EX-PC02-L05-PW', 'EX-PC02-P05'],
    },
    {
      lessonId: 'L06',
      title: '第 6 课：扩展顺阶和弦：Dm / Em / G7 解锁丰富流行和声',
      file: 'L06.md',
      requiredSteps: ['EX-PC02-06', 'EX-PC02-L06-S2', 'EX-PC02-L06-D1', 'EX-PC02-L06-PW', 'EX-PC02-P06', 'CHK-PC02-06'],
    },
    {
      lessonId: 'L07',
      title: '第 7 课：抒情分解伴奏型（1-5-8 流水伴奏织体）',
      file: 'L07.md',
      requiredSteps: ['EX-PC02-L07-S1', 'EX-PC02-07', 'EX-PC02-L07-D1', 'EX-PC02-L07-PW', 'EX-PC02-P07'],
    },
    {
      lessonId: 'L08',
      title: '第 8 课：阿尔贝蒂低音与摇滚切分柱式（轻快双面织体）',
      file: 'L08.md',
      requiredSteps: ['EX-PC02-L08-S1', 'EX-PC02-08', 'EX-PC02-L08-D1', 'EX-PC02-L08-PW', 'EX-PC02-P08'],
    },
    {
      lessonId: 'L09',
      title: '第 9 课：一曲三变奏与 PC02 毕业编配：《斯卡布罗集市》',
      file: 'L09.md',
      requiredSteps: ['EX-PC02-09', 'EX-PC02-L09-D1', 'EX-PC02-L09-D2', 'EX-PC02-L09-PW', 'EX-PC02-P09', 'CHK-PC02-09'],
    },
  ],
  demos: {
    'DEMO-PC02-05': { score: 'S05', title: '示范：左手 C–G/B–Am–F/A 就近转位循环', speed: 0.9 },
    'DEMO-PC02-P05': { score: 'P05', title: '示范：原创流行抒情《雨后街道》', speed: 0.9 },
    'DEMO-PC02-06': { score: 'S06', title: '示范：左手六和弦＋G7 卡农级进', speed: 0.9 },
    'DEMO-PC02-P06': { score: 'P06', title: '示范：原创卡农变奏《旧时光明信片》', speed: 0.9 },
    'DEMO-PC02-07': { score: 'S07', title: '示范：《流动的月色》左手 1-5-8 分解', speed: 0.9 },
    'DEMO-PC02-P07': { score: 'P07', title: '示范：原创抒情独奏《晚安小城》', speed: 0.9 },
    'DEMO-PC02-08': { score: 'S08', title: '示范：《双面节奏盒》阿尔贝蒂与切分对比', speed: 0.9 },
    'DEMO-PC02-P08': { score: 'P08', title: '示范：原创轻摇滚《周末单车》', speed: 0.9 },
    'DEMO-PC02-09': { score: 'S09', title: '示范：《织体魔方》三拍三种伴奏织体', speed: 0.9 },
    'DEMO-PC02-P09': { score: 'P09', title: '示范：PC02 毕业编配《斯卡布罗集市》', speed: 0.9 },
  },
  exercises: {
    // L05 (7 visible + 1 REM)
    'EX-PC02-L05-W1': mkWait('W05A', '共同音热身：左手 C → G/B 保留 1 指 G3 下滑', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC02-L05-W2': mkWait('W05B', '共同音热身：左手 Am → F/A 保留 5/3 双音微调', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC02-05': mkWait('S05', '等我弹：左手 C → G/B → Am → F/A 就近转位齐按', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-L05-S2': mkRhythm('S05', '跟拍循环：左手丝滑转位不断拍（8 小节）', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC02-L05-D1': mkRhythm('P05', '右手独立：《雨后街道》流行抒情主旋律', 'R', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC02-L05-PW': mkWait('P05', '双手初合：《雨后街道》等我弹对齐下行低音', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-P05': mkRhythm('P05', '跟拍长音：双手丝滑转位《雨后街道》', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
      remediationRef: 'REM-PC02-P05',
    }),
    'REM-PC02-P05': mkRhythm('P05', '慢速补练（0.75×）：《雨后街道》', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),

    // L06 (7 visible + 0 REM)
    'EX-PC02-L06-W1': mkWait('W06A', '副三热身：左手 Dm ↔ Em 柔和怀旧切换', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC02-L06-W2': mkWait('W06B', '属七热身：省五音 G7（G2-B2-F3）→ C 解决', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC02-06': mkWait('S06', '等我弹：左手六顺阶和弦与 G7 齐按漫步', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-L06-S2': mkRhythm('S06', '跟拍走动：左手卡农和声稳拍漫步（8 小节）', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC02-L06-D1': mkRhythm('P06', '右手独立：《旧时光明信片》卡农主旋律', 'R', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC02-L06-PW': mkWait('P06', '双手初合：《旧时光明信片》等我弹对准 Dm→G7→C', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-P06': mkRhythm('P06', '跟拍长音：双手卡农变奏《旧时光明信片》', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),

    // L07 (7 visible + 2 REM)
    'EX-PC02-L07-W1': mkWait('W07A', '画弧热身：左手 C 与 G 的 1-5-8 跨八度定位', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-L07-W2': mkWait('W07B', '画弧热身：左手 Am 与 F 的 1-5-8 跨八度定位', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-L07-S1': mkWait('S07', '等我弹：左手慢速走顺《流动的月色》四和弦分解', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-07': mkRhythm('S07', '跟拍流动：左手 1-5-8 流水分解《流动的月色》', 'L', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 },
      remediationRef: 'REM-PC02-07',
    }),
    'REM-PC02-07': mkRhythm('S07', '慢速补练（0.75×）：《流动的月色》1-5-8 分解', 'L', {
      speed: 0.75,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 },
    }),
    'EX-PC02-L07-D1': mkRhythm('P07', '右手独立：《晚安小城》12 小节抒情长音主旋律', 'R', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),
    'EX-PC02-L07-PW': mkWait('P07', '双手初合：《晚安小城》等我弹对齐柱式→流水切入', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-P07': mkRhythm('P07', '跟拍抒情：双手 1-5-8 独奏《晚安小城》', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2 },
      remediationRef: 'REM-PC02-P07',
    }),
    'REM-PC02-P07': mkRhythm('P07', '慢速补练（0.75×）：《晚安小城》', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2 },
    }),

    // L08 (8 visible + 2 REM)
    'EX-PC02-L08-W1': mkRhythm('W08A', '织体热身：左手纯阿尔贝蒂低音 1-5-3-5（4 小节）', 'L', { speed: 0.85, passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 } }),
    'EX-PC02-L08-W2': mkRhythm('W08B', '织体热身：左手纯流行摇滚切分柱式（4 小节）', 'L', { speed: 0.85, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC02-L08-S1': mkWait('S08', '等我弹：左手慢对《双面节奏盒》切换点', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-08': mkRhythm('S08', '跟拍律动：左手《双面节奏盒》阿尔贝蒂＋切分', 'L', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 },
      remediationRef: 'REM-PC02-08',
    }),
    'REM-PC02-08': mkRhythm('S08', '慢速补练（0.75×）：《双面节奏盒》', 'L', {
      speed: 0.75,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 },
    }),
    'EX-PC02-L08-D1': mkRhythm('P08', '右手独立：《周末单车》轻快切分主旋律', 'R', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 } }),
    'EX-PC02-L08-PW': mkWait('P08', '双手初合：《周末单车》12 小节等我弹对齐副歌', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-P08': mkRhythm('P08', '跟拍活力：双手轻摇滚《周末单车》', 'both', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 },
      remediationRef: 'REM-PC02-P08',
    }),
    'REM-PC02-P08': mkRhythm('P08', '慢速补练（0.75×）：《周末单车》', 'both', {
      speed: 0.75,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 },
    }),
    'EX-PC02-L08-C1': mkRhythm('P08', '原速挑战（1.0×）：《周末单车》活力全速版', 'both', {
      speed: 1.0,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
    }),

    // L09 (8 visible + 1 REM)
    'EX-PC02-L09-W1': mkRhythm('W09A', '变奏热身：左手 3/4 柱式无缝切流水分解（4 小节）', 'L', { speed: 0.85, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC02-09': mkRhythm('S09', '跟拍变奏：左手《织体魔方》三拍三种织体', 'L', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 },
    }),
    'EX-PC02-L09-D1': mkRhythm('P09', '左手独立：《斯卡布罗集市》12 小节三段织体伴奏', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 } }),
    'EX-PC02-L09-D2': mkRhythm('P09', '右手独立：《斯卡布罗集市》多利亚主旋律与强弱层次', 'R', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minDynamicContrast: 12 },
    }),
    'EX-PC02-L09-PW': mkWait('P09', '双手初合：《斯卡布罗集市》12 小节慢合定位 F♯', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC02-P09': mkRhythm('P09', 'PC02 毕业验收：《斯卡布罗集市》12 小节完整编配', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
      remediationRef: 'REM-PC02-P09',
    }),
    'REM-PC02-P09': mkRhythm('P09', '慢速补练（0.75×）：《斯卡布罗集市》', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
    }),
    'EX-PC02-L09-C1': mkRhythm('P09', '原速挑战（1.0×）：《斯卡布罗集市》完整流行演出', 'both', {
      speed: 1.0,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.75, maxShortHold: 1, minDynamicContrast: 14 },
    }),
    'EX-PC02-L09-C2': mkRhythm('C09', '高潮精磨切片（M5–M8）：《斯卡布罗集市》流动分解与 F♯', 'both', {
      speed: 0.95,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
    }),
  },
  selfChecks: {
    'CHK-PC02-06': {
      title: '顺阶副三与属七解决听感自查',
      prompt: '弹完《旧时光明信片》时，是否清楚感受到 Dm/Em 的细腻怀旧，以及第 7 小节 G7 回到 C 的归属感？',
    },
    'CHK-PC02-09': {
      title: 'PC02 毕业三织体切换与声部平衡自查',
      prompt: '弹奏《斯卡布罗集市》时，左手柱式、分解与华尔兹三种织体切换是否自然不断拍，且始终柔和托起右手？',
    },
  },
});

// PC02 Lessons (L05–L09, Paradigm F 4–5 Interleaved Stages)
writeMd(path.join(PC02_DIR, 'L05.md'), [
  '# 第 5 课：就近转位弹 C–G–Am–F：告别左手大跳的丝滑声部',
  '',
  '## 阶段 1 · 共同音保留单手微切换热身',
  '',
  '想告别 `PC01` 左手整掌大跳，秘诀是把和弦转位并「粘住共同音」：`G/B` 读作 G 和弦以 B 作最低音，1 指 `G3` 原地不动；`F/A` 以 A 作最低音，5 指 `A2` 与 3 指 `C3` 双音保留、仅 1 指滑向 `F3`！',
  '',
  '![C → G/B → Am → F/A 就近转位与共同音保留图解](media/pop-voice-leading.svg)',
  '',
  '先拆成两组极小位移热身，感受手指几乎不离键的省力手感：',
  '',
  ...block('exercise', 'EX-PC02-L05-W1'),
  ...block('exercise', 'EX-PC02-L05-W2'),
  '## 阶段 2 · 左手丝滑四和弦自动驾驶',
  '',
  '把四个和弦连成 `C → G/B → Am → F/A`（低音线自然走出优雅下行 `C3 → B2 → A2 → A2`）。先听示范，再用等我弹定准转位并跟拍循环 8 小节不断拍：',
  '',
  ...block('demo', 'DEMO-PC02-05'),
  ...block('exercise', 'EX-PC02-05'),
  ...block('exercise', 'EX-PC02-L05-S2'),
  '## 阶段 3 · 《雨后街道》右手旋律与双手初合',
  '',
  '先单独把右手清澈的抒情旋律跑熟，再用等我弹把左手下行低音与右手每小节落点稳稳对齐：',
  '',
  ...block('exercise', 'EX-PC02-L05-D1'),
  ...block('exercise', 'EX-PC02-L05-PW'),
  '## 阶段 4 · 完整演奏：《雨后街道》',
  '',
  '前 4 小节长柱式铺出雨后倒影，第 5–7 小节切换二分柱式轻推，末小节稳稳回到 `C`，左手长音全程按满：',
  '',
  ...block('demo', 'DEMO-PC02-P05'),
  ...block('exercise', 'EX-PC02-P05'),
  '习惯保留共同音后，左手再也不用慌张乱跳！下一课补齐 `Dm / Em / G7`，解锁流行卡农全家族。',
]);

writeMd(path.join(PC02_DIR, 'L06.md'), [
  '# 第 6 课：扩展顺阶和弦：Dm / Em / G7 解锁丰富流行和声',
  '',
  '## 阶段 1 · Dm / Em 与省五音 G7 单手热身',
  '',
  '补齐 C 大调剩下两个怀旧副三和弦 `Dm（D3-F3-A3）`、`Em（E3-G3-B3）` 与自带回家引力的属七和弦 `G7`（小手省五音三指弹 **`G2-B2-F3`**，既省力又保留最核心的张力音 `B` 与 `F`）：',
  '',
  '![C 大调六顺阶和弦与 G7 情感色彩及常用连接速查表](media/chords-dm-em-g7.svg)',
  '',
  '先分别热身 `Dm ↔ Em` 怀旧双小三，以及黄金终止搭档 `Dm → G7 → C`：',
  '',
  ...block('exercise', 'EX-PC02-L06-W1'),
  ...block('exercise', 'EX-PC02-L06-W2'),
  '## 阶段 2 · 左手卡农六和弦自动驾驶',
  '',
  '将全部顺阶和弦串成经典 8 小节卡农走廊 `C → G/B → Am → Em → F → C → Dm → G7`。先听示范，再依次完成等我弹定位与跟拍稳步循环：',
  '',
  ...block('demo', 'DEMO-PC02-06'),
  ...block('exercise', 'EX-PC02-06'),
  ...block('exercise', 'EX-PC02-L06-S2'),
  '## 阶段 3 · 《旧时光明信片》右手旋律与双手初合',
  '',
  '先独立练顺右手怀旧的卡农线条，再用等我弹对准第 7 小节「前两拍 `Dm` → 后两拍 `G7`」的紧凑切换：',
  '',
  ...block('exercise', 'EX-PC02-L06-D1'),
  ...block('exercise', 'EX-PC02-L06-PW'),
  '## 阶段 4 · 完整演奏：《旧时光明信片》',
  '',
  '听示范后完整跟拍长音演奏，细细体会第 7 小节 `G7` 迫不及待落回第 8 小节 `C` 的满足感，并勾选听感自查：',
  '',
  ...block('demo', 'DEMO-PC02-P06'),
  ...block('exercise', 'EX-PC02-P06'),
  ...block('self-check', 'CHK-PC02-06'),
  '恭喜集齐 C 调全部核心顺阶和弦！下一课升级伴奏织体，解锁抒情慢歌最迷人的 `1-5-8` 流水分解。',
]);

writeMd(path.join(PC02_DIR, 'L07.md'), [
  '# 第 7 课：抒情分解伴奏型（1-5-8 流水伴奏织体）',
  '',
  '## 阶段 1 · 左手 1-5-8 手腕画弧单手热身',
  '',
  '把柱式拆成「1（根音 5 指）→ 5（五音 2 指）→ 8（高八度根音 1 指）→ 5 → 8（二分）」，四个和弦全用同一几何距离！弹完 5 指顺势松开、手腕柔和向右画弧送出 1 指，绝不硬撑虎口：',
  '',
  '![抒情 1-5-8 流水分解伴奏型左手 5-2-1 键位与手腕微转图](media/broken-chord-158.svg)',
  '',
  '先分组把 `C/G` 与 `Am/F` 的跨八度手腕轨迹练松弛：',
  '',
  ...block('exercise', 'EX-PC02-L07-W1'),
  ...block('exercise', 'EX-PC02-L07-W2'),
  '## 阶段 2 · 左手《流动的月色》流水自动驾驶',
  '',
  '利用每小节最后二分音符的两拍延长放松手腕并预瞄下一根音。先听示范，再用等我弹走顺四和弦串联，随后跟拍练出均匀溪水感：',
  '',
  ...block('demo', 'DEMO-PC02-07'),
  ...block('exercise', 'EX-PC02-L07-S1'),
  ...block('exercise', 'EX-PC02-07'),
  '## 阶段 3 · 《晚安小城》右手歌唱与双手慢合',
  '',
  '12 小节抒情独奏《晚安小城》前 4 小节用安静柱式铺夜色，第 5 小节起左手全面化作 `1-5-8` 流水织体。先独立唱满右手长音，再用等我弹把第 5 小节切入点合稳：',
  '',
  ...block('exercise', 'EX-PC02-L07-D1'),
  ...block('exercise', 'EX-PC02-L07-PW'),
  '## 阶段 4 · 完整演奏：《晚安小城》',
  '',
  '保持右手旋律歌唱在前、左手流水温柔托底，一路平稳流淌到终曲：',
  '',
  ...block('demo', 'DEMO-PC02-P07'),
  ...block('exercise', 'EX-PC02-P07'),
  '有了 `1-5-8` 流水分解，绝大多数慢板流行曲都能弹出专业独奏的呼吸感！下一课切换轻快活力频道。',
]);

writeMd(path.join(PC02_DIR, 'L08.md'), [
  '# 第 8 课：阿尔贝蒂低音与摇滚切分柱式（轻快双面织体）',
  '',
  '## 阶段 1 · 阿尔贝蒂与切分柱式双轨热身',
  '',
  '欢快流行歌常把主歌配成轻盈贴键的**阿尔贝蒂低音（`1-5-3-5`，5-1-3-1 滚奏）**，副歌一秒切换到在 **`2&`** 提前顶出重音的**摇滚切分柱式（`附点四分 + 八分 + 四分 + 四分`）**：',
  '',
  '![阿尔贝蒂低音 1-5-3-5 与流行摇滚切分柱式拍点对照图](media/alberti-vs-pop-sync.svg)',
  '',
  '先各自纯练 4 小节，把两种截然不同的律动引擎分别踩稳：',
  '',
  ...block('exercise', 'EX-PC02-L08-W1'),
  ...block('exercise', 'EX-PC02-L08-W2'),
  '## 阶段 2 · 左手《双面节奏盒》切档自动驾驶',
  '',
  '前 4 小节阿尔贝蒂轻跑、第 5 小节瞬间切入切分柱式。先听示范并慢对换档小节，再跟拍跑顺全部 8 小节：',
  '',
  ...block('demo', 'DEMO-PC02-08'),
  ...block('exercise', 'EX-PC02-L08-S1'),
  ...block('exercise', 'EX-PC02-08'),
  '## 阶段 3 · 《周末单车》右手切分与双手初合',
  '',
  '《周末单车》副歌右手与左手同步踩出 `2&` 切分，听起来极其爽快！先独立跑熟右手旋律，再用等我弹把第 5 小节副歌切分点对齐：',
  '',
  ...block('exercise', 'EX-PC02-L08-D1'),
  ...block('exercise', 'EX-PC02-L08-PW'),
  '## 阶段 4 · 完整演奏：《周末单车》',
  '',
  '主歌轻快滑行、副歌果断推进，跟着节拍器畅快弹完全部 12 小节：',
  '',
  ...block('demo', 'DEMO-PC02-P08'),
  ...block('exercise', 'EX-PC02-P08'),
  '## 阶段 5 · 活力原速挑战（推荐可选）',
  '',
  '状态在线时挑战 `1.0×` 原速（`♩=86`），体验完整轻摇滚流行伴奏的推进感：',
  '',
  ...block('exercise', 'EX-PC02-L08-C1'),
  '五大伴奏织体已全部齐备！下一课用《斯卡布罗集市》把多种织体融合在一首歌里，完成 `PC02` 毕业。',
]);

writeMd(path.join(PC02_DIR, 'L09.md'), [
  '# 第 9 课：一曲三变奏与 PC02 毕业编配：《斯卡布罗集市》',
  '',
  '## 阶段 1 · 3/4 柱式切流水分解热身',
  '',
  '编曲的高级感来自随段落情绪变换织体密度。先用 4 小节左手微练把 3/4 拍整小节长柱式无缝过渡到六个均匀八分音符的流水分解：',
  '',
  ...block('exercise', 'EX-PC02-L09-W1'),
  '## 阶段 2 · 左手《织体魔方》一曲三变奏',
  '',
  '6 小节一口气串联长柱式 → 华尔兹“咚–恰–恰” → 流水分解三种 3/4 织体，听完示范后跟拍走顺：',
  '',
  ...block('demo', 'DEMO-PC02-09'),
  ...block('exercise', 'EX-PC02-09'),
  '## 阶段 3 · 《斯卡布罗集市》分手与双手慢合',
  '',
  '本曲采用 17 世纪英格兰多利亚古风公版主旋律：M1–4（`p` 长柱式）→ M5–8（`f` 流水分解，留意 M7 `D` 大三和弦里的黑键 **`F♯`**）→ M9–12（`p` 轻柔华尔兹回落）。先分别跑顺左手三段变奏与右手强弱旋律，再双手慢合定位 `F♯`：',
  '',
  ...block('exercise', 'EX-PC02-L09-D1'),
  ...block('exercise', 'EX-PC02-L09-D2'),
  ...block('exercise', 'EX-PC02-L09-PW'),
  '## 阶段 4 · PC02 毕业演出：《斯卡布罗集市》',
  '',
  '综合考核节奏、长音保持与 `p / f` 强弱层次。进入 M5 时顺势推强音量、M9 温柔回落，通关后完成 `PC02` 毕业自查：',
  '',
  ...block('demo', 'DEMO-PC02-P09'),
  ...block('exercise', 'EX-PC02-P09'),
  ...block('self-check', 'CHK-PC02-09'),
  '## 阶段 5 · 原速演出与高潮切片精磨（推荐可选）',
  '',
  '若想打磨最华丽的 M5–M8 流水分解与 `F♯` 衔接，可单刷高潮切片，或直接冲击 `1.0×` 完整流行演出：',
  '',
  ...block('exercise', 'EX-PC02-L09-C2'),
  ...block('exercise', 'EX-PC02-L09-C1'),
  '恭喜 `PC02` 毕业！下一单元 `PC03` 将解锁七和弦色彩、Lead Sheet 自主配伴奏、跨调移调与五声音阶即兴。',
]);

// ============================================================================
// 4. Unit PC03: 4 SVGs + 18 MusicXMLs (8 S/P + 10 micro/var/transpose/improv) + unit.json + L10–L13
// ============================================================================
writeUtf8(path.join(PC03_DIR, 'media/jazz-pop-7th-colors.svg'), renderChordCardsSvg({
  ariaLabel: '流行爵士七和弦 Cmaj7、Am7、Dm7、G7 省五音三指法键位与七音高亮图',
  title: '七和弦浪漫密码：小手友好的「省五音三指法（1 + 3 + 7）」',
  subtitle: '省略中性的五音，只保留根音（5指）、三音（3指）与琥珀色高亮的灵魂「七音」（1指），跨度均小于八度',
  footer: '色彩感受：Cmaj7 梦幻治愈 ｜ Am7 慵懒柔和 ｜ Dm7 温暖微酸 ｜ G7 爵士引力回到 Cmaj7',
  startNote: 'G2',
  endNote: 'C4',
  cards: [
    {
      symbol: 'Cmaj7',
      notesLabel: 'C3 · E3 · B3',
      badge: '大七音 B3 · 5-3-1',
      tone: 'lh',
      highlights: [
        { note: 'C3', finger: '5', label: 'C3' },
        { note: 'E3', finger: '3', label: 'E3' },
        { note: 'B3', finger: '1', label: 'B3', tone: 'rh' },
      ],
    },
    {
      symbol: 'Am7',
      notesLabel: 'A2 · C3 · G3',
      badge: '小七音 G3 · 5-3-1',
      tone: 'blue',
      highlights: [
        { note: 'A2', finger: '5', label: 'A2' },
        { note: 'C3', finger: '3', label: 'C3' },
        { note: 'G3', finger: '1', label: 'G3', tone: 'rh' },
      ],
    },
    {
      symbol: 'Dm7',
      notesLabel: 'D3 · F3 · C4',
      badge: '小七音 C4 · 5-3-1',
      tone: 'blue',
      highlights: [
        { note: 'D3', finger: '5', label: 'D3' },
        { note: 'F3', finger: '3', label: 'F3' },
        { note: 'C4', finger: '1', label: 'C4', tone: 'rh' },
      ],
    },
    {
      symbol: 'G7',
      notesLabel: 'G2 · B2 · F3',
      badge: '属七音 F3 · 5-3-1',
      tone: 'lh',
      highlights: [
        { note: 'G2', finger: '5', label: 'G2' },
        { note: 'B2', finger: '3', label: 'B2' },
        { note: 'F3', finger: '1', label: 'F3', tone: 'rh' },
      ],
    },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'media/lead-sheet-arrange-steps.svg'), renderFlowOrTableDiagram({
  ariaLabel: 'Lead Sheet 单行旋律和弦谱三步自主配伴奏流程图',
  title: '拿到任意和弦谱（Lead Sheet）：三步自主配伴奏公式',
  subtitle: '不再依赖逐音写死的双手谱，只要有「单行主旋律 ＋ 上方和弦符号」，按三步即可立刻弹出完整双手版',
  footer: '进阶秘诀：主歌可先只做第 1–2 步保持克制，进入副歌再开启第 3 步过门与 1-5-8 流水织体',
  mode: 'steps',
  loopLabel: '套用任意歌单 · 三步上手',
  steps: [
    {
      badge: '1',
      title: '看拍号选织体',
      tone: 'blue',
      desc: '4/4 抒情 → 柱式 / 1-5-8\n4/4 轻快 → 四分 / 切分\n3/4 优雅 → 根音＋双音',
    },
    {
      badge: '2',
      title: '按符号定落点',
      tone: 'rh',
      desc: '读上方和弦字母\n优先保留共同音就近转位\n左手稳控在 F2–C4 区',
    },
    {
      badge: '3',
      title: '长音空隙加填充',
      tone: 'lh',
      desc: '右手唱长音或停顿时\n左手补 1–2 拍分解过门\n主旋律 70% 伴奏 30%',
    },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'media/transpose-c-g-f.svg'), renderFlowOrTableDiagram({
  ariaLabel: 'I、V、vi、IV 万能级数在 C 大调、G 大调与 F 大调的移调速查对照表',
  title: '级数移调速查表：用「1–5–6–4」瞬间切换 C / G / F 调',
  subtitle: '大脑记住的是和弦级数功能（I–V–vi–IV），切换调号时只需把整套级数平移到新主音上',
  footer: '常用技巧：副歌最后一遍整体从 C 调升至 G 调（多 1 个 F♯）或从 C 调换到柔和的 F 调（多 1 个 B♭）',
  mode: 'table',
  columns: [
    { label: '调性与调号', weight: 1.9 },
    { label: 'I（1 级）', weight: 1 },
    { label: 'V（5 级）', weight: 1 },
    { label: 'vi（6 级）', weight: 1 },
    { label: 'IV（4 级）', weight: 1 },
  ],
  rows: [
    ['C 大调（无升降）', { text: 'C', tone: 'lh', pill: true }, { text: 'G', tone: 'lh', pill: true }, { text: 'Am', tone: 'blue', pill: true }, { text: 'F', tone: 'lh', pill: true }],
    ['G 大调（1♯：F♯）', { text: 'G', tone: 'rh', pill: true }, { text: 'D', tone: 'rh', pill: true }, { text: 'Em', tone: 'blue', pill: true }, { text: 'C', tone: 'rh', pill: true }],
    ['F 大调（1♭：B♭）', { text: 'F', tone: 'blue', pill: true }, { text: 'C', tone: 'blue', pill: true }, { text: 'Dm', tone: 'blue', pill: true }, { text: 'B♭', tone: 'red', pill: true }],
  ],
}));

writeUtf8(path.join(PC03_DIR, 'media/improv-pentatonic-map.svg'), renderKeyboardDiagram({
  ariaLabel: 'C 大调五声音阶安全音池 C-D-E-G-A 与即兴问答口诀键盘图',
  title: '永不踩雷的即兴安全音池：C 大调五声音阶（C–D–E–G–A）',
  subtitle: '右手避开容易打架的 F 与 B，在金色高亮的 5 个白键里自由组合，配合左手 C–G–Am–F 怎么弹都和谐',
  footer: '四小节即兴问答口诀：前 2 小节向上游走停在 E / G / A（发问）→ 后 2 小节顺势下行落回 C（完美回答）',
  startNote: 'C4',
  endNote: 'C5',
  highlights: [
    { note: 'C4', tone: 'blue', finger: '1', label: 'C4', sublabel: '回家音' },
    { note: 'D4', tone: 'rh', finger: '2', label: 'D4', sublabel: '安全音' },
    { note: 'E4', tone: 'rh', finger: '3', label: 'E4', sublabel: '提问音' },
    { note: 'F4', tone: 'muted', label: 'F', sublabel: '先避开', soft: true },
    { note: 'G4', tone: 'rh', finger: '4', label: 'G4', sublabel: '提问音' },
    { note: 'A4', tone: 'rh', finger: '5', label: 'A4', sublabel: '安全音' },
    { note: 'B4', tone: 'muted', label: 'B', sublabel: '先避开', soft: true },
    { note: 'C5', tone: 'blue', label: 'C5', sublabel: '高回家音', soft: true },
  ],
  brackets: [
    { from: 'C4', to: 'A4', position: 'top', tone: 'rh', label: '前 2 小节：上行提问（停在 E / G / A）' },
    { from: 'C4', to: 'E4', position: 'bottom', tone: 'blue', label: '后 2 小节：下行回到 C（稳定回答）' },
  ],
}));

// PC03 Preserved Scores (S10–S13, P10–P13)
writeUtf8(path.join(PC03_DIR, 'scores/cafe-sevenths.musicxml'), buildMusicXml({
  title: '咖啡馆七和弦',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  auditCapabilities: ['practice.duration'],
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], lh: '[C3,E3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], lh: '[A2,C3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Dm7' }], lh: '[D3,F3,C4]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }], lh: '[G2,B2,F3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/play-tipsy-dusk.musicxml'), buildMusicXml({
  title: '微醺黄昏',
  composer: 'PianoSpace 原创轻爵士流行抒情小品',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  staves: 2,
  auditCapabilities: ['practice.duration', 'practice.dynamics'],
  measures: [
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'E5:q.(4) D5:e(3) B4:h(1)', lh: '[C3,E3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], rh: 'C5:q.(2) D5:e(3) E5:h(4)', lh: '[A2,C3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Dm7' }], rh: 'F5:q.(5) E5:e(4) C5:h(2)', lh: '[D3,F3,C4]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }], rh: 'D5:q.(3) C5:e(2) B4:h(1)', lh: '[G2,B2,F3]:w(5,3,1)' },
    { dynamics: 'f', harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'G5:q.(5) E5:e(3) D5:q(2) B4:q(1)', lh: '[C3,E3,B3]:q.(5,3,1) [C3,E3,B3]:e [C3,E3,B3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], rh: 'E5:q.(4) C5:e(2) G4:h(1)', lh: '[A2,C3,G3]:q.(5,3,1) [A2,C3,G3]:e [A2,C3,G3]:h' },
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'Dm7' }, { beat: 2, symbol: 'G7' }], rh: 'F5:q(5) E5:q(4) D5:q(3) B4:q(1)', lh: '[D3,F3,C4]:h(5,3,1) [G2,B2,F3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'E5:w(4)', lh: '[C3,E3,B3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/three-step-arrange.musicxml'), buildMusicXml({
  title: '三步配伴奏模板',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:h(5) D5:q(4) C5:q(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], rh: 'D5:h(4) B4:h(2)', lh: '[B2,D3,G3]:h(5,3,1) [B2,D3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:h(3) E5:h(5)', lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) A3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C5:w(3)', lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
  ],
}));

// Strictly 1855 public-domain Irish instrumental air (Londonderry Air), zero lyrics.
writeUtf8(path.join(PC03_DIR, 'scores/play-danny-boy-chords.musicxml'), buildMusicXml({
  title: '丹尼男孩（伦敦德里小调 · 流行和声编配）',
  composer: '爱尔兰传统器乐民谣《Londonderry Air》（1855 公版，PianoSpace 现代和声编配）',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  staves: 2,
  auditCapabilities: ['practice.duration', 'practice.dynamics'],
  measures: [
    { pickup: true, rh: 'B4:q(1) C5:q(2) D5:q(3)', lh: 'R:h.' },
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'E5:q.(4) D5:e(3) E5:q(4) A5:q(5)', lh: '[C3,E3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Fmaj7' }], rh: 'G5:q.(4) E5:e(2) D5:q(2) C5:q(1)', lh: '[F2,A2,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], rh: 'A4:h.(1) C5:q(2)', lh: '[A2,C3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }], rh: 'D5:h(3) B4:q(1) C5:q(2)', lh: '[G2,B2,F3]:w(5,3,1)' },
    { dynamics: 'f', harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'E5:q.(3) F5:e(4) G5:q(5) A5:q(5)', lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'Fmaj7' }], rh: 'G5:q.(4) E5:e(2) C5:q(1) E5:q(3)', lh: 'F2:e(5) C3:e(2) F3:e(1) C3:e(2) F3:h(1)' },
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'Dm7' }, { beat: 2, symbol: 'G7' }], rh: 'D5:q.(3) C5:e(2) D5:q(3) B4:q(1)', lh: '[D3,F3,C4]:h(5,3,1) [G2,B2,F3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'C5:w(2)', lh: '[C3,E3,B3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/degree-transpose-drill.musicxml'), buildMusicXml({
  title: '级数移调演练（C → F → G）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { keyFifths: 0, harmonies: [{ beat: 0, symbol: 'C' }, { beat: 2, symbol: 'G' }], rh: 'E5:q(5) D5:q(4) D5:q(4) B4:q(2)', lh: '[C3,E3,G3]:h(5,3,1) [G2,B2,D3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }, { beat: 2, symbol: 'F' }], rh: 'C5:q(3) B4:q(2) A4:h(1)', lh: '[A2,C3,E3]:h(5,3,1) [F2,A2,C3]:h(5,3,1)' },
    { keyFifths: -1, harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'C' }], rh: 'A4:q(5) G4:q(4) G4:q(4) E4:q(2)', lh: '[F2,A2,C3]:h(5,3,1) [C3,E3,G3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Dm' }, { beat: 2, symbol: 'Bb' }], rh: 'F4:q(3) E4:q(2) D4:h(1)', lh: '[D3,F3,A3]:h(5,3,1) [Bb2,D3,F3]:h(5,3,1)' },
    { keyFifths: 1, harmonies: [{ beat: 0, symbol: 'G' }, { beat: 2, symbol: 'D' }], rh: 'B4:q(5) A4:q(4) A4:q(4) F#4:q(2)', lh: '[G2,B2,D3]:h(5,3,1) [D3,F#3,A3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Em' }, { beat: 2, symbol: 'C' }], rh: 'G4:q(3) F#4:q(2) E4:h(1)', lh: '[E3,G3,B3]:h(5,3,1) [C3,E3,G3]:h(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/play-same-sky-transpose.musicxml'), buildMusicXml({
  title: '同一片天空（C 调 → G 调升调高潮）',
  composer: 'PianoSpace 原创移调流行小品',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  auditCapabilities: ['practice.duration', 'practice.dynamics'],
  measures: [
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E4:q(3) G4:q(5) G4:h(5)', lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D4:q(2) G4:q(5) G4:h(5)', lh: '[G2,B2,D3]:h(5,3,1) [G2,B2,D3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'E4:q(3) D4:q(2) C4:q(1) E4:q(3)', lh: '[A2,C3,E3]:h(5,3,1) [A2,C3,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'G' }], rh: 'D4:h(2) G4:h(5)', lh: '[F2,A2,C3]:h(5,3,1) [G2,B2,D3]:h(5,3,1)' },
    { keyFifths: 1, dynamics: 'f', harmonies: [{ beat: 0, symbol: 'G' }], rh: 'B4:q(3) D5:q(5) D5:h(5)', lh: '[G2,B2,D3]:q(5,3,1) [G2,B2,D3]:q [G2,B2,D3]:q [G2,B2,D3]:q' },
    { harmonies: [{ beat: 0, symbol: 'D' }], rh: 'A4:q(2) D5:q(5) D5:h(5)', lh: '[D3,F#3,A3]:q(5,3,1) [D3,F#3,A3]:q [D3,F#3,A3]:q [D3,F#3,A3]:q' },
    { harmonies: [{ beat: 0, symbol: 'Em' }, { beat: 2, symbol: 'C' }], rh: 'B4:q(3) A4:q(2) G4:q(1) B4:q(3)', lh: '[E3,G3,B3]:q(5,3,1) [E3,G3,B3]:q [C3,E3,G3]:q(5,3,1) [C3,E3,G3]:q' },
    { harmonies: [{ beat: 0, symbol: 'D' }, { beat: 2, symbol: 'G' }], rh: 'A4:q(2) F#4:q(1) G4:h(2)', lh: '[D3,F#3,A3]:h(5,3,1) [G2,B2,D3]:h(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/pentatonic-qa-demo.musicxml'), buildMusicXml({
  title: '五声音阶即兴示范',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C4:q(1) D4:q(2) E4:q(3) G4:q(4)', lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'A4:h(5) G4:h(4)', lh: '[G2,B2,D3]:h(5,3,1) [G2,B2,D3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'A4:q(5) G4:q(4) E4:q(3) D4:q(2)', lh: '[A2,C3,E3]:h(5,3,1) [A2,C3,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'C' }], rh: 'E4:q(3) D4:q(2) C4:h(1)', lh: '[F2,A2,C3]:h(5,3,1) [C3,E3,G3]:h(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/play-your-own-melody.musicxml'), buildMusicXml({
  title: '属于你的旋律（PC03 和弦线终极毕业曲）',
  composer: 'PianoSpace 原创流行毕业编配（含五声音阶即兴尾声示范）',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  auditCapabilities: ['practice.duration', 'practice.dynamics'],
  measures: [
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'E5:q(4) D5:q(3) C5:h(2)', lh: '[C3,E3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G/B' }], rh: 'D5:q(3) C5:q(2) B4:h(1)', lh: '[B2,D3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], rh: 'C5:q(2) D5:q(3) E5:h(4)', lh: '[A2,C3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Fmaj7' }], rh: 'E5:q(4) D5:q(3) C5:h(2)', lh: '[F2,A2,E3]:w(5,3,1)' },
    { dynamics: 'f', harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G5:q.(5) E5:e(3) D5:q(2) C5:q(1)', lh: 'C3:e(5) G3:e(2) C4:e(1) G3:e(2) C4:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'D5:q.(3) E5:e(4) D5:h(3)', lh: 'G2:e(5) D3:e(2) G3:e(1) D3:e(2) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'E5:q.(4) D5:e(3) C5:q(2) A4:q(1)', lh: 'A2:e(5) E3:e(2) A3:e(1) E3:e(2) A3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'G' }], rh: 'C5:h(2) D5:h(3)', lh: '[F2,A2,C3]:h(5,3,1) [G2,B2,D3]:h(5,3,1)' },
    { dynamics: 'p', harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C5:q(1) D5:q(2) E5:q(3) G5:q(4)', lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'A5:h(5) G5:h(4)', lh: '[G2,B2,D3]:h(5,3,1) [G2,B2,D3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'E5:q(3) G5:q(4) E5:q(3) D5:q(2)', lh: '[A2,C3,E3]:h(5,3,1) [A2,C3,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'C' }], rh: 'D5:q(2) E5:q(3) C5:h(1)', lh: '[F2,A2,C3]:h(5,3,1) [C3,E3,G3]:h(5,3,1)' },
  ],
}));

// PC03 New v2.0.0 Micro-Drills & Creative Variations (10 scores)
writeUtf8(path.join(PC03_DIR, 'scores/w10a-lh-cmaj7-am7.musicxml'), buildMusicXml({
  title: '热身：省五音 Cmaj7 ↔ Am7 咖啡馆切换',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], lh: '[C3,E3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], lh: '[A2,C3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], lh: '[C3,E3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], lh: '[A2,C3,G3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/w10b-lh-dm7-g7.musicxml'), buildMusicXml({
  title: '热身：省五音 Dm7 → G7 → Cmaj7 爵士终止',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Dm7' }], lh: '[D3,F3,C4]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }], lh: '[G2,B2,F3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], lh: '[C3,E3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Dm7' }, { beat: 2, symbol: 'G7' }], lh: '[D3,F3,C4]:h(5,3,1) [G2,B2,F3]:h(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/w11a-lh-leadsheet-roots.musicxml'), buildMusicXml({
  title: '热身：看和弦符号单手快抓根音与七和弦',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], lh: 'C3:h(5) [C3,E3,B3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Fmaj7' }], lh: 'F2:h(5) [F2,A2,E3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], lh: 'A2:h(5) [A2,C3,G3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }], lh: 'G2:h(5) [G2,B2,F3]:h(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/c11-danny-boy-block-var.musicxml'), buildMusicXml({
  title: '变奏挑战：《丹尼男孩》换温和二分柱式编配（M5–M8）',
  composer: '爱尔兰传统器乐民谣《Londonderry Air》（1855 公版，PianoSpace 二分柱式变奏）',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'E5:q.(3) F5:e(4) G5:q(5) A5:q(5)', lh: '[C3,E3,B3]:h(5,3,1) [C3,E3,B3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Fmaj7' }], rh: 'G5:q.(4) E5:e(2) C5:q(1) E5:q(3)', lh: '[F2,A2,E3]:h(5,3,1) [F2,A2,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Dm7' }, { beat: 2, symbol: 'G7' }], rh: 'D5:q.(3) C5:e(2) D5:q(3) B4:q(1)', lh: '[D3,F3,C4]:h(5,3,1) [G2,B2,F3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], rh: 'C5:w(2)', lh: '[C3,E3,B3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/w12a-lh-g-major-1564.musicxml'), buildMusicXml({
  title: '热身：G 大调（1♯）I–V–vi–IV 左手抓握',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 1,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'D' }], lh: '[D3,F#3,A3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Em' }], lh: '[E3,G3,B3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/w12b-lh-f-major-1564.musicxml'), buildMusicXml({
  title: '热身：F 大调（1♭）I–V–vi–IV 左手抓握',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: -1,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Dm' }], lh: '[D3,F3,A3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Bb' }], lh: '[Bb2,D3,F3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/c12-same-sky-f-major.musicxml'), buildMusicXml({
  title: '移调拓展：《同一片天空》柔和 F 大调（1♭）版',
  composer: 'PianoSpace v2 移调拓展谱',
  keyFifths: -1,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'A4:q(3) C5:q(5) C5:h(5)', lh: '[F2,A2,C3]:h(5,3,1) [F2,A2,C3]:h' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G4:q(2) C5:q(5) C5:h(5)', lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Dm' }, { beat: 2, symbol: 'Bb' }], rh: 'A4:q(3) G4:q(2) F4:q(1) A4:q(3)', lh: '[D3,F3,A3]:h(5,3,1) [Bb2,D3,F3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }, { beat: 2, symbol: 'F' }], rh: 'G4:q(2) E4:q(1) F4:h(2)', lh: '[C3,E3,G3]:h(5,3,1) [F2,A2,C3]:h(5,3,1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/w13a-rh-pentatonic-pool.musicxml'), buildMusicXml({
  title: '热身：右手 C 大调五声音阶安全音池（C–D–E–G–A）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) G4:q(4)' },
    { rh: 'A4:h(5) G4:h(4)' },
    { rh: 'A4:q(5) G4:q(4) E4:q(3) D4:q(2)' },
    { rh: 'C4:h(1) C4:h(1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/w13b-rh-pentatonic-qa.musicxml'), buildMusicXml({
  title: '热身：右手五声音阶 2+2 问句与答句',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'C4:q(1) E4:q(3) G4:h(4)' },
    { rh: 'A4:q(5) G4:q(4) E4:h(3)' },
    { rh: 'G4:q(4) E4:q(3) D4:q(2) E4:q(3)' },
    { rh: 'D4:h(2) C4:h(1)' },
  ],
}));

writeUtf8(path.join(PC03_DIR, 'scores/c13-your-own-melody-alt-improv.musicxml'), buildMusicXml({
  title: '即兴变奏：《属于你的旋律》尾 4 小节第二版五声即兴',
  composer: 'PianoSpace v2 即兴变奏示范',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q.(3) G5:e(4) A5:h(5)', lh: '[C3,E3,G3]:h(5,3,1) [C3,E3,G3]:h' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'G5:q(4) E5:q(3) D5:h(2)', lh: '[G2,B2,D3]:h(5,3,1) [G2,B2,D3]:h' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:q(1) E5:q(3) G5:q(4) E5:q(3)', lh: '[A2,C3,E3]:h(5,3,1) [A2,C3,E3]:h' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'C' }], rh: 'D5:q.(2) E5:e(3) C5:h(1)', lh: '[F2,A2,C3]:h(5,3,1) [C3,E3,G3]:h(5,3,1)' },
  ],
}));

// PC03 unit.json (v2.0.0)
writeJson(path.join(PC03_DIR, 'unit.json'), {
  unitId: 'PC03',
  level: 'Lv.3',
  stage: 'Lv.3 · 编配与即兴',
  title: '演奏 · 和弦 3：七和弦色彩、移调与简易即兴',
  goals: [
    '掌握 Cmaj7 / Am7 / Dm7 / G7 省五音三指弹法与 Lead Sheet 三步自主配伴奏公式，脱离逐音喂谱',
    '运用级数思维在 C / G / F 调间自由移调，并借助 C 大调五声音阶安全音池创作专属 4 小节即兴旋律',
  ],
  prerequisites: ['PC02', 'piano-integration:I02', 'piano-rhythm:B03'],
  nextUnits: ['piano-play-melody:PM02'],
  scores: {
    S10: { file: 'scores/cafe-sevenths.musicxml', title: '咖啡馆七和弦（省五音三指法）' },
    P10: { file: 'scores/play-tipsy-dusk.musicxml', title: '微醺黄昏（轻爵士流行抒情）' },
    W10A: { file: 'scores/w10a-lh-cmaj7-am7.musicxml', title: '热身：省五音 Cmaj7 ↔ Am7 切换' },
    W10B: { file: 'scores/w10b-lh-dm7-g7.musicxml', title: '热身：Dm7 → G7 → Cmaj7 爵士终止' },
    S11: { file: 'scores/three-step-arrange.musicxml', title: '三步配伴奏模板（含和弦符号）' },
    P11: { file: 'scores/play-danny-boy-chords.musicxml', title: '丹尼男孩（伦敦德里小调 · 流行和声编配）' },
    W11A: { file: 'scores/w11a-lh-leadsheet-roots.musicxml', title: '热身：看和弦符号快抓根音与七和弦' },
    C11: { file: 'scores/c11-danny-boy-block-var.musicxml', title: '变奏挑战：《丹尼男孩》温和二分柱式版' },
    S12: { file: 'scores/degree-transpose-drill.musicxml', title: '级数移调演练（C → F → G）' },
    P12: { file: 'scores/play-same-sky-transpose.musicxml', title: '同一片天空（C → G 升调高潮）' },
    W12A: { file: 'scores/w12a-lh-g-major-1564.musicxml', title: '热身：G 大调 I–V–vi–IV 左手抓握' },
    W12B: { file: 'scores/w12b-lh-f-major-1564.musicxml', title: '热身：F 大调 I–V–vi–IV 左手抓握' },
    C12: { file: 'scores/c12-same-sky-f-major.musicxml', title: '移调拓展：《同一片天空》柔和 F 调（1♭）版' },
    S13: { file: 'scores/pentatonic-qa-demo.musicxml', title: '五声音阶即兴示范（一问一答）' },
    P13: { file: 'scores/play-your-own-melody.musicxml', title: '属于你的旋律（和弦线终极毕业曲）' },
    W13A: { file: 'scores/w13a-rh-pentatonic-pool.musicxml', title: '热身：右手 C 大调五声音阶安全音池' },
    W13B: { file: 'scores/w13b-rh-pentatonic-qa.musicxml', title: '热身：右手五声音阶 2+2 问答句' },
    C13: { file: 'scores/c13-your-own-melody-alt-improv.musicxml', title: '即兴变奏：《属于你的旋律》尾 4 小节第二版' },
  },
  lessons: [
    {
      lessonId: 'L10',
      title: '第 10 课：七和弦浪漫色彩：Cmaj7 / Am7 / Dm7 / G7 咖啡馆爵士流行',
      file: 'L10.md',
      requiredSteps: ['EX-PC03-10', 'EX-PC03-L10-S2', 'EX-PC03-L10-D1', 'EX-PC03-L10-PW', 'EX-PC03-P10', 'CHK-PC03-10'],
    },
    {
      lessonId: 'L11',
      title: '第 11 课：看和弦符号自主配伴奏：Lead Sheet 三步编配公式',
      file: 'L11.md',
      requiredSteps: ['EX-PC03-L11-D1', 'EX-PC03-11', 'EX-PC03-L11-D2', 'EX-PC03-L11-PW', 'EX-PC03-P11', 'CHK-PC03-11'],
    },
    {
      lessonId: 'L12',
      title: '第 12 课：级数移调实战：用 1–5–6–4 思维从 C 调移至 G / F 调',
      file: 'L12.md',
      requiredSteps: ['EX-PC03-L12-D1', 'EX-PC03-12', 'EX-PC03-L12-D2', 'EX-PC03-L12-PW', 'EX-PC03-P12'],
    },
    {
      lessonId: 'L13',
      title: '第 13 课：五声音阶即兴问答与终极毕业曲：《属于你的旋律》',
      file: 'L13.md',
      requiredSteps: ['EX-PC03-L13-D1', 'EX-PC03-13', 'EX-PC03-L13-D2', 'EX-PC03-L13-PW', 'EX-PC03-P13', 'CHK-PC03-13'],
    },
  ],
  demos: {
    'DEMO-PC03-10': { score: 'S10', title: '示范：左手 Cmaj7–Am7–Dm7–G7 咖啡馆七和弦', speed: 0.9 },
    'DEMO-PC03-P10': { score: 'P10', title: '示范：原创轻爵士流行《微醺黄昏》', speed: 0.9 },
    'DEMO-PC03-11': { score: 'S11', title: '示范：《三步配伴奏模板》织体叠加', speed: 0.9 },
    'DEMO-PC03-P11': { score: 'P11', title: '示范：《丹尼男孩（伦敦德里小调）》七和弦编配', speed: 0.9 },
    'DEMO-PC03-12': { score: 'S12', title: '示范：《级数移调演练》C → F → G 三调串联', speed: 0.9 },
    'DEMO-PC03-P12': { score: 'P12', title: '示范：原创升调高潮曲《同一片天空》', speed: 0.9 },
    'DEMO-PC03-13': { score: 'S13', title: '示范：《五声音阶即兴示范》C–D–E–G–A 问答', speed: 0.9 },
    'DEMO-PC03-P13': { score: 'P13', title: '示范：终极毕业曲《属于你的旋律》', speed: 0.9 },
  },
  exercises: {
    // L10 (7 visible + 0 REM)
    'EX-PC03-L10-W1': mkWait('W10A', '七和弦热身：左手省五音 Cmaj7 ↔ Am7 切换', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC03-L10-W2': mkWait('W10B', '爵士热身：左手 Dm7 → G7 → Cmaj7 柔和终止', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC03-10': mkWait('S10', '等我弹：左手 Cmaj7 / Am7 / Dm7 / G7 省五音三指齐按', 'L', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC03-L10-S2': mkRhythm('S10', '跟拍长音：左手咖啡馆七和弦慵懒满拍循环', 'L', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 1, minHoldRatio: 0.7, maxShortHold: 1 },
    }),
    'EX-PC03-L10-D1': mkRhythm('P10', '右手独立：《微醺黄昏》附点旋律与强弱呼吸', 'R', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minDynamicContrast: 12 },
    }),
    'EX-PC03-L10-PW': mkWait('P10', '双手初合：《微醺黄昏》等我弹对齐七和弦与附点', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC03-P10': mkRhythm('P10', '跟拍色彩：双手轻爵士流行《微醺黄昏》', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
    }),

    // L11 (7 visible + 1 REM)
    'EX-PC03-L11-W1': mkWait('W11A', '读符热身：看和弦符号单手快抓根音与七和弦', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC03-L11-D1': mkRhythm('S11', '左手编配：《三步配伴奏模板》柱式→转位→过门', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC03-11': mkWait('S11', '等我弹：双手演练《三步配伴奏模板》', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC03-L11-D2': mkRhythm('P11', '左手独立：《丹尼男孩》8 小节七和弦＋流水编配', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 } }),
    'EX-PC03-L11-PW': mkWait('P11', '双手初合：《丹尼男孩》等我弹对齐弱起与过门', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC03-P11': mkRhythm('P11', '跟拍编配：双手七和弦抒情版《丹尼男孩》', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
      remediationRef: 'REM-PC03-P11',
    }),
    'REM-PC03-P11': mkRhythm('P11', '慢速补练（0.75×）：《丹尼男孩》七和弦编配', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
    }),
    'EX-PC03-L11-C1': mkRhythm('C11', '换织体挑战：《丹尼男孩》高潮改配温和二分柱式', 'both', {
      speed: 0.95,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
    }),

    // L12 (8 visible + 1 REM)
    'EX-PC03-L12-W1': mkWait('W12A', 'G 调热身：左手 G–D(F♯)–Em–C 级数抓握', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC03-L12-W2': mkWait('W12B', 'F 调热身：左手 F–C–Dm–B♭ 级数抓握', 'L', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC03-L12-D1': mkRhythm('S12', '左手移调：《级数移调演练》C → F → G 三调循环', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC03-12': mkWait('S12', '等我弹：双手体验 C → F → G 同动机三调移调', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC03-L12-D2': mkRhythm('P12', '左手独立：《同一片天空》C → G 升调脉冲切换', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 } }),
    'EX-PC03-L12-PW': mkWait('P12', '双手初合：《同一片天空》等我弹对准第 5 小节升调', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC03-P12': mkRhythm('P12', '跟拍升调：双手演绎《同一片天空》（C → G 调）', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
      remediationRef: 'REM-PC03-P12',
    }),
    'REM-PC03-P12': mkRhythm('P12', '慢速补练（0.75×）：《同一片天空》C → G 移调', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
    }),
    'EX-PC03-L12-C1': mkRhythm('C12', '移调拓展挑战：《同一片天空》柔和 F 大调（1♭）版', 'both', {
      speed: 0.95,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
    }),

    // L13 (8 visible + 1 REM)
    'EX-PC03-L13-W1': mkWait('W13A', '音池热身：右手 C 大调五声音阶 C–D–E–G–A 摸熟', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-PC03-L13-W2': mkRhythm('W13B', '问答热身：右手五声音阶 2+2 提问与落 C 回答', 'R', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC03-L13-D1': mkRhythm('S13', '左手伴奏底：《五声音阶即兴示范》稳拍四和弦循环', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 } }),
    'EX-PC03-13': mkRhythm('S13', '跟拍问答：五声音阶安全音池即兴示范', 'both', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
    }),
    'EX-PC03-L13-D2': mkRhythm('P13', '左手独立：《属于你的旋律》12 小节全套织体伴奏', 'L', { speed: 0.9, passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 } }),
    'EX-PC03-L13-PW': mkWait('P13', '双手初合：《属于你的旋律》12 小节等我弹贯通', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-PC03-P13': mkRhythm('P13', '和弦线终极毕业：《属于你的旋律》12 小节完整演奏', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
      remediationRef: 'REM-PC03-P13',
    }),
    'REM-PC03-P13': mkRhythm('P13', '慢速补练（0.75×）：《属于你的旋律》12 小节', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2, minDynamicContrast: 12 },
    }),
    'EX-PC03-L13-C1': mkRhythm('C13', '即兴变奏挑战：尾 4 小节第二版五声音阶旋律', 'both', {
      speed: 0.95,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 },
    }),
  },
  selfChecks: {
    'CHK-PC03-10': {
      title: '七和弦咖啡馆色彩听辨自查',
      prompt: '对比普通三和弦，是否清楚听出 Cmaj7 的梦幻浪漫以及 Am7/Dm7 带来的都市轻爵士微醺质感？',
    },
    'CHK-PC03-11': {
      title: '和弦符号自主编配思路自查',
      prompt: '看着《丹尼男孩》上方的 Cmaj7、Fmaj7、Am7、G7 符号，是否能说出每小节左手织体与转位的设计原因？',
    },
    'CHK-PC03-13': {
      title: '流行和弦线终极毕业与即兴自查',
      prompt: '是否已弹完标准版《属于你的旋律》，并尝试用 C-D-E-G-A 为最后 4 小节即兴弹过至少一遍专属旋律？',
    },
  },
});

// PC03 Lessons (L10–L13, Paradigm F 4–5 Interleaved Stages)
writeMd(path.join(PC03_DIR, 'L10.md'), [
  '# 第 10 课：七和弦浪漫色彩：Cmaj7 / Am7 / Dm7 / G7 咖啡馆爵士流行',
  '',
  '## 阶段 1 · 省五音三指七和弦单手抓握热身',
  '',
  '把三和弦升级成都市咖啡馆轻爵士，只需用小手友好的 **省五音三指法（根音 5 指 ＋ 三音 3 指 ＋ 七音 1 指）**：`maj7` 的 1 指从高八度根音往左退半音（`C4→B3`），`m7/7` 往左退全音（`A3→G3`、`D4→C4`、`G3→F3`），全白键且跨度小于八度！',
  '',
  '![Cmaj7 / Am7 / Dm7 / G7 省五音三指法键位与七音高亮图](media/jazz-pop-7th-colors.svg)',
  '',
  '先拆成两组热身，把大七和弦的梦幻与 `Dm7→G7` 的爵士引力分别抓稳：',
  '',
  ...block('exercise', 'EX-PC03-L10-W1'),
  ...block('exercise', 'EX-PC03-L10-W2'),
  '## 阶段 2 · 左手《咖啡馆七和弦》慵懒自动驾驶',
  '',
  '把四个七和弦串成 `I–vi–ii–V`（`Cmaj7 → Am7 → Dm7 → G7`），切忌大力砸键，像轻轻推开一扇木门般送入琴键。先听示范，再等我弹定位、跟拍长音按满整拍：',
  '',
  ...block('demo', 'DEMO-PC03-10'),
  ...block('exercise', 'EX-PC03-10'),
  ...block('exercise', 'EX-PC03-L10-S2'),
  '## 阶段 3 · 《微醺黄昏》右手附点与双手初合',
  '',
  '先独立练顺右手带附点的慵懒旋律与 `p → f → p` 呼吸，再用等我弹把左手七和弦与第 5–6 小节轻微切分对齐：',
  '',
  ...block('exercise', 'EX-PC03-L10-D1'),
  ...block('exercise', 'EX-PC03-L10-PW'),
  '## 阶段 4 · 完整演奏：《微醺黄昏》',
  '',
  '沉醉在柔和的暮色七和弦色彩中完成跟拍演奏，最后勾选色彩听辨自查：',
  '',
  ...block('demo', 'DEMO-PC03-P10'),
  ...block('exercise', 'EX-PC03-P10'),
  ...block('self-check', 'CHK-PC03-10'),
  '只调整大指一颗七音，整首歌气质就焕然一新！下一课把全部工具打包成「Lead Sheet 三步自主编配公式」。',
]);

writeMd(path.join(PC03_DIR, 'L11.md'), [
  '# 第 11 课：看和弦符号自主配伴奏：Lead Sheet 三步编配公式',
  '',
  '## 阶段 1 · 看和弦符号快抓根音与七和弦热身',
  '',
  '网上流行谱大多只有单行主旋律配字母和弦（Lead Sheet）。按下面三步即可自主配出双手版：① 看拍号情绪选织体 → ② 读符号就近定落点 → ③ 在右手长音空隙加 1–2 拍分解过门：',
  '',
  '![Lead Sheet 三步自主配伴奏拆解流程图](media/lead-sheet-arrange-steps.svg)',
  '',
  '先练眼睛扫到 `Cmaj7 / Fmaj7 / Am7 / G7` 符号时左手立刻抓准根音与三指和弦：',
  '',
  ...block('exercise', 'EX-PC03-L11-W1'),
  '## 阶段 2 · 《三步配伴奏模板》织体叠加自动驾驶',
  '',
  '观察 4 小节如何把「柱式铺底 → 就近转位 `G/B` → 长音空隙加 `1-5-8` 过门」层层叠加。先听示范，单手跑顺左手编配再双手等我弹合体：',
  '',
  ...block('demo', 'DEMO-PC03-11'),
  ...block('exercise', 'EX-PC03-L11-D1'),
  ...block('exercise', 'EX-PC03-11'),
  '## 阶段 3 · 《丹尼男孩》左手编配与双手初合',
  '',
  '本曲选用 1855 年爱尔兰公版器乐旋律《Londonderry Air》自主编配。先独立走顺左手 M1–4 柱式铺底 → M5–6 `1-5-8` 流水过门 → M7–8 `Dm7→G7→Cmaj7` 收尾，再用等我弹对准开头三拍弱起：',
  '',
  ...block('exercise', 'EX-PC03-L11-D2'),
  ...block('exercise', 'EX-PC03-L11-PW'),
  '## 阶段 4 · 完整演奏：《丹尼男孩（伦敦德里小调）》',
  '',
  '带着抒情歌唱感完成全曲跟拍、长音与强弱验收，并完成编配思路自查：',
  '',
  ...block('demo', 'DEMO-PC03-P11'),
  ...block('exercise', 'EX-PC03-P11'),
  ...block('self-check', 'CHK-PC03-11'),
  '## 阶段 5 · 换伴奏织体变奏挑战（推荐可选）',
  '',
  '同一份 Lead Sheet 绝不止一种弹法！试着把高潮 M5–M8 的流水分解换成温和沉稳的二分柱式，听听情绪如何立刻变得庄重温暖：',
  '',
  ...block('exercise', 'EX-PC03-L11-C1'),
  '恭喜掌握脱离逐音喂谱的核心公式！下一课用级数思维一键搞定 C / G / F 三调移调。',
]);

writeMd(path.join(PC03_DIR, 'L12.md'), [
  '# 第 12 课：级数移调实战：用 1–5–6–4 思维从 C 调移至 G / F 调',
  '',
  '## 阶段 1 · G 调（1♯）与 F 调（1♭）级数和弦热身',
  '',
  '不再死背字母名，改记级数功能 **`I–V–vi–IV`（1–5–6–4）**，切换调性就像套滤镜：去 **G 大调** 记牢黑键 **`F♯`**（`D` 和弦为 `D-F♯-A`）；去 **F 大调** 记牢黑键 **`B♭`**（`IV` 级为 `B♭-D-F`）：',
  '',
  '![I / V / vi / IV 万能级数在 C / G / F 大调移调速查对照表](media/transpose-c-g-f.svg)',
  '',
  '先分别用左手抓熟 G 调与 F 调的 `1–5–6–4` 和弦落点：',
  '',
  ...block('exercise', 'EX-PC03-L12-W1'),
  ...block('exercise', 'EX-PC03-L12-W2'),
  '## 阶段 2 · 《级数移调演练》C → F → G 三调自动驾驶',
  '',
  '完全相同的两小节动机依次在 C 调 → F 调（`B♭`）→ G 调（`F♯`）平滑平移。先听示范，跑顺左手三调切换再双手等我弹体验：',
  '',
  ...block('demo', 'DEMO-PC03-12'),
  ...block('exercise', 'EX-PC03-L12-D1'),
  ...block('exercise', 'EX-PC03-12'),
  '## 阶段 3 · 《同一片天空》升调左手与双手慢合',
  '',
  '流行歌最后一遍副歌常靠「突然整体升调」引爆高潮！《同一片天空》第 5 小节从 C 调直切 `1♯` G 调并开启四分脉冲。先练顺左手换调提速，再双手慢合把 `F♯` 按稳：',
  '',
  ...block('exercise', 'EX-PC03-L12-D2'),
  ...block('exercise', 'EX-PC03-L12-PW'),
  '## 阶段 4 · 完整演奏：《同一片天空（C → G 调）》',
  '',
  '前 4 小节 C 调轻柔叙事（`p`），第 5 小节果断升至 G 调燃情爆发（`f`），一气呵成完成跟拍验收：',
  '',
  ...block('demo', 'DEMO-PC03-P12'),
  ...block('exercise', 'EX-PC03-P12'),
  '## 阶段 5 · 移调拓展：柔和 F 大调（1♭）版（推荐可选）',
  '',
  '把同一段副歌旋律再往下平移到温柔宽厚的 **F 大调（`F–C–Dm–B♭`）**，真正体会一曲通吃三调的自由感：',
  '',
  ...block('exercise', 'EX-PC03-L12-C1'),
  '现在遇到 C / G / F 调歌曲都能一键移调！最后一课进入五声音阶即兴与和弦线终极毕业。',
]);

writeMd(path.join(PC03_DIR, 'L13.md'), [
  '# 第 13 课：五声音阶即兴问答与终极毕业曲：《属于你的旋律》',
  '',
  '## 阶段 1 · 五声音阶安全音池与 2+2 问答热身',
  '',
  '把大调白键里最容易与和弦打架的 `F` 和 `B` 暂时藏起来，剩下的 **`C–D–E–G–A`** 构成永不踩雷的五声音阶安全音池！遵循「前 2 小节上行停在 `E/G/A` 提问 → 后 2 小节下行落回 `C` 回答」公式，怎么弹都悦耳：',
  '',
  '![C 大调五声音阶安全音池 C-D-E-G-A 与即兴问答口诀图](media/improv-pentatonic-map.svg)',
  '',
  '先用右手摸熟五个安全音，再练一组 2+2 呼吸感问答短句：',
  '',
  ...block('exercise', 'EX-PC03-L13-W1'),
  ...block('exercise', 'EX-PC03-L13-W2'),
  '## 阶段 2 · 《五声音阶即兴示范》双手问答自动驾驶',
  '',
  '先听示范，稳住左手 `C–G–Am–F/C` 伴奏底，再双手合奏 4 小节标准五声问答，感受“少即是多”的留白韵味：',
  '',
  ...block('demo', 'DEMO-PC03-13'),
  ...block('exercise', 'EX-PC03-L13-D1'),
  ...block('exercise', 'EX-PC03-13'),
  '## 阶段 3 · 《属于你的旋律》12 小节左手与慢合',
  '',
  '终极毕业曲集齐七和弦铺底（M1–4）、`1-5-8` 流水高潮（M5–8）与五声音阶尾声（M9–12）。先单独跑顺左手全套织体，再用等我弹把 12 小节完整贯通：',
  '',
  ...block('exercise', 'EX-PC03-L13-D2'),
  ...block('exercise', 'EX-PC03-L13-PW'),
  '## 阶段 4 · 和弦线终极毕业演出：《属于你的旋律》',
  '',
  '带着全部强弱起伏与歌唱呼吸完成 12 小节毕业验收；通关后关掉跟弹，用左手循环 `C–G–Am–F`＋右手 `C–D–E–G–A` 自由改写第 9–12 小节并勾选毕业自查：',
  '',
  ...block('demo', 'DEMO-PC03-P13'),
  ...block('exercise', 'EX-PC03-P13'),
  ...block('self-check', 'CHK-PC03-13'),
  '## 阶段 5 · 第二版即兴尾声灵感拓展（推荐可选）',
  '',
  '想多收藏一种即兴句式？试试下面这套带附点呼吸与高音 `A5` 亮点的第二版尾声变奏，激发你的个人创作灵感：',
  '',
  ...block('exercise', 'EX-PC03-L13-C1'),
  '恭喜 **`piano-play-chords` 流行和弦线终极毕业**！现在可以自由弹奏喜欢的歌单，或前往经典独奏线（`piano-play-melody:PM02`）继续探索！',
]);

// ============================================================================
// 5. SOURCES.md (v2.0.0 — 100% Attribution & Copyright Audit for 10 SVGs + 53 MusicXMLs)
// ============================================================================
writeMd(path.join(COURSE_DIR, 'SOURCES.md'), [
  '# `piano-play-chords` 课程包素材来源与版权清单（v2.0.0）',
  '',
  '- 课程包标识：`piano-play-chords`（`contentVersion: 2.0.0`）',
  '- 单元范围：`PC01`（Lv.2 · 4 课）、`PC02`（Lv.3 · 5 课）、`PC03`（Lv.3 · 4 课），共计 3 单元 13 节微课、94 项正文练习 ＋ 14 项隐藏 `0.75×` 补练。',
  '- 生成方式：全部 **10 张原创教学图（SVG）** 与 **53 份乐谱（MusicXML：保留 26 份 `S/P` ＋ 新增 27 份和弦微练／切片／变奏／移调／即兴谱）** 均由 `tools/course/generators/build-piano-play-chords.mjs` 通过项目自有工具链（`svg-kit.mjs` + `musicxml-builder.mjs`）程序化生成，0 外部受版权保护素材复用，全部音域严格控制在 61 键 `C2–C7` 内。',
  '',
  '## 1. 教学示意图清单（10 张原创 SVG）',
  '',
  '| 单元 | 文件路径 | 适用课次 | 来源与许可 |',
  '|---|---|---|---|',
  '| `PC01` | `units/PC01/media/pop-chords-cgaf.svg` | `L01–L02` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC01` | `units/PC01/media/chord-rhythm-patterns.svg` | `L03` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC02` | `units/PC02/media/pop-voice-leading.svg` | `L05` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC02` | `units/PC02/media/chords-dm-em-g7.svg` | `L06` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC02` | `units/PC02/media/broken-chord-158.svg` | `L07` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC02` | `units/PC02/media/alberti-vs-pop-sync.svg` | `L08` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC03` | `units/PC03/media/jazz-pop-7th-colors.svg` | `L10` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC03` | `units/PC03/media/lead-sheet-arrange-steps.svg` | `L11` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC03` | `units/PC03/media/transpose-c-g-f.svg` | `L12` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `PC03` | `units/PC03/media/improv-pentatonic-map.svg` | `L13` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '',
  '## 2. 练习与演奏曲谱清单（53 份 MusicXML）',
  '',
  '| 单元 | 谱例 ID | 文件路径 | 曲目名称 | 来源与版权合规说明 |',
  '|---|---|---|---|---|',
  '| `PC01` | `S01` | `units/PC01/scores/cg-chord-switch.musicxml` | C 与 G 切换 | PianoSpace 原创教学短练 |',
  '| `PC01` | `P01` | `units/PC01/scores/play-down-in-the-valley.musicxml` | 顺流而下（Down in the Valley） | 19 世纪美国传统民谣（公版旋律），PianoSpace 原创 3/4 拍 C/G 伴奏编配 |',
  '| `PC01` | `W01A` | `units/PC01/scores/w01a-lh-c-triad-land.musicxml` | 热身：左手 C 三和弦稳落 | PianoSpace v2 原创微练谱 |',
  '| `PC01` | `W01B` | `units/PC01/scores/w01b-lh-cg-slow-switch.musicxml` | 热身：左手 C ↔ G 慢速切换 | PianoSpace v2 原创微练谱 |',
  '| `PC01` | `S02` | `units/PC01/scores/four-chords-loop.musicxml` | 万能四和弦循环 | PianoSpace 原创教学短练 |',
  '| `PC01` | `P02` | `units/PC01/scores/play-starlight-diary.musicxml` | 星空日记 | PianoSpace 原创流行抒情小品 |',
  '| `PC01` | `W02A` | `units/PC01/scores/w02a-lh-am-f-switch.musicxml` | 热身：新和弦 Am ↔ F 微切换 | PianoSpace v2 原创微练谱 |',
  '| `PC01` | `W02B` | `units/PC01/scores/w02b-lh-g-am-f-bridge.musicxml` | 热身：G → Am → F → C 过渡桥 | PianoSpace v2 原创微练谱 |',
  '| `PC01` | `S03` | `units/PC01/scores/city-pulse.musicxml` | 城市心跳 | PianoSpace 原创教学短练 |',
  '| `PC01` | `P03` | `units/PC01/scores/play-sunny-avenue.musicxml` | 阳光大道 | PianoSpace 原创流行轻摇滚小品 |',
  '| `PC01` | `W03A` | `units/PC01/scores/w03a-lh-half-pulse.musicxml` | 热身：左手二分柱式稳脉冲 | PianoSpace v2 原创微练谱 |',
  '| `PC01` | `W03B` | `units/PC01/scores/w03b-lh-quarter-pulse.musicxml` | 热身：左手四分流行推进脉冲 | PianoSpace v2 原创微练谱 |',
  '| `PC01` | `S04` | `units/PC01/scores/cafe-waltz-chords.musicxml` | 午后咖啡馆 | PianoSpace 原创教学短练 |',
  '| `PC01` | `P04` | `units/PC01/scores/play-sea-breeze-letter.musicxml` | 海风来信 | PianoSpace 原创 PC01 毕业流行编配 |',
  '| `PC01` | `W04A` | `units/PC01/scores/w04a-lh-waltz-cg.musicxml` | 热身：左手 3/4 根音＋双音三拍摇摆 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `S05` | `units/PC02/scores/smooth-four-chords.musicxml` | 丝滑四和弦转位 | PianoSpace 原创教学短练 |',
  '| `PC02` | `P05` | `units/PC02/scores/play-rainy-street.musicxml` | 雨后街道 | PianoSpace 原创流行抒情小品 |',
  '| `PC02` | `W05A` | `units/PC02/scores/w05a-lh-c-gb-slide.musicxml` | 热身：C → G/B 留 1 指 G3 顺滑下移 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `W05B` | `units/PC02/scores/w05b-lh-am-fa-common.musicxml` | 热身：Am → F/A 双共同音微调 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `S06` | `units/PC02/scores/six-chords-walk.musicxml` | 六和弦色彩漫步 | PianoSpace 原创教学短练 |',
  '| `PC02` | `P06` | `units/PC02/scores/play-vintage-postcard.musicxml` | 旧时光明信片 | PianoSpace 原创卡农色彩流行小品 |',
  '| `PC02` | `W06A` | `units/PC02/scores/w06a-lh-dm-em-minors.musicxml` | 热身：副三和弦 Dm ↔ Em 怀旧切换 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `W06B` | `units/PC02/scores/w06b-lh-g7-resolve.musicxml` | 热身：省五音 G7 → C 回家解决 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `S07` | `units/PC02/scores/flowing-moonlight-158.musicxml` | 流动的月色（1-5-8 分解） | PianoSpace 原创教学短练（显式八分音符记谱） |',
  '| `PC02` | `P07` | `units/PC02/scores/play-goodnight-town.musicxml` | 晚安小城 | PianoSpace 原创现代流行抒情独奏 |',
  '| `PC02` | `W07A` | `units/PC02/scores/w07a-lh-158-cg.musicxml` | 热身：C 与 G 左手 1-5-8 画弧分解 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `W07B` | `units/PC02/scores/w07b-lh-158-amf.musicxml` | 热身：Am 与 F 左手 1-5-8 画弧分解 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `S08` | `units/PC02/scores/dual-rhythm-box.musicxml` | 双面节奏盒 | PianoSpace 原创教学短练 |',
  '| `PC02` | `P08` | `units/PC02/scores/play-weekend-bicycle.musicxml` | 周末单车 | PianoSpace 原创活力轻摇滚流行小品 |',
  '| `PC02` | `W08A` | `units/PC02/scores/w08a-lh-alberti-pure.musicxml` | 热身：纯阿尔贝蒂低音 1-5-3-5 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `W08B` | `units/PC02/scores/w08b-lh-sync-block-pure.musicxml` | 热身：纯流行摇滚切分柱式 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `S09` | `units/PC02/scores/texture-cube-drill.musicxml` | 织体魔方 | PianoSpace 原创教学短练 |',
  '| `PC02` | `P09` | `units/PC02/scores/play-scarborough-fair-pop.musicxml` | 斯卡布罗集市（Scarborough Fair） | **合规说明**：仅采用 17 世纪英格兰传统多利亚民谣公版主旋律自主编配，**绝不包含** 1966 年受版权保护的《Canticle》对位副旋律与现代商业编曲 |',
  '| `PC02` | `W09A` | `units/PC02/scores/w09a-lh-block-to-arp-34.musicxml` | 热身：3/4 柱式切流水分解 | PianoSpace v2 原创微练谱 |',
  '| `PC02` | `C09` | `units/PC02/scores/c09-scarborough-climax-slice.musicxml` | 精磨切片：《斯卡布罗集市》高潮分解段 | 基于上述 17 世纪公版《Scarborough Fair》M5–M8 切片精磨 |',
  '| `PC03` | `S10` | `units/PC03/scores/cafe-sevenths.musicxml` | 咖啡馆七和弦 | PianoSpace 原创教学短练（省五音三指法） |',
  '| `PC03` | `P10` | `units/PC03/scores/play-tipsy-dusk.musicxml` | 微醺黄昏 | PianoSpace 原创轻爵士流行抒情小品 |',
  '| `PC03` | `W10A` | `units/PC03/scores/w10a-lh-cmaj7-am7.musicxml` | 热身：省五音 Cmaj7 ↔ Am7 切换 | PianoSpace v2 原创微练谱 |',
  '| `PC03` | `W10B` | `units/PC03/scores/w10b-lh-dm7-g7.musicxml` | 热身：Dm7 → G7 → Cmaj7 爵士终止 | PianoSpace v2 原创微练谱 |',
  '| `PC03` | `S11` | `units/PC03/scores/three-step-arrange.musicxml` | 三步配伴奏模板 | PianoSpace 原创教学短练 |',
  '| `PC03` | `P11` | `units/PC03/scores/play-danny-boy-chords.musicxml` | 丹尼男孩（伦敦德里小调 · 流行和声编配） | **合规说明**：仅采用 1855 年 George Petrie 采录出版的爱尔兰公版传统器乐旋律《Londonderry Air》自主编配七和弦伴奏，纯器乐版不含任何受版权保护歌词 |',
  '| `PC03` | `W11A` | `units/PC03/scores/w11a-lh-leadsheet-roots.musicxml` | 热身：看和弦符号快抓根音与七和弦 | PianoSpace v2 原创微练谱 |',
  '| `PC03` | `C11` | `units/PC03/scores/c11-danny-boy-block-var.musicxml` | 变奏挑战：《丹尼男孩》温和二分柱式版 | 基于 1855 年公版《Londonderry Air》M5–M8 原创二分柱式变奏 |',
  '| `PC03` | `S12` | `units/PC03/scores/degree-transpose-drill.musicxml` | 级数移调演练（C → F → G） | PianoSpace 原创教学短练 |',
  '| `PC03` | `P12` | `units/PC03/scores/play-same-sky-transpose.musicxml` | 同一片天空 | PianoSpace 原创升调流行小品（C → G 调） |',
  '| `PC03` | `W12A` | `units/PC03/scores/w12a-lh-g-major-1564.musicxml` | 热身：G 大调 I–V–vi–IV 左手抓握 | PianoSpace v2 原创微练谱 |',
  '| `PC03` | `W12B` | `units/PC03/scores/w12b-lh-f-major-1564.musicxml` | 热身：F 大调 I–V–vi–IV 左手抓握 | PianoSpace v2 原创微练谱 |',
  '| `PC03` | `C12` | `units/PC03/scores/c12-same-sky-f-major.musicxml` | 移调拓展：《同一片天空》柔和 F 大调版 | PianoSpace v2 原创 F 大调（1♭）移调拓展 |',
  '| `PC03` | `S13` | `units/PC03/scores/pentatonic-qa-demo.musicxml` | 五声音阶即兴示范 | PianoSpace 原创教学短练 |',
  '| `PC03` | `P13` | `units/PC03/scores/play-your-own-melody.musicxml` | 属于你的旋律 | PianoSpace 原创 PC03 终极毕业编配（含五声音阶即兴尾声示范） |',
  '| `PC03` | `W13A` | `units/PC03/scores/w13a-rh-pentatonic-pool.musicxml` | 热身：右手 C 大调五声音阶安全音池 | PianoSpace v2 原创微练谱 |',
  '| `PC03` | `W13B` | `units/PC03/scores/w13b-rh-pentatonic-qa.musicxml` | 热身：右手五声音阶 2+2 问答句 | PianoSpace v2 原创微练谱 |',
  '| `PC03` | `C13` | `units/PC03/scores/c13-your-own-melody-alt-improv.musicxml` | 即兴变奏：《属于你的旋律》尾 4 小节第二版 | PianoSpace v2 原创五声音阶即兴变奏示范 |',
]);

console.log('Generated courses/piano-play-chords/ v2.0.0 (3 units, 13 lessons, 10 SVGs, 53 MusicXMLs, 94 exercises).');
