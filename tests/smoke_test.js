const fs = require('fs');
const assert = require('assert');
const { execSync } = require('child_process');

const required = [
  'index.html', '404.html', '.nojekyll', 'LICENSE', 'CONTRIBUTING.md', 'README.md',
  'css/styles.css', 'js/app.js', 'js/db-loader.js',
  'data/compounds.json', 'data/fluids.json', 'data/spectra_ref.json',
  'data/compatibility.json', 'docs/guide.html', 'docs/database.html',
  'sw.js', 'manifest.json', 'preview.svg', '.github/workflows/ci.yml'
];
required.forEach(p => assert(fs.existsSync(p), `Missing required file: ${p}`));

execSync('node --check js/app.js');
execSync('node --check js/db-loader.js');
execSync('node --check sw.js');

const compounds = JSON.parse(fs.readFileSync('data/compounds.json', 'utf8'));
const fluids = JSON.parse(fs.readFileSync('data/fluids.json', 'utf8'));
const spectra = JSON.parse(fs.readFileSync('data/spectra_ref.json', 'utf8'));
const compat = JSON.parse(fs.readFileSync('data/compatibility.json', 'utf8'));
assert(compounds.length >= 30, 'Expected >= 30 compounds');
assert(fluids.length >= 12, 'Expected >= 12 fluids');
assert(spectra.ir_bands_cm1.length >= 8, 'Expected >= 8 IR bands');
assert(compat.length >= 7, 'Expected >= 7 compatibility rules');

const html = fs.readFileSync('index.html', 'utf8');
const ids = [...html.matchAll(/\bid="([A-Za-z_][A-Za-z0-9_-]*)"/g)].map(m => m[1]);
const seen = new Set(), dups = [];
for (const id of ids) { if (seen.has(id)) dups.push(id); seen.add(id); }
assert.strictEqual(dups.length, 0, `Duplicate HTML IDs: ${dups.join(', ')}`);
const panels = [...html.matchAll(/id="panel-([^"]+)"/g)].length;
assert(panels >= 31, `Expected >= 31 lab panels, found ${panels}`);

console.log(`PASS: ${required.length} files | ${panels} labs | ${compounds.length} compounds | ${fluids.length} fluids | ${compat.length} safety rules | 0 duplicate IDs`);
