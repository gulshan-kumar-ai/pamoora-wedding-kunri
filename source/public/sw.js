// Versioned service worker for fast repeat opens and reloads on Android/iOS mobile apps.
// Build stamp is updated by vite.config.js during build so new releases replace stale caches.
const CACHE_NAME = 'pamoora-wedding-__BUILD_ID__';
const IS_DISABLED =
  CACHE_NAME.includes('__BUILD_ID__') || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(self.location.hostname);

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
];

self.addEventListener('install', (event) => {
  if (IS_DISABLED) {
    self.skipWaiting();
    return;
  }
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  if (IS_DISABLED) {
    event.waitUntil(
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pamoora-wedding-')).map((k) => caches.delete(k))))
        .then(() => self.registration.unregister())
        .then(() => self.clients.claim()),
    );
    return;
  }
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('pamoora-wedding-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirstWithTimeout(request, timeoutMs = 2500) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });

  const networkPromise = fetch(request, { cache: 'no-cache' }).then((response) => {
    if (response && response.ok && response.type === 'basic') {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  });

  if (!cached) {
    return networkPromise;
  }

  return Promise.race([
    networkPromise.catch(() => cached),
    new Promise((resolve) => setTimeout(() => resolve(cached), timeoutMs)),
  ]);
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok && response.type === 'basic') {
    cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  if (IS_DISABLED) return;
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.headers.has('range')) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (request.mode === 'navigate' || url.pathname === self.registration.scope || url.pathname.endsWith('/index.html')) {
    event.respondWith(networkFirstWithTimeout(request, 2500));
    return;
  }

  event.respondWith(cacheFirst(request));
});
