import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const required = [
  'README.md', 'AGENTS.md', 'docs/reference-analysis.md', 'docs/third-party.md',
  'docs/development.md', 'docs/stage-summary.md',
  'docs/README.md', 'docs/handoff.md', 'docs/project-status.md',
  'docs/architecture.md', 'docs/testing.md', 'docs/operations.md',
  ...['requirements', 'technical-design', 'api-contract', 'acceptance', 'task-list',
    'implementation-plan', 'data-model', 'deployment', 'verification']
    .map(name => `docs/versions/v0.1.0/${name}.md`),
];
const errors = [];
for (const file of required) {
  try {
    if (!(await readFile(file, 'utf8')).trim()) errors.push(`空文档：${file}`);
  } catch { errors.push(`缺失：${file}`); }
}
async function markdownFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(file));
    else if (entry.name.endsWith('.md')) files.push(file);
  }
  return files;
}
const files = ['README.md', 'AGENTS.md', ...await markdownFiles('docs')];
for (const file of files) {
  const content = await readFile(file, 'utf8');
  for (const [, target] of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    if (/^(?:https?:|mailto:|#)/.test(target)) continue;
    const destination = decodeURIComponent(target.split('#')[0]);
    try { await stat(path.resolve(path.dirname(file), destination)); }
    catch { errors.push(`失效链接：${file} -> ${target}`); }
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log(`文档检查通过：${files.length} 份 Markdown，必要文件与本地链接有效。`);
