// Keeps a copy of the app on the phone so it opens with no signal.
// Change VERSION whenever any file changes, or phones keep the old copy.
const VERSION = 'almanac-1';
const FILES = ['./', 'style.css', 'puzzles.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/caprasimo.woff2', 'fonts/patrick-hand.woff2', 'fonts/goudy-bookletter-1911.woff2'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('almanac-') && k !== VERSION).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
