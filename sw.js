// Keeps a copy of the app on the phone so it opens with no signal.
// Change VERSION whenever any file changes, or phones keep the old copy.
const VERSION = 'almanac-6';
const FILES = ['./', 'style.css', 'puzzles.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/niconne.woff2', 'fonts/sofia.woff2', 'fonts/goudy-bookletter-1911.woff2', 'art/teacup.png', 'art/pitcher.png', 'art/bottle.png', 'art/boots.png', 'art/bible.png', 'art/books.png', 'art/spools.png', 'art/seal.png', 'art/heather.png', 'art/butterfly.png', 'art/bird.png', 'art/rabbit.png', 'art/hedgehog.png',
  ...['winter', 'spring', 'summer', 'autumn', 'calendar', 'lists', 'puzzles', 'rabbits', 'cover', 'paper', 'cloth', 'tab-today', 'tab-cal', 'tab-lists', 'tab-parlor', 'tab-cup', 'cam-today', 'cam-cal', 'cam-lists', 'cam-parlor', 'cam-cup'].map(n => `art/${n}.jpg`)];
self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('almanac-') && k !== VERSION).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
