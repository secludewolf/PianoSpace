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
  }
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
  const brand = el(header, 'div', '', 'learn-brand');
  el(brand, 'h1', '琴间 PianoSpace');
  const nav = el(brand, 'nav', '', 'learn-nav');
  nav.setAttribute('aria-label', '主导航');
  const libLink = el(nav, 'a', '曲库', 'btn learn-nav-link');
  libLink.href = '#/';
  const learnLink = el(nav, 'a', '学习', 'btn learn-nav-link is-active');
  learnLink.href = '#/learn';
  learnLink.setAttribute('aria-current', 'page');

  const headActions = el(header, 'div', '', 'learn-head-actions');
  const previewLabel = el(headActions, 'label', '', 'learn-preview-toggle');
  const previewCheck = el(previewLabel, 'input');
  previewCheck.type = 'checkbox';
  previewCheck.checked = scope === 'preview';
  previewLabel.append(document.createTextNode('作者预览空间'));

  const zipInput = el(page, 'input');
  zipInput.type = 'file';
  zipInput.accept = '.zip';
  zipInput.hidden = true;

  const importBtn = el(headActions, 'button', '导入课程包', 'btn primary');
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

      if (course.summary) el(card, 'p', course.summary, 'learn-muted');
      const stats = el(card, 'div', '', 'learn-course-stats');
      el(stats, 'span', `已完成 ${course.completedLessons} / ${course.totalLessons} 课`);
      if (course.reviewCount > 0) el(stats, 'span', `待巩固 ${course.reviewCount} 项`, 'learn-badge learn-badge-warn');

      const actions = el(card, 'div', '', 'learn-card-actions');
      const enter = el(actions, 'a', '进入课程', 'btn primary');
      enter.href = `#/learn/course/${encodeURIComponent(course.courseId)}`;
      const updateBtn = el(actions, 'button', '更新课程包', 'btn');
      updateBtn.type = 'button';
      updateBtn.onclick = () => zipInput.click();
      const del = el(actions, 'button', '卸载课程', 'btn');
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

    const crumb = el(body, 'div', '', 'learn-crumb');
    const back = el(crumb, 'a', '← 返回学习首页', 'btn');
    back.href = '#/learn';

    const hero = el(body, 'section', '', 'learn-card learn-course-hero');
    const titleRow = el(hero, 'div', '', 'learn-card-head');
    const titleWrap = el(titleRow, 'div', '', 'learn-course-title-wrap');
    el(titleWrap, 'h2', course.title);
    if (course.isTestCourse) el(titleWrap, 'span', '功能测试课程', 'learn-badge learn-badge-test');
    el(titleRow, 'span', `内容版本 ${course.contentVersion} · 已完成 ${progress.completedLessons}/${progress.totalLessons} 课`, 'learn-meta');
    if (course.summary) el(hero, 'p', course.summary, 'learn-muted');

    if (progress.reviewItems.length) {
      const review = el(body, 'section', '', 'learn-card learn-review-box');
      el(review, 'h3', `建议巩固（${progress.reviewItems.length}）`);
      const list = el(review, 'div', '', 'learn-review-list');
      for (const item of progress.reviewItems) {
        const a = el(list, 'a', `${item.title}（${item.type === 'self-check' ? '自查仍有困难' : '练习待补练'}）`, 'btn');
        a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(item.lessonId)}?anchor=${encodeURIComponent(item.stepId)}`;
      }
    }

    for (const unit of manifest.units) {
      const card = el(body, 'section', '', 'learn-card learn-unit-card');
      const uhead = el(card, 'div', '', 'learn-card-head');
      const utitle = el(uhead, 'div', '', 'learn-course-title-wrap');
      if (unit.stage) el(utitle, 'span', unit.stage, 'learn-badge');
      el(utitle, 'h3', `${unit.unitId} · ${unit.title}`);
      if (unit.prerequisites?.length) {
        el(uhead, 'span', `建议先修：${unit.prerequisites.join('、')}（可直接进入）`, 'learn-meta');
      }
      if (unit.goals?.length) {
        const ul = el(card, 'ul', '', 'learn-goal-list');
        for (const g of unit.goals) el(ul, 'li', g);
      }
      const lessonsList = el(card, 'div', '', 'learn-lesson-list');
      for (const lesson of unit.lessons) {
        const lp = progress.lessons[lesson.lessonId];
        const row = el(lessonsList, 'a', '', 'learn-lesson-row' + (lp?.completed ? ' is-done' : ''));
        row.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(lesson.lessonId)}`;
        const left = el(row, 'div', '', 'learn-lesson-row-main');
        el(left, 'strong', lesson.title);
        el(left, 'span', `${lesson.lessonId} · 必要步骤 ${lp?.completedCount ?? 0}/${lp?.requiredCount ?? 0}`, 'learn-meta');
        el(row, 'span', lp?.completed ? '已完成' : '进入学习', 'learn-badge' + (lp?.completed ? ' learn-badge-done' : ''));
      }
    }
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
    const backCourse = el(topBar, 'a', `← ${course.title}`, 'btn');
    backCourse.href = `#/learn/course/${encodeURIComponent(courseId)}`;
    const tocToggle = el(topBar, 'button', '课程目录', 'btn learn-toc-toggle');
    tocToggle.type = 'button';
    tocToggle.setAttribute('aria-expanded', 'false');
    const lessonStatusBadge = el(topBar, 'span', '', 'learn-badge');

    function updateLessonBadge() {
      const lp = progress.lessons[lessonId];
      lessonStatusBadge.textContent = lp?.completed
        ? `短课已完成（${lp.completedCount}/${lp.requiredCount}）`
        : `学习中 · 必要步骤 ${lp?.completedCount ?? 0}/${lp?.requiredCount ?? 0}`;
      lessonStatusBadge.className = 'learn-badge' + (lp?.completed ? ' learn-badge-done' : ' learn-badge-accent');
    }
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
        const a = el(sidebar, 'a', l.title, 'learn-sidebar-link' + (l.lessonId === lessonId ? ' is-current' : ''));
        a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(l.lessonId)}`;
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

    // Prev / Next lesson footer
    const idx = flatLessons.findIndex(item => item.lesson.lessonId === lessonId);
    const footerNav = el(article, 'nav', '', 'learn-lesson-footer');
    if (idx > 0) {
      const prev = flatLessons[idx - 1].lesson;
      const a = el(footerNav, 'a', `← 上一课：${prev.title}`, 'btn');
      a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(prev.lessonId)}`;
    }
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
