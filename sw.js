const CACHE_NAME = 'delefary-fast-v4';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './pay.html',
  './admin.html',
  './style.css',
  './app.js',
  './delevary.gpg.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // لا نخزّن طلبات Firebase أو غير GET أو الطلبات الخارجية (مثل خطوط Google)
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.hostname.includes('firebaseio.com')
  ) {
    return;
  }

  const isHtmlRequest =
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    url.pathname.endsWith('.html');

  // صفحات HTML: الشبكة أولاً لتجنب بقاء نسخة قديمة، مع رجوع للكاش عند انقطاع النت
  if (isHtmlRequest) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('./index.html'))
        )
    );
    return;
  }

  // الملفات الثابتة (CSS/JS/صور): Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});