// Keeps a copy of the app on the phone so it opens with no signal.
// Change VERSION whenever any file changes, or phones keep the old copy.
const VERSION = 'almanac-2';
const FILES = ['./', 'style.css', 'puzzles.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/im-fell-english.woff2', 'fonts/special-elite.woff2', 'fonts/homemade-apple.woff2', 'fonts/goudy-bookletter-1911.woff2',
  ...['winter', 'spring', 'summer', 'autumn', 'calendar', 'lists', 'parlor', 'settings', 'paper', 'paper-daisy'].map(n => `art/${n}.jpg`)];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('almanac-') && k !== VERSION).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
