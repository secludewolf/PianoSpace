import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { rename } from 'node:fs/promises';
import path from 'node:path';
import { MAX_COURSE_ZIP_BYTES, normalizeEntryPath, parseUnitRef, readCourseZip } from '../lib/course-package.mjs';

const RETRYABLE_RENAME_CODES = new Set(['EPERM', 'EBUSY', 'EACCES']);

async function renameDirWithRetry(src, dest) {
  const delays = [40, 80, 120];
  for (let attempt = 0; ; attempt++) {
    try {
      await rename(src, dest);
      return;
    } catch (error) {
      if (!RETRYABLE_RENAME_CODES.has(error?.code) || attempt >= delays.length) throw error;
      await new Promise(resolve => setTimeout(resolve, delays[attempt]));
    }
  }
}

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const ASSET_MIME = {
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.musicxml': 'application/xml; charset=utf-8',
  '.mxl': 'application/vnd.recordare.musicxml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

export function initCourses({ db, dataRoot, validateScoreBytes, helpers }) {
  const { json, fail, content, body, transaction } = helpers;
  const courseRoot = path.join(dataRoot, 'courses');
  mkdirSync(courseRoot, { recursive: true });

  const currentVersion = db.prepare('PRAGMA user_version').get().user_version;
  if (currentVersion === 1) {
    db.exec(`BEGIN;
      CREATE TABLE courses (
        id TEXT PRIMARY KEY,
        content_version TEXT NOT NULL,
        format_version INTEGER NOT NULL,
        title TEXT NOT NULL,
        summary TEXT NOT NULL DEFAULT '',
        is_test INTEGER NOT NULL DEFAULT 0,
        storage_dir TEXT NOT NULL,
        manifest_json TEXT NOT NULL,
        installed_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE learning_state (
        scope TEXT PRIMARY KEY,
        course_id TEXT,
        lesson_id TEXT,
        step_id TEXT,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE learning_attempts (
        id TEXT PRIMARY KEY,
        scope TEXT NOT NULL,
        course_id TEXT NOT NULL,
        content_version TEXT NOT NULL,
        lesson_id TEXT NOT NULL,
        exercise_id TEXT NOT NULL,
        status TEXT NOT NULL,
        verified INTEGER NOT NULL,
        outcome TEXT NOT NULL,
        elapsed_seconds REAL NOT NULL,
        settings_json TEXT NOT NULL,
        metrics_json TEXT NOT NULL,
        reasons_json TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL
      );
      CREATE INDEX idx_attempts_lookup ON learning_attempts(scope, course_id, lesson_id, exercise_id, created_at DESC);
      CREATE TABLE learning_self_checks (
        scope TEXT NOT NULL,
        course_id TEXT NOT NULL,
        content_version TEXT NOT NULL,
        lesson_id TEXT NOT NULL,
        check_id TEXT NOT NULL,
        result TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (scope, course_id, lesson_id, check_id)
      );
      PRAGMA user_version = 2;
      COMMIT;`);
  }
  if (db.prepare('PRAGMA user_version').get().user_version === 2) {
    db.exec(`BEGIN;
      CREATE TABLE learning_lesson_marks (
        scope TEXT NOT NULL,
        course_id TEXT NOT NULL,
        content_version TEXT NOT NULL,
        lesson_id TEXT NOT NULL,
        marked_done INTEGER NOT NULL DEFAULT 1,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (scope, course_id, lesson_id)
      );
      PRAGMA user_version = 3;
      COMMIT;`);
  }

  // Clean up interrupted temp or delete staging directories from previous runs.
  for (const entry of readdirSync(courseRoot)) {
    if (entry.startsWith('.tmp-') || entry.startsWith('.delete-')) {
      try { rmSync(path.join(courseRoot, entry), { recursive: true, force: true }); }
      catch (error) { console.warn('清理课程暂存目录失败', entry, error.code); }
    }
  }

  const stmts = {
    listCourses: db.prepare('SELECT * FROM courses ORDER BY installed_at DESC, id'),
    getCourse: db.prepare('SELECT * FROM courses WHERE id = ?'),
    getState: db.prepare('SELECT scope, course_id, lesson_id, step_id, updated_at FROM learning_state WHERE scope = ?'),
    setState: db.prepare('INSERT OR REPLACE INTO learning_state (scope, course_id, lesson_id, step_id, updated_at) VALUES (?,?,?,?,?)'),
    getAttempt: db.prepare('SELECT id FROM learning_attempts WHERE id = ?'),
    attemptsForCourse: db.prepare('SELECT * FROM learning_attempts WHERE scope = ? AND course_id = ? ORDER BY created_at DESC'),
    checksForCourse: db.prepare('SELECT * FROM learning_self_checks WHERE scope = ? AND course_id = ?'),
    upsertCheck: db.prepare('INSERT OR REPLACE INTO learning_self_checks (scope, course_id, content_version, lesson_id, check_id, result, updated_at) VALUES (?,?,?,?,?,?,?)'),
    marksForCourse: db.prepare('SELECT * FROM learning_lesson_marks WHERE scope = ? AND course_id = ?'),
    upsertLessonMark: db.prepare('INSERT OR REPLACE INTO learning_lesson_marks (scope, course_id, content_version, lesson_id, marked_done, updated_at) VALUES (?,?,?,?,1,?)'),
    deleteLessonMark: db.prepare('DELETE FROM learning_lesson_marks WHERE scope = ? AND course_id = ? AND lesson_id = ?'),
  };

  function parseScope(value) {
    if (value === undefined || value === null || value === '') return 'default';
    if (value === 'default' || value === 'preview') return value;
    throw fail(400, '无效的学习空间 scope');
  }

  function summarizeCourse(row, scope) {
    const manifest = JSON.parse(row.manifest_json);
    const attempts = stmts.attemptsForCourse.all(scope, row.id);
    const checks = stmts.checksForCourse.all(scope, row.id);
    const marks = stmts.marksForCourse.all(scope, row.id);
    const checkMap = new Map(checks.map(c => [`${c.lesson_id}:${c.check_id}`, c]));
    const markMap = new Map(marks.map(m => [m.lesson_id, m]));
    const attemptsByStep = new Map();
    for (const attempt of attempts) {
      const key = `${attempt.lesson_id}:${attempt.exercise_id}`;
      if (!attemptsByStep.has(key)) attemptsByStep.set(key, []);
      attemptsByStep.get(key).push(attempt);
    }

    let totalLessons = 0, completedLessons = 0;
    const reviewItems = [];
    const lessonProgress = {};
    const unitSummaries = [];

    for (const unit of manifest.units) {
      let unitCompleted = 0;
      let nextLessonId = null;
      for (const lesson of unit.lessons) {
        totalLessons++;
        const steps = {};
        let doneCount = 0;
        for (const stepId of lesson.requiredSteps) {
          const key = `${lesson.lessonId}:${stepId}`;
          if (unit.exercises[stepId]) {
            const ex = unit.exercises[stepId];
            const list = attemptsByStep.get(key) || [];
            const latest = list[0] || null;
            const currentAttempts = list.filter(a => a.content_version === row.content_version);
            const hasPass = currentAttempts.some(a =>
              a.status === 'completed' && (ex.passRules ? a.outcome === 'passed' : (a.outcome === 'passed' || a.outcome === 'practiced'))
            );
            const hadOlderPass = !hasPass && list.some(a =>
              a.content_version !== row.content_version && a.status === 'completed' &&
              (ex.passRules ? a.outcome === 'passed' : (a.outcome === 'passed' || a.outcome === 'practiced'))
            );
            const completed = hasPass;
            if (completed) doneCount++;
            if (!completed && latest?.outcome === 'retry') {
              reviewItems.push({ type: 'exercise', unitId: unit.unitId, lessonId: lesson.lessonId, stepId, title: ex.title });
            }
            steps[stepId] = {
              type: 'exercise',
              completed,
              needsRepractice: hadOlderPass,
              attemptCount: list.length,
              latest: latest ? {
                id: latest.id,
                contentVersion: latest.content_version,
                status: latest.status,
                verifiedByMidi: Boolean(latest.verified),
                outcome: latest.outcome,
                elapsedSeconds: latest.elapsed_seconds,
                settings: JSON.parse(latest.settings_json),
                metrics: JSON.parse(latest.metrics_json),
                reasons: JSON.parse(latest.reasons_json),
                createdAt: latest.created_at,
              } : null,
            };
          } else if (unit.selfChecks[stepId]) {
            const chk = unit.selfChecks[stepId];
            const rec = checkMap.get(key) || null;
            const currentDone = Boolean(rec && rec.result === 'done' && rec.content_version === row.content_version);
            const olderDone = Boolean(rec && rec.result === 'done' && rec.content_version !== row.content_version);
            if (currentDone) doneCount++;
            if (rec?.result === 'hard') {
              reviewItems.push({ type: 'self-check', unitId: unit.unitId, lessonId: lesson.lessonId, stepId, title: chk.title });
            }
            steps[stepId] = {
              type: 'self-check',
              completed: currentDone,
              needsRepractice: olderDone,
              result: rec?.result ?? null,
              contentVersion: rec?.content_version ?? null,
              updatedAt: rec?.updated_at ?? null,
            };
          }
        }
        const autoCompleted = lesson.requiredSteps.length > 0 && doneCount === lesson.requiredSteps.length;
        const markRec = markMap.get(lesson.lessonId) || null;
        const manualCompleted = Boolean(markRec && markRec.marked_done && markRec.content_version === row.content_version);
        const completed = autoCompleted || manualCompleted;
        const completionSource = autoCompleted ? 'auto' : manualCompleted ? 'manual' : null;
        if (completed) {
          completedLessons++;
          unitCompleted++;
        } else if (!nextLessonId) {
          nextLessonId = lesson.lessonId;
        }
        lessonProgress[lesson.lessonId] = {
          completed,
          manualCompleted,
          completionSource,
          requiredCount: lesson.requiredSteps.length,
          completedCount: doneCount,
          steps,
        };
      }
      const unitTotal = unit.lessons.length;
      unitSummaries.push({
        unitId: unit.unitId,
        title: unit.title || unit.unitId,
        level: unit.level || '',
        totalLessons: unitTotal,
        completedLessons: unitCompleted,
        completed: unitTotal > 0 && unitCompleted >= unitTotal,
        firstLessonId: unit.lessons[0]?.lessonId || null,
        nextLessonId: nextLessonId || unit.lessons[0]?.lessonId || null,
        prerequisites: Array.isArray(unit.prerequisites) ? unit.prerequisites : [],
        nextUnits: Array.isArray(unit.nextUnits) ? unit.nextUnits : [],
      });
    }

    return {
      course: {
        courseId: row.id,
        contentVersion: row.content_version,
        formatVersion: row.format_version,
        title: row.title,
        summary: row.summary,
        isTestCourse: Boolean(row.is_test),
        track: manifest.track || null,
        order: Number.isInteger(manifest.order) ? manifest.order : 999,
        satisfies: Array.isArray(manifest.satisfies) ? manifest.satisfies : [],
        installedAt: row.installed_at,
        updatedAt: row.updated_at,
        totalLessons,
        completedLessons,
        reviewCount: reviewItems.length,
        unsupportedCapabilities: manifest.unsupportedCapabilities || [],
        units: unitSummaries,
      },
      manifest,
      progress: {
        totalLessons,
        completedLessons,
        reviewItems,
        lessons: lessonProgress,
      },
    };
  }

  function buildCrossCourseIndex(summaries) {
    const unitIndex = new Map();
    const satisfiedUnits = Object.create(null);
    for (const summary of summaries) {
      const c = summary.course;
      const courseComplete = c.totalLessons > 0 && c.completedLessons >= c.totalLessons;
      for (const u of c.units) {
        unitIndex.set(`${c.courseId}:${u.unitId}`, {
          courseId: c.courseId,
          courseTitle: c.title,
          unit: u,
        });
      }
      if (courseComplete && Array.isArray(c.satisfies)) {
        for (const ref of c.satisfies) {
          if (!satisfiedUnits[ref]) {
            satisfiedUnits[ref] = { courseId: c.courseId, title: c.title };
          }
        }
      }
    }
    return { unitIndex, satisfiedUnits };
  }

  function resolveUnitRef(rawRef, currentCourseId, index, kind = 'prerequisite') {
    const parsed = parseUnitRef(rawRef);
    if (!parsed) {
      return {
        ref: rawRef,
        courseId: currentCourseId,
        unitId: rawRef,
        crossCourse: false,
        status: 'not_installed',
        courseTitle: null,
        unitTitle: rawRef,
        level: '',
        completedLessons: 0,
        totalLessons: 0,
        targetHash: null,
        satisfiedBy: null,
      };
    }
    const targetCourseId = parsed.crossCourse ? parsed.courseId : currentCourseId;
    const fullKey = `${targetCourseId}:${parsed.unitId}`;
    const found = index.unitIndex.get(fullKey);
    const satisfiedBy = index.satisfiedUnits[fullKey] || null;
    if (found) {
      const lessonTarget = found.unit.nextLessonId || found.unit.firstLessonId;
      const targetHash = lessonTarget
        ? `#/learn/lesson/${encodeURIComponent(found.courseId)}/${encodeURIComponent(lessonTarget)}`
        : `#/learn/course/${encodeURIComponent(found.courseId)}`;
      const status = found.unit.completed
        ? 'completed'
        : (kind === 'prerequisite' && satisfiedBy)
          ? 'satisfied'
          : (kind === 'next' ? 'available' : 'incomplete');
      return {
        ref: rawRef,
        courseId: found.courseId,
        unitId: found.unit.unitId,
        crossCourse: found.courseId !== currentCourseId,
        status,
        courseTitle: found.courseTitle,
        unitTitle: found.unit.title,
        level: found.unit.level || '',
        completedLessons: found.unit.completedLessons,
        totalLessons: found.unit.totalLessons,
        targetHash,
        satisfiedBy: status === 'satisfied' ? satisfiedBy : null,
      };
    }
    if (kind === 'prerequisite' && satisfiedBy) {
      return {
        ref: rawRef,
        courseId: targetCourseId,
        unitId: parsed.unitId,
        crossCourse: targetCourseId !== currentCourseId,
        status: 'satisfied',
        courseTitle: null,
        unitTitle: parsed.unitId,
        level: '',
        completedLessons: 0,
        totalLessons: 0,
        targetHash: `#/learn/course/${encodeURIComponent(satisfiedBy.courseId)}`,
        satisfiedBy,
      };
    }
    return {
      ref: rawRef,
      courseId: targetCourseId,
      unitId: parsed.unitId,
      crossCourse: targetCourseId !== currentCourseId,
      status: 'not_installed',
      courseTitle: null,
      unitTitle: parsed.unitId,
      level: '',
      completedLessons: 0,
      totalLessons: 0,
      targetHash: null,
      satisfiedBy: null,
    };
  }

  function buildUnitLinks(summary, allSummaries) {
    const index = buildCrossCourseIndex(allSummaries);
    const unitLinks = {};
    for (const u of summary.course.units) {
      unitLinks[u.unitId] = {
        prerequisites: (u.prerequisites || []).map(ref => resolveUnitRef(ref, summary.course.courseId, index, 'prerequisite')),
        nextUnits: (u.nextUnits || []).map(ref => resolveUnitRef(ref, summary.course.courseId, index, 'next')),
      };
    }
    return { unitLinks, satisfiedUnits: index.satisfiedUnits };
  }

  function writeCourseFilesToDisk(files) {
    const tempName = `.tmp-${randomUUID()}`;
    const tempDir = path.join(courseRoot, tempName);
    mkdirSync(tempDir, { recursive: true });
    try {
      for (const [relPath, bytes] of files.entries()) {
        const dest = path.join(tempDir, ...relPath.split('/'));
        mkdirSync(path.dirname(dest), { recursive: true });
        writeFileSync(dest, bytes, { flag: 'wx' });
      }
      return tempName;
    } catch (error) {
      try { rmSync(tempDir, { recursive: true, force: true }); } catch {}
      throw error;
    }
  }

  async function handleLearnApi(req, res, url, route) {
    const method = req.method;
    // route starts after '/api/learn/'
    if (route[0] === 'courses' && route.length === 1 && method === 'GET') {
      const scope = parseScope(url.searchParams.get('scope'));
      const allSummaries = stmts.listCourses.all().map(row => summarizeCourse(row, scope));
      const { satisfiedUnits } = buildCrossCourseIndex(allSummaries);
      const courses = allSummaries
        .map(s => s.course)
        .sort((a, b) =>
          Number(a.isTestCourse) - Number(b.isTestCourse)
          || a.order - b.order
          || b.installedAt - a.installedAt
          || a.courseId.localeCompare(b.courseId),
        );
      const stateRow = stmts.getState.get(scope);
      return json(res, 200, {
        scope,
        courses,
        satisfiedUnits,
        state: stateRow ? {
          courseId: stateRow.course_id,
          lessonId: stateRow.lesson_id,
          stepId: stateRow.step_id,
          updatedAt: stateRow.updated_at,
        } : null,
      });
    }

    if (route[0] === 'courses' && route.length === 2 && route[1] === 'import' && method === 'POST') {
      const ctype = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (!['application/zip', 'application/x-zip-compressed', 'application/octet-stream'].includes(ctype)) {
        throw fail(415, '需要 ZIP 课程包（application/zip）');
      }
      const bytes = await content(req, MAX_COURSE_ZIP_BYTES);
      const parsed = readCourseZip(bytes, { validateScoreBytes });
      if (!parsed.ok) {
        return json(res, 400, { error: parsed.errors[0]?.message || '课程包校验失败', errors: parsed.errors });
      }
      const { manifest, files } = parsed;
      const existing = stmts.getCourse.get(manifest.courseId);
      if (existing && existing.content_version === manifest.contentVersion) {
        throw fail(409, '该版本课程已安装');
      }
      const tempName = writeCourseFilesToDisk(files);
      const storageDir = `${manifest.courseId}__${randomUUID()}`;
      const finalPath = path.join(courseRoot, storageDir);
      await renameDirWithRetry(path.join(courseRoot, tempName), finalPath);
      const now = Date.now();
      try {
        transaction(() => {
          if (existing) {
            db.prepare('UPDATE courses SET content_version=?, format_version=?, title=?, summary=?, is_test=?, storage_dir=?, manifest_json=?, updated_at=? WHERE id=?')
              .run(manifest.contentVersion, manifest.formatVersion, manifest.title, manifest.summary, Number(manifest.isTestCourse), storageDir, JSON.stringify(manifest), now, manifest.courseId);
          } else {
            db.prepare('INSERT INTO courses (id,content_version,format_version,title,summary,is_test,storage_dir,manifest_json,installed_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
              .run(manifest.courseId, manifest.contentVersion, manifest.formatVersion, manifest.title, manifest.summary, Number(manifest.isTestCourse), storageDir, JSON.stringify(manifest), now, now);
          }
        });
      } catch (error) {
        try { rmSync(finalPath, { recursive: true, force: true }); } catch {}
        throw error;
      }
      if (existing?.storage_dir && existing.storage_dir !== storageDir) {
        try { rmSync(path.join(courseRoot, existing.storage_dir), { recursive: true, force: true }); }
        catch (error) { console.warn('清理旧版课程目录失败', existing.storage_dir, error.code); }
      }
      const saved = stmts.getCourse.get(manifest.courseId);
      return json(res, existing ? 200 : 201, { updated: Boolean(existing), ...summarizeCourse(saved, 'default') });
    }

    if (route[0] === 'courses' && route.length === 2) {
      const courseId = route[1];
      const row = stmts.getCourse.get(courseId);
      if (!row) throw fail(404, '找不到课程');
      if (method === 'GET') {
        const scope = parseScope(url.searchParams.get('scope'));
        const allSummaries = stmts.listCourses.all().map(r => summarizeCourse(r, scope));
        const target = allSummaries.find(s => s.course.courseId === courseId);
        const { unitLinks, satisfiedUnits } = buildUnitLinks(target, allSummaries);
        return json(res, 200, { scope, ...target, unitLinks, satisfiedUnits });
      }
      if (method === 'DELETE') {
        const currentDir = path.join(courseRoot, row.storage_dir);
        const pendingDir = path.join(courseRoot, `.delete-${randomUUID()}`);
        let staged = false;
        if (existsSync(currentDir)) {
          await renameDirWithRetry(currentDir, pendingDir);
          staged = true;
        }
        try {
          transaction(() => {
            db.prepare('DELETE FROM learning_attempts WHERE course_id = ?').run(courseId);
            db.prepare('DELETE FROM learning_self_checks WHERE course_id = ?').run(courseId);
            db.prepare('DELETE FROM learning_lesson_marks WHERE course_id = ?').run(courseId);
            db.prepare('UPDATE learning_state SET course_id = NULL, lesson_id = NULL, step_id = NULL, updated_at = ? WHERE course_id = ?').run(Date.now(), courseId);
            db.prepare('DELETE FROM courses WHERE id = ?').run(courseId);
          });
        } catch (error) {
          if (staged) try { renameSync(pendingDir, currentDir); } catch {}
          throw error;
        }
        if (staged) {
          try { rmSync(pendingDir, { recursive: true, force: true }); }
          catch (error) { console.warn('清理已卸载课程目录失败', courseId, error.code); }
        }
        return json(res, 200, { ok: true });
      }
    }

    if (route[0] === 'courses' && route.length >= 4 && route[2] === 'assets' && (method === 'GET' || method === 'HEAD')) {
      const courseId = route[1];
      const row = stmts.getCourse.get(courseId);
      if (!row) throw fail(404, '找不到课程');
      let decodedRel;
      try { decodedRel = route.slice(3).map(decodeURIComponent).join('/'); }
      catch { throw fail(400, '无效资源路径'); }
      const check = normalizeEntryPath(decodedRel);
      if (!check.ok) throw fail(403, '禁止访问');
      const baseDir = path.resolve(courseRoot, row.storage_dir);
      const target = path.resolve(baseDir, ...check.normalized.split('/'));
      if (!target.startsWith(baseDir + path.sep)) throw fail(403, '禁止访问');
      let bytes;
      try { bytes = readFileSync(target); }
      catch { throw fail(404, '找不到课程资源'); }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'Content-Type': ASSET_MIME[ext] || 'application/octet-stream',
        'Content-Length': bytes.length,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      });
      return res.end(method === 'HEAD' ? undefined : bytes);
    }

    if (route[0] === 'state' && route.length === 1 && method === 'PUT') {
      const data = await body(req);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw fail(400, '无效学习位置');
      const scope = parseScope(data.scope);
      const courseId = data.courseId ?? null;
      const lessonId = data.lessonId ?? null;
      const stepId = data.stepId ?? null;
      if (courseId !== null && (typeof courseId !== 'string' || !stmts.getCourse.get(courseId))) {
        throw fail(404, '找不到课程');
      }
      if (lessonId !== null && (typeof lessonId !== 'string' || !ID_PATTERN.test(lessonId))) throw fail(400, '无效短课 ID');
      if (stepId !== null && (typeof stepId !== 'string' || !ID_PATTERN.test(stepId))) throw fail(400, '无效步骤 ID');
      const now = Date.now();
      stmts.setState.run(scope, courseId, lessonId, stepId, now);
      return json(res, 200, { scope, courseId, lessonId, stepId, updatedAt: now });
    }

    if (route[0] === 'attempts' && route.length === 2 && method === 'PUT') {
      const attemptId = route[1];
      if (!ID_PATTERN.test(attemptId)) throw fail(400, '无效尝试 ID');
      const data = await body(req);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw fail(400, '无效尝试数据');
      const scope = parseScope(data.scope);
      if (typeof data.courseId !== 'string' || !stmts.getCourse.get(data.courseId)) throw fail(404, '找不到课程');
      if (typeof data.contentVersion !== 'string' || !data.contentVersion.trim()) throw fail(400, '缺少课程内容版本');
      if (typeof data.lessonId !== 'string' || !ID_PATTERN.test(data.lessonId)) throw fail(400, '无效短课 ID');
      if (typeof data.exerciseId !== 'string' || !ID_PATTERN.test(data.exerciseId)) throw fail(400, '无效练习 ID');
      if (!['completed', 'aborted'].includes(data.status)) throw fail(400, '无效尝试状态');
      if (typeof data.verifiedByMidi !== 'boolean') throw fail(400, '缺少 verifiedByMidi');
      if (typeof data.elapsedSeconds !== 'number' || !Number.isFinite(data.elapsedSeconds) || data.elapsedSeconds < 0) {
        throw fail(400, '无效用时');
      }
      const outcome = data.evaluation?.outcome;
      if (!['passed', 'retry', 'practiced', 'unverified'].includes(outcome)) throw fail(400, '无效判定结果');
      const reasons = Array.isArray(data.evaluation?.reasons) ? data.evaluation.reasons.map(String) : [];
      if (!data.actualSettings || typeof data.actualSettings !== 'object' || Array.isArray(data.actualSettings)) {
        throw fail(400, '缺少 actualSettings');
      }
      if (!data.metrics || typeof data.metrics !== 'object' || Array.isArray(data.metrics)) {
        throw fail(400, '缺少 metrics');
      }
      if (stmts.getAttempt.get(attemptId)) {
        return json(res, 200, { id: attemptId, ok: true, duplicate: true });
      }
      db.prepare('INSERT INTO learning_attempts (id,scope,course_id,content_version,lesson_id,exercise_id,status,verified,outcome,elapsed_seconds,settings_json,metrics_json,reasons_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .run(
          attemptId, scope, data.courseId, data.contentVersion.trim(), data.lessonId, data.exerciseId,
          data.status, Number(data.verifiedByMidi), outcome, data.elapsedSeconds,
          JSON.stringify(data.actualSettings), JSON.stringify(data.metrics), JSON.stringify(reasons), Date.now(),
        );
      return json(res, 201, { id: attemptId, ok: true, duplicate: false });
    }

    if (route[0] === 'self-checks' && route.length === 1 && method === 'PUT') {
      const data = await body(req);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw fail(400, '无效自查数据');
      const scope = parseScope(data.scope);
      const courseRow = typeof data.courseId === 'string' ? stmts.getCourse.get(data.courseId) : null;
      if (!courseRow) throw fail(404, '找不到课程');
      if (typeof data.lessonId !== 'string' || !ID_PATTERN.test(data.lessonId)) throw fail(400, '无效短课 ID');
      if (typeof data.checkId !== 'string' || !ID_PATTERN.test(data.checkId)) throw fail(400, '无效自查 ID');
      if (!['done', 'hard', 'later'].includes(data.result)) throw fail(400, '无效自查结果');
      const contentVersion = typeof data.contentVersion === 'string' && data.contentVersion.trim()
        ? data.contentVersion.trim() : courseRow.content_version;
      const now = Date.now();
      stmts.upsertCheck.run(scope, courseRow.id, contentVersion, data.lessonId, data.checkId, data.result, now);
      return json(res, 200, { ok: true, scope, courseId: courseRow.id, lessonId: data.lessonId, checkId: data.checkId, result: data.result, updatedAt: now });
    }

    if (route[0] === 'lesson-marks' && route.length === 1 && method === 'PUT') {
      const data = await body(req);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw fail(400, '无效章节标记数据');
      const scope = parseScope(data.scope);
      const courseRow = typeof data.courseId === 'string' ? stmts.getCourse.get(data.courseId) : null;
      if (!courseRow) throw fail(404, '找不到课程');
      if (typeof data.lessonId !== 'string' || !ID_PATTERN.test(data.lessonId)) throw fail(400, '无效短课 ID');
      if (typeof data.completed !== 'boolean') throw fail(400, 'completed 必须是布尔值');
      const manifest = JSON.parse(courseRow.manifest_json);
      const hasLesson = manifest.units.some(u => u.lessons.some(l => l.lessonId === data.lessonId));
      if (!hasLesson) throw fail(404, '找不到对应短课');
      const now = Date.now();
      if (data.completed) {
        stmts.upsertLessonMark.run(scope, courseRow.id, courseRow.content_version, data.lessonId, now);
      } else {
        stmts.deleteLessonMark.run(scope, courseRow.id, data.lessonId);
      }
      const summary = summarizeCourse(courseRow, scope);
      return json(res, 200, { ok: true, scope, courseId: courseRow.id, lessonId: data.lessonId, completed: data.completed, progress: summary.progress });
    }

    throw fail(404, '接口不存在');
  }

  return { handleLearnApi };
}
