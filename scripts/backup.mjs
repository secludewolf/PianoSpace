// Run after stopping PianoSpace so the SQLite database and score files agree.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const source = path.resolve(process.env.PIANO_DATA_DIR || 'data');
if (!existsSync(path.join(source, 'piano.sqlite'))) throw new Error('没有找到曲库数据库');
if (existsSync(path.join(source, 'piano.sqlite-wal')) || existsSync(path.join(source, 'piano.sqlite-shm')) || existsSync(path.join(source, 'piano.sqlite-journal'))) {
  console.warn('警告：检测到 SQLite 事务/日志伴随文件，请确认已停止 PianoSpace 服务后再备份。');
}
const root = path.resolve('backups');
mkdirSync(root, { recursive: true });
const stamp = new Date().toISOString().replaceAll(':', '-');
const destination = path.join(root, stamp);
mkdirSync(destination, { recursive: false });
cpSync(path.join(source, 'piano.sqlite'), path.join(destination, 'piano.sqlite'));
cpSync(path.join(source, 'scores'), path.join(destination, 'scores'), { recursive: true });
if (existsSync(path.join(source, 'courses'))) {
  cpSync(path.join(source, 'courses'), path.join(destination, 'courses'), { recursive: true });
}
const db = new DatabaseSync(path.join(destination, 'piano.sqlite'), { readOnly: true });
try {
  const check = db.prepare('PRAGMA quick_check').get()?.quick_check;
  if (check !== 'ok') throw new Error(`备份数据库完整性检查失败：${check}`);
  const missing = db.prepare('SELECT id, storage_key FROM songs').all()
    .filter(row => !existsSync(path.join(destination, 'scores', row.storage_key)));
  if (missing.length) console.warn(`警告：备份中缺失 ${missing.length} 个曲谱文件（首项：${missing[0].id}）`);
  const hasCoursesTable = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='courses'").get();
  if (hasCoursesTable) {
    const missingCourses = db.prepare('SELECT id, storage_dir FROM courses').all()
      .filter(row => !existsSync(path.join(destination, 'courses', row.storage_dir)));
    if (missingCourses.length) console.warn(`警告：备份中缺失 ${missingCourses.length} 个课程目录（首项：${missingCourses[0].id}）`);
  }
} finally {
  db.close();
}
const scores = readdirSync(path.join(destination, 'scores')).length;
console.log(`备份完成：${destination}（${scores} 个曲谱文件，数据库 ${statSync(path.join(destination, 'piano.sqlite')).size} 字节）`);
