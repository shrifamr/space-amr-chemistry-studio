const assert = require('assert');
const P = require('../js/labs/pyodide-lab.js');
assert(Object.keys(P.STARTERS).length === 5);
assert(P.STARTERS.arrhenius.includes('math.exp'));
assert(P.STARTERS.ph.includes('log10'));
console.log('PASS: 3 / 3 Lazy Pyodide Python Lab starter tests verified.');
