const CACHE = 'tripwise-app-v6';
const APP_SHELL = [
  './',
  './index.html',
  './travel.css?v=20261218-1',
  './travel.js?v=20261218-1',
  './travel-scene.mjs?v=20261217-2',
  './route-map.mjs?v=20261218-1',
  new Request('./amap-config.js', { cache: 'reload' }),
  './manifest.webmanifest',
  './vendor/three.module.js',
  './vendor/three.core.js',
  './images/tripwise/icon.svg',
  './images/tripwise/app-icon-192.png',
  './images/tripwise/app-icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE);
        cache.put(request, response.clone());
      }
      return response;
    } catch {
      const cached = await caches.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    }
  })());
});
