// 钢琴练习 service worker
// - /api/ 一律直接走网络，绝不缓存
// - 采样：cache-first（单独缓存，跨版本保留）
// - /assets/（带哈希的构建产物）：cache-first
// - 页面与其它壳文件：network-first，离线时用缓存
const BUILD = 'pianospace-2aadf1d297c3';
const SHELL = `piano-shell-${BUILD}`;
const SAMPLES = 'piano-samples-v1';
const ASSETS = ['/assets/index-CP54DnDJ.js', '/assets/index-GEgUKeLJ.css', '/assets/page-Do55fU4S.js', '/assets/stats-page-DPUXxWQ1.js', '/assets/table-CqKatb6L.js']; // 构建时写入带哈希的 JS/CSS
const PRECACHE = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-180.png', '/icons/icon-192.png', ...ASSETS];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== SAMPLES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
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
  } else {
    event.respondWith(networkFirst(req));
  }
});
