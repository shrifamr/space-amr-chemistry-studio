const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('js/labs/distillation-lab.js', 'utf8');
const ctx = {
  window: {},
  document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}) }), head: { appendChild: () => {} }, body: { appendChild: () => {} } }
};
vm.runInNewContext(code, ctx);
const D = ctx.window.SPACE_AMR_DISTILL;
assert(D, 'SPACE_AMR_DISTILL missing');

// 1. Equilibrium identity
assert(Math.abs(D.yEq(0.5, 2.5) - 1.25 / 1.75) < 1e-6);
// 2. Inverse equilibrium
const x = 0.37;
assert(Math.abs(D.xEq(D.yEq(x, 2.5), 2.5) - x) < 1e-6);
// 3. Saturated liquid solve
const r1 = D.solveMcCabe({ alpha: 2.5, zF: 0.45, xD: 0.95, xB: 0.05, q: 1.0, rMult: 1.5 });
assert(r1.rMin > 0.5 && r1.R > r1.rMin);
assert(r1.stages > r1.nMin && r1.stages < 30);
assert(r1.feedStage >= 1 && r1.feedStage <= Math.ceil(r1.stages));
// 4. Saturated vapor (q=0)
const r2 = D.solveMcCabe({ alpha: 2.5, zF: 0.45, xD: 0.95, xB: 0.05, q: 0.0, rMult: 1.5 });
assert(r2.rMin > 0 && r2.stages > r2.nMin);
// 5. Two-phase (q=0.5)
const r3 = D.solveMcCabe({ alpha: 3.6, zF: 0.40, xD: 0.96, xB: 0.04, q: 0.5, rMult: 1.4 });
assert(r3.stages > 3 && r3.steps.length >= 3);
// 6. Presets exist
assert(Object.keys(D.PRESETS).length >= 4);

console.log('PASS: 6 / 6 McCabe-Thiele Distillation Designer v3.1 tests verified.');
