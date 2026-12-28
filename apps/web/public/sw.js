// Only the offline page is stored. App pages and data are never cached.
self.addEventListener("install", (e) => e.waitUntil(caches.open("offline-v1").then((c) => c.add("/offline.html")).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
});
