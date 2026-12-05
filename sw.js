const CACHE = 'mein-training-v1.7.2-dev-images-1';
const CACHE_PREFIX = 'mein-training-';
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./programm-a-1.png", "./programm-a-2.png", "./programm-a-3.png", "./programm-a-4.png", "./programm-b-1.png", "./programm-b-2.png", "./programm-b-3.png", "./programm-b-4.png", "./programm-b-5.png", "./programm-c-1.png", "./programm-c-2.png", "./programm-c-3.png", "./programm-c-4.png", "./programm-c-5.png","./AV-001-Alex.png","./AV-002-Emma.png","./AV-003-Malik.png","./AV-004-Amara.png","./AV-005-Kenji.png","./AV-006-Mei.png","./AV-007-Arjun.png","./AV-008-Maya.png"];
const APP_SCOPE = self.registration.scope;
const OWN_ASSET_URLS = new Set(ASSETS.map(path => new URL(path, APP_SCOPE).href));

self.addEventListener('install', event => {
  const requests = ASSETS.map(path => new Request(new URL(path, APP_SCOPE), { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(requests)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(APP_SCOPE)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && OWN_ASSET_URLS.has(request.url)) {
        const copy = response.clone();
        try { await (await caches.open(CACHE)).put(request, copy); }
        catch (_) { /* A missing cache must not break online use. */ }
      }
      return response;
    } catch (_) {
      try {
        const cached = await (await caches.open(CACHE)).match(request);
        if (cached) return cached;
      } catch (_) { /* An unavailable cache is equivalent to an offline miss. */ }
      return Response.error();
    }
  })());
});
