import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { unzipSync } from 'fflate';

const dir = mkdtempSync(path.join(tmpdir(), 'pianospace-library-ui-'));
const lan = process.env.PIANO_VERIFY_LAN;
const service = spawn(process.execPath, ['server/app.mjs'], {
  env: { ...process.env, PIANO_DATA_DIR: dir, PIANO_HOST: lan ? '0.0.0.0' : '127.0.0.1', PIANO_PORT: '0' },
});
let browser;
try {
  const output = await Promise.race([
    once(service.stdout, 'data').then(([bytes]) => bytes.toString()),
    once(service, 'exit').then(([code]) => { throw Error('测试服务退出 ' + code); }),
  ]);
  const port = output.match(/http:\/\/[\d.]+:(\d+)/)?.[1];
  const base = port && 'http://127.0.0.1:' + port;
  assert.ok(base && !base.endsWith(':0'), output);
  browser = await chromium.launch({ channel: 'chrome' });
  const p = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await p.addInitScript(() => {
    window.pianoSampleStarts = 0;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer) window.pianoSampleStarts++;
      return start.apply(this, args);
    };
  });
  const original = readFileSync('test/fixtures/simple.musicxml');
  await p.goto(base);
  await p.getByRole('button', { name: /哈农.*1 首/ }).waitFor();
  await p.locator('.manage-folder').evaluate((row, source) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([source], '同名.musicxml'));
    transfer.items.add(new File(['invalid'], 'notes.txt'));
    row.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }));
  }, original.toString());
  await p.getByRole('dialog', { name: '部分文件上传失败' }).getByText(/notes.txt.*不支持/).waitFor();
  await p.locator('dialog input[type=file]').setInputFiles({
    name: '同名.musicxml', mimeType: 'application/octet-stream', buffer: original,
  });
  await p.getByRole('link', { name: '同名', exact: true }).last().waitFor();
  await p.waitForFunction(() => document.querySelectorAll('.manage-song').length === 2);
  const items = (await (await fetch(base + '/api/songs')).json()).songs.filter(s => s.source === 'imported');
  assert.equal(items.length, 2);
  assert.ok(items.every(s => s.folderId === null));
  await p.getByRole('button', { name: '选择', exact: true }).click();
  for (const check of await p.getByRole('checkbox', { name: '选择 同名' }).all()) await check.check();
  const saved = p.waitForEvent('download');
  await p.getByRole('button', { name: '导出', exact: true }).click();
  const file = await saved;
  assert.equal(file.suggestedFilename(), 'PianoSpace-scores.zip');
  const entries = unzipSync(readFileSync(await file.path()));
  assert.deepEqual(Object.keys(entries), ['同名.musicxml', '同名 (2).musicxml']);
  for (const bytes of Object.values(entries)) assert.deepEqual(Buffer.from(bytes), original);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('A01: 混合拖入、失败项更换、根目录和无重复通过。A04: 同名 ZIP 及字节一致通过。');
  const other = await browser.newPage();
  await other.goto(lan ? 'http://' + lan + ':' + port : base);
  await other.getByRole('link', { name: '同名', exact: true }).first().waitFor();
  const click = (label, scope = p) => scope.getByRole('button', { name: label, exact: true }).click();
  await click('取消选择');
  await click('管理标签');
  await p.getByLabel('新标签').fill('练习中');
  await click('添加');
  await p.getByRole('button', { name: '删除 练习中' }).waitFor();
  await p.getByLabel('新标签').fill('动漫');
  await click('添加');
  await p.getByRole('button', { name: '删除 动漫' }).waitFor();
  await p.getByLabel('新标签').fill('临时标签');
  await p.getByLabel('新标签').press('Enter');
  await click('删除 临时标签');
  const tagManager = p.getByRole('dialog', { name: '管理标签' });
  const tagConfirm = tagManager.locator('.manage-tag-confirm:popover-open');
  await tagConfirm.getByText('删除标签「临时标签」？').waitFor();
  await click('取消', tagConfirm);
  await tagConfirm.waitFor({ state: 'hidden' });
  await click('删除 临时标签');
  await click('删除标签');
  await p.getByRole('button', { name: '删除 临时标签' }).waitFor({ state: 'hidden' });
  assert.ok(await tagManager.isVisible());
  assert.ok(!(await (await fetch(base + '/api/songs')).json()).tags.some(tag => tag.name === '临时标签'));
  await p.mouse.click(5, 5);
  await tagManager.waitFor({ state: 'hidden' });
  await click('选择');
  await p.getByRole('checkbox', { name: '选择 同名' }).first().check();
  await click('打标签');
  const tagEditor = p.getByRole('dialog', { name: '编辑标签' });
  await click('添加 练习中', tagEditor);
  await click('添加 动漫', tagEditor);
  await click('应用');
  await p.getByText('已处理 1 首曲谱', { exact: true }).waitFor();
  await p.getByRole('checkbox', { name: '选择 同名' }).last().check();
  await click('打标签');
  await click('移除 动漫 · 部分曲目', tagEditor);
  await click('应用', tagEditor);
  await tagEditor.waitFor({ state: 'hidden' });
  const tagState = await (await fetch(base + '/api/songs')).json();
  const animeTag = tagState.tags.find(tag => tag.name === '动漫').id;
  const practiceTag = tagState.tags.find(tag => tag.name === '练习中').id;
  assert.equal(tagState.songs.filter(song => song.tagIds.includes(animeTag)).length, 0);
  assert.equal(tagState.songs.filter(song => song.tagIds.includes(practiceTag)).length, 1);
  await p.getByRole('checkbox', { name: '选择 同名' }).last().uncheck();
  await click('打标签');
  await click('添加 动漫', tagEditor);
  await click('应用', tagEditor);
  await tagEditor.waitFor({ state: 'hidden' });
  const untagged = (await (await fetch(base + '/api/songs')).json()).songs
    .find(song => song.source === 'imported' && !song.tagIds.length);
  const allTags = (await (await fetch(base + '/api/songs')).json()).tags;
  const comparisonFolder = await (await fetch(base + '/api/folders', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: '对照目录' }),
  })).json();
  await fetch(base + '/api/songs/move', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: [untagged.id], folderId: comparisonFolder.id }),
  });
  await fetch(base + '/api/songs/batch', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: [untagged.id], action: 'addTags',
      tagIds: [allTags.find(tag => tag.name === '动漫').id] }),
  });
  await p.reload();
  await p.getByRole('link', { name: '同名', exact: true }).first().waitFor();
  await click('选择');
  await click('筛选');
  const filters = p.getByRole('dialog', { name: '筛选曲谱' });
  await filters.getByLabel('来源').selectOption('imported');
  await filters.getByLabel('格式').selectOption('musicxml');
  await filters.getByRole('checkbox', { name: '练习中' }).check();
  await filters.getByRole('checkbox', { name: '动漫' }).check();
  await click('应用', filters);
  await filters.waitFor({ state: 'hidden' });
  assert.equal(await p.getByRole('link', { name: '同名', exact: true }).count(), 1);
  await p.getByRole('checkbox', { name: '选择 同名' }).check();
  await click('移动到…');
  const folder = (await (await fetch(base + '/api/songs')).json()).folders[0];
  await p.getByLabel('目标文件夹').selectOption(folder.id);
  await click('移动');
  await p.getByRole('dialog').waitFor({ state: 'hidden' });
  await other.reload();
  await other.getByRole('button', { name: /哈农.*2 首/ }).click();
  await other.locator('.manage-child').getByRole('button', { name: '练习中' }).waitFor();
  await p.getByRole('checkbox', { name: '选择 同名' }).check();
  await click('隐藏');
  await p.getByText('没有找到曲谱').waitFor();
  await other.reload();
  await other.getByRole('button', { name: /哈农.*1 首/ }).waitFor();
  await click('已隐藏', other);
  await other.getByRole('link', { name: '同名', exact: true }).waitFor();
  const visible = (await (await fetch(base + '/api/songs')).json()).songs
    .find(item => item.source === 'imported');
  assert.ok(visible);
  const response = await fetch(base + '/api/songs/batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: [visible.id, 'missing-song'], action: 'hide' }),
  });
  assert.equal(response.status, 200);
  const { results } = await response.json();
  assert.deepEqual(results.map(item => [item.id, item.ok]), [[visible.id, true], ['missing-song', false]]);
  assert.equal(results[1].code, 'NOT_FOUND');
  console.log('批量接口：有效曲目与失效 ID 混合时，逐项返回结果。');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('组合筛选、390px 标签与移动操作、两个独立浏览器刷新后的标签和隐藏一致性通过。');
  const legacyUrl = base + '/#/play/builtin/hanon-01';
  await p.goto(legacyUrl);
  const layout = p.getByRole('button', { name: '三段同屏', exact: true });
  await layout.waitFor();
  await p.evaluate(() => {
    for (let i = 0; i < 4; i++) document.querySelector('.tip-next')?.click();
  });
  await layout.click();
  await p.locator('.player[data-waterfall=combined]').waitFor();
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.reload();
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  const playSamples = async () => {
    await p.getByRole('button', { name: '播放', exact: true }).click();
    await p.waitForFunction(() => window.pianoSampleStarts > 0, null, { timeout: 20000 });
    await p.getByRole('button', { name: '暂停', exact: true }).click();
  };
  await playSamples();
  await p.context().setOffline(true);
  await p.reload();
  await p.locator('.player[data-waterfall=combined]').waitFor();
  await playSamples();
  await p.context().setOffline(false);
  console.log('旧内置谱链接离线重载后，缓存音色启动原生音频采样并可暂停。');
  await p.goto(base + '/#/');
  await p.getByRole('button', { name: /哈农.*1 首/ }).click();
  await p.getByRole('link', { name: '哈农 第 1 条', exact: true }).click();
  await p.locator('.player[data-waterfall=combined]').waitFor();
  const download = p.waitForEvent('download');
  await p.goto(base + '/#/');
  await p.getByRole('button', { name: /哈农.*1 首/ }).click();
  await click('更多 · 哈农 第 1 条');
  const menu = p.locator('.manage-dropdown:popover-open');
  await menu.getByRole('button', { name: '导出' }).waitFor();
  assert.equal(await p.getByRole('dialog').count(), 0);
  await p.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  await click('更多 · 哈农 第 1 条');
  await click('导出');
  assert.deepEqual(readFileSync(await (await download).path()), readFileSync('web/builtin/hanon-01.musicxml'));
  await click('更多 · 哈农 第 1 条');
  await click('永久删除');
  await click('永久删除', p.getByRole('dialog', { name: '永久删除 1 首曲谱？' }));
  await p.getByRole('dialog').waitFor({ state: 'hidden' });
  await p.goto(legacyUrl);
  await p.getByText('曲谱已删除', { exact: true }).waitFor();
  await p.context().setOffline(true);
  await p.reload();
  await p.getByText('无法连接服务器', { exact: true }).waitFor();
  await p.context().setOffline(false);
  console.log('A08: 浏览器新旧内置谱入口共享布局偏好，删除后旧链接显示已删除。内置谱导出字节一致。');
  const post = (route, data) => fetch(base + '/api/' + route, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  const ids = items.map(item => item.id);
  await post('songs/batch', { ids, action: 'restore' });
  await post('songs/batch', { ids, action: 'move', folderId: null });
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await desktop.goto(base);
  await desktop.getByRole('link', { name: '同名', exact: true }).first().waitFor();
  await click('选择', desktop);
  for (const check of await desktop.getByRole('checkbox', { name: '选择 同名' }).all()) await check.check();
  await desktop.locator('.manage-song').first().dragTo(desktop.locator('.manage-folder').filter({ hasText: '哈农' }));
  await desktop.getByRole('button', { name: /哈农.*2 首/ }).click();
  const children = desktop.locator('.manage-child');
  assert.equal(await children.count(), 2);
  for (const check of await children.getByRole('checkbox').all()) await check.check();
  await fetch(base + '/api/songs/' + ids[0], { method: 'DELETE' });
  const payloads = [];
  desktop.on('request', request => {
    if (request.url().endsWith('/api/songs/batch')) payloads.push(request.postDataJSON());
  });
  await click('隐藏', desktop);
  await desktop.getByRole('dialog', { name: '部分曲目未处理' }).waitFor();
  await Promise.all([
    desktop.waitForResponse(response => response.url().endsWith('/api/songs/batch')),
    click('仅重试失败项', desktop),
  ]);
  assert.deepEqual(payloads.map(data => data.ids.length), [2, 1]);
  assert.deepEqual(payloads[1].ids, [ids[0]]);
  console.log('桌面多选拖动和批量失败仅重试失效曲目通过。' + (lan ? '第二个浏览器通过网卡地址读取共享状态。' : ''));
  await desktop.goto(base + '/#/help');
  await desktop.goto(base + '/#/');
  const namedScore = Buffer.from(original.toString().replace('双手测试曲', 'Gate of Steiner'));
  await desktop.locator('.managed-library input[type=file]').setInputFiles({
    name: 'fingerings.musicxml', mimeType: 'application/octet-stream', buffer: namedScore,
  });
  await click('更多 · fingerings', desktop);
  await click('编辑曲目信息', desktop);
  await desktop.getByLabel('显示名', { exact: true }).fill('命运石之门主题曲');
  await desktop.getByLabel('别名（用逗号分隔）').fill('石头门');
  const editDialog = desktop.getByRole('dialog', { name: '编辑曲目信息' });
  assert.equal(await editDialog.getByLabel('原曲名').getAttribute('readonly'), '');
  assert.equal(await editDialog.getByLabel('原始文件名').inputValue(), 'fingerings.musicxml');
  await editDialog.getByLabel('添加标签').fill('专题');
  await click('保存', desktop);
  const namedLink = desktop.getByRole('link', { name: '命运石之门主题曲', exact: true });
  await namedLink.waitFor();
  const shortcut = desktop.locator('.manage-shortcuts').getByRole('button', { name: '专题' });
  await shortcut.click();
  await namedLink.waitFor();
  assert.equal(await shortcut.getAttribute('aria-pressed'), 'true');
  assert.equal(await desktop.locator('.manage-song').count(), 1);
  await click('全部', desktop);
  const sort = desktop.getByLabel('排序', { exact: true });
  await sort.selectOption('name');
  assert.equal(await sort.inputValue(), 'name');
  console.log('新版曲库：编辑弹窗新增标签、快捷筛选及列表上方排序通过。');
  for (const query of ['命运石之门', 'gate OF steiner', '石头门', 'fingerings.musicxml']) {
    await desktop.getByRole('searchbox').fill(query);
    await namedLink.waitFor();
    assert.equal(await desktop.locator('.manage-song').count(), 1);
  }
  await click('更多 · 命运石之门主题曲', desktop);
  const scoreDownload = desktop.waitForEvent('download');
  await click('导出', desktop);
  assert.deepEqual(readFileSync(await (await scoreDownload).path()), namedScore);
  assert.equal(await desktop.locator('.manage-dropdown:popover-open').count(), 0);
  await namedLink.click();
  await desktop.locator('.song-title').getByText('命运石之门主题曲', { exact: true }).waitFor();
  console.log('A02: 四种名称检索、播放器显示名和原谱导出字节一致通过。');
  await desktop.goto(base + '/#/');
  await desktop.locator('.managed-library input[type=file]').setInputFiles(
    Object.entries(entries).map(([name, bytes]) => ({
      name, mimeType: 'application/octet-stream', buffer: Buffer.from(bytes),
    })));
  await desktop.getByRole('status').getByText('已上传 2 首曲谱').waitFor();
  await sort.selectOption('name');
  const titles = await desktop.locator('.manage-song .song-name').allTextContents();
  assert.ok(titles.length > 1);
  assert.deepEqual(titles, [...titles].sort((a, b) => a.localeCompare(b, 'zh-CN')));
  const imported = (await (await fetch(base + '/api/songs')).json()).songs
    .filter(song => Object.hasOwn(entries, song.filename));
  assert.equal(imported.length, 2);
  for (const song of imported) {
    const bytes = await (await fetch(base + '/api/songs/' + song.id)).arrayBuffer();
    assert.deepEqual(Buffer.from(bytes), original);
  }
  console.log('A04: ZIP 解包后的两首曲谱可从文件选择入口重新导入。');
  await click('新建和弦谱', desktop);
  await desktop.getByLabel('曲名', { exact: true }).fill('和弦谱验收');
  await desktop.locator('.chordpro-src').fill('{title: 原标题}\n[C]第一行');
  await click('保存', desktop);
  await click('更多 · 和弦谱验收', desktop);
  await click('编辑和弦谱', desktop);
  await desktop.locator('.chordpro-src').fill('{title: 新原曲名}\n[G]第二行');
  await click('保存', desktop);
  await desktop.locator('.chordpro-dlg').waitFor({ state: 'hidden' });
  const chord = (await (await fetch(base + '/api/songs')).json()).songs.find(row => row.title === '和弦谱验收');
  assert.equal(chord.originalTitle, '新原曲名');
  assert.match(await (await fetch(base + '/api/songs/' + chord.id)).text(), /\[G\]第二行/);
  console.log('新建及编辑和弦谱通过，替换文件后原曲名同步更新。');
  await desktop.getByRole('searchbox').fill('不存在的搜索条件');
  for (const [surface, suffix] of [['.managed-library', '空白处'], ['.song-list', '搜索结果']]) {
    if (suffix === '空白处') await desktop.getByRole('searchbox').fill('');
    else await desktop.getByRole('searchbox').fill('和弦谱验收');
    await desktop.locator(surface).evaluate((node, { source, suffix }) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File([source], suffix + '.musicxml'));
      dataTransfer.items.add(new File(['bad'], suffix + '.txt'));
      node.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));
    }, { source: original.toString(), suffix });
    const failure = desktop.getByRole('dialog', { name: '部分文件上传失败' });
    await failure.getByText(new RegExp(suffix + '\\.txt.*不支持')).waitFor();
    await click('关闭', failure);
    const state = await (await fetch(base + '/api/songs')).json();
    const found = state.songs.filter(song => song.filename === suffix + '.musicxml');
    assert.equal(found.length, 1);
    assert.equal(found[0].folderId, null);
  }
  await p.goto(base + '/#/');
  const longName = '长文件名'.repeat(36) + '.musicxml';
  await p.locator('.managed-library input[type=file]').setInputFiles({
    name: longName, mimeType: 'application/octet-stream', buffer: original,
  });
  const metadata = p.locator('.song-meta').filter({ hasText: longName });
  await metadata.waitFor();
  assert.ok(await metadata.evaluate(node => node.scrollWidth <= node.clientWidth &&
    node.getBoundingClientRect().height > parseFloat(getComputedStyle(node).fontSize) * 2));
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const longSong = (await (await fetch(base + '/api/songs')).json()).songs.find(song => song.filename === longName);
  await post('songs/batch', { ids: [longSong.id], action: 'hide' });
  await click('已隐藏', p);
  await p.getByRole('link', { name: '同名', exact: true }).waitFor();
  await click('选择', p);
  await p.getByRole('checkbox', { name: '选择 同名', exact: true }).check();
  await p.getByRole('checkbox', { name: '选择 ' + longName.replace('.musicxml', ''), exact: true }).check();
  const hiddenDownload = p.waitForEvent('download');
  await click('导出', p);
  assert.equal(Object.keys(unzipSync(readFileSync(await (await hiddenDownload).path()))).length, 2);
  console.log('A01 空白处与搜索结果拖入、A04 多选隐藏谱导出、A06 长文件名换行通过。');
} finally {
  await browser?.close();
  service.kill();
}
