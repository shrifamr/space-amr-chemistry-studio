const assert = require('assert');
const M = require('../js/labs/math-pro.js');

const approx = (a, b, tol, lbl) => assert(Math.abs(a - b) <= tol, `${lbl}: got ${a}, expected ${b}`);

// 1. Matrix solver: 2x + y = 5, x + 3y = 10 -> x=1, y=3
const sol = M.solveLinear([[2, 1], [1, 3]], [5, 10]);
approx(sol[0], 1.0, 1e-9, 'Linear solver x1');
approx(sol[1], 3.0, 1e-9, 'Linear solver x2');
approx(M.det([[2, 1], [1, 3]]), 5.0, 1e-9, 'Matrix det');

// 2. Calculus: derivative of x^3 at x=2 is 12
approx(M.derivative(x => x * x * x, 2), 12.0, 1e-4, 'Derivative x^3');
// Integral of x^2 from 0 to 3 is 9
approx(M.integrate(x => x * x, 0, 3, 200), 9.0, 1e-6, 'Simpson integral x^2');
// Root of x^2 - 2 on [1, 2] is sqrt(2)
approx(M.findRoot(x => x * x - 2, 1, 2), Math.SQRT2, 1e-7, 'Root sqrt(2)');

// 3. Stats
const st = M.stats([10, 12, 14, 16, 18]);
approx(st.mean, 14.0, 1e-9, 'Stats mean');
approx(st.median, 14.0, 1e-9, 'Stats median');
approx(st.std, Math.sqrt(10), 1e-6, 'Stats sample std');

// 4. Unit conversions
approx(M.convertUnit(1, 'atm', 'kPa', 'pressure'), 101.325, 1e-6, '1 atm -> kPa');
approx(M.convertUnit(100, 'C', 'F', 'temp'), 212.0, 1e-6, '100 C -> F');
approx(M.convertUnit(1, 'kcal', 'kJ', 'energy'), 4.184, 1e-6, '1 kcal -> kJ');

console.log('PASS: 12 / 12 Phase 2 math, calculus, matrix, stats & units tests verified.');
