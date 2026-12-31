const CACHE_NAME = "ggrc-devotional-v4";
const CORE_ASSETS = ["/", "/archive", "/join"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate" || request.headers.get("accept")?.includes("text/html")) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return res;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

// Automatic Morning Daily Devotional & Custom Flyer Push Notification
self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data = {
    title: "GGRC Daily Devotional",
    body: "Today's devotional is ready. Tap to read & pray.",
    url: "/",
    icon: "/api/pwa-icon?size=192",
    badge: "/api/pwa-icon?size=192",
    image: undefined,
    tag: "ggrc-daily-devotional",
  };

  try {
    data = { ...data, ...event.data.json() };
  } catch {
    data.body = event.data.text();
  }

  const resolveAsset = (val) => {
    if (!val || typeof val !== "string") return undefined;
    try {
      return new URL(val, self.location.origin).href;
    } catch {
      return undefined;
    }
  };

  const options = {
    body: data.body,
    icon: resolveAsset(data.icon) || resolveAsset("/api/pwa-icon?size=192"),
    badge: resolveAsset(data.badge) || resolveAsset("/api/pwa-icon?size=192"),
    tag: data.tag || "ggrc-daily-devotional",
    renotify: true,
    data: { url: data.url || "/" },
  };

  const imageUrl = resolveAsset(data.image);
  if (imageUrl) {
    options.image = imageUrl;
  }

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/";

  event.waitUntil(
    (async () => {
      let resolved;
      try {
        resolved = new URL(targetUrl, self.location.origin);
      } catch {
        resolved = new URL("/", self.location.origin);
      }

      if (resolved.origin !== self.location.origin) {
        return self.clients.openWindow(resolved.href);
      }

      const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of clients) {
        if ("focus" in client) {
          client.navigate(resolved.href);
          return client.focus();
        }
      }
      return self.clients.openWindow(resolved.href);
    })()
  );
});
