const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

// Test safety-report-v4 escapeHtml
const sCtx = { window: { open: () => null }, localStorage: { getItem: () => JSON.stringify({ title: '<script>alert(1)</script>', notes: '<b>bad</b>' }) }, document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}) }), head: { appendChild: () => {} }, body: { appendChild: () => {} } } };
vm.runInNewContext(fs.readFileSync('js/labs/safety-report-v4.js', 'utf8'), sCtx);
const S = sCtx.window.SPACE_AMR_SAFETY4;
assert.strictEqual(S.escapeHtml('<script>x</script>'), '&lt;script&gt;x&lt;/script&gt;');
const rep = S.exportSessionReport();
assert(!rep.includes('<script>alert(1)</script>'), 'XSS payload not escaped!');
assert(rep.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
assert(S.SDS_DB.length >= 16);

// Test ms-eln-lab escapeHtml
const mCtx = { window: {}, localStorage: { getItem: () => null, setItem: () => {} }, document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}), querySelectorAll: () => [] }), head: { appendChild: () => {} }, body: { appendChild: () => {} } } };
vm.runInNewContext(fs.readFileSync('js/labs/ms-eln-lab.js', 'utf8'), mCtx);
assert.strictEqual(mCtx.window.SPACE_AMR_MSELN.escapeHtml('"<a&b>"'), '&quot;&lt;a&amp;b&gt;&quot;');

console.log('PASS: 5 / 5 Security XSS Escaping & SDS Coverage v4.1 tests verified.');
