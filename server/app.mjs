import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { unzipSync } from 'fflate';
import midiFile from 'midi-file';

const MAX_FILE = 2 * 1024 * 1024;
const LIMIT_SONGS = 10000;
const LIMIT_BYTES = 2 * 1024 * 1024 * 1024;
const webRoot = path.resolve('web');
const dataRoot = path.resolve(process.env.PIANO_DATA_DIR || 'data');
const scoreRoot = path.join(dataRoot, 'scores');
mkdirSync(scoreRoot, { recursive: true });
const db = new DatabaseSync(path.join(dataRoot, 'piano.sqlite'));
db.exec(`PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS folders (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS songs (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, filename TEXT NOT NULL,
  format TEXT NOT NULL, added_at INTEGER NOT NULL,
  folder_id TEXT REFERENCES folders(id) ON DELETE SET NULL,
  size INTEGER NOT NULL, storage_key TEXT NOT NULL UNIQUE
);`);

const statements = {
  songs: db.prepare('SELECT id,title,filename,format,added_at AS addedAt,folder_id AS folderId,size FROM songs ORDER BY added_at DESC'),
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
    if (size > max) throw fail(413, '文件超过 2MB');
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
const validateMusicXml = xml => {
  if (XMLValidator.validate(xml) !== true) throw fail(400, '不是有效的 MusicXML 文件');
  const score = new XMLParser({ removeNSPrefix: true }).parse(xml)['score-partwise'];
  if (!score || typeof score !== 'object') throw fail(400, '不是有效的 MusicXML 文件');
  const list = value => value === undefined ? [] : Array.isArray(value) ? value : [value];
  if (!list(score.part).some(part => list(part.measure).some(measure =>
    list(measure.note).some(note => note.pitch && typeof note.pitch === 'object')))) {
    throw fail(400, '乐谱没有音符');
  }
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
  if (format === 'midi') validateMidi(bytes);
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
      validateMusicXml(Buffer.from(files[rootPath]).toString('utf8'));
    } catch (error) { if (error.status) throw error; throw fail(400, '不是有效的 MXL 文件'); }
  }
  if (format === 'musicxml') validateMusicXml(bytes.toString('utf8'));
  if (format === 'chordpro') validateChordPro(bytes.toString('utf8'));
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
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml', '.musicxml': 'application/xml', '.mp3': 'audio/mpeg',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

async function api(req, res, url) {
  const route = url.pathname.slice(5).split('/').filter(Boolean);
  const method = req.method;
  if (route[0] === 'songs' && route.length === 1) {
    if (method === 'GET') return json(res, 200, {
      songs: statements.songs.all(), folders: statements.folders.all(),
      usage: statements.usage.get(), limits: { songs: LIMIT_SONGS, bytes: LIMIT_BYTES },
    });
    if (method === 'POST') {
      const filename = name(url.searchParams.get('filename'), '文件名', 255);
      const title = name(url.searchParams.get('title'), '曲名', 200);
      const format = formatOf(filename);
      if (req.headers['content-type'] !== 'application/octet-stream') throw fail(415, '需要二进制曲谱');
      const bytes = await content(req, MAX_FILE);
      validateBytes(bytes, format);
      const folder = folderId(url.searchParams.get('folder'));
      const usage = statements.usage.get();
      if (usage.songs >= LIMIT_SONGS || usage.bytes + bytes.length > LIMIT_BYTES) throw fail(413, '曲库容量已满');
      const id = randomUUID(), key = randomUUID(), addedAt = Date.now();
      save(bytes, key);
      try {
        db.prepare('INSERT INTO songs VALUES (?,?,?,?,?,?,?,?)').run(id, title, filename, format, addedAt, folder, bytes.length, key);
      } catch (error) { remove(key); throw error; }
      return json(res, 201, { id, title, filename, format, addedAt, folderId: folder, size: bytes.length });
    }
  }
  if (route[0] === 'songs' && route.length === 2 && route[1] === 'move' && method === 'POST') {
    const data = await body(req);
    if (!Array.isArray(data.ids) || !data.ids.length || data.ids.some(id => typeof id !== 'string')) throw fail(400, '无效曲目');
    const folder = folderId(data.folderId);
    if (data.ids.some(id => !statements.song.get(id))) throw fail(404, '找不到这首曲子');
    const update = db.prepare('UPDATE songs SET folder_id = ? WHERE id = ?');
    db.exec('BEGIN');
    try { for (const id of data.ids) update.run(folder, id); db.exec('COMMIT'); }
    catch (error) { db.exec('ROLLBACK'); throw error; }
    return json(res, 200, { ok: true });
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
      const title = name((await body(req)).title, '曲名', 200);
      db.prepare('UPDATE songs SET title = ? WHERE id = ?').run(title, id);
      return json(res, 200, { ok: true });
    }
    if (method === 'DELETE') {
      db.prepare('DELETE FROM songs WHERE id = ?').run(id);
      remove(row.storage_key);
      return json(res, 200, { ok: true });
    }
  }
  if (route[0] === 'songs' && route.length === 3 && route[2] === 'file' && method === 'PUT') {
    if (req.headers['content-type'] !== 'application/octet-stream') throw fail(415, '需要二进制曲谱');
    const bytes = await content(req, MAX_FILE);
    const row = song(route[1]);
    validateBytes(bytes, row.format);
    const usage = statements.usage.get();
    if (usage.bytes - row.size + bytes.length > LIMIT_BYTES) throw fail(413, '曲库容量已满');
    const key = randomUUID();
    save(bytes, key);
    try { db.prepare('UPDATE songs SET storage_key = ?, size = ? WHERE id = ?').run(key, bytes.length, row.id); }
    catch (error) { remove(key); throw error; }
    remove(row.storage_key);
    return json(res, 200, { ok: true });
  }
  if (route[0] === 'folders' && route.length === 1) {
    if (method === 'POST') {
      const folder = name((await body(req)).name, '文件夹名', 50);
      const id = randomUUID();
      db.prepare('INSERT INTO folders VALUES (?,?,?)').run(id, folder, Date.now());
      return json(res, 201, { id, name: folder });
    }
  }
  if (route[0] === 'folders' && route.length === 2) {
    const id = route[1];
    if (!statements.folder.get(id)) throw fail(404, '找不到文件夹');
    if (method === 'PATCH') {
      const folder = name((await body(req)).name, '文件夹名', 50);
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
      if (deleting) for (const row of rows) remove(row.storage_key);
      return json(res, 200, { ok: true });
    }
  }
  throw fail(404, '接口不存在');
}

function staticFile(res, pathname) {
  const relative = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).slice(1);
  const file = path.resolve(webRoot, relative);
  if (!file.startsWith(webRoot + path.sep)) throw fail(403, '禁止访问');
  let bytes;
  try { bytes = readFileSync(file); }
  catch { throw fail(404, '文件不存在'); }
  res.writeHead(200, { 'Content-Type': `${mime[path.extname(file)] || 'application/octet-stream'}${['.html','.js','.css','.json','.xml','.musicxml','.webmanifest'].includes(path.extname(file)) ? '; charset=utf-8' : ''}`,
    'Cache-Control': pathname === '/' || pathname === '/index.html' || pathname === '/sw.js' || pathname.startsWith('/assets/') ? 'no-cache' : 'public, max-age=86400' });
  res.end(bytes);
}

export function createApp() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) await api(req, res, url);
      else if (req.method === 'GET' || req.method === 'HEAD') staticFile(res, url.pathname);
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
  createApp().listen(port, host, () => console.log(`PianoSpace: http://${host}:${port}/`));
}
