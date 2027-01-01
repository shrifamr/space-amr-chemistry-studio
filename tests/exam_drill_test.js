const assert = require('assert');
const D = require('../js/labs/exam-drill.js');
assert(D.CONSTANTS.length === 12);
assert(D.CONSTANTS.find(c => c.val === '8.314462618'));
assert(D.CONSTANTS.find(c => c.val === '96485.33212'));
assert.strictEqual(D.QUESTIONS, undefined, 'Quick Quiz must be completely removed');
console.log('PASS: 4 / 4 Constants-only Reference tests verified (Quick Quiz removed).');
