// PianoSpace learning module (W2): learning home, course detail, safe Markdown
// lesson reader, inline score demonstration player, and interactive self-checks.
import { parseLessonMarkdown, renderLessonMarkdown } from './learn-markdown.js';
import { mountDemoBlock, stopActiveDemo } from './learn-demo.js';

const SCOPE_KEY = 'pianospace.learn.scope';

function el(parent, tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null && text !== '') node.textContent = text;
  if (className) node.className = className;
  if (parent) parent.append(node);
  return node;
}

function getScope() {
  try { return sessionStorage.getItem(SCOPE_KEY) === 'preview' ? 'preview' : 'default'; }
  catch { return 'default'; }
}

function setScope(scope) {
  try { sessionStorage.setItem(SCOPE_KEY, scope); } catch {}
}

async function apiJson(path, method = 'GET', data) {
  const response = await fetch('/api/learn/' + path, {
    method,
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(payload.error || '请求失败'), { status: response.status, errors: payload.errors });
  }
  return payload;
}

async function importCourseZip(file) {
  const response = await fetch('/api/learn/courses/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/zip' },
    body: file,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(payload.error || '导入课程包失败'), { status: response.status, errors: payload.errors });
  }
  return payload;
}

function parseLearnHash(hash) {
  const [rawPath, rawQuery = ''] = hash.replace(/^#\/?/, '').split('?');
  const parts = rawPath.split('/').filter(Boolean).map(decodeURIComponent);
  const query = new URLSearchParams(rawQuery);
  return { parts, query };
}

function formatPassRules(ex) {
  const r = ex.passRules;
  if (!r) return '无硬性达标条件（记录练习事实）';
  const items = [];
  if (ex.mode === 'wait') {
    if (r.requireComplete !== false) items.push('完成全部目标组');
    if (r.minCompletedGroups !== undefined) items.push(`至少完成 ${r.minCompletedGroups} 组`);
    if (r.maxSkipped !== undefined) items.push(`跳过 ≤ ${r.maxSkipped}`);
    if (r.maxWrongCount !== undefined) items.push(`错音 ≤ ${r.maxWrongCount}`);
  } else {
    if (r.minMatched !== undefined) items.push(`匹配 ≥ ${r.minMatched} 音`);
    if (r.minAccurate !== undefined) items.push(`准确 ≥ ${r.minAccurate} 音`);
    if (r.maxMissed !== undefined) items.push(`漏音 ≤ ${r.maxMissed}`);
    if (r.maxExtra !== undefined) items.push(`多弹 ≤ ${r.maxExtra}`);
    if (r.maxShortHold !== undefined) items.push(`早放 ≤ ${r.maxShortHold}`);
    if (r.minHoldRatio !== undefined) items.push(`长音保持 ≥ ${Math.round(r.minHoldRatio * 100)}%`);
    if (r.maxRestViolations !== undefined) items.push(`休止未静音 ≤ ${r.maxRestViolations}`);
  }
  if (r.maxDynamicErrors !== undefined) items.push(`力度偏差 ≤ ${r.maxDynamicErrors}`);
  if (r.minDynamicContrast !== undefined) items.push(`强弱差 ≥ ${r.minDynamicContrast}`);
  return items.join(' · ') || '完成整首练习';
}

export function mountLearn(root, hash = location.hash) {
  stopActiveDemo();
  root.replaceChildren();
  let disposed = false;
  let activeDialog = null;
  const disposers = [];
  let scope = getScope();

  const page = el(root, 'div', '', 'learn-page');
  const header = el(page, 'header', '', 'learn-head');
  const headerInner = el(header, 'div', '', 'learn-head-inner');
  const brand = el(headerInner, 'a', '', 'learn-brand');
  brand.href = '#/learn';
  const brandIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  brandIcon.setAttribute('viewBox', '0 0 24 24');
  brandIcon.setAttribute('width', '22');
  brandIcon.setAttribute('height', '22');
  brandIcon.setAttribute('aria-hidden', 'true');
  brandIcon.classList.add('learn-brand-icon');
  brandIcon.innerHTML = '<rect x="2" y="3" width="20" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><line x1="8.5" y1="3" x2="8.5" y2="21" stroke="currentColor" stroke-width="1.5"/><line x1="15.5" y1="3" x2="15.5" y2="21" stroke="currentColor" stroke-width="1.5"/><rect x="6.5" y="3" width="3.8" height="10.5" rx="1" fill="currentColor"/><rect x="13.7" y="3" width="3.8" height="10.5" rx="1" fill="currentColor"/>';
  brand.append(brandIcon);
  el(brand, 'span', '琴间 PianoSpace', 'learn-brand-name');

  const nav = el(headerInner, 'nav', '', 'learn-nav');
  nav.setAttribute('aria-label', '主导航');
  const learnLink = el(nav, 'a', '学习', 'learn-nav-link is-active');
  learnLink.href = '#/learn';
  learnLink.setAttribute('aria-current', 'page');
  const libLink = el(nav, 'a', '曲库', 'learn-nav-link');
  libLink.href = '#/';

  const headActions = el(headerInner, 'div', '', 'learn-head-actions');
  const previewLabel = el(headActions, 'label', '', 'learn-preview-toggle');
  const previewCheck = el(previewLabel, 'input');
  previewCheck.type = 'checkbox';
  previewCheck.checked = scope === 'preview';
  previewLabel.append(document.createTextNode('作者预览空间'));

  const zipInput = el(page, 'input');
  zipInput.type = 'file';
  zipInput.accept = '.zip';
  zipInput.hidden = true;

  const importBtn = el(headActions, 'button', '导入课程包', 'btn primary learn-head-cta');
  importBtn.type = 'button';
  importBtn.onclick = () => zipInput.click();

  const body = el(page, 'main', '', 'learn-main');
  const notice = el(page, 'div', '', 'learn-notice');
  notice.setAttribute('role', 'status');

  function openDialog(title, build) {
    activeDialog?.close();
    const box = el(page, 'dialog', '', 'manage-dialog learn-dialog');
    box.setAttribute('closedby', 'any');
    box.setAttribute('aria-label', title);
    activeDialog = box;
    const head = el(box, 'div', '', 'manage-dialog-head');
    el(head, 'h2', title);
    const closeBtn = el(head, 'button', '×', 'btn manage-close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '关闭弹窗');
    closeBtn.onclick = () => box.close();
    build(box);
    box.addEventListener('close', () => {
      box.remove();
      if (activeDialog === box) activeDialog = null;
    }, { once: true });
    box.showModal();
    return box;
  }

  function showErrorDialog(title, message, errors) {
    if (disposed) return;
    openDialog(title, box => {
      el(box, 'p', message, 'form-error');
      if (Array.isArray(errors) && errors.length) {
        const list = el(box, 'ul', '', 'learn-error-list');
        for (const err of errors) {
          const loc = [err.file, err.pointer].filter(Boolean).join(' @ ');
          el(list, 'li', `${loc ? loc + '：' : ''}${err.message} (${err.code})`);
        }
      }
      const bar = el(box, 'div', '', 'manage-controls manage-dialog-actions');
      const ok = el(bar, 'button', '关闭', 'btn primary');
      ok.type = 'button';
      ok.onclick = () => box.close();
    });
  }

  function clearBody() {
    stopActiveDemo();
    while (disposers.length) {
      try { disposers.pop()(); } catch {}
    }
    body.replaceChildren();
  }

  async function handleZipImport(file) {
    if (!file) return;
    importBtn.disabled = true;
    importBtn.textContent = '导入中…';
    try {
      const result = await importCourseZip(file);
      if (disposed) return;
      notice.textContent = result.updated
        ? `已更新课程「${result.course.title}」至 ${result.course.contentVersion}`
        : `已导入课程「${result.course.title}」（${result.course.contentVersion}）`;
      await renderRoute();
    } catch (error) {
      showErrorDialog('课程包校验失败', error.message, error.errors);
    } finally {
      if (!disposed) {
        importBtn.disabled = false;
        importBtn.textContent = '导入课程包';
      }
    }
  }

  zipInput.onchange = () => {
    const file = zipInput.files?.[0];
    zipInput.value = '';
    if (file) void handleZipImport(file);
  };

  previewCheck.onchange = () => {
    scope = previewCheck.checked ? 'preview' : 'default';
    setScope(scope);
    notice.textContent = scope === 'preview' ? '已切换至作者预览空间（独立进度）' : '已切回正式学习空间';
    void renderRoute();
  };

  async function renderHome() {
    document.title = '学习 · 琴间 PianoSpace';
    clearBody();
    const loading = el(body, 'p', '正在加载课程…', 'learn-muted');
    const data = await apiJson(`courses?scope=${encodeURIComponent(scope)}`);
    if (disposed) return;
    loading.remove();

    if (scope === 'preview') {
      el(body, 'div', '当前处于作者预览空间，试练与自查记录独立保存，不污染正式学习进度。', 'learn-banner learn-banner-preview');
    }

    // Continue learning card
    if (data.state?.courseId && data.state?.lessonId) {
      const currentCourse = data.courses.find(c => c.courseId === data.state.courseId);
      if (currentCourse) {
        const card = el(body, 'section', '', 'learn-card learn-continue-card');
        const info = el(card, 'div', '', 'learn-continue-info');
        el(info, 'span', '继续学习', 'learn-badge learn-badge-accent');
        el(info, 'h2', currentCourse.title);
        el(info, 'p', `上次停留在短课 ${data.state.lessonId}${data.state.stepId ? ' · 步骤 ' + data.state.stepId : ''}`, 'learn-muted');
        const go = el(card, 'a', '继续学习', 'btn primary');
        const anchor = data.state.stepId ? `?anchor=${encodeURIComponent(data.state.stepId)}` : '';
        go.href = `#/learn/lesson/${encodeURIComponent(data.state.courseId)}/${encodeURIComponent(data.state.lessonId)}${anchor}`;
      }
    }

    const section = el(body, 'section', '', 'learn-section');
    el(section, 'h2', '已安装课程');

    if (!data.courses.length) {
      const empty = el(section, 'div', '', 'learn-card learn-empty');
      el(empty, 'h3', '尚未安装课程包');
      el(empty, 'p', '导入符合琴间课程规范的 ZIP 课程包，即可开始章节阅读、谱例试听与跟弹练习。', 'learn-muted');
      const btn = el(empty, 'button', '导入课程包（ZIP）', 'btn primary');
      btn.type = 'button';
      btn.onclick = () => zipInput.click();
      return;
    }

    const grid = el(section, 'div', '', 'learn-course-grid');
    for (const course of data.courses) {
      const card = el(grid, 'article', '', 'learn-card learn-course-card');
      const top = el(card, 'div', '', 'learn-card-head');
      const titleWrap = el(top, 'div', '', 'learn-course-title-wrap');
      const titleLink = el(titleWrap, 'a', course.title, 'learn-course-title');
      titleLink.href = `#/learn/course/${encodeURIComponent(course.courseId)}`;
      if (course.isTestCourse) el(titleWrap, 'span', '功能测试课程', 'learn-badge learn-badge-test');
      el(top, 'span', `v${course.contentVersion}`, 'learn-meta');

      if (course.summary) {
        const summaryEl = el(card, 'p', course.summary, 'learn-muted learn-course-summary');
        summaryEl.title = course.summary;
      }
      const stats = el(card, 'div', '', 'learn-course-stats');
      el(stats, 'span', `已完成 ${course.completedLessons} / ${course.totalLessons} 课`);
      if (course.reviewCount > 0) el(stats, 'span', `待巩固 ${course.reviewCount} 项`, 'learn-badge learn-badge-warn');

      const actions = el(card, 'div', '', 'learn-course-actions');
      const enter = el(actions, 'a', '进入课程', 'btn primary');
      enter.href = `#/learn/course/${encodeURIComponent(course.courseId)}`;
      const secondary = el(actions, 'div', '', 'learn-course-secondary-actions');
      const updateBtn = el(secondary, 'button', '更新课程包', 'learn-btn-subtle');
      updateBtn.type = 'button';
      updateBtn.onclick = () => zipInput.click();
      const del = el(secondary, 'button', '卸载课程', 'learn-btn-subtle learn-btn-danger');
      del.type = 'button';
      del.onclick = () => {
        openDialog(`卸载课程「${course.title}」？`, box => {
          el(box, 'p', '卸载后将移除课程包文件，并同时删除该课程的学习进度、练习尝试与自查记录。');
          const bar = el(box, 'div', '', 'manage-controls manage-dialog-actions');
          const cancel = el(bar, 'button', '取消', 'btn');
          cancel.type = 'button';
          cancel.onclick = () => box.close();
          const confirm = el(bar, 'button', '确认卸载', 'btn primary');
          confirm.type = 'button';
          confirm.onclick = async () => {
            confirm.disabled = true;
            try {
              await apiJson(`courses/${encodeURIComponent(course.courseId)}`, 'DELETE');
              box.close();
              notice.textContent = `已卸载课程「${course.title}」`;
              await renderHome();
            } catch (error) {
              confirm.disabled = false;
              showErrorDialog('卸载失败', error.message);
            }
          };
        });
      };
    }
  }

  async function renderCourseDetail(courseId) {
    clearBody();
    const loading = el(body, 'p', '正在加载课程详情…', 'learn-muted');
    const data = await apiJson(`courses/${encodeURIComponent(courseId)}?scope=${encodeURIComponent(scope)}`);
    if (disposed) return;
    loading.remove();

    const { course, manifest, progress } = data;
    document.title = `${course.title} · 学习 · 琴间 PianoSpace`;

    const crumb = el(body, 'nav', '', 'learn-crumb');
    crumb.setAttribute('aria-label', '页面路径');
    const back = el(crumb, 'a', '学习中心', 'learn-crumb-link');
    back.href = '#/learn';
    el(crumb, 'span', '›', 'learn-crumb-sep');
    el(crumb, 'span', course.title, 'learn-crumb-current');

    // Hero title + summary
    const heroHeader = el(body, 'div', '', 'learn-detail-hero');
    const heroTitleRow = el(heroHeader, 'div', '', 'learn-detail-title-row');
    el(heroTitleRow, 'h2', course.title, 'learn-detail-title');
    if (course.isTestCourse) el(heroTitleRow, 'span', '功能测试课程', 'learn-badge learn-badge-test');
    el(heroTitleRow, 'span', `v${course.contentVersion}`, 'learn-meta');
    el(heroHeader, 'p', course.summary || '按自己的节奏学习，也可以随时回顾之前的课程。', 'learn-detail-subtitle');

    // Determine current active unit & lesson for the featured progress card
    let activeUnit = null;
    let activeLesson = null;
    for (const unit of manifest.units) {
      for (const lesson of unit.lessons) {
        if (!progress.lessons[lesson.lessonId]?.completed) {
          activeUnit = unit;
          activeLesson = lesson;
          break;
        }
      }
      if (activeLesson) break;
    }
    if (!activeLesson && manifest.units.length && manifest.units[0].lessons.length) {
      activeUnit = manifest.units[0];
      activeLesson = manifest.units[0].lessons[0];
    }

    const allDone = progress.totalLessons > 0 && progress.completedLessons >= progress.totalLessons;
    const pct = progress.totalLessons > 0 ? Math.round((progress.completedLessons / progress.totalLessons) * 100) : 0;

    if (activeUnit && activeLesson) {
      const currentCard = el(body, 'section', '', 'learn-current-card');
      const currentMain = el(currentCard, 'div', '', 'learn-current-main');
      const currentTop = el(currentMain, 'div', '', 'learn-current-top');
      el(
        currentTop,
        'span',
        allDone ? '已完成' : (progress.completedLessons > 0 ? '正在学习' : '准备开始'),
        'learn-badge ' + (allDone ? 'learn-badge-done' : 'learn-badge-accent'),
      );
      el(currentTop, 'strong', `${activeUnit.unitId} · ${activeUnit.title}`, 'learn-current-unit');
      const activeLp = progress.lessons[activeLesson.lessonId];
      el(
        currentMain,
        'p',
        `${activeLesson.title} · 必要步骤 ${activeLp?.completedCount ?? 0}/${activeLp?.requiredCount ?? 0}`,
        'learn-current-lesson',
      );
      const progRow = el(currentMain, 'div', '', 'learn-current-progress-row');
      const progTrack = el(progRow, 'div', '', 'learn-current-progress-track');
      const progFill = el(progTrack, 'div', '', 'learn-current-progress-fill');
      progFill.style.width = `${pct}%`;
      el(progRow, 'span', `已完成 ${progress.completedLessons} / ${progress.totalLessons} 课`, 'learn-meta');

      const cta = el(
        currentCard,
        'a',
        allDone ? '回顾课程 →' : (progress.completedLessons > 0 ? '继续学习 →' : '开始学习 →'),
        'btn primary learn-current-cta',
      );
      cta.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(activeLesson.lessonId)}`;
    }

    // Two-column layout: left Learning Path, right Review & Study Mode
    const layout = el(body, 'div', '', 'learn-detail-grid');

    // Left column: Learning Path
    const pathCol = el(layout, 'section', '', 'learn-detail-path-col');
    el(pathCol, 'h3', '学习路线', 'learn-section-heading');
    const pathCard = el(pathCol, 'div', '', 'learn-path-card');

    for (const unit of manifest.units) {
      const unitCompleted = unit.lessons.filter(l => progress.lessons[l.lessonId]?.completed).length;
      const unitTotal = unit.lessons.length;
      const isUnitDone = unitTotal > 0 && unitCompleted >= unitTotal;
      const isUnitCurrent = !allDone && activeUnit?.unitId === unit.unitId;

      const unitRow = el(
        pathCard,
        'div',
        '',
        'learn-path-unit' + (isUnitDone ? ' is-done' : isUnitCurrent ? ' is-current' : ''),
      );

      const unitHead = el(unitRow, 'div', '', 'learn-path-unit-head');
      const statusIcon = el(unitHead, 'span', isUnitDone ? '✓' : '', 'learn-path-dot' + (isUnitDone ? ' is-done' : isUnitCurrent ? ' is-current' : ''));
      statusIcon.setAttribute('aria-hidden', 'true');

      const unitInfo = el(unitHead, 'div', '', 'learn-path-unit-info');
      const unitTitleLine = el(unitInfo, 'div', '', 'learn-path-unit-title-line');
      if (unit.stage) el(unitTitleLine, 'span', unit.stage, 'learn-path-stage');
      el(unitTitleLine, 'strong', `${unit.unitId} · ${unit.title}`, 'learn-path-unit-title');

      if (unit.prerequisites?.length) {
        el(unitInfo, 'p', `建议先修：${unit.prerequisites.join('、')}（可直接进入）`, 'learn-path-unit-sub');
      } else if (unit.goals?.length) {
        el(unitInfo, 'p', unit.goals[0], 'learn-path-unit-sub');
      }

      const unitStatus = el(
        unitHead,
        'span',
        isUnitDone ? '已完成' : isUnitCurrent ? `进行中 ${unitCompleted}/${unitTotal}` : `${unitCompleted}/${unitTotal} 课`,
        'learn-badge' + (isUnitDone ? ' learn-badge-done' : isUnitCurrent ? ' learn-badge-accent' : ''),
      );
      unitStatus.classList.add('learn-path-unit-status');

      const lessonsList = el(unitRow, 'div', '', 'learn-path-lessons');
      for (const lesson of unit.lessons) {
        const lp = progress.lessons[lesson.lessonId];
        const row = el(lessonsList, 'a', '', 'learn-path-lesson' + (lp?.completed ? ' is-done' : ''));
        row.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(lesson.lessonId)}`;
        const left = el(row, 'div', '', 'learn-path-lesson-main');
        el(left, 'span', lesson.title, 'learn-path-lesson-title');
        el(left, 'span', `${lesson.lessonId} · 必要步骤 ${lp?.completedCount ?? 0}/${lp?.requiredCount ?? 0}`, 'learn-meta');
        el(row, 'span', lp?.completed ? (lp.completionSource === 'manual' ? '已完成（手动）' : '已完成') : '进入学习 ›', 'learn-path-lesson-action' + (lp?.completed ? ' is-done' : ''));
      }

      if (unit.goals?.length > 1) {
        const details = el(unitRow, 'details', '', 'learn-path-goals');
        el(details, 'summary', `单元目标（${unit.goals.length}）`);
        const ul = el(details, 'ul', '', 'learn-goal-list');
        for (const g of unit.goals) el(ul, 'li', g);
      }
    }

    // Right column: Review + Study Mode
    const sideCol = el(layout, 'aside', '', 'learn-detail-side-col');

    const reviewWrap = el(sideCol, 'section', '', 'learn-side-section');
    el(reviewWrap, 'h3', '建议复习', 'learn-section-heading');
    const reviewCard = el(reviewWrap, 'div', '', 'learn-side-card');
    if (progress.reviewItems.length) {
      const first = progress.reviewItems[0];
      el(reviewCard, 'strong', first.title, 'learn-review-lead-title');
      el(reviewCard, 'p', first.type === 'self-check' ? '自查仍有困难 · 建议重新听辨或核对要点' : '练习待补练 · 先放慢节奏再跟拍', 'learn-muted learn-review-lead-sub');
      const leadBtn = el(reviewCard, 'a', '开始短练习', 'btn primary learn-side-cta');
      leadBtn.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(first.lessonId)}?anchor=${encodeURIComponent(first.stepId)}`;
      if (progress.reviewItems.length > 1) {
        const moreList = el(reviewCard, 'div', '', 'learn-review-more');
        for (const item of progress.reviewItems.slice(1)) {
          const a = el(moreList, 'a', `${item.title}（${item.type === 'self-check' ? '自查' : '补练'}） ›`, 'learn-text-link');
          a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(item.lessonId)}?anchor=${encodeURIComponent(item.stepId)}`;
        }
      }
    } else {
      el(reviewCard, 'strong', '暂无待巩固项', 'learn-review-lead-title');
      el(reviewCard, 'p', '按自己的节奏完成练习，有困难或待补练的曲段会自动出现在这里。', 'learn-muted learn-review-lead-sub');
    }

    const modeWrap = el(sideCol, 'section', '', 'learn-side-section learn-mode-note');
    el(modeWrap, 'h3', '学习方式', 'learn-section-heading');
    el(modeWrap, 'p', '支持提前学习，进度分别记录。前置单元未完成时也可随时直接进入。', 'learn-muted');
    const backHomeLink = el(modeWrap, 'a', '返回学习首页 ›', 'learn-text-link');
    backHomeLink.href = '#/learn';
  }

  async function renderLesson(courseId, lessonId, anchor) {
    clearBody();
    const loading = el(body, 'p', '正在加载教材…', 'learn-muted');
    const data = await apiJson(`courses/${encodeURIComponent(courseId)}?scope=${encodeURIComponent(scope)}`);
    if (disposed) return;

    const { course, manifest } = data;
    let progress = data.progress;
    const flatLessons = [];
    let currentUnit = null, currentLesson = null;
    for (const unit of manifest.units) {
      for (const lesson of unit.lessons) {
        flatLessons.push({ unit, lesson });
        if (lesson.lessonId === lessonId) {
          currentUnit = unit;
          currentLesson = lesson;
        }
      }
    }
    if (!currentUnit || !currentLesson) {
      loading.remove();
      el(body, 'p', `找不到短课：${lessonId}`, 'form-error');
      return;
    }

    const mdUrl = `/api/learn/courses/${encodeURIComponent(courseId)}/assets/${currentLesson.file.split('/').map(encodeURIComponent).join('/')}`;
    const mdRes = await fetch(mdUrl, { cache: 'no-store' });
    if (!mdRes.ok) throw new Error('无法读取教材正文');
    const markdown = await mdRes.text();
    if (disposed) return;
    loading.remove();

    document.title = `${currentLesson.title} · ${course.title} · 琴间 PianoSpace`;

    // Record reading position asynchronously
    void apiJson('state', 'PUT', {
      scope, courseId, lessonId, stepId: anchor || null,
    }).catch(() => {});

    const topBar = el(body, 'div', '', 'learn-lesson-topbar');
    const backCourse = el(topBar, 'a', `← ${course.title}`, 'btn learn-topbar-btn');
    backCourse.href = `#/learn/course/${encodeURIComponent(courseId)}`;
    const tocToggle = el(topBar, 'button', '课程目录', 'btn learn-topbar-btn learn-toc-toggle');
    tocToggle.type = 'button';
    tocToggle.setAttribute('aria-expanded', 'false');
    const topRight = el(topBar, 'div', '', 'learn-lesson-topbar-right');
    const lessonStatusBadge = el(topRight, 'span', '', 'learn-badge');
    const manualBtnTop = el(topRight, 'button', '', 'btn learn-topbar-btn learn-manual-mark-btn');
    manualBtnTop.type = 'button';

    const sidebarLinks = new Map();
    const manualButtons = [manualBtnTop];

    function updateLessonBadge() {
      const lp = progress.lessons[lessonId];
      if (lp?.completed) {
        lessonStatusBadge.textContent = lp.completionSource === 'manual'
          ? `已完成（手动 · 必要步骤 ${lp.completedCount}/${lp.requiredCount}）`
          : `短课已完成（${lp.completedCount}/${lp.requiredCount}）`;
      } else {
        lessonStatusBadge.textContent = `学习中 · 必要步骤 ${lp?.completedCount ?? 0}/${lp?.requiredCount ?? 0}`;
      }
      lessonStatusBadge.className = 'learn-badge' + (lp?.completed ? ' learn-badge-done' : ' learn-badge-accent');
      for (const btn of manualButtons) {
        if (lp?.manualCompleted) {
          btn.textContent = '取消手动标记';
          btn.classList.remove('primary');
        } else {
          btn.textContent = '手动标记已完成';
          btn.classList.toggle('primary', !lp?.completed);
        }
        btn.hidden = Boolean(lp?.completionSource === 'auto');
      }
      for (const [lid, linkEl] of sidebarLinks) {
        linkEl.classList.toggle('is-done', Boolean(progress.lessons[lid]?.completed));
      }
    }

    async function toggleManualComplete() {
      const next = !progress.lessons[lessonId]?.manualCompleted;
      for (const btn of manualButtons) btn.disabled = true;
      try {
        const res = await apiJson('lesson-marks', 'PUT', {
          scope, courseId, lessonId, completed: next,
        });
        if (disposed) return;
        progress = res.progress;
        updateLessonBadge();
        notice.textContent = next ? '已手动标记本课完成' : '已取消本课手动完成标记';
      } catch (error) {
        if (!disposed) notice.textContent = `更新完成状态失败：${error.message}`;
      } finally {
        if (!disposed) for (const btn of manualButtons) btn.disabled = false;
      }
    }
    manualBtnTop.onclick = () => void toggleManualComplete();
    updateLessonBadge();

    if (currentUnit.prerequisites?.length) {
      const incompletePre = currentUnit.prerequisites.filter(preId => {
        const preUnit = manifest.units.find(u => u.unitId === preId);
        return preUnit && preUnit.lessons.some(l => !progress.lessons[l.lessonId]?.completed);
      });
      if (incompletePre.length) {
        el(body, 'div', `前置建议：单元 ${incompletePre.join('、')} 尚未全部完成，你仍可直接学习本课（前置任务保留实际状态）。`, 'learn-banner learn-banner-preview');
      }
    }

    const shell = el(body, 'div', '', 'learn-reader-shell');
    const sidebar = el(shell, 'aside', '', 'learn-sidebar');
    sidebar.setAttribute('aria-label', '课程目录');
    tocToggle.onclick = () => {
      const open = sidebar.classList.toggle('is-open');
      tocToggle.setAttribute('aria-expanded', String(open));
    };

    for (const unit of manifest.units) {
      el(sidebar, 'div', `${unit.unitId} · ${unit.title}`, 'learn-sidebar-unit');
      for (const l of unit.lessons) {
        const a = el(sidebar, 'a', l.title, 'learn-sidebar-link' + (l.lessonId === lessonId ? ' is-current' : '') + (progress.lessons[l.lessonId]?.completed ? ' is-done' : ''));
        a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(l.lessonId)}`;
        sidebarLinks.set(l.lessonId, a);
      }
    }

    const article = el(shell, 'article', '', 'learn-article');
    const parsed = parseLessonMarkdown(markdown);
    const baseDir = currentLesson.file.split('/').slice(0, -1).join('/');

    function resolveImage(src) {
      if (!src || /^https?:|^data:|^javascript:/i.test(src)) return null;
      const joined = (baseDir ? baseDir + '/' : '') + src.replace(/^\.\//, '');
      const clean = joined.split('/').filter(Boolean);
      if (clean.some(p => p === '..')) return null;
      return `/api/learn/courses/${encodeURIComponent(courseId)}/assets/${clean.map(encodeURIComponent).join('/')}`;
    }

    async function refreshProgress() {
      const latest = await apiJson(`courses/${encodeURIComponent(courseId)}?scope=${encodeURIComponent(scope)}`);
      if (disposed) return;
      progress = latest.progress;
      updateLessonBadge();
    }

    renderLessonMarkdown(article, parsed, {
      resolveImage,
      renderBlock(slot, node) {
        if (node.blockType === 'demo') {
          const demo = currentUnit.demos[node.ref];
          const score = demo && currentUnit.scores[demo.score];
          if (!demo || !score) {
            el(slot, 'p', `找不到示范配置：${node.ref}`, 'form-error');
            return;
          }
          const scoreUrl = `/api/learn/courses/${encodeURIComponent(courseId)}/assets/${score.file.split('/').map(encodeURIComponent).join('/')}`;
          const handle = mountDemoBlock(slot, {
            title: demo.title,
            scoreUrl,
            format: score.format,
            defaultSpeed: demo.speed,
          });
          disposers.push(() => handle.dispose());
        } else if (node.blockType === 'exercise') {
          const ex = currentUnit.exercises[node.ref];
          if (!ex) {
            el(slot, 'p', `找不到练习配置：${node.ref}`, 'form-error');
            return;
          }
          slot.classList.add('learn-card', 'learn-exercise-card');
          const stepState = progress.lessons[lessonId]?.steps?.[ex.id];
          const head = el(slot, 'div', '', 'learn-card-head');
          const left = el(head, 'div', '', 'learn-course-title-wrap');
          el(left, 'span', ex.mode === 'wait' ? '等我弹' : '节奏跟弹', 'learn-badge learn-badge-accent');
          if (currentLesson.requiredSteps.includes(ex.id)) el(left, 'span', '必要步骤', 'learn-badge learn-badge-required');
          el(left, 'strong', ex.title);
          const stateText = stepState?.completed ? '已达标'
            : stepState?.needsRepractice ? '内容已更新，可重新练习'
            : stepState?.latest?.outcome === 'retry' ? '建议补练'
            : stepState?.latest ? '已练习' : '未开始';
          el(head, 'span', stateText, 'learn-badge' + (stepState?.completed ? ' learn-badge-done' : stepState?.latest?.outcome === 'retry' ? ' learn-badge-warn' : ''));

          const handLabel = { R: '右手', L: '左手', both: '双手' }[ex.hand] || ex.hand;
          el(slot, 'p', `${handLabel} · 默认速度 ${ex.speed}× · 布局 ${ex.layout}${ex.mode === 'rhythm' ? ' · ' + (ex.difficulty === 'standard' ? '标准' : '宽松') : ''}`, 'learn-meta');
          el(slot, 'p', `达标条件：${formatPassRules(ex)}`, 'learn-muted');

          if (stepState?.latest?.reasons?.length) {
            el(slot, 'p', `最近反馈：${stepState.latest.reasons.join('；')}`, 'learn-muted');
          }

          if (ex.unsupportedCapabilities?.length) {
            el(slot, 'p', `当前平台暂不支持自动判定：${ex.unsupportedCapabilities.join('、')}，无法启动自动评估。`, 'form-error');
            if (ex.fallbackSelfCheckRef && currentUnit.selfChecks?.[ex.fallbackSelfCheckRef]) {
              const fbActions = el(slot, 'div', '', 'learn-card-actions');
              const fbBtn = el(fbActions, 'button', '改为自查（未自动验证）', 'btn');
              fbBtn.type = 'button';
              fbBtn.onclick = () => {
                const target = article.querySelector(`[data-step-anchor="${CSS.escape(ex.fallbackSelfCheckRef)}"]`);
                if (target) {
                  target.classList.add('is-anchored');
                  target.scrollIntoView({ block: 'center' });
                }
              };
            }
          } else {
            const actions = el(slot, 'div', '', 'learn-card-actions');
            const startLink = el(actions, 'a', '开始练习', 'btn primary');
            startLink.href = `#/learn/practice/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}/${encodeURIComponent(ex.id)}`;
            startLink.onclick = () => stopActiveDemo();
            if (stepState?.latest?.outcome === 'retry' && ex.remediationRef) {
              const remLink = el(actions, 'a', '去补练', 'btn');
              remLink.href = `#/learn/practice/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}/${encodeURIComponent(ex.remediationRef)}`;
              remLink.onclick = () => stopActiveDemo();
            }
          }
        } else if (node.blockType === 'self-check') {
          const chk = currentUnit.selfChecks[node.ref];
          if (!chk) {
            el(slot, 'p', `找不到自查配置：${node.ref}`, 'form-error');
            return;
          }
          slot.classList.add('learn-card', 'learn-check-card');
          const head = el(slot, 'div', '', 'learn-card-head');
          const left = el(head, 'div', '', 'learn-course-title-wrap');
          el(left, 'span', '本人自查', 'learn-badge');
          if (currentLesson.requiredSteps.includes(chk.id)) el(left, 'span', '必要步骤', 'learn-badge learn-badge-required');
          el(left, 'strong', chk.title);
          const statusTag = el(head, 'span', '', 'learn-badge');
          el(slot, 'p', chk.prompt);

          const btnBar = el(slot, 'div', '', 'learn-check-actions');
          const feedback = el(slot, 'div', '', 'learn-demo-status');
          const choices = [
            ['done', '已做到'],
            ['hard', '仍有困难'],
            ['later', '稍后再看'],
          ];
          let current = progress.lessons[lessonId]?.steps?.[chk.id]?.result || null;
          const buttons = new Map();

          function renderCheckState() {
            const labels = { done: '本人自查：已做到', hard: '本人自查：仍有困难（已记入待巩固）', later: '本人自查：稍后再看' };
            statusTag.textContent = current ? labels[current] : '待自查';
            statusTag.className = 'learn-badge' + (current === 'done' ? ' learn-badge-done' : current === 'hard' ? ' learn-badge-warn' : '');
            for (const [val, btn] of buttons) {
              btn.setAttribute('aria-pressed', String(current === val));
              btn.classList.toggle('primary', current === val);
            }
          }

          for (const [val, label] of choices) {
            const btn = el(btnBar, 'button', label, 'btn');
            btn.type = 'button';
            btn.onclick = async () => {
              feedback.textContent = '';
              for (const b of buttons.values()) b.disabled = true;
              try {
                await apiJson('self-checks', 'PUT', {
                  scope,
                  courseId,
                  contentVersion: course.contentVersion,
                  lessonId,
                  checkId: chk.id,
                  result: val,
                });
                current = val;
                await refreshProgress();
                renderCheckState();
              } catch (error) {
                feedback.textContent = error.message || '保存自查失败，请稍后重试';
              } finally {
                for (const b of buttons.values()) b.disabled = false;
              }
            };
            buttons.set(val, btn);
          }
          renderCheckState();
        }
      },
    });

    // Prev / Manual Complete / Next lesson footer
    const idx = flatLessons.findIndex(item => item.lesson.lessonId === lessonId);
    const footerNav = el(article, 'nav', '', 'learn-lesson-footer');
    if (idx > 0) {
      const prev = flatLessons[idx - 1].lesson;
      const a = el(footerNav, 'a', `← 上一课：${prev.title}`, 'btn');
      a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(prev.lessonId)}`;
    }
    const manualBtnFoot = el(footerNav, 'button', '', 'btn learn-manual-mark-btn');
    manualBtnFoot.type = 'button';
    manualBtnFoot.onclick = () => void toggleManualComplete();
    manualButtons.push(manualBtnFoot);
    updateLessonBadge();
    if (idx >= 0 && idx + 1 < flatLessons.length) {
      const next = flatLessons[idx + 1].lesson;
      const a = el(footerNav, 'a', `下一课：${next.title} →`, 'btn primary');
      a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(next.lessonId)}`;
    }

    if (anchor) {
      const target = article.querySelector(`[data-step-anchor="${CSS.escape(anchor)}"]`);
      if (target) {
        target.classList.add('is-anchored');
        target.scrollIntoView({ block: 'center' });
      }
    }
  }

  async function renderPractice(courseId, lessonId, exerciseId) {
    clearBody();
    const loading = el(body, 'p', '正在准备课内练习…', 'learn-muted');
    const data = await apiJson(`courses/${encodeURIComponent(courseId)}?scope=${encodeURIComponent(scope)}`);
    if (disposed) return;

    const { course, manifest } = data;
    let currentUnit = null, currentLesson = null;
    for (const unit of manifest.units) {
      for (const lesson of unit.lessons) {
        if (lesson.lessonId === lessonId) {
          currentUnit = unit;
          currentLesson = lesson;
        }
      }
    }
    const ex = currentUnit?.exercises?.[exerciseId];
    const score = ex && currentUnit.scores?.[ex.score];
    if (!currentUnit || !currentLesson || !ex || !score) {
      loading.remove();
      el(body, 'p', `找不到练习任务：${exerciseId}`, 'form-error');
      return;
    }

    const mdUrl = `/api/learn/courses/${encodeURIComponent(courseId)}/assets/${currentLesson.file.split('/').map(encodeURIComponent).join('/')}`;
    const explanationMarkdown = await fetch(mdUrl, { cache: 'no-store' }).then(r => (r.ok ? r.text() : '')).catch(() => '');
    if (disposed) return;
    loading.remove();

    const baseDir = currentLesson.file.split('/').slice(0, -1).join('/');
    const resolveImage = src => {
      if (!src || /^https?:|^data:|^javascript:/i.test(src)) return null;
      const joined = (baseDir ? baseDir + '/' : '') + src.replace(/^\.\//, '');
      const clean = joined.split('/').filter(Boolean);
      if (clean.some(p => p === '..')) return null;
      return `/api/learn/courses/${encodeURIComponent(courseId)}/assets/${clean.map(encodeURIComponent).join('/')}`;
    };

    const scoreUrl = `/api/learn/courses/${encodeURIComponent(courseId)}/assets/${score.file.split('/').map(encodeURIComponent).join('/')}`;
    const returnHash = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}?anchor=${encodeURIComponent(exerciseId)}`;
    const remediationHash = ex.remediationRef
      ? `#/learn/practice/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}/${encodeURIComponent(ex.remediationRef)}`
      : null;

    const courseSession = {
      scope,
      courseId,
      courseTitle: course.title,
      contentVersion: course.contentVersion,
      lessonId,
      lessonTitle: currentLesson.title,
      exerciseId,
      title: ex.title,
      scoreUrl,
      format: score.format,
      mode: ex.mode,
      hand: ex.hand,
      difficulty: ex.difficulty,
      speed: ex.speed,
      layout: ex.layout,
      sounds: ex.sounds,
      passRules: ex.passRules,
      returnHash,
      remediationHash,
      explanationMarkdown,
      resolveImage,
    };

    header.hidden = true;
    page.classList.add('is-practice-host');
    const playerHost = el(body, 'div', '', 'learn-player-host');
    const { mountPlayer } = await import('./page-Do55fU4S.js');
    if (disposed) return;
    const disposePlayer = await mountPlayer(playerHost, 'course', exerciseId, courseSession);
    if (disposed) {
      disposePlayer?.();
      return;
    }
    disposers.push(() => {
      disposePlayer?.();
      header.hidden = false;
      page.classList.remove('is-practice-host');
    });
  }

  async function renderRoute() {
    const { parts, query } = parseLearnHash(hash || location.hash);
    header.hidden = false;
    page.classList.remove('is-practice-host');
    try {
      if (parts[0] === 'learn' && parts[1] === 'course' && parts[2]) {
        await renderCourseDetail(parts[2]);
      } else if (parts[0] === 'learn' && parts[1] === 'lesson' && parts[2] && parts[3]) {
        await renderLesson(parts[2], parts[3], query.get('anchor'));
      } else if (parts[0] === 'learn' && parts[1] === 'practice' && parts[2] && parts[3] && parts[4]) {
        await renderPractice(parts[2], parts[3], parts[4]);
      } else {
        await renderHome();
      }
    } catch (error) {
      if (disposed) return;
      clearBody();
      const card = el(body, 'div', '', 'learn-card');
      el(card, 'h2', '加载失败');
      el(card, 'p', error.message || '无法加载学习内容', 'form-error');
      const retry = el(card, 'button', '重试', 'btn primary');
      retry.type = 'button';
      retry.onclick = () => void renderRoute();
    }
  }

  void renderRoute();

  return () => {
    disposed = true;
    activeDialog?.close();
    stopActiveDemo();
    while (disposers.length) {
      try { disposers.pop()(); } catch {}
    }
  };
}
