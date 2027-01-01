const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('js/labs/reactor-hx-lab.js', 'utf8');
const ctx = {
  window: {},
  document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}) }), head: { appendChild: () => {} }, body: { appendChild: () => {} } }
};
vm.runInNewContext(code, ctx);
const R = ctx.window.SPACE_AMR_REACTOR_HX;
assert(R, 'SPACE_AMR_REACTOR_HX missing');

// 1. First-order analytic check: PFR tau = -ln(1-X)/k, CSTR tau = X/(k*(1-X))
const r1 = R.solveReactors({ order: 1, v0: 10, ca0: 2.0, k: 0.25, X: 0.8 });
const expectedPFR = -Math.log(0.2) / 0.25 * 10;
const expectedCSTR = (0.8 / (0.25 * 0.2)) * 10;
assert(Math.abs(r1.vPFR - expectedPFR) < 0.5, `PFR mismatch: ${r1.vPFR} vs ${expectedPFR}`);
assert(Math.abs(r1.vCSTR - expectedCSTR) < 1e-4, `CSTR mismatch: ${r1.vCSTR} vs ${expectedCSTR}`);
assert(r1.vCSTR > r1.vPFR);

// 2. Zero-order: CSTR === PFR
const r0 = R.solveReactors({ order: 0, v0: 5, ca0: 1.5, k: 0.3, X: 0.6 });
assert(Math.abs(r0.vCSTR - r0.vPFR) < 1e-3);

// 3. HX counter-current exact LMTD
const hx = R.solveHX({ thi: 140, tho: 80, tci: 25, tco: 65, mdot: 2.5, cp: 4.18, U: 650, mode: 'counter' });
assert(hx.valid);
assert(Math.abs(hx.Q_kW - 627) < 0.5);
const lmtdExp = (75 - 55) / Math.log(75 / 55);
assert(Math.abs(hx.lmtd - lmtdExp) < 1e-3);

// 4. Co-current temperature cross detected
const cross = R.solveHX({ thi: 100, tho: 60, tci: 20, tco: 80, mdot: 1, cp: 4.18, U: 500, mode: 'cocurrent' });
assert.strictEqual(cross.valid, false);

console.log('PASS: 5 / 5 Reactor & HX Pro v3.2 tests verified.');
