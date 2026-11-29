const formats = { musicxml: 'MusicXML', mxl: 'MXL', midi: 'MIDI', chordpro: 'ChordPro' };
const icons = {
  folder: 'M3 6h6l2 2h10v12H3z',
  music: 'M9 18V6l12-3v12M9 18a3 2 0 1 1-6 0 3 2 0 1 1 6 0Zm12-3a3 2 0 1 1-6 0 3 2 0 1 1 6 0Z',
  search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
  chevron: 'M9 5l7 7-7 7',
};
function icon(parent, name, css) {
  const holder = element(parent, 'span', '', css);
  holder.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', icons[name]);
  svg.append(path);
  holder.append(svg);
}
function element(parent, tag, label, className) {
  const node = document.createElement(tag);
  if (label) node.textContent = label;
  if (className) node.className = className;
  parent.append(node);
  return node;
}
async function request(path, method = 'GET', data) {
  const file = data instanceof Blob;
  const response = await fetch('/api/' + path, {
    method, headers: data === undefined ? undefined : {
      'Content-Type': file ? 'application/octet-stream' : 'application/json',
    }, body: file ? data : data === undefined ? undefined : JSON.stringify(data),
  });
  if (!response.ok) {
    const details = await response.json().catch(() => ({}));
    throw Object.assign(new Error(details.error || '操作失败'), { failedIds: details.failedIds });
  }
  return response;
}
const json = async (...args) => (await request(...args)).json();
const songPath = id => 'songs/' + encodeURIComponent(id);

export function mountLibrary(root, editChord) {
  root.replaceChildren();
  document.title = '琴间 PianoSpace';
  const shell = element(root, 'div', '', 'managed-library-shell');
  const header = element(shell, 'header', '', 'lib-head learn-head');
  const headerInner = element(header, 'div', '', 'learn-head-inner');
  const brand = element(headerInner, 'a', '', 'learn-brand');
  brand.href = '#/';
  const brandIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  brandIcon.setAttribute('viewBox', '0 0 24 24');
  brandIcon.setAttribute('width', '22');
  brandIcon.setAttribute('height', '22');
  brandIcon.setAttribute('aria-hidden', 'true');
  brandIcon.classList.add('learn-brand-icon');
  brandIcon.innerHTML = '<rect x="2" y="3" width="20" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><line x1="8.5" y1="3" x2="8.5" y2="21" stroke="currentColor" stroke-width="1.5"/><line x1="15.5" y1="3" x2="15.5" y2="21" stroke="currentColor" stroke-width="1.5"/><rect x="6.5" y="3" width="3.8" height="10.5" rx="1" fill="currentColor"/><rect x="13.7" y="3" width="3.8" height="10.5" rx="1" fill="currentColor"/>';
  brand.append(brandIcon);
  element(brand, 'span', '琴间 PianoSpace', 'learn-brand-name');

  const nav = element(headerInner, 'nav', '', 'learn-nav');
  nav.setAttribute('aria-label', '主导航');
  const link = (parent, label, href, css) => {
    const node = element(parent, 'a', label, css);
    node.href = href;
    return node;
  };
  link(nav, '学习', '#/learn', 'learn-nav-link');
  const libNav = link(nav, '曲库', '#/', 'learn-nav-link is-active');
  libNav.setAttribute('aria-current', 'page');

  const tools = element(headerInner, 'div', '', 'lib-actions');
  const page = element(shell, 'div', '', 'library managed-library');
  function button(parent, label, fn, css = 'btn') {
    const node = element(parent, 'button', label, css);
    node.type = 'button';
    node.onclick = () => Promise.resolve().then(fn).catch(error => showError(error.message));
    return node;
  }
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
  function dropdown(parent, label, build) {
    const trigger = element(parent, 'button', '⋯', 'btn manage-more');
    trigger.type = 'button';
    trigger.setAttribute('aria-label', label);
    const menu = element(parent, 'div', '', 'manage-dropdown');
    anchorPopover(menu, trigger, 'library-menu-' + list.children.length);
    build(menu);
    menu.addEventListener('click', event => {
      if (event.target.closest('button')) {
        menu.hidePopover();
        trigger.focus({ preventScroll: true });
      }
    });
  }
  link(tools, '符号表', '#/symbols', 'lib-head-btn');
  button(tools, '新建和弦谱', () => editChord(null, refresh), 'lib-head-btn');
  const input = element(page, 'input');
  input.type = 'file';
  input.multiple = true;
  input.accept = '.xml,.musicxml,.mxl,.mid,.midi,.cho,.chopro,.chordpro,.crd';
  input.hidden = true;
  const upload = button(tools, '上传', () => input.click(), 'btn primary learn-head-cta');
  const controls = element(page, 'div', '', 'manage-controls');
  const libraryInfo = element(controls, 'div', '', 'manage-library-info');
  element(libraryInfo, 'strong', '共享曲库');
  const status = element(libraryInfo, 'span');
  const toolbar = element(page, 'div', '', 'manage-toolbar');
  const searchField = element(toolbar, 'div', '', 'manage-search-field');
  icon(searchField, 'search', 'manage-search-icon');
  const search = element(searchField, 'input', '', 'input manage-search');
  search.type = 'search';
  search.placeholder = '搜索曲名、别名或文件名';
  search.setAttribute('aria-label', search.placeholder);
  const shortcuts = element(page, 'div', '', 'manage-shortcuts');
  const summary = element(page, 'div', '', 'manage-controls manage-summary');
  const list = element(page, 'div', '', 'song-list');
  const selection = element(page, 'div', '', 'manage-controls manage-selection');
  const footer = element(page, 'footer', '', 'lib-foot');
  element(footer, 'span', '将文件拖入页面即可上传');
  link(footer, '使用帮助', '#/help');
  const notice = element(page, 'div');
  notice.className = 'manage-notice';
  notice.setAttribute('role', 'status');
  let songs = [], folders = [], tags = [], filters = {}, hidden = false, sort = 'recent';
  let choosing = false, dragging = [], loading = false, disposed = false, readVersion = 0;
  const selected = new Set(), expanded = new Set();
  let dialog;
  function popup(title) {
    const previous = document.activeElement;
    dialog?.close();
    const box = element(page, 'dialog', '', 'manage-dialog');
    box.setAttribute('closedby', 'any');
    dialog = box;
    const heading = element(box, 'div', '', 'manage-dialog-head');
    element(heading, 'h2', title);
    button(heading, '×', () => box.close(), 'btn manage-close').setAttribute('aria-label', '关闭弹窗');
    box.setAttribute('aria-label', title);
    const feedback = element(box, 'p', '', 'form-error');
    feedback.setAttribute('role', 'alert');
    box.addEventListener('close', () => {
      box.remove();
      if (dialog === box) dialog = undefined;
      if (previous?.isConnected) previous.focus();
    }, { once: true });
    return { box, heading, feedback, open: () => box.showModal() };
  }
  function form(title, submitLabel, build, action) {
    const { box, feedback, open } = popup(title);
    const value = build(box);
    const bar = element(box, 'div', '', 'manage-controls manage-dialog-actions');
    const cancel = button(bar, '取消', () => box.close());
    const submit = button(bar, submitLabel, async () => {
      submit.disabled = true;
      feedback.textContent = '';
      try { await action(value); if (box.open) box.close(); }
      catch (error) { feedback.textContent = error.message; }
      finally { submit.disabled = false; }
    }, 'btn primary');
    open();
    cancel.focus();
  }
  function showError(message) {
    if (disposed) return;
    const { box, open } = popup('操作提示');
    element(box, 'p', message);
    button(box, '关闭', () => box.close());
    open();
  }
  function field(parent, label, value = '') {
    const wrapper = element(parent, 'label', label, 'field');
    const node = element(wrapper, 'input', '', 'input');
    node.value = value;
    return node;
  }
  function select(parent, label, items, current) {
    const wrapper = element(parent, 'label', label, 'field');
    const node = element(wrapper, 'select', '', 'input');
    for (const [id, name] of items) {
      const option = element(node, 'option', name);
      option.value = id;
    }
    node.value = current ?? '';
    return node;
  }
  function checkTags(parent, current = []) {
    return tags.map(tag => {
      const label = element(parent, 'label', '', 'manage-tag');
      const check = element(label, 'input');
      check.type = 'checkbox';
      check.value = tag.id;
      check.checked = current.includes(tag.id);
      label.append(tag.name);
      return check;
    });
  }
  const checked = nodes => nodes.filter(node => node.checked).map(node => node.value);
  async function refresh() {
    const version = ++readVersion;
    const state = await json('songs' + (hidden ? '?visibility=hidden' : ''));
    if (disposed || version !== readVersion) return;
    ({ songs, folders, tags } = state);
    const mb = bytes => Number((bytes / 1048576).toFixed(1));
    status.textContent = state.usage.songs + ' / ' + state.limits.songs + ' 首 · ' +
      mb(state.usage.bytes) + ' / ' + mb(state.limits.bytes) + ' MB';
    render();
  }
  const filterActive = () => Boolean(search.value.trim() || filters.folder || filters.source || filters.format || filters.tags?.length);
  const reset = () => { selected.clear(); render(); };
  search.oninput = reset;
  button(toolbar, '筛选', () => form('筛选曲谱', '应用', box => ({
    folder: select(box, '文件夹', [['', '全部'], ['root', '根目录'], ...folders.map(f => [f.id, f.name])], filters.folder),
    source: select(box, '来源', [['', '全部'], ['builtin', '内置'], ['imported', '导入']], filters.source),
    format: select(box, '格式', [['', '全部'], ...Object.entries(formats)], filters.format),
    tags: checkTags(box, filters.tags),
  }), data => {
    filters = { folder: data.folder.value, source: data.source.value, format: data.format.value, tags: checked(data.tags) };
    reset();
  }));
  const order = select(toolbar, '排序', [['recent', '最近导入'], ['name', '曲名']], sort);
  order.setAttribute('aria-label', '排序');
  order.onchange = () => { sort = order.value; reset(); };
  button(controls, '新建文件夹', () => form('新建文件夹', '保存', box => field(box, '文件夹名称'), async node => {
    await json('folders', 'POST', { name: node.value });
    await refresh();
  }));
  button(controls, '选择', () => { choosing = !choosing; reset(); });
  button(controls, '管理标签', () => {
    const { box, heading, feedback, open } = popup('管理标签');
    const addForm = element(heading, 'form', '', 'manage-tag-add');
    heading.insertBefore(addForm, heading.lastElementChild);
    const add = element(addForm, 'input', '', 'input');
    add.placeholder = '新标签';
    add.setAttribute('aria-label', '新标签');
    add.required = true;
    const submit = element(addForm, 'button', '添加', 'btn primary');
    submit.type = 'submit';
    const existing = element(box, 'div', '', 'manage-tag-options manage-tag-inventory');
    existing.setAttribute('aria-label', '现有标签');
    function renderTags() {
      existing.replaceChildren();
      for (const tag of tags) {
        const badge = element(existing, 'div', '', 'manage-tag');
        const rename = button(badge, tag.name, () => form('重命名标签', '保存',
          body => field(body, '标签名称', tag.name), async node => {
            await json('tags/' + tag.id, 'PATCH', { name: node.value });
            await refresh();
          }), 'manage-tag-name');
        rename.title = '重命名标签';
        const remove = element(badge, 'button', '×', 'manage-tag-delete');
        remove.type = 'button';
        remove.setAttribute('aria-label', '删除 ' + tag.name);
        const confirm = element(badge, 'div', '', 'manage-dropdown manage-tag-confirm');
        const question = '删除标签「' + tag.name + '」？';
        confirm.setAttribute('role', 'group');
        confirm.setAttribute('aria-label', question);
        anchorPopover(confirm, remove, 'library-tag-confirm-' + tag.id);
        element(confirm, 'strong', question);
        element(confirm, 'p', '此操作会解除曲目与该标签的关联。');
        const errorText = element(confirm, 'p', '', 'form-error');
        errorText.setAttribute('role', 'alert');
        const controls = element(confirm, 'div', '', 'manage-tag-confirm-actions');
        const cancel = button(controls, '取消', () => {
          confirm.hidePopover();
          remove.focus();
        });
        cancel.autofocus = true;
        const apply = button(controls, '删除标签', async () => {
          apply.disabled = true;
          errorText.textContent = '';
          try {
            await json('tags/' + tag.id, 'DELETE');
            filters.tags = filters.tags?.filter(id => id !== tag.id);
            await refresh();
            renderTags();
            add.focus();
          } catch (error) {
            errorText.textContent = error.message;
          } finally {
            apply.disabled = false;
          }
        }, 'btn primary');
      }
      if (!tags.length) element(existing, 'span', '暂无标签', 'song-meta');
    }
    addForm.onsubmit = async event => {
      event.preventDefault();
      submit.disabled = true;
      feedback.textContent = '';
      try {
        await json('tags', 'POST', { name: add.value });
        add.value = '';
        await refresh();
        renderTags();
        add.focus();
      } catch (error) {
        feedback.textContent = error.message;
      } finally {
        submit.disabled = false;
      }
    };
    renderTags();
    open();
  });
  async function batch(ids, action, details = {}) {
    const { results } = await json('songs/batch', 'POST', { ids, action, ...details });
    const byId = new Map(songs.map(song => [song.id, song]));
    for (const item of results) if (item.ok) {
      selected.delete(item.id);
      if (action === 'delete' && byId.get(item.id)?.builtinKey) {
        try { localStorage.setItem('pianospace.builtin.deleted:' + byId.get(item.id).builtinKey, '1'); } catch {}
      }
    }
    const failed = results.filter(item => !item.ok);
    const names = new Map(songs.map(song => [song.id, song.title]));
    await refresh();
    notice.textContent = '已处理 ' + (results.length - failed.length) + ' 首曲谱';
    if (failed.length) {
      const { box, open } = popup('部分曲目未处理');
      for (const item of failed) element(box, 'p', (names.get(item.id) || item.id) + ' · ' + item.error);
      button(box, '仅重试失败项', () => { box.close(); return batch(failed.map(item => item.id), action, details); });
      button(box, '关闭', () => box.close());
      open();
    }
  }
  function move(ids) {
    form('移动 ' + ids.length + ' 首曲谱', '移动', box =>
      select(box, '目标文件夹', [['', '根目录'], ...folders.map(f => [f.id, f.name])]),
    node => batch(ids, 'move', { folderId: node.value || null }));
  }
  function tagPicker(parent, ids) {
    const current = songs.filter(song => ids.includes(song.id));
    const initial = new Map(tags.map(tag => {
      const count = current.filter(song => song.tagIds.includes(tag.id)).length;
      return [tag.id, count === 0 ? 'none' : count === current.length ? 'all' : 'some'];
    }));
    const desired = new Map(initial);
    const sections = ['候选区', '保留区'].map(title => {
      const group = element(parent, 'fieldset', '', 'manage-tag-fields');
      element(group, 'legend', title);
      return element(group, 'div', '', 'manage-tag-options');
    });
    if (ids.length > 1) element(parent, 'p', '标有「部分曲目」的标签会保留原有归属。移出后再加入，会添加到全部所选曲目。', 'song-meta');
    function renderTags(focusId) {
      for (const section of sections) section.replaceChildren();
      for (const tag of tags) {
        const state = desired.get(tag.id);
        const candidate = state === 'none';
        const label = tag.name + (state === 'some' ? ' · 部分曲目' : '');
        const node = button(sections[candidate ? 0 : 1], label, () => {
          desired.set(tag.id, candidate ? 'all' : 'none');
          renderTags(tag.id);
        }, 'btn manage-tag');
        node.setAttribute('aria-label', (candidate ? '添加 ' : '移除 ') + label);
        if (focusId === tag.id) node.focus();
      }
      for (const section of sections) {
        if (!section.children.length) element(section, 'span', '暂无标签', 'song-meta');
      }
    }
    renderTags();
    return { initial, desired };
  }
  async function saveTags(ids, { initial, desired }) {
    const failures = [];
    for (const [state, action] of [['all', 'addTags'], ['none', 'removeTags']]) {
      const tagIds = [...desired.keys()].filter(id => desired.get(id) === state && initial.get(id) !== state);
      if (!tagIds.length) continue;
      const { results } = await json('songs/batch', 'POST', { ids, action, tagIds });
      for (const item of results.filter(item => !item.ok)) {
        failures.push((songs.find(song => song.id === item.id)?.title || item.id) + ' · ' + item.error);
      }
    }
    if (failures.length) throw new Error(failures.join('；'));
  }
  function tagAction(ids) {
    form('编辑标签', '应用', box => tagPicker(box, ids), async value => {
      await saveTags(ids, value);
      await refresh();
      notice.textContent = '已处理 ' + ids.length + ' 首曲谱';
    });
  }
  function edit(song) {
    form('编辑曲目信息', '保存', box => {
      const name = field(box, '显示名', song.displayName);
      field(box, '原曲名', song.originalTitle || '未标注').readOnly = true;
      const aliases = field(box, '别名（用逗号分隔）', song.aliases.join('，'));
      const group = element(box, 'fieldset', '', 'manage-tag-fields');
      element(group, 'legend', '标签');
      const picker = tagPicker(group, [song.id]);
      const newTag = field(group, '添加标签');
      field(box, '原始文件名', song.filename).readOnly = true;
      return { name, aliases, picker, newTag };
    }, async value => {
      const tagName = value.newTag.value.trim();
      if (tagName) {
        const existing = tags.find(tag => normalize(tag.name) === normalize(tagName));
        const tag = existing || await json('tags', 'POST', { name: tagName });
        value.picker.desired.set(tag.id, 'all');
        if (!existing) tags.push(tag);
      }
      await json(songPath(song.id), 'PATCH', { displayName: value.name.value,
        aliases: value.aliases.value.split(/[,，]/).map(s => s.trim()).filter(Boolean) });
      await saveTags([song.id], value.picker);
      await refresh();
    });
  }
  async function download(ids) {
    const multi = ids.length > 1;
    let response;
    try {
      response = multi ? await request('songs/export', 'POST', { ids })
        : await request(songPath(ids[0]) + '/download');
    } catch (error) {
      if (!error.failedIds?.length) throw error;
      const { box, open } = popup('导出失败');
      for (const id of error.failedIds) {
        element(box, 'p', (songs.find(song => song.id === id)?.filename || id) + ' · ' + error.message);
      }
      button(box, '返回选择', () => box.close());
      open();
      return;
    }
    const encoded = response.headers.get('content-disposition')?.split("filename*=UTF-8''")[1];
    const url = URL.createObjectURL(await response.blob());
    const a = link(page, '', url);
    a.download = encoded ? decodeURIComponent(encoded) : 'PianoSpace-scores.zip';
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function actions(parent, ids) {
    button(parent, '移动到…', () => move(ids));
    button(parent, '打标签', () => tagAction(ids));
    button(parent, '导出', () => download(ids));
    button(parent, hidden ? '恢复' : '隐藏', () => batch(ids, hidden ? 'restore' : 'hide'));
    button(parent, '永久删除', () => form('永久删除 ' + ids.length + ' 首曲谱？', '永久删除',
      box => element(box, 'p', '删除后可重新导入此前导出的文件。'), () => batch(ids, 'delete')));
  }
  function row(song, child = false) {
    const item = element(list, 'div', '', 'song manage-song' + (child ? ' manage-child' : ''));
    const picked = selected.has(song.id);
    if (choosing) {
      const check = element(item, 'input');
      check.type = 'checkbox';
      check.checked = picked;
      check.setAttribute('aria-label', '选择 ' + song.title);
      check.onchange = () => toggle(song.id);
    } else icon(item, 'music', 'song-icon');
    const info = element(item, 'div', '', 'song-info');
    const titleLine = element(info, 'div', '', 'manage-title');
    const title = link(titleLine, song.title, '#/play/cloud/' + encodeURIComponent(song.id), 'song-name');
    if (choosing) item.onclick = event => {
      if (event.target.closest('input,button')) return;
      event.preventDefault();
      toggle(song.id);
    };
    if (picked) item.classList.add('is-selected');
    if (song.originalTitle && song.originalTitle !== song.title) element(info, 'div', song.originalTitle, 'song-original');
    element(info, 'div', [formats[song.format] || song.format, song.source === 'builtin' ? '自带' :
      new Date(song.addedAt).toLocaleDateString('zh-CN'), song.filename].join(' · '), 'song-meta');
    for (const tag of tags.filter(tag => song.tagIds.includes(tag.id))) {
      button(titleLine, tag.name, () => { filters.tags = [...new Set([...(filters.tags || []), tag.id])]; reset(); }, 'btn manage-tag');
    }
    if (!choosing) {
      dropdown(item, '更多 · ' + song.title, box => {
        button(box, '编辑曲目信息', () => edit(song));
        if (song.format === 'chordpro') button(box, '编辑和弦谱', () => editChord(song, refresh));
        actions(box, [song.id]);
      });
    }
    item.draggable = true;
    item.ondragstart = event => {
      dragging = picked ? [...selected] : [song.id];
      event.dataTransfer.setData('application/x-pianospace-songs', 'move');
      event.dataTransfer.effectAllowed = 'move';
    };
    item.ondragend = () => { dragging = []; page.querySelectorAll('.drop-target').forEach(n => n.classList.remove('drop-target')); };
  }
  function toggle(id) {
    if (selected.has(id)) selected.delete(id); else selected.add(id);
    render();
  }
  function directory(folder, contents) {
    const open = expanded.has(folder.id);
    const line = element(list, 'div', '', 'folder-head manage-folder');
    const arrow = button(line, '', () => {
      if (open) expanded.delete(folder.id); else expanded.add(folder.id);
      render();
    }, 'manage-folder-toggle');
    icon(arrow, 'chevron', 'manage-chevron');
    icon(arrow, 'folder', 'manage-folder-icon');
    const info = element(arrow, 'span', '', 'manage-folder-info');
    element(info, 'strong', folder.name);
    element(info, 'span', contents.length + ' 首' +
      (contents.length && contents.every(song => song.source === 'builtin') ? ' · 自带' : ''), 'song-meta');
    arrow.setAttribute('aria-expanded', String(open));
    dropdown(line, '文件夹操作', box => {
      button(box, '重命名', () => form('重命名文件夹', '保存', body => field(body, '文件夹名称', folder.name),
        async node => { await json('folders/' + folder.id, 'PATCH', { name: node.value }); await refresh(); }));
      button(box, '移除文件夹', () => form('移除文件夹「' + folder.name + '」？', '移除',
        body => element(body, 'p', '曲谱将移至根目录。'),
        async () => { await json('folders/' + folder.id, 'DELETE'); await refresh(); }));
    });
    line.ondragover = event => {
      if (!dragging.length) return;
      event.preventDefault();
      line.classList.add('drop-target');
    };
    line.ondragleave = event => { if (!line.contains(event.relatedTarget)) line.classList.remove('drop-target'); };
    line.ondrop = event => {
      if (!dragging.length || !event.dataTransfer.types.includes('application/x-pianospace-songs')) return;
      event.preventDefault();
      const ids = dragging;
      dragging = [];
      line.classList.remove('drop-target');
      batch(ids, 'move', { folderId: folder.id }).catch(error => showError(error.message));
    };
    if (open) for (const song of contents) row(song, true);
  }
  const normalize = value => (value || '').normalize('NFKC').toLowerCase();
  function render() {
    shortcuts.replaceChildren();
    const chip = (label, active, action) => {
      const node = button(shortcuts, label, action, 'btn manage-chip');
      node.setAttribute('aria-pressed', String(active));
    };
    const visibility = async value => {
      hidden = value;
      filters = {};
      search.value = '';
      selected.clear();
      await refresh();
    };
    chip('全部', !hidden && !filterActive(), () => visibility(false));
    for (const tag of tags.slice(0, 4)) {
      const active = filters.tags?.includes(tag.id);
      chip(tag.name, Boolean(active), () => {
        filters.tags = active ? filters.tags.filter(id => id !== tag.id) : [...(filters.tags || []), tag.id];
        reset();
      });
    }
    chip('已隐藏', hidden, () => visibility(!hidden));
    const query = normalize(search.value.trim());
    const filtered = songs.filter(song =>
      (!query || [song.title, song.originalTitle, song.filename, ...song.aliases].some(value => normalize(value).includes(query))) &&
      (!filters.folder || (song.folderId || 'root') === filters.folder) &&
      (!filters.format || song.format === filters.format) &&
      (!filters.source || song.source === filters.source) &&
      (!filters.tags || filters.tags.every(id => song.tagIds.includes(id))));
    if (sort === 'name') filtered.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
    summary.replaceChildren();
    summary.hidden = !filterActive() && !hidden;
    element(summary, 'span', (hidden ? '已隐藏 · ' : '') + filtered.length + ' 首');
    for (const label of [filters.folder && (folders.find(f => f.id === filters.folder)?.name || '根目录'),
      filters.source && (filters.source === 'builtin' ? '内置' : '导入'), formats[filters.format],
      ...tags.filter(tag => filters.tags?.includes(tag.id)).map(tag => tag.name)].filter(Boolean)) {
      element(summary, 'span', label, 'manage-tag');
    }
    if (filterActive()) button(summary, '清除条件', () => { filters = {}; search.value = ''; reset(); });
    list.replaceChildren();
    if (!filterActive() && !hidden) {
      for (const folder of folders) directory(folder, filtered.filter(song => song.folderId === folder.id));
      for (const song of filtered.filter(song => !song.folderId)) row(song);
    } else {
      for (const song of filtered) row(song);
    }
    if (!list.children.length) element(list, 'p', '没有找到曲谱', 'empty');
    selection.replaceChildren();
    if (choosing) {
      element(selection, 'span', '已选 ' + selected.size + ' 首');
      if (selected.size) actions(selection, [...selected]);
      button(selection, '取消选择', () => { choosing = false; reset(); });
    }
  }
  async function uploadFiles(files) {
    if (loading || !files.length) return;
    loading = true;
    upload.disabled = true;
    upload.textContent = '上传中…';
    const failed = [];
    try {
      for (const file of files) {
        try {
          const query = new URLSearchParams({ filename: file.name, title: (file.name.replace(/\.[^.]+$/, '') || file.name).slice(0, 200) });
          await request('songs?' + query, 'POST', file);
        } catch (error) { failed.push({ file, error: error.message }); }
      }
      await refresh();
      notice.textContent = '已上传 ' + (files.length - failed.length) + ' 首曲谱';
      if (failed.length && !disposed) {
        const { box, open } = popup('部分文件上传失败');
        element(box, 'p', notice.textContent);
        for (const item of failed) {
          element(box, 'p', item.file.name + ' · ' + item.error);
          const replacement = element(box, 'input');
          replacement.type = 'file';
          replacement.accept = input.accept;
          replacement.hidden = true;
          replacement.onchange = () => {
            const file = replacement.files[0];
            if (!file) return;
            box.close();
            uploadFiles([file]).catch(error => showError(error.message));
          };
          button(box, '更换文件 ' + item.file.name, () => replacement.click());
          button(box, '重试 ' + item.file.name, () => { box.close(); return uploadFiles([item.file]); });
        }
        button(box, '关闭', () => box.close());
        open();
      }
    } finally {
      loading = false;
      upload.disabled = false;
      upload.textContent = '上传';
    }
  }
  input.onchange = () => {
    const files = [...input.files];
    input.value = '';
    uploadFiles(files).catch(error => showError(error.message));
  };
  const fileDrag = event => event.dataTransfer?.types.includes('Files');
  const dragOver = event => { if (fileDrag(event)) event.preventDefault(); };
  const drop = event => {
    if (!fileDrag(event)) return;
    event.preventDefault();
    uploadFiles([...event.dataTransfer.files]).catch(error => showError(error.message));
  };
  window.addEventListener('dragover', dragOver);
  window.addEventListener('drop', drop);
  refresh().catch(error => showError(error.message));
  return () => {
    disposed = true;
    dialog?.close();
    window.removeEventListener('dragover', dragOver);
    window.removeEventListener('drop', drop);
  };
}
