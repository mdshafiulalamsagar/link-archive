/* ============================================================
   The Archive — service worker
   - Caches the app shell so the PWA opens offline / fast
   - Never caches Firebase requests (Auth, Firestore, Google APIs)
     so login and data stay live
   - Network-first for HTML (so updates propagate quickly)
   - Cache-first for the static assets
   ============================================================ */

const CACHE_VERSION = 'archive-v1';
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon.svg'
];

/* Hosts we never touch (Firebase, Google auth, fonts CDN) */
const BYPASS_HOSTS = [
  'firebaseio.com',
  'googleapis.com',
  'gstatic.com',
  'google.com',
  'firebase.com',
  'firebaseapp.com'
];

/* ---------- Install: pre-cache the shell ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

/* ---------- Activate: drop old caches ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

/* ---------- Fetch: strategy per request ---------- */
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Only handle same-origin GET requests
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // Skip cross-origin requests (Firebase, Google, fonts, etc.)
  if (url.origin !== self.location.origin) return;

  // Skip the Firebase/Google domains even if proxied on same origin
  if (BYPASS_HOSTS.some((h) => url.hostname.includes(h))) return;

  // HTML navigations: network-first, fall back to cached shell
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Static assets: cache-first
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => cached);
    })
  );
});