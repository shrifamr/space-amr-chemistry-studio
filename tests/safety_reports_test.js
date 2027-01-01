const assert = require('assert');
const S = require('../js/labs/safety-reports.js');

const acid = S.classifyGHS(['Corrosive', 'Oxidizer']);
assert.strictEqual(acid.signal, 'DANGER');
assert.strictEqual(acid.safe, false);
assert.strictEqual(acid.items.length, 2);
assert(acid.ppe.length >= 2);

const water = S.classifyGHS([]);
assert.strictEqual(water.safe, true);
assert.strictEqual(water.signal, 'NONE');

const md = S.toMarkdownReport('Test Report', [{ title: 'Run 1', time: '2027-01-01', summary: 'Yield 88%' }]);
assert(md.includes('# Test Report') && md.includes('Yield 88%'));

const html = S.toHtmlReport('Test <HTML>', [{ title: 'Run 1', summary: 'pH 4.2' }]);
assert(html.includes('Test &lt;HTML&gt;') && html.includes('pH 4.2'));

console.log('PASS: 6 / 6 Phase 4 GHS safety & report generator tests verified.');
