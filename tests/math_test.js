const assert = require('assert');
const M = require('../js/labs/math-core.js');

const approx = (a, b, tol, label) => {
  assert(Math.abs(a - b) <= tol, `${label}: got ${a}, expected ${b} (±${tol})`);
};

// Nernst equation: E0=1.10 V, n=2, Q=10, T=298.15 K -> ~1.07042 V
approx(M.nernst(1.10, 2, 10, 298.15), 1.07042, 0.0005, 'Nernst E_cell');

// Weak acid pH: Acetic acid C=0.05 M, pKa=4.76 -> ~3.0346
approx(M.weakAcidPH(0.05, 4.76), 3.0346, 0.005, 'Weak acid pH');

// Second-order CSTR vs PFR: F0=1, C0=1, k=0.2, X=0.8 -> 100 L vs 20 L
approx(M.cstrVolume2nd(1, 1, 0.2, 0.8), 100.0, 1e-6, 'CSTR 2nd-order V');
approx(M.pfrVolume2nd(1, 1, 0.2, 0.8), 20.0, 1e-6, 'PFR 2nd-order V');

// Arrhenius doubling sanity check
const k1 = M.arrhenius(1e6, 50, 300);
const k2 = M.arrhenius(1e6, 50, 310);
assert(k2 > k1 * 1.8 && k2 < k1 * 2.2, `Arrhenius T-scaling sanity failed: ratio=${k2/k1}`);

// Michaelis-Menten at [S]=Km -> Vmax/2
approx(M.michaelisMenten(80, 12.5, 12.5), 40.0, 1e-9, 'Michaelis-Menten half-max');

// LMTD equal delta-T edge case
approx(M.lmtd(40, 40), 40.0, 1e-6, 'LMTD equal dT');
// LMTD standard case
approx(M.lmtd(60, 30), 43.2809, 0.002, 'LMTD 60/30');

// Beer-Lambert
approx(M.beerLambert(1200, 1.0, 0.0005), 0.6, 1e-9, 'Beer-Lambert A');

console.log('PASS: 9 / 9 scientific equation unit tests verified.');
