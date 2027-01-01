const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('js/labs/ms-eln-lab.js', 'utf8');
const ctx = {
  window: {},
  localStorage: { getItem: () => null, setItem: () => {} },
  document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}), querySelectorAll: () => [] }), head: { appendChild: () => {} }, body: { appendChild: () => {} } }
};
vm.runInNewContext(code, ctx);
const M = ctx.window.SPACE_AMR_MSELN;
assert(M, 'SPACE_AMR_MSELN missing');

// 1. Parse nested formula
const c1 = M.parseFormula('CuSO4·5H2O');
assert.strictEqual(c1.Cu, 1); assert.strictEqual(c1.H, 10); assert.strictEqual(c1.O, 9);
// 2. Chlorobenzene M and M+2 (~32%)
const cl = M.calcMS('C6H5Cl');
assert(Math.abs(cl.exactMass - 112.007978) < 0.001);
assert.strictEqual(cl.ihd, 4);
const m2 = cl.peaks.find(p => p.label === 'M+2');
assert(m2 && m2.rel > 28 && m2.rel < 38, `Expected M+2 ~32%, got ${m2 && m2.rel}`);
// 3. Bromoethane M ≈ M+2
const br = M.calcMS('C2H5Br');
const bm2 = br.peaks.find(p => p.label === 'M+2');
assert(bm2 && bm2.rel > 92 && bm2.rel <= 100, `Expected Br M+2 ~97%, got ${bm2 && bm2.rel}`);
// 4. Caffeine IHD
const caf = M.calcMS('C8H10N4O2');
assert.strictEqual(caf.ihd, 6);
assert(Math.abs(caf.avgMass - 194.194) < 0.05);
// 5. Base peak is always 100%
assert(cl.peaks.some(p => Math.abs(p.rel - 100) < 0.01));
// 6. Unknown element handling
const unk = M.calcMS('C2H5Xe');
assert(unk.unknown.includes('Xe'));

console.log('PASS: 6 / 6 Mass Spec & ELN Pro v3.1 tests verified.');
