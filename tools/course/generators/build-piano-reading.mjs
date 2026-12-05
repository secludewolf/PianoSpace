// Reproducible generator for courses/piano-reading/ (v2.0.0, R01–R03, 3 units, 13 lessons).
// Paradigm D (Play-First Sight-Reading + Dual-Key Interleaving + Blind Sight-Reading Eggs).
// STRICT REDLINE: 100% layout: "sheet" on ALL exercises and ALL remediations; play-first before DEMO verification.
// 100% v1.0.0 ID preservation (units, lessons, S01–S13, P01–P13, DEMO-R*, EX-R*, REM-R*, CHK-R*).
// 12 SVGs (4 reused + 8 new) + 67 MusicXMLs (26 preserved S/P + 41 new flashcards/key-sig/blind scores),
// 82 visible exercises (49 required + 33 optional) + 6 hidden 0.75x remediations, all within 61-key C2–C7.

import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMusicXml } from '../lib/musicxml-builder.mjs';
import {
  renderFlowOrTableDiagram,
  renderStaffDiagram,
} from '../lib/svg-kit.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const STARTER_UNITS = path.join(REPO_ROOT, 'courses', 'piano-starter', 'units');
const COURSE_DIR = path.join(REPO_ROOT, 'courses', 'piano-reading');
const R01_DIR = path.join(COURSE_DIR, 'units', 'R01');
const R02_DIR = path.join(COURSE_DIR, 'units', 'R02');
const R03_DIR = path.join(COURSE_DIR, 'units', 'R03');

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

function copyStarter(unitId, relPath, destFull) {
  mkdirSync(path.dirname(destFull), { recursive: true });
  copyFileSync(path.join(STARTER_UNITS, unitId, relPath), destFull);
}

// Strict layout: 'sheet' builders for 100% pure sheet-music sight-reading
function mkSheetWait(score, title, hand, { speed = 0.85, maxWrongCount = 2, otherHand = true } = {}) {
  return {
    score,
    title,
    mode: 'wait',
    hand,
    speed,
    layout: 'sheet',
    sounds: { otherHand, demo: false, metronome: false },
    requiredCapabilities: ['practice.wait'],
    passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount },
  };
}

function mkSheetRhythm(score, title, hand, {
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
    layout: 'sheet',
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
  courseId: 'piano-reading',
  contentVersion: '2.0.0',
  title: '识谱专项：参考音直读、调号与多调性视奏',
  summary: '琴间 v2 技能树纯五线谱脱拐专项包（v2.0.0 五阶视奏讲练穿插版：R01 入门 ＋ R02 基础 ＋ R03 进阶，共 3 单元 13 节微课、82 项纯谱面递增练习）。全包坚守 100% 纯五线谱视图（layout: "sheet"）与「先看谱实弹、再听示范核对」反背谱原则，内置锚点闪卡、双调号真穿插与每课全新陌生盲测彩蛋。',
  isTestCourse: false,
  track: 'reading',
  order: 20,
  units: ['R01', 'R02', 'R03'],
});

// ============================================================================
// 2. Unit R01: 4 Reused SVGs + 22 MusicXMLs (8 S/P + 14 flashcard/blind)
// ============================================================================
copyStarter('U02', 'media/treble-landmarks.svg', path.join(R01_DIR, 'media/treble-landmarks.svg'));
copyStarter('U02', 'media/steps-vs-skips.svg', path.join(R01_DIR, 'media/steps-vs-skips.svg'));
copyStarter('U05', 'media/bass-landmarks.svg', path.join(R01_DIR, 'media/bass-landmarks.svg'));
copyStarter('U05', 'media/grand-staff.svg', path.join(R01_DIR, 'media/grand-staff.svg'));

// R01 Preserved Scores (S01–S04, P01–P04)
copyStarter('U02', 'scores/treble-landmarks.musicxml', path.join(R01_DIR, 'scores/treble-landmarks.musicxml'));
copyStarter('U02', 'scores/steps-skips.musicxml', path.join(R01_DIR, 'scores/steps-skips.musicxml'));
copyStarter('U05', 'scores/bass-walk.musicxml', path.join(R01_DIR, 'scores/bass-walk.musicxml'));

writeUtf8(path.join(R01_DIR, 'scores/play-bugle-call.musicxml'), buildMusicXml({
  title: '号角晨曲（三音参考音片段）',
  composer: '传统号角旋律（公版旋律，PianoSpace C4/E4/G4 改编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 82,
  measures: [
    { rh: 'C4:q(1) E4:q(3) G4:h(5)' },
    { rh: 'G4:q(5) E4:q(3) G4:h(5)' },
    { rh: 'G4:q(5) E4:q(3) C4:q(1) E4:q(3)' },
    { rh: 'G4:h(5) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/play-ode-rh-excerpt.musicxml'), buildMusicXml({
  title: '欢乐颂（右手主句 4 小节）',
  composer: 'L. v. Beethoven（公版旋律，PianoSpace 纯谱面读谱截取版）',
  keyFifths: 0,
  time: '4/4',
  bpm: 84,
  measures: [
    { rh: 'E4:q(3) E4:q F4:q(4) G4:q(5)' },
    { rh: 'G4:q F4:q E4:q D4:q(2)' },
    { rh: 'C4:q(1) C4:q D4:q E4:q' },
    { rh: 'D4:q(2) C4:q(1) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/play-aura-lee-lh.musicxml'), buildMusicXml({
  title: '温柔的爱（Aura Lee 左手低音片段）',
  composer: 'G. R. Poulton（公版旋律，PianoSpace 左手 C3–G3 简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { lh: 'C3:q(5) E3:q(3) D3:q(4) E3:q(3)' },
    { lh: 'F3:q(2) G3:q(1) E3:h(3)' },
    { lh: 'F3:q(2) E3:q(3) D3:q(4) E3:q(3)' },
    { lh: 'D3:h(4) C3:h(5)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/grand-staff-sight.musicxml'), buildMusicXml({
  title: '大谱表对称锚点',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { lh: 'C3:h(5) G3:h(1)' },
    { rh: 'C4:h(1) G4:h(5)' },
    { lh: 'F3:h(2) C3:h(5)' },
    { rh: 'E4:h(3) C4:h(1)' },
    { lh: 'C3:q(5) D3:q(4) E3:h(3)' },
    { rh: 'C4:q(1) D4:q(2) E4:h(3)' },
    { lh: 'G3:q(1) F3:q(2) E3:q(3) D3:q(4)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/play-volga-excerpt.musicxml'), buildMusicXml({
  title: '伏尔加船夫曲（大谱表交替片段）',
  composer: '俄罗斯传统民谣（公版旋律，PianoSpace 大谱表扫行简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { lh: 'E3:q(3) D3:q(4) E3:q(3) C3:q(5)' },
    { rh: 'E4:q(3) D4:q(2) E4:h(3)' },
    { lh: 'G3:q(1) F3:q(2) E3:q(3) D3:q(4)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

// R01 New v2.0.0 Flashcards, Sight-Drills & Blind Eggs (14 scores)
writeUtf8(path.join(R01_DIR, 'scores/w01a-treble-cg-flash.musicxml'), buildMusicXml({
  title: '闪卡：纯 C4 与 G4 两地标秒认',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:h(1) G4:h(5)' },
    { rh: 'G4:h(5) C4:h(1)' },
    { rh: 'C4:q(1) C4:q G4:h(5)' },
    { rh: 'G4:q(5) C4:q(1) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/w01b-treble-ceg-flash.musicxml'), buildMusicXml({
  title: '闪卡：加入 E4 三音参考音快认',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:h(1) E4:h(3)' },
    { rh: 'G4:h(5) E4:h(3)' },
    { rh: 'E4:q(3) C4:q(1) G4:h(5)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/d01-treble-ceg-rhythm.musicxml'), buildMusicXml({
  title: '过渡：C4 / E4 / G4 三音稳拍直读',
  composer: 'PianoSpace v2 视奏过渡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'C4:q(1) E4:q(3) G4:q(5) E4:q(3)' },
    { rh: 'C4:h(1) G4:h(5)' },
    { rh: 'E4:q(3) G4:q(5) E4:q(3) C4:q(1)' },
    { rh: 'G4:h(5) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/c01-blind-ceg.musicxml'), buildMusicXml({
  title: '盲测彩蛋：陌生三音视奏小句（C4/E4/G4）',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'G4:q(5) C4:q(1) E4:h(3)' },
    { rh: 'E4:q(3) G4:q(5) C4:h(1)' },
    { rh: 'C4:q(1) G4:q(5) E4:q(3) G4:q(5)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/w02a-pure-steps-flash.musicxml'), buildMusicXml({
  title: '闪卡：纯线间交替级进（C4–G4）',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) F4:q(4)' },
    { rh: 'G4:h(5) F4:h(4)' },
    { rh: 'E4:q(3) D4:q(2) C4:q(1) D4:q(2)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/w02b-pure-skips-flash.musicxml'), buildMusicXml({
  title: '闪卡：纯线→线 / 间→间三度跳进',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:h(1) E4:h(3)' },
    { rh: 'E4:h(3) G4:h(5)' },
    { rh: 'F4:h(4) D4:h(2)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/d02-steps-skips-mix.musicxml'), buildMusicXml({
  title: '过渡：级进与三度跳进混合认形',
  composer: 'PianoSpace v2 视奏过渡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) C4:q(1)' },
    { rh: 'D4:q(2) F4:q(4) E4:h(3)' },
    { rh: 'G4:q(5) E4:q(3) F4:q(4) D4:q(2)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/c02-blind-steps-skips.musicxml'), buildMusicXml({
  title: '盲测彩蛋：陌生级进跳进视奏（C4–G4）',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'E4:q(3) G4:q(5) F4:q(4) D4:q(2)' },
    { rh: 'C4:q(1) E4:q(3) D4:h(2)' },
    { rh: 'F4:q(4) E4:q(3) D4:q(2) F4:q(4)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/w03a-bass-fc-flash.musicxml'), buildMusicXml({
  title: '闪卡：低音谱号 F3 与 C3 两地标',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { lh: 'F3:h(2) C3:h(5)' },
    { lh: 'C3:h(5) F3:h(2)' },
    { lh: 'F3:q(2) F3:q C3:h(5)' },
    { lh: 'C3:q(5) F3:q(2) C3:h(5)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/w03b-bass-steps-flash.musicxml'), buildMusicXml({
  title: '闪卡：低音谱号 C3–G3 线间级进',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { lh: 'C3:q(5) D3:q(4) E3:q(3) F3:q(2)' },
    { lh: 'G3:h(1) F3:h(2)' },
    { lh: 'E3:q(3) D3:q(4) C3:q(5) D3:q(4)' },
    { lh: 'E3:h(3) C3:h(5)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/d03-bass-skips-sight.musicxml'), buildMusicXml({
  title: '过渡：低音谱号三度跳进直读',
  composer: 'PianoSpace v2 视奏过渡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { lh: 'C3:h(5) E3:h(3)' },
    { lh: 'G3:h(1) E3:h(3)' },
    { lh: 'F3:q(2) D3:q(4) E3:q(3) C3:q(5)' },
    { lh: 'D3:h(4) C3:h(5)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/c03-blind-bass.musicxml'), buildMusicXml({
  title: '盲测彩蛋：低音谱表左手陌生视奏',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  lhOnly: true,
  measures: [
    { lh: 'G3:q(1) E3:q(3) F3:q(2) D3:q(4)' },
    { lh: 'C3:q(5) E3:q(3) G3:h(1)' },
    { lh: 'F3:q(2) E3:q(3) D3:q(4) F3:q(2)' },
    { lh: 'E3:h(3) C3:h(5)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/w04a-grand-c4-symmetry.musicxml'), buildMusicXml({
  title: '闪卡：大谱表中央 C 对称定位',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  staves: 2,
  measures: [
    { lh: 'C3:h(5) F3:h(2)' },
    { rh: 'C4:h(1) G4:h(5)' },
    { lh: 'G3:h(1) C3:h(5)' },
    { rh: 'E4:h(3) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R01_DIR, 'scores/c04-blind-grand-alternate.musicxml'), buildMusicXml({
  title: '盲测彩蛋：大谱表跨行交替陌生视奏',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { lh: 'C3:q(5) E3:q(3) G3:h(1)' },
    { rh: 'G4:q(5) F4:q(4) E4:h(3)' },
    { lh: 'F3:q(2) D3:q(4) E3:h(3)' },
    { rh: 'D4:q(2) E4:q(3) C4:h(1)' },
  ],
}));

// R01 unit.json (v2.0.0)
writeJson(path.join(R01_DIR, 'unit.json'), {
  unitId: 'R01',
  level: 'Lv.1',
  stage: 'Lv.1 · 参考音入门',
  title: '识谱 · 入门：参考音与大谱表直读',
  goals: [
    '用参考音（高音 C4/G4、低音 F3/C3）与级进/三度跳进形状直读五线谱，彻底摆脱数线口诀',
    '在 100% 纯五线谱（sheet）与「先弹后听核对」纪律下建立大谱表跨行扫描与陌生盲测能力',
  ],
  prerequisites: ['piano-foundations:F01'],
  nextUnits: ['piano-integration:I01', 'piano-rhythm:B01', 'piano-foundations:F02'],
  scores: {
    S01: { file: 'scores/treble-landmarks.musicxml', title: '参考音定位（C4 / E4 / G4）' },
    P01: { file: 'scores/play-bugle-call.musicxml', title: '号角晨曲（三音参考音片段）' },
    W01A: { file: 'scores/w01a-treble-cg-flash.musicxml', title: '闪卡：C4 / G4 两地标' },
    W01B: { file: 'scores/w01b-treble-ceg-flash.musicxml', title: '闪卡：加入 E4 三音快认' },
    D01: { file: 'scores/d01-treble-ceg-rhythm.musicxml', title: '过渡：三音稳拍直读' },
    C01: { file: 'scores/c01-blind-ceg.musicxml', title: '盲测：陌生三音视奏' },
    S02: { file: 'scores/steps-skips.musicxml', title: '台阶与小跳（级进与三度跳进）' },
    P02: { file: 'scores/play-ode-rh-excerpt.musicxml', title: '欢乐颂（右手主句 4 小节）' },
    W02A: { file: 'scores/w02a-pure-steps-flash.musicxml', title: '闪卡：纯级进（线间交替）' },
    W02B: { file: 'scores/w02b-pure-skips-flash.musicxml', title: '闪卡：纯三度跳进' },
    D02: { file: 'scores/d02-steps-skips-mix.musicxml', title: '过渡：级进与三度混认' },
    C02: { file: 'scores/c02-blind-steps-skips.musicxml', title: '盲测：陌生级进跳进视奏' },
    S03: { file: 'scores/bass-walk.musicxml', title: '低音漫步（左手 C3–G3）' },
    P03: { file: 'scores/play-aura-lee-lh.musicxml', title: '温柔的爱（左手低音片段）' },
    W03A: { file: 'scores/w03a-bass-fc-flash.musicxml', title: '闪卡：低音 F3 / C3 两地标' },
    W03B: { file: 'scores/w03b-bass-steps-flash.musicxml', title: '闪卡：低音 C3–G3 级进' },
    D03: { file: 'scores/d03-bass-skips-sight.musicxml', title: '过渡：低音三度跳进直读' },
    C03: { file: 'scores/c03-blind-bass.musicxml', title: '盲测：低音陌生视奏' },
    S04: { file: 'scores/grand-staff-sight.musicxml', title: '大谱表对称锚点' },
    P04: { file: 'scores/play-volga-excerpt.musicxml', title: '伏尔加船夫曲（大谱表交替片段）' },
    W04A: { file: 'scores/w04a-grand-c4-symmetry.musicxml', title: '闪卡：大谱表中央 C 对称定位' },
    C04: { file: 'scores/c04-blind-grand-alternate.musicxml', title: '盲测：大谱表跨行交替视奏' },
  },
  lessons: [
    { lessonId: 'L01', title: '第 1 课：高音谱号与参考音 C4 / E4 / G4', file: 'L01.md', requiredSteps: ['EX-R01-L01-D1', 'EX-R01-01', 'EX-R01-P01', 'CHK-R01-01'] },
    { lessonId: 'L02', title: '第 2 课：线间交替（级进）与三度跳进（C4–G4）', file: 'L02.md', requiredSteps: ['EX-R01-L02-D1', 'EX-R01-02', 'EX-R01-P02'] },
    { lessonId: 'L03', title: '第 3 课：低音谱号与参考音 F3 / C3（左手 C3–G3）', file: 'L03.md', requiredSteps: ['EX-R01-L03-D1', 'EX-R01-04', 'EX-R01-P03'] },
    { lessonId: 'L04', title: '第 4 课：大谱表结构与跨行参考音定位', file: 'L04.md', requiredSteps: ['EX-R01-L04-D1', 'EX-R01-L04-D2', 'EX-R01-06', 'EX-R01-P04', 'CHK-R01-04'] },
  ],
  demos: {
    'DEMO-R01-01': { score: 'S01', title: '示范核对：高音参考音定位', speed: 0.85 },
    'DEMO-R01-P01': { score: 'P01', title: '示范核对：《号角晨曲》三音片段', speed: 0.85 },
    'DEMO-R01-02': { score: 'S02', title: '示范核对：台阶与小跳', speed: 0.85 },
    'DEMO-R01-P02': { score: 'P02', title: '示范核对：《欢乐颂》右手主句', speed: 0.9 },
    'DEMO-R01-03': { score: 'S03', title: '示范核对：低音漫步（左手）', speed: 0.85 },
    'DEMO-R01-P03': { score: 'P03', title: '示范核对：《温柔的爱》左手旋律', speed: 0.85 },
    'DEMO-R01-04': { score: 'S04', title: '示范核对：大谱表对称锚点', speed: 0.85 },
    'DEMO-R01-P04': { score: 'P04', title: '示范核对：《伏尔加船夫曲》交替片段', speed: 0.85 },
  },
  exercises: {
    // L01 (6 visible)
    'EX-R01-L01-W1': mkSheetWait('W01A', '闪卡热身：下加一线 C4 与第 2 线 G4 秒认', 'R', { maxWrongCount: 1 }),
    'EX-R01-L01-W2': mkSheetWait('W01B', '闪卡热身：加入第 1 线 E4 三音快认', 'R', { maxWrongCount: 1 }),
    'EX-R01-L01-D1': mkSheetRhythm('D01', '过渡直读：C4 / E4 / G4 稳拍视奏', 'R', { speed: 0.85 }),
    'EX-R01-01': mkSheetWait('S01', '纯五线谱等我弹：一眼定位 C4 / E4 / G4', 'R', { maxWrongCount: 1 }),
    'EX-R01-P01': mkSheetRhythm('P01', '视奏实战：《号角晨曲》纯谱面跟拍', 'R', { speed: 0.85 }),
    'EX-R01-L01-C1': mkSheetRhythm('C01', '盲测彩蛋：陌生三音无示范直接视奏', 'R', { speed: 0.85 }),

    // L02 (6 visible)
    'EX-R01-L02-W1': mkSheetWait('W02A', '闪卡热身：纯线间交替级进（C4–G4）', 'R', { maxWrongCount: 1 }),
    'EX-R01-L02-W2': mkSheetWait('W02B', '闪卡热身：纯线→线 / 间→间三度跳进', 'R', { maxWrongCount: 1 }),
    'EX-R01-L02-D1': mkSheetWait('D02', '过渡认形：级进与三度跳进混合直读', 'R', { maxWrongCount: 2 }),
    'EX-R01-02': mkSheetWait('S02', '纯五线谱等我弹：级进与三度跳进（C4–G4）', 'R', { maxWrongCount: 2 }),
    'EX-R01-P02': mkSheetRhythm('P02', '视奏实战：《欢乐颂》右手主句纯谱面跟拍', 'R', { speed: 0.9 }),
    'EX-R01-L02-C1': mkSheetRhythm('C02', '盲测彩蛋：陌生级进跳进直接视奏', 'R', { speed: 0.85 }),

    // L03 (6 visible)
    'EX-R01-L03-W1': mkSheetWait('W03A', '闪卡热身：低音第 4 线 F3 与第 2 间 C3', 'L', { maxWrongCount: 1, otherHand: false }),
    'EX-R01-L03-W2': mkSheetWait('W03B', '闪卡热身：低音谱号 C3–G3 线间级进', 'L', { maxWrongCount: 1, otherHand: false }),
    'EX-R01-L03-D1': mkSheetWait('D03', '过渡认形：低音谱号三度跳进直读', 'L', { maxWrongCount: 2, otherHand: false }),
    'EX-R01-04': mkSheetWait('S03', '纯五线谱等我弹：低音谱号左手 C3–G3', 'L', { maxWrongCount: 2 }),
    'EX-R01-P03': mkSheetRhythm('P03', '视奏实战：《温柔的爱》左手低音旋律', 'L', { speed: 0.9 }),
    'EX-R01-L03-C1': mkSheetRhythm('C03', '盲测彩蛋：低音谱表左手陌生直读', 'L', { speed: 0.85, otherHand: false }),

    // L04 (6 visible + 1 REM)
    'EX-R01-L04-W1': mkSheetWait('W04A', '闪卡热身：大谱表中央 C 对称锚点扫视', 'both', { maxWrongCount: 1 }),
    'EX-R01-L04-D1': mkSheetWait('S04', '分行预扫：《大谱表对称锚点》右手高音行', 'R', { maxWrongCount: 1 }),
    'EX-R01-L04-D2': mkSheetWait('S04', '分行预扫：《大谱表对称锚点》左手低音行', 'L', { maxWrongCount: 1 }),
    'EX-R01-06': mkSheetWait('S04', '纯五线谱等我弹：大谱表上下行交替锚点', 'both', { maxWrongCount: 2 }),
    'EX-R01-P04': mkSheetRhythm('P04', '视奏实战：《伏尔加船夫曲》大谱表扫行跟拍', 'both', {
      speed: 0.85,
      remediationRef: 'REM-R01-P04',
    }),
    'REM-R01-P04': mkSheetRhythm('P04', '慢速补练（0.75×）：《伏尔加船夫曲》大谱表交替', 'both', { speed: 0.75 }),
    'EX-R01-L04-C1': mkSheetRhythm('C04', '盲测彩蛋：大谱表跨行交替陌生直读', 'both', { speed: 0.85 }),
  },
  selfChecks: {
    'CHK-R01-01': {
      title: '参考音视觉直觉自查',
      prompt: '看到下加一线、第 1 线、第 2 线时，是否能一眼认出 C4 / E4 / G4，而没有逐条默背口诀数线？',
    },
    'CHK-R01-04': {
      title: '大谱表提前扫行自查',
      prompt: '上一小节快结束时，眼睛是否提前半拍看向另一行谱表的首音，全程基本做到不低头盯手？',
    },
  },
});

// R01 Lessons (L01–L04, Paradigm D Play-First 5 Stages)
writeMd(path.join(R01_DIR, 'L01.md'), [
  '# 第 1 课：高音谱号与参考音 C4 / E4 / G4',
  '',
  '## 阶段 1 · 视觉锚点闪卡快认（C4 / E4 / G4）',
  '',
  '识谱线全程采用**纯五线谱（无瀑布流）**。不用死背数线口诀，只需一眼锁死两枚坐标：**下加一线 `C4`（1 指）**与高音谱号螺旋圈住的 **第 2 线 `G4`（5 指）**，夹在正中第 1 线就是 **`E4`（3 指）**！',
  '',
  '![高音谱号参考音 C4 E4 G4 定位示意](media/treble-landmarks.svg)',
  '',
  '先刷两张 4 小节闪卡，让眼睛建立瞬时坐标反射：',
  '',
  ...block('exercise', 'EX-R01-L01-W1'),
  ...block('exercise', 'EX-R01-L01-W2'),
  '## 阶段 2 · 预读清单与三音稳拍直读',
  '',
  '开弹前 10 秒先扫：4/4 拍、无升降号、右手 1/3/5 指稳放 `C4/E4/G4`。眼睛盯谱不低头盯手，稳拍直读三音过渡句：',
  '',
  ...block('exercise', 'EX-R01-L01-D1'),
  '## 阶段 3 · 技能视奏短练（先弹后听核对）',
  '',
  '坚持「**先看谱实弹、再点示范核对**」反背谱纪律，先用眼睛读完《高音地标》再听示范验证：',
  '',
  ...block('exercise', 'EX-R01-01'),
  ...block('demo', 'DEMO-R01-01'),
  '## 阶段 4 · 课末视奏实战：《号角晨曲》',
  '',
  '全曲 4 小节只含 `C4 / E4 / G4`。先看谱稳拍一次弹完，再听示范核对并完成直觉自查：',
  '',
  ...block('exercise', 'EX-R01-P01'),
  ...block('demo', 'DEMO-R01-P01'),
  ...block('self-check', 'CHK-R01-01'),
  '## 阶段 5 · 陌生三音盲测彩蛋（推荐可选）',
  '',
  '下面是一段从未听过的 4 小节陌生三音谱（无前置示范），直接打开靠眼睛一次视奏通关吧！',
  '',
  ...block('exercise', 'EX-R01-L01-C1'),
]);

writeMd(path.join(R01_DIR, 'L02.md'), [
  '# 第 2 课：线间交替（级进）与三度跳进（C4–G4）',
  '',
  '## 阶段 1 · 形状闪卡快认：级进 vs 三度跳进',
  '',
  '高手读谱看的是**相邻音符的几何形状**而非字母：**线→间 / 间→线**紧贴移动是**级进**（相邻手指）；**线→线 / 间→间**跨一格是**三度跳进**（隔一根手指）。',
  '',
  '![五线谱级进与三度跳进视觉形状对比](media/steps-vs-skips.svg)',
  '',
  '先分别刷纯级进与纯三度跳进两张闪卡，养成“看形直接落指”直觉：',
  '',
  ...block('exercise', 'EX-R01-L02-W1'),
  ...block('exercise', 'EX-R01-L02-W2'),
  '## 阶段 2 · 预读清单与混合认形过渡',
  '',
  '右手稳放 `C4–G4` 全程不移位，开弹前先扫清哪几拍是跨格三度跳，眼睛始终提前看下一颗音：',
  '',
  ...block('exercise', 'EX-R01-L02-D1'),
  '## 阶段 3 · 技能视奏短练：《台阶与小跳》（先弹后核对）',
  '',
  '直接看谱形状完成等我弹，弹完再听示范核对：',
  '',
  ...block('exercise', 'EX-R01-02'),
  ...block('demo', 'DEMO-R01-02'),
  '## 阶段 4 · 课末视奏实战：贝多芬《欢乐颂》右手主句',
  '',
  '从第 1 线 `E4（3 指）` 起步，整段几乎全是顺滑的线间交替级进！直接看谱跟拍弹出名曲，再听示范欣赏：',
  '',
  ...block('exercise', 'EX-R01-P02'),
  ...block('demo', 'DEMO-R01-P02'),
  '## 阶段 5 · 陌生级进跳进盲测彩蛋（推荐可选）',
  '',
  '无示范直读 4 小节陌生级进＋三度跳进短句，检验你的看形读谱反应：',
  '',
  ...block('exercise', 'EX-R01-L02-C1'),
]);

writeMd(path.join(R01_DIR, 'L03.md'), [
  '# 第 3 课：低音谱号与参考音 F3 / C3（左手 C3–G3）',
  '',
  '## 阶段 1 · 低音地标闪卡快认（F3 / C3）',
  '',
  '打破对低音谱号的畏惧！低音谱号右侧两点正好夹住 **第 4 线 `F3`（左手 2 指）**，**第 2 间就是 `C3`（5 指）**。注意左手音符往上走＝往大拇指方向移动！',
  '',
  '![低音谱号参考音 F3 C3 与左手 C 手位示意](media/bass-landmarks.svg)',
  '',
  '先刷两张低音闪卡，把 `F3 / C3` 与 `C3–G3` 线间级进读顺：',
  '',
  ...block('exercise', 'EX-R01-L03-W1'),
  ...block('exercise', 'EX-R01-L03-W2'),
  '## 阶段 2 · 低音三度跳进过渡',
  '',
  '左手 5–1 指稳放 `C3–G3`，不低头盯手，看“同在线 / 同在间”形状直读低音三度跳进：',
  '',
  ...block('exercise', 'EX-R01-L03-D1'),
  '## 阶段 3 · 技能视奏短练：《低音漫步》（先弹后核对）',
  '',
  '直接盯住下行低音谱表完成等我弹，再点示范核对：',
  '',
  ...block('exercise', 'EX-R01-04'),
  ...block('demo', 'DEMO-R01-03'),
  '## 阶段 4 · 课末视奏实战：《温柔的爱》左手低音旋律',
  '',
  '像大提琴一样温暖歌唱的 4 小节左手旋律，留意开头 `C3→E3` 三度小跳，弹完再听示范验证：',
  '',
  ...block('exercise', 'EX-R01-P03'),
  ...block('demo', 'DEMO-R01-P03'),
  '## 阶段 5 · 低音陌生盲测彩蛋（推荐可选）',
  '',
  '检验独立读低音谱表的真正功力——无示范直读 4 小节全新左手旋律：',
  '',
  ...block('exercise', 'EX-R01-L03-C1'),
]);

writeMd(path.join(R01_DIR, 'L04.md'), [
  '# 第 4 课：大谱表结构与跨行参考音定位',
  '',
  '## 阶段 1 · 大谱表对称锚点闪卡',
  '',
  '左侧大括号把高音与低音谱表连成**大谱表**：上行右手、下行左手，中央 `C4` 居中作桥梁。当前小节将结束时，眼睛要提前半拍跳向另一行首音！',
  '',
  '![钢琴大谱表结构与中央 C 桥梁示意](media/grand-staff.svg)',
  '',
  '先刷 4 小节对称锚点闪卡，适应上下两行视线切换：',
  '',
  ...block('exercise', 'EX-R01-L04-W1'),
  '## 阶段 2 · 分行预扫：单读高音行与低音行',
  '',
  '把《大谱表对称锚点》先分别单扫高音行与低音行，做到每行锚点零犹豫：',
  '',
  ...block('exercise', 'EX-R01-L04-D1'),
  ...block('exercise', 'EX-R01-L04-D2'),
  '## 阶段 3 · 技能视奏短练：《大谱表对称锚点》（先弹后核对）',
  '',
  '双手同时摆在 `C3–G3` 与 `C4–G4`，按奇偶小节上下行交替直读，弹完听示范核对：',
  '',
  ...block('exercise', 'EX-R01-06'),
  ...block('demo', 'DEMO-R01-04'),
  '## 阶段 4 · R01 结业视奏：《伏尔加船夫曲》交替片段',
  '',
  '左手沉稳问句与右手清亮应答无缝接力（可按需点 `0.75×` 补练），弹完核对示范并完成 `R01` 结业自查：',
  '',
  ...block('exercise', 'EX-R01-P04'),
  ...block('demo', 'DEMO-R01-P04'),
  ...block('self-check', 'CHK-R01-04'),
  '## 阶段 5 · 跨行交替盲测彩蛋（推荐可选）',
  '',
  '不听示范、直接跨行视奏 4 小节陌生大谱表交替小曲，为进入 `R02` 做好准备：',
  '',
  ...block('exercise', 'EX-R01-L04-C1'),
]);

// ============================================================================
// 3. Unit R02: 5 New SVGs + 27 MusicXMLs (10 S/P + 17 flashcard/dual-key/blind)
// ============================================================================
writeUtf8(path.join(R02_DIR, 'media/ledger-lines-guide.svg'), renderStaffDiagram({
  ariaLabel: '大谱表对称参考音 G2 C3 F3 C4 G4 C5 C6 加线全景锚点图',
  title: '对称参考音全景（G2–C6）：记住 7 颗坐标，高音上加二线 C6 也能 1 秒认出',
  subtitle: '以中央 C4 为对称中心：往下对称 F3→C3→G2，往上对称 G4→C5→C6（上加二线）',
  grandStaff: true,
  items: [
    { pitch: 'G2', staff: 2, tone: 'lh', label: 'G2\n第1线' },
    { pitch: 'C3', staff: 2, tone: 'lh', label: 'C3\n第2间' },
    { pitch: 'F3', staff: 2, tone: 'lh', label: 'F3\n第4线' },
    { pitch: 'C4', staff: 1, tone: 'blue', label: 'C4\n中央C' },
    { pitch: 'G4', staff: 1, tone: 'rh', label: 'G4\n第2线' },
    { pitch: 'C5', staff: 1, tone: 'rh', label: 'C5\n第3间' },
    { pitch: 'C6', staff: 1, tone: 'red', label: 'C6\n上加二线' },
  ],
  footer: '对称秘诀：低音下加二线 C2 与高音上加二线 C6 互为镜像；中间的 C3、C4、C5 是最稳的定位桩。',
}));

writeUtf8(path.join(R02_DIR, 'media/intervals-4th-5th-8ve.svg'), renderStaffDiagram({
  ariaLabel: '二度三度四度五度八度五线谱几何形状对照图',
  title: '音程几何形状铁律：奇数（3/5 度）同在线或同在间，偶数（2/4/8 度）一线一间',
  subtitle: '看清两个音头之间的视觉跨度，直接映射手指跨度，速度远超逐音念字母',
  clef: 'treble',
  items: [
    { pitches: ['C4', 'D4'], tone: 'muted', stem: 'none', topLabel: '一线一间', label: '二度\n紧挨' },
    { pitches: ['C4', 'E4'], tone: 'lh', stem: 'none', topLabel: '同在线', label: '三度\n隔1键' },
    { pitches: ['C4', 'F4'], tone: 'blue', stem: 'none', topLabel: '一线一间', label: '四度\n跨4白键' },
    { pitches: ['C4', 'G4'], tone: 'rh', stem: 'none', topLabel: '同在线', label: '五度\n1到5指' },
    { pitches: ['C4', 'C5'], tone: 'red', stem: 'none', topLabel: '一线一间', label: '八度\n同音名' },
  ],
  footer: '实战口诀：见到 C4→F4 一线一间且稍宽就是纯四度；C4→G4 同在线跨两线就是纯五度（1–5 指刚好够到）。',
}));

writeUtf8(path.join(R02_DIR, 'media/accidentals-rules.svg'), renderStaffDiagram({
  ariaLabel: '临时升降还原号同小节生效与跨小节线失效规则示意图',
  title: '临时记号 4 条铁律：写在音符左侧、本小节有效、遇 ♮ 取消、过小节线自动失效',
  subtitle: '对比第 1 小节与第 2 小节的 F 音变化，再也不会漏弹第二个升音或忘还原',
  clef: 'treble',
  timeSig: { beats: 4, beatType: 4 },
  barlines: [{ xRatio: 0.62, type: 'single' }, { xRatio: 0.98, type: 'final' }],
  items: [
    { pitch: 'F#4', xRatio: 0.10, tone: 'rh', accidental: '#', topLabel: '标 ♯', label: '弹 F♯4' },
    { pitch: 'F#4', xRatio: 0.28, tone: 'rh', topLabel: '同小节延续', label: '仍弹 F♯4！' },
    { pitch: 'F4', xRatio: 0.48, tone: 'blue', accidental: 'n', topLabel: '遇 ♮ 取消', label: '立刻回 F4' },
    { pitch: 'F4', xRatio: 0.78, tone: 'lh', topLabel: '跨过小节线', label: '自动恢复 F4' },
  ],
  footer: '注意：临时记号只管「同一小节内的同一八度音高」，跨过竖直小节线立刻清零。',
}));

writeUtf8(path.join(R02_DIR, 'media/key-sigs-g-f.svg'), renderStaffDiagram({
  ariaLabel: 'G 大调 1 升号 F 升与 F 大调 1 降号 B 降在谱表上的标准位置图',
  title: '高频双调号视觉坐标：G 大调（1♯ 挂在 F 线）与 F 大调（1♭ 挂在 B 线）',
  subtitle: '开弹前 1 秒先扫谱号右侧：1 个升号就锁死全曲 F♯，1 个降号就锁死全曲 B♭',
  grandStaff: true,
  barlines: [{ xRatio: 0.50, type: 'double' }],
  items: [
    { pitch: 'F#5', staff: 1, xRatio: 0.16, tone: 'rh', accidental: '#', label: '高音第5线\nF♯' },
    { pitch: 'F#3', staff: 2, xRatio: 0.34, tone: 'rh', accidental: '#', label: '低音第4线\nF♯' },
    { pitch: 'Bb4', staff: 1, xRatio: 0.66, tone: 'blue', accidental: 'b', label: '高音第3线\nB♭' },
    { pitch: 'Bb2', staff: 2, xRatio: 0.84, tone: 'blue', accidental: 'b', label: '低音第2线\nB♭' },
  ],
  brackets: [
    { fromXRatio: 0.06, toXRatio: 0.44, label: 'G 大调：1♯（全曲所有 F → F♯）', tone: 'rh' },
    { fromXRatio: 0.56, toXRatio: 0.94, label: 'F 大调：1♭（全曲所有 B → B♭）', tone: 'blue' },
  ],
  footer: '区别于临时记号：谱头调号对「全曲所有八度」持续生效，直到出现还原号 ♮ 或换调。',
}));

writeUtf8(path.join(R02_DIR, 'media/roadmap-endings.svg'), renderStaffDiagram({
  ariaLabel: '反复记号与第一房子第二房子跳房子路线图',
  title: '乐谱交通标志：1. / 2. 跳房子反复路线（第 1 遍走 1.，第 2 遍跳过 1. 进 2.）',
  subtitle: '完整演奏顺序：M1 → M2 → [1. 房子] → 折返 M1 → M2 → 跳过 1. → [2. 房子结束]',
  clef: 'treble',
  barlines: [
    { xRatio: 0.25, type: 'single' },
    { xRatio: 0.50, type: 'single' },
    { xRatio: 0.74, type: 'repeat-end' },
    { xRatio: 0.98, type: 'final' },
  ],
  items: [
    { pitch: 'C4', xRatio: 0.12, tone: 'blue', label: 'M1 起点' },
    { pitch: 'E4', xRatio: 0.37, tone: 'blue', label: 'M2 主段' },
    { pitch: 'G4', xRatio: 0.61, tone: 'rh', label: '第1遍走这里\n遇反复折返' },
    { pitch: 'C5', xRatio: 0.86, tone: 'lh', label: '第2遍直跳\n稳稳结束' },
  ],
  brackets: [
    { fromXRatio: 0.52, toXRatio: 0.72, label: '1. 第一房子', tone: 'rh' },
    { fromXRatio: 0.76, toXRatio: 0.96, label: '2. 第二房子', tone: 'lh' },
  ],
  footer: '其他常见路标：D.C. al Fine = 从头反复到 Fine 结束；rit. = 结尾处自然渐慢。',
}));

// R02 Preserved Scores (S05–S09, P05–P09)
writeUtf8(path.join(R02_DIR, 'scores/ledger-cruise.musicxml'), buildMusicXml({
  title: '高低巡航（G2–C6 参考音）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { lh: 'G2:h(5) C3:h(2)' },
    { lh: 'F3:h(1) R:h', rh: 'R:h C4:h(1)' },
    { rh: 'G4:h(2) C5:h(5)' },
    { rh: 'G5:h(2) C6:h(5)' },
    { rh: 'C5:h(5) G4:h(2)' },
    { lh: 'G2:h(5) C3:h(2)', rh: 'R:h C4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/play-bluebells-scotland.musicxml'), buildMusicXml({
  title: '苏格兰的蓝铃花（高音扩展片段）',
  composer: '苏格兰传统民谣（公版旋律，PianoSpace C5 读谱简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 82,
  measures: [
    { rh: 'C5:h(5) B4:q(4) A4:q(3)' },
    { rh: 'G4:h(2) A4:q(3) B4:q(4)' },
    { rh: 'C5:q(5) G4:q(2) E4:q(1) G4:q(2)' },
    { rh: 'A4:q(3) B4:q(4) C5:h(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/wide-leaps-sight.musicxml'), buildMusicXml({
  title: '宽步跳跃（四度、五度与八度）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'C4:h(1) F4:h(4)' },
    { rh: 'C4:h(1) G4:h(5)' },
    { rh: 'C4:h(1) C5:h(5)' },
    { rh: 'G4:h(2) C5:h(5)' },
    { rh: 'D4:h(1) G4:h(4)' },
    { rh: 'G4:h(5) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/play-bridal-chorus-4th.musicxml'), buildMusicXml({
  title: '婚礼进行曲（纯四度开篇 4 小节）',
  composer: 'R. Wagner（公版旋律，PianoSpace C 调纯四度简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'G4:q(1) C5:h(3) C5:q(3)' },
    { rh: 'G4:q(1) D5:h(4) B4:q(2)' },
    { rh: 'G4:q(1) C5:q(3) E5:q(5) D5:q(4)' },
    { rh: 'C5:q(3) B4:q(2) C5:h(3)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/accidental-glint.musicxml'), buildMusicXml({
  title: '黑键微光（临时升降与还原）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'E4:q(2) F#4:q(3) G4:q(4) F#4:q(3)' },
    { rh: 'G4:q(4) F4:q(3) E4:h(2)' },
    { rh: 'E4:q(2) F#4:q(3) F4:q(3) E4:q(2)' },
    { rh: 'G4:q(3) Bb4:q(5) A4:q(4) Bb4:q(5)' },
    { rh: 'A4:q(4) B4:q(5) G4:h(3)' },
    { rh: 'F4:q(4) E4:q(3) D4:q(2) C4:q(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/play-turkish-march-intro.musicxml'), buildMusicXml({
  title: '土耳其进行曲（A 小调开篇 4 小节）',
  composer: 'W. A. Mozart（公版旋律，PianoSpace 慢速临时升号简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'B4:e(4) A4:e(3) G#4:e(2) A4:e(3) C5:h(5)' },
    { rh: 'D5:e(4) C5:e(3) B4:e(2) C5:e(3) E5:h(5)' },
    { rh: 'E5:q(5) D5:q(4) C5:q(3) B4:q(2)' },
    { rh: 'C5:q(3) B4:q(2) A4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/key-sig-switch.musicxml'), buildMusicXml({
  title: '一升一降切换（G 大调 → F 大调）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 1,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'G4:q(2) A4:q(3) B4:q(4) G4:q(2)' },
    { rh: 'A4:q(3) G4:q(2) F#4:h(1)' },
    { rh: 'G4:q(2) A4:q(3) B4:q(4) A4:q(3)' },
    { rh: 'F#4:h(1) G4:h(2)' },
    { keyFifths: -1, rh: 'F4:q(1) G4:q(2) A4:q(3) Bb4:q(4)' },
    { rh: 'C5:h(5) Bb4:h(4)' },
    { rh: 'A4:q(3) Bb4:q(4) A4:q(3) G4:q(2)' },
    { rh: 'G4:h(2) F4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/play-red-river-valley-f.musicxml'), buildMusicXml({
  title: '红河谷（F 大调双手片段）',
  composer: '北美传统民谣（公版旋律，PianoSpace F 大调简编）',
  keyFifths: -1,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'A4:q(3) A4:q G4:q(2) A4:q(3)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'G4:q(2) F4:q(1) A4:h(3)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'Bb4:q(4) Bb4:q A4:q(3) G4:q(2)', lh: 'Bb2:h(2) C3:h(1)' },
    { rh: 'A4:q(3) G4:q(2) F4:h(1)', lh: 'C3:h(1) F2:h(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/ending-roadmap.musicxml'), buildMusicXml({
  title: '路线闯关（1. / 2. 跳房子反复）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 82,
  measures: [
    { repeatStart: true, rh: 'C4:q(1) D4:q(2) E4:q(3) G4:q(5)' },
    { rh: 'F4:q(4) E4:q(3) D4:h(2)' },
    { ending: '1', repeatEnd: true, rh: 'E4:q(3) F4:q(4) G4:h(5)' },
    { ending: '2', rh: 'E4:q(3) D4:q(2) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/play-cancan-endings.musicxml'), buildMusicXml({
  title: '康康舞曲（含 1./2. 跳房子简编）',
  composer: 'J. Offenbach（公版旋律，PianoSpace 跳房子反复简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 92,
  measures: [
    { repeatStart: true, rh: 'C4:h(1) D4:q(2) F4:q(4)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'E4:q(3) D4:q(2) G4:h(5)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'G4:q(4) A4:q(5) E4:q(2) F4:q(3)', lh: 'F3:h(2) C3:h(5)' },
    { rh: 'D4:h(1) D4:q(1) F4:q(3)', lh: 'G3:h(1) G3:h(1)' },
    { ending: '1', repeatEnd: true, rh: 'E4:q(2) D4:q(1) G4:h(5)', lh: 'G3:h(1) C3:h(5)' },
    { ending: '2', rh: 'E4:q(3) D4:q(2) C4:h(1)', lh: 'G3:h(1) C3:h(5)' },
  ],
}));

// R02 New v2.0.0 Flashcards, Dual-Key Interleaved Drills & Blind Eggs (17 scores)
writeUtf8(path.join(R02_DIR, 'scores/w05a-treble-ledger-flash.musicxml'), buildMusicXml({
  title: '闪卡：高音上加线 A5 与 C6 快认',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  measures: [
    { rh: 'C5:h(1) G5:h(3)' },
    { rh: 'A5:h(4) C6:h(5)' },
    { rh: 'C6:h(5) A5:h(4)' },
    { rh: 'G5:h(3) C5:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/w05b-bass-ledger-flash.musicxml'), buildMusicXml({
  title: '闪卡：低音下沿 G2 与 C3 快认',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  lhOnly: true,
  measures: [
    { lh: 'G2:h(5) C3:h(2)' },
    { lh: 'C3:h(2) F3:h(1)' },
    { lh: 'F3:h(1) G2:h(5)' },
    { lh: 'C3:h(2) G2:h(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/d05-ledger-both-sight.musicxml'), buildMusicXml({
  title: '过渡：双行对称加线交替定位',
  composer: 'PianoSpace v2 视奏过渡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { lh: 'G2:h(5) C3:h(2)' },
    { rh: 'C5:h(1) A5:h(4)' },
    { rh: 'C6:h(5) G5:h(2)' },
    { lh: 'F3:h(1) G2:h(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/c05-blind-ledger.musicxml'), buildMusicXml({
  title: '盲测彩蛋：高音扩展区陌生视奏',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'G4:q(1) C5:q(3) B4:q(2) C5:q(3)' },
    { rh: 'D5:h(4) E5:h(5)' },
    { rh: 'C5:q(3) A4:q(2) G4:q(1) B4:q(2)' },
    { rh: 'C5:h(3) G4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/w06a-4th-vs-5th-flash.musicxml'), buildMusicXml({
  title: '闪卡：纯四度（一线一间）vs 纯五度（同在线间）',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:h(1) F4:h(4)' },
    { rh: 'C4:h(1) G4:h(5)' },
    { rh: 'D4:h(1) G4:h(4)' },
    { rh: 'D4:h(1) A4:h(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/w06b-octave-frame-flash.musicxml'), buildMusicXml({
  title: '闪卡：八度宽框视觉跨距直觉',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:h(1) C5:h(5)' },
    { rh: 'D4:h(1) D5:h(5)' },
    { rh: 'E4:h(1) E5:h(5)' },
    { rh: 'C5:h(5) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/d06-wide-intervals-mix.musicxml'), buildMusicXml({
  title: '过渡：四度、五度与八度混合直读',
  composer: 'PianoSpace v2 视奏过渡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'G4:q(1) C5:q(3) D5:q(4) G4:q(1)' },
    { rh: 'A4:h(2) D5:h(5)' },
    { rh: 'C4:h(1) G4:h(4)' },
    { rh: 'C4:h(1) C5:h(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/c06-blind-intervals.musicxml'), buildMusicXml({
  title: '盲测彩蛋：陌生宽音程直读小曲',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { rh: 'C4:q(1) F4:q(4) G4:q(5) C4:q(1)' },
    { rh: 'G4:q(1) C5:q(4) D5:h(5)' },
    { rh: 'C5:q(5) G4:q(2) F4:q(1) C5:q(5)' },
    { rh: 'G4:h(2) C5:h(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/w07a-accidental-same-bar.musicxml'), buildMusicXml({
  title: '闪卡：同小节临时 ♯ / ♭ 隐形延续',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  measures: [
    { rh: 'E4:q(1) F#4:q(2) G4:q(3) F#4:q(2)' },
    { rh: 'G4:q(3) A4:q(4) Bb4:q(5) Bb4:q(5)' },
    { rh: 'A4:q(3) G#4:q(2) A4:q(3) G#4:q(2)' },
    { rh: 'A4:h(3) E4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/w07b-accidental-barline-cancel.musicxml'), buildMusicXml({
  title: '闪卡：过小节线自动失效与 ♮ 立即取消',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  measures: [
    { rh: 'E4:q(2) F#4:q(3) G4:h(4)' },
    { rh: 'F4:q(3) E4:q(2) D4:h(1)' },
    { rh: 'E4:q(2) F#4:q(3) F4:q(3) E4:q(2)' },
    { rh: 'D4:h(2) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/d07-accidental-traps.musicxml'), buildMusicXml({
  title: '过渡：临时升降与还原综合雷达',
  composer: 'PianoSpace v2 视奏过渡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'A4:q(3) G#4:q(2) A4:q(3) B4:q(4)' },
    { rh: 'G4:q(2) A4:q(3) F#4:h(1)' },
    { rh: 'F4:q(1) G4:q(2) Bb4:q(4) A4:q(3)' },
    { rh: 'B4:h(5) C5:h(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/c07-blind-accidentals.musicxml'), buildMusicXml({
  title: '盲测彩蛋：陌生临时变音直读',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'C4:q(1) D#4:q(2) E4:q(3) D#4:q(2)' },
    { rh: 'E4:q(3) D4:q(2) C4:h(1)' },
    { rh: 'G4:q(4) F#4:q(3) F4:q(3) E4:q(2)' },
    { rh: 'D4:h(2) C4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/w08a-g-major-only-wait.musicxml'), buildMusicXml({
  title: '双轨 A：纯 G 大调（1♯: F♯）单调微练',
  composer: 'PianoSpace v2 双调号微练谱',
  keyFifths: 1,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'G4:q(2) A4:q(3) B4:q(4) A4:q(3)' },
    { rh: 'G4:q(2) F#4:q(1) G4:h(2)' },
    { rh: 'B4:q(4) A4:q(3) G4:q(2) F#4:q(1)' },
    { rh: 'G4:h(2) D4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/d08a-g-major-rhythm.musicxml'), buildMusicXml({
  title: '双轨 A 巩固：G 大调（1♯）稳拍视奏短句',
  composer: 'PianoSpace v2 双调号视奏谱',
  keyFifths: 1,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'D4:q(1) G4:q(3) F#4:q(2) G4:q(3)' },
    { rh: 'A4:q(4) B4:q(5) A4:h(4)' },
    { rh: 'G4:q(3) F#4:q(2) G4:q(3) A4:q(4)' },
    { rh: 'F#4:h(2) G4:h(3)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/d08b-f-major-only-wait.musicxml'), buildMusicXml({
  title: '双轨 B：纯 F 大调（1♭: B♭）单调微练',
  composer: 'PianoSpace v2 双调号微练谱',
  keyFifths: -1,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'F4:q(1) G4:q(2) A4:q(3) Bb4:q(4)' },
    { rh: 'C5:h(5) Bb4:h(4)' },
    { rh: 'A4:q(3) G4:q(2) Bb4:q(4) A4:q(3)' },
    { rh: 'G4:h(2) F4:h(1)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/c08-blind-g-major-both.musicxml'), buildMusicXml({
  title: '盲测彩蛋：G 大调（1♯）双手陌生视奏',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 1,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'G4:q(2) B4:q(4) A4:q(3) G4:q(2)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'F#4:q(1) G4:q(2) A4:h(3)', lh: 'D3:w(1)' },
    { rh: 'B4:q(4) A4:q(3) G4:q(2) F#4:q(1)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'G4:w(2)', lh: 'G2:w(5)' },
  ],
}));

writeUtf8(path.join(R02_DIR, 'scores/w09a-simple-repeat-sign.musicxml'), buildMusicXml({
  title: '热身：极简双点反复记号不停顿回头',
  composer: 'PianoSpace v2 微练谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { repeatStart: true, rh: 'C4:q(1) E4:q(3) G4:q(5) E4:q(3)' },
    { repeatEnd: true, rh: 'F4:q(4) D4:q(2) C4:h(1)' },
  ],
}));

// R02 unit.json (v2.0.0)
writeJson(path.join(R02_DIR, 'unit.json'), {
  unitId: 'R02',
  level: 'Lv.2',
  stage: 'Lv.2 · 音程与调号',
  title: '识谱 · 基础：音域扩展、音程与调号',
  goals: [
    '在 100% 纯五线谱视图下掌握 G2–C6 加线锚点与四/五/八度音程几何形状直觉',
    '通过双调号穿插熟练驾驭临时升降还原号、G 大调（1♯）、F 大调（1♭）与 1./2. 跳房子反复路线',
  ],
  prerequisites: ['R01', 'piano-foundations:F02'],
  nextUnits: ['piano-play-melody:PM02', 'R03'],
  scores: {
    S05: { file: 'scores/ledger-cruise.musicxml', title: '高低巡航（G2–C6 参考音）' },
    P05: { file: 'scores/play-bluebells-scotland.musicxml', title: '苏格兰的蓝铃花（高音扩展）' },
    W05A: { file: 'scores/w05a-treble-ledger-flash.musicxml', title: '闪卡：高音上加线 A5 / C6' },
    W05B: { file: 'scores/w05b-bass-ledger-flash.musicxml', title: '闪卡：低音 G2 / C3 定位' },
    D05: { file: 'scores/d05-ledger-both-sight.musicxml', title: '过渡：双行对称加线交替' },
    C05: { file: 'scores/c05-blind-ledger.musicxml', title: '盲测：高音扩展区陌生视奏' },
    S06: { file: 'scores/wide-leaps-sight.musicxml', title: '宽步跳跃（四/五/八度）' },
    P06: { file: 'scores/play-bridal-chorus-4th.musicxml', title: '婚礼进行曲（纯四度开篇）' },
    W06A: { file: 'scores/w06a-4th-vs-5th-flash.musicxml', title: '闪卡：纯四度 vs 纯五度辨认' },
    W06B: { file: 'scores/w06b-octave-frame-flash.musicxml', title: '闪卡：八度跨距直觉' },
    D06: { file: 'scores/d06-wide-intervals-mix.musicxml', title: '过渡：混合宽音程直读' },
    C06: { file: 'scores/c06-blind-intervals.musicxml', title: '盲测：宽音程陌生视奏' },
    S07: { file: 'scores/accidental-glint.musicxml', title: '黑键微光（临时升降与还原）' },
    P07: { file: 'scores/play-turkish-march-intro.musicxml', title: '土耳其进行曲（A 小调开篇）' },
    W07A: { file: 'scores/w07a-accidental-same-bar.musicxml', title: '闪卡：同小节临时变音延续' },
    W07B: { file: 'scores/w07b-accidental-barline-cancel.musicxml', title: '闪卡：过小节线失效与 ♮ 取消' },
    D07: { file: 'scores/d07-accidental-traps.musicxml', title: '过渡：综合临时变音雷达' },
    C07: { file: 'scores/c07-blind-accidentals.musicxml', title: '盲测：临时变音陌生视奏' },
    S08: { file: 'scores/key-sig-switch.musicxml', title: '一升一降切换（G → F）' },
    P08: { file: 'scores/play-red-river-valley-f.musicxml', title: '红河谷（F 大调双手）' },
    W08A: { file: 'scores/w08a-g-major-only-wait.musicxml', title: '双轨 A：纯 G 调 F♯ 微练' },
    D08A: { file: 'scores/d08a-g-major-rhythm.musicxml', title: '双轨 A：G 调视奏短句' },
    D08B: { file: 'scores/d08b-f-major-only-wait.musicxml', title: '双轨 B：纯 F 调 B♭ 微练' },
    C08: { file: 'scores/c08-blind-g-major-both.musicxml', title: '盲测：G 大调双手陌生视奏' },
    S09: { file: 'scores/ending-roadmap.musicxml', title: '路线闯关（1./2. 跳房子）' },
    P09: { file: 'scores/play-cancan-endings.musicxml', title: '康康舞曲（跳房子反复）' },
    W09A: { file: 'scores/w09a-simple-repeat-sign.musicxml', title: '热身：极简反复记号回头' },
  },
  lessons: [
    { lessonId: 'L05', title: '第 5 课：高音与低音加线扩展（G2–C6）', file: 'L05.md', requiredSteps: ['EX-R02-L05-D1', 'EX-R02-05', 'EX-R02-P05'] },
    { lessonId: 'L06', title: '第 6 课：四度、五度与八度音程形状直觉', file: 'L06.md', requiredSteps: ['EX-R02-L06-D1', 'EX-R02-06', 'EX-R02-P06', 'CHK-R02-06'] },
    { lessonId: 'L07', title: '第 7 课：临时升降还原号（♯ / ♭ / ♮）与小节内生效规则', file: 'L07.md', requiredSteps: ['EX-R02-L07-D1', 'EX-R02-07', 'EX-R02-P07'] },
    { lessonId: 'L08', title: '第 8 课：常见调号实战：G 大调（1♯）与 F 大调（1♭）', file: 'L08.md', requiredSteps: ['EX-R02-L08-D1', 'EX-R02-L08-D2', 'EX-R02-L08-D3', 'EX-R02-08', 'EX-R02-P08'] },
    { lessonId: 'L09', title: '第 9 课：反复跳房子（1./2.）与常用表情术语读谱', file: 'L09.md', requiredSteps: ['EX-R02-L09-D1', 'EX-R02-L09-D2', 'EX-R02-09', 'EX-R02-P09', 'CHK-R02-09'] },
  ],
  demos: {
    'DEMO-R02-05': { score: 'S05', title: '示范核对：高低巡航（G2–C6）', speed: 0.9 },
    'DEMO-R02-P05': { score: 'P05', title: '示范核对：《苏格兰的蓝铃花》', speed: 0.9 },
    'DEMO-R02-06': { score: 'S06', title: '示范核对：宽步跳跃（四/五/八度）', speed: 0.9 },
    'DEMO-R02-P06': { score: 'P06', title: '示范核对：《婚礼进行曲》纯四度开篇', speed: 0.9 },
    'DEMO-R02-07': { score: 'S07', title: '示范核对：黑键微光（临时变音与还原）', speed: 0.9 },
    'DEMO-R02-P07': { score: 'P07', title: '示范核对：《土耳其进行曲》开篇', speed: 0.9 },
    'DEMO-R02-08': { score: 'S08', title: '示范核对：一升一降切换（G → F）', speed: 0.9 },
    'DEMO-R02-P08': { score: 'P08', title: '示范核对：《红河谷》F 大调双手', speed: 0.9 },
    'DEMO-R02-09': { score: 'S09', title: '示范核对：路线闯关（1./2. 跳房子）', speed: 0.9 },
    'DEMO-R02-P09': { score: 'P09', title: '示范核对：《康康舞曲》跳房子反复', speed: 0.9 },
  },
  exercises: {
    // L05 (6 visible)
    'EX-R02-L05-W1': mkSheetWait('W05A', '闪卡热身：高音上加线 A5 与 C6 快认', 'R', { maxWrongCount: 1 }),
    'EX-R02-L05-W2': mkSheetWait('W05B', '闪卡热身：低音第 1 线 G2 与 C3 快认', 'L', { maxWrongCount: 1, otherHand: false }),
    'EX-R02-L05-D1': mkSheetWait('D05', '过渡扫行：双行对称加线交替定位', 'both', { maxWrongCount: 2 }),
    'EX-R02-05': mkSheetWait('S05', '纯五线谱等我弹：G2–C6 七大参考音定位', 'both', { maxWrongCount: 2 }),
    'EX-R02-P05': mkSheetRhythm('P05', '视奏实战：《苏格兰的蓝铃花》高音延伸', 'R', { speed: 0.9 }),
    'EX-R02-L05-C1': mkSheetRhythm('C05', '盲测彩蛋：高音扩展区陌生直读', 'R', { speed: 0.85 }),

    // L06 (6 visible)
    'EX-R02-L06-W1': mkSheetWait('W06A', '闪卡热身：四度 vs 五度几何形状辨认', 'R', { maxWrongCount: 1 }),
    'EX-R02-L06-W2': mkSheetWait('W06B', '闪卡热身：八度宽框跨距直觉', 'R', { maxWrongCount: 1 }),
    'EX-R02-L06-D1': mkSheetWait('D06', '过渡认形：四/五/八度混合宽音程直读', 'R', { maxWrongCount: 2 }),
    'EX-R02-06': mkSheetWait('S06', '纯五线谱等我弹：四度、五度与八度看形定位', 'R', { maxWrongCount: 2 }),
    'EX-R02-P06': mkSheetRhythm('P06', '视奏实战：《婚礼进行曲》纯四度开篇', 'R', { speed: 0.9 }),
    'EX-R02-L06-C1': mkSheetRhythm('C06', '盲测彩蛋：陌生宽音程直接视奏', 'R', { speed: 0.85 }),

    // L07 (6 visible + 1 REM)
    'EX-R02-L07-W1': mkSheetWait('W07A', '闪卡热身：小节内临时 ♯ / ♭ 延续生效', 'R', { maxWrongCount: 1 }),
    'EX-R02-L07-W2': mkSheetWait('W07B', '闪卡热身：过小节线自动失效与 ♮ 取消', 'R', { maxWrongCount: 1 }),
    'EX-R02-L07-D1': mkSheetWait('D07', '过渡雷达：综合临时升降与还原陷阱', 'R', { maxWrongCount: 2 }),
    'EX-R02-07': mkSheetWait('S07', '纯五线谱等我弹：临时升降与小节内还原', 'R', { maxWrongCount: 2 }),
    'EX-R02-P07': mkSheetRhythm('P07', '视奏实战：《土耳其进行曲》开篇（含 G♯4）', 'R', {
      speed: 0.9,
      remediationRef: 'REM-R02-P07',
    }),
    'REM-R02-P07': mkSheetRhythm('P07', '慢速补练（0.75×）：《土耳其进行曲》开篇', 'R', { speed: 0.75 }),
    'EX-R02-L07-C1': mkSheetRhythm('C07', '盲测彩蛋：陌生临时变音直接视奏', 'R', { speed: 0.85 }),

    // L08 (7 visible + 1 REM — True Dual-Key Interleaving)
    'EX-R02-L08-W1': mkSheetWait('W08A', '双轨 A 热身：纯 G 大调（1♯: F♯）单调找键', 'R', { maxWrongCount: 1 }),
    'EX-R02-L08-D1': mkSheetRhythm('D08A', '双轨 A 视奏：G 大调（1♯）稳拍短句', 'R', { speed: 0.85 }),
    'EX-R02-L08-D2': mkSheetWait('D08B', '双轨 B 微练：纯 F 大调（1♭: B♭）单调找键', 'R', { maxWrongCount: 1 }),
    'EX-R02-L08-D3': mkSheetRhythm('P08', '左手预扫：《红河谷》F 大调低音（含 B♭2）', 'L', { speed: 0.85 }),
    'EX-R02-08': mkSheetWait('S08', '纯五线谱等我弹：G 大调（1♯）→ F 大调（1♭）', 'R', { maxWrongCount: 2 }),
    'EX-R02-P08': mkSheetRhythm('P08', '视奏实战：《红河谷》F 大调（1♭）双手', 'both', {
      speed: 0.9,
      remediationRef: 'REM-R02-P08',
    }),
    'REM-R02-P08': mkSheetRhythm('P08', '慢速补练（0.75×）：《红河谷》F 大调双手', 'both', { speed: 0.75 }),
    'EX-R02-L08-C1': mkSheetRhythm('C08', '盲测彩蛋：G 大调（1♯）双手陌生视奏', 'both', { speed: 0.85 }),

    // L09 (6 visible)
    'EX-R02-L09-W1': mkSheetRhythm('W09A', '路线热身：极简双点反复记号不停顿折返', 'R', { speed: 0.85 }),
    'EX-R02-09': mkSheetWait('S09', '纯五线谱等我弹：1. / 2. 跳房子反复路线', 'R', { maxWrongCount: 2 }),
    'EX-R02-L09-D1': mkSheetRhythm('S09', '稳拍闯关：《路线闯关》跳房子不断拍跟拍', 'R', { speed: 0.9 }),
    'EX-R02-L09-D2': mkSheetRhythm('P09', '左手预扫：《康康舞曲》跳房子低音伴奏', 'L', { speed: 0.85, passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 } }),
    'EX-R02-P09': mkSheetRhythm('P09', '视奏实战：《康康舞曲》跳房子反复双手', 'both', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 },
    }),
    'EX-R02-L09-C1': mkSheetRhythm('P09', '原速挑战（1.0×）：《康康舞曲》欢快不停顿', 'both', {
      speed: 1.0,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 2 },
    }),
  },
  selfChecks: {
    'CHK-R02-06': {
      title: '音程几何形状直觉自查',
      prompt: '遇到四度、五度和八度大跳时，是否通过「一线一间 / 同在线间」的形状直接跨指，而非逐线默数音名？',
    },
    'CHK-R02-09': {
      title: '开弹前口述路线与调号自查',
      prompt: '开弹《康康舞曲》前，是否先用眼睛完整划出了「第 1 遍走 1. 折返、第 2 遍跳过 1. 进 2.」的行进路线？',
    },
  },
});

// R02 Lessons (L05–L09, Paradigm D Play-First 5 Stages)
writeMd(path.join(R02_DIR, 'L05.md'), [
  '# 第 5 课：高音与低音加线扩展（G2–C6）',
  '',
  '## 阶段 1 · 上下加线锚点闪卡快认',
  '',
  '以中央 `C4` 为镜像记住 7 颗全景坐标：往上 `G4 → C5(3间) → C6(上加二线)`；往下 `F3 → C3(2间) → G2(1线)`。看到上加二线秒认 `C6`，绝不一根根数加线！',
  '',
  '![大谱表对称参考音 G2 到 C6 全景锚点图](media/ledger-lines-guide.svg)',
  '',
  '先刷高音加线与低音下沿两张闪卡：',
  '',
  ...block('exercise', 'EX-R02-L05-W1'),
  ...block('exercise', 'EX-R02-L05-W2'),
  '## 阶段 2 · 双行对称加线交替定位',
  '',
  '15 秒预读先锁定最低 `G2` 与最高 `C6`，用双行交替练习把上下视野接通：',
  '',
  ...block('exercise', 'EX-R02-L05-D1'),
  '## 阶段 3 · 技能视奏短练：《高低巡航》（先弹后核对）',
  '',
  '宽裕二分音符串起 7 颗参考音，直接看谱弹完再听示范验证：',
  '',
  ...block('exercise', 'EX-R02-05'),
  ...block('demo', 'DEMO-R02-05'),
  '## 阶段 4 · 课末视奏实战：《苏格兰的蓝铃花》',
  '',
  '右手从第 3 间 `C5` 轻盈下行，直接看谱跟拍完成再核对示范：',
  '',
  ...block('exercise', 'EX-R02-P05'),
  ...block('demo', 'DEMO-R02-P05'),
  '## 阶段 5 · 高音扩展盲测彩蛋（推荐可选）',
  '',
  '无示范直读 4 小节高音区陌生旋律，检验 `C5–E5` 视觉流畅度：',
  '',
  ...block('exercise', 'EX-R02-L05-C1'),
]);

writeMd(path.join(R02_DIR, 'L06.md'), [
  '# 第 6 课：四度、五度与八度音程形状直觉',
  '',
  '## 阶段 1 · 奇同偶异形状闪卡快认',
  '',
  '记住宽音程几何铁律：**奇数（3/5 度）同在线或同在间**（纯五度恰为 1–5 指）；**偶数（2/4/8 度）永远一线一间**（纯四度比三度略宽一格，八度是宽阔的一线一间同音名）。',
  '',
  '![二三四五八度五线谱几何形状对照图](media/intervals-4th-5th-8ve.svg)',
  '',
  '先刷四/五度分辨与八度宽框两张闪卡：',
  '',
  ...block('exercise', 'EX-R02-L06-W1'),
  ...block('exercise', 'EX-R02-L06-W2'),
  '## 阶段 2 · 混合宽音程直读过渡',
  '',
  '看形状直接张开对应手距，不再逐线算字母，完成 4 小节混合跨距过渡：',
  '',
  ...block('exercise', 'EX-R02-L06-D1'),
  '## 阶段 3 · 技能视奏短练：《宽步跳跃》（先弹后核对）',
  '',
  '直接看谱完成等我弹定位，再听示范核对跨度准度：',
  '',
  ...block('exercise', 'EX-R02-06'),
  ...block('demo', 'DEMO-R02-06'),
  '## 阶段 4 · 课末视奏实战：瓦格纳《婚礼进行曲》',
  '',
  '开场 `G4 → C5` 是庄严的一线一间纯四度，M2 扩为纯五度 `G4 → D5`。直接视奏后听示范并勾选自查：',
  '',
  ...block('exercise', 'EX-R02-P06'),
  ...block('demo', 'DEMO-R02-P06'),
  ...block('self-check', 'CHK-R02-06'),
  '## 阶段 5 · 宽音程陌生盲测彩蛋（推荐可选）',
  '',
  '无示范直读 4 小节陌生宽跳乐句，检验“看形即落指”反射：',
  '',
  ...block('exercise', 'EX-R02-L06-C1'),
]);

writeMd(path.join(R02_DIR, 'L07.md'), [
  '# 第 7 课：临时升降还原号（♯ / ♭ / ♮）与小节内生效规则',
  '',
  '## 阶段 1 · 临时记号作用域闪卡',
  '',
  '牢记 4 条铁律：写在音符左侧、**同小节同音高持续有效**、遇 **`♮` 立即取消**、**过小节线自动清零**。',
  '',
  '![临时升降还原号同小节生效与小节线截断规则图](media/accidentals-rules.svg)',
  '',
  '先用两张闪卡分别巩固“同小节隐形延续”与“过线自动清零／还原”：',
  '',
  ...block('exercise', 'EX-R02-L07-W1'),
  ...block('exercise', 'EX-R02-L07-W2'),
  '## 阶段 2 · 综合变音陷阱预读过渡',
  '',
  '开弹前 10 秒先用眼睛扫出全谱带 `♯ / ♭ / ♮` 的小节，亮起雷达后直读过渡句：',
  '',
  ...block('exercise', 'EX-R02-L07-D1'),
  '## 阶段 3 · 技能视奏短练：《黑键微光》（先弹后核对）',
  '',
  '留意 M1 第 4 拍隐形 `F♯4`、M2 自动还原 `F4` 与 M3 显式 `F♮4`，弹完再听示范核对：',
  '',
  ...block('exercise', 'EX-R02-07'),
  ...block('demo', 'DEMO-R02-07'),
  '## 阶段 4 · 课末视奏实战：莫扎特《土耳其进行曲》开篇',
  '',
  '靠一颗灵动的临时升号 **`G♯4`** 点亮全曲（八分音符处可按需用 `0.75×` 补练），弹完再核对示范：',
  '',
  ...block('exercise', 'EX-R02-P07'),
  ...block('demo', 'DEMO-R02-P07'),
  '## 阶段 5 · 临时变音盲测彩蛋（推荐可选）',
  '',
  '无示范直读含 `D♯ / F♯ / F♮` 陷阱的 4 小节陌生短句，检验你的变音雷达：',
  '',
  ...block('exercise', 'EX-R02-L07-C1'),
]);

writeMd(path.join(R02_DIR, 'L08.md'), [
  '# 第 8 课：常见调号实战：G 大调（1♯）与 F 大调（1♭）',
  '',
  '## 阶段 1 · 双轨 A：先攻克纯 G 大调（1♯: F♯）',
  '',
  '开弹前第 1 秒先扫谱号右侧调号！先专注 **G 大调（`1♯`）**：全曲所有八度的 `F` 自动弹黑键 **`F♯`**。先在纯 G 调里热身找键并稳拍视奏短句：',
  '',
  '![G 大调 1 升号与 F 大调 1 降号标准位置示意图](media/key-sigs-g-f.svg)',
  '',
  ...block('exercise', 'EX-R02-L08-W1'),
  ...block('exercise', 'EX-R02-L08-D1'),
  '## 阶段 2 · 双轨 B：再攻克纯 F 大调（1♭: B♭）与左手预扫',
  '',
  '现在切换 **F 大调（`1♭`）**：全曲所有八度的 `B` 自动弹黑键 **`B♭`**（4 指提前搭上 `B♭4`）。先单练纯 F 调右手，再预扫《红河谷》左手低音（含 `B♭2`）：',
  '',
  ...block('exercise', 'EX-R02-L08-D2'),
  ...block('exercise', 'EX-R02-L08-D3'),
  '## 阶段 3 · 双调融合：《一升一降切换》（先弹后核对）',
  '',
  'M1–4 守住 `1♯（F♯）`，M5 换调瞬间立刻把雷达切给 `1♭（B♭）`，先自己读完再听示范核对：',
  '',
  ...block('exercise', 'EX-R02-08'),
  ...block('demo', 'DEMO-R02-08'),
  '## 阶段 4 · 课末视奏实战：《红河谷》F 大调双手',
  '',
  '第 3 小节双手同步踏上黑键 `B♭4 / B♭2` 是最温暖的高点（支持 `0.75×` 补练），弹完核对示范：',
  '',
  ...block('exercise', 'EX-R02-P08'),
  ...block('demo', 'DEMO-R02-P08'),
  '## 阶段 5 · G 大调双手盲测彩蛋（推荐可选）',
  '',
  '回到 `1♯` G 大调，无示范直接双手视奏 4 小节陌生旋律，验证双调切换彻底稳固：',
  '',
  ...block('exercise', 'EX-R02-L08-C1'),
]);

writeMd(path.join(R02_DIR, 'L09.md'), [
  '# 第 9 课：反复跳房子（1./2.）与常用表情术语读谱',
  '',
  '## 阶段 1 · 极简反复记号热身',
  '',
  '真实乐谱靠「交通标志」省纸：双点反复线立刻回头；**`1. / 2.` 跳房子**第 1 遍走 `1.` 折返、第 2 遍跳过 `1.` 直进 `2.` 结束；`D.C. al Fine` 为从头反复至 `Fine`。',
  '',
  '![1 和 2 跳房子反复行进路线示意图](media/roadmap-endings.svg)',
  '',
  '先用 2 小节极简反复记号练熟“回头瞬间不停顿”的视线跳跃：',
  '',
  ...block('exercise', 'EX-R02-L09-W1'),
  '## 阶段 2 · 划清跳房子路线与左手预扫',
  '',
  '先用等我弹走通《路线闯关》的 `1→2→3[1.]→1→2→4[2.]`，再稳拍跑一遍，随后预扫《康康舞曲》左手低音伴奏：',
  '',
  ...block('exercise', 'EX-R02-09'),
  ...block('exercise', 'EX-R02-L09-D1'),
  ...block('exercise', 'EX-R02-L09-D2'),
  '## 阶段 3 · 核对路线示范',
  '',
  '对照《路线闯关》示范确认自己折返与跳进第二房子的拍点完全吻合：',
  '',
  ...block('demo', 'DEMO-R02-09'),
  '## 阶段 4 · R02 结业视奏：奥芬巴赫《康康舞曲》',
  '',
  '开弹前用眼睛划清 M5（`1.`）折返 M1、第 2 遍直跳 M6（`2.`）收尾的路线！直接视奏后听示范并完成 `R02` 结业自查：',
  '',
  ...block('exercise', 'EX-R02-P09'),
  ...block('demo', 'DEMO-R02-P09'),
  ...block('self-check', 'CHK-R02-09'),
  '## 阶段 5 · 原速不停顿挑战（推荐可选）',
  '',
  '挑战 `1.0×` 欢快原速（`♩=92`）一气呵成冲过跳房子终点，昂首迈进 `R03` 多调性视奏！',
  '',
  ...block('exercise', 'EX-R02-L09-C1'),
]);

// ============================================================================
// 4. Unit R03: 3 New SVGs + 18 MusicXMLs (8 S/P + 10 dual-key/blind)
// ============================================================================
writeUtf8(path.join(R03_DIR, 'media/key-sigs-2-sharps-flats.svg'), renderFlowOrTableDiagram({
  ariaLabel: 'D 大调 B 小调 2 升号与降 B 大调 G 小调 2 降号调号速查表',
  title: '多调号进阶速查：2 升（F♯ C♯）与 2 降（B♭ E♭）及关系小调判定法',
  subtitle: '每多一个升降号都不必死背：记住固定新增顺序，再看全曲最后一个低音定主调',
  mode: 'table',
  columns: [
    { label: '谱头调号', weight: 1.0 },
    { label: '固定变音黑键', weight: 1.3 },
    { label: '大调 / 关系小调', weight: 1.55 },
    { label: '一眼定调秘诀', weight: 1.65 },
  ],
  rows: [
    [{ text: '2♯', tone: 'rh', pill: true }, 'F♯ ＋ C♯', 'D 大调 / B 小调', '最后升号 C♯ 上半音即 D'],
    [{ text: '2♭', tone: 'blue', pill: true }, 'B♭ ＋ E♭', 'B♭ 大调 / G 小调', '倒数第二个降号即 B♭'],
    [{ text: '1♯', tone: 'rh', pill: true }, 'F♯', 'G 大调 / E 小调', '末音落 G=大调，落 E=小调'],
    [{ text: '1♭', tone: 'lh', pill: true }, 'B♭', 'F 大调 / D 小调', '末音落 F=大调，落 D=小调'],
  ],
  footer: '速记顺序：升号按 F→C 叠加，降号按 B→E 叠加；看最后一小节低音根音即可区分大调还是关系小调。',
}));

writeUtf8(path.join(R03_DIR, 'media/lead-sheet-decode.svg'), renderStaffDiagram({
  ariaLabel: '和弦谱 Lead Sheet 符号 C Am7 F G7 与大谱表双手实音对照解构图',
  title: 'Lead Sheet 解码：一行旋律 ＋ 上方和弦符号 ＝ 完整大谱表双手伴奏',
  subtitle: '看到上方 C / Am7 / F / G7 符号，立刻在左手对应出根音与和弦骨架，打通独奏与流行谱',
  grandStaff: true,
  barlines: [
    { xRatio: 0.25, type: 'single' },
    { xRatio: 0.50, type: 'single' },
    { xRatio: 0.75, type: 'single' },
    { xRatio: 0.98, type: 'final' },
  ],
  items: [
    { pitch: 'E4', staff: 1, xRatio: 0.12, tone: 'rh', chordSymbol: 'C' },
    { pitches: ['C3', 'E3', 'G3'], staff: 2, xRatio: 0.12, tone: 'lh', stem: 'none', label: 'C-E-G' },
    { pitch: 'G4', staff: 1, xRatio: 0.37, tone: 'rh', chordSymbol: 'Am7' },
    { pitches: ['A2', 'E3', 'G3'], staff: 2, xRatio: 0.37, tone: 'lh', stem: 'none', label: 'A-E-G' },
    { pitch: 'A4', staff: 1, xRatio: 0.62, tone: 'rh', chordSymbol: 'F' },
    { pitches: ['F2', 'A2', 'C3'], staff: 2, xRatio: 0.62, tone: 'lh', stem: 'none', label: 'F-A-C' },
    { pitch: 'F4', staff: 1, xRatio: 0.87, tone: 'rh', chordSymbol: 'G7' },
    { pitches: ['G2', 'B2', 'F3'], staff: 2, xRatio: 0.87, tone: 'lh', stem: 'none', label: 'G-B-F' },
  ],
  footer: '解码核心：字母本身＝大三和弦，带 m＝小三和弦，带 7＝加七音；左手抓稳根音与三/七音就已神似！',
}));

writeUtf8(path.join(R03_DIR, 'media/sight-reading-4steps.svg'), renderFlowOrTableDiagram({
  ariaLabel: 'STARS 15 秒四步视奏预读法与眼先于手流程图',
  title: '陌生新谱不慌张：开弹前 15 秒「四步扫谱预读术（STARS）」',
  subtitle: '专业伴奏视奏从不拿到谱就盲弹，先用 15 秒把陷阱全部扫清，演奏全程坚持「眼先于手」',
  mode: 'steps',
  steps: [
    { badge: '1', title: '扫调号拍号', desc: '确认有几个 ♯/♭\n是 4/4 还是 3/4\n锁定黑键清单', tone: 'blue' },
    { badge: '2', title: '定起止手位', desc: '看清双手第 1 音\n提前把手指摆到\n黑键与根音上方', tone: 'rh' },
    { badge: '3', title: '扫极值难点', desc: '快速找出最高音\n临时升降与跳房子\n心里亮盏警示灯', tone: 'red' },
    { badge: '4', title: '起速不停顿', desc: '慢速默数一小节\n眼睛领先半小节\n偶有小错继续走', tone: 'lh' },
  ],
  loopLabel: '核心心法：宁可漏掉一颗装饰音，也绝不踩刹车破坏节拍',
  footer: '养成这 15 秒习惯后，任何陌生 Lv.1–Lv.3 谱例你都能沉着拿起来直接视奏。',
}));

// R03 Preserved Scores (S10–S13, P10–P13)
writeUtf8(path.join(R03_DIR, 'scores/two-accidental-cruise.musicxml'), buildMusicXml({
  title: '双升双降巡航（D 大调 → B♭ 大调）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 2,
  time: '4/4',
  bpm: 78,
  measures: [
    { rh: 'D4:q(1) E4:q(2) F#4:q(3) A4:q(5)', lh: 'D3:w(5)' },
    { rh: 'G4:q(4) F#4:q(3) E4:q(2) C#4:q(1)', lh: 'A2:w(5)' },
    { rh: 'D4:q(2) F#4:q(4) A4:h(5)', lh: 'D3:h(2) A2:h(5)' },
    { rh: 'E4:q(2) C#4:q(1) D4:h(2)', lh: 'A2:h(5) D3:h(2)' },
    { keyFifths: -2, rh: 'Bb4:q(1) C5:q(2) D5:q(3) F5:q(5)', lh: 'Bb2:w(5)' },
    { rh: 'Eb5:q(4) D5:q(3) C5:q(2) A4:q(1)', lh: 'F3:w(1)' },
    { rh: 'Bb4:q(2) D5:q(4) F5:h(5)', lh: 'Bb2:h(5) F3:h(1)' },
    { rh: 'C5:q(3) A4:q(1) Bb4:h(2)', lh: 'F3:h(1) Bb2:h(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/play-jesu-joy-d.musicxml'), buildMusicXml({
  title: '耶稣，世人仰望的喜悦（D 大调 3/4 主句）',
  composer: 'J. S. Bach（公版旋律，PianoSpace D 大调 2♯ 简编）',
  keyFifths: 2,
  time: '3/4',
  bpm: 80,
  measures: [
    { rh: 'F#4:q(3) G4:q(4) A4:q(5)', lh: 'D3:h.(5)' },
    { rh: 'G4:q(4) F#4:q(3) E4:q(2)', lh: 'G3:h.(2)' },
    { rh: 'F#4:q(4) E4:e(3) D4:e(2) C#4:q(1)', lh: 'A2:h.(5)' },
    { rh: 'D4:h.(2)', lh: 'D3:h.(2)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/lead-sheet-drill.musicxml'), buildMusicXml({
  title: '和弦符号解码（C – Am7 – F – G7 – C）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 80,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E4:q(3) G4:q(5) E4:h(3)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], rh: 'C4:q(1) E4:q(3) G4:h(5)', lh: '[A2,E3,G3]:w(5,2,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }], rh: 'F4:q(4) A4:q(5) F4:h(4)', lh: '[F2,A2,C3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }, { beat: 2, symbol: 'C' }], rh: 'D4:q(2) F4:q(4) E4:h(3)', lh: '[G2,B2,F3]:h(5,3,1) [C3,E3,G3]:h(5,3,1)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/play-shenandoah-lead.musicxml'), buildMusicXml({
  title: '谢南多厄（Shenandoah 和弦标注版）',
  composer: '美国传统民谣（公版旋律，PianoSpace Lead Sheet 双手简编）',
  keyFifths: 0,
  time: '4/4',
  bpm: 74,
  auditCapabilities: ['practice.duration'],
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G4:q(2) C5:h(5) C5:q(5)', lh: 'C3:h(5) G3:h(1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'C' }], rh: 'A4:q(3) G4:q(2) E4:h(1)', lh: 'F3:h(2) C3:h(5)' },
    { harmonies: [{ beat: 0, symbol: 'Am' }, { beat: 2, symbol: 'G7' }], rh: 'A4:q(4) G4:q(3) F4:q(2) D4:q(1)', lh: 'A2:h(4) G2:h(5)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E4:h(2) C4:h(1)', lh: 'C3:w(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/sight-15sec-challenge.musicxml'), buildMusicXml({
  title: '15 秒预读挑战（G 大调陌生视奏）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 1,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'B4:q(3) A4:q(2) G4:h(1)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'A4:q(2) B4:q(3) G4:h(1)', lh: 'D3:h(1) G2:h(5)' },
    { rh: 'G4:q(1) A4:q(2) B4:q(3) C5:q(4)', lh: 'C3:w(2)' },
    { rh: 'B4:h(3) A4:h(2)', lh: 'D3:w(1)' },
    { rh: 'B4:q(3) C5:q(4) D5:h(5)', lh: 'G2:h(5) B2:h(3)' },
    { rh: 'C5:q(4) B4:q(3) A4:h(2)', lh: 'C3:h(2) D3:h(1)' },
    { rh: 'B4:q(4) A4:q(3) G4:q(2) F#4:q(1)', lh: 'D3:w(1)' },
    { rh: 'G4:w(2)', lh: 'G2:w(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/play-eine-kleine-sight.musicxml'), buildMusicXml({
  title: 'G 大调弦乐小夜曲 K.525（主题视奏版）',
  composer: 'W. A. Mozart（公版旋律，PianoSpace 视奏双手简编）',
  keyFifths: 1,
  time: '4/4',
  bpm: 82,
  measures: [
    { rh: 'G4:q(2) D4:q(1) G4:q(2) D4:q(1)', lh: 'G2:q(5) R:q G2:q(5) R:q' },
    { rh: 'G4:e(2) D4:e(1) G4:e(2) B4:e(3) D5:h(5)', lh: 'G2:h(5) B2:h(3)' },
    { rh: 'C5:q(4) A4:q(2) C5:q(4) A4:q(2)', lh: 'D3:q(1) R:q D3:q(1) R:q' },
    { rh: 'C5:e(4) A4:e(2) F#4:e(1) A4:e(2) G4:h(1)', lh: 'D3:h(1) G2:h(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/three-key-sight.musicxml'), buildMusicXml({
  title: '三调串联初见（C → G → F）',
  composer: 'PianoSpace 原创教学谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'C4:q(1) D4:q(2) E4:q(3) G4:q(5)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) E4:q(3) D4:h(2)', lh: 'F3:h(2) G3:h(1)' },
    { rh: 'E4:h(3) C4:h(1)', lh: 'C3:w(5)' },
    { keyFifths: 1, rh: 'G4:q(2) A4:q(3) B4:q(4) G4:q(2)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'A4:q(3) G4:q(2) F#4:h(1)', lh: 'D3:w(1)' },
    { rh: 'G4:h(2) B4:h(4)', lh: 'G2:w(5)' },
    { keyFifths: -1, rh: 'A4:q(3) Bb4:q(4) C5:q(5) A4:q(3)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'G4:h(2) F4:h(1)', lh: 'C3:h(1) F2:h(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/play-loch-lomond-sight.musicxml'), buildMusicXml({
  title: '洛蒙德湖（Loch Lomond F 大调 8 小节）',
  composer: '苏格兰传统民谣（公版旋律，PianoSpace F 大调视奏毕业版）',
  keyFifths: -1,
  time: '4/4',
  bpm: 78,
  auditCapabilities: ['practice.duration'],
  measures: [
    { rh: 'F4:q(2) G4:q(3) A4:q(4) A4:q', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'G4:q(3) F4:q(2) D4:h(1)', lh: 'D3:h(1) Bb2:h(3)' },
    { rh: 'F4:q(2) F4:q A4:q(3) C5:q(5)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'A4:h(3) G4:h(2)', lh: 'C3:w(1)' },
    { rh: 'C5:q(5) Bb4:q(4) A4:q(3) G4:q(2)', lh: 'F2:h(5) Bb2:h(2)' },
    { rh: 'A4:q(3) G4:q(2) F4:h(1)', lh: 'C3:h(1) F2:h(5)' },
    { rh: 'G4:q(2) A4:q(3) Bb4:q(4) G4:q(2)', lh: 'Bb2:h(2) C3:h(1)' },
    { rh: 'A4:h(3) F4:h(1)', lh: 'C3:h(1) F2:h(5)' },
  ],
}));

// R03 New v2.0.0 Dual-Key Drills, Lead Sheet & Graduation Blind Sight-Reading (10 scores)
writeUtf8(path.join(R03_DIR, 'scores/w10a-d-major-only-wait.musicxml'), buildMusicXml({
  title: '双轨 A：纯 D 大调（2♯: F♯/C♯）右手微练',
  composer: 'PianoSpace v2 双调号微练谱',
  keyFifths: 2,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'D4:q(2) E4:q(3) F#4:q(4) G4:q(5)' },
    { rh: 'F#4:q(4) E4:q(3) D4:h(2)' },
    { rh: 'E4:q(3) D4:q(2) C#4:q(1) D4:q(2)' },
    { rh: 'F#4:h(4) D4:h(2)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/d10a-d-major-both-wait.musicxml'), buildMusicXml({
  title: '双轨 A 巩固：D 大调（2♯）双行扫谱',
  composer: 'PianoSpace v2 双调号视奏谱',
  keyFifths: 2,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { rh: 'F#4:q(3) G4:q(4) A4:h(5)', lh: 'D3:h(5) A3:h(1)' },
    { rh: 'G4:q(4) F#4:q(3) E4:h(2)', lh: 'G3:h(2) A3:h(1)' },
    { rh: 'F#4:q(4) E4:q(3) D4:q(2) C#4:q(1)', lh: 'D3:h(5) A2:h(5)' },
    { rh: 'D4:w(2)', lh: 'D3:w(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/d10b-bb-major-only-wait.musicxml'), buildMusicXml({
  title: '双轨 B：纯 B♭ 大调（2♭: B♭/E♭）右手微练',
  composer: 'PianoSpace v2 双调号微练谱',
  keyFifths: -2,
  time: '4/4',
  bpm: 76,
  measures: [
    { rh: 'Bb4:q(2) C5:q(3) D5:q(4) Eb5:q(5)' },
    { rh: 'D5:q(4) C5:q(3) Bb4:h(2)' },
    { rh: 'C5:q(3) Bb4:q(2) A4:q(1) Bb4:q(2)' },
    { rh: 'D5:h(4) Bb4:h(2)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/c10-blind-bb-major-both.musicxml'), buildMusicXml({
  title: '盲测彩蛋：B♭ 大调（2♭）双手陌生视奏',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: -2,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'Bb4:q(2) D5:q(4) Eb5:q(5) D5:q(4)', lh: 'Bb2:h(5) F3:h(1)' },
    { rh: 'C5:q(3) Bb4:q(2) A4:h(1)', lh: 'F3:w(1)' },
    { rh: 'D5:q(4) Eb5:q(5) C5:q(3) A4:q(1)', lh: 'Eb3:h(2) F3:h(1)' },
    { rh: 'Bb4:w(2)', lh: 'Bb2:w(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/w11a-leadsheet-roots-lh.musicxml'), buildMusicXml({
  title: '闪卡：看和弦符号速认左手低音根音',
  composer: 'PianoSpace v2 闪卡谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  lhOnly: true,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }, { beat: 2, symbol: 'Am7' }], lh: 'C3:h(3) A2:h(5)' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'G7' }], lh: 'F2:h(5) G2:h(4)' },
    { harmonies: [{ beat: 0, symbol: 'C' }, { beat: 2, symbol: 'F' }], lh: 'C3:h(2) F2:h(5)' },
    { harmonies: [{ beat: 0, symbol: 'G7' }, { beat: 2, symbol: 'C' }], lh: 'G2:h(4) C3:h(2)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/c11-blind-leadsheet.musicxml'), buildMusicXml({
  title: '盲测彩蛋：陌生 Lead Sheet 双手视奏',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'G4:q(5) E4:q(3) C4:h(1)', lh: '[C3,E3,G3]:w(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'Am7' }], rh: 'E4:q(3) G4:q(5) E4:h(3)', lh: '[A2,E3,G3]:w(5,2,1)' },
    { harmonies: [{ beat: 0, symbol: 'F' }, { beat: 2, symbol: 'G7' }], rh: 'F4:q(4) A4:q(5) G4:q(4) F4:q(3)', lh: '[F2,A2,C3]:h(5,3,1) [G2,B2,F3]:h(5,3,1)' },
    { harmonies: [{ beat: 0, symbol: 'C' }], rh: 'E4:h(3) C4:h(1)', lh: '[C3,E3,G3]:w(5,3,1)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/w12a-c-major-15sec-mini.musicxml'), buildMusicXml({
  title: '预读热身：C 大调 15 秒扫谱小盲测',
  composer: 'PianoSpace v2 盲测热身谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'E4:q(3) F4:q(4) G4:h(5)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'F4:q(4) E4:q(3) D4:h(2)', lh: 'F3:h(2) G3:h(1)' },
    { rh: 'E4:q(3) D4:q(2) C4:q(1) E4:q(3)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'D4:h(2) C4:h(1)', lh: 'G3:h(1) C3:h(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/c12-blind-g-major-stars.musicxml'), buildMusicXml({
  title: '盲测彩蛋：G 大调 STARS 15 秒实战视奏',
  composer: 'PianoSpace v2 盲测谱',
  keyFifths: 1,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'B4:q(3) G4:q(1) A4:q(2) B4:q(3)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'C5:q(4) B4:q(3) A4:h(2)', lh: 'C3:h(2) D3:h(1)' },
    { rh: 'D5:q(5) B4:q(3) A4:q(2) F#4:q(1)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'G4:w(2)', lh: 'G2:w(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/w13a-f-major-nonstop.musicxml'), buildMusicXml({
  title: '热身：F 大调（1♭）不回头稳拍视奏',
  composer: 'PianoSpace v2 视奏热身谱',
  keyFifths: -1,
  time: '4/4',
  bpm: 78,
  staves: 2,
  measures: [
    { rh: 'F4:q(1) A4:q(3) Bb4:q(4) A4:q(3)', lh: 'F2:h(5) C3:h(1)' },
    { rh: 'G4:q(2) F4:q(1) G4:h(2)', lh: 'C3:w(1)' },
    { rh: 'A4:q(3) Bb4:q(4) C5:q(5) A4:q(3)', lh: 'F2:h(5) Bb2:h(2)' },
    { rh: 'G4:h(2) F4:h(1)', lh: 'C3:h(1) F2:h(5)' },
  ],
}));

writeUtf8(path.join(R03_DIR, 'scores/c13-blind-graduation-3keys.musicxml'), buildMusicXml({
  title: '终极盲测彩蛋：三调综合毕业视奏（C → G → F，8 小节）',
  composer: 'PianoSpace v2 终极盲测谱',
  keyFifths: 0,
  time: '4/4',
  bpm: 76,
  staves: 2,
  measures: [
    { rh: 'E4:q(3) G4:q(5) F4:q(4) D4:q(2)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'E4:q(3) C4:q(1) D4:h(2)', lh: 'C3:h(5) G3:h(1)' },
    { rh: 'E4:h(3) C4:h(1)', lh: 'C3:w(5)' },
    { keyFifths: 1, rh: 'B4:q(4) A4:q(3) G4:q(2) F#4:q(1)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'G4:q(2) B4:q(4) A4:h(3)', lh: 'G2:h(5) D3:h(1)' },
    { rh: 'G4:h(2) D4:h(1)', lh: 'G2:w(5)' },
    { keyFifths: -1, rh: 'F4:q(1) A4:q(3) Bb4:q(4) G4:q(2)', lh: 'F2:h(5) Bb2:h(2)' },
    { rh: 'A4:h(3) F4:h(1)', lh: 'C3:h(1) F2:h(5)' },
  ],
}));

// R03 unit.json (v2.0.0)
writeJson(path.join(R03_DIR, 'unit.json'), {
  unitId: 'R03',
  level: 'Lv.3',
  stage: 'Lv.3 · 多调性视奏',
  title: '识谱 · 进阶：多调性视奏与和弦谱对照',
  goals: [
    '通过双调号真穿插掌握 D 大调（2♯）、B♭ 大调（2♭）与 Lead Sheet 和弦符号，打通独奏谱与流行谱',
    '养成开弹前 15 秒 STARS 预读与「眼先于手」习惯，独立完成陌生多调双手视奏毕业大考',
  ],
  prerequisites: ['R02', 'piano-rhythm:B02'],
  nextUnits: ['piano-play-melody:PM03'],
  scores: {
    S10: { file: 'scores/two-accidental-cruise.musicxml', title: '双升双降巡航（D → B♭）' },
    P10: { file: 'scores/play-jesu-joy-d.musicxml', title: '耶稣，世人仰望的喜悦（D 调 3/4）' },
    W10A: { file: 'scores/w10a-d-major-only-wait.musicxml', title: '双轨 A：纯 D 调 F♯/C♯ 微练' },
    D10A: { file: 'scores/d10a-d-major-both-wait.musicxml', title: '双轨 A：D 调双行扫谱' },
    D10B: { file: 'scores/d10b-bb-major-only-wait.musicxml', title: '双轨 B：纯 B♭ 调 B♭/E♭ 微练' },
    C10: { file: 'scores/c10-blind-bb-major-both.musicxml', title: '盲测：B♭ 大调双手陌生视奏' },
    S11: { file: 'scores/lead-sheet-drill.musicxml', title: '和弦符号解码（C/Am7/F/G7）' },
    P11: { file: 'scores/play-shenandoah-lead.musicxml', title: '谢南多厄（和弦标注版）' },
    W11A: { file: 'scores/w11a-leadsheet-roots-lh.musicxml', title: '闪卡：看符号速认低音根音' },
    C11: { file: 'scores/c11-blind-leadsheet.musicxml', title: '盲测：陌生 Lead Sheet 双手视奏' },
    S12: { file: 'scores/sight-15sec-challenge.musicxml', title: '15 秒预读挑战（G 大调）' },
    P12: { file: 'scores/play-eine-kleine-sight.musicxml', title: 'G 大调弦乐小夜曲 K.525' },
    W12A: { file: 'scores/w12a-c-major-15sec-mini.musicxml', title: '热身：C 调 15 秒扫谱小盲测' },
    C12: { file: 'scores/c12-blind-g-major-stars.musicxml', title: '盲测：G 调 STARS 实战视奏' },
    S13: { file: 'scores/three-key-sight.musicxml', title: '三调串联初见（C → G → F）' },
    P13: { file: 'scores/play-loch-lomond-sight.musicxml', title: '洛蒙德湖（F 大调 8 小节毕业曲）' },
    W13A: { file: 'scores/w13a-f-major-nonstop.musicxml', title: '热身：F 调不回头稳拍视奏' },
    C13: { file: 'scores/c13-blind-graduation-3keys.musicxml', title: '终极盲测：三调综合毕业视奏（8 小节）' },
  },
  lessons: [
    { lessonId: 'L10', title: '第 10 课：多调号进阶：D 大调（2♯）与 B♭ 大调（2♭）', file: 'L10.md', requiredSteps: ['EX-R03-L10-D1', 'EX-R03-L10-D2', 'EX-R03-10', 'EX-R03-L10-PW', 'EX-R03-P10'] },
    { lessonId: 'L11', title: '第 11 课：读懂和弦谱符号与五线谱对照（Lead Sheet）', file: 'L11.md', requiredSteps: ['EX-R03-L11-D1', 'EX-R03-L11-D2', 'EX-R03-11', 'EX-R03-P11', 'CHK-R03-11'] },
    { lessonId: 'L12', title: '第 12 课：四步视奏预读法（STARS 15 秒扫谱术）', file: 'L12.md', requiredSteps: ['EX-R03-L12-D1', 'EX-R03-L12-D2', 'EX-R03-12', 'EX-R03-P12'] },
    { lessonId: 'L13', title: '第 13 课：不中断视奏实战与 R03 识谱毕业', file: 'L13.md', requiredSteps: ['EX-R03-L13-D1', 'EX-R03-L13-D2', 'EX-R03-13', 'EX-R03-L13-PW', 'EX-R03-P13', 'CHK-R03-13'] },
  ],
  demos: {
    'DEMO-R03-10': { score: 'S10', title: '示范核对：双升双降巡航（D → B♭）', speed: 0.9 },
    'DEMO-R03-P10': { score: 'P10', title: '示范核对：巴赫《耶稣，世人仰望的喜悦》D 调', speed: 0.9 },
    'DEMO-R03-11': { score: 'S11', title: '示范核对：和弦符号解码（C/Am7/F/G7）', speed: 0.9 },
    'DEMO-R03-P11': { score: 'P11', title: '示范核对：《谢南多厄》和弦标注版', speed: 0.9 },
    'DEMO-R03-12': { score: 'S12', title: '示范核对：15 秒预读挑战（G 大调）', speed: 0.9 },
    'DEMO-R03-P12': { score: 'P12', title: '示范核对：莫扎特《G 大调弦乐小夜曲 K.525》', speed: 0.9 },
    'DEMO-R03-13': { score: 'S13', title: '示范核对：三调串联初见（C → G → F）', speed: 0.9 },
    'DEMO-R03-P13': { score: 'P13', title: '示范核对：《洛蒙德湖》F 大调 8 小节', speed: 0.9 },
  },
  exercises: {
    // L10 (8 visible + 1 REM — True Dual-Key Interleaving)
    'EX-R03-L10-W1': mkSheetWait('W10A', '双轨 A 热身：纯 D 大调（2♯: F♯/C♯）右手找键', 'R', { maxWrongCount: 1 }),
    'EX-R03-L10-D1': mkSheetWait('D10A', '双轨 A 扫谱：D 大调（2♯）双行视奏', 'both', { maxWrongCount: 2 }),
    'EX-R03-L10-D2': mkSheetWait('D10B', '双轨 B 微练：纯 B♭ 大调（2♭: B♭/E♭）右手找键', 'R', { maxWrongCount: 1 }),
    'EX-R03-L10-D3': mkSheetRhythm('P10', '左手预扫（可选）：巴赫 D 大调 3/4 低音柱', 'L', { speed: 0.85 }),
    'EX-R03-10': mkSheetWait('S10', '纯五线谱等我弹：D 大调（2♯）→ B♭ 大调（2♭）', 'both', { maxWrongCount: 2 }),
    'EX-R03-L10-PW': mkSheetWait('P10', '慢速预扫：巴赫 D 大调圣咏等我弹定位 C♯4', 'both', { maxWrongCount: 2 }),
    'EX-R03-P10': mkSheetRhythm('P10', '视奏实战：巴赫 D 大调（2♯）3/4 圣咏主句', 'both', {
      speed: 0.9,
      remediationRef: 'REM-R03-P10',
    }),
    'REM-R03-P10': mkSheetRhythm('P10', '慢速补练（0.75×）：巴赫 D 大调圣咏主句', 'both', { speed: 0.75 }),
    'EX-R03-L10-C1': mkSheetRhythm('C10', '盲测彩蛋：B♭ 大调（2♭）双手陌生视奏', 'both', { speed: 0.85 }),

    // L11 (6 visible)
    'EX-R03-L11-W1': mkSheetWait('W11A', '闪卡热身：单看和弦符号速认左手根音', 'L', { maxWrongCount: 1, otherHand: false }),
    'EX-R03-L11-D1': mkSheetRhythm('S11', '右手直读：《和弦符号解码》主旋律跟拍', 'R', { speed: 0.9 }),
    'EX-R03-L11-D2': mkSheetRhythm('P11', '左手骨架：《谢南多厄》和弦低音长音保持', 'L', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),
    'EX-R03-11': mkSheetWait('S11', '纯五线谱等我弹：对照 C / Am7 / F / G7 和弦符号', 'both', { maxWrongCount: 2 }),
    'EX-R03-P11': mkSheetRhythm('P11', '视奏实战＋长音保持：《谢南多厄》和弦标注版', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),
    'EX-R03-L11-C1': mkSheetRhythm('C11', '盲测彩蛋：陌生 Lead Sheet 双手直读', 'both', { speed: 0.85 }),

    // L12 (6 visible + 1 REM)
    'EX-R03-L12-W1': mkSheetRhythm('W12A', '预读热身：C 大调 15 秒扫谱小盲测', 'both', { speed: 0.85 }),
    'EX-R03-L12-D1': mkSheetWait('S12', '慢速校对：《15 秒预读挑战》等我弹扫清陷阱', 'both', { maxWrongCount: 2 }),
    'EX-R03-L12-D2': mkSheetRhythm('P12', '左手预扫：莫扎特《K.525》低音与四分休止', 'L', { speed: 0.85 }),
    'EX-R03-12': mkSheetRhythm('S12', '视奏实战：15 秒预读后直接不中断弹完 G 调 8 小节', 'both', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 },
    }),
    'EX-R03-P12': mkSheetRhythm('P12', '视奏实战：莫扎特《G 大调弦乐小夜曲 K.525》', 'both', {
      speed: 0.9,
      remediationRef: 'REM-R03-P12',
    }),
    'REM-R03-P12': mkSheetRhythm('P12', '慢速补练（0.75×）：莫扎特《K.525》主题', 'both', { speed: 0.75 }),
    'EX-R03-L12-C1': mkSheetRhythm('C12', '盲测彩蛋：G 大调 STARS 15 秒陌生视奏', 'both', { speed: 0.85 }),

    // L13 (7 visible + 1 REM)
    'EX-R03-L13-W1': mkSheetRhythm('W13A', '稳拍热身：F 大调（1♭）不回头直读', 'both', { speed: 0.85 }),
    'EX-R03-L13-D1': mkSheetWait('S13', '慢速预读：《三调串联初见》扫清换调点', 'both', { maxWrongCount: 2 }),
    'EX-R03-L13-D2': mkSheetRhythm('P13', '左手预扫：《洛蒙德湖》F 调长音低音线', 'L', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, minHoldRatio: 0.7, maxShortHold: 1 },
    }),
    'EX-R03-13': mkSheetRhythm('S13', '视奏实战：三调串联初见（C → G → F 不中断）', 'both', {
      speed: 0.9,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 },
    }),
    'EX-R03-L13-PW': mkSheetWait('P13', '慢速贯通：《洛蒙德湖》8 小节双手等我弹', 'both', { maxWrongCount: 2 }),
    'EX-R03-P13': mkSheetRhythm('P13', '识谱毕业验收：《洛蒙德湖》F 大调 8 小节完整视奏', 'both', {
      speed: 0.9,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2 },
      remediationRef: 'REM-R03-P13',
    }),
    'REM-R03-P13': mkSheetRhythm('P13', '慢速补练（0.75×）：《洛蒙德湖》F 大调 8 小节', 'both', {
      speed: 0.75,
      caps: ['practice.rhythm', 'practice.duration'],
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minHoldRatio: 0.7, maxShortHold: 2 },
    }),
    'EX-R03-L13-C1': mkSheetRhythm('C13', '终极盲测彩蛋：全新 8 小节 C → G → F 三调毕业视奏', 'both', {
      speed: 0.85,
      passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 },
    }),
  },
  selfChecks: {
    'CHK-R03-11': {
      title: '和弦符号即时联想自查',
      prompt: '看到谱面上方的 C、Am7、F、G7 符号时，是否已能自然联想到左手根音与构成音，而不再逐音死认？',
    },
    'CHK-R03-13': {
      title: '识谱毕业与 15 秒预读习惯自查',
      prompt: '面对《洛蒙德湖》等陌生曲谱时，是否做到先做 15 秒四步预读、演奏全程基本不低头盯手并顺拍到底？',
    },
  },
});

// R03 Lessons (L10–L13, Paradigm D Play-First 5 Stages)
writeMd(path.join(R03_DIR, 'L10.md'), [
  '# 第 10 课：多调号进阶：D 大调（2♯）与 B♭ 大调（2♭）',
  '',
  '## 阶段 1 · 双轨 A：先攻克 D 大调（2♯: F♯ / C♯）',
  '',
  '欢迎进入 Lv.3 多调性视奏！升号按 `F → C` 叠加、降号按 `B → E` 叠加，看末小节低音定大调还是关系小调。先专注 **D 大调（`2♯: F♯/C♯`）**，右手热身再双行扫谱：',
  '',
  '![D 大调 B 小调 2 升与降 B 大调 G 小调 2 降速查表](media/key-sigs-2-sharps-flats.svg)',
  '',
  ...block('exercise', 'EX-R03-L10-W1'),
  ...block('exercise', 'EX-R03-L10-D1'),
  '## 阶段 2 · 双轨 B：再攻克 B♭ 大调（2♭: B♭ / E♭）',
  '',
  '切换 **B♭ 大调（`2♭`）**，指尖提前轻碰 `B♭` 与 `E♭` 两颗黑键完成单调微练（也可选预扫巴赫左手 3/4 低音）：',
  '',
  ...block('exercise', 'EX-R03-L10-D2'),
  ...block('exercise', 'EX-R03-L10-D3'),
  '## 阶段 3 · 双调融合：《双升双降巡航》（先弹后核对）',
  '',
  'M1–4 守住 `2♯（D 调）`，M5 一秒切进 `2♭（B♭ 调）`，直接看谱完成再听示范核对：',
  '',
  ...block('exercise', 'EX-R03-10'),
  ...block('demo', 'DEMO-R03-10'),
  '## 阶段 4 · 课末视奏实战：巴赫《耶稣，世人仰望的喜悦》',
  '',
  '圣洁的 3/4 拍 D 大调巴洛克圣咏！先慢速预扫定位 M3 末拍优雅的 `C♯4`，再跟拍完整视奏并核对示范：',
  '',
  ...block('exercise', 'EX-R03-L10-PW'),
  ...block('exercise', 'EX-R03-P10'),
  ...block('demo', 'DEMO-R03-P10'),
  '## 阶段 5 · B♭ 大调双手盲测彩蛋（推荐可选）',
  '',
  '无示范直读 4 小节陌生 `2♭` B♭ 大调双手乐句，守住每一颗 `B♭` 与 `E♭`：',
  '',
  ...block('exercise', 'EX-R03-L10-C1'),
]);

writeMd(path.join(R03_DIR, 'L11.md'), [
  '# 第 11 课：读懂和弦谱符号与五线谱对照（Lead Sheet）',
  '',
  '## 阶段 1 · 和弦符号速认左手根音闪卡',
  '',
  '流行简明谱（Lead Sheet）在单行旋律上方标出和弦符号：单字母＝大三、加 `m`＝小三、加 `7`＝加七音。先瞄一眼上方符号，左手就已经提前摆出八九不离十的手型！',
  '',
  '![和弦谱符号 C Am7 F G7 与大谱表实音对照图](media/lead-sheet-decode.svg)',
  '',
  '先刷 4 小节闪卡，看到符号瞬间抓准左手根音：',
  '',
  ...block('exercise', 'EX-R03-L11-W1'),
  '## 阶段 2 · 分手解码：主旋律直读与和弦低音骨架',
  '',
  '先单手读顺《和弦符号解码》右手旋律，再单独把《谢南多厄》左手和弦低音长音保持稳住：',
  '',
  ...block('exercise', 'EX-R03-L11-D1'),
  ...block('exercise', 'EX-R03-L11-D2'),
  '## 阶段 3 · 技能视奏短练：《和弦符号解码》（先弹后核对）',
  '',
  '边读小节上方 `C / Am7 / F / G7` 边按准大谱表左手三音柱式，弹完听示范核对：',
  '',
  ...block('exercise', 'EX-R03-11'),
  ...block('demo', 'DEMO-R03-11'),
  '## 阶段 4 · 课末视奏实战：《谢南多厄》和弦标注版',
  '',
  '辽阔深情的美国传统民谣，同步考核长音保持（≥ 70% 时值）。先视奏、再核对示范并勾选联想自查：',
  '',
  ...block('exercise', 'EX-R03-P11'),
  ...block('demo', 'DEMO-R03-P11'),
  ...block('self-check', 'CHK-R03-11'),
  '## 阶段 5 · 陌生 Lead Sheet 盲测彩蛋（推荐可选）',
  '',
  '无示范直读 4 小节带 `C / Am7 / F / G7` 标记的全新双手和弦谱：',
  '',
  ...block('exercise', 'EX-R03-L11-C1'),
]);

writeMd(path.join(R03_DIR, 'L12.md'), [
  '# 第 12 课：四步视奏预读法（STARS 15 秒扫谱术）',
  '',
  '## 阶段 1 · STARS 四步扫谱法与 C 调热身盲测',
  '',
  '面对陌生新谱，开弹前必做 15 秒 **STARS 四步预读**：① 扫调号拍号 → ② 定起止手位 → ③ 找最高音与陷阱 → ④ 默数慢起速、**眼先于手半小节，偶有错音绝不踩刹车**！',
  '',
  '![STARS 15 秒四步视奏预读流程与眼先于手心法](media/sight-reading-4steps.svg)',
  '',
  '立刻用 4 小节陌生 C 调热身：先默数 15 秒扫谱，直接不回头一次视奏：',
  '',
  ...block('exercise', 'EX-R03-L12-W1'),
  '## 阶段 2 · 陷阱校对与莫扎特左手预扫',
  '',
  '先用等我弹校对《15 秒预读挑战》里的 `F♯4` 与最高音 `D5`，再预扫莫扎特《K.525》左手干净的四分休止：',
  '',
  ...block('exercise', 'EX-R03-L12-D1'),
  ...block('exercise', 'EX-R03-L12-D2'),
  '## 阶段 3 · 陌生初见短练：《15 秒预读挑战》（先弹后核对）',
  '',
  '直接不中断跟拍视奏 8 小节 G 大调陌生曲，弹完再听示范对照：',
  '',
  ...block('exercise', 'EX-R03-12'),
  ...block('demo', 'DEMO-R03-12'),
  '## 阶段 4 · 课末视奏实战：莫扎特《G 大调弦乐小夜曲 K.525》',
  '',
  '明快优雅的古典名曲，留意 M4 八分音符 `F♯4`（支持 `0.75×` 补练），先视奏再听示范：',
  '',
  ...block('exercise', 'EX-R03-P12'),
  ...block('demo', 'DEMO-R03-P12'),
  '## 阶段 5 · G 调 STARS 盲测彩蛋（推荐可选）',
  '',
  '无示范、先扫 15 秒，直接用 STARS 四步法拿下 4 小节陌生 G 大调双手视奏：',
  '',
  ...block('exercise', 'EX-R03-L12-C1'),
]);

writeMd(path.join(R03_DIR, 'L13.md'), [
  '# 第 13 课：不中断视奏实战与 R03 识谱毕业',
  '',
  '## 阶段 1 · F 大调不回头稳拍热身',
  '',
  '欢迎来到 **`piano-reading` 终极毕业课**！今天坚守三条毕业铁律：**15 秒预读 → 视线牢钉谱面 → 拍子大于单个错音**。先用 4 小节 F 大调（`1♭`）热身，一路不回头：',
  '',
  ...block('exercise', 'EX-R03-L13-W1'),
  '## 阶段 2 · 三调换调预读与《洛蒙德湖》左手预扫',
  '',
  '先慢速扫清《三调串联初见》第 4 小节（`1♯`）与第 7 小节（`1♭`）换调门，再独立稳住《洛蒙德湖》左手 F 调长音伴奏：',
  '',
  ...block('exercise', 'EX-R03-L13-D1'),
  ...block('exercise', 'EX-R03-L13-D2'),
  '## 阶段 3 · 毕业前哨：《三调串联初见》（先弹后核对）',
  '',
  '8 小节一口气跨越 `C → G(1♯) → F(1♭)` 三调不断拍，弹完听示范核对：',
  '',
  ...block('exercise', 'EX-R03-13'),
  ...block('demo', 'DEMO-R03-13'),
  '## 阶段 4 · 识谱毕业大考：《洛蒙德湖》（F 大调 8 小节）',
  '',
  '优雅宽广的苏格兰经典民谣！先慢速贯通，再完整完成带长音保持的跟拍视奏大考（可按需用 `0.75×` 补练），核对示范并勾选毕业自查：',
  '',
  ...block('exercise', 'EX-R03-L13-PW'),
  ...block('exercise', 'EX-R03-P13'),
  ...block('demo', 'DEMO-R03-P13'),
  ...block('self-check', 'CHK-R03-13'),
  '## 阶段 5 · 终极三调综合盲测彩蛋（推荐可选）',
  '',
  '献给彻底脱拐的你——无任何示范提示的全新 8 小节 `C → G → F` 综合双手毕业盲测！通关后即可昂首前往 `PM03` 挑战完整古典独奏！',
  '',
  ...block('exercise', 'EX-R03-L13-C1'),
]);

// ============================================================================
// 5. SOURCES.md (v2.0.0 — 100% attribution for 12 SVGs & 67 MusicXMLs)
// ============================================================================
writeUtf8(path.join(COURSE_DIR, 'SOURCES.md'), `# 素材来源与版权声明（\`piano-reading\` v2.0.0）

本课程包（\`contentVersion: 2.0.0\`，3 单元 13 课、82 项纯 \`sheet\` 练习 ＋ 6 项隐藏 \`0.75×\` 补练）内所有教材文本、SVG 教学插图与 MusicXML 练习谱均遵守原创或全球公版（作曲家逝世 ≥ 70 年）自主编配原则，全部音域严格控制在 61 键 \`C2–C7\` 内。

## 教学插图（SVG，共 12 张：复用 4 张 ＋ 新增 8 张）

### R01 识谱 · 入门（4 张，全部复用自 \`piano-starter\`）
- \`units/R01/media/treble-landmarks.svg\`：复用自 \`courses/piano-starter/units/U02/media/treble-landmarks.svg\`（PianoSpace 原创）
- \`units/R01/media/steps-vs-skips.svg\`：复用自 \`courses/piano-starter/units/U02/media/steps-vs-skips.svg\`（PianoSpace 原创）
- \`units/R01/media/bass-landmarks.svg\`：复用自 \`courses/piano-starter/units/U05/media/bass-landmarks.svg\`（PianoSpace 原创）
- \`units/R01/media/grand-staff.svg\`：复用自 \`courses/piano-starter/units/U05/media/grand-staff.svg\`（PianoSpace 原创）

### R02 识谱 · 基础（5 张新增）
- \`units/R02/media/ledger-lines-guide.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/R02/media/intervals-4th-5th-8ve.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/R02/media/accidentals-rules.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/R02/media/key-sigs-g-f.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/R02/media/roadmap-endings.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）

### R03 识谱 · 进阶（3 张新增）
- \`units/R03/media/key-sigs-2-sharps-flats.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/R03/media/lead-sheet-decode.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）
- \`units/R03/media/sight-reading-4steps.svg\`：原创矢量教学图（PianoSpace，由 \`svg-kit.mjs\` 生成）

## 练习谱与曲目（MusicXML，共 67 份：保留 26 份 ＋ 新增 41 份闪卡/双调/盲测谱）

### R01 识谱 · 入门（22 份）
- \`units/R01/scores/treble-landmarks.musicxml\`：复用自 \`courses/piano-starter/units/U02/scores/treble-landmarks.musicxml\`（PianoSpace 原创）
- \`units/R01/scores/play-bugle-call.musicxml\`：传统三音号角晨曲（公版旋律，PianoSpace C4/E4/G4 改编）
- \`units/R01/scores/w01a-treble-cg-flash.musicxml\`：PianoSpace v2 原创闪卡（C4/G4 地标）
- \`units/R01/scores/w01b-treble-ceg-flash.musicxml\`：PianoSpace v2 原创闪卡（C4/E4/G4 三音）
- \`units/R01/scores/d01-treble-ceg-rhythm.musicxml\`：PianoSpace v2 原创视奏过渡（三音稳拍）
- \`units/R01/scores/c01-blind-ceg.musicxml\`：PianoSpace v2 原创盲测谱（陌生三音）
- \`units/R01/scores/steps-skips.musicxml\`：复用自 \`courses/piano-starter/units/U02/scores/steps-skips.musicxml\`（PianoSpace 原创）
- \`units/R01/scores/play-ode-rh-excerpt.musicxml\`：L. v. Beethoven (1770–1827)《欢乐颂》主题（公版旋律，PianoSpace 右手 4 小节截取简编）
- \`units/R01/scores/w02a-pure-steps-flash.musicxml\`：PianoSpace v2 原创闪卡（纯级进）
- \`units/R01/scores/w02b-pure-skips-flash.musicxml\`：PianoSpace v2 原创闪卡（纯三度跳进）
- \`units/R01/scores/d02-steps-skips-mix.musicxml\`：PianoSpace v2 原创视奏过渡（级进＋三度）
- \`units/R01/scores/c02-blind-steps-skips.musicxml\`：PianoSpace v2 原创盲测谱（陌生级进跳进）
- \`units/R01/scores/bass-walk.musicxml\`：复用自 \`courses/piano-starter/units/U05/scores/bass-walk.musicxml\`（PianoSpace 原创）
- \`units/R01/scores/play-aura-lee-lh.musicxml\`：G. R. Poulton (1828–1867)《Aura Lee》（公版旋律，PianoSpace 左手 C3–G3 简编）
- \`units/R01/scores/w03a-bass-fc-flash.musicxml\`：PianoSpace v2 原创闪卡（低音 F3/C3 大谱表）
- \`units/R01/scores/w03b-bass-steps-flash.musicxml\`：PianoSpace v2 原创闪卡（低音级进大谱表）
- \`units/R01/scores/d03-bass-skips-sight.musicxml\`：PianoSpace v2 原创视奏过渡（低音三度跳进大谱表）
- \`units/R01/scores/c03-blind-bass.musicxml\`：PianoSpace v2 原创盲测谱（低音陌生直读大谱表）
- \`units/R01/scores/grand-staff-sight.musicxml\`：原创大谱表对称参考音交替练习《大谱表对称锚点》（PianoSpace）
- \`units/R01/scores/play-volga-excerpt.musicxml\`：俄罗斯传统民谣《伏尔加船夫曲》（公版旋律，PianoSpace 大谱表交替 4 小节简编）
- \`units/R01/scores/w04a-grand-c4-symmetry.musicxml\`：PianoSpace v2 原创闪卡（大谱表对称定位）
- \`units/R01/scores/c04-blind-grand-alternate.musicxml\`：PianoSpace v2 原创盲测谱（跨行交替）

### R02 识谱 · 基础（27 份）
- \`units/R02/scores/ledger-cruise.musicxml\`：原创 G2–C6 加线参考音扫描练习《高低巡航》（PianoSpace）
- \`units/R02/scores/play-bluebells-scotland.musicxml\`：苏格兰传统民谣《苏格兰的蓝铃花》（公版旋律，PianoSpace 高音 C5 延伸简编）
- \`units/R02/scores/w05a-treble-ledger-flash.musicxml\`：PianoSpace v2 原创闪卡（高音上加线 A5/C6）
- \`units/R02/scores/w05b-bass-ledger-flash.musicxml\`：PianoSpace v2 原创闪卡（低音 G2/C3 大谱表）
- \`units/R02/scores/d05-ledger-both-sight.musicxml\`：PianoSpace v2 原创视奏过渡（双行加线）
- \`units/R02/scores/c05-blind-ledger.musicxml\`：PianoSpace v2 原创盲测谱（高音扩展）
- \`units/R02/scores/wide-leaps-sight.musicxml\`：原创四度、五度与八度音程读谱练习《宽步跳跃》（PianoSpace）
- \`units/R02/scores/play-bridal-chorus-4th.musicxml\`：R. Wagner (1813–1883)《婚礼进行曲》开篇（公版旋律，PianoSpace C 调纯四度 4 小节简编）
- \`units/R02/scores/w06a-4th-vs-5th-flash.musicxml\`：PianoSpace v2 原创闪卡（四度 vs 五度）
- \`units/R02/scores/w06b-octave-frame-flash.musicxml\`：PianoSpace v2 原创闪卡（八度宽框）
- \`units/R02/scores/d06-wide-intervals-mix.musicxml\`：PianoSpace v2 原创视奏过渡（混合宽音程）
- \`units/R02/scores/c06-blind-intervals.musicxml\`：PianoSpace v2 原创盲测谱（宽音程）
- \`units/R02/scores/accidental-glint.musicxml\`：原创临时升降还原号作用域练习《黑键微光》（PianoSpace）
- \`units/R02/scores/play-turkish-march-intro.musicxml\`：W. A. Mozart (1756–1791)《土耳其进行曲 K.331》开篇（公版旋律，PianoSpace 慢速 4 小节简编）
- \`units/R02/scores/w07a-accidental-same-bar.musicxml\`：PianoSpace v2 原创闪卡（同小节延续）
- \`units/R02/scores/w07b-accidental-barline-cancel.musicxml\`：PianoSpace v2 原创闪卡（过线清零与还原）
- \`units/R02/scores/d07-accidental-traps.musicxml\`：PianoSpace v2 原创视奏过渡（综合变音）
- \`units/R02/scores/c07-blind-accidentals.musicxml\`：PianoSpace v2 原创盲测谱（临时变音）
- \`units/R02/scores/key-sig-switch.musicxml\`：原创 G 大调（1♯）与 F 大调（1♭）切换读谱练习《一升一降切换》（PianoSpace）
- \`units/R02/scores/play-red-river-valley-f.musicxml\`：北美传统民谣《红河谷（Red River Valley）》（公版旋律，PianoSpace F 大调双手简编）
- \`units/R02/scores/w08a-g-major-only-wait.musicxml\`：PianoSpace v2 原创双调微练（纯 G 大调）
- \`units/R02/scores/d08a-g-major-rhythm.musicxml\`：PianoSpace v2 原创双调视奏（G 大调短句）
- \`units/R02/scores/d08b-f-major-only-wait.musicxml\`：PianoSpace v2 原创双调微练（纯 F 大调）
- \`units/R02/scores/c08-blind-g-major-both.musicxml\`：PianoSpace v2 原创盲测谱（G 大调双手）
- \`units/R02/scores/ending-roadmap.musicxml\`：原创 1./2. 跳房子反复路线练习《路线闯关》（PianoSpace）
- \`units/R02/scores/play-cancan-endings.musicxml\`：J. Offenbach (1819–1880)《康康舞曲（Can-Can）》（公版旋律，PianoSpace 含 1./2. 跳房子双手简编）
- \`units/R02/scores/w09a-simple-repeat-sign.musicxml\`：PianoSpace v2 原创微练谱（极简反复记号）

### R03 识谱 · 进阶（18 份）
- \`units/R03/scores/two-accidental-cruise.musicxml\`：原创 D 大调（2♯）与 B♭ 大调（2♭）双调号切换练习《双升双降巡航》（PianoSpace）
- \`units/R03/scores/play-jesu-joy-d.musicxml\`：J. S. Bach (1685–1750)《耶稣，世人仰望的喜悦 BWV 147》（公版旋律，PianoSpace D 大调 3/4 拍简编）
- \`units/R03/scores/w10a-d-major-only-wait.musicxml\`：PianoSpace v2 原创双调微练（纯 D 大调）
- \`units/R03/scores/d10a-d-major-both-wait.musicxml\`：PianoSpace v2 原创双调视奏（D 大调双行）
- \`units/R03/scores/d10b-bb-major-only-wait.musicxml\`：PianoSpace v2 原创双调微练（纯 B♭ 大调）
- \`units/R03/scores/c10-blind-bb-major-both.musicxml\`：PianoSpace v2 原创盲测谱（B♭ 大调双手）
- \`units/R03/scores/lead-sheet-drill.musicxml\`：原创 Lead Sheet 和弦符号对照练习《和弦符号解码》（PianoSpace）
- \`units/R03/scores/play-shenandoah-lead.musicxml\`：美国传统民谣《谢南多厄（Shenandoah）》（公版旋律，PianoSpace Lead Sheet 双手简编）
- \`units/R03/scores/w11a-leadsheet-roots-lh.musicxml\`：PianoSpace v2 原创闪卡（Lead Sheet 左手根音大谱表）
- \`units/R03/scores/c11-blind-leadsheet.musicxml\`：PianoSpace v2 原创盲测谱（陌生 Lead Sheet）
- \`units/R03/scores/sight-15sec-challenge.musicxml\`：原创 G 大调 15 秒预读陌生视奏练习《15 秒预读挑战》（PianoSpace）
- \`units/R03/scores/play-eine-kleine-sight.musicxml\`：W. A. Mozart (1756–1791)《G 大调弦乐小夜曲 K.525》主题（公版旋律，PianoSpace 视奏双手简编）
- \`units/R03/scores/w12a-c-major-15sec-mini.musicxml\`：PianoSpace v2 原创盲测热身（C 大调 15 秒预读）
- \`units/R03/scores/c12-blind-g-major-stars.musicxml\`：PianoSpace v2 原创盲测谱（G 大调 STARS）
- \`units/R03/scores/three-key-sight.musicxml\`：原创 C→G→F 三调串联不中断视奏练习《三调串联初见》（PianoSpace）
- \`units/R03/scores/play-loch-lomond-sight.musicxml\`：苏格兰传统民谣《洛蒙德湖（Loch Lomond）》（公版旋律，PianoSpace F 大调视奏毕业版）
- \`units/R03/scores/w13a-f-major-nonstop.musicxml\`：PianoSpace v2 原创热身（F 大调不回头）
- \`units/R03/scores/c13-blind-graduation-3keys.musicxml\`：PianoSpace v2 原创终极毕业盲测谱（C→G→F 三调 8 小节）
`);

console.log('Generated courses/piano-reading/ v2.0.0 (3 units, 13 lessons, 12 SVGs, 67 MusicXMLs, 82 exercises).');
