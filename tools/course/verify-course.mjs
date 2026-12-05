// Universal course quality gate & browser verifier for PianoSpace v2 courses.
// Combines:
// 1. Static contract & musicality checks:
//    - W0/v2 manifest contract (readCourseDirectory) & supported capabilities
//    - Canonical `difficulty` check (rejects legacy `rhythmTolerance` in unit.json)
//    - SOURCES.md completeness for every SVG and MusicXML/MXL file
//    - Per-score MusicXML audit: XML validity, 61-key C2–C7 (MIDI 36–96) range,
//      no bare <grace/> in exercise scores, explicit <alter> matching <key><fifths>
// 2. Cross-course topology checks:
//    - Every prerequisites / nextUnits / satisfies ref resolves in installed courses
//      or belongs to the authoritative 29-unit whitelist (KNOWN_V2_UNITS)
//    - Full DFS cycle detection across all prerequisite edges
// 3. Headless Chrome Playwright verification (unless --static-only):
//    - Packs & imports the course ZIP into an isolated server instance
//    - Visits #/learn, #/learn/course/<id>, and EVERY lesson in the course
//    - Verifies every SVG loads (naturalWidth > 0), every demo renders OSMD
//      (.vf-stavenote > 0) and plays/stops cleanly, every exercise card links cleanly,
//      representative exercises (or all with --check-all-exercises) launch into the
//      player with matching mode/hand, and 390px mobile viewport has <= 1px overflow.

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { packCourseDirectory, parseUnitRef, readCourseDirectory } from '../../lib/course-package.mjs';
import { LEARNING_ROUTES } from '../../web/assets/learn-routes.js';
import { KEYBOARD_61_MAX_MIDI, KEYBOARD_61_MIN_MIDI, keySignatureAlters } from './lib/musicxml-builder.mjs';

const STEP_SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// Authoritative 29-unit whitelist: piano-starter (U00–U08) + 20 v2 skill-tree units.
export const KNOWN_V2_UNITS = new Set([
  'piano-starter:U00',
  'piano-starter:U01',
  'piano-starter:U02',
  'piano-starter:U03',
  'piano-starter:U04',
  'piano-starter:U05',
  'piano-starter:U06',
  'piano-starter:U07',
  'piano-starter:U08',
  ...LEARNING_ROUTES[0].sequence,
]);

const orderedXmlParser = new XMLParser({
  preserveOrder: true,
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  parseTagValue: false,
});

function tagNameOf(node) {
  for (const k of Object.keys(node)) {
    if (k !== ':@' && k !== '#text') return k;
  }
  return null;
}

function childNodes(node, name) {
  const tag = tagNameOf(node);
  const children = tag ? node[tag] : [];
  if (!Array.isArray(children)) return [];
  return name ? children.filter(c => tagNameOf(c) === name) : children;
}

function textOf(node) {
  const tag = tagNameOf(node);
  const children = tag ? node[tag] : [];
  if (!Array.isArray(children)) return '';
  let out = '';
  for (const c of children) {
    if (typeof c['#text'] === 'string' || typeof c['#text'] === 'number') out += String(c['#text']);
  }
  return out.trim();
}

function firstChildText(node, childTag) {
  const found = childNodes(node, childTag)[0];
  return found ? textOf(found) : null;
}

function attrOf(node, attr) {
  return node?.[':@']?.[`@_${attr}`];
}

// Audit a single MusicXML text for validity, 61-key MIDI range, bare <grace/>,
// and missing diatonic <alter> under active <key><fifths>.
export function auditCourseMusicXml(xmlText, {
  file = 'score.musicxml',
  isExercise = false,
  minMidi = KEYBOARD_61_MIN_MIDI,
  maxMidi = KEYBOARD_61_MAX_MIDI,
} = {}) {
  const errors = [];
  const valid = XMLValidator.validate(xmlText);
  if (valid !== true) {
    errors.push({
      code: 'INVALID_XML',
      file,
      pointer: '',
      message: valid.err?.msg || 'MusicXML 语法无效',
    });
    return { ok: false, errors, noteCount: 0, minMidiSeen: null, maxMidiSeen: null };
  }

  let doc;
  try {
    doc = orderedXmlParser.parse(xmlText);
  } catch (err) {
    errors.push({ code: 'XML_PARSE_FAILED', file, pointer: '', message: err.message });
    return { ok: false, errors, noteCount: 0, minMidiSeen: null, maxMidiSeen: null };
  }

  const root = doc.find(n => tagNameOf(n) === 'score-partwise');
  if (!root) {
    errors.push({ code: 'UNSUPPORTED_MUSICXML_ROOT', file, pointer: '', message: '缺少 <score-partwise> 根节点' });
    return { ok: false, errors, noteCount: 0, minMidiSeen: null, maxMidiSeen: null };
  }

  let noteCount = 0;
  let minMidiSeen = Infinity;
  let maxMidiSeen = -Infinity;

  for (const part of childNodes(root, 'part')) {
    let keyMap = keySignatureAlters(0);
    for (const measure of childNodes(part, 'measure')) {
      const mNum = attrOf(measure, 'number') ?? '?';
      // Per-measure accidental memory keyed by `${staff}:${step}${octave}`
      const barAccState = new Map();
      const endingStarts = [];
      const endingStops = new Set();
      let currentChord = null;
      const flushChord = () => {
        if (!currentChord || currentChord.midis.length < 2) {
          currentChord = null;
          return;
        }
        const span = Math.max(...currentChord.midis) - Math.min(...currentChord.midis);
        if (span > 12) {
          errors.push({
            code: 'CHORD_SPAN_EXCEEDS_OCTAVE',
            file,
            pointer: `measure[${mNum}]`,
            message: `第 ${mNum} 小节第 ${currentChord.staff} 谱表单手齐按和弦跨度达 ${span} 半音（超过八度 12 半音），不适合普通手型齐按`,
          });
        }
        currentChord = null;
      };

      for (const el of childNodes(measure)) {
        const tag = tagNameOf(el);
        if (tag === 'barline') {
          for (const endNode of childNodes(el, 'ending')) {
            const num = attrOf(endNode, 'number');
            const type = attrOf(endNode, 'type');
            if (type === 'start' && num) endingStarts.push(num);
            else if ((type === 'stop' || type === 'discontinue') && num) endingStops.add(num);
          }
          continue;
        }
        if (tag === 'backup' || tag === 'forward') {
          flushChord();
          continue;
        }
        if (tag === 'attributes') {
          const keyNode = childNodes(el, 'key')[0];
          if (keyNode) {
            const fifthsText = firstChildText(keyNode, 'fifths');
            if (fifthsText !== null && Number.isFinite(Number(fifthsText))) {
              keyMap = keySignatureAlters(Number(fifthsText));
            }
          }
          continue;
        }
        if (tag !== 'note') continue;

        const isChord = childNodes(el, 'chord').length > 0;
        if (!isChord) flushChord();

        const hasGrace = childNodes(el, 'grace').length > 0;
        if (hasGrace && isExercise) {
          errors.push({
            code: 'BARE_GRACE_IN_EXERCISE',
            file,
            pointer: `measure[${mNum}]`,
            message: `第 ${mNum} 小节练习谱包含裸 <grace/>（会与主音合进同一齐按目标组），请改为显式十六分音符展开记谱`,
          });
        }

        const pitchNode = childNodes(el, 'pitch')[0];
        if (!pitchNode) continue;

        const step = (firstChildText(pitchNode, 'step') || '').toUpperCase();
        const octaveStr = firstChildText(pitchNode, 'octave');
        const alterStr = firstChildText(pitchNode, 'alter');
        if (!(step in STEP_SEMITONES) || octaveStr === null) continue;

        const octave = Number(octaveStr);
        const alter = alterStr !== null ? Number(alterStr) : 0;
        const midi = (octave + 1) * 12 + STEP_SEMITONES[step] + alter;
        noteCount++;
        if (midi < minMidiSeen) minMidiSeen = midi;
        if (midi > maxMidiSeen) maxMidiSeen = midi;

        const alterMark = alter === 1 ? '#' : alter === -1 ? 'b' : alter > 1 ? '##' : alter < -1 ? 'bb' : '';
        const pitchLabel = `${step}${alterMark}${octave}`;

        if (midi < minMidi || midi > maxMidi) {
          errors.push({
            code: 'OUT_OF_61_KEY_RANGE',
            file,
            pointer: `measure[${mNum}]`,
            message: `第 ${mNum} 小节音高 ${pitchLabel} (MIDI ${midi}) 超出 61 键允许音域 [${minMidi}..${maxMidi}]`,
          });
        }

        // Verify explicit <alter> agrees with active key signature / bar accidental state
        const staff = firstChildText(el, 'staff') || '1';
        if (!isChord) currentChord = { staff, midis: [midi] };
        else if (currentChord) currentChord.midis.push(midi);
        const accText = firstChildText(el, 'accidental');
        const ties = childNodes(el, 'tie').map(t => attrOf(t, 'type'));
        const isTieStop = ties.includes('stop');
        const stateKey = `${staff}:${step}${octave}`;

        if (accText) {
          barAccState.set(stateKey, alter);
        } else if (!isTieStop) {
          const expectedAlter = barAccState.has(stateKey) ? barAccState.get(stateKey) : (keyMap[step] ?? 0);
          if (alter !== expectedAlter) {
            errors.push({
              code: 'MISSING_KEY_SIG_ALTER',
              file,
              pointer: `measure[${mNum}]`,
              message: `第 ${mNum} 小节音高 ${pitchLabel} 的 <alter>(${alter}) 与当前调号/小节变音状态(${expectedAlter})不一致且未标注 <accidental>`,
            });
          }
        }
      }
      flushChord();
      for (const num of endingStarts) {
        if (!endingStops.has(num)) {
          errors.push({
            code: 'UNCLOSED_ENDING_BRACKET',
            file,
            pointer: `measure[${mNum}]`,
            message: `第 ${mNum} 小节存在 <ending number="${num}" type="start"/> 但缺少对应的 stop/discontinue 闭合标签`,
          });
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    noteCount,
    minMidiSeen: noteCount > 0 ? minMidiSeen : null,
    maxMidiSeen: noteCount > 0 ? maxMidiSeen : null,
  };
}

// Static audit of a single course directory (contract + legacy fields + SOURCES.md + MusicXML)
export function auditCourseDirectory(courseDir, {
  allowUnsupported = false,
  minMidi = KEYBOARD_61_MIN_MIDI,
  maxMidi = KEYBOARD_61_MAX_MIDI,
} = {}) {
  const resolved = path.resolve(courseDir);
  const read = readCourseDirectory(resolved);
  if (!read.ok) {
    return {
      ok: false,
      courseDir: resolved,
      courseId: null,
      manifest: null,
      errors: read.errors,
      warnings: [],
      stats: null,
    };
  }

  const { manifest, files } = read;
  const errors = [];
  const warnings = [];

  if (!allowUnsupported && manifest.unsupportedCapabilities.length > 0) {
    errors.push({
      code: 'UNSUPPORTED_CAPABILITIES',
      file: 'course.json',
      pointer: 'requiredCapabilities',
      message: `课程依赖当前平台未支持的能力：${manifest.unsupportedCapabilities.join(', ')}`,
    });
  }

  // Check raw unit.json files for legacy rhythmTolerance field
  for (const unit of manifest.units) {
    const unitFile = `units/${unit.unitId}/unit.json`;
    const buf = files.get(unitFile);
    if (!buf) continue;
    try {
      const rawUnit = JSON.parse(buf.toString('utf8'));
      for (const [exId, exDef] of Object.entries(rawUnit.exercises || {})) {
        if (exDef && Object.prototype.hasOwnProperty.call(exDef, 'rhythmTolerance')) {
          errors.push({
            code: 'LEGACY_RHYTHM_TOLERANCE',
            file: unitFile,
            pointer: `exercises.${exId}.rhythmTolerance`,
            message: '请使用规范字段 "difficulty": "relaxed" | "standard" 替代历史字段 rhythmTolerance',
          });
        }
      }
    } catch {
      // Already parsed by readCourseDirectory
    }
  }

  // Check SOURCES.md presence & asset coverage
  const sourcesBuf = files.get('SOURCES.md');
  const mediaFiles = [];
  const scoreFiles = [];
  for (const relPath of files.keys()) {
    const lower = relPath.toLowerCase();
    if (lower.endsWith('.svg')) mediaFiles.push(relPath);
    if (lower.endsWith('.musicxml') || lower.endsWith('.xml') || lower.endsWith('.mxl')) scoreFiles.push(relPath);
  }

  if (!sourcesBuf) {
    errors.push({
      code: 'MISSING_SOURCES_MD',
      file: 'SOURCES.md',
      pointer: '',
      message: '课程根目录缺少素材来源与版权登记文件 SOURCES.md',
    });
  } else {
    const sourcesText = sourcesBuf.toString('utf8');
    for (const assetPath of [...mediaFiles, ...scoreFiles]) {
      if (!sourcesText.includes(assetPath)) {
        errors.push({
          code: 'UNDECLARED_SOURCE_ASSET',
          file: 'SOURCES.md',
          pointer: assetPath,
          message: `SOURCES.md 未登记素材路径：${assetPath}`,
        });
      }
    }
  }

  // Map score file -> whether referenced by any exercise
  const exerciseScoreFiles = new Set();
  for (const unit of manifest.units) {
    for (const ex of Object.values(unit.exercises || {})) {
      const sc = unit.scores?.[ex.score];
      if (sc?.file) exerciseScoreFiles.add(sc.file);
    }
  }

  let auditedScores = 0;
  let totalNotes = 0;
  for (const scorePath of scoreFiles) {
    if (scorePath.toLowerCase().endsWith('.mxl')) continue;
    const xmlText = files.get(scorePath).toString('utf8');
    const scoreAudit = auditCourseMusicXml(xmlText, {
      file: scorePath,
      isExercise: exerciseScoreFiles.has(scorePath),
      minMidi,
      maxMidi,
    });
    auditedScores++;
    totalNotes += scoreAudit.noteCount;
    if (!scoreAudit.ok) errors.push(...scoreAudit.errors);
  }

  return {
    ok: errors.length === 0,
    courseDir: resolved,
    courseId: manifest.courseId,
    manifest,
    errors,
    warnings,
    stats: {
      units: manifest.units.length,
      lessons: manifest.units.reduce((sum, u) => sum + u.lessons.length, 0),
      svgs: mediaFiles.length,
      scores: scoreFiles.length,
      auditedScores,
      totalNotes,
    },
  };
}

// Cross-course collection audit: validates each course + verifies all
// prerequisites / nextUnits / satisfies refs + DFS cycle detection.
export function auditCourseCollection(courseDirs, {
  allowUnsupported = false,
  knownUnits = KNOWN_V2_UNITS,
} = {}) {
  const results = [];
  const errors = [];
  const warnings = [];
  const installedCourses = new Map(); // courseId -> Set(unitId)
  const prereqGraph = new Map();      // "courseId:unitId" -> Set("targetCourse:targetUnit")

  for (const dir of courseDirs) {
    const res = auditCourseDirectory(dir, { allowUnsupported });
    results.push(res);
    if (!res.ok) errors.push(...res.errors);
    warnings.push(...res.warnings);
    if (!res.manifest) continue;

    const cid = res.manifest.courseId;
    if (installedCourses.has(cid)) {
      errors.push({
        code: 'DUPLICATE_COURSE_ID',
        file: dir,
        pointer: 'courseId',
        message: `重复的 courseId：${cid}`,
      });
      continue;
    }
    installedCourses.set(cid, new Set(res.manifest.units.map(u => u.unitId)));
  }

  function resolveRef(rawRef, ownerCourseId) {
    const parsed = parseUnitRef(rawRef);
    if (!parsed) return null;
    const targetCourseId = parsed.crossCourse ? parsed.courseId : ownerCourseId;
    return {
      raw: rawRef,
      courseId: targetCourseId,
      unitId: parsed.unitId,
      full: `${targetCourseId}:${parsed.unitId}`,
    };
  }

  function validateRef(rawRef, ownerCourseId, ownerUnitId, file, pointer, { disallowSelf = true } = {}) {
    const ref = resolveRef(rawRef, ownerCourseId);
    if (!ref) {
      errors.push({ code: 'INVALID_UNIT_REF', file, pointer, message: `无效的单元引用格式：${rawRef}` });
      return null;
    }
    if (disallowSelf && ownerUnitId && ref.full === `${ownerCourseId}:${ownerUnitId}`) {
      errors.push({ code: 'SELF_UNIT_REF', file, pointer, message: `单元不能引用自身：${ref.full}` });
      return null;
    }
    if (installedCourses.has(ref.courseId)) {
      if (!installedCourses.get(ref.courseId).has(ref.unitId)) {
        errors.push({
          code: 'BROKEN_UNIT_REF',
          file,
          pointer,
          message: `引用了已存在课程中不存在的单元：${ref.full}`,
        });
        return null;
      }
    } else if (knownUnits && !knownUnits.has(ref.full)) {
      errors.push({
        code: 'UNKNOWN_EXTERNAL_UNIT_REF',
        file,
        pointer,
        message: `跨包引用 ${ref.full} 未在已安装课程中，也不在权威技能树白名单内（疑似拼写错误）`,
      });
      return null;
    }
    return ref;
  }

  for (const res of results) {
    if (!res.manifest) continue;
    const { courseId, satisfies, units } = res.manifest;

    for (const [idx, rawSat] of (satisfies || []).entries()) {
      validateRef(rawSat, courseId, null, `${courseId}/course.json`, `satisfies[${idx}]`, { disallowSelf: false });
    }

    for (const unit of units) {
      const fullId = `${courseId}:${unit.unitId}`;
      const file = `${courseId}/units/${unit.unitId}/unit.json`;
      if (!prereqGraph.has(fullId)) prereqGraph.set(fullId, new Set());

      for (const [idx, rawPre] of (unit.prerequisites || []).entries()) {
        const ref = validateRef(rawPre, courseId, unit.unitId, file, `prerequisites[${idx}]`);
        if (ref) prereqGraph.get(fullId).add(ref.full);
      }

      for (const [idx, rawNext] of (unit.nextUnits || []).entries()) {
        validateRef(rawNext, courseId, unit.unitId, file, `nextUnits[${idx}]`);
      }
    }
  }

  // DFS 3-color cycle detection across all prerequisite edges
  const color = new Map(); // 0=unvisited, 1=visiting, 2=visited
  const stack = [];
  const reportedCycles = new Set();

  function dfs(node) {
    color.set(node, 1);
    stack.push(node);
    for (const dep of prereqGraph.get(node) || []) {
      if (!prereqGraph.has(dep)) continue; // external not-yet-installed unit
      const state = color.get(dep) || 0;
      if (state === 1) {
        const startIdx = stack.indexOf(dep);
        const cycle = [...stack.slice(startIdx), dep];
        const sig = cycle.join(' -> ');
        if (!reportedCycles.has(sig)) {
          reportedCycles.add(sig);
          errors.push({
            code: 'PREREQUISITE_CYCLE',
            file: 'courses',
            pointer: node,
            message: `检测到前置依赖环路：${sig}`,
          });
        }
      } else if (state === 0) {
        dfs(dep);
      }
    }
    stack.pop();
    color.set(node, 2);
  }

  for (const node of prereqGraph.keys()) {
    if ((color.get(node) || 0) === 0) dfs(node);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    courses: results.map(r => ({
      courseId: r.courseId,
      courseDir: r.courseDir,
      ok: r.ok,
      stats: r.stats,
    })),
  };
}

// server/app.mjs binds PIANO_DATA_DIR & SQLite once at ESM import time, so keep one
// process-lifetime isolated temp dataDir and uninstall each verified course in finally.
let sharedVerifyDataDir = null;
function getSharedVerifyDataDir() {
  if (!sharedVerifyDataDir) {
    sharedVerifyDataDir = mkdtempSync(path.join(tmpdir(), 'pianospace-course-verify-data-'));
    process.once('exit', () => {
      try { rmSync(sharedVerifyDataDir, { recursive: true, force: true }); } catch {}
    });
  }
  return sharedVerifyDataDir;
}

// Headless Chrome Playwright end-to-end verification of a single course package
export async function verifyCourseInBrowser(courseDir, {
  checkAllExercises = false,
  headless = true,
} = {}) {
  const resolved = path.resolve(courseDir);
  const packed = packCourseDirectory(resolved);
  if (!packed.ok) {
    return { ok: false, errors: packed.errors, summary: null };
  }
  const { manifest, zipBytes } = packed;

  const dataDir = getSharedVerifyDataDir();
  const zipDir = mkdtempSync(path.join(tmpdir(), 'pianospace-course-verify-zip-'));
  const zipPath = path.join(zipDir, `${manifest.courseId}.zip`);
  writeFileSync(zipPath, zipBytes);

  process.env.PIANO_DATA_DIR = dataDir;
  const { createApp } = await import('../../server/app.mjs');
  const { chromium } = await import('playwright');

  const app = createApp();
  await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.address().port}`;

  const browser = await chromium.launch({ channel: 'chrome', headless });
  const errors = [];
  const pageErrors = [];
  const consoleErrors = [];
  const summary = {
    courseId: manifest.courseId,
    contentVersion: manifest.contentVersion,
    lessonsChecked: 0,
    imagesVerified: 0,
    demosVerified: 0,
    exerciseCardsVerified: 0,
    exercisesLaunched: 0,
    mobileRoutesChecked: 0,
  };

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await context.newPage();
    page.on('pageerror', err => pageErrors.push(`${page.url()}: ${err.message}`));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(`${page.url()}: ${msg.text()}`);
    });

    async function assertMobileNoOverflow(routeLabel) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(40);
      const metric = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const overflow = document.documentElement.scrollWidth - vw;
        let offender = '';
        if (overflow > 1) {
          let maxR = vw;
          const isClippedByAncestor = (el) => {
            let p = el.parentElement;
            while (p && p !== document.body && p !== document.documentElement) {
              const ox = getComputedStyle(p).overflowX;
              if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return true;
              p = p.parentElement;
            }
            return false;
          };
          for (const el of document.querySelectorAll('body *')) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.right > maxR + 1 && !isClippedByAncestor(el)) {
              maxR = r.right;
              const cls = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).join('.')}` : '';
              offender = `${el.tagName.toLowerCase()}${cls} (right=${Math.round(r.right)}px)`;
            }
          }
        }
        return { overflow, offender };
      });
      await page.setViewportSize({ width: 1280, height: 860 });
      summary.mobileRoutesChecked++;
      if (metric.overflow > 1) {
        errors.push({
          code: 'MOBILE_HORIZONTAL_OVERFLOW',
          file: routeLabel,
          pointer: '390px',
          message: `390px 视口出现 ${metric.overflow}px 横向溢出${metric.offender ? `（${metric.offender}）` : ''}`,
        });
      }
    }

    // 1. Import ZIP via #/learn UI
    await page.goto(`${base}/#/learn`);
    await page.waitForSelector('input[type="file"][accept=".zip"]', { state: 'attached', timeout: 15000 });
    await page.locator('input[type="file"][accept=".zip"]').setInputFiles(zipPath);
    await page.locator('.learn-course-title', { hasText: manifest.title }).waitFor({ timeout: 20000 });
    await assertMobileNoOverflow('#/learn');

    // 2. Open course overview page
    await page.goto(`${base}/#/learn/course/${encodeURIComponent(manifest.courseId)}`);
    await page.waitForSelector('.learn-unit-card, .learn-unit-list, .learn-main', { timeout: 15000 });
    await assertMobileNoOverflow(`#/learn/course/${manifest.courseId}`);

    // 3. Visit every lesson
    const exercisesToLaunch = [];
    for (const unit of manifest.units) {
      let pickedForUnit = false;
      for (const lesson of unit.lessons) {
        const route = `#/learn/lesson/${encodeURIComponent(manifest.courseId)}/${encodeURIComponent(lesson.lessonId)}`;
        await page.goto(`${base}/${route}`);
        await page.waitForSelector('.learn-article', { timeout: 15000 });
        summary.lessonsChecked++;

        // 3a. Verify all images (SVG/PNG/etc.) load cleanly
        const imgCount = await page.locator('.learn-md-img').count();
        for (let i = 0; i < imgCount; i++) {
          const img = page.locator('.learn-md-img').nth(i);
          const loaded = await img.evaluate(async el => {
            if (!el.complete) {
              await new Promise(resolve => {
                el.addEventListener('load', resolve, { once: true });
                el.addEventListener('error', resolve, { once: true });
                setTimeout(resolve, 8000);
              });
            }
            return { ok: el.complete && el.naturalWidth > 0, src: el.getAttribute('src'), w: el.naturalWidth, h: el.naturalHeight };
          });
          if (!loaded.ok) {
            errors.push({
              code: 'IMAGE_LOAD_FAILED',
              file: lesson.file,
              pointer: loaded.src || `img[${i}]`,
              message: `短课 ${lesson.lessonId} 插图加载失败（naturalWidth=${loaded.w}）：${loaded.src}`,
            });
          } else {
            summary.imagesVerified++;
          }
        }

        // 3b. Verify all demo blocks render OSMD notes and play/stop cleanly
        const demoCount = await page.locator('.learn-demo-card').count();
        for (let i = 0; i < demoCount; i++) {
          const card = page.locator('.learn-demo-card').nth(i);
          const anchor = await card.getAttribute('data-step-anchor') || `demo[${i}]`;
          await card.scrollIntoViewIfNeeded();
          try {
            await card.locator('.learn-demo-score svg .vf-stavenote, .learn-demo-score .form-error').first().waitFor({ timeout: 20000 });
          } catch {
            errors.push({
              code: 'DEMO_RENDER_TIMEOUT',
              file: lesson.file,
              pointer: anchor,
              message: `短课 ${lesson.lessonId} 示范 ${anchor} 乐谱渲染超时`,
            });
            continue;
          }

          const renderState = await card.evaluate(el => ({
            notes: el.querySelectorAll('.learn-demo-score svg .vf-stavenote').length,
            err: el.querySelector('.learn-demo-score .form-error')?.textContent?.trim() || '',
          }));
          if (renderState.err || renderState.notes === 0) {
            errors.push({
              code: 'DEMO_RENDER_FAILED',
              file: lesson.file,
              pointer: anchor,
              message: `短课 ${lesson.lessonId} 示范 ${anchor} 渲染失败（notes=${renderState.notes}）：${renderState.err || '无音符'}`,
            });
            continue;
          }

          // Click play, confirm playback starts, then stop cleanly
          const playBtn = card.getByRole('button', { name: '试听示范' });
          const stopBtn = card.getByRole('button', { name: '停止' });
          await playBtn.click();
          const handle = await card.elementHandle();
          try {
            await page.waitForFunction(
              el => el.dataset.demoPlaying === 'true' || Boolean(el.querySelector('.learn-demo-status')?.textContent?.trim()),
              handle,
              { timeout: 10000 },
            );
          } catch {
            errors.push({
              code: 'DEMO_PLAY_TIMEOUT',
              file: lesson.file,
              pointer: anchor,
              message: `短课 ${lesson.lessonId} 示范 ${anchor} 点击试听后未进入播放状态`,
            });
            continue;
          }

          const statusErr = await card.locator('.learn-demo-status').textContent();
          if (statusErr && statusErr.trim()) {
            errors.push({
              code: 'DEMO_PLAY_ERROR',
              file: lesson.file,
              pointer: anchor,
              message: `短课 ${lesson.lessonId} 示范 ${anchor} 试听报错：${statusErr.trim()}`,
            });
          } else {
            if (await stopBtn.isEnabled()) {
              await stopBtn.click();
              await page.waitForFunction(el => el.dataset.demoPlaying === 'false', handle, { timeout: 5000 });
            }
            summary.demosVerified++;
          }
        }

        // 3c. Verify all exercise cards render with valid launch links
        const exBlocks = lesson.blocks.filter(b => b.type === 'exercise');
        for (const blk of exBlocks) {
          const exDef = unit.exercises?.[blk.ref];
          const card = page.locator(`[data-step-anchor="${blk.ref}"]`);
          const link = card.locator('a[href^="#/learn/practice/"]').first();
          const linkCount = await link.count();
          if (linkCount === 0) {
            errors.push({
              code: 'EXERCISE_LINK_MISSING',
              file: lesson.file,
              pointer: blk.ref,
              message: `短课 ${lesson.lessonId} 练习 ${blk.ref} 缺少进入播放器的链接`,
            });
            continue;
          }
          const href = await link.getAttribute('href');
          summary.exerciseCardsVerified++;
          if (checkAllExercises || !pickedForUnit) {
            pickedForUnit = true;
            exercisesToLaunch.push({
              unitId: unit.unitId,
              lessonId: lesson.lessonId,
              exerciseId: blk.ref,
              href,
              expectedMode: exDef?.mode,
              expectedHand: exDef?.hand,
              expectedLayout: exDef?.layout,
            });
          }
        }

        // 3d. Mobile 390px overflow check on this lesson
        await assertMobileNoOverflow(`${manifest.courseId}/${lesson.lessonId}`);
      }
    }

    // 4. Launch representative (or all) exercises into player
    for (const ex of exercisesToLaunch) {
      await page.goto(`${base}/${ex.href}`);
      try {
        await page.waitForSelector('.course-practice-bar', { timeout: 15000 });
        await page.waitForSelector('.practice-bar:not([hidden])', { timeout: 15000 });
      } catch {
        errors.push({
          code: 'EXERCISE_LAUNCH_FAILED',
          file: `${ex.unitId}/${ex.lessonId}`,
          pointer: ex.exerciseId,
          message: `练习 ${ex.exerciseId} 未能正常加载课程练习栏`,
        });
        continue;
      }

      if (ex.expectedMode) {
        const actualMode = await page.locator('[data-mode]').inputValue();
        if (actualMode !== ex.expectedMode) {
          errors.push({
            code: 'EXERCISE_MODE_MISMATCH',
            file: `${ex.unitId}/${ex.lessonId}`,
            pointer: ex.exerciseId,
            message: `练习 ${ex.exerciseId} 预期模式 ${ex.expectedMode}，实际 ${actualMode}`,
          });
        }
      }
      if (ex.expectedHand) {
        const actualHand = await page.locator('[data-hand]').inputValue();
        if (actualHand !== ex.expectedHand) {
          errors.push({
            code: 'EXERCISE_HAND_MISMATCH',
            file: `${ex.unitId}/${ex.lessonId}`,
            pointer: ex.exerciseId,
            message: `练习 ${ex.exerciseId} 预期手别 ${ex.expectedHand}，实际 ${actualHand}`,
          });
        }
      }

      if (ex.expectedLayout !== 'waterfall') {
        try {
          await page.locator('.vf-stavenote').first().waitFor({ timeout: 15000 });
        } catch {
          errors.push({
            code: 'EXERCISE_STAFF_NOT_RENDERED',
            file: `${ex.unitId}/${ex.lessonId}`,
            pointer: ex.exerciseId,
            message: `练习 ${ex.exerciseId} 播放器未能渲染五线谱音符`,
          });
          continue;
        }
      }
      summary.exercisesLaunched++;
    }

    for (const pe of pageErrors) {
      errors.push({ code: 'PAGE_ERROR', file: manifest.courseId, pointer: '', message: pe });
    }
    for (const ce of consoleErrors) {
      errors.push({ code: 'CONSOLE_ERROR', file: manifest.courseId, pointer: '', message: ce });
    }
  } finally {
    await browser.close();
    try {
      await fetch(`${base}/api/learn/courses/${encodeURIComponent(manifest.courseId)}`, { method: 'DELETE' });
    } catch {}
    await new Promise(resolve => app.close(resolve));
    try { rmSync(zipDir, { recursive: true, force: true }); } catch {}
  }

  return {
    ok: errors.length === 0,
    errors,
    summary,
  };
}

function discoverCourseDirs(rootDir) {
  if (!existsSync(rootDir)) return [];
  return readdirSync(rootDir)
    .map(name => path.join(rootDir, name))
    .filter(full => {
      try {
        return statSync(full).isDirectory() && existsSync(path.join(full, 'course.json'));
      } catch {
        return false;
      }
    });
}

async function runCli() {
  const args = process.argv.slice(2);
  let targetArg = null;
  let coursesDirArg = null;
  let staticOnly = false;
  let verifyAll = false;
  let allowUnsupported = false;
  let checkAllExercises = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--static-only') staticOnly = true;
    else if (a === '--all') verifyAll = true;
    else if (a === '--allow-unsupported') allowUnsupported = true;
    else if (a === '--check-all-exercises') checkAllExercises = true;
    else if (a === '--courses-dir') coursesDirArg = args[++i];
    else if (a === '--help' || a === '-h') {
      console.log('用法：node tools/course/verify-course.mjs <课程目录> [--courses-dir courses] [--static-only] [--check-all-exercises] [--allow-unsupported]');
      console.log('      node tools/course/verify-course.mjs --all [--courses-dir courses] [--static-only]');
      process.exit(0);
    } else if (!a.startsWith('-')) {
      targetArg = a;
    } else {
      console.error(`未知参数：${a}`);
      process.exit(1);
    }
  }

  if (!targetArg && !verifyAll && !staticOnly) {
    console.error('用法：node tools/course/verify-course.mjs <课程目录> [--static-only] [--check-all-exercises]');
    process.exit(1);
  }

  const coursesRoot = path.resolve(coursesDirArg || (targetArg ? path.dirname(path.resolve(targetArg)) : 'courses'));
  const siblingDirs = discoverCourseDirs(coursesRoot);
  const collectionDirs = [...siblingDirs];
  const resolvedTarget = targetArg ? path.resolve(targetArg) : null;
  if (resolvedTarget && !collectionDirs.some(d => path.resolve(d) === resolvedTarget)) {
    collectionDirs.push(resolvedTarget);
  }

  const staticAudit = auditCourseCollection(collectionDirs, { allowUnsupported });
  const browserResults = [];

  if (staticAudit.ok && !staticOnly) {
    const targetsToVerify = verifyAll ? collectionDirs : (resolvedTarget ? [resolvedTarget] : []);
    for (const dir of targetsToVerify) {
      const bRes = await verifyCourseInBrowser(dir, { checkAllExercises });
      browserResults.push({ courseDir: dir, ...bRes });
    }
  }

  const allOk = staticAudit.ok && browserResults.every(r => r.ok);
  const report = {
    ok: allOk,
    staticAudit: {
      ok: staticAudit.ok,
      courses: staticAudit.courses,
      errors: staticAudit.errors,
      warnings: staticAudit.warnings,
    },
    browserVerification: staticOnly ? 'skipped (--static-only)' : browserResults,
  };

  if (allOk) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(0);
  } else {
    console.error(JSON.stringify(report, null, 2));
    process.exit(1);
  }
}

const isMain = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  await runCli();
}
