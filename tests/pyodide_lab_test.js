const assert = require('assert');
const P = require('../js/labs/pyodide-lab.js');

assert.strictEqual(Object.keys(P.TEMPLATES).length, 8);
assert(P.STARTERS.arrhenius.includes('math.exp'));
assert(P.STARTERS.ph.includes('log10'));
assert(P.TEMPLATES.ph.instant({ Ka: 1.8e-5, C0: 0.1 }).includes('2.87'));
assert(P.TEMPLATES.cstr.instant({ v0: 2, k: 0.15, X: 0.85 }).includes('75.56'));
assert(P.explainError('ZeroDivisionError: division by zero').includes('zero'));
assert(P.explainError('SyntaxError: invalid syntax').includes('parentheses'));
console.log('PASS: 7 / 7 No-Code + Pro Python Lab v3.0 tests verified.');
