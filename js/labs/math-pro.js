// Space Amr — Phase 2: Numerical Math, Matrix, Statistics & Units Core (UMD)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_MATHPRO = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function solveLinear(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row.map(Number), Number(b[i])]);
    for (let i = 0; i < n; i++) {
      let piv = i;
      for (let r = i + 1; r < n; r++) {
        if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
      }
      if (Math.abs(M[piv][i]) < 1e-12) throw new Error('Singular or ill-conditioned matrix');
      [M[i], M[piv]] = [M[piv], M[i]];
      const div = M[i][i];
      for (let c = i; c <= n; c++) M[i][c] /= div;
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = M[r][i];
        for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
      }
    }
    return M.map(r => r[n]);
  }

  function det(M) {
    const n = M.length;
    const A = M.map(r => r.map(Number));
    let sign = 1, d = 1;
    for (let i = 0; i < n; i++) {
      let piv = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[piv][i])) piv = r;
      if (Math.abs(A[piv][i]) < 1e-14) return 0;
      if (piv !== i) { [A[i], A[piv]] = [A[piv], A[i]]; sign = -sign; }
      d *= A[i][i];
      for (let r = i + 1; r < n; r++) {
        const f = A[r][i] / A[i][i];
        for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      }
    }
    return sign * d;
  }

  function derivative(fn, x, h = 1e-5) {
    return (fn(x + h) - fn(x - h)) / (2 * h);
  }

  function integrate(fn, a, b, n = 200) {
    const N = n % 2 === 0 ? n : n + 1;
    const h = (b - a) / N;
    let sum = fn(a) + fn(b);
    for (let i = 1; i < N; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
    }
    return (h / 3) * sum;
  }

  function findRoot(fn, a, b, tol = 1e-9, maxIter = 100) {
    let lo = a, hi = b, flo = fn(lo), fhi = fn(hi);
    if (Math.abs(flo) < tol) return lo;
    if (Math.abs(fhi) < tol) return hi;
    if (flo * fhi > 0) throw new Error('Root not bracketed on [a, b]');
    for (let i = 0; i < maxIter; i++) {
      const mid = (lo + hi) / 2, fm = fn(mid);
      if (Math.abs(fm) < tol || (hi - lo) / 2 < tol) return mid;
      if (flo * fm <= 0) { hi = mid; fhi = fm; }
      else { lo = mid; flo = fm; }
    }
    return (lo + hi) / 2;
  }

  function stats(arr) {
    const v = arr.filter(Number.isFinite).slice().sort((x, y) => x - y);
    const n = v.length;
    if (!n) throw new Error('Empty dataset');
    const mean = v.reduce((s, x) => s + x, 0) / n;
    const median = n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2;
    const ss = v.reduce((s, x) => s + (x - mean) ** 2, 0);
    const std = n > 1 ? Math.sqrt(ss / (n - 1)) : 0;
    const sem = std / Math.sqrt(n);
    const rsdPct = mean !== 0 ? (Math.abs(std / mean) * 100) : 0;
    const ci95 = 1.96 * sem;
    return { n, min: v[0], max: v[n - 1], mean, median, std, sem, rsdPct, ci95 };
  }

  const PRESSURE = { Pa: 1, kPa: 1e3, MPa: 1e6, bar: 1e5, atm: 101325, psi: 6894.757293, mmHg: 133.322368 };
  const ENERGY   = { J: 1, kJ: 1e3, cal: 4.184, kcal: 4184, BTU: 1055.05585, eV: 1.602176634e-19 };
  const VOLUME   = { L: 1, mL: 1e-3, m3: 1000, gal: 3.785411784 };

  function convertTemp(val, from, to) {
    let k = from === 'K' ? val : (from === 'C' ? val + 273.15 : (from === 'F' ? (val - 32) * 5 / 9 + 273.15 : val * 5 / 9));
    if (to === 'K') return k;
    if (to === 'C') return k - 273.15;
    if (to === 'F') return (k - 273.15) * 9 / 5 + 32;
    return k * 9 / 5; // Rankine
  }

  function convertUnit(val, from, to, category) {
    if (category === 'temp') return convertTemp(val, from, to);
    const tbl = category === 'pressure' ? PRESSURE : (category === 'energy' ? ENERGY : VOLUME);
    if (!tbl[from] || !tbl[to]) throw new Error(`Unsupported unit conversion: ${from} -> ${to}`);
    return (val * tbl[from]) / tbl[to];
  }

  return { solveLinear, det, derivative, integrate, findRoot, stats, convertUnit, PRESSURE, ENERGY, VOLUME };
});
