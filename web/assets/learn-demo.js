// Inline score demonstration player for lesson pages.
// Reuses the pinned MusicXML/MXL parser, cross-staff hand correction, timeline
// builder, and Salamander piano sample bank with strict single-active audio.
import { createPracticeAudioBank, j as audioNow, y as decodeScoreBytes, _ as parseScore } from './index-CP54DnDJ.js';
import { scoreForPlayback } from './score-hands.js';
import { scoreSeconds } from './waterfall-model.js';

let activeController = null;
let sharedBankPromise = null;
let tableModulePromise = null;

function getTableModule() {
  if (!tableModulePromise) tableModulePromise = import('./table-CqKatb6L.js');
  return tableModulePromise;
}

export function stopActiveDemo() {
  if (activeController) {
    activeController.stop();
    activeController = null;
  }
}

async function getAudioBank() {
  if (!sharedBankPromise) {
    sharedBankPromise = createPracticeAudioBank().catch(error => {
      sharedBankPromise = null;
      throw error;
    });
  }
  return sharedBankPromise;
}

function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function mountDemoBlock(container, { title, scoreUrl, format, defaultSpeed = 1 }) {
  container.classList.add('learn-card', 'learn-demo-card');
  const head = document.createElement('div');
  head.className = 'learn-card-head';
  const badge = document.createElement('span');
  badge.className = 'learn-badge learn-badge-demo';
  badge.textContent = '示范试听';
  const heading = document.createElement('strong');
  heading.textContent = title || '谱例示范';
  head.append(badge, heading);

  const controls = document.createElement('div');
  controls.className = 'learn-demo-controls';
  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'btn primary';
  playBtn.textContent = '试听示范';

  const stopBtn = document.createElement('button');
  stopBtn.type = 'button';
  stopBtn.className = 'btn';
  stopBtn.textContent = '停止';
  stopBtn.disabled = true;

  const speedLabel = document.createElement('label');
  speedLabel.className = 'learn-inline-field';
  speedLabel.append(document.createTextNode('速度 '));
  const speedSelect = document.createElement('select');
  speedSelect.className = 'input learn-speed-select';
  speedSelect.setAttribute('aria-label', '示范速度');
  for (const v of [0.5, 0.75, 0.8, 1, 1.25]) {
    const opt = document.createElement('option');
    opt.value = String(v);
    opt.textContent = `${v}×`;
    speedSelect.append(opt);
  }
  speedSelect.value = [0.5, 0.75, 0.8, 1, 1.25].includes(defaultSpeed) ? String(defaultSpeed) : '1';
  speedLabel.append(speedSelect);

  const clock = document.createElement('span');
  clock.className = 'learn-demo-clock';
  clock.textContent = '0:00 / 0:00';

  const status = document.createElement('div');
  status.className = 'learn-demo-status';
  status.setAttribute('role', 'status');

  const progressTrack = document.createElement('div');
  progressTrack.className = 'learn-demo-progress';
  const progressBar = document.createElement('div');
  progressBar.className = 'learn-demo-progress-bar';
  progressTrack.append(progressBar);

  controls.append(playBtn, stopBtn, speedLabel, clock);
  container.append(head, controls, progressTrack, status);

  let timeline = null;
  let totalSeconds = 0;
  let playing = false;
  let pausedAt = 0; // score seconds at 1x
  let startAudioTime = 0;
  let startScoreSeconds = 0;
  let currentSpeed = Number(speedSelect.value) || 1;
  let rafId = 0;
  let disposed = false;
  let scheduledVoices = [];

  async function ensureTimeline() {
    if (timeline) return timeline;
    status.textContent = '正在加载谱例…';
    const res = await fetch(scoreUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error('无法加载示范谱例');
    const bytes = await res.arrayBuffer();
    const filename = scoreUrl.split('/').at(-1) || `demo.${format}`;
    const decoded = decodeScoreBytes(bytes, filename, format);
    const parsed = parseScore(decoded);
    const { o: buildTimeline } = await getTableModule();
    timeline = buildTimeline(scoreForPlayback(parsed));
    if (!timeline.events.length) throw new Error('示范谱例中没有可演奏的音符');
    totalSeconds = scoreSeconds(timeline, timeline.total);
    clock.textContent = `${formatClock(pausedAt)} / ${formatClock(totalSeconds)}`;
    status.textContent = '';
    return timeline;
  }

  function clearAudio() {
    for (const voice of scheduledVoices) {
      try { voice.stop(audioNow()); } catch {}
    }
    scheduledVoices = [];
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function updateUi(currentSec) {
    const clamped = Math.min(totalSeconds, Math.max(0, currentSec));
    clock.textContent = `${formatClock(clamped)} / ${formatClock(totalSeconds)}`;
    progressBar.style.width = totalSeconds > 0 ? `${(clamped / totalSeconds) * 100}%` : '0%';
  }

  const controller = {
    isPlaying() { return playing; },
    stop() {
      playing = false;
      container.dataset.demoPlaying = 'false';
      clearAudio();
      pausedAt = 0;
      playBtn.textContent = '试听示范';
      stopBtn.disabled = true;
      updateUi(0);
      if (activeController === controller) activeController = null;
    },
    pause() {
      if (!playing) return;
      const elapsed = (audioNow() - startAudioTime) * currentSpeed;
      pausedAt = Math.min(totalSeconds, startScoreSeconds + Math.max(0, elapsed));
      playing = false;
      container.dataset.demoPlaying = 'false';
      clearAudio();
      playBtn.textContent = '继续试听';
      stopBtn.disabled = false;
      updateUi(pausedAt);
      if (activeController === controller) activeController = null;
    },
  };
  container.dataset.demoPlaying = 'false';

  async function playFrom(fromScoreSec) {
    if (disposed) return;
    if (activeController && activeController !== controller) {
      activeController.stop();
    }
    playBtn.disabled = true;
    status.textContent = '';
    try {
      const tl = await ensureTimeline();
      const bank = await getAudioBank();
      if (disposed) return;
      clearAudio();
      currentSpeed = Number(speedSelect.value) || 1;
      startScoreSeconds = fromScoreSec >= totalSeconds - 0.05 ? 0 : fromScoreSec;
      startAudioTime = audioNow() + 0.04;
      playing = true;
      container.dataset.demoPlaying = 'true';
      activeController = controller;
      playBtn.textContent = '暂停试听';
      stopBtn.disabled = false;

      for (const ev of tl.events) {
        const evStart = scoreSeconds(tl, ev.start);
        const evEnd = scoreSeconds(tl, ev.end);
        if (evEnd <= startScoreSeconds) continue;
        const relStart = Math.max(0, evStart - startScoreSeconds) / currentSpeed;
        const relEnd = Math.max(relStart + 0.03, (evEnd - startScoreSeconds) / currentSpeed);
        const voice = bank.schedule(ev.midi, startAudioTime + relStart, relEnd - relStart, ev.velocity ?? 0.8);
        scheduledVoices.push(voice);
      }

      const tick = () => {
        if (!playing || disposed) return;
        const pos = startScoreSeconds + Math.max(0, (audioNow() - startAudioTime) * currentSpeed);
        updateUi(pos);
        if (pos >= totalSeconds) {
          controller.stop();
          return;
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } catch (error) {
      status.textContent = error.message || '试听失败';
      controller.stop();
    } finally {
      if (!disposed) playBtn.disabled = false;
    }
  }

  playBtn.onclick = () => {
    if (playing) controller.pause();
    else void playFrom(pausedAt);
  };
  stopBtn.onclick = () => controller.stop();
  speedSelect.onchange = () => {
    currentSpeed = Number(speedSelect.value) || 1;
    if (playing) {
      const pos = startScoreSeconds + Math.max(0, (audioNow() - startAudioTime) * currentSpeed);
      void playFrom(pos);
    }
  };

  return {
    stop: () => controller.stop(),
    dispose() {
      disposed = true;
      controller.stop();
    },
  };
}
