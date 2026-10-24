// Run after stopping PianoSpace so the SQLite database and score files agree.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const source = path.resolve(process.env.PIANO_DATA_DIR || 'data');
if (!existsSync(path.join(source, 'piano.sqlite'))) throw new Error('没有找到曲库数据库');
const root = path.resolve('backups');
mkdirSync(root, { recursive: true });
const stamp = new Date().toISOString().replaceAll(':', '-');
const destination = path.join(root, stamp);
mkdirSync(destination, { recursive: false });
cpSync(path.join(source, 'piano.sqlite'), path.join(destination, 'piano.sqlite'));
cpSync(path.join(source, 'scores'), path.join(destination, 'scores'), { recursive: true });
const scores = readdirSync(path.join(destination, 'scores')).length;
console.log(`备份完成：${destination}（${scores} 个曲谱文件，数据库 ${statSync(path.join(destination, 'piano.sqlite')).size} 字节）`);
