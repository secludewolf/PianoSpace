import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { unzipSync, zipSync } from 'fflate';
import midiFile from 'midi-file';
import { initCourses } from './courses.mjs';

const MAX_FILE = 2 * 1024 * 1024;
const LIMIT_SONGS = 10000;
const LIMIT_BYTES = 2 * 1024 * 1024 * 1024;
const webRoot = path.resolve('web');
const dataRoot = path.resolve(process.env.PIANO_DATA_DIR || 'data');
const scoreRoot = path.join(dataRoot, 'scores');
mkdirSync(scoreRoot, { recursive: true });
const db = new DatabaseSync(path.join(dataRoot, 'piano.sqlite'));
db.exec(`PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;
CREATE TABLE IF NOT EXISTS folders (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS songs (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, filename TEXT NOT NULL,
  format TEXT NOT NULL, added_at INTEGER NOT NULL,
  folder_id TEXT REFERENCES folders(id) ON DELETE SET NULL,
  size INTEGER NOT NULL, storage_key TEXT NOT NULL UNIQUE
);`);

const schemaVersion = db.prepare('PRAGMA user_version').get().user_version;
if (schemaVersion === 0) db.exec(`BEGIN;
  ALTER TABLE songs ADD COLUMN original_title TEXT;
  ALTER TABLE songs ADD COLUMN aliases TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE songs ADD COLUMN source TEXT NOT NULL DEFAULT 'imported';
  ALTER TABLE songs ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;
  CREATE TABLE tags (id TEXT PRIMARY KEY, name TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE);
  CREATE TABLE song_tags (
    song_id TEXT NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (song_id, tag_id)
  );
  CREATE TABLE builtin_registry (
    builtin_key TEXT PRIMARY KEY,
    song_id TEXT UNIQUE REFERENCES songs(id) ON DELETE SET NULL
  );`);

const statements = {
  songs: db.prepare('SELECT * FROM songs WHERE hidden = ? ORDER BY added_at DESC, id'),
  folders: db.prepare('SELECT id,name FROM folders ORDER BY created_at'),
  song: db.prepare('SELECT * FROM songs WHERE id = ?'),
  folder: db.prepare('SELECT id FROM folders WHERE id = ?'),
  usage: db.prepare('SELECT COUNT(*) AS songs, COALESCE(SUM(size),0) AS bytes FROM songs'),
};
const json = (res, status, payload) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
};
const fail = (status, message) => Object.assign(new Error(message), { status });
const text = value => typeof value === 'string' ? value.trim() : '';
const name = (value, label, max) => {
  const clean = text(value);
  if (!clean || clean.length > max) throw fail(400, `${label}长度无效`);
  return clean;
};
const content = async (req, max = 16384) => {
  const chunks = []; let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > max) throw fail(413, max === MAX_FILE ? '文件超过 2MB' : max > 16384 ? `请求体超过 ${Math.round(max / 1048576)}MB` : '请求体过大');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};
const body = async req => {
  try { return JSON.parse((await content(req)).toString('utf8')); }
  catch (error) { if (error.status) throw error; throw fail(400, '无效的 JSON'); }
};
const formatOf = filename => {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.xml' || ext === '.musicxml') return 'musicxml';
  if (ext === '.mxl') return 'mxl';
  if (ext === '.mid' || ext === '.midi') return 'midi';
  if (['.cho', '.chopro', '.chordpro', '.crd'].includes(ext)) return 'chordpro';
  throw fail(400, '不支持的文件格式');
};
const firstTitle = (...values) => values.map(text).find(Boolean) ?? null;
const validateMusicXml = xml => {
  if (XMLValidator.validate(xml) !== true) throw fail(400, '不是有效的 MusicXML 文件');
  const score = new XMLParser({ removeNSPrefix: true }).parse(xml)['score-partwise'];
  if (!score || typeof score !== 'object') throw fail(400, '不是有效的 MusicXML 文件');
  const list = value => value === undefined ? [] : Array.isArray(value) ? value : [value];
  if (!list(score.part).some(part => list(part.measure).some(measure =>
    list(measure.note).some(note => note.pitch && typeof note.pitch === 'object')))) {
    throw fail(400, '乐谱没有音符');
  }
  return firstTitle(score.work?.['work-title'], score['movement-title']);
};
const validateMidi = bytes => {
  if (bytes.length < 14 || bytes.subarray(0, 4).toString() !== 'MThd') throw fail(400, '不是 MIDI 文件');
  const headerSize = bytes.readUInt32BE(4), tracks = bytes.readUInt16BE(10);
  if (headerSize < 6 || 8 + headerSize > bytes.length || !tracks || bytes.readUInt16BE(12) === 0 || bytes.readUInt16BE(8) > 2) {
    throw fail(400, '不是有效的 MIDI 文件');
  }
  let offset = 8 + headerSize;
  for (let i = 0; i < tracks; i++) {
    if (offset + 8 > bytes.length || bytes.subarray(offset, offset + 4).toString() !== 'MTrk') throw fail(400, '不是有效的 MIDI 文件');
    offset += 8 + bytes.readUInt32BE(offset + 4);
    if (offset > bytes.length) throw fail(400, '不是有效的 MIDI 文件');
  }
  let parsed;
  try { parsed = midiFile.parseMidi(bytes); }
  catch { throw fail(400, '不是有效的 MIDI 文件'); }
  if (parsed.tracks.length !== tracks) throw fail(400, '不是有效的 MIDI 文件');
  if (!parsed.tracks.some(track => track.some(event => event.type === 'noteOn' && event.velocity > 0))) throw fail(400, '乐谱没有音符');
  return firstTitle(...parsed.tracks.flatMap(track => track.filter(event => event.type === 'trackName').map(event => event.text)));
};
// Match the qualities supported by the pinned player's ChordPro parser (Kd).
const chordQualities = new Set('|M|maj|m|min|-|5|6|m6|min6|69|6/9|m69|7|maj7|M7|ma7|j7|m7|min7|-7|mmaj7|mM7|minmaj7|dim|o|dim7|o7|m7b5|m7-5|ø|ø7|aug|+|#5|+5|aug7|+7|7#5|7+5|sus2|2|sus4|sus|4|7sus4|7sus|7sus2|9sus4|9sus|add9|add2|madd9|madd2|add4|add11|9|maj9|M9|m9|7b9|7#9|7b5|11|m11|13|maj13|m13|maj7#11|maj7b5'.split('|'));
const majorKeys = new Set('C G D A E B F# C# F Bb Eb Ab Db Gb Cb'.split(' '));
const minorKeys = new Set('A E B F# C# G# D# A# D G C F Bb Eb Ab'.split(' '));
const validChord = chord => {
  const root = chord.match(/^([A-G][#♯b♭]?)(.*)$/);
  if (!root) return false;
  let quality = root[2];
  const slash = quality.lastIndexOf('/');
  if (slash >= 0 && /^[A-G][#♯b♭]{0,2}$/.test(quality.slice(slash + 1))) quality = quality.slice(0, slash);
  return chordQualities.has(quality) || chordQualities.has(quality.replace(/♯/g, '#').replace(/♭/g, 'b')
    .replace(/^Δ7?/, 'maj7').replace(/^°/, 'dim').replace(/[()]/g, ''));
};
const validateChordPro = value => {
  let found = false, beatType = 4;
  for (const [index, raw] of value.replace(/\r\n?/g, '\n').split('\n').entries()) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const directive = line.match(/^\{\s*([A-Za-z_]+)\s*(?:[:\s]\s*(.*?))?\s*\}$/);
    if (directive) {
      const argument = (directive[2] || '').trim();
      if (directive[1].toLowerCase() === 'key') {
        const key = argument.replace(/♯/g, '#').replace(/♭/g, 'b').match(/^([A-G][#b]?)(m|min|minor)?$/);
        if (!key || !(key[2] ? minorKeys : majorKeys).has(key[1])) throw fail(400, `第 ${index + 1} 行：无法识别的调`);
      } else if (directive[1].toLowerCase() === 'time') {
        const time = argument.match(/^(\d+)\s*\/\s*(\d+)$/);
        if (!time || Number(time[1]) < 1 || Number(time[1]) > 16 || ![2, 4, 8, 16].includes(Number(time[2]))) throw fail(400, `第 ${index + 1} 行：无法识别的拍号`);
        beatType = Number(time[2]);
      } else if (directive[1].toLowerCase() === 'tempo' && !(Number(argument) >= 20 && Number(argument) <= 300)) {
        throw fail(400, `第 ${index + 1} 行：速度应为 20–300 之间的数字`);
      }
      continue;
    }
    for (const match of line.matchAll(/\[([^\]]*)\]/g)) {
      const value = match[1].trim().match(/^(.*?)(?::\s*(\d+(?:\.\d+)?))?$/);
      const chord = value[1].trim(), beats = value[2] === undefined ? null : Number(value[2]);
      if (!/^(N\.?C\.?)$/i.test(chord)) {
        if (!validChord(chord)) throw fail(400, `第 ${index + 1} 行：无法识别的和弦`);
        found = true;
      }
      if (beats !== null && (!(beats > 0) || Math.round(beats * 16 / beatType) < 1)) throw fail(400, `第 ${index + 1} 行：和弦拍数无效`);
    }
  }
  if (!found) throw fail(400, '没有找到和弦');
};
const validateBytes = (bytes, format) => {
  if (!bytes.length) throw fail(400, '文件为空');
  if (format === 'midi') return validateMidi(bytes);
  if (format === 'mxl') {
    let files, total = 0;
    try {
      files = unzipSync(bytes, { filter(file) {
        if (file.name !== 'META-INF/container.xml' && !/\.(?:xml|musicxml)$/i.test(file.name)) return false;
        total += file.originalSize;
        if (total > 8 * 1024 * 1024) throw fail(413, 'MXL 解压后超过 8MB');
        return true;
      } });
      const container = Buffer.from(files['META-INF/container.xml'] || []).toString('utf8');
      if (XMLValidator.validate(container) !== true) throw new Error('MXL 缺少容器');
      const rootfile = new XMLParser({ ignoreAttributes: false }).parse(container)?.container?.rootfiles?.rootfile;
      const rootPath = (Array.isArray(rootfile) ? rootfile[0] : rootfile)?.['@_full-path'];
      if (typeof rootPath !== 'string' || !files[rootPath]) throw new Error('MXL 缺少乐谱');
      return validateMusicXml(Buffer.from(files[rootPath]).toString('utf8'));
    } catch (error) { if (error.status) throw error; throw fail(400, '不是有效的 MXL 文件'); }
  }
  if (format === 'musicxml') return validateMusicXml(bytes.toString('utf8'));
  if (format === 'chordpro') {
    const source = bytes.toString('utf8');
    validateChordPro(source);
    return firstTitle(source.match(/^\s*\{(?:title|t):\s*([^}\r\n]+)\}/im)?.[1]);
  }
  return null;
};
const folderId = value => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string' || !statements.folder.get(value)) throw fail(400, '找不到文件夹');
  return value;
};
const song = id => {
  const row = statements.song.get(id);
  if (!row) throw fail(404, '找不到这首曲子');
  return row;
};
const pathFor = key => path.join(scoreRoot, key);
const save = (bytes, key) => {
  const temp = pathFor(`.${key}.tmp`);
  writeFileSync(temp, bytes, { flag: 'wx' });
  renameSync(temp, pathFor(key));
};
const remove = key => { try { unlinkSync(pathFor(key)); } catch (e) { if (e.code !== 'ENOENT') throw e; } };
const tagsForSong = db.prepare('SELECT tag_id FROM song_tags WHERE song_id = ? ORDER BY tag_id');
const builtinForSong = db.prepare('SELECT builtin_key FROM builtin_registry WHERE song_id = ?');
const songInfo = row => ({
  id: row.id,
  title: row.title || row.original_title || path.parse(row.filename).name,
  displayName: row.title,
  originalTitle: row.original_title,
  filename: row.filename,
  format: row.format,
  addedAt: row.added_at,
  folderId: row.folder_id,
  size: row.size,
  aliases: JSON.parse(row.aliases),
  source: row.source,
  hidden: Boolean(row.hidden),
  tagIds: tagsForSong.all(row.id).map(tag => tag.tag_id),
  builtinKey: builtinForSong.get(row.id)?.builtin_key ?? null,
});
if (schemaVersion === 0) {
  const updateTitle = db.prepare('UPDATE songs SET original_title = ? WHERE id = ?');
  for (const row of db.prepare('SELECT id,format,storage_key FROM songs').all()) {
    let originalTitle;
    try {
      originalTitle = validateBytes(readFileSync(pathFor(row.storage_key)), row.format);
    } catch {
      console.warn('无法提取原曲名', row.id);
      continue;
    }
    updateTitle.run(originalTitle, row.id);
  }
  db.exec('PRAGMA user_version = 1; COMMIT;');
}

const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml', '.musicxml': 'application/xml', '.mp3': 'audio/mpeg',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

const tagById = db.prepare('SELECT id,name FROM tags WHERE id = ?');
const tagKey = value => value.normalize('NFKC').toLowerCase();
const selectedIds = data => {
  if (!Array.isArray(data?.ids) || !data.ids.length ||
      data.ids.some(id => typeof id !== 'string' || !id)) throw fail(400, '无效曲目');
  return [...new Set(data.ids)];
};
const readScore = row => {
  try { return readFileSync(pathFor(row.storage_key)); }
  catch { throw fail(500, '乐谱文件丢失'); }
};
const downloadName = filename => {
  let safe = filename.split(/[\\/]/).at(-1).replace(/[\x00-\x1f\x7f<>:"|?*]/g, '_').replace(/[. ]+$/, '');
  if (!safe) safe = 'score';
  if (/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(safe)) safe = '_' + safe;
  return safe;
};
const attachment = (res, bytes, filename, type) => {
  const encoded = encodeURIComponent(filename).replace(/['()*]/g, char => '%' + char.charCodeAt(0).toString(16));
  const fallback = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': bytes.length,
    'Content-Disposition': "attachment; filename=\"" + fallback + "\"; filename*=UTF-8''" + encoded,
    'Cache-Control': 'no-store',
  });
  return res.end(bytes);
};
const transaction = operation => {
  db.exec('BEGIN');
  try { operation(); db.exec('COMMIT'); }
  catch (error) { db.exec('ROLLBACK'); throw error; }
};
const deleteSong = row => {
  const original = pathFor(row.storage_key);
  const pending = pathFor('.delete-' + row.storage_key);
  let staged = false;
  try { renameSync(original, pending); staged = true; }
  catch (error) { if (error.code !== 'ENOENT') throw error; console.warn('删除时原谱文件缺失', row.id); }
  try { transaction(() => db.prepare('DELETE FROM songs WHERE id = ?').run(row.id)); }
  catch (error) { if (staged) renameSync(pending, original); throw error; }
  if (staged) try { unlinkSync(pending); } catch (error) { console.warn('待清理的曲谱', row.id, error.code); }
};

const registeredBuiltin = db.prepare('SELECT song_id FROM builtin_registry WHERE builtin_key = ?');

for (const file of readdirSync(scoreRoot)) {
  if (/^\.[0-9a-f-]+\.tmp$/.test(file)) { remove(file); continue; }
  const match = /^\.delete-([0-9a-f-]+)$/.exec(file);
  if (!match) continue;
  if (db.prepare('SELECT id FROM songs WHERE storage_key = ?').get(match[1])) {
    renameSync(pathFor(file), pathFor(match[1]));
  } else remove(file);
}

if (!registeredBuiltin.get('hanon-01')) {
  const filename = 'hanon-01.musicxml';
  const bytes = readFileSync(path.join(webRoot, 'builtin', filename));
  const originalTitle = validateBytes(bytes, 'musicxml');
  const id = randomUUID(), key = randomUUID();
  save(bytes, key);
  try {
    transaction(() => {
      const folder = randomUUID();
      db.prepare('INSERT INTO folders (id,name,created_at) VALUES (?,?,?)').run(folder, '哈农', Date.now());
      db.prepare("INSERT INTO songs (id,title,filename,format,added_at,size,storage_key,original_title,source,folder_id) VALUES (?,?,?,'musicxml',0,?,?,?,'builtin',?)")
        .run(id, '哈农 第 1 条', filename, bytes.length, key, originalTitle, folder);
      db.prepare('INSERT INTO builtin_registry VALUES (?,?)').run('hanon-01', id);
    });
  } catch (error) {
    remove(key);
    throw error;
  }
}

const { handleLearnApi } = initCourses({
  db,
  dataRoot,
  validateScoreBytes: validateBytes,
  helpers: { json, fail, content, body, transaction },
});

async function api(req, res, url) {
  const route = url.pathname.slice(5).split('/').filter(Boolean);
  const method = req.method;
  if (route[0] === 'learn') return handleLearnApi(req, res, url, route.slice(1));
  if (route[0] === 'builtin' && route.length === 2 && method === 'GET') {
    const entry = registeredBuiltin.get(route[1]);
    if (!entry) throw fail(404, '找不到内置曲谱');
    if (!entry.song_id) throw fail(410, '曲谱已删除');
    return json(res, 200, songInfo(song(entry.song_id)));
  }
  if (route[0] === 'tags' && ((route.length === 1 && method === 'POST') ||
      (route.length === 2 && ['PATCH', 'DELETE'].includes(method)))) {
    const id = route[1] ?? randomUUID();
    if (route[1] && !tagById.get(id)) throw fail(404, '找不到标签');
    if (method === 'DELETE') {
      db.prepare('DELETE FROM tags WHERE id = ?').run(id);
      return json(res, 200, { ok: true });
    }
    const label = name((await body(req))?.name, '标签', 80);
    const key = tagKey(label);
    if (db.prepare('SELECT id FROM tags WHERE name_key = ? AND id != ?').get(key, id)) throw fail(409, '标签已存在');
    if (method === 'POST') db.prepare('INSERT INTO tags VALUES (?,?,?)').run(id, label, key);
    else db.prepare('UPDATE tags SET name = ?, name_key = ? WHERE id = ?').run(label, key, id);
    return json(res, method === 'POST' ? 201 : 200, tagById.get(id));
  }
  if (route[0] === 'songs' && route.length === 2 && route[1] === 'batch' && method === 'POST') {
    const data = await body(req), ids = selectedIds(data);
    const { action } = data;
    if (!['move', 'hide', 'restore', 'addTags', 'removeTags', 'delete'].includes(action)) throw fail(400, '无效操作');
    const folder = action === 'move' ? folderId(data.folderId) : null;
    if (action === 'addTags' || action === 'removeTags') {
      if (!Array.isArray(data.tagIds) || !data.tagIds.length ||
          data.tagIds.some(id => typeof id !== 'string' || !tagById.get(id))) throw fail(400, '找不到标签');
    }
    const results = ids.map(id => {
      try {
        const row = song(id);
        if (action === 'delete') deleteSong(row);
        else transaction(() => {
          if (action === 'move') db.prepare('UPDATE songs SET folder_id = ? WHERE id = ?').run(folder, id);
          else if (action === 'hide' || action === 'restore') {
            db.prepare('UPDATE songs SET hidden = ? WHERE id = ?').run(Number(action === 'hide'), id);
          } else {
            const change = db.prepare(action === 'addTags'
              ? 'INSERT OR IGNORE INTO song_tags (song_id,tag_id) VALUES (?,?)'
              : 'DELETE FROM song_tags WHERE song_id = ? AND tag_id = ?');
            for (const tag of data.tagIds) change.run(id, tag);
          }
        });
        return { id, ok: true };
      } catch (error) {
        return { id, ok: false, code: error.status === 404 ? 'NOT_FOUND' : 'WRITE_FAILED',
          error: error.status === 404 ? error.message : '曲目更新失败' };
      }
    });
    return json(res, 200, { results });
  }
  if (route[0] === 'songs' && route.length === 3 && route[2] === 'download' && method === 'GET') {
    const row = song(route[1]);
    return attachment(res, readScore(row), downloadName(row.filename), 'application/octet-stream');
  }
  if (route[0] === 'songs' && route.length === 2 && route[1] === 'export' && method === 'POST') {
    const ids = selectedIds(await body(req));
    const rows = ids.map(id => statements.song.get(id));
    const failedIds = ids.filter((id, i) => !rows[i]);
    if (failedIds.length) return json(res, 404, { error: '部分曲目不存在', failedIds });
    if (rows.reduce((size, row) => size + row.size, 0) > 64 * 1024 * 1024) throw fail(413, '文件过多，请分批导出');
    const files = Object.create(null), names = new Set();
    for (const row of rows) {
      const base = downloadName(row.filename);
      const { name: stem, ext } = path.parse(base);
      let filename = base, number = 2;
      while (names.has(tagKey(filename))) filename = stem + ' (' + number++ + ')' + ext;
      names.add(tagKey(filename));
      try { files[filename] = readScore(row); }
      catch { failedIds.push(row.id); }
    }
    if (failedIds.length) return json(res, 500, { error: '部分曲谱无法读取', failedIds });
    return attachment(res, zipSync(files, { level: 0 }), 'PianoSpace-scores.zip', 'application/zip');
  }
  if (route[0] === 'songs' && route.length === 1) {
    if (method === 'GET') return json(res, 200, {
      songs: statements.songs.all(Number(url.searchParams.get('visibility') === 'hidden')).map(songInfo),
      folders: statements.folders.all(), tags: db.prepare('SELECT id,name FROM tags ORDER BY name_key').all(),
      usage: statements.usage.get(), limits: { songs: LIMIT_SONGS, bytes: LIMIT_BYTES },
    });
    if (method === 'POST') {
      const filename = name(url.searchParams.get('filename'), '文件名', 255);
      const title = name(url.searchParams.get('title'), '曲名', 200);
      const format = formatOf(filename);
      if (req.headers['content-type'] !== 'application/octet-stream') throw fail(415, '需要二进制曲谱');
      const bytes = await content(req, MAX_FILE);
      const originalTitle = validateBytes(bytes, format);
      const folder = folderId(url.searchParams.get('folder'));
      const usage = statements.usage.get();
      if (usage.songs >= LIMIT_SONGS || usage.bytes + bytes.length > LIMIT_BYTES) throw fail(413, '曲库容量已满');
      const id = randomUUID(), key = randomUUID(), addedAt = Date.now();
      save(bytes, key);
      try {
        db.prepare('INSERT INTO songs (id,title,filename,format,added_at,folder_id,size,storage_key,original_title) VALUES (?,?,?,?,?,?,?,?,?)').run(id, title, filename, format, addedAt, folder, bytes.length, key, originalTitle);
      } catch (error) { remove(key); throw error; }
      return json(res, 201, songInfo(song(id)));
    }
  }
  if (route[0] === 'songs' && route.length === 2 && route[1] === 'move' && method === 'POST') {
    const data = await body(req);
    if (!Array.isArray(data?.ids) || !data.ids.length || data.ids.some(id => typeof id !== 'string')) throw fail(400, '无效曲目');
    const folder = folderId(data.folderId);
    if (data.ids.some(id => !statements.song.get(id))) throw fail(404, '找不到这首曲子');
    const update = db.prepare('UPDATE songs SET folder_id = ? WHERE id = ?');
    db.exec('BEGIN');
    try { for (const id of data.ids) update.run(folder, id); db.exec('COMMIT'); }
    catch (error) { db.exec('ROLLBACK'); throw error; }
    return json(res, 200, { ok: true });
  }
  if (route[0] === 'songs' && route.length === 3 && route[2] === 'meta' && method === 'GET') {
    return json(res, 200, songInfo(song(route[1])));
  }
  if (route[0] === 'songs' && route.length === 2) {
    const id = route[1], row = song(id);
    if (method === 'GET') {
      let bytes;
      try { bytes = readFileSync(pathFor(row.storage_key)); }
      catch { throw fail(500, '乐谱文件丢失'); }
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' });
      return res.end(bytes);
    }
    if (method === 'PATCH') {
      const data = await body(req);
      if (!data || typeof data !== 'object' || Array.isArray(data) ||
          ('title' in data && 'displayName' in data)) throw fail(400, '无效曲目信息');
      const displayName = 'displayName' in data ? data.displayName : row.title;
      if (typeof displayName !== 'string' || displayName.trim().length > 200) throw fail(400, '曲名长度无效');
      const title = 'title' in data ? name(data.title, '曲名', 200) : displayName.trim();
      let aliases = row.aliases;
      if ('aliases' in data) {
        if (!Array.isArray(data.aliases) || data.aliases.length > 50) throw fail(400, '无效别名');
        aliases = JSON.stringify([...new Set(data.aliases.map(value => name(value, '别名', 200)))]);
      }
      db.prepare('UPDATE songs SET title = ?, aliases = ? WHERE id = ?').run(title, aliases, id);
      return json(res, 200, { ...songInfo(song(id)), ok: true });
    }
    if (method === 'DELETE') {
      deleteSong(row);
      return json(res, 200, { ok: true });
    }
  }
  if (route[0] === 'songs' && route.length === 3 && route[2] === 'file' && method === 'PUT') {
    if (req.headers['content-type'] !== 'application/octet-stream') throw fail(415, '需要二进制曲谱');
    const bytes = await content(req, MAX_FILE);
    const row = song(route[1]);
    const originalTitle = validateBytes(bytes, row.format);
    const usage = statements.usage.get();
    if (usage.bytes - row.size + bytes.length > LIMIT_BYTES) throw fail(413, '曲库容量已满');
    const key = randomUUID();
    save(bytes, key);
    try {
      db.prepare('UPDATE songs SET storage_key = ?, size = ?, original_title = ? WHERE id = ?')
        .run(key, bytes.length, originalTitle, row.id);
    }
    catch (error) { remove(key); throw error; }
    try { remove(row.storage_key); } catch (error) { console.warn('待清理的旧曲谱', row.id, error.code); }
    return json(res, 200, { ok: true });
  }
  if (route[0] === 'folders' && route.length === 1) {
    if (method === 'POST') {
      const folder = name((await body(req))?.name, '文件夹名', 50);
      const id = randomUUID();
      db.prepare('INSERT INTO folders VALUES (?,?,?)').run(id, folder, Date.now());
      return json(res, 201, { id, name: folder });
    }
  }
  if (route[0] === 'folders' && route.length === 2) {
    const id = route[1];
    if (!statements.folder.get(id)) throw fail(404, '找不到文件夹');
    if (method === 'PATCH') {
      const folder = name((await body(req))?.name, '文件夹名', 50);
      db.prepare('UPDATE folders SET name = ? WHERE id = ?').run(folder, id);
      return json(res, 200, { ok: true });
    }
    if (method === 'DELETE') {
      const deleting = url.searchParams.get('songs') === 'delete';
      const rows = db.prepare('SELECT storage_key FROM songs WHERE folder_id = ?').all(id);
      db.exec('BEGIN');
      try {
        if (deleting) db.prepare('DELETE FROM songs WHERE folder_id = ?').run(id);
        else db.prepare('UPDATE songs SET folder_id = NULL WHERE folder_id = ?').run(id);
        db.prepare('DELETE FROM folders WHERE id = ?').run(id);
        db.exec('COMMIT');
      } catch (error) { db.exec('ROLLBACK'); throw error; }
      if (deleting) for (const row of rows) {
        try { remove(row.storage_key); } catch (error) { console.warn('待清理的曲谱', row.storage_key, error.code); }
      }
      return json(res, 200, { ok: true });
    }
  }
  throw fail(404, '接口不存在');
}

function staticFile(res, pathname, head = false) {
  let decoded;
  try { decoded = decodeURIComponent(pathname); }
  catch { throw fail(400, '无效路径'); }
  const relative = pathname === '/' ? 'index.html' : decoded.slice(1);
  const file = path.resolve(webRoot, relative);
  if (!file.startsWith(webRoot + path.sep)) throw fail(403, '禁止访问');
  let bytes;
  try { bytes = readFileSync(file); }
  catch { throw fail(404, '文件不存在'); }
  res.writeHead(200, { 'Content-Type': `${mime[path.extname(file)] || 'application/octet-stream'}${['.html','.js','.css','.json','.xml','.musicxml','.webmanifest'].includes(path.extname(file)) ? '; charset=utf-8' : ''}`,
    'Content-Length': bytes.length,
    'Cache-Control': pathname === '/' || pathname === '/index.html' || pathname === '/sw.js' || pathname.startsWith('/assets/') ? 'no-cache' : 'public, max-age=86400' });
  res.end(head ? undefined : bytes);
}

export function createApp() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) await api(req, res, url);
      else if (req.method === 'GET' || req.method === 'HEAD') staticFile(res, url.pathname, req.method === 'HEAD');
      else throw fail(405, '方法不允许');
    } catch (error) {
      if (req.aborted && error.code === 'ECONNRESET') return;
      if (!res.headersSent) json(res, error.status || 500, { error: error.status ? error.message : '服务器错误' });
      else res.destroy();
      if (!error.status) console.error(error);
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve('server/app.mjs')) {
  const host = process.env.PIANO_HOST || '127.0.0.1';
  const port = Number(process.env.PIANO_PORT || 4173);
  const server = createApp();
  server.listen(port, host, () => console.log(`PianoSpace: http://${host}:${server.address().port}/`));
}
