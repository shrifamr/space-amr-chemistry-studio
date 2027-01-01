const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('js/labs/chem-math-backend.js', 'utf8');
const ctx = {
  window: {},
  document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}), querySelectorAll: () => [] }), head: { appendChild: () => {} }, body: { appendChild: () => {} } }
};
vm.runInNewContext(code, ctx);
const B = ctx.window.SPACE_AMR_MATH_BACKEND;
assert(B, 'SPACE_AMR_MATH_BACKEND missing');

// 1. Balance simple synthesis
const b1 = B.balanceEquation('Fe + O2 -> Fe2O3');
assert(b1.ok && b1.coeffs.join(',') === '4,3,2', `Fe+O2 failed: ${JSON.stringify(b1)}`);

// 2. Balance redox KMnO4 + HCl
const b2 = B.balanceEquation('KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2');
assert(b2.ok && b2.coeffs.join(',') === '2,16,2,2,8,5', `KMnO4 failed: ${JSON.stringify(b2)}`);

// 3. Balance nested parentheses acid-base
const b3 = B.balanceEquation('Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O');
assert(b3.ok && b3.coeffs.join(',') === '3,2,1,6', `Acid-base failed: ${JSON.stringify(b3)}`);

// 4. Linear system solver
const ls = B.solveLinearSystem([[2, 1], [1, -1]], [5, 1]);
assert(ls.ok && Math.abs(ls.x[0] - 2) < 1e-8 && Math.abs(ls.x[1] - 1) < 1e-8);

// 5. Bisection + Newton-Raphson
const rt1 = B.bisection(x => x * x - 2, 1, 2);
assert(rt1.ok && Math.abs(rt1.root - Math.SQRT2) < 1e-6);
const rt2 = B.newtonRaphson(x => x * x - 2, 1.5);
assert(rt2.ok && Math.abs(rt2.root - Math.SQRT2) < 1e-8);

// 6. RK4 consecutive kinetics mass conservation
const traj = B.rk4((t, y) => [-0.5 * y[0], 0.5 * y[0] - 0.2 * y[1], 0.2 * y[1]], [1, 0, 0], 0, 10, 100);
const last = traj[traj.length - 1];
assert(Math.abs((last.y[0] + last.y[1] + last.y[2]) - 1.0) < 1e-8);
assert(Math.abs(last.y[0] - Math.exp(-5)) < 1e-4);

// 7. Simpson integral & numerical derivative
assert(Math.abs(B.simpsonIntegral(x => x * x, 0, 3, 100) - 9) < 1e-6);
assert(Math.abs(B.numericalDerivative(x => x * x * x, 2) - 12) < 1e-4);


// 8. Exact molar mass
assert(Math.abs(B.molarMass('H2O') - 18.015) < 0.01);
assert(Math.abs(B.molarMass('Fe2O3') - 159.687) < 0.05);

// 9. Stoichiometry & Law of Conservation of Mass
const st = B.calcStoichiometry('Fe + O2 -> Fe2O3', { Fe: 55.845, O2: 100 });
assert(st.stoichOk);
assert.strictEqual(st.limiting, 'Fe');
assert(st.reactants[1].excessMass > 70, `Expected O2 excess > 70g, got ${st.reactants[1].excessMass}`);
assert(Math.abs(st.sumR - st.sumP) < 1e-4, `Mass not conserved: ${st.sumR} vs ${st.sumP}`);

// 10. Default basis 10g & nested formula
const st2 = B.calcStoichiometry('Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O');
assert(st2.stoichOk && Math.abs(st2.sumR - st2.sumP) < 1e-4);

console.log('PASS: 10 / 10 Scientific Math & Stoichiometry Backend v3.6 tests verified.');
