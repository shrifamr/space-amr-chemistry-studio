const assert = require('assert');
const C = require('../js/labs/cmd-palette.js');

const sample = [
  { title: 'CSTR / PFR Reactor', sub: 'Switch to reactor lab', type: 'Lab' },
  { title: '11 · Na — Sodium', sub: 'Alkali metal', type: 'Element' },
  { title: '79 · Au — Gold', sub: 'Transition metal', type: 'Element' },
  { title: 'Toggle Light / Dark Mode', sub: 'Switch theme', type: 'Action' }
];
assert.strictEqual(C.filterItems(sample, '').length, 4);
assert.strictEqual(C.filterItems(sample, 'sodium').length, 1);
assert.strictEqual(C.filterItems(sample, 'gold')[0].type, 'Element');
assert.strictEqual(C.filterItems(sample, 'reactor')[0].type, 'Lab');
assert.strictEqual(C.filterItems(sample, 'nonexistent_xyz').length, 0);
console.log('PASS: 5 / 5 Quick Jump Command Palette (Ctrl+K) tests verified.');
