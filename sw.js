const CACHE_NAME = 'here-and-now-shell-v1';
const APP_FILES = [
  './', './index.html', './style.css', './history.js', './app.js',
  './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'
];
const APP_URLS = new Set(APP_FILES.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('here-and-now-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope) || (!APP_URLS.has(url.href) && request.mode !== 'navigate')) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) {
        try { await cache.put(request, response.clone()); } catch { /* The live response remains usable if storage is full. */ }
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request) || (request.mode === 'navigate' && await cache.match(new URL('./index.html', self.registration.scope).href));
      if (cached) return cached;
      throw error;
    }
  })());
});
