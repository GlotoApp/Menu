const CACHE_NAME = 'menu-gourmet-v1';
const ASSETS = [
  './',
  './index.html',
  './ajustes.html',
  './productos.html',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Strategy: cache-first for same-origin navigations and app shell, network-first for others
  if (url.origin === location.origin) {
    event.respondWith(
      caches.match(event.request).then(resp => resp || fetch(event.request).then(r => {
        if (r && r.status === 200) caches.open(CACHE_NAME).then(cache => cache.put(event.request, r.clone()));
        return r;
      }).catch(() => caches.match('./index.html')))
    );
  } else {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
  }
});
