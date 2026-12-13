// Offline support. After one visit online (with face control started once),
// Bol keeps working without internet: app files, fonts and the face model are cached.
// Own files: network first, so updates show at once. Library and model files: cache first.

const VERSION = 'bol-v3';
const SHELL = [
  './',
  './index.html',
  './css/tokens.css',
  './css/app.css',
  './js/main.js',
  './js/board.js',
  './js/face.js',
  './js/icons.js',
  './js/scanner.js',
  './js/settings.js',
  './js/settings-ui.js',
  './js/sound.js',
  './js/speech.js',
  './js/usage.js',
  './js/vocab.js',
  './js/yesno.js',
  './assets/favicon.svg'
];
const CACHE_FIRST_HOSTS = ['cdn.jsdelivr.net', 'storage.googleapis.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) event.respondWith(networkFirst(req));
  else if (CACHE_FIRST_HOSTS.includes(url.hostname)) event.respondWith(cacheFirst(req));
});

async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      const shell = await cache.match('./index.html');
      if (shell) return shell;
    }
    throw err;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
  return res;
}
