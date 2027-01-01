const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const ctx = { window: {}, document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', addEventListener: () => {}, querySelector: () => ({}) }), head: { appendChild: () => {} }, body: { appendChild: () => {} } } };
vm.runInNewContext(fs.readFileSync('js/labs/process-suite-v4.js', 'utf8'), ctx);
const P = ctx.window.SPACE_AMR_PROC4;
assert(P, 'SPACE_AMR_PROC4 missing');

// #3 Haber-Bosch spontaneous at 298 K, non-spontaneous at 800 K
const th1 = P.calcThermo(-92.4, -198.8, 298.15);
const th2 = P.calcThermo(-92.4, -198.8, 800);
assert(th1.dG_kJ < 0 && th2.dG_kJ > 0);
assert(th1.Tcross > 460 && th1.Tcross < 470);

// #4 VLE Benzene-Toluene at 101.325 kPa
const vle = P.calcVLE('bt', 101.325);
assert(vle.T1 > 78 && vle.T1 < 82, `Benzene Tb=${vle.T1}`);
assert(vle.T2 > 108 && vle.T2 < 113, `Toluene Tb=${vle.T2}`);
assert.strictEqual(vle.pts.length, 21);

// #7 Pipe ΔP & Colebrook turbulent check
const pp = P.calcPipe({ flow_m3h: 25, diam_mm: 50, len_m: 120, rough_mm: 0.045, rho: 998, mu_mPas: 1.0, eff: 0.72 });
assert(pp.regime === 'Turbulent' && pp.Re > 100000);
assert(pp.f > 0.015 && pp.f < 0.03 && pp.dP_kPa > 50 && pp.power_kW > 0.5);

// Laminar check
const lam = P.calcPipe({ flow_m3h: 0.2, diam_mm: 50, len_m: 10, rough_mm: 0, rho: 998, mu_mPas: 1.0, eff: 0.7 });
assert(lam.regime === 'Laminar' && Math.abs(lam.f - 64 / lam.Re) < 1e-6);

console.log('PASS: 6 / 6 Process Suite v4.0 (ΔG, VLE Txy, Pipe ΔP) tests verified.');
