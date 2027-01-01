const CACHE_NAME = 'space-amr-v29';
const ASSETS = [
  './', './index.html', './404.html', './css/styles.css',
  './js/db-loader.js', './js/labs/math-core.js', './js/labs/math-pro.js',
  './js/labs/mol-io.js', './js/labs/process-thermo.js', './js/labs/safety-reports.js',
  './js/app.js', './js/labs/phase1-ui.js', './js/labs/phase2-ui.js',
  './js/labs/phase3-ui.js', './js/labs/phase4-ui.js', './js/labs/chem-bg.js', './js/labs/ptable-pro.js', './js/labs/cmd-palette.js', './js/labs/ptable-v12.js', './js/labs/flowsheet-v2.js', './js/labs/pyodide-lab.js', './js/labs/step-solver.js', './js/labs/v2-dock.js', './js/labs/v2-polish.js', './js/labs/stoich-engine.js', './js/labs/lab-prep.js', './js/labs/dock-smooth.js',
  './data/compounds.json', './data/elements_118.json', './data/fluids.json', './data/spectra_ref.json',
  './data/compatibility.json', './docs/guide.html', './docs/database.html', './docs/ptable_libraries.html',
  './manifest.json', './preview.svg'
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
