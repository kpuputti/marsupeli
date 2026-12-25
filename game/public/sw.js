// Offline play. Installing caches every file of the build (the list and the
// cache name are filled in by the build, see vite.config.js), so the game
// works offline from the first visit, also on the first home-screen launch.
// Pages: network first (so updates arrive). Everything else: cache first
// (file names are hashed by the build).
const FILES = self.__PRECACHE || [];
const CACHE = `puipulat-${self.__VERSION || 'dev'}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([new Request('./', { cache: 'reload' }), ...FILES])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // past the browser's HTTP cache (GitHub Pages: max-age=600), so a stale
    // start page never points at files a new deploy removed; on a weak
    // connection the cached page answers after 4 s
    const net = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
      // only a good start page replaces the cached one (not a 404 page)
      if (res.ok && !res.redirected && new URL(req.url).pathname === new URL('./', location).pathname) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then((c) => c.put('./', copy)));
      }
      return res;
    });
    const slow = new Promise((ok) => setTimeout(ok, 4000)).then(() => caches.match('./')).then((hit) => hit || net);
    e.respondWith(Promise.race([net.catch(() => caches.match('./')), slow]));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy))); }
    return res;
  })));
});
