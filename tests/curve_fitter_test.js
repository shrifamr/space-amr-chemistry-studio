const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('js/labs/curve-fitter.js', 'utf8');
const ctx = {
  window: {},
  document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}) }), head: { appendChild: () => {} }, body: { appendChild: () => {} } }
};
vm.runInNewContext(code, ctx);
const F = ctx.window.SPACE_AMR_FIT;
assert(F, 'SPACE_AMR_FIT missing');

// 1. parseXY
const pts = F.parseXY('0, 0\n1, 2\n2, 4\n# comment\n3 6');
assert.strictEqual(pts.length, 4);

// 2. Linear exact
const lin = F.fitModel(pts, 'linear');
assert(Math.abs(lin.params.a - 2) < 1e-6);
assert(Math.abs(lin.params.b) < 1e-6);
assert(lin.r2 > 0.9999);

// 3. Quadratic exact
const qp = F.parseXY('0, 1\n1, 2\n2, 5\n3, 10');
const quad = F.fitModel(qp, 'quad');
assert(Math.abs(quad.params.a - 1) < 1e-5);
assert(Math.abs(quad.params.c - 1) < 1e-5);
assert(quad.r2 > 0.9999);

// 4. Exponential exact
const ep = [0, 1, 2, 3].map(x => ({ x, y: 2 * Math.exp(-0.5 * x) }));
const exp = F.fitModel(ep, 'exp');
assert(Math.abs(exp.params.a - 2) < 1e-5);
assert(Math.abs(exp.params.b + 0.5) < 1e-5);

// 5. Power exact
const pp = [1, 2, 4, 8].map(x => ({ x, y: 3 * Math.pow(x, 0.5) }));
const pow = F.fitModel(pp, 'power');
assert(Math.abs(pow.params.a - 3) < 1e-5);
assert(Math.abs(pow.params.b - 0.5) < 1e-5);

// 6. Presets exist
assert(Object.keys(F.PRESETS).length >= 4);

console.log('PASS: 6 / 6 Curve Fitter Studio v3.1 tests verified.');
