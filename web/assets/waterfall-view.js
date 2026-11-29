import { j as audioNow, I as outputLatency } from './index-CP54DnDJ.js';
import { readPlayerFrame, readScoreSystem } from './waterfall-player.js';
import { projectWindow, tempoAt, scoreSeconds } from './waterfall-model.js';

const colors = { L: '#2dd4a8', R: '#f5a623' };
const modes = [['sheet', '谱面'], ['combined', '三段同屏'], ['waterfall', '瀑布流']];
const THEME_KEY = 'pianospace.player.theme.v1';

export function mountWaterfall({ root, toolbar, scoreWrap, keyboardWrap, timeline, songKey,
  transport, keyboard, getRenderer, getShown, restoreRange, onLayout, setMetronome, courseSession = null }) {
  const key = `pianospace.waterfall.view.v1:${songKey}`;
  let mode = 'sheet';
  if (courseSession && modes.some(([id]) => id === courseSession.layout)) {
    mode = courseSession.layout;
  } else {
    try { const saved = localStorage.getItem(key); if (modes.some(([id]) => id === saved)) mode = saved; } catch {}
  }
  const switcher = document.createElement('div');
  switcher.className = 'waterfall-switch'; switcher.setAttribute('aria-label', '观看布局');
  const buttons = modes.map(([id, label]) => {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = label;
    button.addEventListener('click', () => setLayout(id));
    switcher.append(button); return button;
  });
  toolbar.append(switcher);
  let darkTheme = false;
  try { darkTheme = localStorage.getItem(THEME_KEY) === 'dark'; } catch {}
  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'player-theme-btn';
  themeBtn.setAttribute('aria-label', '切换护眼暗色模式');
  function syncTheme() {
    root.classList.toggle('is-dark', darkTheme);
    themeBtn.setAttribute('aria-pressed', String(darkTheme));
    themeBtn.textContent = darkTheme ? '☀ 亮色' : '☾ 护眼';
  }
  themeBtn.addEventListener('click', () => {
    darkTheme = !darkTheme;
    try { localStorage.setItem(THEME_KEY, darkTheme ? 'dark' : 'light'); } catch {}
    syncTheme();
  });
  syncTheme();
  toolbar.append(themeBtn);
  const extras = document.createElement('div'); extras.className = 'waterfall-extras';
  const progress = document.createElement('span'); progress.title = '谱面时间进度（原速），不计预备拍与循环空拍';
  const bpm = document.createElement('span');
  const metronome = document.createElement('button'); metronome.type = 'button'; metronome.textContent = '节拍器';
  metronome.addEventListener('click', () => setMetronome(!transport.opts.metronome));
  extras.append(progress, bpm, metronome); root.querySelector('.controls').append(extras);
  const region = document.createElement('section'); region.className = 'waterfall-region';
  region.setAttribute('aria-label', '音符瀑布流，预览 4 个四分拍');
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  const status = document.createElement('div'); status.className = 'waterfall-status';
  status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  region.append(canvas, status); root.insertBefore(region, keyboardWrap);
  const hint = document.createElement('button'); hint.className = 'waterfall-landscape';
  hint.textContent = '横屏观看更清晰 · 关闭'; hint.type = 'button';
  hint.addEventListener('click', () => hint.remove()); region.append(hint);
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, systemSignature = '', lastStatus = '';
  const observer = new ResizeObserver(() => { w = 0; systemSignature = ''; });
  observer.observe(region);

  function setLayout(next) {
    mode = next; root.dataset.waterfall = mode;
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(modes[index][0] === mode)));
    region.hidden = mode === 'sheet';
    extras.hidden = mode === 'sheet';
    if (mode !== 'combined') {
      const scroller = getRenderer().scroller;
      scroller.style.removeProperty('--score-fit');
      scroller.style.removeProperty('--score-fit-height');
    }
    keyboard.waterfallLabels = mode !== 'sheet';
    restoreRange();
    if (!courseSession) try { localStorage.setItem(key, mode); } catch {}
    systemSignature = ''; w = 0; onLayout();
  }

  function update(next) {
    if (mode === 'sheet') return;
    const renderer = getRenderer();
    const frame = readPlayerFrame(transport, audioNow() - outputLatency(), getShown());
    const time = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    progress.textContent = `${time(scoreSeconds(timeline, frame.position))} / ${time(scoreSeconds(timeline, timeline.total))}`;
    bpm.textContent = `BPM ${Math.round(tempoAt(timeline, frame.position) * frame.currentSpeed)}`;
    metronome.setAttribute('aria-pressed', String(Boolean(transport.opts.metronome)));
    const instance = timeline.instances.findLast(item => item.start <= frame.position);
    const system = mode === 'combined' && instance && readScoreSystem(renderer, instance.measure, true);
    if (system) {
      const margin = root.dataset.practice && root.dataset.practice !== 'demo' ? 34 : 20;
      const top = Math.max(0, Math.floor(system.top - margin));
      const available = scoreWrap.clientHeight;
      const required = Math.ceil(system.bottom - top + 20);
      const scale = available > 0 ? Math.min(1, available / required) : 1;
      const scroller = renderer.scroller;
      const signature = `${system.index}:${system.top}:${system.bottom}:${available}`;
      if (signature !== systemSignature || !scroller.style.getPropertyValue('--score-fit')) {
        scroller.style.setProperty('--score-fit', String(scale));
        scroller.style.setProperty('--score-fit-height', `${Math.floor(available / scale)}px`);
      }
      const target = Math.min(top, Math.max(0, renderer.scroller.scrollHeight - renderer.scroller.clientHeight));
      if (signature !== systemSignature || Math.abs(renderer.scroller.scrollTop - target) > 1) {
        renderer.scroller.scrollTop = target;
        systemSignature = signature;
      }
    }
    const rect = region.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!rect.width || !rect.height) return;
    if (w !== rect.width || h !== rect.height || canvas.width !== Math.round(rect.width * dpr)) {
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      keyboard.resize();
    }
    const projection = projectWindow(timeline, frame);
    ctx.fillStyle = '#24292d'; ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 1;
    for (const geometry of keyboard.geom.values()) {
      ctx.strokeStyle = geometry.black ? '#ffffff08' : '#ffffff18';
      ctx.beginPath(); ctx.moveTo(geometry.x, 0); ctx.lineTo(geometry.x, h); ctx.stroke();
    }
    const y = distance => h - distance * h / 4;
    for (const tick of projection.grid) {
      ctx.strokeStyle = tick.accent ? '#ffffff38' : '#ffffff12';
      ctx.beginPath(); ctx.moveTo(0, y(tick.distance)); ctx.lineTo(w, y(tick.distance)); ctx.stroke();
    }
    const down = new Map();
    for (const note of projection.notes) {
      const geometry = keyboard.geom.get(note.midi); if (!geometry) continue;
      const otherHand = projection.notes.some(other => other.hand !== note.hand && other.midi === note.midi &&
        Math.min(other.endDistance, note.endDistance) > Math.max(other.startDistance, note.startDistance));
      const width = geometry.w / (otherHand ? 2 : 1);
      const x = geometry.x + (otherHand && note.hand === 'R' ? width : 0);
      const top = Math.max(0, y(note.endDistance)), bottom = Math.min(h, y(note.startDistance));
      if (bottom <= top) continue;
      ctx.fillStyle = colors[note.hand];
      ctx.beginPath(); ctx.roundRect(x + 1, top, Math.max(1, width - 2), bottom - top, 3); ctx.fill();
      if (note.startDistance <= 0 && note.endDistance > 0 && !['countIn', 'loopGap', 'ended'].includes(frame.phase)) {
        const hands = down.get(note.midi) ?? {}; hands[note.hand] = note.finger; down.set(note.midi, hands);
      }
    }
    for (const boundary of projection.boundaries) {
      ctx.fillStyle = '#dce5e9'; ctx.font = '12px sans-serif';
      ctx.fillText(boundary.kind === 'loop' ? '↩ 循环' : '↩ 反复', 12, Math.max(16, y(boundary.distance) - 4));
    }
    ctx.fillStyle = '#dce5e9'; ctx.font = '12px sans-serif'; ctx.fillText('发声线', 10, h - 7);
    ctx.fillStyle = '#dce5e9'; ctx.fillRect(0, h - 2, w, 2);
    keyboard.update({ down, next: frame.phase === 'ended' ? new Map() : next });
    const text = frame.phase === 'ended' ? '播放结束' : frame.phase === 'countIn' ? `预备拍 ${frame.countdown}` :
      frame.phase === 'loopGap' ? `循环空拍 ${frame.countdown}` : '预览 4 个四分拍';
    if (lastStatus !== text) { status.textContent = text; lastStatus = text; }
  }
  setLayout(mode);
  return { update, get mode() { return mode; }, destroy() {
    keyboard.waterfallLabels = false;
    root.classList.remove('is-dark');
    observer.disconnect(); region.remove(); switcher.remove(); themeBtn.remove(); extras.remove(); delete root.dataset.waterfall;
  } };
}
