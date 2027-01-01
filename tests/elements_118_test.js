const assert = require('assert');
const els = require('../data/elements_118.json');
const P = require('../js/labs/ptable-pro.js');
const V12 = require('../js/labs/ptable-v12.js');

assert.strictEqual(els.length, 118, 'Must contain exactly 118 elements');
const seen = new Set();
els.forEach(el => {
  assert(el.z >= 1 && el.z <= 118);
  assert(!seen.has(el.z), 'Duplicate Z: ' + el.z);
  seen.add(el.z);
  assert(el.name && el.symbol && el.mass > 0);
  assert(el.name_ar && el.name_ar.length > 0, 'Missing Arabic name for Z=' + el.z);
  assert.strictEqual(P.getShells(el.z).reduce((a,b)=>a+b, 0), el.z, 'Shell sum mismatch Z=' + el.z);
  assert(el.pubchem_url.endsWith('/element/' + el.z));
});

const svg = V12.renderCompareBarsSVG(
  { z: 11, s: 'Na', m: 22.99, en: 0.93, mp: 371 }, { toxLevel: 4 },
  { z: 17, s: 'Cl', m: 35.45, en: 3.16, mp: 172 }, { toxLevel: 5 },
  'ar'
);
assert(svg.includes('<svg') && svg.includes('Na') && svg.includes('Cl'));
console.log('PASS: 118 / 118 individual element records (EN+AR, shells, PubChem, Compare SVG) verified.');
