// Space Amr — Phase 3: Process Thermodynamics & Steam Tables Core (UMD)
// Interpolated IAPWS-97 saturated steam table, NIST-style Antoine constants,
// and Haaland/Colebrook-White Darcy friction factor.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_THERMO = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // [T_C, P_bar, h_f (kJ/kg), h_g (kJ/kg), v_g (m3/kg), s_f (kJ/kgK), s_g (kJ/kgK)]
  const STEAM_TABLE = [
    [0.01,  0.00612, 0.00,   2500.9, 205.99,  0.0000, 9.1556],
    [10,    0.01228, 42.02,  2519.2, 106.30,  0.1511, 8.8999],
    [20,    0.02339, 83.91,  2537.4, 57.76,   0.2965, 8.6661],
    [30,    0.04247, 125.73, 2555.6, 32.88,   0.4368, 8.4520],
    [40,    0.07385, 167.53, 2573.5, 19.52,   0.5724, 8.2556],
    [50,    0.12352, 209.34, 2591.3, 12.03,   0.7038, 8.0748],
    [60,    0.19946, 251.18, 2608.8, 7.667,   0.8313, 7.9082],
    [80,    0.47414, 335.02, 2643.0, 3.405,   1.0756, 7.6111],
    [100,   1.0142,  419.17, 2675.6, 1.6719,  1.3072, 7.3542],
    [120,   1.9867,  503.81, 2706.0, 0.8913,  1.5279, 7.1292],
    [140,   3.6154,  589.16, 2733.5, 0.5085,  1.7392, 6.9285],
    [160,   6.1823,  675.47, 2757.5, 0.3068,  1.9426, 6.7475],
    [180,   10.028,  763.05, 2777.2, 0.1938,  2.1392, 6.5820],
    [200,   15.549,  852.26, 2792.0, 0.1272,  2.3305, 6.4278],
    [220,   23.196,  943.58, 2801.0, 0.0861,  2.5177, 6.2817],
    [250,   39.762,  1085.8, 2800.9, 0.0501,  2.7935, 6.0721],
    [280,   64.166,  1236.9, 2779.6, 0.0302,  3.0685, 5.8579],
    [300,   85.879,  1345.0, 2749.6, 0.0217,  3.2552, 5.7059],
    [330,   128.58,  1525.9, 2666.0, 0.0130,  3.5518, 5.4422],
    [350,   165.29,  1671.2, 2563.6, 0.0088,  3.7788, 5.2111],
    [370,   210.44,  1890.7, 2334.5, 0.0050,  4.1112, 4.8012]
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }

  function steamSatT(T_C) {
    const T = Math.max(0.01, Math.min(370, Number(T_C)));
    let lo = STEAM_TABLE[0], hi = STEAM_TABLE[STEAM_TABLE.length - 1];
    for (let i = 0; i < STEAM_TABLE.length - 1; i++) {
      if (T >= STEAM_TABLE[i][0] && T <= STEAM_TABLE[i + 1][0]) {
        lo = STEAM_TABLE[i]; hi = STEAM_TABLE[i + 1]; break;
      }
    }
    const f = hi[0] === lo[0] ? 0 : (T - lo[0]) / (hi[0] - lo[0]);
    // Log-linear interpolation for pressure gives much higher accuracy
    const P_bar = Math.exp(lerp(Math.log(lo[1]), Math.log(hi[1]), f));
    const h_f = lerp(lo[2], hi[2], f);
    const h_g = lerp(lo[3], hi[3], f);
    const v_g = Math.exp(lerp(Math.log(lo[4]), Math.log(hi[4]), f));
    const s_f = lerp(lo[5], hi[5], f);
    const s_g = lerp(lo[6], hi[6], f);
    return { T_C: T, P_bar, P_kPa: P_bar * 100, h_f, h_g, h_fg: h_g - h_f, v_g, s_f, s_g };
  }

  // Antoine constants: log10(P_mmHg) = A - B / (T_C + C)
  const ANTOINE = {
    'Water':         [8.07131, 1730.63, 233.426],
    'Ethanol':       [8.20417, 1642.89, 230.300],
    'Methanol':      [8.08097, 1582.271, 239.726],
    'Acetone':       [7.02447, 1161.00, 224.000],
    'Benzene':       [6.90565, 1211.033, 220.790],
    'Toluene':       [6.95464, 1344.800, 219.482],
    'Hexane':        [6.87776, 1171.530, 224.366],
    'Ethyl Acetate': [7.10179, 1244.951, 217.881],
    'Chloroform':    [6.95465, 1170.966, 226.232],
    'Diethyl Ether': [6.92032, 1064.070, 228.799]
  };

  function antoineP(name, T_C) {
    const c = ANTOINE[name];
    if (!c) throw new Error('Unknown Antoine compound: ' + name);
    const P_mmHg = Math.pow(10, c[0] - c[1] / (T_C + c[2]));
    return { P_mmHg, P_bar: P_mmHg / 750.06168, P_kPa: P_mmHg * 0.133322368, P_atm: P_mmHg / 760 };
  }

  function frictionFactor(Re, relRough = 0.0002) {
    if (Re <= 0) throw new Error('Reynolds number must be > 0');
    if (Re < 2300) return { f: 64 / Re, regime: 'Laminar' };
    // Haaland explicit approximation to Colebrook-White
    const invSqrtF = -1.8 * Math.log10(Math.pow(relRough / 3.7, 1.11) + 6.9 / Re);
    const f = 1 / (invSqrtF * invSqrtF);
    return { f, regime: Re < 4000 ? 'Transitional' : 'Turbulent' };
  }

  function darcyPressureDrop(rho, mu, v, D, L, eps = 0.000045) {
    const Re = (rho * v * D) / Math.max(1e-12, mu);
    const { f, regime } = frictionFactor(Re, eps / D);
    const dP_Pa = f * (L / D) * (rho * v * v / 2);
    return { Re, f, regime, dP_kPa: dP_Pa / 1000, headLoss_m: dP_Pa / (rho * 9.80665) };
  }

  return { STEAM_TABLE, steamSatT, ANTOINE, antoineP, frictionFactor, darcyPressureDrop };
});
