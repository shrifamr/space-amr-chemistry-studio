const CACHE_NAME = 'space-amr-v4';
const ASSETS = [
  './',
  './index.html',
  './404.html',
  './css/styles.css',
  './js/db-loader.js',
  './js/labs/math-core.js',
  './js/app.js',
  './data/compounds.json',
  './data/fluids.json',
  './data/spectra_ref.json',
  './data/compatibility.json',
  './docs/guide.html',
  './docs/database.html',
  './manifest.json',
  './preview.svg'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
