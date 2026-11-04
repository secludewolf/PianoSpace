const formats = { musicxml: 'MusicXML', mxl: 'MXL', midi: 'MIDI', chordpro: 'ChordPro' };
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
  const page = element(root, 'div', '', 'library managed-library');
  const header = element(page, 'header', '', 'lib-head');
  element(header, 'h1', '琴间 PianoSpace');
  const tools = element(header, 'div', '', 'lib-actions');
  const link = (parent, label, href, css) => {
    const node = element(parent, 'a', label, css);
    node.href = href;
    return node;
  };
  function button(parent, label, fn, css = 'btn') {
    const node = element(parent, 'button', label, css);
    node.type = 'button';
    node.onclick = () => Promise.resolve().then(fn).catch(error => showError(error.message));
    return node;
  }
  link(tools, '符号表', '#/symbols', 'btn');
  button(tools, '新建和弦谱', () => editChord(null, refresh));
  const input = element(page, 'input');
  input.type = 'file';
  input.multiple = true;
  input.accept = '.xml,.musicxml,.mxl,.mid,.midi,.cho,.chopro,.chordpro,.crd';
  input.hidden = true;
  const upload = button(tools, '上传', () => input.click(), 'btn primary');
  const controls = element(page, 'div', '', 'manage-controls');
  const status = element(controls, 'span', '共享曲库');
  const search = element(page, 'input', '', 'input manage-search');
  search.type = 'search';
  search.placeholder = '搜索曲名、别名或文件名';
  search.setAttribute('aria-label', search.placeholder);
  const list = element(page, 'div', '', 'song-list');
  const selection = element(page, 'div', '', 'manage-controls');
  const footer = element(page, 'footer', '', 'lib-foot');
  link(footer, '使用帮助', '#/help');
  const notice = element(page, 'div');
  notice.setAttribute('role', 'status');
  let songs = [], folders = [], tags = [], filters = {}, hidden = false, sort = 'recent';
  let choosing = false, dragging = [], loading = false, disposed = false, readVersion = 0;
  const selected = new Set(), expanded = new Set();
  let dialog;
  function popup(title) {
    const previous = document.activeElement;
    dialog?.close();
    const box = element(page, 'dialog', '', 'manage-dialog');
    dialog = box;
    element(box, 'h2', title);
    box.setAttribute('aria-label', title);
    const feedback = element(box, 'p', '', 'form-error');
    feedback.setAttribute('role', 'alert');
    box.addEventListener('close', () => {
      box.remove();
      if (dialog === box) dialog = undefined;
      if (previous?.isConnected) previous.focus();
    }, { once: true });
    return { box, feedback, open: () => box.showModal() };
  }
  function form(title, submitLabel, build, action) {
    const { box, feedback, open } = popup(title);
    const value = build(box);
    const bar = element(box, 'div', '', 'manage-controls');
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
    status.textContent = '共享曲库 · ' + state.usage.songs + ' / ' + state.limits.songs + ' 首';
    render();
  }
  const filterActive = () => Boolean(search.value.trim() || filters.folder || filters.source || filters.format || filters.tags?.length);
  const reset = () => { selected.clear(); render(); };
  search.oninput = reset;
  button(controls, '筛选', () => form('筛选曲谱', '应用', box => ({
    folder: select(box, '文件夹', [['', '全部'], ['root', '根目录'], ...folders.map(f => [f.id, f.name])], filters.folder),
    source: select(box, '来源', [['', '全部'], ['builtin', '内置'], ['imported', '导入']], filters.source),
    format: select(box, '格式', [['', '全部'], ...Object.entries(formats)], filters.format),
    tags: checkTags(box, filters.tags),
    order: select(box, '排序', [['recent', '最近导入'], ['name', '曲名']], sort),
  }), data => {
    filters = { folder: data.folder.value, source: data.source.value, format: data.format.value, tags: checked(data.tags) };
    sort = data.order.value;
    reset();
  }));
  button(controls, '已隐藏／曲库', async () => {
    hidden = !hidden;
    selected.clear();
    await refresh();
  });
  button(controls, '新建文件夹', () => form('新建文件夹', '保存', box => field(box, '文件夹名称'), async node => {
    await json('folders', 'POST', { name: node.value });
    await refresh();
  }));
  button(controls, '选择', () => { choosing = !choosing; reset(); });
  button(controls, '管理标签', () => {
    const { box, open } = popup('管理标签');
    const add = field(box, '新标签');
    const mutate = async (path, method, data) => {
      await json(path, method, data);
      box.close();
      await refresh();
    };
    button(box, '添加标签', () => mutate('tags', 'POST', { name: add.value }));
    for (const tag of tags) {
      const name = field(box, '标签名称', tag.name);
      button(box, '保存名称', () => mutate('tags/' + tag.id, 'PATCH', { name: name.value }));
      button(box, '删除 ' + tag.name, () => form('删除标签「' + tag.name + '」？', '删除标签',
        body => element(body, 'p', '此操作会解除曲目与该标签的关联。'),
        () => mutate('tags/' + tag.id, 'DELETE')));
    }
    button(box, '关闭', () => box.close());
    open();
  });
  const summary = element(page, 'div', '', 'manage-controls');
  page.insertBefore(summary, list);
  async function batch(ids, action, details = {}) {
    const { results } = await json('songs/batch', 'POST', { ids, action, ...details });
    for (const item of results) if (item.ok) selected.delete(item.id);
    const failed = results.filter(item => !item.ok);
    const names = new Map(songs.map(song => [song.id, song.title]));
    await refresh();
    notice.textContent = '已处理 ' + (results.length - failed.length) + ' 首曲谱';
    if (failed.length) {
      const { box, open } = popup('部分曲目未处理');
      for (const item of failed) element(box, 'p', (names.get(item.id) || item.id) + ' · ' + item.error);
      button(box, '仅重试失败项', () => batch(failed.map(item => item.id), action, details));
      button(box, '关闭', () => box.close());
      open();
    }
  }
  function move(ids) {
    form('移动 ' + ids.length + ' 首曲谱', '移动', box =>
      select(box, '目标文件夹', [['', '根目录'], ...folders.map(f => [f.id, f.name])]),
    node => batch(ids, 'move', { folderId: node.value || null }));
  }
  function tagAction(ids) {
    form('编辑标签', '应用', box => ({
      action: select(box, '操作', [['addTags', '添加标签'], ['removeTags', '移除标签']], 'addTags'),
      tags: checkTags(box),
    }), value => batch(ids, value.action.value, { tagIds: checked(value.tags) }));
  }
  function edit(song) {
    form('编辑曲目信息', '保存', box => {
      const name = field(box, '显示名', song.displayName);
      field(box, '原曲名', song.originalTitle || '未标注').readOnly = true;
      field(box, '原始文件名', song.filename).readOnly = true;
      const aliases = field(box, '别名（用逗号分隔）', song.aliases.join('，'));
      return { name, aliases, tags: checkTags(box, song.tagIds) };
    }, async value => {
      const desired = checked(value.tags);
      await json(songPath(song.id), 'PATCH', { displayName: value.name.value,
        aliases: value.aliases.value.split(/[,，]/).map(s => s.trim()).filter(Boolean) });
      for (const [action, tagIds] of [
        ['addTags', desired.filter(id => !song.tagIds.includes(id))],
        ['removeTags', song.tagIds.filter(id => !desired.includes(id))],
      ]) {
        if (tagIds.length) {
          const { results } = await json('songs/batch', 'POST', { ids: [song.id], action, tagIds });
          if (!results[0].ok) throw new Error(results[0].error);
        }
      }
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
    } else element(item, 'span', '♫', 'song-icon');
    const info = element(item, 'div', '', 'song-info');
    const title = link(info, song.title, '#/play/cloud/' + encodeURIComponent(song.id), 'song-name');
    if (choosing) title.onclick = event => { event.preventDefault(); toggle(song.id); };
    if (song.originalTitle && song.originalTitle !== song.title) element(info, 'div', song.originalTitle, 'song-meta');
    element(info, 'div', [formats[song.format] || song.format, song.source === 'builtin' ? '自带' :
      new Date(song.addedAt).toLocaleDateString('zh-CN'), song.filename].join(' · '), 'song-meta');
    for (const tag of tags.filter(tag => song.tagIds.includes(tag.id))) {
      button(info, tag.name, () => { filters.tags = [...new Set([...(filters.tags || []), tag.id])]; reset(); }, 'btn manage-tag');
    }
    if (!choosing) {
      const more = button(item, '⋯', () => {
        const { box, open } = popup(song.title);
        button(box, '编辑曲目信息', () => edit(song));
        if (song.format === 'chordpro') button(box, '编辑和弦谱', () => { box.close(); editChord(song, refresh); });
        actions(box, [song.id]);
        button(box, '关闭', () => box.close());
        open();
      });
      more.setAttribute('aria-label', '更多 · ' + song.title);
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
    const arrow = button(line, (open ? '⌄　' : '›　') + folder.name + ' · ' + contents.length + ' 首', () => {
      if (open) expanded.delete(folder.id); else expanded.add(folder.id);
      render();
    });
    arrow.setAttribute('aria-expanded', String(open));
    button(line, '文件夹操作', () => {
      const { box, open } = popup(folder.name);
      button(box, '重命名', () => form('重命名文件夹', '保存', body => field(body, '文件夹名称', folder.name),
        async node => { await json('folders/' + folder.id, 'PATCH', { name: node.value }); await refresh(); }));
      button(box, '移除文件夹', () => form('移除文件夹「' + folder.name + '」？', '移除',
        body => element(body, 'p', '曲谱将移至根目录。'),
        async () => { await json('folders/' + folder.id, 'DELETE'); await refresh(); }));
      button(box, '关闭', () => box.close());
      open();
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
    const query = normalize(search.value.trim());
    const filtered = songs.filter(song =>
      (!query || [song.title, song.originalTitle, song.filename, ...song.aliases].some(value => normalize(value).includes(query))) &&
      (!filters.folder || (song.folderId || 'root') === filters.folder) &&
      (!filters.format || song.format === filters.format) &&
      (!filters.source || song.source === filters.source) &&
      (!filters.tags || filters.tags.every(id => song.tagIds.includes(id))));
    if (sort === 'name') filtered.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
    summary.replaceChildren();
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
          const query = new URLSearchParams({ filename: file.name, title: file.name.replace(/\.[^.]+$/, '') });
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
