const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const ctx = {
  window: { open: () => null },
  localStorage: { getItem: () => JSON.stringify({ title: 'Aspirin Synth', theo: 9.0, actualYield: 7.5, pct: 83.3, notes: 'White crystals' }) },
  document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}) }), head: { appendChild: () => {} }, body: { appendChild: () => {} } }
};
vm.runInNewContext(fs.readFileSync('js/labs/safety-report-v4.js', 'utf8'), ctx);
const S = ctx.window.SPACE_AMR_SAFETY4;
assert(S, 'SPACE_AMR_SAFETY4 missing');
assert(S.SDS_DB.length >= 10);
const html = S.exportSessionReport();
assert(html.includes('Aspirin Synth') && html.includes('83.3%'));
console.log('PASS: 3 / 3 Safety SDS & Session Report v4.0 tests verified.');
