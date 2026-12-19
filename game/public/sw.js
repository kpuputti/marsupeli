// Offline play. Installing caches every file of the build (the list and the
// cache name are filled in by the build, see vite.config.js), so the game
// works offline from the first visit, also on the first home-screen launch.
// Pages: network first (so updates arrive). Everything else: cache first
// (file names are hashed by the build).
const FILES = self.__PRECACHE || [];
const CACHE = `marsupeli-${self.__VERSION || 'dev'}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', ...FILES])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      // only a good start page replaces the cached one (not a 404 page)
      if (res.ok && !res.redirected && new URL(req.url).pathname === new URL('./', location).pathname) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then((c) => c.put('./', copy)));
      }
      return res;
    }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy))); }
    return res;
  })));
});
