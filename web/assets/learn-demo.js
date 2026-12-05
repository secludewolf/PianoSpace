// Inline score demonstration player for lesson pages.
// Renders live sheet music via StaffRenderer and plays synthesized piano audio
// from the same MusicXML/MXL score with real-time note highlighting and strict
// single-active audio mutual exclusion.
import { createPracticeAudioBank, j as audioNow, y as decodeScoreBytes, _ as parseScore } from './index-CP54DnDJ.js';
import { scoreForPlayback } from './score-hands.js';
import { beatAtSeconds, scoreSeconds } from './waterfall-model.js';

let activeController = null;
let sharedBankPromise = null;
let tableModulePromise = null;
let playerModulePromise = null;

function getTableModule() {
  if (!tableModulePromise) tableModulePromise = import('./table-CqKatb6L.js');
  return tableModulePromise;
}

function getPlayerModule() {
  if (!playerModulePromise) playerModulePromise = import('./page-Do55fU4S.js');
  return playerModulePromise;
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
  badge.textContent = '谱例实时试听';
  const heading = document.createElement('strong');
  heading.textContent = title || '谱例示范';
  head.append(badge, heading);

  const scoreBox = document.createElement('div');
  scoreBox.className = 'learn-demo-score';
  const scorePlaceholder = document.createElement('span');
  scorePlaceholder.className = 'learn-meta';
  scorePlaceholder.textContent = '滚动到此处自动加载乐谱（或点击试听立即加载）';
  scoreBox.append(scorePlaceholder);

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

  let looping = false;
  const loopBtn = document.createElement('button');
  loopBtn.type = 'button';
  loopBtn.className = 'btn learn-demo-loop-btn';
  loopBtn.textContent = '循环';
  loopBtn.setAttribute('aria-pressed', 'false');
  loopBtn.onclick = () => {
    looping = !looping;
    loopBtn.setAttribute('aria-pressed', String(looping));
    loopBtn.classList.toggle('is-active', looping);
  };

  const BASE_SPEEDS = [0.5, 0.75, 0.9, 1, 1.25];
  const validDefault = typeof defaultSpeed === 'number' && Number.isFinite(defaultSpeed) && defaultSpeed >= 0.25 && defaultSpeed <= 1.5
    ? Math.round(defaultSpeed * 100) / 100
    : 1;
  const SPEED_OPTIONS = BASE_SPEEDS.includes(validDefault)
    ? BASE_SPEEDS
    : [...BASE_SPEEDS, validDefault].sort((a, b) => a - b);
  let currentSpeed = validDefault;

  const speedWrap = document.createElement('div');
  speedWrap.className = 'learn-inline-field';
  const speedText = document.createElement('span');
  speedText.className = 'learn-speed-label';
  speedText.textContent = '速度';
  const speedGroup = document.createElement('div');
  speedGroup.className = 'learn-speed-group';
  speedGroup.setAttribute('role', 'group');
  speedGroup.setAttribute('aria-label', '示范速度');
  const speedButtons = new Map();
  const syncSpeedButtons = () => {
    for (const [val, btn] of speedButtons) {
      const active = val === currentSpeed;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  };
  for (const v of SPEED_OPTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'learn-speed-chip';
    btn.dataset.speed = String(v);
    btn.textContent = `${v}×`;
    speedButtons.set(v, btn);
    speedGroup.append(btn);
  }
  syncSpeedButtons();
  speedWrap.append(speedText, speedGroup);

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

  controls.append(playBtn, stopBtn, loopBtn, speedWrap, clock);
  container.append(head, scoreBox, controls, progressTrack, status);

  let timeline = null;
  let renderer = null;
  let loadPromise = null;
  let totalSeconds = 0;
  let playing = false;
  let pausedAt = 0; // score seconds at 1x
  let startAudioTime = 0;
  let startScoreSeconds = 0;
  let rafId = 0;
  let disposed = false;
  let scheduledVoices = [];

  async function ensureLoaded() {
    if (timeline) return timeline;
    if (!loadPromise) {
      loadPromise = (async () => {
        const res = await fetch(scoreUrl, { cache: 'no-store' });
        if (!res.ok) throw new Error('无法加载示范谱例');
        const bytes = await res.arrayBuffer();
        const filename = scoreUrl.split('/').at(-1) || `demo.${format}`;
        const decoded = decodeScoreBytes(bytes, filename, format);
        const parsed = parseScore(decoded);
        const [{ o: buildTimeline }, { StaffRenderer }] = await Promise.all([getTableModule(), getPlayerModule()]);
        if (disposed) return null;
        timeline = buildTimeline(scoreForPlayback(parsed));
        if (!timeline.events.length) throw new Error('示范谱例中没有可演奏的音符');
        totalSeconds = scoreSeconds(timeline, timeline.total);
        clock.textContent = `${formatClock(pausedAt)} / ${formatClock(totalSeconds)}`;
        scoreBox.replaceChildren();
        renderer = new StaffRenderer(scoreBox, parsed, () => 0.85);
        await renderer.load(decoded);
        return timeline;
      })().catch(error => {
        loadPromise = null;
        if (!disposed) {
          scoreBox.replaceChildren();
          const err = document.createElement('span');
          err.className = 'form-error';
          err.textContent = error.message || '乐谱渲染失败';
          scoreBox.append(err);
        }
        throw error;
      });
    }
    return loadPromise;
  }

  function highlightAt(scoreSec) {
    if (!renderer || !timeline) return;
    if (!playing) {
      renderer.highlightNotes(new Map());
      if (pausedAt <= 0) renderer.setPosition(0, 0, false);
      return;
    }
    const beat = beatAtSeconds(timeline, scoreSec);
    const inst = timeline.instances.findLast(item => item.start <= beat) || timeline.instances[0];
    if (inst) renderer.setPosition(inst.measure, Math.max(0, beat - inst.start), true);
    const active = new Map();
    for (const v of timeline.visuals) {
      if (v.start <= beat && v.end > beat) active.set(v.noteIndex, v.hand);
    }
    renderer.highlightNotes(active);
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
      highlightAt(0);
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
      highlightAt(pausedAt);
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
      const [tl, bank] = await Promise.all([ensureLoaded(), getAudioBank()]);
      if (disposed || !tl) return;
      clearAudio();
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
        highlightAt(pos);
        if (pos >= totalSeconds) {
          if (looping && !disposed) {
            void playFrom(0);
            return;
          }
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
  for (const [val, btn] of speedButtons) {
    btn.onclick = () => {
      if (val === currentSpeed) return;
      const oldSpeed = currentSpeed;
      currentSpeed = val;
      syncSpeedButtons();
      if (playing) {
        const pos = startScoreSeconds + Math.max(0, (audioNow() - startAudioTime) * oldSpeed);
        void playFrom(pos);
      }
    };
  }

  // Lazily render sheet music when the demo block enters (or nears) the viewport,
  // keeping 5-10 exercise long lessons snappy on initial open while preserving instant click-to-play.
  let observer = null;
  const triggerLoad = () => {
    if (disposed || loadPromise) return;
    if (scorePlaceholder.isConnected) scorePlaceholder.textContent = '正在渲染乐谱…';
    void ensureLoaded().catch(() => {});
  };
  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer?.disconnect();
        observer = null;
        triggerLoad();
      }
    }, { rootMargin: '240px 0px' });
    observer.observe(container);
  } else {
    triggerLoad();
  }

  return {
    stop: () => controller.stop(),
    dispose() {
      disposed = true;
      observer?.disconnect();
      observer = null;
      controller.stop();
      try { renderer?.destroy(); } catch {}
      renderer = null;
    },
  };
}
