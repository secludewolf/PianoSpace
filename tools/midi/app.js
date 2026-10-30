import { MidiInput } from './midi-input.js';
import { createMockAccess } from './mock.js';
const $ = id => document.getElementById(id);
const simulated = new URL(location.href).searchParams.get('mode') === 'mock';
const mock = simulated ? createMockAccess() : null;
const cases = await fetch('/cases.json').then(r => r.json());
let records = [], denied = false, replaying = false, nextMockId = 1;
const report = () => ({ layer: simulated ? 'browser-simulation' : 'system-or-hardware-unclassified', browser: navigator.userAgent, timeOrigin: performance.timeOrigin, secureContext: isSecureContext, records, state: input.state.snapshot() });
function drawLog() { $('count').textContent = `消息数：${records.length}`; $('log').textContent = records.slice(-12).map(x => JSON.stringify(x)).join('\n'); }
const input = new MidiInput({
  requestAccess: options => denied ? Promise.reject(new DOMException('模拟拒绝授权', 'NotAllowedError')) : simulated ? Promise.resolve(mock) : navigator.requestMIDIAccess(options),
  onDevices: ports => { const selected = $('devices').value; $('devices').replaceChildren(...ports.filter(p => p.state === 'connected').map(p => new Option(p.name, p.id))); if (ports.some(p => p.id === selected)) $('devices').value = selected; $('status').textContent = input.port ? `已连接：${input.port.name}` : '未连接输入'; },
  onEvent: event => { records.push({ ...event, handledMs: performance.now(), audioSeconds: null, renderedMs: null }); },
  onState: state => { $('notes').textContent = JSON.stringify(state, null, 2); const record = records.at(-1); if (record && record.renderedMs === null) record.renderedMs = performance.now(); drawLog(); },
});
function action(id, fn) { $(id).onclick = async () => { try { await fn(); } catch (error) { $('status').textContent = `${error.name}：${error.message}`; } }; }
$('mode').textContent = simulated ? '模拟设备 · 不代表实琴通过' : '真实 Web MIDI 接口 · 请选择测试设备';
$('simulation').hidden = !simulated;
$('capability').textContent = `安全上下文：${isSecureContext}；Web MIDI：${typeof navigator.requestMIDIAccess === 'function' ? '支持' : '不支持'}`;
async function permission() { try { $('permission').textContent = `浏览器权限：${(await navigator.permissions.query({ name: 'midi', sysex: false })).state}`; } catch { $('permission').textContent = '浏览器不支持查询 MIDI 权限'; } }
await permission();
action('connect', async () => { denied = false; await input.connect(); await permission(); });
action('select', async () => { await input.select($('devices').value); $('status').textContent = `已连接：${input.port.name}`; });
action('close', async () => { await input.close(); $('status').textContent = '输入已关闭'; });
action('add', () => mock.add(`mock-${nextMockId++}`));
action('remove', () => mock.remove($('devices').value));
action('deny', async () => { await input.dispose(); denied = true; await input.connect(); });
$('scenario').replaceChildren(...cases.map(c => new Option(c.name, c.id)));
action('replay', async () => {
  if (replaying) return;
  const port = input.port; if (!port) throw new Error('请先连接模拟设备');
  const scenario = cases.find(c => c.id === $('scenario').value); replaying = true; $('replay').disabled = true;
  const start = performance.now();
  try { for (const message of scenario.messages) { await new Promise(resolve => setTimeout(resolve, Math.max(0, start + message.at - performance.now()))); if (input.port !== port) break; port.emit(message.data, performance.now()); records.at(-1).scheduledMs = start + message.at; drawLog(); } }
  finally { replaying = false; $('replay').disabled = false; }
});
action('clear', () => { records = []; drawLog(); });
action('export', () => { const url = URL.createObjectURL(new Blob([JSON.stringify(report(), null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'midi-diagnostic.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
// This whole server is test-only; no hooks are shipped in web/ or the image.
window.midiDiagnostic = { input, mock, report, cases };
