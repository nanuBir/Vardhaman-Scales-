// Service Worker for PWA with robust network-first strategy
const CACHE_NAME = "vardhaman-v16";
const ASSETS = [
  "./",
  "./index.html",
  "./styles/tokens.css",
  "./styles/base.css",
  "./styles/background.css",
  "./styles/layout.css",
  "./styles/components.css",
  "./styles/charts.css",
  "./styles/glass.css",
  "./styles/print.css",
  "./features/dashboard/dashboard.css",
  "./core/config.js",
  "./core/state.js",
  "./core/theme.js",
  "./core/router.js",
  "./core/ui.js",
  "./core/utils.js",
  "./core/search.js",
  "./core/chart-theme.js",
  "./core/demo-data.js",
  "./core/error-overlay.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request).then(cached => cached || caches.match("./index.html")))
  );
});
