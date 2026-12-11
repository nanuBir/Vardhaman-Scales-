// Service Worker for PWA offline shell caching
const CACHE_NAME = "shopdesk-v1";
const ASSETS = [
  "/",
  "/index.html",
  "/styles/tokens.css",
  "/styles/base.css",
  "/styles/layout.css",
  "/styles/components.css",
  "/styles/glass.css",
  "/styles/print.css",
  "/core/state.js",
  "/core/theme.js",
  "/core/router.js",
  "/core/ui.js",
  "/core/utils.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
