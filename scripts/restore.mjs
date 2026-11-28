// Restore to a NEW directory. Never overwrite the current data directory.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const [backup, target] = process.argv.slice(2);
if (!backup || !target) throw new Error('用法：node scripts/restore.mjs <备份目录> <新的数据目录>');
const source = path.resolve(backup), destination = path.resolve(target);
if (!existsSync(path.join(source, 'piano.sqlite')) || !existsSync(path.join(source, 'scores')))
  throw new Error('备份目录缺少数据库或曲谱文件');
if (existsSync(destination)) throw new Error('目标目录已存在，拒绝覆盖');
mkdirSync(destination);
cpSync(path.join(source, 'piano.sqlite'), path.join(destination, 'piano.sqlite'));
cpSync(path.join(source, 'scores'), path.join(destination, 'scores'), { recursive: true });
if (existsSync(path.join(source, 'courses'))) {
  cpSync(path.join(source, 'courses'), path.join(destination, 'courses'), { recursive: true });
}
console.log(`恢复到：${destination}。设置 PIANO_DATA_DIR 为此目录，再启动服务验证。`);
