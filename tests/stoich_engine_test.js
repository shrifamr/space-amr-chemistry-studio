const assert = require('assert');
const S = require('../js/labs/stoich-engine.js');

const w = S.analyzeFormula('H2O', 18.015);
assert(Math.abs(w.mw - 18.015) < 0.01);
assert(Math.abs(w.moles - 1.0) < 0.001);

const ca = S.analyzeFormula('Ca(OH)2', 74.092);
assert(Math.abs(ca.mw - 74.092) < 0.02);

const hyd = S.analyzeFormula('CuSO4·5H2O', 249.68);
assert(Math.abs(hyd.mw - 249.68) < 0.08, 'Hydrate MW mismatch: ' + hyd.mw);

const cplx = S.analyzeFormula('K4[Fe(CN)6]', 368.34);
assert(Math.abs(cplx.mw - 368.34) < 0.1, 'Complex bracket MW mismatch: ' + cplx.mw);

const pctSum = cplx.breakdown.reduce((a, b) => a + b.pct, 0);
assert(Math.abs(pctSum - 100) < 0.01, 'Mass % must sum to 100%');

assert.throws(() => S.analyzeFormula('Xx2O3'), /Unknown element/);
console.log('PASS: 6 / 6 Formula Lab (brackets, hydrates, mass %, moles) tests verified.');
