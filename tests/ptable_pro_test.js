const assert = require('assert');
const P = require('../js/labs/ptable-pro.js');

// Shells check
assert.deepStrictEqual(P.getShells(1), [1]);
assert.deepStrictEqual(P.getShells(6), [2, 4]);
assert.deepStrictEqual(P.getShells(11), [2, 8, 1]);
assert.deepStrictEqual(P.getShells(17), [2, 8, 7]);
assert.deepStrictEqual(P.getShells(79).reduce((a,b)=>a+b, 0), 79);

// Subshell Aufbau + real exceptions
assert.strictEqual(P.getSubshellConfig(6), '1s² 2s² 2p²');
assert.strictEqual(P.getSubshellConfig(24), '[Ar] 3d⁵ 4s¹');
assert.strictEqual(P.getSubshellConfig(29), '[Ar] 3d¹⁰ 4s¹');
assert.strictEqual(P.getSubshellConfig(79), '[Xe] 4f¹⁴ 5d¹⁰ 6s¹');

// Specific element safety & reactivity check
const na = P.getProfile({ z: 11, s: 'Na', n: 'Sodium', c: 'Alkali metal' });
assert.strictEqual(na.signal, 'DANGER');
assert(na.avoid.toLowerCase().includes('water'));

const hg = P.getProfile({ z: 80, s: 'Hg', n: 'Mercury', c: 'Transition metal' });
assert(hg.tox.toLowerCase().includes('neurotoxin'));

const u = P.getProfile({ z: 92, s: 'U', n: 'Uranium', c: 'Actinide' });
assert.strictEqual(u.radioactive, true);

// Isotopes & multi-language code snippets
assert(P.getIsotopes(6).includes('¹³C'));
const sn = P.getCodeSnippets({ z: 11, s: 'Na', n: 'Sodium', c: 'Alkali metal', m: 22.99 });
assert(Object.keys(sn).length >= 6);
assert(sn.Python.includes('mendeleev') && sn.Rust.includes('mendeleev') && sn.Julia.includes('PeriodicTable'));

// Multi-language library catalog
assert(Array.isArray(P.LIBRARIES_CATALOG) && P.LIBRARIES_CATALOG.length >= 20);

// Bohr SVG & Trend SVG generation
const svg = P.renderBohrSVG([2, 8, 1], 'Na');
assert(svg.includes('<svg') && svg.includes('Na'));
const tsvg = P.renderTrendSVG([{z:1,s:'H',en:2.2},{z:9,s:'F',en:3.98},{z:11,s:'Na',en:0.93}], 11);
assert(tsvg.includes('<svg') && tsvg.includes('Na'));

console.log('PASS: 17 / 17 Periodic Table Encyclopedia Pro v2 tests verified.');
