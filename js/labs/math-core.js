// Space Amr — Shared Scientific & Engineering Math Core (UMD)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_MATH = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const R_GAS = 8.314462618;
  const F_FAR = 96485.33212;

  function arrhenius(A, EaKJ, T_K) {
    return A * Math.exp(-(EaKJ * 1000) / (R_GAS * T_K));
  }
  function nernst(E0, n, Q, T_K = 298.15) {
    return E0 - ((R_GAS * T_K) / (n * F_FAR)) * Math.log(Q);
  }
  function weakAcidPH(C, pKa) {
    const Ka = Math.pow(10, -pKa);
    const h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C)) / 2;
    return -Math.log10(h);
  }
  function cstrVolume2nd(F0, C0, k, X) {
    return (F0 / C0) * X / (k * C0 * Math.pow(1 - X, 2));
  }
  function pfrVolume2nd(F0, C0, k, X) {
    return (F0 / C0) * X / (k * C0 * (1 - X));
  }
  function michaelisMenten(Vmax, Km, S) {
    return (Vmax * S) / (Km + S);
  }
  function lmtd(dT1, dT2) {
    if (Math.abs(dT1 - dT2) < 1e-6) return (dT1 + dT2) / 2;
    return (dT1 - dT2) / Math.log(dT1 / dT2);
  }
  function beerLambert(epsilon, b, c) {
    return epsilon * b * c;
  }
  return { R_GAS, F_FAR, arrhenius, nernst, weakAcidPH, cstrVolume2nd, pfrVolume2nd, michaelisMenten, lmtd, beerLambert };
});
