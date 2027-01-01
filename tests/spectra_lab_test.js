const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('js/labs/spectra-lab.js', 'utf8');
const ctx = {
  window: {},
  document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}), querySelectorAll: () => [] }), head: { appendChild: () => {} }, body: { appendChild: () => {} } }
};
vm.runInNewContext(code, ctx);
const S = ctx.window.SPACE_AMR_SPECTRA;
assert(S, 'SPACE_AMR_SPECTRA missing');

// 1. IR bands and presets present
assert(S.IR_BANDS.length >= 12);
assert(Object.keys(S.IR_PRESETS).length >= 5);
// 2. Ketone C=O shows strong dip at 1715 cm-1
const tPeak = S.computeIRTransmittance(['co_ket'], 1715);
const tBase = S.computeIRTransmittance(['co_ket'], 2600);
assert(tPeak < 25 && tBase > 90, `IR dip check failed: peak=${tPeak}, base=${tBase}`);
// 3. NMR quartet expansion has 4 sticks (1:3:3:1)
const sticks = S.expandNMRSticks([{ shift: 3.65, h: 2, mult: 3, j: 7.0, label: 'CH2' }], 400);
assert.strictEqual(sticks.length, 4);
assert(Math.abs(sticks[1].amp / sticks[0].amp - 3) < 1e-6);
// 4. Total integration of NMR sticks equals proton count
const totalH = sticks.reduce((s, k) => s + k.amp, 0);
assert(Math.abs(totalH - 2) < 1e-6);
// 5. NMR presets present
assert(Object.keys(S.NMR_PRESETS).length >= 5);

console.log('PASS: 5 / 5 IR & 1H NMR Studio v3.2 tests verified.');
