const assert = require('assert');
const P = require('../js/labs/lab-prep.js');

const s = P.calcSolidPrep(58.44, 1.0, 1000, 100);
assert(Math.abs(s.weighGrams - 58.44) < 0.01);

const s2 = P.calcSolidPrep(40.0, 1.0, 1000, 80);
assert(Math.abs(s2.weighGrams - 50.0) < 0.01, '80% purity should require 50 g');

const d = P.calcDilution(10, 1, 100);
assert(Math.abs(d.V1_mL - 10) < 0.001 && Math.abs(d.solvent_mL - 90) < 0.001);

const hcl = P.calcConcReagent('hcl', 1.0, 1000);
assert(hcl.stockM > 11.8 && hcl.stockM < 12.1, '37% HCl stock M ~ 11.97');
assert(hcl.safety.includes('ACID slowly to WATER'));

assert.throws(() => P.calcDilution(1, 5, 100), /cannot exceed/);
console.log('PASS: 6 / 6 Bench Solution Prep & Conc. Reagent v2.3 tests verified.');
