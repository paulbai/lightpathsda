/*
  LightPath SDA — service worker (v5).

  Strategy (deploy-safe):
  * Navigations (HTML): NETWORK-FIRST, falling back to cache only when
    offline. Never serve a stale shell when the network is available — a
    cached shell can reference build chunks that no longer exist after a
    redeploy (this caused white-screen "Application error" crashes in v2).
  * Immutable/versioned assets (_next/static, fonts, icons, Bible JSON):
    cache-first — safe because filenames are hashed or content-stable.
  * Calendar API: stale-while-revalidate (24h-ish freshness is fine).
  * Chat/API: untouched — always network.
*/
const CACHE = "lightpath-v5";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never intercept chat / streaming.
  if (url.pathname.includes("/chat")) return;

  // Admin pages may be session-protected. Never retain their HTML (or a
  // historic token-bearing URL) in Cache Storage.
  if (url.pathname.startsWith("/admin")) return;

  // Pages: network-first; cached copy only as an offline fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/"))),
    );
    return;
  }

  // Calendar API: stale-while-revalidate.
  if (url.pathname.includes("/calendar/events")) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
    return;
  }

  // Immutable same-origin assets: cache-first.
  const isImmutable =
    url.origin === self.location.origin &&
    (url.pathname.startsWith("/_next/static/") ||
      url.pathname.startsWith("/fonts/") ||
      url.pathname.startsWith("/icons/") ||
      url.pathname.startsWith("/bible/kjv/") ||
      url.pathname.startsWith("/bible/web/") ||
      url.pathname.startsWith("/library/egw/"));

  if (isImmutable) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const res = await fetch(request);
        if (res.ok) cache.put(request, res.clone());
        return res;
      }),
    );
  }
});
