const assert = require('assert');
const T = require('../js/labs/process-thermo.js');
const approx = (a, b, tol, lbl) => assert(Math.abs(a - b) <= tol, `${lbl}: got ${a}, expected ${b}`);

// Saturated steam at 100 °C -> ~1.014 bar, h_fg ~2256 kJ/kg
const s100 = T.steamSatT(100);
approx(s100.P_bar, 1.0142, 0.01, 'Steam 100C P_bar');
approx(s100.h_fg, 2256.43, 2.0, 'Steam 100C h_fg');

// Interpolated steam at 150 °C -> ~4.76 bar
const s150 = T.steamSatT(150);
assert(s150.P_bar > 4.5 && s150.P_bar < 5.0, `Steam 150C P_bar out of range: ${s150.P_bar}`);

// Antoine Water at 100 °C -> ~760 mmHg
const w100 = T.antoineP('Water', 100);
approx(w100.P_mmHg, 760, 5, 'Antoine Water 100C');

// Laminar friction factor Re=1000 -> 0.064
const lam = T.frictionFactor(1000, 0.0002);
approx(lam.f, 0.064, 1e-6, 'Laminar f');
assert.strictEqual(lam.regime, 'Laminar');

// Turbulent Darcy-Weisbach sanity check
const p = T.darcyPressureDrop(997, 0.00089, 2.0, 0.05, 40, 0.000045);
assert.strictEqual(p.regime, 'Turbulent');
assert(p.dP_kPa > 25 && p.dP_kPa < 45, `Pipe dP sanity failed: ${p.dP_kPa}`);

console.log('PASS: 8 / 8 Phase 3 process thermodynamics & steam table tests verified.');
