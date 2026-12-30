/* sw.js - the service worker. It keeps a copy of every file on the phone, so
   the app opens without internet after the first visit.
   Change VERSION whenever you publish new files, or phones keep the old ones. */
const VERSION = 'backtrack-2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/math.js', 'js/graph.js', 'js/items.js', 'js/items-school.js', 'js/items-college.js', 'js/syllabus.js', 'js/problems.js', 'js/problems-more.js', 'js/engine.js', 'js/lessons.js', 'js/lessons-more.js', 'js/widgets.js', 'js/widgets-more.js', 'js/sim.js', 'js/store.js', 'js/ui.js', 'js/app.js',
  'fonts/rajdhani-latin-600.woff2', 'fonts/rajdhani-latin-700.woff2', 'fonts/rajdhani-devanagari-700.woff2',
  'fonts/hind-latin-400.woff2', 'fonts/hind-latin-600.woff2', 'fonts/hind-devanagari-400.woff2', 'fonts/hind-devanagari-600.woff2',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('backtrack-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
