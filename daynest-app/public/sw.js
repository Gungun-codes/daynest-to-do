// public/sw.js
// Daynest Service Worker — PWA caching + push notifications

const CACHE_NAME = "daynest-v1";
const OFFLINE_URL = "/";

// Assets to pre-cache on install
const PRECACHE_ASSETS = [
  "/",
  "/manifest.json",
  "https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap",
];

// ── Install: pre-cache core assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch(() => {
        // Silently fail for external resources
      });
    })
  );
  self.skipWaiting();
});

// ── Activate: clean old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// ── Fetch: Network-first with cache fallback
self.addEventListener("fetch", (event) => {
  // Skip non-GET and chrome-extension requests
  if (event.request.method !== "GET") return;
  if (event.request.url.startsWith("chrome-extension")) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Cache successful responses for same-origin + fonts
        if (
          response.ok &&
          (event.request.url.startsWith(self.location.origin) ||
            event.request.url.includes("fonts.googleapis.com") ||
            event.request.url.includes("fonts.gstatic.com"))
        ) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => {
        // Offline fallback
        return caches.match(event.request).then((cached) => {
          if (cached) return cached;
          // For navigation requests, return the offline page
          if (event.request.mode === "navigate") {
            return caches.match(OFFLINE_URL);
          }
        });
      })
  );
});

// ── Push notifications
self.addEventListener("push", (event) => {
  let data = { title: "Daynest 🐾", body: "Time to check your tasks!" };
  try {
    data = event.data.json();
  } catch (e) {
    data.body = event.data?.text() || data.body;
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-72.png",
      tag: data.tag || "daynest",
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: data.url || "/" },
      actions: data.actions || [],
    })
  );
});

// ── Notification click: open app
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        // Focus existing window if open
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && "focus" in client) {
            return client.focus();
          }
        }
        // Otherwise open new window
        if (clients.openWindow) return clients.openWindow(url);
      })
  );
});

// ── Background sync for scheduled notifications
self.addEventListener("sync", (event) => {
  if (event.tag === "daynest-reminder") {
    event.waitUntil(checkAndNotify());
  }
});

async function checkAndNotify() {
  // This fires when connectivity is restored after background sync
  await self.registration.showNotification("Daynest 🐾", {
    body: "Don't forget your tasks today! Your cat is waiting 🐱",
    icon: "/icons/icon-192.png",
    tag: "daynest-sync",
  });
}
