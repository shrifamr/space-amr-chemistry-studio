const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const assets = [...sw.matchAll(/'(\.\/[^']+)'/g)].map(m => m[1]);
assert(assets.length >= 15, 'sw.js must cache core assets');
assets.forEach(a => {
  const full = path.join(root, a.slice(2));
  assert(fs.existsSync(full), 'Missing sw.js asset on disk: ' + a);
});

const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const srcs = [...idx.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]).filter(s => !s.startsWith('http'));
assert.strictEqual(new Set(srcs).size, srcs.length, 'Duplicate <script src> in index.html');
srcs.forEach(s => {
  assert(fs.existsSync(path.join(root, s)), 'Missing script file referenced by index.html: ' + s);
});

console.log(`PASS: ${assets.length} / ${assets.length} PWA sw.js assets & ${srcs.length} index.html scripts verified on disk.`);
