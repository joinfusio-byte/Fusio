// Only the offline page is stored. App pages and data are never cached.
self.addEventListener("install", (e) => e.waitUntil(caches.open("offline-v2").then((c) => c.add("/offline.html")).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.delete("offline-v1").then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
});
self.addEventListener("push", (e) => {
  const data = e.data?.json() ?? {};
  e.waitUntil(self.registration.showNotification(data.title ?? "Fusio", { body: data.body, icon: "/icon-192.png", data: data.url ?? "/" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow(e.notification.data));
});
