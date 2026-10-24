import { spawnSync } from 'node:child_process';

let failed = false;
const major = Number(process.versions.node.split('.')[0]);
console.log(`Node.js: ${process.version} (${major === 24 ? 'OK' : '需要 24.x'})`);
if (major !== 24) failed = true;
for (const [command, args, required] of [
  ['git', ['--version'], true],
  ['docker', ['version', '--format', '{{.Client.Version}} / {{if .Server}}{{.Server.Version}}{{end}}'], false],
]) {
  const result = spawnSync(command, args, { encoding: 'utf8', timeout: 15000, windowsHide: true });
  const ok = result.status === 0;
  console.log(`${command}: ${ok ? 'OK' : required ? 'FAIL' : '可选能力未就绪'}`);
  console.log((result.stdout || result.error?.message || result.stderr || '').trim());
  if (required && !ok) failed = true;
}
process.exitCode = failed ? 1 : 0;
