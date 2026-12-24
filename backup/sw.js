// The card no longer uses a service worker (see src/main.jsx). This file stays at its old address so
// that a guest's browser which still has the old worker finds this one when it checks for a newer
// version: it clears the old worker's saved copies and removes itself. It handles no requests.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.registration.unregister())
      .catch(() => {}),
  );
});
