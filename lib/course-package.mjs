// Shared course package validation and packing logic used by both the server
// importer and the author CLI tools so both enforce the exact same W0 contract.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { unzipSync, zipSync } from 'fflate';

export const COURSE_FORMAT_VERSION = 1;
export const MAX_COURSE_ZIP_BYTES = 32 * 1024 * 1024;
export const MAX_COURSE_UNPACKED_BYTES = 64 * 1024 * 1024;
export const MAX_COURSE_SCORE_BYTES = 2 * 1024 * 1024;
export const MAX_COURSE_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_COURSE_FILES = 500;

export const SUPPORTED_CAPABILITIES = new Set([
  'reading', 'demo.synth', 'practice.wait', 'practice.rhythm', 'practice.duration', 'practice.dynamics', 'practice.rest', 'self-check',
]);
export const KNOWN_UNSUPPORTED_CAPABILITIES = new Set([
  'media.audio', 'media.video',
]);
export const COURSE_TRACKS = new Set([
  'starter', 'foundations', 'reading', 'rhythm', 'technique', 'integration', 'play-melody', 'play-chords',
]);
export const UNIT_LEVELS = new Set(['Lv.0', 'Lv.1', 'Lv.2', 'Lv.3']);

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const SCORE_EXTS = new Set(['.musicxml', '.xml', '.mxl']);
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.svg', '.webp']);
const ALLOWED_EXTS = new Set(['.json', '.md', ...SCORE_EXTS, ...IMAGE_EXTS]);

export function parseUnitRef(raw, { requireCourse = false } = {}) {
  if (typeof raw !== 'string' || !raw) return null;
  if (raw.includes(':')) {
    const parts = raw.split(':');
    if (parts.length !== 2 || !ID_PATTERN.test(parts[0]) || !ID_PATTERN.test(parts[1])) return null;
    return { ref: `${parts[0]}:${parts[1]}`, courseId: parts[0], unitId: parts[1], crossCourse: true };
  }
  if (requireCourse || !ID_PATTERN.test(raw)) return null;
  return { ref: raw, courseId: null, unitId: raw, crossCourse: false };
}

function addError(errors, code, file, pointer, message) {
  errors.push({ code, file, pointer, message });
}

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;
}

function isNonNegInt(value) {
  return Number.isInteger(value) && value >= 0;
}

export function normalizeEntryPath(raw) {
  if (typeof raw !== 'string' || !raw) return { ok: false, reason: '路径为空' };
  if (raw.includes('\\') || /[\x00-\x1f\x7f]/.test(raw)) return { ok: false, reason: '路径包含非法字符或反斜杠' };
  if (raw.startsWith('/') || /^[A-Za-z]:/.test(raw)) return { ok: false, reason: '禁止绝对路径' };
  const parts = raw.split('/');
  if (parts.some(segment => !segment || segment === '.' || segment === '..')) {
    return { ok: false, reason: '路径包含空段或越界目录段' };
  }
  return { ok: true, normalized: parts.join('/') };
}

export function extractMarkdownBlocks(markdown, file, errors) {
  const blocks = [];
  const fence = /```pianospace[ \t]*\r?\n([\s\S]*?)```/g;
  let match, index = 0;
  while ((match = fence.exec(markdown))) {
    index++;
    const body = match[1];
    const fields = Object.create(null);
    for (const rawLine of body.replace(/\r\n?/g, '\n').split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;
      const kv = /^([a-zA-Z]+)\s*:\s*(.+)$/.exec(line);
      if (!kv) {
        addError(errors, 'INVALID_BLOCK_SYNTAX', file, `pianospace[${index}]`, `无法解析交互块行：${line}`);
        continue;
      }
      fields[kv[1].toLowerCase()] = kv[2].trim();
    }
    if (!['demo', 'exercise', 'self-check'].includes(fields.type)) {
      addError(errors, 'INVALID_BLOCK_TYPE', file, `pianospace[${index}].type`, `不支持的交互块类型：${fields.type || '(空)'}`);
      continue;
    }
    if (!ID_PATTERN.test(fields.ref || '')) {
      addError(errors, 'INVALID_BLOCK_REF', file, `pianospace[${index}].ref`, `无效的交互块引用 ID：${fields.ref || '(空)'}`);
      continue;
    }
    blocks.push({ type: fields.type, ref: fields.ref, index });
  }
  return blocks;
}

function validateCapabilities(list, file, pointer, errors) {
  const unsupported = [];
  if (list === undefined) return unsupported;
  if (!Array.isArray(list)) {
    addError(errors, 'INVALID_CAPABILITIES', file, pointer, 'requiredCapabilities 必须是数组');
    return unsupported;
  }
  for (const [i, cap] of list.entries()) {
    if (typeof cap !== 'string' || !cap.trim()) {
      addError(errors, 'INVALID_CAPABILITY', file, `${pointer}[${i}]`, '能力标识必须是非空字符串');
      continue;
    }
    if (!SUPPORTED_CAPABILITIES.has(cap)) {
      if (!KNOWN_UNSUPPORTED_CAPABILITIES.has(cap)) {
        addError(errors, 'UNKNOWN_CAPABILITY', file, `${pointer}[${i}]`, `未知平台能力标识：${cap}`);
      } else {
        unsupported.push(cap);
      }
    }
  }
  return unsupported;
}

function validatePassRules(mode, rules, file, pointer, errors) {
  if (rules === undefined || rules === null) return null;
  if (!isObject(rules)) {
    addError(errors, 'INVALID_PASS_RULES', file, pointer, 'passRules 必须是对象');
    return null;
  }
  const allowed = mode === 'wait'
    ? ['requireComplete', 'minCompletedGroups', 'maxSkipped', 'maxWrongCount', 'maxDynamicErrors', 'minDynamicContrast']
    : ['requireComplete', 'minMatched', 'minAccurate', 'maxMissed', 'maxExtra', 'maxShortHold', 'minHoldRatio', 'maxRestViolations', 'maxDynamicErrors', 'minDynamicContrast'];
  const clean = {};
  for (const [key, value] of Object.entries(rules)) {
    if (!allowed.includes(key)) {
      addError(errors, 'UNKNOWN_PASS_RULE', file, `${pointer}.${key}`, `模式 ${mode} 不支持达标条件字段：${key}`);
      continue;
    }
    if (key === 'requireComplete') {
      if (typeof value !== 'boolean') {
        addError(errors, 'INVALID_PASS_RULE_VALUE', file, `${pointer}.${key}`, 'requireComplete 必须是布尔值');
      } else clean[key] = value;
    } else if (key === 'minHoldRatio') {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0.5 || value > 0.95) {
        addError(errors, 'INVALID_PASS_RULE_VALUE', file, `${pointer}.${key}`, 'minHoldRatio 必须是 0.5–0.95 之间的数值');
      } else clean[key] = value;
    } else if (key === 'minDynamicContrast') {
      if (!isNonNegInt(value) || value > 100) {
        addError(errors, 'INVALID_PASS_RULE_VALUE', file, `${pointer}.${key}`, 'minDynamicContrast 必须是 0–100 之间的整数');
      } else clean[key] = value;
    } else if (!isNonNegInt(value)) {
      addError(errors, 'INVALID_PASS_RULE_VALUE', file, `${pointer}.${key}`, `${key} 必须是非负整数`);
    } else {
      clean[key] = value;
    }
  }
  return Object.keys(clean).length ? clean : null;
}

function resolveUnitAsset(unitId, relPath, file, pointer, files, errors) {
  const check = normalizeEntryPath(relPath);
  if (!check.ok) {
    addError(errors, 'INVALID_ASSET_PATH', file, pointer, `${check.reason}：${relPath}`);
    return null;
  }
  const full = `units/${unitId}/${check.normalized}`;
  if (!files.has(full)) {
    addError(errors, 'MISSING_ASSET', file, pointer, `找不到引用文件：${full}`);
    return null;
  }
  return full;
}

function validateMusicXmlBytes(xml) {
  if (XMLValidator.validate(xml) !== true) throw new Error('不是有效的 MusicXML 文件');
  const score = new XMLParser({ removeNSPrefix: true }).parse(xml)['score-partwise'];
  if (!score || typeof score !== 'object') throw new Error('不是有效的 MusicXML 文件');
  const list = value => value === undefined ? [] : Array.isArray(value) ? value : [value];
  if (!list(score.part).some(part => list(part.measure).some(measure =>
    list(measure.note).some(note => note.pitch && typeof note.pitch === 'object')))) {
    throw new Error('乐谱没有音符');
  }
}

export function validateCourseScoreBytes(bytes, format) {
  if (!bytes.length) throw new Error('文件为空');
  if (format === 'musicxml') return validateMusicXmlBytes(Buffer.from(bytes).toString('utf8'));
  if (format === 'mxl') {
    let files, total = 0;
    try {
      files = unzipSync(bytes, {
        filter(file) {
          if (file.name !== 'META-INF/container.xml' && !/\.(?:xml|musicxml)$/i.test(file.name)) return false;
          total += file.originalSize;
          if (total > 8 * 1024 * 1024) throw Object.assign(new Error('MXL 解压后超过 8MB'), { known: true });
          return true;
        },
      });
      const container = Buffer.from(files['META-INF/container.xml'] || []).toString('utf8');
      if (XMLValidator.validate(container) !== true) throw new Error('MXL 缺少容器');
      const rootfile = new XMLParser({ ignoreAttributes: false }).parse(container)?.container?.rootfiles?.rootfile;
      const rootPath = (Array.isArray(rootfile) ? rootfile[0] : rootfile)?.['@_full-path'];
      if (typeof rootPath !== 'string' || !files[rootPath]) throw new Error('MXL 缺少乐谱');
      return validateMusicXmlBytes(Buffer.from(files[rootPath]).toString('utf8'));
    } catch (error) {
      if (error.known || error.message === '乐谱没有音符' || error.message === '不是有效的 MusicXML 文件') throw error;
      throw new Error('不是有效的 MXL 文件');
    }
  }
  throw new Error(`课程不支持的曲谱格式：${format}`);
}

export function validateCourseFiles(rawFiles, { validateScoreBytes = validateCourseScoreBytes } = {}) {
  const errors = [];
  const files = new Map();
  const seenLower = new Set();
  let totalBytes = 0;

  const entries = rawFiles instanceof Map ? [...rawFiles.entries()] : Object.entries(rawFiles);
  if (entries.length > MAX_COURSE_FILES) {
    addError(errors, 'TOO_MANY_FILES', '', '', `课程包文件数超过上限 ${MAX_COURSE_FILES}`);
    return { ok: false, errors };
  }

  for (const [rawName, rawBytes] of entries) {
    const check = normalizeEntryPath(rawName);
    if (!check.ok) {
      addError(errors, 'INVALID_PATH', String(rawName), '', check.reason);
      continue;
    }
    const name = check.normalized;
    const lower = name.toLowerCase();
    if (seenLower.has(lower)) {
      addError(errors, 'DUPLICATE_PATH', name, '', '存在大小写冲突的重复文件路径');
      continue;
    }
    seenLower.add(lower);
    const ext = path.posix.extname(lower);
    if (!ALLOWED_EXTS.has(ext)) {
      addError(errors, 'DISALLOWED_EXTENSION', name, '', `不允许的文件类型：${ext || '(无扩展名)'}`);
      continue;
    }
    const bytes = rawBytes instanceof Uint8Array ? Buffer.from(rawBytes) : Buffer.from(rawBytes || []);
    totalBytes += bytes.length;
    if (totalBytes > MAX_COURSE_UNPACKED_BYTES) {
      addError(errors, 'UNPACKED_TOO_LARGE', name, '', '课程包解压后总大小超过 64MB');
      return { ok: false, errors };
    }
    if (SCORE_EXTS.has(ext) && bytes.length > MAX_COURSE_SCORE_BYTES) {
      addError(errors, 'SCORE_TOO_LARGE', name, '', '单份曲谱超过 2MB');
      continue;
    }
    if (IMAGE_EXTS.has(ext) && bytes.length > MAX_COURSE_IMAGE_BYTES) {
      addError(errors, 'IMAGE_TOO_LARGE', name, '', '单张图片超过 4MB');
      continue;
    }
    files.set(name, bytes);
  }

  if (!files.has('course.json')) {
    addError(errors, 'MISSING_COURSE_JSON', 'course.json', '', '课程包根目录缺少 course.json');
    return { ok: false, errors };
  }

  let course;
  try { course = JSON.parse(files.get('course.json').toString('utf8')); }
  catch {
    addError(errors, 'INVALID_JSON', 'course.json', '', 'course.json 不是有效的 JSON');
    return { ok: false, errors };
  }
  if (!isObject(course)) {
    addError(errors, 'INVALID_COURSE_JSON', 'course.json', '', 'course.json 根节点必须是对象');
    return { ok: false, errors };
  }

  if (course.formatVersion !== COURSE_FORMAT_VERSION) {
    addError(errors, 'UNSUPPORTED_FORMAT_VERSION', 'course.json', 'formatVersion', `仅支持 formatVersion=${COURSE_FORMAT_VERSION}`);
  }
  if (!ID_PATTERN.test(course.courseId || '')) {
    addError(errors, 'INVALID_ID', 'course.json', 'courseId', 'courseId 格式无效');
  }
  if (!isNonEmptyString(course.contentVersion, 32)) {
    addError(errors, 'INVALID_CONTENT_VERSION', 'course.json', 'contentVersion', 'contentVersion 必须为 1–32 字符');
  }
  if (!isNonEmptyString(course.title, 100)) {
    addError(errors, 'INVALID_TITLE', 'course.json', 'title', 'title 必须为 1–100 字符');
  }
  if (course.summary !== undefined && (typeof course.summary !== 'string' || course.summary.trim().length > 500)) {
    addError(errors, 'INVALID_SUMMARY', 'course.json', 'summary', 'summary 不能超过 500 字符');
  }
  if (course.isTestCourse !== undefined && typeof course.isTestCourse !== 'boolean') {
    addError(errors, 'INVALID_FLAG', 'course.json', 'isTestCourse', 'isTestCourse 必须是布尔值');
  }
  if (course.track !== undefined && course.track !== null && course.track !== '' && !COURSE_TRACKS.has(course.track)) {
    addError(errors, 'INVALID_TRACK', 'course.json', 'track', `无效的课程板块 track：${course.track}`);
  }
  if (course.order !== undefined && course.order !== null && !isNonNegInt(course.order)) {
    addError(errors, 'INVALID_ORDER', 'course.json', 'order', 'order 必须是非负整数');
  }
  if (course.satisfies !== undefined) {
    if (!Array.isArray(course.satisfies) || course.satisfies.some(ref => !parseUnitRef(ref, { requireCourse: true }))) {
      addError(errors, 'INVALID_SATISFIES', 'course.json', 'satisfies', 'satisfies 必须为跨课程单元引用数组（格式 courseId:unitId）');
    }
  }
  const courseUnsupported = validateCapabilities(course.requiredCapabilities, 'course.json', 'requiredCapabilities', errors);

  if (!Array.isArray(course.units) || !course.units.length) {
    addError(errors, 'INVALID_UNITS', 'course.json', 'units', 'units 必须是非空数组');
    return { ok: false, errors };
  }

  const seenUnits = new Set();
  const seenLessonIds = new Set();
  const units = [];

  for (const [unitIndex, unitId] of course.units.entries()) {
    if (!ID_PATTERN.test(unitId || '')) {
      addError(errors, 'INVALID_ID', 'course.json', `units[${unitIndex}]`, `无效的 unitId：${unitId}`);
      continue;
    }
    if (seenUnits.has(unitId)) {
      addError(errors, 'DUPLICATE_UNIT_ID', 'course.json', `units[${unitIndex}]`, `重复的 unitId：${unitId}`);
      continue;
    }
    seenUnits.add(unitId);
    const unitFile = `units/${unitId}/unit.json`;
    if (!files.has(unitFile)) {
      addError(errors, 'MISSING_UNIT_JSON', unitFile, '', `缺少单元配置文件：${unitFile}`);
      continue;
    }
    let unit;
    try { unit = JSON.parse(files.get(unitFile).toString('utf8')); }
    catch {
      addError(errors, 'INVALID_JSON', unitFile, '', 'unit.json 不是有效的 JSON');
      continue;
    }
    if (!isObject(unit)) {
      addError(errors, 'INVALID_UNIT_JSON', unitFile, '', 'unit.json 根节点必须是对象');
      continue;
    }
    if (unit.unitId !== unitId) {
      addError(errors, 'UNIT_ID_MISMATCH', unitFile, 'unitId', `unit.json 中的 unitId 必须为 ${unitId}`);
    }
    if (!isNonEmptyString(unit.title, 100)) {
      addError(errors, 'INVALID_TITLE', unitFile, 'title', '单元 title 必须为 1–100 字符');
    }
    if (unit.stage !== undefined && !isNonEmptyString(unit.stage, 50)) {
      addError(errors, 'INVALID_STAGE', unitFile, 'stage', 'stage 必须为 1–50 字符');
    }
    if (unit.level !== undefined && unit.level !== '' && !UNIT_LEVELS.has(unit.level)) {
      addError(errors, 'INVALID_LEVEL', unitFile, 'level', `level 必须为 Lv.0、Lv.1、Lv.2 或 Lv.3：${unit.level}`);
    }
    if (unit.goals !== undefined && (!Array.isArray(unit.goals) || unit.goals.some(g => !isNonEmptyString(g, 200)))) {
      addError(errors, 'INVALID_GOALS', unitFile, 'goals', 'goals 必须为非空字符串数组');
    }
    if (unit.prerequisites !== undefined && (!Array.isArray(unit.prerequisites) || unit.prerequisites.some(p => !parseUnitRef(p)))) {
      addError(errors, 'INVALID_PREREQUISITES', unitFile, 'prerequisites', 'prerequisites 必须为有效单元 ID 或 courseId:unitId 数组');
    }
    if (unit.nextUnits !== undefined && (!Array.isArray(unit.nextUnits) || unit.nextUnits.some(p => !parseUnitRef(p)))) {
      addError(errors, 'INVALID_NEXT_UNITS', unitFile, 'nextUnits', 'nextUnits 必须为有效单元 ID 或 courseId:unitId 数组');
    }

    // Validate scores
    const scoreMap = Object.create(null);
    if (unit.scores !== undefined) {
      if (!isObject(unit.scores)) {
        addError(errors, 'INVALID_SCORES', unitFile, 'scores', 'scores 必须是对象');
      } else {
        for (const [scoreId, scoreDef] of Object.entries(unit.scores)) {
          if (!ID_PATTERN.test(scoreId)) {
            addError(errors, 'INVALID_ID', unitFile, `scores.${scoreId}`, '无效的 scoreId');
            continue;
          }
          if (!isObject(scoreDef) || typeof scoreDef.file !== 'string') {
            addError(errors, 'INVALID_SCORE_DEF', unitFile, `scores.${scoreId}`, '谱资源必须包含 file 字段');
            continue;
          }
          const fullPath = resolveUnitAsset(unitId, scoreDef.file, unitFile, `scores.${scoreId}.file`, files, errors);
          if (!fullPath) continue;
          const ext = path.posix.extname(fullPath.toLowerCase());
          if (!SCORE_EXTS.has(ext)) {
            addError(errors, 'INVALID_SCORE_FORMAT', unitFile, `scores.${scoreId}.file`, `仅支持 MusicXML 或 MXL 乐谱：${ext}`);
            continue;
          }
          const format = ext === '.mxl' ? 'mxl' : 'musicxml';
          if (validateScoreBytes) {
            try { validateScoreBytes(files.get(fullPath), format); }
            catch (err) {
              addError(errors, 'INVALID_SCORE_CONTENT', fullPath, `scores.${scoreId}`, err.message || '曲谱内容无效');
              continue;
            }
          }
          scoreMap[scoreId] = {
            id: scoreId,
            file: fullPath,
            format,
            title: isNonEmptyString(scoreDef.title, 200) ? scoreDef.title.trim() : scoreId,
          };
        }
      }
    }

    // Validate selfChecks
    const selfCheckMap = Object.create(null);
    if (unit.selfChecks !== undefined) {
      if (!isObject(unit.selfChecks)) {
        addError(errors, 'INVALID_SELF_CHECKS', unitFile, 'selfChecks', 'selfChecks 必须是对象');
      } else {
        for (const [checkId, def] of Object.entries(unit.selfChecks)) {
          if (!ID_PATTERN.test(checkId)) {
            addError(errors, 'INVALID_ID', unitFile, `selfChecks.${checkId}`, '无效的 checkId');
            continue;
          }
          if (!isObject(def) || !isNonEmptyString(def.title, 100) || !isNonEmptyString(def.prompt, 500)) {
            addError(errors, 'INVALID_SELF_CHECK_DEF', unitFile, `selfChecks.${checkId}`, '自查项需要有效的 title 和 prompt');
            continue;
          }
          selfCheckMap[checkId] = { id: checkId, title: def.title.trim(), prompt: def.prompt.trim() };
        }
      }
    }

    // Validate demos
    const demoMap = Object.create(null);
    if (unit.demos !== undefined) {
      if (!isObject(unit.demos)) {
        addError(errors, 'INVALID_DEMOS', unitFile, 'demos', 'demos 必须是对象');
      } else {
        for (const [demoId, def] of Object.entries(unit.demos)) {
          if (!ID_PATTERN.test(demoId)) {
            addError(errors, 'INVALID_ID', unitFile, `demos.${demoId}`, '无效的 demoId');
            continue;
          }
          if (!isObject(def) || !scoreMap[def.score]) {
            addError(errors, 'MISSING_SCORE_REF', unitFile, `demos.${demoId}.score`, `引用了未在 scores 中声明的谱资源：${def?.score ?? '(空)'}`);
            continue;
          }
          const speed = def.speed ?? 1;
          if (typeof speed !== 'number' || !Number.isFinite(speed) || speed < 0.25 || speed > 1.5) {
            addError(errors, 'INVALID_SPEED', unitFile, `demos.${demoId}.speed`, 'speed 必须介于 0.25–1.5');
            continue;
          }
          demoMap[demoId] = {
            id: demoId,
            score: def.score,
            title: isNonEmptyString(def.title, 100) ? def.title.trim() : scoreMap[def.score].title,
            speed,
          };
        }
      }
    }

    // Validate exercises
    const exerciseMap = Object.create(null);
    if (unit.exercises !== undefined) {
      if (!isObject(unit.exercises)) {
        addError(errors, 'INVALID_EXERCISES', unitFile, 'exercises', 'exercises 必须是对象');
      } else {
        for (const [exId, def] of Object.entries(unit.exercises)) {
          if (!ID_PATTERN.test(exId)) {
            addError(errors, 'INVALID_ID', unitFile, `exercises.${exId}`, '无效的 exerciseId');
            continue;
          }
          if (!isObject(def)) {
            addError(errors, 'INVALID_EXERCISE_DEF', unitFile, `exercises.${exId}`, '练习配置必须是对象');
            continue;
          }
          if (!scoreMap[def.score]) {
            addError(errors, 'MISSING_SCORE_REF', unitFile, `exercises.${exId}.score`, `引用了未在 scores 中声明的谱资源：${def.score ?? '(空)'}`);
          }
          if (!['wait', 'rhythm'].includes(def.mode)) {
            addError(errors, 'INVALID_MODE', unitFile, `exercises.${exId}.mode`, 'mode 必须为 wait 或 rhythm');
            continue;
          }
          if (!['R', 'L', 'both'].includes(def.hand)) {
            addError(errors, 'INVALID_HAND', unitFile, `exercises.${exId}.hand`, 'hand 必须为 R、L 或 both');
          }
          if (def.mode === 'rhythm' && def.difficulty !== undefined && def.rhythmTolerance !== undefined && def.difficulty !== def.rhythmTolerance) {
            addError(errors, 'CONFLICTING_DIFFICULTY', unitFile, `exercises.${exId}.difficulty`, 'difficulty 与 rhythmTolerance 值冲突');
          }
          const difficulty = def.mode === 'rhythm' ? (def.difficulty ?? def.rhythmTolerance ?? 'relaxed') : null;
          if (def.mode === 'rhythm' && !['relaxed', 'standard'].includes(difficulty)) {
            addError(errors, 'INVALID_DIFFICULTY', unitFile, `exercises.${exId}.difficulty`, 'difficulty 必须为 relaxed 或 standard');
          }
          const speed = def.speed ?? 1;
          if (typeof speed !== 'number' || !Number.isFinite(speed) || speed < 0.25 || speed > 1.5) {
            addError(errors, 'INVALID_SPEED', unitFile, `exercises.${exId}.speed`, 'speed 必须介于 0.25–1.5');
          }
          const layout = def.layout ?? 'combined';
          if (!['sheet', 'combined', 'waterfall'].includes(layout)) {
            addError(errors, 'INVALID_LAYOUT', unitFile, `exercises.${exId}.layout`, 'layout 必须为 sheet、combined 或 waterfall');
          }
          const unsupported = validateCapabilities(def.requiredCapabilities, unitFile, `exercises.${exId}.requiredCapabilities`, errors);
          if (Array.isArray(def.requiredCapabilities) && def.requiredCapabilities.includes('practice.duration') && def.mode !== 'rhythm') {
            addError(errors, 'INVALID_CAPABILITY_MODE', unitFile, `exercises.${exId}.requiredCapabilities`, 'practice.duration 仅支持 rhythm（节奏跟弹）模式');
          }
          if (Array.isArray(def.requiredCapabilities) && def.requiredCapabilities.includes('practice.rest') && def.mode !== 'rhythm') {
            addError(errors, 'INVALID_CAPABILITY_MODE', unitFile, `exercises.${exId}.requiredCapabilities`, 'practice.rest 仅支持 rhythm（节奏跟弹）模式');
          }
          const passRules = validatePassRules(def.mode, def.passRules, unitFile, `exercises.${exId}.passRules`, errors);
          if (def.fallbackSelfCheckRef !== undefined && def.fallbackSelfCheckRef !== null && !selfCheckMap[def.fallbackSelfCheckRef]) {
            addError(errors, 'MISSING_SELF_CHECK_REF', unitFile, `exercises.${exId}.fallbackSelfCheckRef`, `找不到替代自查项：${def.fallbackSelfCheckRef}`);
          }
          const sounds = isObject(def.sounds) ? {
            otherHand: def.sounds.otherHand !== undefined ? Boolean(def.sounds.otherHand) : true,
            demo: def.sounds.demo !== undefined ? Boolean(def.sounds.demo) : false,
            metronome: def.sounds.metronome !== undefined ? Boolean(def.sounds.metronome) : def.mode === 'rhythm',
          } : { otherHand: true, demo: false, metronome: def.mode === 'rhythm' };
          exerciseMap[exId] = {
            id: exId,
            score: def.score,
            title: isNonEmptyString(def.title, 100) ? def.title.trim() : exId,
            mode: def.mode,
            hand: def.hand,
            difficulty,
            speed,
            layout,
            sounds,
            requiredCapabilities: Array.isArray(def.requiredCapabilities) ? def.requiredCapabilities : [`practice.${def.mode}`],
            unsupportedCapabilities: unsupported,
            passRules,
            remediationRef: def.remediationRef ?? null,
            fallbackSelfCheckRef: def.fallbackSelfCheckRef ?? null,
          };
        }
        // Second pass to validate remediationRef across unit exercises
        for (const [exId, ex] of Object.entries(exerciseMap)) {
          if (ex.remediationRef !== null && !exerciseMap[ex.remediationRef]) {
            addError(errors, 'MISSING_REMEDIATION_REF', unitFile, `exercises.${exId}.remediationRef`, `找不到补练任务：${ex.remediationRef}`);
          }
        }
      }
    }

    // Validate lessons & markdown blocks
    if (!Array.isArray(unit.lessons) || !unit.lessons.length) {
      addError(errors, 'INVALID_LESSONS', unitFile, 'lessons', 'units 至少包含一节短课');
      continue;
    }
    const lessons = [];
    for (const [lessonIndex, lesson] of unit.lessons.entries()) {
      const pointer = `lessons[${lessonIndex}]`;
      if (!isObject(lesson) || !ID_PATTERN.test(lesson.lessonId || '')) {
        addError(errors, 'INVALID_ID', unitFile, `${pointer}.lessonId`, '无效的 lessonId');
        continue;
      }
      if (seenLessonIds.has(lesson.lessonId)) {
        addError(errors, 'DUPLICATE_LESSON_ID', unitFile, `${pointer}.lessonId`, `课程内重复的 lessonId：${lesson.lessonId}`);
        continue;
      }
      seenLessonIds.add(lesson.lessonId);
      if (!isNonEmptyString(lesson.title, 100)) {
        addError(errors, 'INVALID_TITLE', unitFile, `${pointer}.title`, '短课 title 必须为 1–100 字符');
      }
      const mdPath = resolveUnitAsset(unitId, lesson.file, unitFile, `${pointer}.file`, files, errors);
      if (!mdPath) continue;
      if (path.posix.extname(mdPath.toLowerCase()) !== '.md') {
        addError(errors, 'INVALID_LESSON_FILE', unitFile, `${pointer}.file`, '短课正文必须是 .md 文件');
        continue;
      }
      const markdown = files.get(mdPath).toString('utf8');
      const blocks = extractMarkdownBlocks(markdown, mdPath, errors);
      const seenStepRefs = new Set();
      for (const block of blocks) {
        if (block.type === 'demo' && !demoMap[block.ref]) {
          addError(errors, 'MISSING_DEMO_REF', mdPath, `pianospace[${block.index}].ref`, `找不到示范项：${block.ref}`);
        } else if (block.type === 'exercise') {
          if (!exerciseMap[block.ref]) addError(errors, 'MISSING_EXERCISE_REF', mdPath, `pianospace[${block.index}].ref`, `找不到练习项：${block.ref}`);
          if (seenStepRefs.has(block.ref)) addError(errors, 'DUPLICATE_STEP_ANCHOR', mdPath, `pianospace[${block.index}].ref`, `同一短课内重复出现练习块：${block.ref}`);
          seenStepRefs.add(block.ref);
        } else if (block.type === 'self-check') {
          if (!selfCheckMap[block.ref]) addError(errors, 'MISSING_SELF_CHECK_REF', mdPath, `pianospace[${block.index}].ref`, `找不到自查项：${block.ref}`);
          if (seenStepRefs.has(block.ref)) addError(errors, 'DUPLICATE_STEP_ANCHOR', mdPath, `pianospace[${block.index}].ref`, `同一短课内重复出现自查块：${block.ref}`);
          seenStepRefs.add(block.ref);
        }
      }

      const requiredSteps = Array.isArray(lesson.requiredSteps) ? lesson.requiredSteps : [];
      if (lesson.requiredSteps !== undefined && !Array.isArray(lesson.requiredSteps)) {
        addError(errors, 'INVALID_REQUIRED_STEPS', unitFile, `${pointer}.requiredSteps`, 'requiredSteps 必须是数组');
      }
      for (const [stepIndex, stepId] of requiredSteps.entries()) {
        if (!exerciseMap[stepId] && !selfCheckMap[stepId]) {
          addError(errors, 'MISSING_REQUIRED_STEP', unitFile, `${pointer}.requiredSteps[${stepIndex}]`, `必要步骤未在 exercises 或 selfChecks 中声明：${stepId}`);
        } else if (!seenStepRefs.has(stepId)) {
          addError(errors, 'UNREFERENCED_REQUIRED_STEP', mdPath, `${pointer}.requiredSteps[${stepIndex}]`, `必要步骤未出现在短课正文交互块中：${stepId}`);
        }
      }

      lessons.push({
        lessonId: lesson.lessonId,
        title: lesson.title.trim(),
        file: mdPath,
        requiredSteps: [...new Set(requiredSteps)],
        blocks: blocks.map(({ type, ref }) => ({ type, ref })),
      });
    }

    units.push({
      unitId,
      stage: unit.stage?.trim() || '',
      level: unit.level || '',
      title: unit.title?.trim() || unitId,
      goals: Array.isArray(unit.goals) ? unit.goals.map(g => g.trim()) : [],
      prerequisites: Array.isArray(unit.prerequisites) ? [...new Set(unit.prerequisites)] : [],
      nextUnits: Array.isArray(unit.nextUnits) ? [...new Set(unit.nextUnits)] : [],
      scores: scoreMap,
      lessons,
      demos: demoMap,
      exercises: exerciseMap,
      selfChecks: selfCheckMap,
    });
  }

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    errors: [],
    files,
    manifest: {
      formatVersion: COURSE_FORMAT_VERSION,
      courseId: course.courseId,
      contentVersion: course.contentVersion.trim(),
      title: course.title.trim(),
      summary: (course.summary || '').trim(),
      isTestCourse: Boolean(course.isTestCourse),
      track: course.track || null,
      order: Number.isInteger(course.order) ? course.order : 999,
      satisfies: Array.isArray(course.satisfies) ? [...new Set(course.satisfies)] : [],
      requiredCapabilities: Array.isArray(course.requiredCapabilities) ? course.requiredCapabilities : [],
      unsupportedCapabilities: courseUnsupported,
      units,
    },
  };
}

export function readCourseZip(zipBytes, options = {}) {
  const bytes = zipBytes instanceof Uint8Array ? zipBytes : Buffer.from(zipBytes || []);
  if (!bytes.length) {
    return { ok: false, errors: [{ code: 'EMPTY_ZIP', file: '', pointer: '', message: '课程包为空' }] };
  }
  if (bytes.length > MAX_COURSE_ZIP_BYTES) {
    return { ok: false, errors: [{ code: 'ZIP_TOO_LARGE', file: '', pointer: '', message: '课程包超过 32MB' }] };
  }
  let unpacked, total = 0, count = 0;
  try {
    unpacked = unzipSync(bytes, {
      filter(entry) {
        if (entry.name.endsWith('/')) return false;
        count++;
        if (count > MAX_COURSE_FILES) throw Object.assign(new Error(`课程包文件数超过上限 ${MAX_COURSE_FILES}`), { code: 'TOO_MANY_FILES' });
        total += entry.originalSize;
        if (total > MAX_COURSE_UNPACKED_BYTES) throw Object.assign(new Error('课程包解压后总大小超过 64MB'), { code: 'UNPACKED_TOO_LARGE' });
        return true;
      },
    });
  } catch (error) {
    const custom = typeof error.code === 'string';
    return {
      ok: false,
      errors: [{ code: custom ? error.code : 'INVALID_ZIP', file: '', pointer: '', message: custom ? error.message : '不是有效的 ZIP 课程包' }],
    };
  }
  const files = new Map();
  for (const [name, data] of Object.entries(unpacked)) {
    if (!name.endsWith('/')) files.set(name, Buffer.from(data));
  }
  return validateCourseFiles(files, options);
}

export function readCourseDirectory(dirPath, options = {}) {
  const root = path.resolve(dirPath);
  const files = new Map();
  function walk(current) {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) {
        throw Object.assign(new Error(`禁止符号链接：${entry.name}`), { code: 'SYMLINK_FORBIDDEN' });
      }
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) {
        const rel = path.relative(root, full).split(path.sep).join('/');
        files.set(rel, readFileSync(full));
      }
    }
  }
  try {
    if (!statSync(root).isDirectory()) {
      return { ok: false, errors: [{ code: 'NOT_A_DIRECTORY', file: dirPath, pointer: '', message: '目标不是目录' }] };
    }
    walk(root);
  } catch (error) {
    return { ok: false, errors: [{ code: error.code || 'READ_FAILED', file: dirPath, pointer: '', message: error.message }] };
  }
  return validateCourseFiles(files, options);
}

export function packCourseDirectory(dirPath, options = {}) {
  const result = readCourseDirectory(dirPath, options);
  if (!result.ok) return result;
  const archive = Object.create(null);
  for (const [name, bytes] of [...result.files.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    archive[name] = new Uint8Array(bytes);
  }
  const zipBytes = Buffer.from(zipSync(archive, { level: 6 }));
  if (zipBytes.length > MAX_COURSE_ZIP_BYTES) {
    return { ok: false, errors: [{ code: 'ZIP_TOO_LARGE', file: '', pointer: '', message: '打包后课程包超过 32MB' }] };
  }
  const sha256 = createHash('sha256').update(zipBytes).digest('hex');
  return { ok: true, zipBytes, sha256, manifest: result.manifest };
}
