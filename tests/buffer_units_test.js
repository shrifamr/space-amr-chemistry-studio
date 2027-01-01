const assert = require('assert');
const B = require('../js/labs/thermo-buffer-lab.js');

const b = B.designBuffer(4.76, 4.76, 0.1, 1000);
assert(Math.abs(b.ratio - 1.0) < 1e-6);
assert(Math.abs(b.cAcid - 0.05) < 1e-6 && Math.abs(b.cBase - 0.05) < 1e-6);
assert.strictEqual(b.inWindow, true);

const p = B.convertUnit('pressure', 1, 'atm', 'kPa');
assert(Math.abs(p - 101.325) < 1e-4);
assert(Math.abs(B.convertUnit('pressure', 1, 'atm', 'mmHg') - 760) < 0.01);
assert(Math.abs(B.convertUnit('temperature', 0, 'C', 'K') - 273.15) < 1e-6);
assert(Math.abs(B.convertUnit('temperature', 100, 'C', 'F') - 212) < 1e-6);
assert(Math.abs(B.convertUnit('energy', 1, 'cal', 'J') - 4.184) < 1e-6);
console.log('PASS: 8 / 8 Buffer Designer & Scientific Unit Converter v2.6 tests verified.');
