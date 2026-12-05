// Reproducible course generator for courses/piano-integration/ (Batch V2-1, v2.0.0).
// Paradigm C: Chunked Hands-Together Interleaved Progression (6-8 exercises/lesson, 83 exercises total).
// Covers I01 (Lv.1, L01-L04), I02 (Lv.2, L05-L08), I03 (Lv.3, L09-L12) — 3 units, 12 lessons,
// 5 SVGs (1 reused + 4 new), 30 MusicXMLs (4 reused + 26 new), 100% C2-C7, ZERO bare <grace/>.
// 100% backward-compatible with all v1.0.0 scoreId / EX-* / DEMO-* / REM-* / CHK-* IDs.
// Run: node tools/course/generators/build-piano-integration.mjs

import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMusicXml } from '../lib/musicxml-builder.mjs';
import {
  renderFlowOrTableDiagram,
  renderStaffDiagram,
  renderTimelineCompareDiagram,
} from '../lib/svg-kit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const STARTER_DIR = path.join(REPO_ROOT, 'courses', 'piano-starter');
const COURSE_DIR = path.join(REPO_ROOT, 'courses', 'piano-integration');

function ensureDir(dir) {
  mkdirSync(dir, { recursive: true });
}

function writeUtf8(filePath, content) {
  ensureDir(path.dirname(filePath));
  writeFileSync(filePath, content, 'utf8');
}

function writeJson(filePath, obj) {
  writeUtf8(filePath, `${JSON.stringify(obj, null, 2)}\n`);
}

function writeMd(filePath, lines) {
  writeUtf8(filePath, `${lines.join('\n')}\n`);
}

function block(type, ref) {
  return ['```pianospace', `type: ${type}`, `ref: ${ref}`, '```', ''];
}

function copyStarterAsset(starterRel, targetRel) {
  const src = path.join(STARTER_DIR, starterRel);
  const dst = path.join(COURSE_DIR, targetRel);
  ensureDir(path.dirname(dst));
  copyFileSync(src, dst);
}

// Helper for concise exercise definitions
function exWait(score, title, hand, { speed = 0.85, layout = 'combined', maxWrongCount = 2, dynamics = null } = {}) {
  const caps = ['practice.wait'];
  const passRules = { requireComplete: true, maxSkipped: 0, maxWrongCount };
  if (dynamics) {
    caps.push('practice.dynamics');
    Object.assign(passRules, dynamics);
  }
  return {
    score,
    title,
    mode: 'wait',
    hand,
    speed,
    layout,
    sounds: { otherHand: true, demo: false, metronome: false },
    requiredCapabilities: caps,
    passRules,
  };
}

function exRhythm(score, title, hand, {
  speed = 0.9,
  layout = 'combined',
  difficulty = 'relaxed',
  maxMissed = 1,
  maxExtra = 2,
  duration = null,
  rest = null,
  dynamics = null,
  remediationRef = undefined,
} = {}) {
  const caps = ['practice.rhythm'];
  const passRules = { requireComplete: true, maxMissed };
  if (maxExtra !== null && maxExtra !== undefined) passRules.maxExtra = maxExtra;
  if (duration) {
    caps.push('practice.duration');
    Object.assign(passRules, duration);
  }
  if (rest) {
    caps.push('practice.rest');
    Object.assign(passRules, rest);
  }
  if (dynamics) {
    caps.push('practice.dynamics');
    Object.assign(passRules, dynamics);
  }
  const obj = {
    score,
    title,
    mode: 'rhythm',
    hand,
    speed,
    difficulty,
    layout,
    sounds: { otherHand: true, demo: false, metronome: true },
    requiredCapabilities: caps,
    passRules,
  };
  if (remediationRef) obj.remediationRef = remediationRef;
  return obj;
}

// ============================================================================
// 1. course.json (v2.0.0)
// ============================================================================
writeJson(path.join(COURSE_DIR, 'course.json'), {
  formatVersion: 1,
  courseId: 'piano-integration',
  contentVersion: '2.0.0',
  title: '双手结合枢纽：四级合手、声部分层与演出准备',
  summary: '跨越“单手会弹、双手崩溃”断崖的核心枢纽（v2.0.0 五阶切片讲练穿插，12 课 83 练）：按“左手独立 → 右手/切片慢合 → 融合乐句 → 完整双手作品 → 演出挑战”平滑进阶，覆盖四级合手、强弱呼吸、70%/30% 分层、复调卡农与安全锚点恢复。',
  isTestCourse: false,
  track: 'integration',
  order: 50,
  units: ['I01', 'I02', 'I03'],
});

// ============================================================================
// 2. Unit I01 (Lv.1 · 4 lessons: L01-L04 · 25 exercises + 4 hidden REMs)
// ============================================================================
const I01_DIR = path.join(COURSE_DIR, 'units', 'I01');

// I01 Reused Scores (2 from piano-starter)
copyStarterAsset('units/U05/scores/hand-dialogue.musicxml', 'units/I01/scores/hand-dialogue.musicxml');
copyStarterAsset('units/U06/scores/starlight-duet.musicxml', 'units/I01/scores/starlight-duet.musicxml');

// I01 New SVG (1)
writeUtf8(path.join(I01_DIR, 'media/chunking-hands.svg'), renderFlowOrTableDiagram({
  ariaLabel: '切片分段合手三步法流程图：分手弹顺、切两小节合手循环与逐段拼接音量平衡',
  title: '切片分段合手法：遇到双手卡顿，绝不从头硬磨',
  subtitle: '用“先分手 → 切 2 小节合手 → 逐段拼接”三步拆解，并让右手旋律比左手低音略亮',
  footer: '高效秘诀：卡壳永远只集中在某 1–2 个连接点，用播放器 A–B 循环专攻这两小节提速最快',
  mode: 'steps',
  steps: [
    {
      badge: '1',
      tone: 'blue',
      title: '先分别单手弹顺',
      desc: '右手唱出清晰旋律\n左手低音拍点稳定\n两手各自不卡顿',
    },
    {
      badge: '2',
      tone: 'rh',
      title: '切片 2 小节合手',
      desc: '只框选 2 个小节\n放慢到 0.75× 齐落\n连续 3 遍稳再推进',
    },
    {
      badge: '3',
      tone: 'lh',
      title: '拼接与音量平衡',
      desc: '相邻切片首尾相连\n右手主旋律略明亮\n左手低音柔和托底',
    },
  ],
  loopLabel: '卡顿退回切片循环',
}));

// I01 Core & Slice Scores
writeUtf8(path.join(I01_DIR, 'scores/d01-handoff-slice.musicxml'), buildMusicXml({
  title: '交棒切片（左右手跨小节线无缝交替）',
  composer: 'PianoSpace 原创切片教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  staves: 2,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) G4:q(5)' },
    { lh: 'G3:q(1) F3:q(2) E3:q(3) C3:q(5)' },
    { rh: 'E4:q(3) D4:q(2) C4:h(1)' },
    { lh: 'G3:q(1) E3:q(3) C3:h(5)' },
  ],
}));

writeUtf8(path.join(I01_DIR, 'scores/play-yankee-doodle-alt.musicxml'), buildMusicXml({
  title: '扬基歌（Yankee Doodle · 左右手接力片段）',
  composer: '美国传统公版民谣（PianoSpace 左右手交替简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 84,
  staves: 2,
  measures: [
    { rh: 'C4:q(1) C4:q D4:q(2) E4:q(3)' },
    { rh: 'C4:q(1) E4:q(3) D4:h(2)' },
    { lh: 'C3:q(5) C3:q D3:q(4) E3:q(3)' },
    { lh: 'C3:h(5) C3:h' },
  ],
}));

writeUtf8(path.join(I01_DIR, 'scores/d02-hold-together-slice.musicxml'), buildMusicXml({
  title: '第 1 拍齐落切片（左手全音符不提前松手）',
  composer: 'PianoSpace 原创切片教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:h(3)', lh: 'C3:w(5)' },
    { rh: 'E4:q(3) F4:q(4) G4:h(5)', lh: 'C3:w(5)' },
    { rh: 'F4:q(4) E4:q(3) D4:h(2)', lh: 'G3:w(1)' },
    { rh: 'E4:h(3) C4:h(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(I01_DIR, 'scores/play-long-long-ago-duet.musicxml'), buildMusicXml({
  title: '很久以前（Long, Long Ago · 全音符托底）',
  composer: 'T. H. Bayly（公版旋律，PianoSpace 双手全音符托底简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: [
    { rh: 'C4:h(1) C4:q D4:q(2)', lh: 'C3:w(5)' },
    { rh: 'E4:h(3) E4:q F4:q(4)', lh: 'C3:w(5)' },
    { rh: 'G4:h(5) F4:q E4:q', lh: 'G3:w(1)' },
    { rh: 'D4:h(2) C4:h(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(I01_DIR, 'scores/d03-sync-beats13-slice.musicxml'), buildMusicXml({
  title: '第 1、3 拍齐落切片（纵向积木柱对齐）',
  composer: 'PianoSpace 原创切片教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'E4:q(3) F4:q(4) G4:h(5)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) E4:q(3) D4:h(2)', lh: 'F3:h(2) G3:h(1)' },
    { rh: 'C4:q(1) D4:q(2) E4:h(3)', lh: 'C3:h(5) E3:h(3)' },
    { rh: 'D4:h(2) C4:h(1)', lh: 'G3:h(1) C3:h(5)' },
  ],
}));

writeUtf8(path.join(I01_DIR, 'scores/sync-duet.musicxml'), buildMusicXml({
  title: '同步小步（左手二分音符伴奏）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'E4:q(3) F4:q(4) G4:h(5)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) E4:q(3) D4:h(2)', lh: 'F3:h(2) G3:h(1)' },
    { rh: 'C4:q(1) D4:q(2) E4:h(3)', lh: 'C3:h(5) E3:h(3)' },
    { rh: 'D4:h(2) D4:h', lh: 'G3:w(1)' },
    { rh: 'E4:q(3) F4:q(4) G4:h(5)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) E4:q(3) D4:h(2)', lh: 'F3:h(2) G3:h(1)' },
    { rh: 'E4:q(3) D4:q(2) C4:q(1) D4:q(2)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'C4:w(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(I01_DIR, 'scores/play-auld-lang-syne-duet.musicxml'), buildMusicXml({
  title: '友谊地久天长（Auld Lang Syne · 双手二分托底）',
  composer: '苏格兰传统公版民谣（PianoSpace 双手简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'C4:h(1) C4:q E4:q(3)', lh: 'C3:h(5) E3:h(3)' },
    { rh: 'D4:h(2) C4:q D4:q(2)', lh: 'G3:h(1) F3:h(2)' },
    { rh: 'E4:h(3) G4:q(4) A4:q(5)', lh: 'E3:h(3) F3:h(2)' },
    { rh: 'G4:h(4) C4:h(1)', lh: 'G3:h(1) C3:h(5)' },
  ],
}));

const eveningCalmMeasures = [
  { rh: 'E4:h(3) G4:h(5)', lh: 'C3:w(5)' },
  { rh: 'F4:q(4) E4:q(3) D4:h(2)', lh: 'G3:w(1)' },
  { rh: 'C4:q(1) D4:q(2) E4:q(3) F4:q(4)', lh: 'C3:h(5) F3:h(2)' },
  { rh: 'E4:w(3)', lh: 'C3:w(5)' },
  { rh: 'G4:h(5) F4:q(4) E4:q(3)', lh: 'C3:h(5) F3:h(2)' },
  { rh: 'D4:h(2) E4:h(3)', lh: 'G3:h(1) C3:h(5)' },
  { rh: 'D4:q(2) E4:q(3) D4:h(2)', lh: 'G3:w(1)' },
  { rh: 'C4:w(1)', lh: 'C3:w(5)' },
];

writeUtf8(path.join(I01_DIR, 'scores/d04a-evening-m1-4.musicxml'), buildMusicXml({
  title: '暮色微风（A 段 M1–4 切片合手）',
  composer: 'PianoSpace 原创切片教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: eveningCalmMeasures.slice(0, 4),
}));

writeUtf8(path.join(I01_DIR, 'scores/d04b-evening-m5-8.musicxml'), buildMusicXml({
  title: '暮色微风（B 段 M5–8 切片合手）',
  composer: 'PianoSpace 原创切片教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: eveningCalmMeasures.slice(4, 8),
}));

writeUtf8(path.join(I01_DIR, 'scores/evening-calm.musicxml'), buildMusicXml({
  title: '暮色微风（双手切片综合短曲）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  staves: 2,
  auditCapabilities: ['practice.duration'],
  measures: eveningCalmMeasures,
}));

// I01 unit.json (v2.0.0)
writeJson(path.join(I01_DIR, 'unit.json'), {
  unitId: 'I01',
  level: 'Lv.1',
  stage: 'Lv.1 · 双手合手四级阶梯',
  title: '结合 · 初级：四级合手阶梯与切片练法',
  goals: [
    '沿“左手自动驾驶 → 右手与局部切片 → 融合乐句 → 完整双手曲”五阶节奏平滑打通四级合手',
    '养成“分手弹顺 → 切 2–4 小节合手 → 逐段拼接”的高效合手习惯，建立右手亮、左手柔意识',
  ],
  prerequisites: ['piano-reading:R01', 'piano-rhythm:B01', 'piano-technique:T01'],
  nextUnits: ['piano-play-melody:PM01', 'piano-foundations:F02'],
  scores: {
    D01: { file: 'scores/d01-handoff-slice.musicxml', title: '交棒切片（左右手跨线无缝接力）' },
    S01: { file: 'scores/hand-dialogue.musicxml', title: '左右对话（双手交替接力）' },
    P01: { file: 'scores/play-yankee-doodle-alt.musicxml', title: '扬基歌（左右手接力片段）' },
    D02: { file: 'scores/d02-hold-together-slice.musicxml', title: '第 1 拍齐落切片（全音符托底）' },
    S02: { file: 'scores/starlight-duet.musicxml', title: '星光伴奏（左手全音符托底）' },
    P02: { file: 'scores/play-long-long-ago-duet.musicxml', title: '很久以前（全音符托底）' },
    D03: { file: 'scores/d03-sync-beats13-slice.musicxml', title: '第 1、3 拍齐落切片（纵向对齐）' },
    S03: { file: 'scores/sync-duet.musicxml', title: '同步小步（左手二分伴奏）' },
    P03: { file: 'scores/play-auld-lang-syne-duet.musicxml', title: '友谊地久天长（双手简编）' },
    D04A: { file: 'scores/d04a-evening-m1-4.musicxml', title: '暮色微风（M1–4 切片合手）' },
    D04B: { file: 'scores/d04b-evening-m5-8.musicxml', title: '暮色微风（M5–8 切片合手）' },
    S04: { file: 'scores/evening-calm.musicxml', title: '暮色微风（8 小节完整双手曲）' },
  },
  lessons: [
    {
      lessonId: 'L01',
      title: '第 1 课：合手第 1 级：左右手交替接力（不重合）',
      file: 'L01.md',
      requiredSteps: ['EX-I01-L01-D1', 'EX-I01-L01-D2', 'EX-I01-01', 'EX-I01-L01-PW', 'EX-I01-P01'],
    },
    {
      lessonId: 'L02',
      title: '第 2 课：合手第 2 级：左手全音符托底＋右手旋律',
      file: 'L02.md',
      requiredSteps: ['EX-I01-L02-D1', 'EX-I01-L02-D2', 'EX-I01-03', 'EX-I01-L02-PW', 'EX-I01-P02'],
    },
    {
      lessonId: 'L03',
      title: '第 3 课：合手第 3 级：左手二分音符伴奏与同步落键',
      file: 'L03.md',
      requiredSteps: ['EX-I01-L03-D1', 'EX-I01-L03-D2', 'EX-I01-05', 'EX-I01-L03-PW', 'EX-I01-P03'],
    },
    {
      lessonId: 'L04',
      title: '第 4 课：合手第 4 级：切片分段合手法与音量平衡',
      file: 'L04.md',
      requiredSteps: ['EX-I01-L04-D1', 'EX-I01-L04-D2', 'EX-I01-L04-S1', 'EX-I01-07', 'CHK-I01-04'],
    },
  ],
  demos: {
    'DEMO-I01-01': { score: 'S01', title: '示范：《左右对话》双手交替接力', speed: 0.9 },
    'DEMO-I01-P01': { score: 'P01', title: '示范：《扬基歌》左右手接力片段', speed: 0.9 },
    'DEMO-I01-02': { score: 'S02', title: '示范：《星光伴奏》左手全音符托底', speed: 0.9 },
    'DEMO-I01-P02': { score: 'P02', title: '示范：《很久以前》双手全音符托底', speed: 0.9 },
    'DEMO-I01-03': { score: 'S03', title: '示范：《同步小步》左手二分伴奏', speed: 0.9 },
    'DEMO-I01-P03': { score: 'P03', title: '示范：《友谊地久天长》双手同步片段', speed: 0.9 },
    'DEMO-I01-04': { score: 'S04', title: '示范：《暮色微风》8 小节完整双手曲', speed: 0.9 },
  },
  exercises: {
    // L01 (6 exercises + 1 REM)
    'EX-I01-L01-W1': exWait('S01', '热身：左手单手走顺《左右对话》低音句', 'L', { maxWrongCount: 2 }),
    'EX-I01-L01-D1': exWait('S01', '分手：右手单手走顺《左右对话》高音应答', 'R', { maxWrongCount: 2 }),
    'EX-I01-L01-D2': exRhythm('D01', '切片跟拍：跨小节线无缝交棒 4 小节', 'both', { speed: 0.85 }),
    'EX-I01-01': exWait('S01', '等我弹：《左右对话》双手轮流接力', 'both', { maxWrongCount: 2 }),
    'EX-I01-L01-PW': exWait('P01', '慢速对齐：《扬基歌》左右手交替找位', 'both', { maxWrongCount: 2 }),
    'EX-I01-P01': exRhythm('P01', '双手接力演奏：《扬基歌》换手不断拍', 'both', { remediationRef: 'REM-I01-P01' }),
    'REM-I01-P01': exRhythm('P01', '慢速补练（0.75×）：《扬基歌》双手接力', 'both', { speed: 0.75 }),

    // L02 (6 exercises + 1 REM)
    'EX-I01-L02-W1': exRhythm('S02', '热身：左手单手全音符按满 4 拍托底', 'L', { speed: 0.85, duration: { maxShortHold: 1, minHoldRatio: 0.75 } }),
    'EX-I01-L02-D1': exRhythm('S02', '分手：右手流畅唱出《星光伴奏》旋律', 'R', { speed: 0.85 }),
    'EX-I01-L02-D2': exWait('D02', '切片对齐：4 小节第 1 拍齐落不早放', 'both', { maxWrongCount: 2 }),
    'EX-I01-03': exWait('S02', '等我弹：《星光伴奏》第 1 拍双手齐落', 'both', { maxWrongCount: 2 }),
    'EX-I01-L02-PW': exWait('P02', '慢速对齐：《很久以前》全音符托底定位', 'both', { maxWrongCount: 2 }),
    'EX-I01-P02': exRhythm('P02', '双手托底演奏：《很久以前》长音保持', 'both', { maxExtra: null, duration: { maxShortHold: 1, minHoldRatio: 0.75 }, remediationRef: 'REM-I01-P02' }),
    'REM-I01-P02': exRhythm('P02', '慢速补练（0.75×）：《很久以前》全音符托底', 'both', { speed: 0.75, maxExtra: null, duration: { maxShortHold: 1, minHoldRatio: 0.75 } }),

    // L03 (7 exercises + 1 REM)
    'EX-I01-L03-W1': exRhythm('S03', '热身：左手单手二分低音稳拍切换', 'L', { speed: 0.85 }),
    'EX-I01-L03-D1': exRhythm('S03', '分手：右手单手流畅演奏《同步小步》', 'R', { speed: 0.85 }),
    'EX-I01-L03-D2': exWait('D03', '切片对齐：4 小节第 1、3 拍纵向积木柱齐落', 'both', { maxWrongCount: 2 }),
    'EX-I01-05': exWait('S03', '等我弹：《同步小步》第 1、3 拍齐落', 'both', { maxWrongCount: 2 }),
    'EX-I01-L03-S2': exRhythm('S03', '跟拍巩固：《同步小步》双手匀速合奏', 'both', { speed: 0.85 }),
    'EX-I01-L03-PW': exWait('P03', '慢速对齐：《友谊地久天长》双手同步找位', 'both', { maxWrongCount: 2 }),
    'EX-I01-P03': exRhythm('P03', '双手同步演奏：《友谊地久天长》片段', 'both', { remediationRef: 'REM-I01-P03' }),
    'REM-I01-P03': exRhythm('P03', '慢速补练（0.75×）：《友谊地久天长》双手同步', 'both', { speed: 0.75 }),

    // L04 (6 exercises + 1 REM)
    'EX-I01-L04-W1': exRhythm('S04', '热身：左手单手托满《暮色微风》低音骨架', 'L', { speed: 0.85, duration: { maxShortHold: 1, minHoldRatio: 0.75 } }),
    'EX-I01-L04-D1': exWait('D04A', '切片 A：M1–4 前半段双手慢速合手', 'both', { maxWrongCount: 2 }),
    'EX-I01-L04-D2': exWait('D04B', '切片 B：M5–8 后半段双手慢速合手', 'both', { maxWrongCount: 2 }),
    'EX-I01-L04-S1': exWait('S04', '整曲拼接：《暮色微风》8 小节慢速串联', 'both', { maxWrongCount: 2 }),
    'EX-I01-07': exRhythm('S04', 'I01 毕业演奏：《暮色微风》完整 8 小节', 'both', { maxExtra: null, duration: { maxShortHold: 1, minHoldRatio: 0.75 }, remediationRef: 'REM-I01-07' }),
    'REM-I01-07': exRhythm('S04', '慢速补练（0.75×）：《暮色微风》完整 8 小节', 'both', { speed: 0.75, maxExtra: null, duration: { maxShortHold: 1, minHoldRatio: 0.75 } }),
    'EX-I01-L04-C1': exRhythm('S04', '延伸挑战：《暮色微风》1.0× 原速轻盈演出', 'both', { speed: 1.0, maxMissed: 1, maxExtra: 2, duration: { maxShortHold: 1, minHoldRatio: 0.78 } }),
  },
  selfChecks: {
    'CHK-I01-04': {
      title: '双手平衡与切片练法自查',
      prompt: '双手合奏时右手旋律是否比左手低音更清晰明亮，遇到卡顿小节是否用两小节切片练顺再拼接？',
    },
  },
});

// I01 Lesson Markdowns (Interleaved 4-5 Stage Progression)
writeMd(path.join(I01_DIR, 'L01.md'), [
  '# 第 1 课：合手第 1 级：左右手交替接力（不重合）',
  '',
  '欢迎来到双手合手的第一级台阶！本课按「左手预热 → 右手与交棒切片 → 完整对话 → 扬基歌演出」四阶递进，先不要求同时发声，专注练出换手瞬间不断拍的默契。',
  '',
  '## 阶段 1 · 左手接力热身（推荐可选）',
  '',
  '先把**双手同时摆上各自 C 手位（左手 `C3–G3`、右手 `C4–G4`）**，不弹的那只手放松贴在键面待命。先单手扫顺左手低音提问句：',
  '',
  ...block('exercise', 'EX-I01-L01-W1'),
  '## 阶段 2 · 右手应答与跨线交棒切片',
  '',
  '换手不断拍的秘密是**提前半拍视线换轨**——上一只手弹到第 3、4 拍时，眼睛就扫向另一行谱表瞄准首音。先熟右手，再在 4 小节交棒切片里练稳接力：',
  '',
  ...block('exercise', 'EX-I01-L01-D1'),
  ...block('exercise', 'EX-I01-L01-D2'),
  '## 阶段 3 · 完整交替对话：《左右对话》',
  '',
  '先听示范感受一问一答的流畅呼吸，再用等我弹稳稳走完 8 小节大谱表交替对话（切忌等前一只手离键后才临时找键）：',
  '',
  ...block('demo', 'DEMO-I01-01'),
  ...block('exercise', 'EX-I01-01'),
  '## 阶段 4 · 课末双手接力演出：《扬基歌》',
  '',
  '第 1–2 小节右手明快领奏，第 3–4 小节左手低音准时接棒回响。先慢速对齐换手点，再稳拍一次通关（卡壳可切 `0.75×` 补练）：',
  '',
  ...block('demo', 'DEMO-I01-P01'),
  ...block('exercise', 'EX-I01-L01-PW'),
  ...block('exercise', 'EX-I01-P01'),
  '交替接力丝滑不断拍后，大脑已经习惯同时看管两行大谱表！下一课正式迈出“双手同时发声”第一步——**左手全音符稳稳托底**。',
]);

writeMd(path.join(I01_DIR, 'L02.md'), [
  '# 第 2 课：合手第 2 级：左手全音符托底＋右手旋律',
  '',
  '迈出“双手同时按下琴键”的关键一步！本课每小节仅在第 1 拍双手齐落，随后左手稳按全音符 4 拍不动，把大部分注意力放心交给右手唱旋律。',
  '',
  '## 阶段 1 · 左手全音符船锚热身（推荐可选）',
  '',
  '左手就像稳稳抛下的船锚：下键后放松留在键底拖满 4 拍，直到下一小节第 1 拍才换音。先单手练出饱满满拍的手感：',
  '',
  ...block('exercise', 'EX-I01-L02-W1'),
  '## 阶段 2 · 右手旋律与第 1 拍齐落切片',
  '',
  '第 1 拍左右手齐落像“拍一张合影”，紧接着右手独立行走时**左手千万不要顺手跟着抬起来**！先走顺右手，再在 4 小节切片里把齐落刻稳：',
  '',
  ...block('exercise', 'EX-I01-L02-D1'),
  ...block('exercise', 'EX-I01-L02-D2'),
  '## 阶段 3 · 合手过渡乐句：《星光伴奏》',
  '',
  '先听示范感受低音托起高音的温暖共鸣，再用等我弹走通 8 小节 `C3 / F3 / G3` 全音符托底合奏：',
  '',
  ...block('demo', 'DEMO-I01-02'),
  ...block('exercise', 'EX-I01-03'),
  '## 阶段 4 · 课末托底演出：《很久以前》',
  '',
  '温情怀旧的公版名曲！本曲开启了**长音保持监测（`practice.duration`）**，先慢速找准齐落，再稳拍按满每一颗左手全音符（可按需切 `0.75×` 补练）：',
  '',
  ...block('demo', 'DEMO-I01-P02'),
  ...block('exercise', 'EX-I01-L02-PW'),
  ...block('exercise', 'EX-I01-P02'),
  '饱满低音托起悠扬旋律的感觉是不是超棒？下一课我们把左手切换频率翻倍，挑战 **第 1 拍与第 3 拍同步齐落**！',
]);

writeMd(path.join(I01_DIR, 'L03.md'), [
  '# 第 3 课：合手第 3 级：左手二分音符伴奏与同步落键',
  '',
  '把左手低音移动频率提升到每小节 2 次——在第 1 拍与第 3 拍双手同步齐落，彻底攻克“左手一换音、右手节奏立刻乱套”的经典瓶颈。',
  '',
  '## 阶段 1 · 左手二分稳拍热身（推荐可选）',
  '',
  '左手每 2 拍平稳切换一次低音（第 1 拍与第 3 拍），先单独把左手练成不用低头看的稳定节拍器：',
  '',
  ...block('exercise', 'EX-I01-L03-W1'),
  '## 阶段 2 · 右手旋律与第 1、3 拍积木柱切片',
  '',
  '看大谱表时把第 1 拍与第 3 拍上下对齐的音符捆成“纵向积木柱”同时落键，第 2、4 拍放心交给右手。先熟右手，再用 4 小节切片踩实对齐点：',
  '',
  ...block('exercise', 'EX-I01-L03-D1'),
  ...block('exercise', 'EX-I01-L03-D2'),
  '## 阶段 3 · 合手过渡乐句：《同步小步》',
  '',
  '先听示范，再用等我弹走通 8 小节对齐点；觉得顺手可以顺便打卡下方可选的跟拍巩固：',
  '',
  ...block('demo', 'DEMO-I01-03'),
  ...block('exercise', 'EX-I01-05'),
  ...block('exercise', 'EX-I01-L03-S2'),
  '## 阶段 4 · 课末同步演出：《友谊地久天长》',
  '',
  '真挚动人的苏格兰名曲（留意第 3 小节右手 5 指轻伸 `A4`）！先慢速对齐每拍积木柱，再跟拍完整奏响（支持 `0.75×` 补练）：',
  '',
  ...block('demo', 'DEMO-I01-P03'),
  ...block('exercise', 'EX-I01-L03-PW'),
  ...block('exercise', 'EX-I01-P03'),
  '搞定第 1、3 拍同步齐落后，大多数入门双手名曲都已向你敞开！下一课进入 `I01` 毕业课，掌握终身受用的**切片分段合手法**！',
]);

writeMd(path.join(I01_DIR, 'L04.md'), [
  '# 第 4 课：合手第 4 级：切片分段合手法与音量平衡',
  '',
  '告别“一卡壳就从第 1 小节重头硬磨”！本课把专业钢琴家的**切片分段合手法**拆成真实练习台阶，带你丝滑拿下 `I01` 毕业曲《暮色微风》。',
  '',
  '![切片分段合手三步法流程图](media/chunking-hands.svg)',
  '',
  '## 阶段 1 · 左手骨架热身（推荐可选）',
  '',
  '切片法第一步永远是**先让左手单手站稳**，确认低音全音符与二分切换都在手下完全自动化：',
  '',
  ...block('exercise', 'EX-I01-L04-W1'),
  '## 阶段 2 · A / B 两段 4 小节切片合手',
  '',
  '把 8 小节整曲切开逐片吞下：先稳住前 4 小节（注意 M3 左手 `C3→F3` 二分同步），再攻克后 4 小节（M5–6 衔接）：',
  '',
  ...block('exercise', 'EX-I01-L04-D1'),
  ...block('exercise', 'EX-I01-L04-D2'),
  '## 阶段 3 · 整曲无缝拼接',
  '',
  '先听完整示范感受宁静气息，并把刚刚练熟的两片在等我弹里首尾相连，留意右手旋律比左手低音略明亮：',
  '',
  ...block('demo', 'DEMO-I01-04'),
  ...block('exercise', 'EX-I01-L04-S1'),
  '## 阶段 4 · I01 毕业完整演出：《暮色微风》',
  '',
  '进入正式跟拍验收（含 `practice.duration` 长音监测，卡壳随时切 `0.75×` 补练），弹完记得做 10 秒放松与平衡自查：',
  '',
  ...block('exercise', 'EX-I01-07'),
  ...block('self-check', 'CHK-I01-04'),
  '## 阶段 5 · 原速轻盈延伸挑战（推荐可选）',
  '',
  '已经轻松过关？试试不减速以 `1.0×` 原速、更高长音保持度完整呈现《暮色微风》：',
  '',
  ...block('exercise', 'EX-I01-L04-C1'),
  '热烈祝贺 **`I01` 结合 · 初级毕业**！你可以前往 **`PM01` 旋律独奏 1** 弹奏首批经典完整名曲，或继续进入 **`F02` 通识 · 基础** 与 **`I02` 结合 · 中级**！',
]);

// ============================================================================
// 3. Unit I02 (Lv.2 · 4 lessons: L05-L08 · 29 exercises + 3 hidden REMs)
// ============================================================================
const I02_DIR = path.join(COURSE_DIR, 'units', 'I02');

// I02 Reused Assets (1 SVG + 2 Scores from piano-starter/U08)
copyStarterAsset('units/U08/media/dynamics-scale.svg', 'units/I02/media/dynamics-scale.svg');
copyStarterAsset('units/U08/scores/valley-echo.musicxml', 'units/I02/scores/valley-echo.musicxml');
copyStarterAsset('units/U08/scores/rising-breeze.musicxml', 'units/I02/scores/rising-breeze.musicxml');

// I02 New SVG (1)
writeUtf8(path.join(I02_DIR, 'media/voicing-balance.svg'), renderTimelineCompareDiagram({
  ariaLabel: '双手声部音量分层对比图：错误均响五五开与正确右手旋律七成明亮左手伴奏三成轻托',
  title: '双手声部分层：右手旋律 70%（前景歌唱）vs 左手伴奏 30%（轻柔背景）',
  subtitle: '钢琴音乐之所以立体动听，秘密在于让主旋律浮在上方，伴奏像柔软地毯在底下安静托举',
  footer: '实用练法：弹奏前先刻意把左手“几乎无声地贴键轻抚”，同时右手自然送入臂重，耳朵立刻听出立体层次',
  mode: 'bars',
  guides: [
    { value: 70, label: '70%' },
    { value: 30, label: '30%' },
  ],
  bars: [
    { value: 55, valueLabel: '约 55%', label: '× 误区：右手', sublabel: '与左手互相打架', tone: 'red', soft: true },
    { value: 55, valueLabel: '约 55%', label: '× 误区：左手', sublabel: '低音过响盖旋律', tone: 'red', soft: true },
    { value: 74, valueLabel: '70% 主角', label: '✓ 右手旋律层', sublabel: '重心深沉清晰歌唱', tone: 'rh' },
    { value: 30, valueLabel: '30% 背景', label: '✓ 左手伴奏层', sublabel: '贴键轻抚柔和托底', tone: 'lh' },
  ],
}));

// I02 Core & Slice Scores
writeUtf8(path.join(I02_DIR, 'scores/play-beethoven-5th-dyn.musicxml'), buildMusicXml({
  title: '第五交响曲“命运”（强弱呼喊与回声片段）',
  composer: 'L. v. Beethoven（公版旋律，PianoSpace 双手强弱简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 82,
  staves: 2,
  auditCapabilities: ['practice.dynamics'],
  measures: [
    { dynamics: 'f', rh: 'R:e G4:e(5) G4:e G4:e E4:h(3)', lh: 'R:h C3:h(5)' },
    { rh: 'R:e F4:e(4) F4:e F4:e D4:h(2)', lh: 'R:h G3:h(1)' },
    { dynamics: 'p', rh: 'R:e G4:e(5) G4:e G4:e E4:h(3)', lh: 'R:h C3:h(5)' },
    { rh: 'R:e F4:e(4) E4:e(3) D4:e(2) C4:h(1)', lh: 'R:h C3:h(5)' },
  ],
}));

writeUtf8(path.join(I02_DIR, 'scores/d06-rest-breath-slice.musicxml'), buildMusicXml({
  title: '句尾齐抬呼吸切片（双手同步静音休止）',
  composer: 'PianoSpace 原创切片教学谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 76,
  staves: 2,
  auditCapabilities: ['practice.rest'],
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3)', lh: 'C3:h.(5)' },
    { rh: 'E4:h(3) R:q', lh: 'C3:h(5) R:q' },
    { rh: 'G4:q(5) F4:q(4) E4:q(3)', lh: 'G3:h.(1)' },
    { rh: 'C4:h(1) R:q', lh: 'C3:h(5) R:q' },
  ],
}));

writeUtf8(path.join(I02_DIR, 'scores/play-chopin-prelude-7.musicxml'), buildMusicXml({
  title: '前奏曲 Op.28 No.7（C 调呼吸起伏片段）',
  composer: 'F. Chopin（公版作品，PianoSpace C 调强弱呼吸简编）',
  keyFifths: 0,
  time: '3/4',
  bpm: 72,
  staves: 2,
  auditCapabilities: ['practice.dynamics'],
  measures: [
    { dynamics: 'p', rh: 'E4:q(2) G4:q(4) E4:q(2)', lh: 'C3:q(5) [E3,G3]:h(3,1)' },
    { dynamics: 'f', rh: 'F4:q(3) A4:q(5) F4:q(3)', lh: 'G2:q(5) [B2,F3]:h(3,1)' },
    { rh: 'G4:q(4) F4:q(3) D4:q(1)', lh: 'G2:q(5) [B2,D3]:h(3,1)' },
    { dynamics: 'p', rh: 'E4:h(2) C4:q(1)', lh: 'C3:h.(5)' },
  ],
}));

writeUtf8(path.join(I02_DIR, 'scores/d07-voicing-slice.musicxml'), buildMusicXml({
  title: '两手差速落键切片（70% 旋律 vs 30% 伴奏）',
  composer: 'PianoSpace 原创切片教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'E4:h(1) G4:h(3)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'A4:h(4) G4:h(3)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'F4:q(2) E4:q(1) D4:h(2)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'C4:w(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(I02_DIR, 'scores/boat-accompaniment.musicxml'), buildMusicXml({
  title: '轻舟伴歌（右手旋律 70% vs 左手伴奏 30%）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'E4:h(1) G4:q(3) A4:q(4)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'G4:h(3) E4:h(1)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(2) G4:q(3) A4:h(4)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'G4:w(3)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'A4:h(4) G4:q(3) F4:q(2)', lh: 'A2:h(5) E3:h(1)' },
    { rh: 'E4:h(1) G4:h(3)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(2) E4:q(1) D4:h(2)', lh: 'F2:h(5) G2:h(4)' },
    { rh: 'C4:w(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(I02_DIR, 'scores/play-wild-rose-balance.musicxml'), buildMusicXml({
  title: '野玫瑰（Heidenröslein · 双手音量分层）',
  composer: 'F. Schubert（公版旋律，PianoSpace 双手分层简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  staves: 2,
  measures: [
    { rh: 'E4:q(1) E4:q G4:q(3) G4:q', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'A4:q(4) G4:q(3) E4:h(1)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'F4:q(2) E4:q(1) D4:q(2) E4:q(3)', lh: 'G2:h(5) B2:h(3)' },
    { rh: 'C4:h(1) C4:h', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(I02_DIR, 'scores/shifting-duet.musicxml'), buildMusicXml({
  title: '跨步二重奏（右手 C→G 移位＋八分流动）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'C4:q(1) D4:e(2) E4:e(3) F4:q(4) G4:q(5)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'E4:e(3) F4:e(4) G4:q(5) E4:h(3)', lh: 'C3:w(5)' },
    { rh: 'F4:q(4) E4:e(3) D4:e(2) E4:h(3)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'D4:q(2) E4:e(3) F4:e(4) D4:h(2)', lh: 'G2:w(5)' },
    { rh: 'G4:q(1) A4:e(2) B4:e(3) C5:q(4) D5:q(5)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'C5:e(4) B4:e(3) A4:q(2) G4:h(1)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'A4:e(2) B4:e(3) C5:q(4) B4:q(3) A4:q(2)', lh: 'F2:h(5) G2:h(4)' },
    { rh: 'G4:w(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(I02_DIR, 'scores/play-hungarian-dance-5.musicxml'), buildMusicXml({
  title: '匈牙利舞曲第 5 号（双手移位与强弱入门版）',
  composer: 'J. Brahms（公版旋律，PianoSpace A 小调双手简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  staves: 2,
  auditCapabilities: ['practice.dynamics'],
  measures: [
    { dynamics: 'f', rh: 'A4:q.(1) C5:e(3) E5:q(5) C5:q(3)', lh: 'A2:h(5) E3:h(1)' },
    { rh: 'B4:q.(2) A4:e(1) G#4:h(2)', lh: 'E2:h(5) B2:h(1)' },
    { dynamics: 'p', rh: 'A4:e(1) B4:e(2) C5:q(3) B4:q(2) A4:q(1)', lh: 'A2:h(5) E3:h(1)' },
    { rh: 'B4:h(2) E4:h(1)', lh: 'E2:w(5)' },
    { dynamics: 'f', rh: 'A4:q.(1) C5:e(3) E5:q(5) D5:q(4)', lh: 'A2:h(5) E3:h(1)' },
    { rh: 'C5:e(3) B4:e(2) A4:q(1) B4:h(2)', lh: 'F2:h(5) E2:h(5)' },
    { dynamics: 'p', rh: 'C5:q(3) B4:e(2) A4:e(1) G#4:q(2) B4:q(4)', lh: 'E2:h(5) E3:h(1)' },
    { dynamics: 'f', rh: 'A4:w(1)', lh: 'A2:w(5)' },
  ],
}));

// I02 unit.json (v2.0.0)
writeJson(path.join(I02_DIR, 'unit.json'), {
  unitId: 'I02',
  level: 'Lv.2',
  stage: 'Lv.2 · 伴奏分工、移位与表情',
  title: '结合 · 中级：强弱对比、声部分层与移位衔接',
  goals: [
    '按五阶切片讲练法双手同步控制 f/p 强弱反差、渐强渐弱拱形与句尾双手同步休止呼吸',
    '建立右手旋律 70% vs 左手伴奏 30% 立体声部层次，并在左手稳拍中完成右手移位与八分流动',
  ],
  prerequisites: ['I01', 'piano-rhythm:B02', 'piano-technique:T02'],
  nextUnits: ['piano-play-melody:PM02', 'I03', 'piano-play-chords:PC03'],
  scores: {
    S05: { file: 'scores/valley-echo.musicxml', title: '山谷回声（f 与 p 双手强弱对比）' },
    P05: { file: 'scores/play-beethoven-5th-dyn.musicxml', title: '贝多芬《第五交响曲“命运”》强弱片段' },
    D06: { file: 'scores/d06-rest-breath-slice.musicxml', title: '句尾齐抬呼吸切片（双手同步休止）' },
    S06: { file: 'scores/rising-breeze.musicxml', title: '微风渐起（渐强渐弱与双手句尾休止）' },
    P06: { file: 'scores/play-chopin-prelude-7.musicxml', title: '肖邦《前奏曲 Op.28 No.7》呼吸片段' },
    D07: { file: 'scores/d07-voicing-slice.musicxml', title: '两手差速落键切片（70% vs 30%）' },
    S07: { file: 'scores/boat-accompaniment.musicxml', title: '轻舟伴歌（70%/30% 声部分层）' },
    P07: { file: 'scores/play-wild-rose-balance.musicxml', title: '舒伯特《野玫瑰》双手分层' },
    S08: { file: 'scores/shifting-duet.musicxml', title: '跨步二重奏（移位与八分衔接）' },
    P08: { file: 'scores/play-hungarian-dance-5.musicxml', title: '勃拉姆斯《匈牙利舞曲第 5 号》入门版' },
  },
  lessons: [
    {
      lessonId: 'L05',
      title: '第 5 课：双手强弱层次对比（f 呼喊与 p 回声）',
      file: 'L05.md',
      requiredSteps: ['EX-I02-L05-D1', 'EX-I02-05', 'EX-I02-06', 'EX-I02-L05-PW', 'EX-I02-P05'],
    },
    {
      lessonId: 'L06',
      title: '第 6 课：渐强渐弱（< / >）与句尾休止呼吸',
      file: 'L06.md',
      requiredSteps: ['EX-I02-L06-D1', 'EX-I02-L06-D2', 'EX-I02-07', 'EX-I02-L06-PW', 'EX-I02-P06', 'CHK-I02-06'],
    },
    {
      lessonId: 'L07',
      title: '第 7 课：左手伴奏＋右手旋律音量分层（70% vs 30%）',
      file: 'L07.md',
      requiredSteps: ['EX-I02-L07-D1', 'EX-I02-L07-D2', 'EX-I02-08', 'EX-I02-L07-PW', 'EX-I02-P07', 'CHK-I02-07'],
    },
    {
      lessonId: 'L08',
      title: '第 8 课：含移位与八分音符的双手流畅衔接',
      file: 'L08.md',
      requiredSteps: ['EX-I02-L08-D1', 'EX-I02-09', 'EX-I02-10', 'EX-I02-L08-PW', 'EX-I02-P08', 'CHK-I02-08'],
    },
  ],
  demos: {
    'DEMO-I02-05': { score: 'S05', title: '示范：《山谷回声》f 呼喊与 p 回声', speed: 0.9 },
    'DEMO-I02-P05': { score: 'P05', title: '示范：贝多芬《第五交响曲》强弱片段', speed: 0.9 },
    'DEMO-I02-06': { score: 'S06', title: '示范：《微风渐起》渐强渐弱与句尾呼吸', speed: 0.9 },
    'DEMO-I02-P06': { score: 'P06', title: '示范：肖邦《前奏曲 Op.28 No.7》片段', speed: 0.9 },
    'DEMO-I02-07': { score: 'S07', title: '示范：《轻舟伴歌》70%/30% 立体分层', speed: 0.9 },
    'DEMO-I02-P07': { score: 'P07', title: '示范：舒伯特《野玫瑰》双手分层', speed: 0.9 },
    'DEMO-I02-08': { score: 'S08', title: '示范：《跨步二重奏》C→G 移位流畅衔接', speed: 0.9 },
    'DEMO-I02-P08': { score: 'P08', title: '示范：勃拉姆斯《匈牙利舞曲第 5 号》8 小节', speed: 0.9 },
  },
  exercises: {
    // L05 (7 exercises + 1 REM, all sheet)
    'EX-I02-L05-W1': exWait('S05', '热身：纯谱左手单手 f / p 轻重阶梯', 'L', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 10 } }),
    'EX-I02-L05-D1': exWait('S05', '分手：纯谱右手单手拉开 f 呼喊与 p 回声', 'R', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),
    'EX-I02-05': exWait('S05', '纯谱等我弹：《山谷回声》f / p 触键力度', 'both', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),
    'EX-I02-06': exRhythm('S05', '纯谱跟拍：《山谷回声》强弱反差实测', 'both', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 15 }, remediationRef: 'REM-I02-06' }),
    'REM-I02-06': exRhythm('S05', '慢速补练（0.75×）：《山谷回声》强弱控制', 'both', { speed: 0.75, layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),
    'EX-I02-L05-PW': exWait('P05', '慢速强弱：贝多芬《第五交响曲》f→p 定位', 'both', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 10 } }),
    'EX-I02-P05': exRhythm('P05', '纯谱演奏：贝多芬《第五交响曲》强弱动机', 'both', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),
    'EX-I02-L05-C1': exRhythm('P05', '延伸挑战：《第五交响曲》1.0× 高反差演奏', 'both', { speed: 1.0, layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 20 } }),

    // L06 (7 exercises, all sheet)
    'EX-I02-L06-W1': exRhythm('S06', '热身：纯谱左手句尾第 3 拍干净休止', 'L', { speed: 0.85, layout: 'sheet', rest: { maxRestViolations: 0 } }),
    'EX-I02-L06-D1': exRhythm('S06', '分手：纯谱右手拱形强弱呼吸线条', 'R', { speed: 0.85, layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 10 } }),
    'EX-I02-L06-D2': exRhythm('D06', '切片呼吸：4 小节双手同步齐抬静音', 'both', { speed: 0.85, layout: 'sheet', rest: { maxRestViolations: 0 } }),
    'EX-I02-07': exRhythm('S06', '纯谱表情：《微风渐起》渐强渐弱与句尾休止', 'both', { layout: 'sheet', rest: { maxRestViolations: 1 }, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),
    'EX-I02-L06-PW': exWait('P06', '慢速呼吸：肖邦《前奏曲》强弱拱形定位', 'both', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 10 } }),
    'EX-I02-P06': exRhythm('P06', '纯谱演奏：肖邦《前奏曲 Op.28 No.7》呼吸片段', 'both', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 10 } }),
    'EX-I02-L06-C1': exRhythm('P06', '延伸挑战：肖邦《前奏曲》1.0× 柔和原速演出', 'both', { speed: 1.0, layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),

    // L07 (7 exercises)
    'EX-I02-L07-W1': exRhythm('S07', '热身：左手单手贴键 30% 轻抚伴奏', 'L', { speed: 0.85 }),
    'EX-I02-L07-D1': exRhythm('S07', '分手：右手单手 70% 明亮歌唱旋律', 'R', { speed: 0.85 }),
    'EX-I02-L07-D2': exWait('D07', '切片分层：4 小节两手差速落键体会立体感', 'both', { maxWrongCount: 2 }),
    'EX-I02-08': exRhythm('S07', '声部分层短练：《轻舟伴歌》右手歌唱＋左手轻托', 'both'),
    'EX-I02-L07-PW': exWait('P07', '纯谱慢合：舒伯特《野玫瑰》双手分层定位', 'both', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I02-P07': exRhythm('P07', '纯谱分层演奏：舒伯特《野玫瑰》片段', 'both', { layout: 'sheet' }),
    'EX-I02-L07-C1': exRhythm('P07', '延伸挑战：《野玫瑰》1.0× 清澈原速演出', 'both', { speed: 1.0, layout: 'sheet' }),

    // L08 (8 exercises + 2 REMs)
    'EX-I02-L08-W1': exWait('S08', '热身：左手单手站稳《跨步二重奏》低音锚点', 'L', { maxWrongCount: 2 }),
    'EX-I02-L08-D1': exRhythm('S08', '分手：右手 C→G 移位与八分音符流畅跑动', 'R', { speed: 0.85 }),
    'EX-I02-L08-D2': exRhythm('P08', '左手独立：勃拉姆斯《匈牙利舞曲》低音扫顺', 'L', { speed: 0.85 }),
    'EX-I02-09': exWait('S08', '等我弹热身：《跨步二重奏》C→G 移位找位', 'both', { maxWrongCount: 2 }),
    'EX-I02-10': exRhythm('S08', '流畅跟拍：《跨步二重奏》移位不断拍', 'both', { remediationRef: 'REM-I02-10' }),
    'REM-I02-10': exRhythm('S08', '慢速补练（0.75×）：《跨步二重奏》移位衔接', 'both', { speed: 0.75 }),
    'EX-I02-L08-PW': exWait('P08', '慢速合手：《匈牙利舞曲第 5 号》移位与 G♯4 定位', 'both', { maxWrongCount: 3 }),
    'EX-I02-P08': exRhythm('P08', 'I02 毕业演奏：勃拉姆斯《匈牙利舞曲第 5 号》', 'both', { maxMissed: 2, maxExtra: 3, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 }, remediationRef: 'REM-I02-P08' }),
    'REM-I02-P08': exRhythm('P08', '慢速补练（0.75×）：勃拉姆斯《匈牙利舞曲第 5 号》', 'both', { speed: 0.75, maxMissed: 2, maxExtra: 3, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 10 } }),
    'EX-I02-L08-C1': exRhythm('P08', '延伸挑战：《匈牙利舞曲第 5 号》1.0× 热情加速', 'both', { speed: 1.0, maxMissed: 2, maxExtra: 3, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 15 } }),
  },
  selfChecks: {
    'CHK-I02-06': {
      title: '乐句呼吸与句尾轻落自查',
      prompt: '每个乐句结尾是否像叹气一样自然柔和轻落，没有生硬砸响最后一个音符并齐齐静默呼吸？',
    },
    'CHK-I02-07': {
      title: '70%/30% 双手声部分层自查',
      prompt: '闭眼倾听自己的弹奏时，右手歌唱主旋律是否清晰浮在上方，完全没有被左手低音盖住？',
    },
    'CHK-I02-08': {
      title: '右手移位左手稳拍自查',
      prompt: '右手从 C 位平移到 G 位的瞬间，左手低音拍点是否依然稳如钟摆、全身肩腕保持放松？',
    },
  },
});

// I02 Lesson Markdowns (Interleaved 5-Stage Progression)
writeMd(path.join(I02_DIR, 'L05.md'), [
  '# 第 5 课：双手强弱层次对比（f 呼喊与 p 回声）',
  '',
  '欢迎来到 `I02` 结合中级！本课直接在**纯五线谱（`sheet`）**中用五阶讲练穿插，把饱满的 `f` 呼喊与遥远的 `p` 回声同步交到两只手上。',
  '',
  '![强弱力度层次 p / mf / f 与渐强渐弱记号示意图](media/dynamics-scale.svg)',
  '',
  '## 阶段 1 · 左手轻重阶梯热身（推荐可选）',
  '',
  '`f` 靠双臂自然沉重而非砸琴，`p` 靠贴键缓落。先单练左手在纯五线谱下清晰弹出 `f` 与 `p` 两档反差：',
  '',
  ...block('exercise', 'EX-I02-L05-W1'),
  '## 阶段 2 · 右手纯谱强弱独立',
  '',
  '弹完 `f` 立刻松腕，才能在下一小节瞬间切换成丝绒般的 `p`。用右手单手在《山谷回声》中把强弱对比拉满：',
  '',
  ...block('exercise', 'EX-I02-L05-D1'),
  '## 阶段 3 · 双手同步过渡：《山谷回声》',
  '',
  '先听示范，再依次用等我弹与跟拍让两只手在同一拍上同步收放（卡壳可切 `0.75×` 补练）：',
  '',
  ...block('demo', 'DEMO-I02-05'),
  ...block('exercise', 'EX-I02-05'),
  ...block('exercise', 'EX-I02-06'),
  '## 阶段 4 · 课末经典演出：贝多芬《第五交响曲“命运”》',
  '',
  '第 1–2 小节果断奏响 `f` 命运叩门，第 3–4 小节瞬间收敛为神秘 `p` 回声。先慢速控力定位，再稳拍通关：',
  '',
  ...block('demo', 'DEMO-I02-P05'),
  ...block('exercise', 'EX-I02-L05-PW'),
  ...block('exercise', 'EX-I02-P05'),
  '## 阶段 5 · 高反差原速挑战（推荐可选）',
  '',
  '想把戏剧张力推到极致？试试以 `1.0×` 原速达成 `minDynamicContrast: 20` 的极致强弱对比：',
  '',
  ...block('exercise', 'EX-I02-L05-C1'),
  '双手已经能齐声呼喊也能齐声耳语！下一课升级为丝滑起伏的**渐强渐弱与句尾双手同步休止呼吸**。',
]);

writeMd(path.join(I02_DIR, 'L06.md'), [
  '# 第 6 课：渐强渐弱（< / >）与句尾休止呼吸',
  '',
  '真正打动人的琴声像人声歌唱一样有吸气、起伏和收尾！本课全部采用**纯五线谱（`sheet`）**，通过五阶穿插掌握强弱弧线与句尾同步静音。',
  '',
  '## 阶段 1 · 左手句尾休止热身（推荐可选）',
  '',
  '很多人在句尾休止拍里右手抬了、左手却还黏在键上。先单手把第 4、8 小节第 3 拍的四分休止练到 0 脏音：',
  '',
  ...block('exercise', 'EX-I02-L06-W1'),
  '## 阶段 2 · 右手拱形线条与双手齐抬切片',
  '',
  '渐强从 `p` 逐音加速推向高点，渐弱像羽毛轻落；遇到句尾四分休止，双手像深吸一口气般齐浮离键。先练右手拱形，再用 4 小节切片踩准双手同步静音：',
  '',
  ...block('exercise', 'EX-I02-L06-D1'),
  ...block('exercise', 'EX-I02-L06-D2'),
  '## 阶段 3 · 双监测过渡乐句：《微风渐起》',
  '',
  '本曲同时开启**力度与休止双监测**！先听示范记住三拍子的柔和呼吸，再一气呵成完整跟拍：',
  '',
  ...block('demo', 'DEMO-I02-06'),
  ...block('exercise', 'EX-I02-07'),
  '## 阶段 4 · 课末浪漫演出：肖邦《前奏曲 Op.28 No.7》',
  '',
  '第 1 小节 `p` 轻声诉说，第 2–3 小节温暖涌起至 `f`，第 4 小节 `p` 柔美收束。先慢速定好起伏，再完整演绎并自查：',
  '',
  ...block('demo', 'DEMO-I02-P06'),
  ...block('exercise', 'EX-I02-L06-PW'),
  ...block('exercise', 'EX-I02-P06'),
  ...block('self-check', 'CHK-I02-06'),
  '## 阶段 5 · 柔和原速挑战（推荐可选）',
  '',
  '放开顾虑，以 `1.0×` 原速弹出如诗般流畅的肖邦呼吸拱形：',
  '',
  ...block('exercise', 'EX-I02-L06-C1'),
  '两手同步呼吸的乐感已经建立！下一课攻克中级钢琴的“高级感分水岭”——**右手 70% 旋律 vs 左手 30% 伴奏声部分层**！',
]);

writeMd(path.join(I02_DIR, 'L07.md'), [
  '# 第 7 课：左手伴奏＋右手旋律音量分层（70% vs 30%）',
  '',
  '告别“两只手一样响、听起来乱糟糟”！本课把立体声部分层拆成五阶穿插练法，让你立刻听见旋律浮在水面、伴奏轻柔托底的魔力。',
  '',
  '![右手旋律 70% 与左手伴奏 30% 双手声部分层对比图](media/voicing-balance.svg)',
  '',
  '## 阶段 1 · 左手 30% 贴键轻抚热身（推荐可选）',
  '',
  '低音琴弦天然共鸣浑厚，左手指尖贴紧键面、极慢下键发出轻柔 30% 音量（切忌僵硬悬空）。先单手体会“悄悄伴奏”：',
  '',
  ...block('exercise', 'EX-I02-L07-W1'),
  '## 阶段 2 · 右手 70% 歌唱与两手差速落键切片',
  '',
  '右手自然送入前臂重量唱出明亮主角；合手时左手极慢贴键、右手干脆沉键。先单手唱响右手，再在 4 小节切片里体会两手同时不同速落键：',
  '',
  ...block('exercise', 'EX-I02-L07-D1'),
  ...block('exercise', 'EX-I02-L07-D2'),
  '## 阶段 3 · 分层过渡乐句：《轻舟伴歌》',
  '',
  '先听示范辨别前景旋律与背景水波的音量差，再把刚才的 70%/30% 手感带进 8 小节船歌：',
  '',
  ...block('demo', 'DEMO-I02-07'),
  ...block('exercise', 'EX-I02-08'),
  '## 阶段 4 · 课末纯谱分层演出：舒伯特《野玫瑰》',
  '',
  '切换到**纯五线谱（`sheet`）**演绎艺术歌曲之王的清澈旋律！先慢速定好声部层次，再流畅通关并闭眼听感自查：',
  '',
  ...block('demo', 'DEMO-I02-P07'),
  ...block('exercise', 'EX-I02-L07-PW'),
  ...block('exercise', 'EX-I02-P07'),
  ...block('self-check', 'CHK-I02-07'),
  '## 阶段 5 · 原速清澈声部挑战（推荐可选）',
  '',
  '在纯五线谱 `1.0×` 原速下保持左手轻盈如羽、右手如人声清唱：',
  '',
  ...block('exercise', 'EX-I02-L07-C1'),
  '立体声部分层是让任何人一听就夸“弹得好听”的核心魔法！下一课迎来 **`I02` 毕业战**——左手稳拍下的右手移位与八分音符流动！',
]);

writeMd(path.join(I02_DIR, 'L08.md'), [
  '# 第 8 课：含移位与八分音符的双手流畅衔接',
  '',
  '在左手稳拍托底的同时，右手流畅完成 **C→G 手位平移**与八分音符跑动！本课用五阶切片带你畅弹勃拉姆斯《匈牙利舞曲第 5 号》完成 `I02` 毕业。',
  '',
  '## 阶段 1 · 左手钟摆低音热身（推荐可选）',
  '',
  '右手移位或跑八分音符时，左手必须像地铁时刻表一样准点落拍、绝不等右手。先单手把《跨步二重奏》左手低音锚点踩稳：',
  '',
  ...block('exercise', 'EX-I02-L08-W1'),
  '## 阶段 2 · 右手移位跑动与毕业曲左手预扫',
  '',
  '第 4 小节刚落稳，眼睛提前半拍锁定第 5 小节新落点 `G4(1)` 整体平推。先单手跑顺右手移位，再顺手扫熟毕业曲左手（推荐可选）：',
  '',
  ...block('exercise', 'EX-I02-L08-D1'),
  ...block('exercise', 'EX-I02-L08-D2'),
  '## 阶段 3 · 移位过渡乐句：《跨步二重奏》',
  '',
  '先听示范，再按「等我弹找准 C→G 移位 → 跟拍不断拍」两步稳稳过关（支持 `0.75×` 补练）：',
  '',
  ...block('demo', 'DEMO-I02-08'),
  ...block('exercise', 'EX-I02-09'),
  ...block('exercise', 'EX-I02-10'),
  '## 阶段 4 · I02 毕业演出：勃拉姆斯《匈牙利舞曲第 5 号》',
  '',
  '热烈奔放又带神秘低语！留意第 2、7 小节黑键 **`G♯4`** 并拉开 `f / p` 强弱对比，先慢合再完整通关（支持 `0.75×` 补练）并自查：',
  '',
  ...block('demo', 'DEMO-I02-P08'),
  ...block('exercise', 'EX-I02-L08-PW'),
  ...block('exercise', 'EX-I02-P08'),
  ...block('self-check', 'CHK-I02-08'),
  '## 阶段 5 · 热情加速挑战（推荐可选）',
  '',
  '以 `1.0×` 原速与更鲜明的强弱张力，演绎更有舞台感的《匈牙利舞曲第 5 号》：',
  '',
  ...block('exercise', 'EX-I02-L08-C1'),
  '祝贺通关 **`I02` 结合 · 中级**！接下来可进军 **`PM02` 旋律独奏 2**、**`PC03` 流行和弦 3**，或继续攀登 **`I03` 高级复调与演出准备**！',
]);

// ============================================================================
// 4. Unit I03 (Lv.3 · 4 lessons: L09-L12 · 29 exercises + 3 REMs · 100% sheet)
// ============================================================================
const I03_DIR = path.join(COURSE_DIR, 'units', 'I03');

// I03 New SVGs (2)
writeUtf8(path.join(I03_DIR, 'media/polyphony-dialogue.svg'), renderStaffDiagram({
  ariaLabel: '双声部复调卡农模仿大谱表示意图：第一小节右手高音主题提问，第二小节左手低音同形模仿应答',
  title: '双声部卡农对话：左右手轮流当主角，像合唱团一唱一和',
  subtitle: '第 1 小节右手唱出主题（C–D–E–G），第 2 小节左手低八度精确模仿应答，右手转为柔和陪衬',
  footer: '听觉秘诀：每当左手接唱主题时，主动把左手提亮到主角音量，让耳朵清晰听见两条交错流动的旋律线',
  grandStaff: true,
  keyFifths: 0,
  timeSig: { beats: 4, beatType: 4 },
  barlines: [{ xRatio: 0.48, type: 'single' }],
  items: [
    { xRatio: 0.08, pitch: 'C5', staff: 1, tone: 'rh', topLabel: '右手主题' },
    { xRatio: 0.20, pitch: 'D5', staff: 1, tone: 'rh' },
    { xRatio: 0.31, pitch: 'E5', staff: 1, tone: 'rh' },
    { xRatio: 0.42, pitch: 'G5', staff: 1, tone: 'rh' },
    { xRatio: 0.25, kind: 'rest', dur: 'w', staff: 2, label: '左手静待' },
    { xRatio: 0.56, pitch: 'F5', staff: 1, tone: 'muted', topLabel: '柔和对位' },
    { xRatio: 0.68, pitch: 'E5', staff: 1, tone: 'muted' },
    { xRatio: 0.80, pitch: 'D5', staff: 1, tone: 'muted' },
    { xRatio: 0.92, pitch: 'C5', staff: 1, tone: 'muted' },
    { xRatio: 0.56, pitch: 'C3', staff: 2, tone: 'lh', label: '左手模仿' },
    { xRatio: 0.68, pitch: 'D3', staff: 2, tone: 'lh' },
    { xRatio: 0.80, pitch: 'E3', staff: 2, tone: 'lh' },
    { xRatio: 0.92, pitch: 'G3', staff: 2, tone: 'lh' },
  ],
}));

writeUtf8(path.join(I03_DIR, 'media/performance-recovery.svg'), renderFlowOrTableDiagram({
  ariaLabel: '整曲演出安全锚点标注与失误不停顿恢复三步决策流程图',
  title: '整曲演出准备：用 A / B / C 安全锚点练出“弹错不断流”的舞台心态',
  subtitle: '真正专业与业余的差别不是永远零失误，而是碰错键的瞬间绝不喊停重来，稳拍顺滑接回下一拍',
  footer: '演出演练：打开播放器 A–B 循环随机从 B 段或 C 段直接起奏，确保哪怕闭眼忘谱也能瞬间定位接续',
  mode: 'steps',
  steps: [
    {
      badge: '1',
      tone: 'blue',
      title: '标出 A/B/C 锚点',
      desc: '按乐句切出 3 个起点\n记住每个起点的首和弦\n随时能从任意点起奏',
    },
    {
      badge: '2',
      tone: 'red',
      title: '失误绝不喊停重来',
      desc: '擦键漏音保持微笑\n左手拍点稳住不刹车\n绝不倒回去重弹半拍',
    },
    {
      badge: '3',
      tone: 'lh',
      title: '直落下一安全锚点',
      desc: '眼睛立刻前看下一拍\n双手顺节拍齐落接续\n听众几乎察觉不到失误',
    },
  ],
  loopLabel: '抽段随机起奏演练',
}));

// I03 Scores (8)
writeUtf8(path.join(I03_DIR, 'scores/dual-track-march.musicxml'), buildMusicXml({
  title: '双轨行进（左手稳拍锚点＋右手附点切分）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { rh: 'E4:q.(1) F4:e(2) G4:q(3) E4:q(1)', lh: 'C3:q(5) G3:q(1) C3:q(5) G3:q(1)' },
    { rh: 'F4:e(2) G4:q(3) A4:e(4) G4:h(3)', lh: 'F2:q(5) C3:q(1) C3:q(5) G3:q(1)' },
    { rh: 'A4:q.(4) G4:e(3) F4:q(2) E4:q(1)', lh: 'F2:q(5) C3:q(1) G2:q(5) D3:q(1)' },
    { rh: 'D4:e(2) E4:q(3) F4:e(4) D4:h(2)', lh: 'G2:q(5) D3:q(1) G2:h(5)' },
    { rh: 'E4:q.(1) G4:e(3) A4:e(4) G4:q(3) E4:e(1)', lh: 'C3:q(5) G3:q(1) A2:q(5) E3:q(1)' },
    { rh: 'D4:q.(2) E4:e(3) C4:h(1)', lh: 'G2:h(5) C3:h(5)' },
  ],
}));

writeUtf8(path.join(I03_DIR, 'scores/play-carmen-habanera.musicxml'), buildMusicXml({
  title: '卡门·哈巴涅拉（节奏对位入门片段）',
  composer: 'G. Bizet（公版旋律，PianoSpace 哈巴涅拉节奏对位简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'E5:q(5) D#5:q(4) D5:q(3) C5:q(2)', lh: 'A2:q.(5) E3:e(1) E3:q E3:q' },
    { rh: 'B4:q.(2) A4:e(1) A4:h(1)', lh: 'A2:q.(5) E3:e(1) E3:q E3:q' },
    { rh: 'C5:q(3) B4:q(2) A4:q(1) G#4:q(2)', lh: 'E2:q.(5) B2:e(1) E3:q(1) B2:q(2)' },
    { rh: 'A4:h(1) A4:h', lh: 'A2:q.(5) E3:e(1) A2:h(5)' },
  ],
}));

writeUtf8(path.join(I03_DIR, 'scores/two-voice-canon.musicxml'), buildMusicXml({
  title: '双声部小卡农（差一小节模仿对话）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) G4:q(5)' },
    { rh: 'F4:q(4) E4:q(3) D4:q(2) C4:q(1)', lh: 'C3:q(5) D3:q(4) E3:q(3) G3:q(1)' },
    { rh: 'E4:q(3) F4:q(4) G4:h(5)', lh: 'F3:q(2) E3:q(3) D3:q(4) C3:q(5)' },
    { rh: 'A4:q(5) G4:q(4) F4:q(3) E4:q(2)', lh: 'E3:q(3) F3:q(2) G3:h(1)' },
    { rh: 'D4:q(2) E4:q(3) F4:q(4) D4:q(2)', lh: 'A3:q(1) G3:q(2) F3:q(3) E3:q(4)' },
    { rh: 'C4:w(1)', lh: 'D3:h(4) C3:h(5)' },
  ],
}));

writeUtf8(path.join(I03_DIR, 'scores/play-bach-two-voice-excerpt.musicxml'), buildMusicXml({
  title: '巴洛克二声部创意模仿片段（巴赫风格）',
  composer: 'PianoSpace 原创巴赫风格教学曲',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'C5:e(1) D5:e(2) E5:e(3) F5:e(4) G5:q(5) E5:q(3)', lh: 'C3:h(5) R:h' },
    { rh: 'F5:q(4) D5:q(2) E5:h(3)', lh: 'C3:e(5) D3:e(4) E3:e(3) F3:e(2) G3:q(1) E3:q(3)' },
    { rh: 'D5:e(2) E5:e(3) F5:e(4) D5:e(2) G5:q(5) F5:q(4)', lh: 'F3:q(2) D3:q(4) G3:h(1)' },
    { rh: 'E5:q(3) D5:q(2) C5:h(1)', lh: 'C3:q(5) G2:q(5) C3:h(5)' },
  ],
}));

writeUtf8(path.join(I03_DIR, 'scores/between-sea-sky.musicxml'), buildMusicXml({
  title: '山海之间（宽幅分解伴奏与高潮拱形）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '3/4',
  bpm: 76,
  staves: 2,
  auditCapabilities: ['practice.dynamics', 'practice.duration'],
  measures: [
    { dynamics: 'p', rh: 'E5:h.(3)', lh: 'C3:q(5) G3:q(2) C4:q(1)' },
    { rh: 'D5:h(2) C5:q(1)', lh: 'G2:q(5) D3:q(2) G3:q(1)' },
    { dynamics: 'mf', rh: 'A4:h(1) C5:q(2)', lh: 'A2:q(5) E3:q(2) A3:q(1)' },
    { rh: 'E5:h.(4)', lh: 'F2:q(5) C3:q(2) F3:q(1)' },
    { dynamics: 'f', rh: 'G5:h(5) F5:q(4)', lh: 'C3:q(5) G3:q(2) C4:q(1)' },
    { rh: 'E5:h(3) D5:q(2)', lh: 'G2:q(5) D3:q(2) G3:q(1)' },
    { dynamics: 'p', rh: 'C5:h(1) D5:q(2)', lh: 'F2:q(5) C3:q(2) G2:q(5)' },
    { rh: 'C5:h.(1)', lh: 'C3:h.(5)' },
  ],
}));

writeUtf8(path.join(I03_DIR, 'scores/play-liebestraum-theme.musicxml'), buildMusicXml({
  title: '爱之梦第 3 号（主题高潮呼吸片段）',
  composer: 'F. Liszt（公版旋律，PianoSpace C 调浪漫简编）',
  keyFifths: 0,
  time: '3/4',
  bpm: 70,
  staves: 2,
  auditCapabilities: ['practice.dynamics'],
  measures: [
    { dynamics: 'p', rh: 'E5:h(3) E5:q', lh: 'C3:q(5) G3:q(2) C4:q(1)' },
    { rh: 'E5:h(3) F5:q(4)', lh: 'A2:q(5) E3:q(2) A3:q(1)' },
    { dynamics: 'f', rh: 'G5:h(5) F5:q(4)', lh: 'F2:q(5) C3:q(2) F3:q(1)' },
    { rh: 'E5:h(3) C5:q(1)', lh: 'G2:q(5) D3:q(2) C3:q(5)' },
  ],
}));

writeUtf8(path.join(I03_DIR, 'scores/anchor-recovery-drill.musicxml'), buildMusicXml({
  title: '安全锚点演练（A / B / C 三段起奏点）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:h(3) G5:h(5)', lh: 'C3:h(5) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'F5:q(4) E5:q(3) D5:h(2)', lh: 'G2:h(5) D3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], rh: 'C5:h(1) E5:h(3)', lh: 'A2:h(5) E3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'D5:q(2) C5:q(1) A4:h(1)', lh: 'F2:h(5) C3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'B4:h(2) D5:h(4)', lh: 'G2:h(5) D3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E5:q(3) F5:q(4) G5:h(5)', lh: 'C3:h(5) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'F5:q(4) E5:q(3) D5:h(2)', lh: 'G2:h(5) D3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C5:w(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(I03_DIR, 'scores/play-traumerei-excerpt.musicxml'), buildMusicXml({
  title: '童年情景·梦幻曲（Träumerei · 抒情完整毕业版）',
  composer: 'R. Schumann（公版作品，PianoSpace C 调抒情 8 小节简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 66,
  staves: 2,
  auditCapabilities: ['practice.duration', 'practice.dynamics'],
  measures: [
    { dynamics: 'p', rh: 'C4:q(1) E4:h.(3)', lh: 'C3:w(5)' },
    { rh: 'D4:e(2) E4:e(3) G4:q(4) C5:h(5)', lh: '[C3,G3]:h(5,1) [E3,G3]:h(3,1)' },
    { dynamics: 'mf', rh: 'C5:q(4) B4:q(3) A4:q(2) G4:q(1)', lh: '[F3,A3]:h(3,1) [C3,E3]:h(5,2)' },
    { rh: 'F4:q(2) E4:q(1) D4:h(2)', lh: '[G2,D3]:w(5,1)' },
    { dynamics: 'f', rh: 'E4:q(1) G4:h.(3)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:e(2) G4:e(3) A4:q(4) C5:h(5)', lh: '[F2,C3]:h(5,1) [A2,C3]:h(3,1)' },
    { dynamics: 'p', rh: 'B4:q(4) A4:q(3) G4:q(2) D4:q(1)', lh: '[G2,D3]:h(5,1) [G2,B2]:h(5,2)' },
    { rh: 'C4:w(1)', lh: '[C3,E3,G3]:w(5,3,1)' },
  ],
}));

// I03 unit.json (v2.0.0 — 100% layout: "sheet")
writeJson(path.join(I03_DIR, 'unit.json'), {
  unitId: 'I03',
  level: 'Lv.3',
  stage: 'Lv.3 · 复杂对位、多声部与整曲准备',
  title: '结合 · 高级：复杂对位、双声部与演出准备',
  goals: [
    '在纯五线谱视图下按五阶切片法攻克附点切分对位、双声部卡农模仿与宽幅分解高潮营造',
    '建立 A/B/C 安全起奏锚点与“弹错不停顿顺拍恢复”舞台心态，完整呈现舒曼《梦幻曲》',
  ],
  prerequisites: ['I02', 'piano-rhythm:B03', 'piano-technique:T03'],
  nextUnits: ['piano-play-melody:PM03'],
  scores: {
    S09: { file: 'scores/dual-track-march.musicxml', title: '双轨行进（附点切分 vs 稳拍低音）' },
    P09: { file: 'scores/play-carmen-habanera.musicxml', title: '比才《卡门·哈巴涅拉》节奏对位' },
    S10: { file: 'scores/two-voice-canon.musicxml', title: '双声部小卡农（差一小节模仿）' },
    P10: { file: 'scores/play-bach-two-voice-excerpt.musicxml', title: '巴赫风格二声部模仿片段' },
    S11: { file: 'scores/between-sea-sky.musicxml', title: '山海之间（宽幅分解与高潮拱形）' },
    P11: { file: 'scores/play-liebestraum-theme.musicxml', title: '李斯特《爱之梦第 3 号》主题片段' },
    S12: { file: 'scores/anchor-recovery-drill.musicxml', title: '安全锚点演练（A / B / C 段落起奏）' },
    P12: { file: 'scores/play-traumerei-excerpt.musicxml', title: '舒曼《童年情景·梦幻曲》完整毕业版' },
  },
  lessons: [
    {
      lessonId: 'L09',
      title: '第 9 课：复杂节奏下的双手独立（附点切分＋稳拍）',
      file: 'L09.md',
      requiredSteps: ['EX-I03-L09-D1', 'EX-I03-L09-S1', 'EX-I03-09', 'EX-I03-L09-PW', 'EX-I03-P09'],
    },
    {
      lessonId: 'L10',
      title: '第 10 课：复调与内声部平衡（双旋律对话入门）',
      file: 'L10.md',
      requiredSteps: ['EX-I03-L10-D1', 'EX-I03-L10-D2', 'EX-I03-10', 'EX-I03-L10-PW', 'EX-I03-P10', 'CHK-I03-10'],
    },
    {
      lessonId: 'L11',
      title: '第 11 课：宽幅琶音伴奏与音乐高潮营造',
      file: 'L11.md',
      requiredSteps: ['EX-I03-L11-D1', 'EX-I03-L11-S1', 'EX-I03-11', 'EX-I03-L11-PW', 'EX-I03-P11'],
    },
    {
      lessonId: 'L12',
      title: '第 12 课：整曲演出准备：结构记忆、安全锚点与失误恢复',
      file: 'L12.md',
      requiredSteps: ['EX-I03-L12-D1', 'EX-I03-L12-D2', 'EX-I03-12', 'EX-I03-L12-PW', 'EX-I03-P12', 'CHK-I03-12'],
    },
  ],
  demos: {
    'DEMO-I03-09': { score: 'S09', title: '示范：《双轨行进》附点切分对位', speed: 0.9 },
    'DEMO-I03-P09': { score: 'P09', title: '示范：比才《卡门·哈巴涅拉》片段', speed: 0.9 },
    'DEMO-I03-10': { score: 'S10', title: '示范：《双声部小卡农》模仿对话', speed: 0.9 },
    'DEMO-I03-P10': { score: 'P10', title: '示范：巴赫风格二声部模仿片段', speed: 0.9 },
    'DEMO-I03-11': { score: 'S11', title: '示范：《山海之间》宽幅琶音与高潮', speed: 0.9 },
    'DEMO-I03-P11': { score: 'P11', title: '示范：李斯特《爱之梦第 3 号》主题', speed: 0.9 },
    'DEMO-I03-12': { score: 'S12', title: '示范：《安全锚点演练》三段起奏', speed: 0.9 },
    'DEMO-I03-P12': { score: 'P12', title: '示范：舒曼《梦幻曲》8 小节毕业演奏', speed: 0.9 },
  },
  exercises: {
    // L09 (7 exercises + 1 REM)
    'EX-I03-L09-W1': exRhythm('S09', '热身：纯谱左手四分正拍铁轨锚柱', 'L', { speed: 0.85, layout: 'sheet' }),
    'EX-I03-L09-D1': exRhythm('S09', '分手：纯谱右手附点与切分旋律线', 'R', { speed: 0.85, layout: 'sheet' }),
    'EX-I03-L09-D2': exRhythm('P09', '左手独立：比才《哈巴涅拉》摇摆附点低音', 'L', { speed: 0.85, layout: 'sheet' }),
    'EX-I03-L09-S1': exWait('S09', '慢速对齐：《双轨行进》左右交错拍缝定位', 'both', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-09': exRhythm('S09', '纯谱对位：《双轨行进》左手稳锚＋右手切分', 'both', { layout: 'sheet', remediationRef: 'REM-I03-09' }),
    'REM-I03-09': exRhythm('S09', '慢速补练（0.75×）：《双轨行进》复杂节奏对位', 'both', { speed: 0.75, layout: 'sheet' }),
    'EX-I03-L09-PW': exWait('P09', '慢速合手：《卡门·哈巴涅拉》半音与附点对齐', 'both', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-P09': exRhythm('P09', '纯谱演奏：比才《卡门·哈巴涅拉》经典律动', 'both', { layout: 'sheet' }),

    // L10 (7 exercises)
    'EX-I03-L10-W1': exRhythm('S10', '热身：纯谱左手把卡农模仿句当主旋律来唱', 'L', { speed: 0.85, layout: 'sheet' }),
    'EX-I03-L10-D1': exRhythm('S10', '分手：纯谱右手独立唱出卡农领奏声部', 'R', { speed: 0.85, layout: 'sheet' }),
    'EX-I03-L10-D2': exWait('P10', '巴赫左手独立：清晰走顺低音模仿跑动', 'L', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-10': exWait('S10', '纯谱等我弹：《双声部小卡农》双旋律交织', 'both', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-L10-S2': exRhythm('S10', '跟拍巩固：《双声部小卡农》稳拍双声部对话', 'both', { speed: 0.85, layout: 'sheet' }),
    'EX-I03-L10-PW': exWait('P10', '慢速对位：巴赫风格二声部双手交接找位', 'both', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-P10': exRhythm('P10', '纯谱复调演奏：巴赫风格二声部创意片段', 'both', { layout: 'sheet' }),

    // L11 (7 exercises + 1 REM)
    'EX-I03-L11-W1': exRhythm('S11', '热身：纯谱左手 1–5–8 宽幅分解画弧', 'L', { speed: 0.85, layout: 'sheet' }),
    'EX-I03-L11-D1': exRhythm('S11', '分手：纯谱右手长音歌唱与 p→f→p 拱形', 'R', { speed: 0.85, layout: 'sheet', duration: { maxShortHold: 1, minHoldRatio: 0.75 }, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),
    'EX-I03-L11-D2': exWait('P11', '左手预热：李斯特《爱之梦》三拍琶音走顺', 'L', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-L11-S1': exWait('S11', '慢速对齐：《山海之间》双手三拍纵横定位', 'both', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-11': exRhythm('S11', '纯谱高潮：《山海之间》长音歌唱与动态拱形', 'both', { layout: 'sheet', maxMissed: 2, maxExtra: 3, duration: { maxShortHold: 2, minHoldRatio: 0.75 }, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 15 }, remediationRef: 'REM-I03-11' }),
    'REM-I03-11': exRhythm('S11', '慢速补练（0.75×）：《山海之间》宽幅琶音高潮', 'both', { speed: 0.75, layout: 'sheet', maxMissed: 2, maxExtra: 3, duration: { maxShortHold: 2, minHoldRatio: 0.75 }, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),
    'EX-I03-L11-PW': exWait('P11', '慢速合手：李斯特《爱之梦》强弱呼吸对齐', 'both', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-P11': exRhythm('P11', '纯谱演奏：李斯特《爱之梦第 3 号》浪漫呼吸', 'both', { layout: 'sheet', dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 } }),

    // L12 (8 exercises + 1 REM)
    'EX-I03-L12-W1': exRhythm('S12', '热身：纯谱左手熟悉 C / Am / C 三锚点低音', 'L', { speed: 0.85, layout: 'sheet' }),
    'EX-I03-L12-D1': exRhythm('P12', '分手：舒曼《梦幻曲》左手饱满和声托底', 'L', { speed: 0.85, layout: 'sheet', duration: { maxShortHold: 1, minHoldRatio: 0.75 } }),
    'EX-I03-L12-D2': exRhythm('P12', '分手：舒曼《梦幻曲》右手诗意长线歌唱', 'R', { speed: 0.85, layout: 'sheet', duration: { maxShortHold: 1, minHoldRatio: 0.75 }, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 10 } }),
    'EX-I03-L12-S1': exWait('S12', '锚点定位：《安全锚点演练》三段起手找位', 'both', { layout: 'sheet', maxWrongCount: 2 }),
    'EX-I03-12': exRhythm('S12', '纯谱锚点：《安全锚点演练》三段流畅串联', 'both', { layout: 'sheet', maxMissed: 2, maxExtra: 3 }),
    'EX-I03-L12-PW': exWait('P12', '整曲慢合：舒曼《梦幻曲》8 小节双手贯通', 'both', { layout: 'sheet', maxWrongCount: 3 }),
    'EX-I03-P12': exRhythm('P12', 'I03 终极毕业演奏：舒曼《梦幻曲》8 小节', 'both', { layout: 'sheet', maxMissed: 2, maxExtra: 3, duration: { maxShortHold: 2, minHoldRatio: 0.75 }, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 12 }, remediationRef: 'REM-I03-P12' }),
    'REM-I03-P12': exRhythm('P12', '慢速补练（0.75×）：舒曼《梦幻曲》8 小节', 'both', { speed: 0.75, layout: 'sheet', maxMissed: 2, maxExtra: 3, duration: { maxShortHold: 2, minHoldRatio: 0.75 }, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 10 } }),
    'EX-I03-L12-C1': exRhythm('P12', '延伸挑战：舒曼《梦幻曲》1.0× 舞台级不停顿演出', 'both', { speed: 1.0, layout: 'sheet', maxMissed: 1, maxExtra: 2, duration: { maxShortHold: 1, minHoldRatio: 0.78 }, dynamics: { maxDynamicErrors: 2, minDynamicContrast: 14 } }),
  },
  selfChecks: {
    'CHK-I03-10': {
      title: '双声部主角轮换听觉自查',
      prompt: '轮到左手接应模仿卡农主题时，是否主动把左手声音提亮成为主角、让两行旋律同样清晰？',
    },
    'CHK-I03-12': {
      title: '整曲不停顿演出与录音复盘自查',
      prompt: '整曲是否不停顿一气呵成弹完，并能客观挑出最满意的乐句与最想打磨的 1 个小节？',
    },
  },
});

// I03 Lesson Markdowns (Interleaved 4-5 Stage Progression, 100% sheet)
writeMd(path.join(I03_DIR, 'L09.md'), [
  '# 第 9 课：复杂节奏下的双手独立（附点切分＋稳拍）',
  '',
  '欢迎来到 `I03` 高级结合（全单元 100% 使用**纯五线谱 `sheet`**）！本课把左右手拆成“骨架拍”与“镶嵌音”，逐阶攻克复杂节奏对位。',
  '',
  '## 阶段 1 · 左手正拍铁轨热身（推荐可选）',
  '',
  '先让左手四分音符化身笔直铁轨，做到不用思考也能匀速落拍：',
  '',
  ...block('exercise', 'EX-I03-L09-W1'),
  '## 阶段 2 · 右手附点切分与《哈巴涅拉》左手预扫',
  '',
  '默数 `1 和 2 和 3 和 4 和` 找准落在拍缝里的八分与切分重音；顺便提前扫熟《卡门》左手摇摆附点低音（推荐可选）：',
  '',
  ...block('exercise', 'EX-I03-L09-D1'),
  ...block('exercise', 'EX-I03-L09-D2'),
  '## 阶段 3 · 双轨对位融合：《双轨行进》',
  '',
  '先听示范，再用等我弹把第 2、5 小节“左–右–左–右”先后顺序摸清，随后完整跟拍（支持 `0.75×` 补练）：',
  '',
  ...block('demo', 'DEMO-I03-09'),
  ...block('exercise', 'EX-I03-L09-S1'),
  ...block('exercise', 'EX-I03-09'),
  '## 阶段 4 · 课末经典对位：比才《卡门·哈巴涅拉》',
  '',
  '反向角色切换！左手驱动标志性附点律动，右手优雅滑过 `D♯5` 与 `G♯4` 半音下行。先慢合定位再跟拍通关：',
  '',
  ...block('demo', 'DEMO-I03-P09'),
  ...block('exercise', 'EX-I03-L09-PW'),
  ...block('exercise', 'EX-I03-P09'),
  '两手已经能各自为政又严丝合缝！下一课走进巴赫的复调殿堂——体验**双声部卡农对话**！',
]);

writeMd(path.join(I03_DIR, 'L10.md'), [
  '# 第 10 课：复调与内声部平衡（双旋律对话入门）',
  '',
  '打破“左手只能伴奏”的定式！本课用五阶切片练法，让你的双手像默契二重唱一样轮流接过主角聚光灯。',
  '',
  '![双声部卡农模仿大谱表示意图](media/polyphony-dialogue.svg)',
  '',
  '## 阶段 1 · 左手主角唱句热身（推荐可选）',
  '',
  '弹复调的第一秘诀是**把左手当作主旋律单手唱出来**，让每颗低音颗粒清晰有表情：',
  '',
  ...block('exercise', 'EX-I03-L10-W1'),
  '## 阶段 2 · 右手主题与巴赫左手模仿独立',
  '',
  '分别走顺《双声部小卡农》右手领奏，以及巴赫风格片段第 2 小节左手的八分模仿跑动：',
  '',
  ...block('exercise', 'EX-I03-L10-D1'),
  ...block('exercise', 'EX-I03-L10-D2'),
  '## 阶段 3 · 双声部交织过渡：《双声部小卡农》',
  '',
  '先听示范辨别第 2 小节左手接唱主题的瞬间，用等我弹理清交叉声部，再可选跟拍巩固：',
  '',
  ...block('demo', 'DEMO-I03-10'),
  ...block('exercise', 'EX-I03-10'),
  ...block('exercise', 'EX-I03-L10-S2'),
  '## 阶段 4 · 课末巴洛克对位：巴赫风格二声部',
  '',
  '第 1 小节右手流水起兴，第 2 小节左手立刻接棒模仿！先慢速对齐交接，再明快清晰地完整通关并做听觉自查：',
  '',
  ...block('demo', 'DEMO-I03-P10'),
  ...block('exercise', 'EX-I03-L10-PW'),
  ...block('exercise', 'EX-I03-P10'),
  ...block('self-check', 'CHK-I03-10'),
  '你的双手已经能像两位乐手自由对话！下一课拉开格局——用宽幅分解琶音营造**浪漫派音乐高潮**！',
]);

writeMd(path.join(I03_DIR, 'L11.md'), [
  '# 第 11 课：宽幅琶音伴奏与音乐高潮营造',
  '',
  '把左手 `1–5–8` 宽幅三拍分解伴奏与右手深情长句歌唱合二为一，亲手掀起从 `p → mf → f → p` 的浪漫海浪！',
  '',
  '## 阶段 1 · 左手宽幅分解画弧热身（推荐可选）',
  '',
  '弹 `C3–G3–C4` 跨八度分解切忌劈叉硬撑，让手腕像划船般柔和向右画弧送力。先单手练顺整段左手伴奏：',
  '',
  ...block('exercise', 'EX-I03-L11-W1'),
  '## 阶段 2 · 右手长线歌唱与《爱之梦》左手预热',
  '',
  '右手附点二分长音务必按满不断气，把最充沛的臂重留给第 5–6 小节高音 `G5`；同时提前预热李斯特左手三拍琶音（推荐可选）：',
  '',
  ...block('exercise', 'EX-I03-L11-D1'),
  ...block('exercise', 'EX-I03-L11-D2'),
  '## 阶段 3 · 动态拱形过渡：《山海之间》',
  '',
  '先听示范体会层层推高与自然退潮，先慢速合手找准三拍纵横对齐，再开启长音＋力度双监测完整通关（支持 `0.75×` 补练）：',
  '',
  ...block('demo', 'DEMO-I03-11'),
  ...block('exercise', 'EX-I03-L11-S1'),
  ...block('exercise', 'EX-I03-11'),
  '## 阶段 4 · 课末浪漫高潮：李斯特《爱之梦第 3 号》',
  '',
  '第 1–2 小节轻声低语（`p`），第 3–4 小节在流动琶音中温暖绽放（`f`），肩颈务必保持松弛。先慢合再深情演奏：',
  '',
  ...block('demo', 'DEMO-I03-P11'),
  ...block('exercise', 'EX-I03-L11-PW'),
  ...block('exercise', 'EX-I03-P11'),
  '波澜壮阔的情感浪潮已尽在掌握！下一课迎来 **`piano-integration` 全线终极毕业课**——用安全锚点练出舞台心态，演绎舒曼《梦幻曲》！',
]);

writeMd(path.join(I03_DIR, 'L12.md'), [
  '# 第 12 课：整曲演出准备：结构记忆、安全锚点与失误恢复',
  '',
  '告别“碰错一个键就喊停重来”！本课用五阶舞台演练建立 **A / B / C 安全起奏锚点**，带你一气呵成献演舒曼《梦幻曲》完成全线毕业！',
  '',
  '![整曲演出安全锚点标注与失误恢复三步流程图](media/performance-recovery.svg)',
  '',
  '## 阶段 1 · 三锚点低音记忆热身（推荐可选）',
  '',
  '牢记 A（M1：`C`）、B（M3：`Am`）、C（M6：`C`）三个段落起点低音，先单手走顺左手锚点框架：',
  '',
  ...block('exercise', 'EX-I03-L12-W1'),
  '## 阶段 2 · 《梦幻曲》左右手深度分手打磨',
  '',
  '上台前先把毕业曲左右手各自打磨到极度从容——左手双音和声饱满拖满，右手长线旋律充满诗意起伏：',
  '',
  ...block('exercise', 'EX-I03-L12-D1'),
  ...block('exercise', 'EX-I03-L12-D2'),
  '## 阶段 3 · 安全锚点不停顿演练：《安全锚点演练》',
  '',
  '守住舞台铁律：**擦键绝不倒回重弹，顺拍落进下一锚点**。先听示范并可选慢对锚点，再稳拍不停顿串联通关：',
  '',
  ...block('demo', 'DEMO-I03-12'),
  ...block('exercise', 'EX-I03-L12-S1'),
  ...block('exercise', 'EX-I03-12'),
  '## 阶段 4 · 终极毕业演出：舒曼《童年情景·梦幻曲》',
  '',
  '慢速 66 BPM 下同时检验长音歌唱与 `p → mf → f → p` 诗意弧线。先整曲慢合贯通，再完整不停顿演出（支持 `0.75×` 补练）并录音复盘自查：',
  '',
  ...block('demo', 'DEMO-I03-P12'),
  ...block('exercise', 'EX-I03-L12-PW'),
  ...block('exercise', 'EX-I03-P12'),
  ...block('self-check', 'CHK-I03-12'),
  '## 阶段 5 · 舞台级无瑕挑战（推荐可选）',
  '',
  '以 `1.0×` 原速、更高长音保持度与更宽强弱反差，献上你的 `I03` 巅峰舞台版《梦幻曲》：',
  '',
  ...block('exercise', 'EX-I03-L12-C1'),
  '热烈祝贺完成 **`piano-integration` v2.0.0 全线终极毕业**！现在自信迈向 **`PM03` 古典旋律独奏终极殿堂**，尽情演绎跨时期完整名作！',
]);

// ============================================================================
// 5. SOURCES.md (100% Attribution for 5 SVGs + 30 MusicXMLs)
// ============================================================================
writeMd(path.join(COURSE_DIR, 'SOURCES.md'), [
  '# `piano-integration` 课程包素材来源与版权清单（v2.0.0）',
  '',
  '- 课程包标识：`piano-integration`（`contentVersion: 2.0.0`）',
  '- 单元范围：`I01`（Lv.1 · 4 课）、`I02`（Lv.2 · 4 课）、`I03`（Lv.3 · 4 课），共计 3 单元 12 节深度微课（83 项正文练习 ＋ 10 项隐藏 `0.75×` 补练）。',
  '- 资产组成：5 张教学图（1 张复用自 `courses/piano-starter/` ＋ 4 张原创）与 30 份乐谱（4 份复用自 `courses/piano-starter/` ＋ 26 份由 `tools/course/generators/build-piano-integration.mjs` 生成，含 7 份 v2.0.0 新增切片教学谱），全部音域严格控制在 61 键 `C2–C7` 内，100% 原创或全球公版名曲自主编配。',
  '',
  '## 1. 教学示意图清单（5 张 SVG：1 复用 ＋ 4 新增原创）',
  '',
  '| 单元 | 文件路径 | 适用课次 | 来源与许可 |',
  '|---|---|---|---|',
  '| `I01` | `units/I01/media/chunking-hands.svg` | `L04` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `I02` | `units/I02/media/dynamics-scale.svg` | `L05` | 复用项目内 `courses/piano-starter/units/U08/media/dynamics-scale.svg`（PianoSpace 原创） |',
  '| `I02` | `units/I02/media/voicing-balance.svg` | `L07` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `I03` | `units/I03/media/polyphony-dialogue.svg` | `L10` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '| `I03` | `units/I03/media/performance-recovery.svg` | `L12` | PianoSpace 原创（`svg-kit.mjs` 生成） |',
  '',
  '## 2. 练习与演奏曲谱清单（30 份 MusicXML：4 复用 ＋ 26 新增）',
  '',
  '| 单元 | 谱例 ID | 文件路径 | 曲目名称 | 来源与版权合规说明 |',
  '|---|---|---|---|---|',
  '| `I01` | `D01` | `units/I01/scores/d01-handoff-slice.musicxml` | 交棒切片 | PianoSpace 原创 v2.0.0 跨线接力切片谱 |',
  '| `I01` | `S01` | `units/I01/scores/hand-dialogue.musicxml` | 左右对话 | 复用项目内 `courses/piano-starter/units/U05/scores/hand-dialogue.musicxml`（PianoSpace 原创） |',
  '| `I01` | `P01` | `units/I01/scores/play-yankee-doodle-alt.musicxml` | 扬基歌（接力） | 18 世纪美国传统公版民谣，PianoSpace 左右手交替简编 |',
  '| `I01` | `D02` | `units/I01/scores/d02-hold-together-slice.musicxml` | 第 1 拍齐落切片 | PianoSpace 原创 v2.0.0 全音符托底切片谱 |',
  '| `I01` | `S02` | `units/I01/scores/starlight-duet.musicxml` | 星光伴奏 | 复用项目内 `courses/piano-starter/units/U06/scores/starlight-duet.musicxml`（PianoSpace 原创） |',
  '| `I01` | `P02` | `units/I01/scores/play-long-long-ago-duet.musicxml` | 很久以前 | T. H. Bayly（1797–1839，公版），PianoSpace 双手全音符托底简编 |',
  '| `I01` | `D03` | `units/I01/scores/d03-sync-beats13-slice.musicxml` | 第 1、3 拍齐落切片 | PianoSpace 原创 v2.0.0 纵向对齐切片谱 |',
  '| `I01` | `S03` | `units/I01/scores/sync-duet.musicxml` | 同步小步 | PianoSpace 原创双手二分伴奏教学谱 |',
  '| `I01` | `P03` | `units/I01/scores/play-auld-lang-syne-duet.musicxml` | 友谊地久天长 | 苏格兰传统公版民谣，PianoSpace 双手简编 |',
  '| `I01` | `D04A` | `units/I01/scores/d04a-evening-m1-4.musicxml` | 暮色微风（M1–4 切片） | PianoSpace 原创 v2.0.0 切片合手谱（截取自《暮色微风》） |',
  '| `I01` | `D04B` | `units/I01/scores/d04b-evening-m5-8.musicxml` | 暮色微风（M5–8 切片） | PianoSpace 原创 v2.0.0 切片合手谱（截取自《暮色微风》） |',
  '| `I01` | `S04` | `units/I01/scores/evening-calm.musicxml` | 暮色微风 | PianoSpace 原创 8 小节双手完整教学曲 |',
  '| `I02` | `S05` | `units/I02/scores/valley-echo.musicxml` | 山谷回声 | 复用项目内 `courses/piano-starter/units/U08/scores/valley-echo.musicxml`（PianoSpace 原创） |',
  '| `I02` | `P05` | `units/I02/scores/play-beethoven-5th-dyn.musicxml` | 第五交响曲“命运” | L. v. Beethoven（1770–1827，公版），PianoSpace 双手强弱简编 |',
  '| `I02` | `D06` | `units/I02/scores/d06-rest-breath-slice.musicxml` | 句尾齐抬呼吸切片 | PianoSpace 原创 v2.0.0 双手同步休止切片谱 |',
  '| `I02` | `S06` | `units/I02/scores/rising-breeze.musicxml` | 微风渐起 | 复用项目内 `courses/piano-starter/units/U08/scores/rising-breeze.musicxml`（PianoSpace 原创） |',
  '| `I02` | `P06` | `units/I02/scores/play-chopin-prelude-7.musicxml` | 前奏曲 Op.28 No.7 | F. Chopin（1810–1849，公版），PianoSpace C 调呼吸简编 |',
  '| `I02` | `D07` | `units/I02/scores/d07-voicing-slice.musicxml` | 两手差速落键切片 | PianoSpace 原创 v2.0.0 声部分层切片谱 |',
  '| `I02` | `S07` | `units/I02/scores/boat-accompaniment.musicxml` | 轻舟伴歌 | PianoSpace 原创双手声部分层教学谱 |',
  '| `I02` | `P07` | `units/I02/scores/play-wild-rose-balance.musicxml` | 野玫瑰 | F. Schubert（1797–1828，公版），PianoSpace 双手分层简编 |',
  '| `I02` | `S08` | `units/I02/scores/shifting-duet.musicxml` | 跨步二重奏 | PianoSpace 原创移位与八分衔接教学谱 |',
  '| `I02` | `P08` | `units/I02/scores/play-hungarian-dance-5.musicxml` | 匈牙利舞曲第 5 号 | J. Brahms（1833–1897，公版），PianoSpace A 小调双手简编 |',
  '| `I03` | `S09` | `units/I03/scores/dual-track-march.musicxml` | 双轨行进 | PianoSpace 原创复杂节奏双手独立教学谱 |',
  '| `I03` | `P09` | `units/I03/scores/play-carmen-habanera.musicxml` | 卡门·哈巴涅拉 | G. Bizet（1838–1875，公版），PianoSpace 节奏对位简编 |',
  '| `I03` | `S10` | `units/I03/scores/two-voice-canon.musicxml` | 双声部小卡农 | PianoSpace 原创二声部模仿卡农教学谱 |',
  '| `I03` | `P10` | `units/I03/scores/play-bach-two-voice-excerpt.musicxml` | 巴洛克二声部模仿 | PianoSpace 原创巴赫风格二声部教学谱 |',
  '| `I03` | `S11` | `units/I03/scores/between-sea-sky.musicxml` | 山海之间 | PianoSpace 原创宽幅分解与动态拱形教学谱 |',
  '| `I03` | `P11` | `units/I03/scores/play-liebestraum-theme.musicxml` | 爱之梦第 3 号 | F. Liszt（1811–1886，公版），PianoSpace C 调浪漫简编 |',
  '| `I03` | `S12` | `units/I03/scores/anchor-recovery-drill.musicxml` | 安全锚点演练 | PianoSpace 原创 A/B/C 三段锚点起奏教学谱 |',
  '| `I03` | `P12` | `units/I03/scores/play-traumerei-excerpt.musicxml` | 童年情景·梦幻曲 | R. Schumann（1810–1856，公版），PianoSpace C 调抒情 8 小节简编 |',
]);

console.log('Generated courses/piano-integration/ v2.0.0 (3 units, 12 lessons, 5 SVGs, 30 MusicXMLs, 83 exercises).');
