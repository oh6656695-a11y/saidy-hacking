/* البغدادي تك - service worker
   HTML: network-first (so a new deploy always wins when online)
   assets: cache-first
   bump CACHE_VERSION on every deploy to drop old caches */
const CACHE_VERSION = 'albaghdadi-v19';
const ASSETS = [
  './', './index.html', './pay.html', './faq.html', './curriculum.html', './check.html',
  './course.html', './certificate.html', './testimonials.html', './articles.html',
  './is-my-phone-hacked.html', './protect-accounts-10-minutes.html', './ethical-hacking-tools-2026.html',
  './join.html', './chat.js', './social.js', './site.css', './legacy.css', './pwa.js',
  './me.webp', './og.jpg', './icon-192.png', './icon-512.png', './manifest.json',
  './plex-ar-arabic-400.woff2', './plex-ar-arabic-700.woff2'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_VERSION).then((c) => c.addAll(ASSETS).catch(() => {})));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isHTML) {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
  } else {
    e.respondWith(
      caches.match(req).then((m) => m || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        return res;
      }).catch(() => m))
    );
  }
});
