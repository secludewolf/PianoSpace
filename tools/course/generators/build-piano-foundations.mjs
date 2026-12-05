// Reproducible generator for courses/piano-foundations/ (v2.0.0, F01–F02, 2 units, 8 lessons).
// Paradigm G (Sound-First Discovery & Minimal Dual-Track Interleaving): 4–5 stages/lesson, 5–6 visible exercises/lesson.
// 100% v1.0.0 ID preservation (units, lessons, S01–S08, P01–P08, DEMO-F*, EX-F*, REM-F*, CHK-F*).
// 11 SVGs (3 reused + 8 new) + 34 MusicXMLs (15 preserved S/P + 19 new discovery/slice micro-drills),
// 45 visible exercises (31 required + 14 optional) + 4 hidden 0.75x remediations, all within 61-key C2–C7.

import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMusicXml } from '../lib/musicxml-builder.mjs';
import {
  renderFlowOrTableDiagram,
  renderKeyboardDiagram,
  renderTimelineCompareDiagram,
} from '../lib/svg-kit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const STARTER_U00 = path.join(REPO_ROOT, 'courses', 'piano-starter', 'units', 'U00');
const COURSE_DIR = path.join(REPO_ROOT, 'courses', 'piano-foundations');
const F01_DIR = path.join(COURSE_DIR, 'units', 'F01');
const F02_DIR = path.join(COURSE_DIR, 'units', 'F02');

function writeUtf8(filePath, content) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, 'utf8');
}

function writeJson(filePath, data) {
  writeUtf8(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

function writeMd(filePath, lines) {
  writeUtf8(filePath, `${lines.join('\n').trimEnd()}\n`);
}

function block(type, ref) {
  return ['```pianospace', `type: ${type}`, `ref: ${ref}`, '```', ''];
}

function copyStarterAsset(srcRel, destFull) {
  mkdirSync(path.dirname(destFull), { recursive: true });
  copyFileSync(path.join(STARTER_U00, srcRel), destFull);
}

function mkWait(score, title, hand, {
  speed = 0.85,
  maxWrongCount = 2,
  caps = ['practice.wait'],
  extraRules = {},
  otherHand = true,
} = {}) {
  return {
    score,
    title,
    mode: 'wait',
    hand,
    speed,
    layout: 'combined',
    sounds: { otherHand, demo: false, metronome: false },
    requiredCapabilities: caps,
    passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount, ...extraRules },
  };
}

function mkRhythm(score, title, hand, {
  speed = 0.9,
  difficulty = 'relaxed',
  caps = ['practice.rhythm'],
  passRules = { requireComplete: true, maxMissed: 1, maxExtra: 2 },
  otherHand = true,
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
    sounds: { otherHand, demo: false, metronome: true },
    requiredCapabilities: caps,
    passRules,
  };
  if (remediationRef) ex.remediationRef = remediationRef;
  return ex;
}

// ============================================================================
// 1. course.json (v2.0.0)
// ============================================================================
writeJson(path.join(COURSE_DIR, 'course.json'), {
  formatVersion: 1,
  courseId: 'piano-foundations',
  contentVersion: '2.0.0',
  title: '通识基础：键盘认知、科学练琴与实用乐理',
  summary: '琴间 v2 技能树共同入口与实用乐理底座（v2.0.0 声音先行讲练穿插版：F01 入门 ＋ F02 基础，共 2 单元 8 节微课、45 项递增练习）。F01 采用极简动作双轨穿插，F02 采用「先弹听对比 → 揭晓规律 → 经典小曲印证」声音先行法，分层必做与推荐可选，帮助零基础成人轻松打牢键盘直觉与乐理地图。',
  isTestCourse: false,
  track: 'foundations',
  order: 10,
  units: ['F01', 'F02'],
});

// ============================================================================
// 2. Unit F01: 7 SVGs (3 reused + 4 new) + 17 MusicXMLs (7 S/P + 10 micro)
// ============================================================================
copyStarterAsset('media/posture-hand.svg', path.join(F01_DIR, 'media/posture-hand.svg'));
copyStarterAsset('media/keyboard-c4.svg', path.join(F01_DIR, 'media/keyboard-c4.svg'));
copyStarterAsset('media/finger-numbers.svg', path.join(F01_DIR, 'media/finger-numbers.svg'));

writeUtf8(path.join(F01_DIR, 'media/keyboard-61-overview.svg'), renderKeyboardDiagram({
  ariaLabel: '61 键电钢琴 C2 到 C7 五个八度全景与高低音方向示意图',
  title: '61 键全景（C2–C7）：左低右高，中央 C（C4）就在键盘正中',
  subtitle: '共 5 个完整八度（36 颗白键 ＋ 25 颗黑键）；76/88 键琴同样以中央 C4 为原点向外延伸',
  startNote: 'C2',
  endNote: 'C7',
  highlights: [
    { note: 'C2', tone: 'lh', soft: true, label: 'C2' },
    { note: 'C3', tone: 'lh', soft: true, label: 'C3' },
    { note: 'C4', tone: 'blue', label: 'C4' },
    { note: 'C5', tone: 'rh', soft: true, label: 'C5' },
    { note: 'C6', tone: 'rh', soft: true, label: 'C6' },
    { note: 'C7', tone: 'rh', soft: true, label: 'C7' },
  ],
  brackets: [
    { from: 'C2', to: 'B3', label: '← 左手低音区（声音深沉厚实）', tone: 'lh', position: 'top' },
    { from: 'C4', to: 'C7', label: '右手中高音区（声音清亮歌唱） →', tone: 'rh', position: 'top' },
  ],
  footer: '定位口诀：从左往右数第 3 组「2 黑键」紧挨左侧的白键，就是中央 C（C4）。',
}));

writeUtf8(path.join(F01_DIR, 'media/white-keys-c-to-b.svg'), renderKeyboardDiagram({
  ariaLabel: '用 2 黑键区和 3 黑键区秒认 C 到 B 七个白键与唱名示意图',
  title: '用黑键分组秒认 7 个白键：2 黑键区（C–D–E）＋ 3 黑键区（F–G–A–B）',
  subtitle: '永远不要从 C 往右一颗颗数，直接借黑键形状一眼定位目标白键',
  startNote: 'C4',
  endNote: 'C5',
  highlights: [
    { note: 'C4', tone: 'blue', label: 'C', sublabel: 'Do' },
    { note: 'D4', tone: 'blue', soft: true, label: 'D', sublabel: 'Re' },
    { note: 'E4', tone: 'blue', soft: true, label: 'E', sublabel: 'Mi' },
    { note: 'F4', tone: 'lh', label: 'F', sublabel: 'Fa' },
    { note: 'G4', tone: 'lh', soft: true, label: 'G', sublabel: 'Sol' },
    { note: 'A4', tone: 'lh', soft: true, label: 'A', sublabel: 'La' },
    { note: 'B4', tone: 'lh', soft: true, label: 'B', sublabel: 'Si' },
    { note: 'C5', tone: 'rh', soft: true, label: 'C5', sublabel: '高八度' },
  ],
  brackets: [
    { from: 'C#4', to: 'D#4', label: '2 黑键三剑客：C · D · E', tone: 'blue', position: 'top' },
    { from: 'F#4', to: 'A#4', label: '3 黑键四兄弟：F · G · A · B', tone: 'lh', position: 'top' },
  ],
  footer: '速记锚点：2 黑键左=C、夹心=D、右=E；3 黑键最左=F、最右=B，中间两颗就是 G 与 A。',
}));

writeUtf8(path.join(F01_DIR, 'media/touch-velocity.svg'), renderTimelineCompareDiagram({
  ariaLabel: '下键速度与轻重触键力度 p mf f 关系对比示意图',
  title: '决定音量强弱的是「下键速度」，不是拧音量旋钮或硬砸琴键',
  subtitle: '总音量固定在中等舒适位置后，仅靠控制指尖按下琴键的速度即可弹出丰富强弱层次',
  mode: 'bars',
  guides: [
    { value: 82, label: '强音 f' },
    { value: 58, label: '中强 mf' },
    { value: 34, label: '轻音 p' },
  ],
  bars: [
    { label: 'p（弱 / 轻弹）', sublabel: '指尖贴键 · 缓慢送下', value: 34, valueLabel: '慢速下键', tone: 'blue', soft: true },
    { label: 'mf（中强 / 歌唱）', sublabel: '自然落键 · 均匀清晰', value: 58, valueLabel: '自然速度', tone: 'lh' },
    { label: 'f（强 / 饱满）', sublabel: '借臂重量 · 果断加速', value: 84, valueLabel: '快速下键', tone: 'rh' },
  ],
  footer: '安全提示：无论 p 还是 f，手指第一关节都要自然站立不塌陷，手腕松软不耸肩砸琴。',
}));

writeUtf8(path.join(F01_DIR, 'media/practice-loop-4step.svg'), renderFlowOrTableDiagram({
  ariaLabel: '高效练琴四步微循环流程图',
  title: '每天 10 分钟就有进步：可复用终身的「科学练琴 4 步微循环」',
  subtitle: '告别“一上来开原速从头冲到尾、错一个音就重来”的低效硬练习惯',
  mode: 'steps',
  steps: [
    { title: '听示范', desc: '先用耳朵听 1 遍\n建立旋律轮廓\n与稳健拍感预期', tone: 'blue' },
    { title: '等我弹', desc: '关掉时间压力\n零错音找准键位\n与 1–5 指分工', tone: 'rh' },
    { title: '0.75× 慢跟拍', desc: '宁慢勿断站稳拍子\n遇到卡顿处\n只练局部 2 小节', tone: 'rh' },
    { title: '原速＋复盘', desc: '完整弹一遍\n花 10 秒检查\n肩腕是否放松', tone: 'lh' },
  ],
  loopLabel: '哪里卡壳就退回 0.75× 分段循环',
  footer: '原则：慢速零卡顿弹顺 3 遍，比原速磕磕绊绊弹 20 遍进步快得多。',
}));

// F01 Preserved Scores (S01–S04, P01–P03)
copyStarterAsset('scores/c4-knock.musicxml', path.join(F01_DIR, 'scores/c4-knock.musicxml'));
copyStarterAsset('scores/soft-loud-qa.musicxml', path.join(F01_DIR, 'scores/soft-loud-qa.musicxml'));

writeUtf8(path.join(F01_DIR, 'scores/play-jingle-c4.musicxml'), buildMusicXml({
  title: '铃儿响叮当（中央 C 节奏版）',
  composer: 'J. L. Pierpont（公版旋律，PianoSpace 零基础单音节奏改编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 84,
  measures: [
    { rh: 'C4:q(1) C4:q C4:h' },
    { rh: 'C4:q C4:q C4:h' },
    { rh: 'C4:q C4:q C4:q C4:q' },
    { rh: 'C4:w' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/white-key-treasure.musicxml'), buildMusicXml({
  title: '白键寻宝图',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  measures: [
    { rh: 'C4:h(1) D4:h(2)' },
    { rh: 'E4:h(3) C4:h(1)' },
    { rh: 'F4:h(1) B4:h(4)' },
    { rh: 'G4:h(2) A4:h(3)' },
    { rh: 'D4:h(1) F4:h(3)' },
    { rh: 'G4:h(2) C5:h(5)' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/play-london-bridge.musicxml'), buildMusicXml({
  title: '伦敦桥（London Bridge）',
  composer: '英国传统民谣（公版旋律，PianoSpace 自主简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'G4:q(4) A4:q(5) G4:q(4) F4:q(3)' },
    { rh: 'E4:q(2) F4:q(3) G4:h(4)' },
    { rh: 'D4:q(1) E4:q(2) F4:h(3)' },
    { rh: 'E4:q(2) F4:q(3) G4:h(4)' },
    { rh: 'G4:q(4) A4:q(5) G4:q(4) F4:q(3)' },
    { rh: 'E4:q(2) F4:q(3) G4:h(4)' },
    { rh: 'D4:h(2) G4:h(5)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/play-frere-jacques-dyn.musicxml'), buildMusicXml({
  title: '两只老虎（强弱回声片段）',
  composer: '法国传统民谣（公版旋律，PianoSpace 轻重回声简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  auditCapabilities: ['practice.dynamics'],
  measures: [
    { dynamics: 'f', rh: 'C4:q(1) D4:q(2) E4:q(3) C4:q(1)' },
    { rh: 'C4:q D4:q E4:q C4:q' },
    { dynamics: 'p', rh: 'E4:q(3) F4:q(4) G4:h(5)' },
    { rh: 'E4:q F4:q G4:h' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/morning-stroll.musicxml'), buildMusicXml({
  title: '晨光漫步',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:h(3)' },
    { rh: 'D4:q E4:q F4:h(4)' },
    { rh: 'G4:q(5) F4:q E4:q D4:q' },
    { rh: 'E4:h D4:h' },
    { rh: 'C4:q D4:q E4:h' },
    { rh: 'F4:q E4:q D4:h' },
    { rh: 'E4:q D4:q C4:q D4:q' },
    { rh: 'C4:w' },
  ],
}));

// F01 New v2.0.0 Micro-Drills (10 scores)
writeUtf8(path.join(F01_DIR, 'scores/w01a-find-c3-c4-c5.musicxml'), buildMusicXml({
  title: '探索：从低到高找全部 C（C3 / C4 / C5）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  staves: 2,
  measures: [
    { lh: 'C3:h(5) C3:h(5)' },
    { rh: 'C4:h(1) C4:h(1)' },
    { rh: 'C5:h(5) C4:h(1)' },
    { lh: 'C3:h(5) R:h', rh: 'R:h C4:h(1)' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/d01-c4-steady-pulse.musicxml'), buildMusicXml({
  title: '巩固：中央 C（C4）慢速稳拍敲击',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:q(1) C4:q C4:q C4:q' },
    { rh: 'C4:h C4:h' },
    { rh: 'C4:q C4:q C4:h' },
    { rh: 'C4:w' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/w02a-two-black-cde.musicxml'), buildMusicXml({
  title: '探索：2 黑键组秒认 C / D / E',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  measures: [
    { rh: 'C4:h(1) D4:h(2)' },
    { rh: 'E4:h(3) D4:h(2)' },
    { rh: 'C4:h(1) E4:h(3)' },
    { rh: 'D4:h(2) C4:h(1)' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/w02b-three-black-fgab.musicxml'), buildMusicXml({
  title: '探索：3 黑键组秒认 F / G / A / B',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  measures: [
    { rh: 'F4:h(1) B4:h(4)' },
    { rh: 'G4:h(2) A4:h(3)' },
    { rh: 'B4:h(4) F4:h(1)' },
    { rh: 'A4:h(3) G4:h(2)' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/d02-cross-group-white-keys.musicxml'), buildMusicXml({
  title: '巩固：跨黑键组秒认 7 白键',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  measures: [
    { rh: 'D4:h(1) F4:h(3)' },
    { rh: 'B4:h(5) E4:h(2)' },
    { rh: 'G4:h(3) A4:h(4)' },
    { rh: 'F4:h(2) C5:h(5)' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/w03a-rh-fingers-1to5.musicxml'), buildMusicXml({
  title: '探索：右手 1–5 指编号找键（C4–G4）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) F4:q(4)' },
    { rh: 'G4:h(5) E4:h(3)' },
    { rh: 'G4:q(5) F4:q(4) E4:q(3) D4:q(2)' },
    { rh: 'C4:h(1) G4:h(5)' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/w03b-lh-fingers-5to1.musicxml'), buildMusicXml({
  title: '探索：左手 5–1 指镜像编号找键（C3–G3）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { lh: 'C3:q(5) D3:q(4) E3:q(3) F3:q(2)' },
    { lh: 'G3:h(1) E3:h(3)' },
    { lh: 'G3:q(1) F3:q(2) E3:q(3) D3:q(4)' },
    { lh: 'C3:h(5) G3:h(1)' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/d03-touch-velocity-pf.musicxml'), buildMusicXml({
  title: '巩固：单音下键速度控制轻重（p vs f）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  auditCapabilities: ['practice.dynamics'],
  measures: [
    { dynamics: 'p', rh: 'C4:q(1) C4:q C4:q C4:q' },
    { rh: 'C4:q C4:q C4:h' },
    { dynamics: 'f', rh: 'C4:q(1) C4:q C4:q C4:q' },
    { rh: 'C4:q C4:q C4:h' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/w04a-morning-stroll-a.musicxml'), buildMusicXml({
  title: '切片：《晨光漫步》前半段（M1–M4）',
  composer: 'PianoSpace v2 切片微练',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:h(3)' },
    { rh: 'D4:q E4:q F4:h(4)' },
    { rh: 'G4:q(5) F4:q E4:q D4:q' },
    { rh: 'E4:h D4:h' },
  ],
}));

writeUtf8(path.join(F01_DIR, 'scores/d04-morning-stroll-b.musicxml'), buildMusicXml({
  title: '切片：《晨光漫步》后半段（M5–M8）',
  composer: 'PianoSpace v2 切片微练',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:h(3)' },
    { rh: 'F4:q(4) E4:q(3) D4:h(2)' },
    { rh: 'E4:q(3) D4:q(2) C4:q(1) D4:q(2)' },
    { rh: 'C4:w(1)' },
  ],
}));

// F01 unit.json (v2.0.0)
writeJson(path.join(F01_DIR, 'unit.json'), {
  unitId: 'F01',
  level: 'Lv.1',
  stage: 'Lv.1 · 共同入门',
  title: '通识 · 入门：认识 61 键琴与科学练琴',
  goals: [
    '完成电钢琴开机准备与自然无痛坐姿手型，借助黑键分组 1 秒认全 7 个白键',
    '掌握左右手 1–5 指镜像编号、触键速度控制强弱（p / f）及可复用终身的四步练琴循环',
  ],
  prerequisites: [],
  nextUnits: ['piano-reading:R01', 'piano-rhythm:B01', 'piano-technique:T01'],
  scores: {
    S01: { file: 'scores/c4-knock.musicxml', title: '中央 C 敲门声' },
    P01: { file: 'scores/play-jingle-c4.musicxml', title: '铃儿响叮当（中央 C 节奏版）' },
    W01A: { file: 'scores/w01a-find-c3-c4-c5.musicxml', title: '探索：找准 C3 / C4 / C5' },
    D01: { file: 'scores/d01-c4-steady-pulse.musicxml', title: '巩固：中央 C 慢速稳拍' },
    S02: { file: 'scores/white-key-treasure.musicxml', title: '白键寻宝图' },
    P02: { file: 'scores/play-london-bridge.musicxml', title: '伦敦桥（London Bridge）' },
    W02A: { file: 'scores/w02a-two-black-cde.musicxml', title: '探索：2 黑键组 C/D/E' },
    W02B: { file: 'scores/w02b-three-black-fgab.musicxml', title: '探索：3 黑键组 F/G/A/B' },
    D02: { file: 'scores/d02-cross-group-white-keys.musicxml', title: '巩固：跨组秒认白键' },
    S03: { file: 'scores/soft-loud-qa.musicxml', title: '轻重问答' },
    P03: { file: 'scores/play-frere-jacques-dyn.musicxml', title: '两只老虎（强弱回声片段）' },
    W03A: { file: 'scores/w03a-rh-fingers-1to5.musicxml', title: '探索：右手 1–5 指找键' },
    W03B: { file: 'scores/w03b-lh-fingers-5to1.musicxml', title: '探索：左手 5–1 指镜像找键' },
    D03: { file: 'scores/d03-touch-velocity-pf.musicxml', title: '巩固：单音轻重速度对比（p / f）' },
    S04: { file: 'scores/morning-stroll.musicxml', title: '晨光漫步' },
    W04A: { file: 'scores/w04a-morning-stroll-a.musicxml', title: '切片：《晨光漫步》前半段（M1–M4）' },
    D04: { file: 'scores/d04-morning-stroll-b.musicxml', title: '切片：《晨光漫步》后半段（M5–M8）' },
  },
  lessons: [
    {
      lessonId: 'L01',
      title: '第 1 课：认识 61 键琴、正确坐姿与找到中央 C',
      file: 'L01.md',
      requiredSteps: ['EX-F01-L01-D1', 'EX-F01-01', 'EX-F01-L01-PW', 'EX-F01-P01', 'CHK-F01-01'],
    },
    {
      lessonId: 'L02',
      title: '第 2 课：看黑键分组秒认 7 个白键（C–B）',
      file: 'L02.md',
      requiredSteps: ['EX-F01-L02-D1', 'EX-F01-02', 'EX-F01-P02', 'CHK-F01-02'],
    },
    {
      lessonId: 'L03',
      title: '第 3 课：左右手 1–5 指编号与触键力度控制',
      file: 'L03.md',
      requiredSteps: ['EX-F01-L03-D1', 'EX-F01-03', 'EX-F01-P03', 'CHK-F01-03'],
    },
    {
      lessonId: 'L04',
      title: '第 4 课：科学练琴四步法与启程小曲《晨光漫步》',
      file: 'L04.md',
      requiredSteps: ['EX-F01-L04-D1', 'EX-F01-04', 'EX-F01-05', 'CHK-F01-04'],
    },
  ],
  demos: {
    'DEMO-F01-01': { score: 'S01', title: '示范：中央 C 敲门声', speed: 0.8 },
    'DEMO-F01-P01': { score: 'P01', title: '示范：《铃儿响叮当》中央 C 节奏片段', speed: 0.9 },
    'DEMO-F01-02': { score: 'S02', title: '示范：白键寻宝图', speed: 0.8 },
    'DEMO-F01-P02': { score: 'P02', title: '示范：《伦敦桥》完整右手旋律', speed: 0.85 },
    'DEMO-F01-03': { score: 'S03', title: '示范：轻重问答（p → f）', speed: 0.85 },
    'DEMO-F01-P03': { score: 'P03', title: '示范：《两只老虎》山谷强弱回声', speed: 0.85 },
    'DEMO-F01-04': { score: 'S04', title: '示范：《晨光漫步》8 小节完整版', speed: 0.9 },
  },
  exercises: {
    // L01 (5 visible)
    'EX-F01-L01-W1': mkWait('W01A', '探索热身：从低到高找全 C3 / C4 / C5', 'both', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F01-L01-D1': mkRhythm('D01', '稳拍巩固：中央 C（C4）慢速匀速敲击', 'R', { speed: 0.85 }),
    'EX-F01-01': mkWait('S01', '等我弹：1 秒找准中央 C（C4）', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F01-L01-PW': mkWait('P01', '慢速找拍：《铃儿响叮当》C4 等我弹预热', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F01-P01': mkRhythm('P01', '末尾演奏：用中央 C 弹出《铃儿响叮当》经典节奏', 'R', { speed: 0.9 }),

    // L02 (5 visible)
    'EX-F01-L02-W1': mkWait('W02A', '探索热身：2 黑键组定位 C / D / E', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F01-L02-W2': mkWait('W02B', '探索热身：3 黑键组定位 F / G / A / B', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F01-L02-D1': mkWait('D02', '规律巩固：跨黑键组直接定位 7 白键', 'R', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F01-02': mkWait('S02', '等我弹：看黑键跨组定位 C4–C5 白键', 'R', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F01-P02': mkWait('P02', '末尾演奏：右手完整弹奏《伦敦桥》', 'R', { speed: 0.85, maxWrongCount: 2 }),

    // L03 (6 visible)
    'EX-F01-L03-W1': mkWait('W03A', '指法热身：右手 1–5 指编号找键（C4–G4）', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F01-L03-W2': mkWait('W03B', '镜像热身：左手 5–1 指编号找键（C3–G3）', 'L', { speed: 0.85, maxWrongCount: 1, otherHand: false }),
    'EX-F01-L03-D1': mkWait('D03', '力度巩固：单音下键速度拉出 p / f 对比', 'R', {
      speed: 0.85,
      maxWrongCount: 1,
      caps: ['practice.wait', 'practice.dynamics'],
      extraRules: { maxDynamicErrors: 2, minDynamicContrast: 12 },
    }),
    'EX-F01-03': mkWait('S03', '等我弹＋力度：轻重问答（p / f 对比）', 'R', {
      speed: 0.85,
      maxWrongCount: 1,
      caps: ['practice.wait', 'practice.dynamics'],
      extraRules: { maxDynamicErrors: 1, minDynamicContrast: 12 },
    }),
    'EX-F01-P03': mkWait('P03', '末尾演奏：《两只老虎》山谷强弱回声', 'R', {
      speed: 0.85,
      maxWrongCount: 2,
      caps: ['practice.wait', 'practice.dynamics'],
      extraRules: { maxDynamicErrors: 2, minDynamicContrast: 12 },
    }),
    'EX-F01-L03-C1': mkRhythm('P03', '回声跟拍挑战：《两只老虎》稳拍强弱演出', 'R', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.dynamics'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, maxDynamicErrors: 2, minDynamicContrast: 12 },
    }),

    // L04 (5 visible + 1 REM)
    'EX-F01-L04-W1': mkWait('W04A', '分段热身：《晨光漫步》前半段（M1–M4）找键', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F01-L04-D1': mkWait('D04', '分段巩固：《晨光漫步》后半段（M5–M8）找键', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F01-04': mkWait('S04', '第一步（等我弹）：零错音熟悉《晨光漫步》键位', 'R', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F01-05': mkRhythm('S04', '第二步（稳拍演奏）：跟节拍器完整弹奏《晨光漫步》', 'R', {
      speed: 0.9,
      remediationRef: 'REM-F01-05',
    }),
    'REM-F01-05': mkRhythm('S04', '慢速补练（0.75×）：稳拍弹奏《晨光漫步》', 'R', { speed: 0.75 }),
    'EX-F01-L04-C1': mkRhythm('S04', '轻快毕业挑战（1.0×）：原速流畅《晨光漫步》', 'R', {
      speed: 1.0,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 1 },
    }),
  },
  selfChecks: {
    'CHK-F01-01': {
      title: '开机音色与坐姿放松自查',
      prompt: '是否已切换到标准原声钢琴音色，身体对准中央 C，双肩下沉、前臂与琴键平齐且手腕没有紧绷感？',
    },
    'CHK-F01-02': {
      title: '脱离数键视觉定位自查',
      prompt: '看到 D、F、B 时，能否直接借 2 黑键或 3 黑键的位置一眼找到，而不需要从 C 开始一颗颗向右数？',
    },
    'CHK-F01-03': {
      title: '触键发力与折指自查',
      prompt: '弹奏强音 f 时是否靠加快下键速度而非耸肩砸琴，且轻弹强弹时指尖第一关节都保持自然站立？',
    },
    'CHK-F01-04': {
      title: '四步练琴循环与结业复盘',
      prompt: '本课是否体验了「听示范 → 等我弹 → 慢速/原速跟拍」的节奏，弹完 8 小节后手腕和肩膀依然轻松？',
    },
  },
});

// F01 Lessons (L01–L04, Paradigm G 4–5 Interleaved Stages)
writeMd(path.join(F01_DIR, 'L01.md'), [
  '# 第 1 课：认识 61 键琴、正确坐姿与找到中央 C',
  '',
  '## 阶段 1 · 开机准备、坐姿与探索全部 C',
  '',
  '先做好开机 3 步：选标准原声钢琴音色、关掉伴奏与夸张混响、总音量调到中等舒适位置。正对键盘中央坐前半凳，双肩下沉、手像轻握小球（**酸痛即停**）。61 键左低右高，黑键按「2 颗、3 颗」循环，每组 **2 黑键紧挨左侧的白键都是 C**，从左数第 3 组就是 **中央 C（`C4`）**。',
  '',
  '![61 键电钢琴 C2 到 C7 全景与高低音分区](media/keyboard-61-overview.svg)',
  '',
  '先动手找找低音 `C3`、中央 `C4` 与高音 `C5`，亲耳听听左低右高的音色变化：',
  '',
  ...block('exercise', 'EX-F01-L01-W1'),
  '## 阶段 2 · 巩固手型与中央 C 稳拍敲击',
  '',
  '对照坐姿与局部定位图，保持第一关节自然站立、手腕平齐，跟着节拍器在 `C4` 上稳稳敲出 4 小节均匀拍点：',
  '',
  '![正确坐姿与自然圆拱手型示意](media/posture-hand.svg)',
  '',
  '![通过 2 黑键分组定位中央 C（C4）](media/keyboard-c4.svg)',
  '',
  ...block('exercise', 'EX-F01-L01-D1'),
  '## 阶段 3 · 过渡短练：《中央 C 敲门声》',
  '',
  '先听示范，再用等我弹模式从容敲准中央 C 的长短音组合：',
  '',
  ...block('demo', 'DEMO-F01-01'),
  ...block('exercise', 'EX-F01-01'),
  '## 阶段 4 · 课末首曲：《铃儿响叮当》节奏片段',
  '',
  '只用 **中央 C 一颗键**，就能还原《铃儿响叮当》副歌经典节奏！先等我弹顺一遍拍型，再跟着节拍器开心演完并完成体态自查：',
  '',
  ...block('demo', 'DEMO-F01-P01'),
  ...block('exercise', 'EX-F01-L01-PW'),
  ...block('exercise', 'EX-F01-P01'),
  ...block('self-check', 'CHK-F01-01'),
]);

writeMd(path.join(F01_DIR, 'L02.md'), [
  '# 第 2 课：看黑键分组秒认 7 个白键（C–B）',
  '',
  '## 阶段 1 · 分组直觉探索：2 黑键与 3 黑键地标',
  '',
  '告别从 C 往右一颗颗数白键！直接用黑键把 7 个白键拆成两组：**2 黑键三剑客（`C–D–E`）**与 **3 黑键四兄弟（`F–G–A–B`）**。先看图，再分两项微练把两组地标分别点亮：',
  '',
  '![用 2 黑键区和 3 黑键区秒认 7 个白键与唱名](media/white-keys-c-to-b.svg)',
  '',
  ...block('exercise', 'EX-F01-L02-W1'),
  ...block('exercise', 'EX-F01-L02-W2'),
  '## 阶段 2 · 跨黑键组秒认巩固',
  '',
  '记住最关键的两枚锚点：夹在 2 黑键中间的是 `D`，3 黑键最左是 `F`、最右是 `B`。直接跨组找键，不准从 C 偷数：',
  '',
  ...block('exercise', 'EX-F01-L02-D1'),
  '## 阶段 3 · 过渡短练：《白键寻宝图》',
  '',
  '6 小节宽裕二分音符覆盖 `C4–C5` 完整八度，听完示范后用等我弹逐个命中：',
  '',
  ...block('demo', 'DEMO-F01-02'),
  ...block('exercise', 'EX-F01-02'),
  '## 阶段 4 · 课末经典：《伦敦桥》完整旋律',
  '',
  '《伦敦桥》横跨 2 黑键区 `D/E` 与 3 黑键区 `F/G/A`，最后轻轻落回 `C4`。先听示范再从容弹完，并勾选脱离数键自查：',
  '',
  ...block('demo', 'DEMO-F01-P02'),
  ...block('exercise', 'EX-F01-P02'),
  ...block('self-check', 'CHK-F01-02'),
]);

writeMd(path.join(F01_DIR, 'L03.md'), [
  '# 第 3 课：左右手 1–5 指编号与触键力度控制',
  '',
  '## 阶段 1 · 双轨热身一：左右手镜像 1–5 指编号',
  '',
  '两只手的大拇指永远是 **1 指**，向外依次 `2、3、4、5` 指，谱面小数字代表指法而非音名。先分别用右手 `1–5` 与左手 `5–1` 跑一遍 C 五指位，建立镜像反射：',
  '',
  '![左右手镜像 1 到 5 指法编号示意](media/finger-numbers.svg)',
  '',
  ...block('exercise', 'EX-F01-L03-W1'),
  ...block('exercise', 'EX-F01-L03-W2'),
  '## 阶段 2 · 双轨巩固二：下键速度控制轻（p）与强（f）',
  '',
  '总音量固定后，真正决定强弱的是**下键速度**：贴键慢按得轻柔 `p`，借手臂重量果断加速得饱满 `f`（不耸肩砸琴）。先在中央 C 一颗键上专心拉出 `p` 与 `f` 的清晰反差：',
  '',
  '![下键速度决定 p mf f 声音强弱对比](media/touch-velocity.svg)',
  '',
  ...block('exercise', 'EX-F01-L03-D1'),
  '## 阶段 3 · 过渡短练：《轻重问答》',
  '',
  '把刚刚练会的 `p / f` 触键放进 `C4–E4` 短句对话，让系统真实检测你的强弱对比差：',
  '',
  ...block('demo', 'DEMO-F01-03'),
  ...block('exercise', 'EX-F01-03'),
  '## 阶段 4 · 课末经典：《两只老虎》山谷强弱回声',
  '',
  '前 2 小节用饱满的 `f` 唱出主题，后 2 小节瞬间收轻成柔和的 `p` 营造山谷回声！弹完后检查第一关节与肩腕放松：',
  '',
  ...block('demo', 'DEMO-F01-P03'),
  ...block('exercise', 'EX-F01-P03'),
  ...block('self-check', 'CHK-F01-03'),
  '## 阶段 5 · 跟拍强弱回声挑战（推荐可选）',
  '',
  '等我弹已经轻松拉开强弱差后，试着打开节拍器一边稳拍一边做出清晰的山谷回声：',
  '',
  ...block('exercise', 'EX-F01-L03-C1'),
]);

writeMd(path.join(F01_DIR, 'L04.md'), [
  '# 第 4 课：科学练琴四步法与启程小曲《晨光漫步》',
  '',
  '## 阶段 1 · 拆解第一步：先切前半段（M1–M4）',
  '',
  '告别“一上来原速从头硬冲、错一音就重来”的低效习惯！每天 10 分钟按「① 听示范 → ② 分段等我弹 → ③ 慢速稳拍 → ④ 原速＋复盘」循环，进步快一倍：',
  '',
  '![每天 10 分钟科学练琴四步微循环](media/practice-loop-4step.svg)',
  '',
  '先亲手体验把 8 小节《晨光漫步》拆成两半：只练前半段 M1–M4 找准 `C4–G4` 五指位：',
  '',
  ...block('exercise', 'EX-F01-L04-W1'),
  '## 阶段 2 · 拆解第二步：攻克后半段（M5–M8）',
  '',
  '紧接着只练后半段 M5–M8，感受短切片零负担一次弹顺的轻松感：',
  '',
  ...block('exercise', 'EX-F01-L04-D1'),
  '## 阶段 3 · 全曲串联：听示范 ＋ 8 小节等我弹',
  '',
  '两段都已熟透，听一遍完整示范，然后把全部 8 小节在等我弹里无缝串起来：',
  '',
  ...block('demo', 'DEMO-F01-04'),
  ...block('exercise', 'EX-F01-04'),
  '## 阶段 4 · F01 结业演出：跟拍完整《晨光漫步》',
  '',
  '打开节拍器一气呵成弹完 8 小节（若稍赶随时用 `0.75×` 补练稳拍），完成后勾选结业复盘，即可并行解锁 `R01 / B01 / T01`：',
  '',
  ...block('exercise', 'EX-F01-05'),
  ...block('self-check', 'CHK-F01-04'),
  '## 阶段 5 · 原速轻快毕业挑战（推荐可选）',
  '',
  '用 `1.0×` 原速再潇洒弹一遍《晨光漫步》，给 `F01` 画上明亮的句号：',
  '',
  ...block('exercise', 'EX-F01-L04-C1'),
]);

// ============================================================================
// 3. Unit F02: 4 New SVGs + 17 MusicXMLs (8 S/P + 9 discovery/slice)
// ============================================================================
writeUtf8(path.join(F02_DIR, 'media/half-whole-steps.svg'), renderKeyboardDiagram({
  ariaLabel: '键盘上全音半音与升降号以及 E-F 天然白键半音示意图',
  title: '键盘距离一眼懂：紧邻两键是「半音」，中间隔 1 颗键是「全音」',
  subtitle: '升号 ♯ = 往右挪 1 个半音；降号 ♭ = 往左挪 1 个半音；注意 E–F 与 B–C 之间没有黑键',
  startNote: 'C4',
  endNote: 'C5',
  highlights: [
    { note: 'C4', tone: 'blue', label: 'C' },
    { note: 'C#4', tone: 'rh', label: 'C♯' },
    { note: 'D4', tone: 'muted', soft: true, label: 'D' },
    { note: 'E4', tone: 'red', label: 'E', sublabel: '天然' },
    { note: 'F4', tone: 'red', label: 'F', sublabel: '半音' },
    { note: 'G4', tone: 'lh', label: 'G' },
    { note: 'A4', tone: 'lh', label: 'A' },
    { note: 'B4', tone: 'red', soft: true, label: 'B' },
    { note: 'C5', tone: 'red', soft: true, label: 'C' },
  ],
  arrows: [
    { from: 'C4', to: 'C#4', label: '半音(C→C♯)', tone: 'rh', curve: 'up' },
    { from: 'E4', to: 'F4', label: '白键半音', tone: 'red', curve: 'up' },
    { from: 'G4', to: 'A4', label: '全音(隔G♯)', tone: 'lh', curve: 'up' },
    { from: 'B4', to: 'C5', label: '白键半音', tone: 'red', curve: 'down' },
  ],
  legend: [
    { tone: 'rh', label: '黑白半音' },
    { tone: 'red', label: 'E–F / B–C 天然白键半音' },
    { tone: 'lh', label: '隔 1 键全音' },
  ],
  footer: '同音异名小秘密：C 往右半音是 C♯，D 往左半音是 D♭，它们按的是同一颗黑键！',
}));

writeUtf8(path.join(F02_DIR, 'media/major-minor-keys.svg'), renderFlowOrTableDiagram({
  ariaLabel: 'C 大调 G 大调 F 大调与 A 小调调号逻辑和情绪色彩对照表',
  title: '不死背调号：大调「全全半-全全全半」自然推出 1♯（G 调）与 1♭（F 调）',
  subtitle: '对照各调音阶组成音，感受大调明亮开朗与小调柔和抒情的色彩差异',
  mode: 'table',
  columns: [
    { label: '调名与色彩', weight: 1.35 },
    { label: '谱头调号', weight: 0.95 },
    { label: '7 个音阶组成音', weight: 1.65 },
    { label: '为什么要变音？', weight: 1.75 },
  ],
  rows: [
    ['C 大调 · 明亮阳光', { text: '0 升降', tone: 'blue', pill: true }, 'C  D  E  F  G  A  B', '纯白键天然符合规律'],
    ['G 大调 · 温暖清亮', { text: '1♯（F♯）', tone: 'rh', pill: true }, 'G  A  B  C  D  E  F♯', '第 7 音需全音 → F 升 F♯'],
    ['F 大调 · 宽广柔和', { text: '1♭（B♭）', tone: 'lh', pill: true }, 'F  G  A  B♭  C  D  E', '第 4 音需半音 → B 降 B♭'],
    ['A 小调 · 抒情微忧', { text: '0 升降', tone: 'muted', pill: true }, 'A  B  C  D  E  F  G', '开头小三度，色彩柔和'],
  ],
  footer: '读谱铁律：谱头写 1♯（G 大调）时，全曲任何八度的 F 都要弹黑键 F♯（除非出现还原号 ♮）。',
}));

writeUtf8(path.join(F02_DIR, 'media/chord-functions-map.svg'), renderFlowOrTableDiagram({
  ariaLabel: '三和弦功能流向图：主 I 下属 IV 属 V 与小调 vi',
  title: '听懂和声故事线：I（回家）→ IV（出发）→ V（期待）→ vi（抒情）',
  subtitle: '在白键上「隔一颗叠三音」即得三和弦（如 C–E–G）；四个核心和弦就能撑起无数名曲',
  mode: 'form',
  sections: [
    { badge: 'I 级 · C', title: '主和弦（家）', desc: 'C – E – G\n稳定、落地、\n一切从家出发', tone: 'blue', weight: 1 },
    { badge: 'IV 级 · F', title: '下属（舒展）', desc: 'F – A – C\n视野打开、\n温暖向外推进', tone: 'lh', weight: 1 },
    { badge: 'V 级 · G', title: '属和弦（期待）', desc: 'G – B – D\n悬在半空、\n强烈想回 C 级', tone: 'rh', weight: 1 },
    { badge: 'vi 级 · Am', title: '小三和弦（抒情）', desc: 'A – C – E\n柔软带点故事感\n流行金曲灵魂', tone: 'muted', weight: 1.05, arrowToNext: false },
  ],
  footer: '黄金解决：听听 V（G）回到 I（C）时的“终于落地”感，这就是流行万能四和弦与古典卡农的共同密码。',
}));

writeUtf8(path.join(F02_DIR, 'media/musical-form-aba.svg'), renderFlowOrTableDiagram({
  ariaLabel: 'ABA 三段体曲式结构与省力拆曲规划示意图',
  title: '拿到新曲先找「曲式地图」：看懂 A – B – A\'，练曲工作量直接减半',
  subtitle: '大多数初、中级钢琴小曲都像写文章一样有“开头—展开—回归”，不必从头到尾硬啃',
  mode: 'form',
  sections: [
    { badge: 'A 段 · 主题', title: '先练熟 1 遍', desc: '例如 M1–M2\n确立明亮主题\n掌握全曲基础手型', tone: 'blue', weight: 1 },
    { badge: 'B 段 · 对比', title: '集中火力攻坚', desc: '例如 M3–M6\n旋律上扬或换伴奏\n用 0.75× 重点突破', tone: 'rh', weight: 1.35 },
    { badge: "A' 段 · 再现", title: '直接复用省力！', desc: '例如 M7–M8\n几乎原样回到 A 段\n只微调结尾落在主音', tone: 'lh', weight: 1, arrowToNext: false },
  ],
  footer: '30 秒预读拆曲法：① 先圈出相同乐段 → ② 优先在最清醒的前 3 分钟攻克 B 段 → ③ 最后整曲串联。',
}));

// F02 Preserved Scores (S05–S08, P05–P08)
writeUtf8(path.join(F02_DIR, 'scores/chromatic-steps.musicxml'), buildMusicXml({
  title: '黑白阶梯',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:q(1) C#4:q(2) D4:q(1) E4:q(2)' },
    { rh: 'F4:q(3) F#4:q(4) G4:h(5)' },
    { rh: 'G4:q(5) Gb4:q(4) F4:q(3) E4:q(2)' },
    { rh: 'D4:q(1) Db4:q(2) C4:h(1)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/play-bumblebee-motif.musicxml'), buildMusicXml({
  title: '野蜂飞舞（半音下行慢速动机）',
  composer: 'N. Rimsky-Korsakov（公版旋律，PianoSpace 极简半音慢速改编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'E4:q(3) D#4:q(2) D4:q(1) C#4:q(2)' },
    { rh: 'C4:q(1) D4:q(2) E4:h(3)' },
    { rh: 'F4:q(4) E4:q(3) D#4:q(2) D4:q(1)' },
    { rh: 'C#4:q(2) D4:q(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/sunny-cloudy.musicxml'), buildMusicXml({
  title: '晴天与阴天（C 大调 vs A 小调）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) G4:q(5)' },
    { rh: 'E4:h(3) C4:h(1)' },
    { rh: 'D4:q(2) E4:q(3) F4:q(4) E4:q(3)' },
    { rh: 'D4:h(2) C4:h(1)' },
    { rh: 'A3:q(1) B3:q(2) C4:q(3) E4:q(5)' },
    { rh: 'C4:h(3) A3:h(1)' },
    { rh: 'B3:q(2) C4:q(3) D4:q(4) C4:q(3)' },
    { rh: 'B3:h(2) A3:h(1)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/play-schubert-lullaby-g.musicxml'), buildMusicXml({
  title: '摇篮曲（G 大调片段）',
  composer: 'F. Schubert（公版旋律，PianoSpace G 大调双手简编）',
  keyFifths: 1,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'B4:q(4) B4:q A4:q(3) G4:q(2)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'A4:q(3) B4:q(4) G4:h(2)', lh: 'D3:h(1) G2:h(5)' },
    { rh: 'A4:q(3) G4:q(2) F#4:q(1) G4:q(2)', lh: 'D3:h(1) A2:h(4)' },
    { rh: 'A4:q(3) F#4:q(1) G4:h(2)', lh: 'D3:h(1) G2:h(5)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/chord-home-road.musicxml'), buildMusicXml({
  title: '回家的路（I–IV–V–I 和声进行）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'C4:q(1) E4:q(3) G4:q(5) E4:q(3)', lh: 'C3:w(5)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'C4:q(1) F4:q(3) A4:q(5) F4:q(3)', lh: 'F3:w(2)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], rh: 'B3:q(1) D4:q(2) G4:q(5) D4:q(2)', lh: 'G3:w(1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E4:h(3) C4:h(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/play-canon-chords.musicxml'), buildMusicXml({
  title: '卡农和声进行（C 大调入门版）',
  composer: 'J. Pachelbel（公版旋律，PianoSpace C 大调双手简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  auditCapabilities: ['practice.duration'],
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }, { beat: 2, symbol: 'G' }], rh: 'E5:h(5) D5:h(4)', lh: 'C3:h(1) G2:h(4)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }, { beat: 2, symbol: 'Em' }], rh: 'C5:h(3) B4:h(2)', lh: 'A2:h(3) E2:h(5)' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'C' }], rh: 'A4:h(2) G4:h(1)', lh: 'F2:h(4) C3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'G' }], rh: 'A4:h(2) B4:h(3)', lh: 'F2:h(4) G2:h(3)' },
    { harmonies: [{ beat: 0, symbol: 'C' }, { beat: 2, symbol: 'G' }], rh: 'C5:h(4) B4:q(3) G4:q(1)', lh: 'C3:h(1) G2:h(4)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }, { beat: 2, symbol: 'Em' }], rh: 'A4:h(2) B4:q(3) G4:q(1)', lh: 'A2:h(3) E2:h(5)' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'C' }], rh: 'A4:q(2) C5:q(4) G4:h(1)', lh: 'F2:h(4) C3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }, { beat: 2, symbol: 'C' }], rh: 'A4:q(2) B4:q(3) C5:h(4)', lh: 'G2:h(3) C3:h(1)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/three-part-poem.musicxml'), buildMusicXml({
  title: '三段小诗（A–B–A）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'E4:q(3) G4:q(5) E4:q(3) C4:q(1)', lh: 'C3:w(5)' },
    { rh: 'D4:q(2) E4:q(3) C4:h(1)', lh: 'G3:h(1) C3:h(5)' },
    { rh: 'F4:q(4) G4:q(5) F4:q(4) D4:q(2)', lh: 'F3:w(2)' },
    { rh: 'E4:q(3) F4:q(4) G4:h(5)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'E4:q(3) G4:q(5) E4:q(3) C4:q(1)', lh: 'C3:w(5)' },
    { rh: 'D4:q(2) E4:q(3) C4:h(1)', lh: 'G3:h(1) C3:h(5)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/play-mozart-aba.musicxml'), buildMusicXml({
  title: '古典小步舞（莫扎特风格 A–B–A\'）',
  composer: 'PianoSpace 原创古典风格教学曲',
  keyFifths: 0,
  time: '4/4',
  bpm: 84,
  measures: [
    { rh: 'C4:q(1) E4:q(3) G4:q(5) E4:q(3)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) D4:q(2) E4:h(3)', lh: 'G3:h(1) C3:h(5)' },
    { rh: 'G4:q(4) A4:q(5) G4:q(4) F4:q(3)', lh: 'F3:h(2) C3:h(5)' },
    { rh: 'E4:q(2) F4:q(3) G4:h(4)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(3) E4:q(2) D4:q(1) E4:q(2)', lh: 'F3:h(2) G3:h(1)' },
    { rh: 'D4:h(2) G4:h(5)', lh: 'G3:w(1)' },
    { rh: 'C4:q(1) E4:q(3) G4:q(5) E4:q(3)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) D4:q(2) C4:h(1)', lh: 'G3:h(1) C3:h(5)' },
  ],
}));

// F02 New v2.0.0 Sound-First Micro-Drills & Slices (9 scores)
writeUtf8(path.join(F02_DIR, 'scores/w05a-natural-half-steps.musicxml'), buildMusicXml({
  title: '声音探索：两处天然白键半音（E–F 与 B–C）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  measures: [
    { rh: 'E4:h(2) F4:h(3)' },
    { rh: 'F4:h(3) E4:h(2)' },
    { rh: 'B4:h(4) C5:h(5)' },
    { rh: 'C5:h(5) B4:h(4)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/w05b-chromatic-crawl.musicxml'), buildMusicXml({
  title: '声音探索：白黑键紧邻半音爬行',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  measures: [
    { rh: 'C4:q(1) C#4:q(2) D4:q(1) D#4:q(2)' },
    { rh: 'E4:h(3) F4:h(4)' },
    { rh: 'F4:q(4) E4:q(3) Eb4:q(2) D4:q(1)' },
    { rh: 'Db4:h(2) C4:h(1)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/d05-whole-vs-half-ear.musicxml'), buildMusicXml({
  title: '听辨巩固：全音（隔一键）vs 半音（紧邻）',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  measures: [
    { rh: 'C4:h(1) D4:h(2)' },
    { rh: 'C4:h(1) C#4:h(2)' },
    { rh: 'G4:h(3) A4:h(4)' },
    { rh: 'E4:h(2) F4:h(3)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/w06a-major-vs-minor-ear.musicxml'), buildMusicXml({
  title: '声音探索：C 大调明亮 vs A 小调柔和对比',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) G4:q(5)' },
    { rh: 'E4:h(3) C4:h(1)' },
    { rh: 'A3:q(1) B3:q(2) C4:q(3) E4:q(5)' },
    { rh: 'C4:h(3) A3:h(1)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/d06-g-major-fsharp.musicxml'), buildMusicXml({
  title: '规律巩固：G 大调（1♯）里的 F♯ 音阶体验',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 1,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'G4:q(2) A4:q(3) B4:q(4) C5:q(5)' },
    { rh: 'B4:q(4) A4:q(3) G4:h(2)' },
    { rh: 'A4:q(3) G4:q(2) F#4:q(1) G4:q(2)' },
    { rh: 'F#4:h(1) G4:h(2)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/w07a-c-vs-am-triad.musicxml'), buildMusicXml({
  title: '声音探索：听辨大三和弦 C 与小三和弦 Am',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/d07-lh-four-chords-grab.musicxml'), buildMusicXml({
  title: '规律巩固：左手 C → G → Am → F 四和弦初体验',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 72,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G' }], lh: '[G2,B2,D3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }], lh: '[A2,C3,E3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], lh: '[F2,A2,C3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/w08a-mozart-aba-a-slice.musicxml'), buildMusicXml({
  title: '切片：《古典小步舞》A 段与 A\' 段对比（M1–2 ＋ M7–8）',
  composer: 'PianoSpace v2 切片微练',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'C4:q(1) E4:q(3) G4:q(5) E4:q(3)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) D4:q(2) E4:h(3)', lh: 'G3:h(1) C3:h(5)' },
    { rh: 'C4:q(1) E4:q(3) G4:q(5) E4:q(3)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) D4:q(2) C4:h(1)', lh: 'G3:h(1) C3:h(5)' },
  ],
}));

writeUtf8(path.join(F02_DIR, 'scores/d08-mozart-aba-b-slice.musicxml'), buildMusicXml({
  title: '切片：《古典小步舞》B 段对比展开（M3–M6）',
  composer: 'PianoSpace v2 切片微练',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'G4:q(4) A4:q(5) G4:q(4) F4:q(3)', lh: 'F3:h(2) C3:h(5)' },
    { rh: 'E4:q(2) F4:q(3) G4:h(4)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(3) E4:q(2) D4:q(1) E4:q(2)', lh: 'F3:h(2) G3:h(1)' },
    { rh: 'D4:h(2) G4:h(5)', lh: 'G3:w(1)' },
  ],
}));

// F02 unit.json (v2.0.0)
writeJson(path.join(F02_DIR, 'unit.json'), {
  unitId: 'F02',
  level: 'Lv.2',
  stage: 'Lv.2 · 实用乐理',
  title: '通识 · 基础：实用乐理与和声地图',
  goals: [
    '用声音先行法直观听懂半音、全音与升降号，自然推导 G / F 大调调号逻辑',
    '听懂三和弦 I–IV–V–vi 功能色彩与 ABA 曲式分段，学会高效拆解新曲',
  ],
  prerequisites: ['F01', 'piano-reading:R01'],
  nextUnits: ['piano-reading:R02', 'piano-technique:T02', 'piano-play-chords:PC01'],
  scores: {
    S05: { file: 'scores/chromatic-steps.musicxml', title: '黑白阶梯' },
    P05: { file: 'scores/play-bumblebee-motif.musicxml', title: '野蜂飞舞（半音下行慢速动机）' },
    W05A: { file: 'scores/w05a-natural-half-steps.musicxml', title: '声音探索：天然白键半音 E–F / B–C' },
    W05B: { file: 'scores/w05b-chromatic-crawl.musicxml', title: '声音探索：白黑键半音爬行' },
    D05: { file: 'scores/d05-whole-vs-half-ear.musicxml', title: '听辨巩固：全音 vs 半音对比' },
    S06: { file: 'scores/sunny-cloudy.musicxml', title: '晴天与阴天（C 大调 vs A 小调）' },
    P06: { file: 'scores/play-schubert-lullaby-g.musicxml', title: '摇篮曲（G 大调片段）' },
    W06A: { file: 'scores/w06a-major-vs-minor-ear.musicxml', title: '声音探索：C 大调明亮 vs A 小调柔和' },
    D06: { file: 'scores/d06-g-major-fsharp.musicxml', title: '规律巩固：G 大调 F♯ 音阶体验' },
    S07: { file: 'scores/chord-home-road.musicxml', title: '回家的路（I–IV–V–I 和声进行）' },
    P07: { file: 'scores/play-canon-chords.musicxml', title: '卡农和声进行（C 大调入门版）' },
    W07A: { file: 'scores/w07a-c-vs-am-triad.musicxml', title: '声音探索：大三 C vs 小三 Am 对比' },
    D07: { file: 'scores/d07-lh-four-chords-grab.musicxml', title: '规律巩固：左手 C–G–Am–F 抓握' },
    S08: { file: 'scores/three-part-poem.musicxml', title: '三段小诗（A–B–A）' },
    P08: { file: 'scores/play-mozart-aba.musicxml', title: '古典小步舞（莫扎特风格 A–B–A\'）' },
    W08A: { file: 'scores/w08a-mozart-aba-a-slice.musicxml', title: '切片：《古典小步舞》A 与 A\' 对比' },
    D08: { file: 'scores/d08-mozart-aba-b-slice.musicxml', title: '切片：《古典小步舞》B 段展开（M3–M6）' },
  },
  lessons: [
    {
      lessonId: 'L05',
      title: '第 5 课：全音、半音与黑键的秘密',
      file: 'L05.md',
      requiredSteps: ['EX-F02-L05-D1', 'EX-F02-05', 'EX-F02-L05-PW', 'EX-F02-P05', 'CHK-F02-05'],
    },
    {
      lessonId: 'L06',
      title: '第 6 课：大调与小调的色彩及调号逻辑',
      file: 'L06.md',
      requiredSteps: ['EX-F02-L06-D1', 'EX-F02-L06-D2', 'EX-F02-06', 'EX-F02-L06-PW', 'EX-F02-P06', 'CHK-F02-06'],
    },
    {
      lessonId: 'L07',
      title: '第 7 课：听懂三和弦与 I–IV–V–vi 和声进行',
      file: 'L07.md',
      requiredSteps: ['EX-F02-L07-D1', 'EX-F02-L07-D2', 'EX-F02-07', 'EX-F02-L07-PW', 'EX-F02-P07', 'CHK-F02-07'],
    },
    {
      lessonId: 'L08',
      title: '第 8 课：看懂曲式分段（AB / ABA）与自主拆曲规划',
      file: 'L08.md',
      requiredSteps: ['EX-F02-L08-D1', 'EX-F02-L08-D2', 'EX-F02-08', 'EX-F02-P08', 'CHK-F02-08'],
    },
  ],
  demos: {
    'DEMO-F02-05': { score: 'S05', title: '示范：黑白阶梯（升号上行 / 降号下行）', speed: 0.9 },
    'DEMO-F02-P05': { score: 'P05', title: '示范：《野蜂飞舞》极简半音下行片段', speed: 0.9 },
    'DEMO-F02-06': { score: 'S06', title: '示范：晴天（C 大调）与阴天（A 小调）对比', speed: 0.9 },
    'DEMO-F02-P06': { score: 'P06', title: '示范：舒伯特《摇篮曲》G 大调双手片段', speed: 0.9 },
    'DEMO-F02-07': { score: 'S07', title: '示范：回家的路（C–F–G–C 三和弦）', speed: 0.9 },
    'DEMO-F02-P07': { score: 'P07', title: '示范：帕赫贝尔《卡农》C 调经典和声 8 小节', speed: 0.9 },
    'DEMO-F02-08': { score: 'S08', title: '示范：三段小诗（A–B–A 结构听辨）', speed: 0.9 },
    'DEMO-F02-P08': { score: 'P08', title: '示范：莫扎特风格 ABA\' 古典小步舞', speed: 0.9 },
  },
  exercises: {
    // L05 (6 visible)
    'EX-F02-L05-W1': mkWait('W05A', '声音探索：两处天然白键半音（E–F / B–C）', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F02-L05-W2': mkWait('W05B', '声音探索：白黑键紧邻半音爬行', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F02-L05-D1': mkWait('D05', '听辨巩固：全音（隔键）vs 半音（紧邻）耳朵对比', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F02-05': mkWait('S05', '等我弹：上下黑白阶梯（♯ 与 ♭ 实操）', 'R', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-L05-PW': mkWait('P05', '慢速定位：《野蜂飞舞》半音下行等我弹', 'R', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-P05': mkRhythm('P05', '末尾演奏：《野蜂飞舞》极简半音下行', 'R', { speed: 0.9 }),

    // L06 (6 visible + 1 REM)
    'EX-F02-L06-W1': mkWait('W06A', '声音探索：C 大调明亮 vs A 小调柔和对比', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F02-L06-D1': mkWait('D06', '规律巩固：G 大调（1♯）里的 F♯ 音阶体验', 'R', { speed: 0.85, maxWrongCount: 1 }),
    'EX-F02-L06-D2': mkRhythm('P06', '左手托底：舒伯特《摇篮曲》G 调摇摆低音', 'L', { speed: 0.9, otherHand: false }),
    'EX-F02-06': mkWait('S06', '等我弹：《晴天与阴天》感受大调转小调', 'R', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-L06-PW': mkWait('P06', '双手慢合：舒伯特《摇篮曲》对齐 F♯ 与低音', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-P06': mkRhythm('P06', '末尾演奏：G 大调双手弹奏舒伯特《摇篮曲》', 'both', {
      speed: 0.9,
      remediationRef: 'REM-F02-P06',
    }),
    'REM-F02-P06': mkRhythm('P06', '慢速补练（0.75×）：舒伯特《摇篮曲》G 大调', 'both', { speed: 0.75 }),

    // L07 (6 visible + 1 REM)
    'EX-F02-L07-W1': mkWait('W07A', '声音探索：左手听辨大三 C 与小三 Am 色彩', 'L', { speed: 0.85, maxWrongCount: 1, otherHand: false }),
    'EX-F02-L07-D1': mkWait('D07', '规律巩固：左手初试 C → G → Am → F 四和弦', 'L', { speed: 0.85, maxWrongCount: 2, otherHand: false }),
    'EX-F02-L07-D2': mkRhythm('P07', '左手卡农：8 小节经典低音线长音保持', 'L', {
      speed: 0.9,
      otherHand: false,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),
    'EX-F02-07': mkWait('S07', '等我弹：《回家的路》双手听辨 I–IV–V–I', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-L07-PW': mkWait('P07', '双手慢合：《卡农》8 小节和声对齐', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-P07': mkRhythm('P07', '末尾演奏＋长音保持：C 调《卡农》经典和声 8 小节', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
      remediationRef: 'REM-F02-P07',
    }),
    'REM-F02-P07': mkRhythm('P07', '慢速补练（0.75×）：《卡农》和声进行与长音保持', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),

    // L08 (6 visible + 1 REM)
    'EX-F02-L08-W1': mkWait('W08A', '曲式探索：《古典小步舞》A 与 A\' 主题对照切片', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-L08-D1': mkWait('D08', '难点攻坚：《古典小步舞》B 段对比展开（M3–M6）', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-L08-D2': mkRhythm('P08', '左手骨架：《古典小步舞》8 小节低音伴奏跟拍', 'L', { speed: 0.9, otherHand: false }),
    'EX-F02-08': mkWait('S08', '等我弹：《三段小诗》体会 A 段直接复用', 'both', { speed: 0.85, maxWrongCount: 2 }),
    'EX-F02-P08': mkRhythm('P08', '末尾演奏：莫扎特风格 ABA\' 古典小步舞', 'both', {
      speed: 0.9,
      remediationRef: 'REM-F02-P08',
    }),
    'REM-F02-P08': mkRhythm('P08', '慢速补练（0.75×）：莫扎特风格 ABA\' 小步舞', 'both', { speed: 0.75 }),
    'EX-F02-L08-C1': mkRhythm('P08', '原速毕业挑战（1.0×）：莫扎特风格 ABA\' 完整演出', 'both', {
      speed: 1.0,
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 1 },
    }),
  },
  selfChecks: {
    'CHK-F02-05': {
      title: '天然白键半音辨识自查',
      prompt: '闭眼回想键盘，能否立刻说出哪两对白键之间没有黑键（天然半音 E–F 与 B–C），且弹黑键时手腕放松不僵硬？',
    },
    'CHK-F02-06': {
      title: '大小调色彩与调号直觉自查',
      prompt: '回听《晴天与阴天》前后半段，能否清晰分辨大调的明亮感与小调的柔和忧伤感，并明白 G 大调为何要升 F♯？',
    },
    'CHK-F02-07': {
      title: '和声期待与回家感听辨自查',
      prompt: '弹完《回家的路》与《卡农》时，是否听出了 G 和弦悬在半空的期待感，以及最后回到 C 和弦的稳妥落地感？',
    },
    'CHK-F02-08': {
      title: '新曲曲式预读与分段规划自查',
      prompt: '以后拿到陌生新谱时，是否养成了先花 30 秒圈出重复 A 段、只把精力集中攻坚 B 段难点的习惯？',
    },
  },
});

// F02 Lessons (L05–L08, Paradigm G Sound-First Interleaved Stages)
writeMd(path.join(F02_DIR, 'L05.md'), [
  '# 第 5 课：全音、半音与黑键的秘密',
  '',
  '## 阶段 1 · 声音先行：亲耳听见紧邻「半音」的微距感',
  '',
  '先不背任何定义，直接上手弹两组神奇的紧邻音——白键上没有黑键阻隔的 `E–F / B–C`，以及穿插黑键的微距爬行，感受那种细腻紧贴的听觉张力：',
  '',
  ...block('exercise', 'EX-F02-L05-W1'),
  ...block('exercise', 'EX-F02-L05-W2'),
  '## 阶段 2 · 规律揭晓：半音、全音与 ♯ / ♭ 规则',
  '',
  '刚才听到的最小距离就是**半音（紧邻两键）**，中间隔开 1 颗键则是**全音（2 个半音）**；`♯` 往右挪半音、`♭` 往左挪半音（所以 `C♯` 与 `D♭` 是同一颗黑键）。弹黑键时整掌前移半寸不歪腕。先用一组耳朵对比巩固：',
  '',
  '![键盘上的半音、全音及 E-F B-C 天然白键半音](media/half-whole-steps.svg)',
  '',
  ...block('exercise', 'EX-F02-L05-D1'),
  '## 阶段 3 · 过渡短练：《黑白阶梯》',
  '',
  '前 2 小节用升号 `C♯4 / F♯4` 上行，后 2 小节用降号 `G♭4 / D♭4` 下行，听完示范后进等我弹摸熟黑白键贴合手感：',
  '',
  ...block('demo', 'DEMO-F02-05'),
  ...block('exercise', 'EX-F02-05'),
  '## 阶段 4 · 课末经典：《野蜂飞舞》极简半音动机',
  '',
  '里姆斯基-科萨科夫《野蜂飞舞》像蜜蜂盘旋的秘诀正是连续半音下行（`E–D♯–D–C♯–C`）。先慢速定位，再稳拍弹出灵动感并勾选自查：',
  '',
  ...block('demo', 'DEMO-F02-P05'),
  ...block('exercise', 'EX-F02-L05-PW'),
  ...block('exercise', 'EX-F02-P05'),
  ...block('self-check', 'CHK-F02-05'),
]);

writeMd(path.join(F02_DIR, 'L06.md'), [
  '# 第 6 课：大调与小调的色彩及调号逻辑',
  '',
  '## 阶段 1 · 声音先行：听辨阳光大调与微雨小调',
  '',
  '先别管公式！下面 4 小节把同一套五指形状先在 `C4` 弹一遍、再下移到 `A3` 弹一遍，亲耳听见情绪如何瞬间从阳光明媚变成温柔微忧：',
  '',
  ...block('exercise', 'EX-F02-L06-W1'),
  '## 阶段 2 · 规律揭晓：不死背调号与 G 调托底',
  '',
  '所有大调都遵守「全-全-半-全-全-全-半」步距：从 G 出发时必须把 F 升成 **`F♯`**（这就是谱头 **`1♯` G 大调**），从 F 出发则把 B 降成 **`B♭`**（**`1♭` F 大调**）。先体验 G 大调里的 `F♯`，再顺一遍《摇篮曲》左手低音：',
  '',
  '![C G F 大调与 A 小调调号推导与色彩对照表](media/major-minor-keys.svg)',
  '',
  ...block('exercise', 'EX-F02-L06-D1'),
  ...block('exercise', 'EX-F02-L06-D2'),
  '## 阶段 3 · 过渡短练：《晴天与阴天》',
  '',
  '8 小节完整对比 C 大调与 A 小调的晴雨色彩，听完示范后用等我弹细腻体会：',
  '',
  ...block('demo', 'DEMO-F02-06'),
  ...block('exercise', 'EX-F02-06'),
  '## 阶段 4 · 课末经典：舒伯特《摇篮曲》G 大调',
  '',
  '牢记谱头 `1♯` 管辖全曲所有 `F♯4`！先双手慢合对齐摇篮低音，再完整跟拍演奏并完成听觉自查：',
  '',
  ...block('demo', 'DEMO-F02-P06'),
  ...block('exercise', 'EX-F02-L06-PW'),
  ...block('exercise', 'EX-F02-P06'),
  ...block('self-check', 'CHK-F02-06'),
]);

writeMd(path.join(F02_DIR, 'L07.md'), [
  '# 第 7 课：听懂三和弦与 I–IV–V–vi 和声进行',
  '',
  '## 阶段 1 · 声音先行：大三 C 与小三 Am 的情绪反差',
  '',
  '在白键上隔一颗叠三音就搭出一个三和弦。先用左手齐按对比 `C（C3-E3-G3）` 的踏实明亮与 `Am（A2-C3-E3）` 的温柔深情：',
  '',
  ...block('exercise', 'EX-F02-L07-W1'),
  '## 阶段 2 · 规律揭晓：I–IV–V–vi 故事线与卡农低音',
  '',
  '四个核心和弦各有分工：`I（C）` 像家、`IV（F）` 像推门出发、`V（G）` 悬在半空期待回家、`vi（Am）` 带来流行深情转折。先用左手初试四和弦，再练稳《卡农》8 小节长音低音线：',
  '',
  '![三和弦 I IV V vi 和声功能与情绪流向图](media/chord-functions-map.svg)',
  '',
  ...block('exercise', 'EX-F02-L07-D1'),
  ...block('exercise', 'EX-F02-L07-D2'),
  '## 阶段 3 · 过渡短练：《回家的路》（I–IV–V–I）',
  '',
  '左手全音符稳托根音、右手把三和弦拆开唱响，仔细聆听第 3 小节 `G` 如何把音乐推回第 4 小节 `C`：',
  '',
  ...block('demo', 'DEMO-F02-07'),
  ...block('exercise', 'EX-F02-07'),
  '## 阶段 4 · 课末经典：帕赫贝尔《卡农》C 调 8 小节',
  '',
  '前 4 小节宽广走过 `C–G–Am–Em–F–C–F–G` 千古套路，后 4 小节旋律展开并圆满回家。先慢合再完成带**长音保持**的跟拍演奏并勾选自查：',
  '',
  ...block('demo', 'DEMO-F02-P07'),
  ...block('exercise', 'EX-F02-L07-PW'),
  ...block('exercise', 'EX-F02-P07'),
  ...block('self-check', 'CHK-F02-07'),
]);

writeMd(path.join(F02_DIR, 'L08.md'), [
  '# 第 8 课：看懂曲式分段（AB / ABA）与自主拆曲规划',
  '',
  '## 阶段 1 · 声音先行：一眼发现 A 与 A\' 几乎一模一样',
  '',
  '拿到 8 小节新曲先别慌！先弹下面 4 小节——它们分别是结业曲的开头（M1–2）与结尾（M7–8）。你会立刻惊喜地发现：**只改了最后一个音，学会前 2 小节就白赚了一半曲子！**',
  '',
  ...block('exercise', 'EX-F02-L08-W1'),
  '## 阶段 2 · 规律揭晓：ABA 三段体与优先攻坚 B 段',
  '',
  '这就是古典与流行最常用的 **A–B–A\' 三段体**。拿到新谱先花 30 秒圈出重复 A 段，把精力最充沛的前 3 分钟拿去攻克中段对比句 B！马上实战攻坚 M3–M6 的 B 段，再顺一遍全曲左手伴奏：',
  '',
  '![ABA 三段体曲式结构与省力拆曲规划](media/musical-form-aba.svg)',
  '',
  ...block('exercise', 'EX-F02-L08-D1'),
  ...block('exercise', 'EX-F02-L08-D2'),
  '## 阶段 3 · 过渡短练：《三段小诗》（A–B–A）',
  '',
  '在 6 小节原创小曲里再次印证「第 5–6 小节完全复用第 1–2 小节」的省力快感：',
  '',
  ...block('demo', 'DEMO-F02-08'),
  ...block('exercise', 'EX-F02-08'),
  '## 阶段 4 · F02 结业演出：莫扎特风格《古典小步舞》',
  '',
  'A、B、A\' 全部拿下后，跟着节拍器流畅串完 8 小节结业曲并完成复盘自查！通关后即可自由通往 `R02`、`T02` 或 `PC01` 流行和弦线：',
  '',
  ...block('demo', 'DEMO-F02-P08'),
  ...block('exercise', 'EX-F02-P08'),
  ...block('self-check', 'CHK-F02-08'),
  '## 阶段 5 · 原速古典毕业挑战（推荐可选）',
  '',
  '用 `1.0×` 轻盈原速完整呈现这首莫扎特风格三段小步舞，庆祝 `piano-foundations` 全包通关：',
  '',
  ...block('exercise', 'EX-F02-L08-C1'),
]);

// ============================================================================
// 4. SOURCES.md (v2.0.0 — 100% attribution for 11 SVGs & 34 MusicXMLs)
// ============================================================================
writeUtf8(path.join(COURSE_DIR, 'SOURCES.md'), `# 素材来源与版权声明（\`piano-foundations\` v2.0.0）

本课程包（\`contentVersion: 2.0.0\`，2 单元 8 课、45 项正文练习 ＋ 4 项隐藏 \`0.75×\` 补练）内所有教材文本、SVG 教学插图与 MusicXML 练习谱均遵守原创或全球公版（作曲家逝世 ≥ 70 年）自主编配原则，全部音域严格控制在 61 键 \`C2–C7\` 内。

## 教学插图（SVG，共 11 张：复用 3 张 ＋ 新增 8 张）

### F01 通识 · 入门（7 张）
- \`units/F01/media/keyboard-61-overview.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/F01/media/posture-hand.svg\`：复用自 \`courses/piano-starter/units/U00/media/posture-hand.svg\`（PianoSpace 原创）
- \`units/F01/media/keyboard-c4.svg\`：复用自 \`courses/piano-starter/units/U00/media/keyboard-c4.svg\`（PianoSpace 原创）
- \`units/F01/media/white-keys-c-to-b.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/F01/media/finger-numbers.svg\`：复用自 \`courses/piano-starter/units/U00/media/finger-numbers.svg\`（PianoSpace 原创）
- \`units/F01/media/touch-velocity.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/F01/media/practice-loop-4step.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）

### F02 通识 · 基础（4 张）
- \`units/F02/media/half-whole-steps.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/F02/media/major-minor-keys.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/F02/media/chord-functions-map.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/F02/media/musical-form-aba.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）

## 练习谱与曲目（MusicXML，共 34 份：保留 15 份 ＋ 新增 19 份微练/切片谱）

### F01 通识 · 入门（17 份）
- \`units/F01/scores/c4-knock.musicxml\`：复用自 \`courses/piano-starter/units/U00/scores/c4-knock.musicxml\`（PianoSpace 原创）
- \`units/F01/scores/play-jingle-c4.musicxml\`：J. L. Pierpont (1822–1893)《Jingle Bells》公版经典节奏，PianoSpace 零基础单音改编
- \`units/F01/scores/w01a-find-c3-c4-c5.musicxml\`：PianoSpace v2 原创微练谱（C3/C4/C5 跨八度定位）
- \`units/F01/scores/d01-c4-steady-pulse.musicxml\`：PianoSpace v2 原创微练谱（中央 C 稳拍巩固）
- \`units/F01/scores/white-key-treasure.musicxml\`：原创白键跨组定位练习《白键寻宝图》（PianoSpace）
- \`units/F01/scores/play-london-bridge.musicxml\`：英国传统民谣《London Bridge》（公版旋律，PianoSpace 自主右手简编）
- \`units/F01/scores/w02a-two-black-cde.musicxml\`：PianoSpace v2 原创微练谱（2 黑键组 C/D/E）
- \`units/F01/scores/w02b-three-black-fgab.musicxml\`：PianoSpace v2 原创微练谱（3 黑键组 F/G/A/B）
- \`units/F01/scores/d02-cross-group-white-keys.musicxml\`：PianoSpace v2 原创微练谱（跨黑键组秒认白键）
- \`units/F01/scores/soft-loud-qa.musicxml\`：复用自 \`courses/piano-starter/units/U00/scores/soft-loud-qa.musicxml\`（PianoSpace 原创）
- \`units/F01/scores/play-frere-jacques-dyn.musicxml\`：法国传统民谣《Frère Jacques》（公版旋律，PianoSpace 轻重回声简编）
- \`units/F01/scores/w03a-rh-fingers-1to5.musicxml\`：PianoSpace v2 原创微练谱（右手 1–5 指找键）
- \`units/F01/scores/w03b-lh-fingers-5to1.musicxml\`：PianoSpace v2 原创微练谱（左手 5–1 指镜像大谱表）
- \`units/F01/scores/d03-touch-velocity-pf.musicxml\`：PianoSpace v2 原创微练谱（单音 p/f 力度速度对比）
- \`units/F01/scores/morning-stroll.musicxml\`：原创 8 小节右手启程小曲《晨光漫步》（PianoSpace）
- \`units/F01/scores/w04a-morning-stroll-a.musicxml\`：PianoSpace v2 原创切片（《晨光漫步》M1–M4）
- \`units/F01/scores/d04-morning-stroll-b.musicxml\`：PianoSpace v2 原创切片（《晨光漫步》M5–M8）

### F02 通识 · 基础（17 份）
- \`units/F02/scores/chromatic-steps.musicxml\`：原创全半音升降阶梯练习《黑白阶梯》（PianoSpace）
- \`units/F02/scores/play-bumblebee-motif.musicxml\`：N. Rimsky-Korsakov (1844–1908)《野蜂飞舞》公版半音下行主题，PianoSpace 慢速极简改编
- \`units/F02/scores/w05a-natural-half-steps.musicxml\`：PianoSpace v2 原创微练谱（天然白键半音 E–F / B–C）
- \`units/F02/scores/w05b-chromatic-crawl.musicxml\`：PianoSpace v2 原创微练谱（白黑键半音爬行）
- \`units/F02/scores/d05-whole-vs-half-ear.musicxml\`：PianoSpace v2 原创微练谱（全音 vs 半音听辨对比）
- \`units/F02/scores/sunny-cloudy.musicxml\`：原创 C 大调与 A 小调色彩对比练习《晴天与阴天》（PianoSpace）
- \`units/F02/scores/play-schubert-lullaby-g.musicxml\`：F. Schubert (1797–1828)《摇篮曲》公版旋律，PianoSpace G 大调双手简编
- \`units/F02/scores/w06a-major-vs-minor-ear.musicxml\`：PianoSpace v2 原创微练谱（C 大调 vs A 小调声音探索）
- \`units/F02/scores/d06-g-major-fsharp.musicxml\`：PianoSpace v2 原创微练谱（G 大调 F♯ 音阶体验）
- \`units/F02/scores/chord-home-road.musicxml\`：原创 I–IV–V–I 三和弦进行练习《回家的路》（PianoSpace）
- \`units/F02/scores/play-canon-chords.musicxml\`：J. Pachelbel (1653–1706)《D 大调卡农》公版和声进行，PianoSpace C 调双手入门简编
- \`units/F02/scores/w07a-c-vs-am-triad.musicxml\`：PianoSpace v2 原创微练谱（左手大三 C vs 小三 Am 对比）
- \`units/F02/scores/d07-lh-four-chords-grab.musicxml\`：PianoSpace v2 原创微练谱（左手 C–G–Am–F 抓握）
- \`units/F02/scores/three-part-poem.musicxml\`：原创 A–B–A 三段式对比练习《三段小诗》（PianoSpace）
- \`units/F02/scores/play-mozart-aba.musicxml\`：原创莫扎特风格 A–B–A' 古典小步舞 8 小节结业曲（PianoSpace）
- \`units/F02/scores/w08a-mozart-aba-a-slice.musicxml\`：PianoSpace v2 原创切片（《古典小步舞》A 与 A' 段对照）
- \`units/F02/scores/d08-mozart-aba-b-slice.musicxml\`：PianoSpace v2 原创切片（《古典小步舞》B 段对比展开）
`);

console.log('Generated courses/piano-foundations/ v2.0.0 (2 units, 8 lessons, 11 SVGs, 34 MusicXMLs, 45 exercises).');
