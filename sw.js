const CACHE = 'logue-v5';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './icons/logue-icon-48.png', './icons/logue-icon-192.png', './icons/logue-icon-512.png',
  './icons/logue-maskable-192.png', './icons/logue-maskable-512.png',
  './icons/logue-icon.svg', './icons/logue-splash-glyph.svg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// 自分のサイトのファイルだけ扱う（Gmail取り込みやフォントは素通し）
// ネット優先・オフライン時は保存版
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    // GitHub Pagesは10分間ブラウザに古い版を残すので、毎回サーバーに新しい版がないか確認する
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
