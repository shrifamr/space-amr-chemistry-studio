const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const ctx = { window: {}, document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}) }), head: { appendChild: () => {} }, body: { appendChild: () => {} } } };
vm.runInNewContext(fs.readFileSync('js/labs/analytical-suite.js', 'utf8'), ctx);
const A = ctx.window.SPACE_AMR_ANALYTICAL;
assert(A, 'SPACE_AMR_ANALYTICAL missing');

// #2 Strong acid titration
const t1 = A.calcTitration({ cA: 0.1, vA: 25, cB: 0.1, pKa: 4.76, weak: false });
assert(Math.abs(t1.vEq - 25) < 1e-4);
assert(Math.abs(t1.eqPH - 7.0) < 0.05);

// #2 Weak acid titration eq pH > 7
const t2 = A.calcTitration({ cA: 0.1, vA: 25, cB: 0.1, pKa: 4.76, weak: true });
assert(t2.eqPH > 8.2 && t2.indicator.includes('Phenolphthalein'));

// #5 HPLC resolution
const c = A.calcChrom({ t0: 1, tR1: 4.2, w1: 0.4, tR2: 5.2, w2: 0.4 });
assert(Math.abs(c.Rs - 2.5) < 1e-4);
assert(c.status.includes('Baseline'));

// #10 Solubility & common ion
const s1 = A.calcSolubility(0, 0, 1e-8); // AgCl, Q > Ksp
assert(Math.abs(s1.pureS - Math.sqrt(1.77e-10)) < 1e-7);
assert(s1.precip.includes('Precipitation'));
const s2 = A.calcSolubility(0, 0.1, 1e-12); // common ion suppresses s
assert(s2.effS < s2.pureS && s2.precip.includes('Undersaturated'));

console.log('PASS: 6 / 6 Analytical Suite v4.0 (Titration, HPLC, Ksp) tests verified.');
