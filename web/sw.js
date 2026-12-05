// 钢琴练习 service worker
// - /api/ 一律直接走网络，绝不缓存
// - 采样：cache-first（单独缓存，跨版本保留）
// - /assets/（本地构建产物）：cache-first，随 SHELL 版本更新
// - 页面壳：cache-first，避免旧页面混入新模块；其它文件：network-first
const BUILD = 'pianospace-0c3467c08dde';
const SHELL = `piano-shell-${BUILD}`;
const SAMPLES = 'piano-samples-v1';
const ASSETS = ['/assets/index-CP54DnDJ.js', '/assets/index-GEgUKeLJ.css', '/assets/page-Do55fU4S.js', '/assets/stats-page-DPUXxWQ1.js', '/assets/table-CqKatb6L.js', '/assets/theme-tokens.css', '/assets/practice-feedback.js', '/assets/practice-controls.js', '/assets/practice-view.js', '/assets/practice-controller.js', '/assets/practice-model.js', '/assets/practice-wait.js', '/assets/practice-rhythm.js', '/assets/midi-input.js', '/assets/practice.css', '/assets/practice-audio.js', '/assets/score-hands.js', '/assets/waterfall-player.js', '/assets/waterfall-model.js', '/assets/waterfall-view.js', '/assets/waterfall.css', '/assets/library-management.js', '/assets/library-management.css', '/assets/learn-markdown.js', '/assets/learn-demo.js', '/assets/learn-practice.js', '/assets/learn-routes.js', '/assets/learn-view.js', '/assets/learn.css']; // 构建时写入带哈希的 JS/CSS
const PRECACHE = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-180.png', '/icons/icon-192.png', '/builtin/hanon-01.musicxml', ...ASSETS];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL).then((c) => c.addAll(PRECACHE)),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== SAMPLES).map((k) => caches.delete(k)))),
  );
});

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.status === 200) cache.put(req, res.clone());
  return res;
}

async function networkFirst(req) {
  const cache = await caches.open(SHELL);
  try {
    const res = await fetch(req);
    if (res.ok && res.status === 200) cache.put(req, res.clone());
    return res;
  } catch (e) {
    const hit = (await cache.match(req)) || (req.mode === 'navigate' ? await cache.match('/index.html') : null);
    if (hit) return hit;
    throw e;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname.startsWith('/samples/')) {
    event.respondWith(cacheFirst(req, SAMPLES));
  } else if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(req, SHELL));
  } else if (url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(cacheFirst(req, SHELL));
  } else {
    event.respondWith(networkFirst(req));
  }
});
