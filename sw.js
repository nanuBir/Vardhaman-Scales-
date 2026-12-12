// Service Worker for PWA offline shell caching
const CACHE_NAME = "vardhaman-v11";
const ASSETS = [
  "./",
  "./index.html",
  "./styles/tokens.css",
  "./styles/base.css",
  "./styles/layout.css",
  "./styles/components.css",
  "./styles/glass.css",
  "./styles/print.css",
  "./core/config.js",
  "./core/state.js",
  "./core/theme.js",
  "./core/router.js",
  "./core/ui.js",
  "./core/utils.js",
  "./core/search.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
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
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
