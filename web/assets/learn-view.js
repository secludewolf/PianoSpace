// PianoSpace learning module: learning home, course detail, safe Markdown
// lesson reader, inline score demonstration player, and interactive self-checks.
import { parseLessonMarkdown, renderLessonMarkdown } from './learn-markdown.js';
import { mountDemoBlock, stopActiveDemo } from './learn-demo.js';
import { LEARNING_ROUTES, computeRouteView, getRouteDef, shouldShowRouteBar } from './learn-routes.js';

const SCOPE_KEY = 'pianospace.learn.scope';
const ROUTE_KEY = 'pianospace.learn.route.v1';

function getSavedRoute() {
  try { return getRouteDef(localStorage.getItem(ROUTE_KEY)).id; }
  catch { return 'all-round'; }
}

function saveRoute(routeId) {
  try { localStorage.setItem(ROUTE_KEY, routeId); } catch {}
}

function installToolbarRovingFallback(bar, items) {
  if ('focusGroup' in HTMLElement.prototype || !items.length) return;
  const activeIdx = Math.max(0, items.findIndex(b => b.getAttribute('aria-pressed') === 'true'));
  items.forEach((b, i) => { b.tabIndex = i === activeIdx ? 0 : -1; });
  bar.addEventListener('focusin', ({ target }) => {
    if (items.includes(target)) items.forEach(b => { b.tabIndex = b === target ? 0 : -1; });
  });
  bar.addEventListener('keydown', event => {
    const idx = items.indexOf(document.activeElement);
    if (idx < 0) return;
    const rtl = getComputedStyle(bar).direction === 'rtl';
    let next = -1;
    if (event.key === 'ArrowRight') next = (idx + (rtl ? -1 : 1) + items.length) % items.length;
    else if (event.key === 'ArrowLeft') next = (idx + (rtl ? 1 : -1) + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    if (next < 0) return;
    event.preventDefault();
    items.forEach((b, i) => { b.tabIndex = i === next ? 0 : -1; });
    items[next].focus();
  });
}

function el(parent, tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null && text !== '') node.textContent = text;
  if (className) node.className = className;
  if (parent) parent.append(node);
  return node;
}

function noteIcon(parent, className = 'learn-tile-icon') {
  const box = el(parent, 'span', '', className);
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l12-3v12"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="15" r="3"/></svg>';
  return box;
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
  let menuSeq = 0;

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
  const libLink = el(nav, 'a', '曲库', 'learn-nav-link');
  libLink.href = '#/';
  const learnLink = el(nav, 'a', '学习', 'learn-nav-link is-active');
  learnLink.href = '#/learn';
  learnLink.setAttribute('aria-current', 'page');

  const previewBanner = el(page, 'div', '', 'learn-preview-bar');
  previewBanner.hidden = scope !== 'preview';
  const previewInner = el(previewBanner, 'div', '', 'learn-preview-bar-inner');
  el(previewInner, 'span', '当前处于作者预览空间，试练与自查记录独立保存，不污染正式学习进度。');
  const exitPreviewBtn = el(previewInner, 'button', '退出预览', 'btn learn-preview-exit');
  exitPreviewBtn.type = 'button';

  const zipInput = el(page, 'input');
  zipInput.type = 'file';
  zipInput.accept = '.zip';
  zipInput.multiple = true;
  zipInput.hidden = true;

  const body = el(page, 'main', '', 'learn-main');
  const notice = el(page, 'div', '', 'learn-notice');
  notice.setAttribute('role', 'status');

  let activeImportBtn = null;

  function syncPreviewUI() {
    previewBanner.hidden = scope !== 'preview';
  }

  function setScopeAndReload(nextScope) {
    scope = nextScope;
    setScope(scope);
    syncPreviewUI();
    notice.textContent = scope === 'preview' ? '已切换至作者预览空间（独立进度）' : '已切回正式学习空间';
    void renderRoute();
  }

  exitPreviewBtn.onclick = () => setScopeAndReload('default');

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

  async function handleZipImport(fileList) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;
    if (activeImportBtn) {
      activeImportBtn.disabled = true;
      activeImportBtn.textContent = files.length > 1 ? `导入中（0/${files.length}）…` : '导入中…';
    }
    try {
      if (files.length === 1) {
        const result = await importCourseZip(files[0]);
        if (disposed) return;
        notice.textContent = result.updated
          ? `已更新课程「${result.course.title}」至 ${result.course.contentVersion}`
          : `已导入课程「${result.course.title}」（${result.course.contentVersion}）`;
        await renderRoute();
        return;
      }
      const imported = [];
      const updated = [];
      const failures = [];
      for (const [idx, file] of files.entries()) {
        if (disposed) return;
        if (activeImportBtn) activeImportBtn.textContent = `导入中（${idx + 1}/${files.length}）…`;
        try {
          const result = await importCourseZip(file);
          if (result.updated) updated.push(result.course.title);
          else imported.push(result.course.title);
        } catch (error) {
          failures.push({ file: file.name, pointer: '', code: String(error.status || 'IMPORT_FAILED'), message: error.message });
        }
      }
      if (disposed) return;
      const summaryParts = [];
      if (imported.length) summaryParts.push(`新导入 ${imported.length} 门`);
      if (updated.length) summaryParts.push(`更新 ${updated.length} 门`);
      if (failures.length) summaryParts.push(`失败 ${failures.length} 门`);
      notice.textContent = `批量导入完成：${summaryParts.join(' · ') || '无变更'}`;
      if (imported.length || updated.length) await renderRoute();
      if (failures.length) {
        showErrorDialog('部分课程包导入失败', `共处理 ${files.length} 个 ZIP，其中 ${failures.length} 个未导入：`, failures);
      }
    } catch (error) {
      showErrorDialog('课程包校验失败', error.message, error.errors);
    } finally {
      if (!disposed && activeImportBtn) {
        activeImportBtn.disabled = false;
        activeImportBtn.textContent = '导入课程包';
      }
    }
  }

  zipInput.onchange = () => {
    const files = Array.from(zipInput.files || []);
    zipInput.value = '';
    if (files.length) void handleZipImport(files);
  };

  function anchorPopover(menu, trigger, id) {
    menu.id = id;
    menu.setAttribute('popover', 'auto');
    trigger.setAttribute('popovertarget', menu.id);
    menu.addEventListener('toggle', event => {
      if (event.newState !== 'open') return;
      const anchor = trigger.getBoundingClientRect();
      const below = window.innerHeight - anchor.bottom - 12;
      const above = anchor.top - 12;
      const flip = menu.scrollHeight > below && above > below;
      menu.style.maxHeight = Math.max(0, flip ? above : below) + 'px';
      const bounds = menu.getBoundingClientRect();
      menu.style.left = Math.max(8, anchor.right - bounds.width) + 'px';
      menu.style.top = (flip ? anchor.top - bounds.height - 4 : anchor.bottom + 4) + 'px';
    });
  }

  async function renderHome() {
    document.title = '学习 · 琴间 PianoSpace';
    clearBody();
    const loading = el(body, 'p', '正在加载课程…', 'learn-muted');
    const data = await apiJson(`courses?scope=${encodeURIComponent(scope)}`);
    if (disposed) return;
    loading.remove();

    // Title Row: H1 + Outline Import CTA + More Menu (Author Preview tucked inside)
    const titleRow = el(body, 'div', '', 'learn-home-head');
    el(titleRow, 'h1', '学习中心');
    const titleActions = el(titleRow, 'div', '', 'learn-home-actions');
    const importBtn = el(titleActions, 'button', '导入课程包', 'btn outline-primary');
    importBtn.type = 'button';
    importBtn.onclick = () => zipInput.click();
    activeImportBtn = importBtn;

    const homeMoreBtn = el(titleActions, 'button', '⋯', 'btn learn-home-more');
    homeMoreBtn.type = 'button';
    homeMoreBtn.setAttribute('aria-label', '学习中心更多选项');
    const homeMenu = el(titleActions, 'div', '', 'manage-dropdown learn-home-menu');
    anchorPopover(homeMenu, homeMoreBtn, 'learn-home-menu-' + (++menuSeq));

    const previewLabel = el(homeMenu, 'label', '', 'learn-preview-toggle learn-menu-toggle');
    const previewCheck = el(previewLabel, 'input');
    previewCheck.type = 'checkbox';
    previewCheck.checked = scope === 'preview';
    previewCheck.onchange = () => {
      homeMenu.hidePopover();
      setScopeAndReload(previewCheck.checked ? 'preview' : 'default');
    };
    previewLabel.append(document.createTextNode('作者预览空间'));
    el(homeMenu, 'p', '独立保存试练与自查记录，不污染正式进度。', 'learn-menu-hint');

    // Continue learning hero card
    if (data.state?.courseId && data.state?.lessonId) {
      const currentCourse = data.courses.find(c => c.courseId === data.state.courseId);
      if (currentCourse) {
        const pct = currentCourse.totalLessons > 0
          ? Math.round((currentCourse.completedLessons / currentCourse.totalLessons) * 100)
          : 0;
        const card = el(body, 'section', '', 'learn-card learn-continue-card');
        noteIcon(card, 'learn-tile-icon learn-tile-amber');
        const info = el(card, 'div', '', 'learn-continue-info');
        el(info, 'h2', currentCourse.title);
        el(info, 'p', `上次停留在短课 ${data.state.lessonId}${data.state.stepId ? ' · 步骤 ' + data.state.stepId : ''}`, 'learn-muted');
        const progTrack = el(info, 'div', '', 'learn-progress-track');
        const progFill = el(progTrack, 'div', '', 'learn-progress-fill');
        progFill.style.width = `${pct}%`;
        el(info, 'span', `已完成 ${currentCourse.completedLessons} / ${currentCourse.totalLessons} 课`, 'learn-meta');

        const go = el(card, 'a', '继续学习 ›', 'btn primary learn-continue-cta');
        const anchor = data.state.stepId ? `?anchor=${encodeURIComponent(data.state.stepId)}` : '';
        go.href = `#/learn/lesson/${encodeURIComponent(data.state.courseId)}/${encodeURIComponent(data.state.lessonId)}${anchor}`;
      }
    }

    // Cross-course review strip (only when any course has review items)
    const reviewCourses = data.courses.filter(c => c.reviewCount > 0);
    if (reviewCourses.length) {
      const reviewHost = el(body, 'section', '', 'learn-home-review');
      reviewHost.hidden = true;
      void Promise.all(
        reviewCourses.slice(0, 4).map(c =>
          apiJson(`courses/${encodeURIComponent(c.courseId)}?scope=${encodeURIComponent(scope)}`)
            .then(d => ({ course: c, items: d.progress?.reviewItems || [] }))
            .catch(() => ({ course: c, items: [] })),
        ),
      ).then(groups => {
        if (disposed || !reviewHost.isConnected) return;
        const flat = [];
        for (const g of groups) {
          for (const item of g.items) flat.push({ course: g.course, item });
        }
        if (!flat.length) return;
        reviewHost.hidden = false;
        el(reviewHost, 'h2', `待巩固练习（${flat.length}）`, 'learn-home-review-title');
        const strip = el(reviewHost, 'div', '', 'learn-home-review-strip');
        for (const { course, item } of flat.slice(0, 4)) {
          const pill = el(strip, 'div', '', 'learn-home-review-card');
          const info = el(pill, 'div', '', 'learn-review-info');
          el(info, 'strong', item.title);
          el(
            info,
            'span',
            `${item.type === 'self-check' ? '自查待巩固' : '建议补练'} · ${course.title}`,
            'learn-meta',
          );
          const btn = el(pill, 'a', item.type === 'self-check' ? '回看教材 ›' : '去补练 ›', 'btn outline-primary learn-review-btn');
          btn.href = `#/learn/lesson/${encodeURIComponent(course.courseId)}/${encodeURIComponent(item.lessonId)}?anchor=${encodeURIComponent(item.stepId)}`;
        }
      });
    }

    const section = el(body, 'section', '', 'learn-section');
    const sectionHead = el(section, 'div', '', 'learn-section-head');
    el(sectionHead, 'h2', '已安装课程');

    if (!data.courses.length) {
      const empty = el(section, 'div', '', 'learn-card learn-empty');
      el(empty, 'h3', '尚未安装课程包');
      el(empty, 'p', '导入符合琴间课程规范的 ZIP 课程包（支持一次多选批量导入），即可开始章节阅读、谱例试听与跟弹练习。', 'learn-muted');
      const btn = el(empty, 'button', '导入课程包（ZIP）', 'btn primary');
      btn.type = 'button';
      btn.onclick = () => zipInput.click();
      return;
    }

    let activeRouteId = getSavedRoute();
    const showRoutes = shouldShowRouteBar(data.courses);
    let routeDescEl = null;
    let routeNextHost = null;
    const routeButtons = [];

    if (showRoutes) {
      const routePanel = el(section, 'div', '', 'learn-route-panel');
      const routeBar = el(routePanel, 'div', '', 'learn-route-bar');
      routeBar.setAttribute('role', 'toolbar');
      routeBar.setAttribute('focusgroup', 'toolbar wrap');
      routeBar.setAttribute('aria-label', '学习路线选择');

      for (const routeDef of LEARNING_ROUTES) {
        const btn = el(routeBar, 'button', '', 'learn-route-chip');
        btn.type = 'button';
        btn.dataset.routeId = routeDef.id;
        btn.setAttribute('aria-pressed', String(routeDef.id === activeRouteId));
        btn.append(document.createTextNode(routeDef.label));
        if (routeDef.badge) el(btn, 'span', routeDef.badge, 'learn-route-chip-tag');
        btn.onclick = () => {
          if (activeRouteId === routeDef.id) return;
          activeRouteId = routeDef.id;
          saveRoute(activeRouteId);
          for (const b of routeButtons) {
            b.setAttribute('aria-pressed', String(b.dataset.routeId === activeRouteId));
          }
          renderCourseList();
        };
        routeButtons.push(btn);
      }
      installToolbarRovingFallback(routeBar, routeButtons);
      routeDescEl = el(routePanel, 'p', '', 'learn-muted learn-route-desc');
      routeNextHost = el(routePanel, 'div', '', 'learn-route-next-host');
    }

    const grid = el(section, 'div', '', 'learn-course-grid');

    function renderCourseList() {
      const view = computeRouteView(activeRouteId, data.courses, data.satisfiedUnits || {});
      if (routeDescEl) routeDescEl.textContent = view.route.description;
      if (routeNextHost) {
        routeNextHost.replaceChildren();
        const rec = view.nextRecommendation;
        if (rec?.kind === 'unit' || rec?.kind === 'starter') {
          const box = el(routeNextHost, 'div', '', 'learn-route-next');
          const info = el(box, 'div', '', 'learn-route-next-info');
          const labelPrefix = rec.skippedByStarter ? '启蒙已通关 · 建议直通' : '当前路线推荐下一步';
          el(info, 'span', labelPrefix, 'learn-badge learn-badge-accent');
          el(info, 'strong', `${rec.unitId ? rec.unitId + ' · ' : ''}${rec.unitTitle}`);
          el(info, 'span', `${rec.courseTitle}${rec.level ? ' · ' + rec.level : ''}`, 'learn-meta');
          const go = el(box, 'a', '进入推荐单元 ›', 'btn primary learn-route-next-cta');
          go.href = rec.targetHash;
        } else if (rec?.kind === 'completed') {
          const box = el(routeNextHost, 'div', '', 'learn-route-next is-done');
          el(box, 'span', `✓ 已完成「${rec.routeLabel}」全部已安装核心单元！`, 'learn-badge learn-badge-done');
        } else if (rec?.kind === 'missing_package') {
          const box = el(routeNextHost, 'div', '', 'learn-route-next is-missing');
          el(box, 'span', `已安装单元均已达标；「${rec.routeLabel}」下一阶段需导入课程包 ${rec.courseId}（${rec.unitId}）。`, 'learn-meta');
        }
      }

      grid.replaceChildren();
      for (const entry of view.courses) {
        const { course, trackMeta, elective, unitStates } = entry;
        const pct = course.totalLessons > 0 ? Math.round((course.completedLessons / course.totalLessons) * 100) : 0;
        const card = el(grid, 'article', '', 'learn-card learn-course-card' + (elective ? ' is-elective' : ''));

        const top = el(card, 'div', '', 'learn-course-card-top');
        noteIcon(top, 'learn-tile-icon ' + (trackMeta?.tone === 'amber' ? 'learn-tile-amber' : 'learn-tile-green'));
        const mainInfo = el(top, 'div', '', 'learn-course-card-info');
        const titleWrap = el(mainInfo, 'div', '', 'learn-course-title-wrap');
        const titleLink = el(titleWrap, 'a', course.title, 'learn-course-title');
        titleLink.href = `#/learn/course/${encodeURIComponent(course.courseId)}`;
        if (trackMeta) el(titleWrap, 'span', trackMeta.shortLabel, 'learn-badge ' + (trackMeta.tone === 'amber' ? 'learn-badge-accent' : 'learn-badge-done'));
        if (elective) el(titleWrap, 'span', '本路线选修', 'learn-badge');
        if (course.isTestCourse) el(titleWrap, 'span', '功能测试课程', 'learn-badge learn-badge-test');
        if (course.summary) {
          const summaryEl = el(mainInfo, 'p', course.summary, 'learn-muted learn-course-summary');
          summaryEl.title = course.summary;
        }

        // Overflow menu (⋯) for course info, upgrade, uninstall
        const moreBtn = el(top, 'button', '⋯', 'btn learn-card-more');
        moreBtn.type = 'button';
        moreBtn.setAttribute('aria-label', `更多操作 · ${course.title}`);
        const menu = el(top, 'div', '', 'manage-dropdown learn-course-menu');
        anchorPopover(menu, moreBtn, 'learn-course-menu-' + (++menuSeq));

        const infoBtn = el(menu, 'button', '课程信息', 'btn');
        infoBtn.type = 'button';
        infoBtn.onclick = () => {
          menu.hidePopover();
          openDialog(course.title, box => {
            el(box, 'p', course.summary || '暂无课程简介。');
            const metaBits = [`课程 ID：${course.courseId}`, `版本：v${course.contentVersion}`, `共 ${course.totalLessons} 课`];
            if (trackMeta) metaBits.push(`板块：${trackMeta.label}`);
            el(box, 'p', metaBits.join(' · '), 'learn-meta');
            const bar = el(box, 'div', '', 'manage-controls manage-dialog-actions');
            const ok = el(bar, 'button', '关闭', 'btn primary');
            ok.type = 'button';
            ok.onclick = () => box.close();
          });
        };

        const updateBtn = el(menu, 'button', '导入新版本', 'btn');
        updateBtn.type = 'button';
        updateBtn.onclick = () => {
          menu.hidePopover();
          zipInput.click();
        };

        const delBtn = el(menu, 'button', '卸载课程', 'btn learn-menu-danger');
        delBtn.type = 'button';
        delBtn.onclick = () => {
          menu.hidePopover();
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

        // Compact unit progress pills for skill-tree / leveled courses
        if (unitStates.length > 0 && (trackMeta || unitStates.some(u => u.level))) {
          const pills = el(card, 'div', '', 'learn-unit-pills');
          for (const u of unitStates) {
            const pillLesson = u.nextLessonId || u.firstLessonId;
            const pillHref = pillLesson
              ? `#/learn/lesson/${encodeURIComponent(course.courseId)}/${encodeURIComponent(pillLesson)}`
              : `#/learn/course/${encodeURIComponent(course.courseId)}`;
            const pillState = u.completed ? 'is-done' : u.satisfied ? 'is-satisfied' : (u.completedLessons > 0 ? 'is-active' : '');
            const pill = el(pills, 'a', '', 'learn-unit-pill' + (pillState ? ' ' + pillState : '') + (u.elective ? ' is-elective' : ''));
            pill.href = pillHref;
            pill.title = `${u.unitId} · ${u.title}${u.satisfied ? '（启蒙包已覆盖）' : `（${u.completedLessons}/${u.totalLessons}）`}`;
            pill.textContent = u.completed
              ? `${u.unitId} ✓`
              : u.satisfied
                ? `${u.unitId} 启蒙覆盖`
                : `${u.unitId} ${u.completedLessons}/${u.totalLessons}`;
          }
        }

        const bottom = el(card, 'div', '', 'learn-course-card-bottom');
        const progBox = el(bottom, 'div', '', 'learn-course-progress');
        const track = el(progBox, 'div', '', 'learn-progress-track');
        const fill = el(track, 'div', '', 'learn-progress-fill');
        fill.style.width = `${pct}%`;
        const stats = el(progBox, 'div', '', 'learn-course-stats');
        el(stats, 'span', `已完成 ${course.completedLessons} / ${course.totalLessons} 课`);
        el(stats, 'span', `v${course.contentVersion}`, 'learn-meta');
        if (course.reviewCount > 0) el(stats, 'span', `待巩固 ${course.reviewCount} 项`, 'learn-badge learn-badge-warn');

        const enter = el(bottom, 'a', '进入课程 ›', 'btn outline-primary');
        enter.href = `#/learn/course/${encodeURIComponent(course.courseId)}`;
      }
    }

    renderCourseList();
  }

  async function renderCourseDetail(courseId) {
    clearBody();
    const loading = el(body, 'p', '正在加载课程详情…', 'learn-muted');
    const data = await apiJson(`courses/${encodeURIComponent(courseId)}?scope=${encodeURIComponent(scope)}`);
    if (disposed) return;
    loading.remove();

    const { course, manifest, progress, unitLinks = {}, satisfiedUnits = {} } = data;
    document.title = `${course.title} · 学习 · 琴间 PianoSpace`;

    const crumb = el(body, 'nav', '', 'learn-crumb');
    crumb.setAttribute('aria-label', '页面路径');
    const back = el(crumb, 'a', '学习中心', 'learn-crumb-link');
    back.href = '#/learn';
    el(crumb, 'span', '/', 'learn-crumb-sep');
    el(crumb, 'span', course.title, 'learn-crumb-current');

    // Determine current active unit & lesson (skip units already satisfied by e.g. starter first)
    let activeUnit = null;
    let activeLesson = null;
    for (const pass of ['prefer-unsatisfied', 'any']) {
      for (const unit of manifest.units) {
        if (pass === 'prefer-unsatisfied' && satisfiedUnits[`${courseId}:${unit.unitId}`]) continue;
        for (const lesson of unit.lessons) {
          if (!progress.lessons[lesson.lessonId]?.completed) {
            activeUnit = unit;
            activeLesson = lesson;
            break;
          }
        }
        if (activeLesson) break;
      }
      if (activeLesson) break;
    }
    if (!activeLesson && manifest.units.length && manifest.units[0].lessons.length) {
      activeUnit = manifest.units[0];
      activeLesson = manifest.units[0].lessons[0];
    }

    const allDone = progress.totalLessons > 0 && progress.completedLessons >= progress.totalLessons;
    const pct = progress.totalLessons > 0 ? Math.round((progress.completedLessons / progress.totalLessons) * 100) : 0;

    // Unified top overview card
    const overview = el(body, 'section', '', 'learn-card learn-course-overview');
    const heroTitleRow = el(overview, 'div', '', 'learn-detail-title-row');
    el(heroTitleRow, 'h1', course.title, 'learn-detail-title');
    if (course.isTestCourse) el(heroTitleRow, 'span', '功能测试课程', 'learn-badge learn-badge-test');
    el(overview, 'p', course.summary || '按自己的节奏学习，也可以随时回顾之前的课程。', 'learn-detail-subtitle');
    el(overview, 'p', `${progress.totalLessons} 课 · v${course.contentVersion}`, 'learn-meta');

    if (activeUnit && activeLesson) {
      const strip = el(overview, 'div', '', 'learn-overview-strip');
      const progArea = el(strip, 'div', '', 'learn-overview-progress');
      el(progArea, 'span', `已完成 ${progress.completedLessons} / ${progress.totalLessons} 课`, 'learn-overview-count');
      const progTrack = el(progArea, 'div', '', 'learn-progress-track');
      const progFill = el(progTrack, 'div', '', 'learn-progress-fill');
      progFill.style.width = `${pct}%`;
      el(progArea, 'span', `${pct}%`, 'learn-meta');

      el(strip, 'span', activeLesson.title, 'learn-badge learn-badge-accent learn-overview-current');

      const cta = el(
        strip,
        'a',
        allDone ? '回顾课程' : (progress.completedLessons > 0 ? '继续学习' : '开始学习'),
        'btn primary learn-current-cta',
      );
      cta.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(activeLesson.lessonId)}`;
    }

    // Two-column layout: left Learning Path, right Review
    const layout = el(body, 'div', '', 'learn-detail-grid');

    const pathCol = el(layout, 'section', '', 'learn-detail-path-col');
    const pathCard = el(pathCol, 'div', '', 'learn-card learn-path-card');
    const pathHead = el(pathCard, 'div', '', 'learn-path-head');
    el(pathHead, 'h2', '学习路线', 'learn-section-heading');
    el(pathHead, 'span', '按自己的节奏学习，可直接进入任意章节。', 'learn-meta');

    for (const unit of manifest.units) {
      const unitCompleted = unit.lessons.filter(l => progress.lessons[l.lessonId]?.completed).length;
      const unitTotal = unit.lessons.length;
      const isUnitDone = unitTotal > 0 && unitCompleted >= unitTotal;
      const isUnitCurrent = !allDone && activeUnit?.unitId === unit.unitId;
      const shouldOpen = isUnitCurrent || manifest.units.length === 1 || (allDone && unit === manifest.units[0]);

      const unitDetails = el(
        pathCard,
        'details',
        '',
        'learn-path-unit' + (isUnitDone ? ' is-done' : isUnitCurrent ? ' is-current' : ''),
      );
      if (shouldOpen) unitDetails.open = true;

      const unitSummary = el(unitDetails, 'summary', '', 'learn-path-unit-head');
      const unitInfo = el(unitSummary, 'div', '', 'learn-path-unit-info');
      const unitTitleLine = el(unitInfo, 'div', '', 'learn-path-unit-title-line');
      el(unitTitleLine, 'strong', `${unit.unitId} · ${unit.title}`, 'learn-path-unit-title');
      if (unit.level) el(unitTitleLine, 'span', unit.level, 'learn-badge');
      if (!isUnitDone && satisfiedUnits[`${courseId}:${unit.unitId}`]) {
        el(unitTitleLine, 'span', '启蒙包已覆盖', 'learn-badge learn-badge-done');
      }
      el(
        unitTitleLine,
        'span',
        isUnitDone ? `${unitCompleted}/${unitTotal} 已完成` : `${unitCompleted}/${unitTotal}`,
        'learn-meta',
      );
      const preItems = unitLinks[unit.unitId]?.prerequisites || [];
      if (preItems.length) {
        const donePreCount = preItems.filter(p => p.status === 'completed' || p.status === 'satisfied').length;
        const preSummary = preItems.map(p => (p.crossCourse ? `${p.courseId}:${p.unitId}` : p.unitId)).join('、');
        el(
          unitInfo,
          'span',
          `建议先修：${preSummary}（${donePreCount}/${preItems.length} 已满足）`,
          'learn-path-unit-sub',
        );
      } else if (unit.prerequisites?.length) {
        el(unitInfo, 'span', `建议先修：${unit.prerequisites.join('、')}`, 'learn-path-unit-sub');
      }
      el(unitSummary, 'span', '⌄', 'learn-unit-chevron').setAttribute('aria-hidden', 'true');

      if (preItems.length) {
        const prereqBar = el(unitDetails, 'div', '', 'learn-unit-prereq-bar');
        el(prereqBar, 'span', '建议先修', 'learn-meta');
        const chipList = el(prereqBar, 'div', '', 'learn-prereq-list');
        for (const p of preItems) {
          const displayLabel = p.crossCourse
            ? `${p.courseTitle ? p.courseTitle + ' · ' : p.courseId + ':'}${p.unitId}`
            : `${p.unitId}${p.unitTitle && p.unitTitle !== p.unitId ? ' · ' + p.unitTitle : ''}`;
          if (p.status === 'completed') {
            const chip = el(chipList, p.targetHash ? 'a' : 'span', `✓ ${displayLabel}`, 'learn-prereq-chip is-done');
            if (p.targetHash) chip.href = p.targetHash;
          } else if (p.status === 'satisfied') {
            const chip = el(chipList, p.targetHash ? 'a' : 'span', `✓ ${displayLabel}（启蒙包已覆盖）`, 'learn-prereq-chip is-done');
            if (p.targetHash) chip.href = p.targetHash;
          } else if (p.status === 'incomplete' && p.targetHash) {
            const chip = el(chipList, 'a', `○ ${displayLabel} ›`, 'learn-prereq-chip is-pending');
            chip.href = p.targetHash;
          } else {
            el(chipList, 'span', `未安装：${p.courseId}:${p.unitId}`, 'learn-prereq-chip is-missing');
          }
        }
      }

      const lessonsList = el(unitDetails, 'div', '', 'learn-path-lessons');
      for (const lesson of unit.lessons) {
        const lp = progress.lessons[lesson.lessonId];
        const isCurrentLesson = !allDone && activeLesson?.lessonId === lesson.lessonId;
        const row = el(
          lessonsList,
          'div',
          '',
          'learn-path-lesson' + (lp?.completed ? ' is-done' : isCurrentLesson ? ' is-current' : ''),
        );
        const titleLink = el(row, 'a', lesson.title, 'learn-path-lesson-title');
        titleLink.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(lesson.lessonId)}`;

        const stateLabel = lp?.completed
          ? (lp.completionSource === 'manual' ? '已完成（手动）' : '已完成')
          : isCurrentLesson ? '进行中' : '未开始';
        el(
          row,
          'span',
          stateLabel,
          'learn-badge' + (lp?.completed ? ' learn-badge-done' : isCurrentLesson ? ' learn-badge-accent' : ''),
        );

        const enterBtn = el(
          row,
          'a',
          lp?.completed ? '回顾 ›' : '进入学习 ›',
          'btn ' + (isCurrentLesson ? 'primary' : 'outline-primary') + ' learn-lesson-go',
        );
        enterBtn.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(lesson.lessonId)}`;
      }
    }

    // Right column: Review
    const sideCol = el(layout, 'aside', '', 'learn-detail-side-col');
    const reviewCard = el(sideCol, 'section', '', 'learn-card learn-side-card');
    el(reviewCard, 'h2', '建议复习', 'learn-section-heading');
    if (progress.reviewItems.length) {
      const reviewList = el(reviewCard, 'div', '', 'learn-review-list');
      for (const item of progress.reviewItems) {
        const row = el(reviewList, 'div', '', 'learn-review-row');
        const info = el(row, 'div', '', 'learn-review-info');
        el(info, 'strong', item.title);
        el(info, 'span', item.type === 'self-check' ? '自查待巩固' : '练习待补练', 'learn-meta');
        const btn = el(row, 'a', '回看教材 ›', 'btn outline-primary learn-review-btn');
        btn.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(item.lessonId)}?anchor=${encodeURIComponent(item.stepId)}`;
      }
    } else {
      const emptyReview = el(reviewCard, 'div', '', 'learn-review-empty');
      el(emptyReview, 'strong', '暂无待巩固项');
      el(emptyReview, 'p', '按自己的节奏完成练习，有困难或待补练的曲段会自动出现在这里。', 'learn-muted');
    }
  }

  async function renderLesson(courseId, lessonId, anchor) {
    clearBody();
    const loading = el(body, 'p', '正在加载教材…', 'learn-muted');
    const data = await apiJson(`courses/${encodeURIComponent(courseId)}?scope=${encodeURIComponent(scope)}`);
    if (disposed) return;

    const { course, manifest, unitLinks = {} } = data;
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

    void apiJson('state', 'PUT', {
      scope, courseId, lessonId, stepId: anchor || null,
    }).catch(() => {});

    const shell = el(body, 'div', '', 'learn-reader-shell');

    // Left Sidebar TOC Card
    const sidebar = el(shell, 'aside', '', 'learn-sidebar');
    sidebar.setAttribute('aria-label', '课程目录');
    el(sidebar, 'h2', '课程目录', 'learn-sidebar-title');

    const sidebarLinks = new Map();
    for (const unit of manifest.units) {
      el(sidebar, 'div', `${unit.unitId} · ${unit.title}`, 'learn-sidebar-unit');
      for (const l of unit.lessons) {
        const isDone = Boolean(progress.lessons[l.lessonId]?.completed);
        const isCur = l.lessonId === lessonId;
        const a = el(sidebar, 'a', '', 'learn-sidebar-link' + (isCur ? ' is-current' : '') + (isDone ? ' is-done' : ''));
        a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(l.lessonId)}`;
        const dot = el(a, 'span', isDone ? '✓' : '', 'learn-toc-dot');
        dot.setAttribute('aria-hidden', 'true');
        a.append(document.createTextNode(l.title));
        sidebarLinks.set(l.lessonId, a);
      }
    }

    // Right Reading Card
    const article = el(shell, 'article', '', 'learn-article');

    // Integrated Top Bar inside Article (Breadcrumb + TOC toggle + Status + Manual Mark)
    const topBar = el(article, 'div', '', 'learn-lesson-topbar');
    const topLeft = el(topBar, 'div', '', 'learn-lesson-topbar-left');
    const tocToggle = el(topLeft, 'button', '课程目录', 'btn learn-toc-toggle');
    tocToggle.type = 'button';
    tocToggle.setAttribute('aria-expanded', 'false');
    tocToggle.onclick = () => {
      const open = sidebar.classList.toggle('is-open');
      tocToggle.setAttribute('aria-expanded', String(open));
    };
    const crumbNav = el(topLeft, 'nav', '', 'learn-crumb learn-article-crumb');
    crumbNav.setAttribute('aria-label', '短课路径');
    const backCourse = el(crumbNav, 'a', course.title, 'learn-crumb-link');
    backCourse.href = `#/learn/course/${encodeURIComponent(courseId)}`;
    el(crumbNav, 'span', '/', 'learn-crumb-sep');
    el(crumbNav, 'span', currentLesson.title, 'learn-crumb-current');

    const topRight = el(topBar, 'div', '', 'learn-lesson-topbar-right');
    const lessonStatusBadge = el(topRight, 'span', '', 'learn-badge');
    const manualBtnTop = el(topRight, 'button', '', 'btn learn-manual-mark-btn');
    manualBtnTop.type = 'button';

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
      if (lp?.manualCompleted) {
        manualBtnTop.textContent = '取消手动标记';
        manualBtnTop.classList.remove('outline-primary');
      } else {
        manualBtnTop.textContent = '手动标记已完成';
        manualBtnTop.classList.add('outline-primary');
      }
      manualBtnTop.hidden = Boolean(lp?.completionSource === 'auto');
      for (const [lid, linkEl] of sidebarLinks) {
        const done = Boolean(progress.lessons[lid]?.completed);
        linkEl.classList.toggle('is-done', done);
        const dot = linkEl.querySelector('.learn-toc-dot');
        if (dot) dot.textContent = done ? '✓' : '';
      }
    }

    async function toggleManualComplete() {
      const next = !progress.lessons[lessonId]?.manualCompleted;
      manualBtnTop.disabled = true;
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
        if (!disposed) manualBtnTop.disabled = false;
      }
    }
    manualBtnTop.onclick = () => void toggleManualComplete();
    updateLessonBadge();

    const preDetails = unitLinks[currentUnit.unitId]?.prerequisites || [];
    const incompletePre = preDetails.filter(p => p.status === 'incomplete' || p.status === 'not_installed');
    if (incompletePre.length) {
      const banner = el(article, 'div', '', 'learn-banner learn-banner-preview');
      const labels = incompletePre.map(p => (p.crossCourse ? `${p.courseId}:${p.unitId}` : p.unitId));
      el(banner, 'p', `前置建议：单元 ${labels.join('、')} 尚未全部完成，你仍可直接学习本课（前置任务保留实际状态）。`, 'learn-banner-text');
      const jumpList = el(banner, 'div', '', 'learn-prereq-list');
      for (const p of incompletePre) {
        if (p.targetHash) {
          const link = el(
            jumpList,
            'a',
            `前往先修：${p.courseTitle && p.crossCourse ? p.courseTitle + ' · ' : ''}${p.unitId}${p.unitTitle && p.unitTitle !== p.unitId ? ' ' + p.unitTitle : ''} ›`,
            'learn-prereq-chip is-pending',
          );
          link.href = p.targetHash;
        } else {
          el(jumpList, 'span', `尚未导入课程包：${p.courseId}（${p.unitId}）`, 'learn-prereq-chip is-missing');
        }
      }
    }

    const parsed = parseLessonMarkdown(markdown);
    const baseDir = currentLesson.file.split('/').slice(0, -1).join('/');

    // Compact in-lesson stage navigation bar for quick jumping across interleaved sections
    const stageHeadings = parsed.headings.filter(h => h.level === 2);
    if (stageHeadings.length >= 2) {
      const stageNav = el(article, 'nav', '', 'learn-stage-nav');
      stageNav.setAttribute('aria-label', '本课阶段导航');
      el(stageNav, 'span', '本课阶段', 'learn-stage-nav-label');
      const stageList = el(stageNav, 'div', '', 'learn-stage-nav-list');
      const prefersReduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (const h of stageHeadings) {
        const chip = el(stageList, 'button', h.text, 'learn-stage-chip');
        chip.type = 'button';
        chip.onclick = () => {
          const target = article.querySelector(`#${CSS.escape(h.id)}`);
          if (target) {
            target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
          }
        };
      }
    }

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

    const articleBody = el(article, 'div', '', 'learn-article-body');
    renderLessonMarkdown(articleBody, parsed, {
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
          const handLabel = { R: '右手', L: '左手', both: '双手' }[ex.hand] || ex.hand;

          const bodyWrap = el(slot, 'div', '', 'learn-exercise-body');
          const infoCol = el(bodyWrap, 'div', '', 'learn-exercise-info');
          const head = el(infoCol, 'div', '', 'learn-course-title-wrap');
          el(head, 'strong', ex.title, 'learn-exercise-title');
          const stateText = stepState?.completed ? '已达标'
            : stepState?.needsRepractice ? '内容已更新，可重新练习'
            : stepState?.latest?.outcome === 'retry' ? '建议补练'
            : stepState?.latest ? '已练习' : '未开始';
          el(head, 'span', stateText, 'learn-badge' + (stepState?.completed ? ' learn-badge-done' : stepState?.latest?.outcome === 'retry' ? ' learn-badge-warn' : ''));
          if (currentLesson.requiredSteps.includes(ex.id)) el(head, 'span', '必要步骤', 'learn-badge learn-badge-required');
          else el(head, 'span', '推荐可选', 'learn-badge learn-badge-optional');

          el(infoCol, 'p', `${ex.mode === 'wait' ? '等我弹' : '节奏跟弹'} · ${handLabel} · 默认速度 ${ex.speed}×${ex.mode === 'rhythm' ? ' · ' + (ex.difficulty === 'standard' ? '标准' : '宽松') : ''}`, 'learn-meta');
          el(infoCol, 'p', `达标要求：${formatPassRules(ex)}`, 'learn-muted');

          if (stepState?.latest?.reasons?.length) {
            el(infoCol, 'p', `最近反馈：${stepState.latest.reasons.join('；')}`, 'learn-muted');
          }

          if (ex.unsupportedCapabilities?.length) {
            el(infoCol, 'p', `当前平台暂不支持自动判定：${ex.unsupportedCapabilities.join('、')}，无法启动自动评估。`, 'form-error');
            if (ex.fallbackSelfCheckRef && currentUnit.selfChecks?.[ex.fallbackSelfCheckRef]) {
              const fbActions = el(bodyWrap, 'div', '', 'learn-exercise-cta');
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
            const actions = el(bodyWrap, 'div', '', 'learn-exercise-cta');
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
          el(left, 'strong', chk.title);
          if (currentLesson.requiredSteps.includes(chk.id)) el(left, 'span', '必要步骤', 'learn-badge learn-badge-required');
          const statusTag = el(head, 'span', '', 'learn-badge');
          el(slot, 'p', chk.prompt, 'learn-check-prompt');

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

    // Recommended cross-course next units on the last lesson of a unit
    const isLastLessonInUnit = currentUnit.lessons.at(-1)?.lessonId === lessonId;
    const nextUnitDetails = unitLinks[currentUnit.unitId]?.nextUnits || [];
    if (isLastLessonInUnit && nextUnitDetails.length) {
      const nextBox = el(article, 'section', '', 'learn-next-units');
      el(nextBox, 'h3', `学完「${currentUnit.unitId} · ${currentUnit.title}」· 推荐下一步`, 'learn-next-units-title');
      const nextGrid = el(nextBox, 'div', '', 'learn-next-units-grid');
      for (const item of nextUnitDetails) {
        if (item.targetHash) {
          const card = el(nextGrid, 'a', '', 'learn-next-unit-card' + (item.status === 'completed' ? ' is-done' : ''));
          card.href = item.targetHash;
          const topLine = el(card, 'div', '', 'learn-next-unit-top');
          el(topLine, 'strong', `${item.unitId} · ${item.unitTitle}`);
          if (item.level) el(topLine, 'span', item.level, 'learn-badge');
          const subText = [
            item.crossCourse && item.courseTitle ? item.courseTitle : null,
            item.status === 'completed' ? '已完成 · 回顾 ›' : `${item.completedLessons}/${item.totalLessons} · 前往学习 ›`,
          ].filter(Boolean).join(' · ');
          el(card, 'span', subText, 'learn-meta');
        } else {
          const card = el(nextGrid, 'div', '', 'learn-next-unit-card is-missing');
          el(card, 'strong', `${item.courseId}:${item.unitId}`);
          el(card, 'span', '尚未导入该课程包', 'learn-meta');
        }
      }
    }

    // Prev / Next lesson symmetric footer
    const idx = flatLessons.findIndex(item => item.lesson.lessonId === lessonId);
    const footerNav = el(article, 'nav', '', 'learn-lesson-footer');
    if (idx > 0) {
      const prev = flatLessons[idx - 1].lesson;
      const a = el(footerNav, 'a', `← 上一课：${prev.title}`, 'btn');
      a.href = `#/learn/lesson/${encodeURIComponent(courseId)}/${encodeURIComponent(prev.lessonId)}`;
    } else {
      el(footerNav, 'span', '');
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

    loading.remove();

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
      requiredCapabilities: Array.isArray(ex.requiredCapabilities) ? ex.requiredCapabilities : [],
      passRules: ex.passRules,
      returnHash,
      remediationHash,
    };

    header.hidden = true;
    previewBanner.hidden = true;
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
      syncPreviewUI();
      page.classList.remove('is-practice-host');
    });
  }

  async function renderRoute() {
    const { parts, query } = parseLearnHash(hash || location.hash);
    header.hidden = false;
    syncPreviewUI();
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
