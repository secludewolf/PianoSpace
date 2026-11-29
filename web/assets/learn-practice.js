// W3 course practice bridge: declarative pass-rule evaluation, lesson task bar,
// collapsible explanation drawer (pauses practice cleanly), and idempotent
// attempt persistence with failure retry.
import { parseLessonMarkdown, renderLessonMarkdown } from './learn-markdown.js';

export function evaluatePracticePass(exercise, { status, verifiedByMidi, metrics }) {
  if (!verifiedByMidi) {
    return { outcome: 'unverified', reasons: ['未使用 MIDI 自动验证'] };
  }
  if (status !== 'completed') {
    return { outcome: 'retry', reasons: ['未完整完成本轮练习'] };
  }
  const rules = exercise?.passRules;
  if (!rules || !Object.keys(rules).length) {
    return { outcome: 'practiced', reasons: [] };
  }
  const reasons = [];
  if (exercise.mode === 'wait') {
    const totalGroups = metrics?.totalGroups ?? 0;
    const completed = metrics?.completed ?? 0;
    const skipped = metrics?.skipped ?? 0;
    const wrongCount = metrics?.wrongCount ?? 0;
    if (rules.requireComplete !== false && completed < totalGroups) {
      reasons.push(`完成 ${completed}/${totalGroups} 组（需全部完成）`);
    }
    if (rules.minCompletedGroups !== undefined && completed < rules.minCompletedGroups) {
      reasons.push(`完成 ${completed} 组 / 要求 ≥ ${rules.minCompletedGroups}`);
    }
    if (rules.maxSkipped !== undefined && skipped > rules.maxSkipped) {
      reasons.push(`跳过 ${skipped} 组 / 要求 ≤ ${rules.maxSkipped}`);
    }
    if (rules.maxWrongCount !== undefined && wrongCount > rules.maxWrongCount) {
      reasons.push(`错音 ${wrongCount} 次 / 要求 ≤ ${rules.maxWrongCount}`);
    }
  } else {
    const total = metrics?.total ?? 0;
    const matched = metrics?.matched ?? 0;
    const accurate = metrics?.accurate ?? 0;
    const missed = metrics?.missed ?? 0;
    const extra = metrics?.extra ?? 0;
    const pending = metrics?.pending ?? 0;
    if (rules.requireComplete !== false && pending > 0) {
      reasons.push(`仍有 ${pending} 个未完成音符`);
    }
    if (rules.minMatched !== undefined && matched < rules.minMatched) {
      reasons.push(`匹配 ${matched}/${total} 音 / 要求 ≥ ${rules.minMatched}`);
    }
    if (rules.minAccurate !== undefined && accurate < rules.minAccurate) {
      reasons.push(`准确 ${accurate} 音 / 要求 ≥ ${rules.minAccurate}`);
    }
    if (rules.maxMissed !== undefined && missed > rules.maxMissed) {
      reasons.push(`漏音 ${missed} / 要求 ≤ ${rules.maxMissed}`);
    }
    if (rules.maxExtra !== undefined && extra > rules.maxExtra) {
      reasons.push(`多弹 ${extra} / 要求 ≤ ${rules.maxExtra}`);
    }
    const shortHold = metrics?.shortHold ?? 0;
    if (rules.maxShortHold !== undefined && shortHold > rules.maxShortHold) {
      reasons.push(`早放 ${shortHold} 音 / 要求 ≤ ${rules.maxShortHold}`);
    }
    const restViolations = metrics?.restViolations ?? 0;
    if (rules.maxRestViolations !== undefined && restViolations > rules.maxRestViolations) {
      reasons.push(`休止未静音 ${restViolations} 处 / 要求 ≤ ${rules.maxRestViolations}`);
    }
  }
  const dynamicsErrors = metrics?.dynamicsErrors ?? 0;
  if (rules.maxDynamicErrors !== undefined && dynamicsErrors > rules.maxDynamicErrors) {
    reasons.push(`力度偏差 ${dynamicsErrors} 音 / 要求 ≤ ${rules.maxDynamicErrors}`);
  }
  if (rules.minDynamicContrast !== undefined) {
    const contrast = metrics?.dynamicContrast;
    if (typeof contrast !== 'number' || contrast < rules.minDynamicContrast) {
      reasons.push(`强弱对比差 ${contrast ?? '无'} / 要求 ≥ ${rules.minDynamicContrast}`);
    }
  }
  return { outcome: reasons.length ? 'retry' : 'passed', reasons };
}

export function buildCourseAttemptPayload(courseSession, {
  attemptId,
  status,
  verifiedByMidi,
  elapsedSeconds,
  actualSettings,
  metrics,
}) {
  const evaluation = evaluatePracticePass(courseSession, { status, verifiedByMidi, metrics });
  return {
    attemptId,
    scope: courseSession.scope || 'default',
    courseId: courseSession.courseId,
    contentVersion: courseSession.contentVersion,
    lessonId: courseSession.lessonId,
    exerciseId: courseSession.exerciseId,
    status,
    verifiedByMidi: Boolean(verifiedByMidi),
    elapsedSeconds: Math.max(0, Number(elapsedSeconds) || 0),
    actualSettings,
    metrics,
    evaluation,
  };
}

function makeAttemptId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `att-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

async function saveAttempt(payload) {
  const res = await fetch(`/api/learn/attempts/${encodeURIComponent(payload.attemptId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || '保存练习结果失败');
  return body;
}

export function mountCoursePracticeBridge({
  root,
  courseSession,
  pausePractice,
  onRestart,
  getLayout,
}) {
  const bar = document.createElement('section');
  bar.className = 'course-practice-bar';
  bar.setAttribute('aria-label', '课内练习任务');

  const meta = document.createElement('div');
  meta.className = 'course-practice-meta';
  const badge = document.createElement('span');
  badge.className = 'learn-badge learn-badge-accent';
  badge.textContent = courseSession.mode === 'wait' ? '课内等我弹' : '课内节奏跟弹';
  const title = document.createElement('strong');
  title.textContent = `${courseSession.courseTitle || courseSession.courseId} · ${courseSession.title}`;
  meta.append(badge, title);

  const actions = document.createElement('div');
  actions.className = 'course-practice-actions';

  const explainBtn = document.createElement('button');
  explainBtn.type = 'button';
  explainBtn.className = 'btn';
  explainBtn.textContent = '查看讲解';
  explainBtn.setAttribute('aria-expanded', 'false');

  const selfLogBtn = document.createElement('button');
  selfLogBtn.type = 'button';
  selfLogBtn.className = 'btn';
  selfLogBtn.textContent = '无 MIDI 自主练完成';

  const backLink = document.createElement('a');
  backLink.className = 'btn';
  backLink.href = courseSession.returnHash;
  backLink.textContent = '返回教材';

  actions.append(explainBtn, selfLogBtn, backLink);
  bar.append(meta, actions);

  // Result & idempotent save banner
  const resultBox = document.createElement('div');
  resultBox.className = 'course-practice-result';
  resultBox.hidden = true;
  resultBox.setAttribute('role', 'status');

  // Explanation side drawer
  const drawer = document.createElement('aside');
  drawer.className = 'course-explain-drawer';
  drawer.hidden = true;
  drawer.setAttribute('aria-label', '本课讲解');
  const drawerHead = document.createElement('div');
  drawerHead.className = 'course-explain-head';
  const drawerTitle = document.createElement('strong');
  drawerTitle.textContent = `讲解 · ${courseSession.lessonTitle || courseSession.lessonId}`;
  const closeDrawerBtn = document.createElement('button');
  closeDrawerBtn.type = 'button';
  closeDrawerBtn.className = 'btn';
  closeDrawerBtn.textContent = '收起讲解';
  drawerHead.append(drawerTitle, closeDrawerBtn);

  const drawerBody = document.createElement('div');
  drawerBody.className = 'course-explain-body';
  const parsed = parseLessonMarkdown(courseSession.explanationMarkdown || '');
  renderLessonMarkdown(drawerBody, parsed, {
    resolveImage: courseSession.resolveImage,
    renderBlock(slot, node) {
      slot.className = 'learn-meta';
      slot.textContent = node.ref === courseSession.exerciseId ? '（当前练习位置）' : '';
    },
  });
  drawer.append(drawerHead, drawerBody);

  const scoreWrap = root.querySelector('.score-wrap');
  root.insertBefore(bar, scoreWrap);
  root.insertBefore(resultBox, scoreWrap);
  root.append(drawer);
  const dismissTip = () => root.querySelector('.tip-layer')?.remove();
  dismissTip();
  queueMicrotask(dismissTip);
  const tipTimer = setTimeout(dismissTip, 80);

  function setDrawer(open) {
    if (open) pausePractice?.();
    drawer.hidden = !open;
    explainBtn.setAttribute('aria-expanded', String(open));
    explainBtn.textContent = open ? '收起讲解' : '查看讲解';
  }
  explainBtn.onclick = () => setDrawer(drawer.hidden);
  closeDrawerBtn.onclick = () => setDrawer(false);

  let lastSubmittedKey = '';
  let pendingPayload = null;
  let disposed = false;

  async function persistAndRender(payload) {
    pendingPayload = payload;
    resultBox.hidden = false;
    resultBox.replaceChildren();

    const labels = {
      passed: '已达标',
      retry: '建议补练',
      practiced: '已练习',
      unverified: '未自动验证（自主练习）',
    };
    const head = document.createElement('div');
    head.className = 'course-result-head';
    const outcomeBadge = document.createElement('span');
    outcomeBadge.className = 'learn-badge ' + (
      payload.evaluation.outcome === 'passed' ? 'learn-badge-done'
      : payload.evaluation.outcome === 'retry' ? 'learn-badge-warn' : 'learn-badge-accent'
    );
    outcomeBadge.textContent = labels[payload.evaluation.outcome] || payload.evaluation.outcome;

    const saveStatus = document.createElement('span');
    saveStatus.className = 'learn-meta';
    saveStatus.textContent = '正在保存结果…';
    head.append(outcomeBadge, saveStatus);
    resultBox.append(head);

    if (payload.evaluation.reasons.length) {
      const reasons = document.createElement('p');
      reasons.className = 'learn-muted';
      reasons.textContent = '说明：' + payload.evaluation.reasons.join('；');
      resultBox.append(reasons);
    }

    const row = document.createElement('div');
    row.className = 'course-practice-actions';

    const retrySaveBtn = document.createElement('button');
    retrySaveBtn.type = 'button';
    retrySaveBtn.className = 'btn primary';
    retrySaveBtn.textContent = '重试保存';
    retrySaveBtn.hidden = true;
    retrySaveBtn.onclick = () => void attemptSave();

    const againBtn = document.createElement('button');
    againBtn.type = 'button';
    againBtn.className = 'btn';
    againBtn.textContent = '再练一次';
    againBtn.onclick = () => {
      resultBox.hidden = true;
      lastSubmittedKey = '';
      onRestart?.();
    };

    const returnBtn = document.createElement('a');
    returnBtn.className = 'btn primary';
    returnBtn.href = courseSession.returnHash;
    returnBtn.textContent = '返回原教材块';

    row.append(retrySaveBtn, againBtn);
    if (payload.evaluation.outcome === 'retry' && courseSession.remediationHash) {
      const rem = document.createElement('a');
      rem.className = 'btn';
      rem.href = courseSession.remediationHash;
      rem.textContent = '去补练';
      row.append(rem);
    }
    row.append(returnBtn);
    resultBox.append(row);

    async function attemptSave() {
      retrySaveBtn.disabled = true;
      saveStatus.textContent = '正在保存结果…';
      try {
        await saveAttempt(pendingPayload);
        if (disposed) return;
        saveStatus.textContent = '已保存到服务器';
        retrySaveBtn.hidden = true;
      } catch (error) {
        if (disposed) return;
        saveStatus.textContent = `尚未保存：${error.message}`;
        retrySaveBtn.hidden = false;
        retrySaveBtn.disabled = false;
      }
    }

    await attemptSave();
  }

  selfLogBtn.onclick = () => {
    pausePractice?.();
    const payload = buildCourseAttemptPayload(courseSession, {
      attemptId: makeAttemptId(),
      status: 'completed',
      verifiedByMidi: false,
      elapsedSeconds: 0,
      actualSettings: {
        mode: courseSession.mode,
        hand: courseSession.hand,
        difficulty: courseSession.difficulty || null,
        speedMin: courseSession.speed ?? 1,
        speedMax: courseSession.speed ?? 1,
        layout: getLayout?.() || courseSession.layout || 'combined',
      },
      metrics: {},
    });
    void persistAndRender(payload);
  };

  return {
    recordRound(controller) {
      if (!controller?.model || !controller.lastRound) return;
      const r = controller.lastRound;
      const roundKey = `${r.iteration}:${r.complete}:${r.elapsedSeconds.toFixed(2)}:${JSON.stringify(r.results)}`;
      if (roundKey === lastSubmittedKey) return;
      lastSubmittedKey = roundKey;
      const snapshot = r.results || {};
      const metrics = r.config.mode === 'wait'
        ? {
            totalGroups: controller.model.index.groups.length,
            completed: snapshot.completed ?? 0,
            skipped: snapshot.skipped ?? 0,
            wrongCount: snapshot.wrongCount ?? 0,
            dynamicsChecked: snapshot.dynamicsChecked ?? 0,
            dynamicsMatched: snapshot.dynamicsMatched ?? 0,
            dynamicsErrors: snapshot.dynamicsErrors ?? 0,
            dynamicContrast: snapshot.dynamicContrast ?? null,
          }
        : {
            total: snapshot.total ?? controller.model.index.targets.length,
            matched: snapshot.matched ?? 0,
            accurate: snapshot.accurate ?? 0,
            early: snapshot.early ?? 0,
            late: snapshot.late ?? 0,
            missed: snapshot.missed ?? 0,
            extra: snapshot.extra ?? 0,
            pending: snapshot.pending ?? 0,
            durationChecked: snapshot.durationChecked ?? 0,
            durationHeld: snapshot.durationHeld ?? 0,
            shortHold: snapshot.shortHold ?? 0,
            restsChecked: snapshot.restsChecked ?? 0,
            restsClean: snapshot.restsClean ?? 0,
            restViolations: snapshot.restViolations ?? 0,
            dynamicsChecked: snapshot.dynamicsChecked ?? 0,
            dynamicsMatched: snapshot.dynamicsMatched ?? 0,
            dynamicsErrors: snapshot.dynamicsErrors ?? 0,
            dynamicContrast: snapshot.dynamicContrast ?? null,
          };
      const payload = buildCourseAttemptPayload(courseSession, {
        attemptId: makeAttemptId(),
        status: r.complete ? 'completed' : 'aborted',
        verifiedByMidi: true,
        elapsedSeconds: r.elapsedSeconds,
        actualSettings: {
          mode: r.config.mode,
          hand: r.config.hand,
          difficulty: r.config.mode === 'rhythm' ? r.config.difficulty : null,
          speedMin: r.speedMin,
          speedMax: r.speedMax,
          layout: getLayout?.() || courseSession.layout || 'combined',
        },
        metrics,
      });
      void persistAndRender(payload);
    },
    destroy() {
      disposed = true;
      clearTimeout(tipTimer);
      bar.remove();
      resultBox.remove();
      drawer.remove();
    },
  };
}
