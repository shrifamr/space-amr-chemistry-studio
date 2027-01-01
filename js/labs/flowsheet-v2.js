// Space Amr v2.0 — Track 1: Connected Process Flowsheet & Real Peng-Robinson EOS
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_FLOWSHEET = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const R = 8.314462618; // J/(mol·K)

  const FLUIDS = {
    methane:  { name: 'Methane (CH₄)',   Tc: 190.56, Pc: 45.99e5, omega: 0.0115, Cp: 35.7, mw: 16.043, rho: 422 },
    ethane:   { name: 'Ethane (C₂H₆)',   Tc: 305.32, Pc: 48.72e5, omega: 0.0995, Cp: 52.5, mw: 30.07,  rho: 544 },
    propane:  { name: 'Propane (C₃H₈)',  Tc: 369.83, Pc: 42.48e5, omega: 0.1523, Cp: 73.6, mw: 44.097, rho: 581 },
    water:    { name: 'Water (H₂O)',     Tc: 647.10, Pc: 220.64e5, omega: 0.3449, Cp: 75.3, mw: 18.015, rho: 997 },
    ethanol:  { name: 'Ethanol (C₂H₅OH)',Tc: 513.92, Pc: 61.48e5, omega: 0.6440, Cp: 112.3, mw: 46.07, rho: 789 },
    benzene:  { name: 'Benzene (C₆H₆)',  Tc: 562.05, Pc: 48.95e5, omega: 0.2103, Cp: 135.7, mw: 78.11, rho: 876 },
    nitrogen: { name: 'Nitrogen (N₂)',   Tc: 126.19, Pc: 33.96e5, omega: 0.0372, Cp: 29.1, mw: 28.014, rho: 808 },
    co2:      { name: 'CO₂',             Tc: 304.13, Pc: 73.77e5, omega: 0.2239, Cp: 37.1, mw: 44.01,  rho: 1030 }
  };

  // Real Peng-Robinson cubic EOS solver: returns real positive roots [Z_min, ..., Z_max]
  function solvePengRobinsonZ(T, P, Tc, Pc, omega) {
    const kappa = 0.37464 + 1.54226 * omega - 0.26992 * omega * omega;
    const Tr = T / Tc;
    const alpha = Math.pow(1 + kappa * (1 - Math.sqrt(Tr)), 2);
    const a = 0.45724 * (R * R * Tc * Tc) / Pc * alpha;
    const b = 0.07780 * (R * Tc) / Pc;
    const A = (a * P) / (R * R * T * T);
    const B = (b * P) / (R * T);

    // Cubic: Z^3 + c2*Z^2 + c1*Z + c0 = 0
    const c2 = -(1 - B);
    const c1 = A - 3 * B * B - 2 * B;
    const c0 = -(A * B - B * B - B * B * B);

    // Depressed cubic: t^3 + p*t + q = 0 where Z = t - c2/3
    const p = c1 - (c2 * c2) / 3;
    const q = (2 * c2 * c2 * c2) / 27 - (c2 * c1) / 3 + c0;
    const disc = (q * q) / 4 + (p * p * p) / 27;

    let roots = [];
    if (disc > 0) {
      const s = Math.sqrt(disc);
      const u = Math.cbrt(-q / 2 + s);
      const v = Math.cbrt(-q / 2 - s);
      roots.push(u + v - c2 / 3);
    } else {
      const r = Math.sqrt(-(p * p * p) / 27);
      const phi = Math.acos(Math.max(-1, Math.min(1, -q / (2 * r))));
      const m = 2 * Math.sqrt(-p / 3);
      roots.push(m * Math.cos(phi / 3) - c2 / 3);
      roots.push(m * Math.cos((phi + 2 * Math.PI) / 3) - c2 / 3);
      roots.push(m * Math.cos((phi + 4 * Math.PI) / 3) - c2 / 3);
    }
    roots = roots.filter(z => isFinite(z) && z > B).sort((x, y) => x - y);
    if (!roots.length) roots = [1.0];
    return { A, B, Z_liq: roots[0], Z_vap: roots[roots.length - 1], roots };
  }

  // Simulate connected 5-stream plant: Feed -> Pump -> HX -> CSTR -> Flash
  function simulatePlant(params) {
    const fl = FLUIDS[params.fluid] || FLUIDS.propane;
    const F = Math.max(0.1, +params.F || 10);        // mol/s
    const T0 = Math.max(100, +params.T0 || 300);     // K
    const P0 = Math.max(0.1, +params.P0 || 1) * 1e5; // bar -> Pa
    const dP = Math.max(0, +params.dP || 4) * 1e5;   // bar -> Pa
    const eta = Math.min(0.98, Math.max(0.2, +params.eta || 0.75));
    const Q_hx = (+params.Q_hx || 50) * 1000;        // kW -> W
    const X = Math.min(0.99, Math.max(0, +params.X || 0.65));
    const dHrxn = (+params.dHrxn || -40) * 1000;     // kJ/mol -> J/mol

    const mdot = F * (fl.mw / 1000);                 // kg/s
    const Vdot = mdot / fl.rho;                      // m³/s (liquid pump basis)

    // S1 -> Pump -> S2
    const P2 = P0 + dP;
    const W_pump = (Vdot * dP) / eta;                // W
    const T2 = T0 + (W_pump * (1 - eta)) / (F * fl.Cp);

    // S2 -> Heat Exchanger -> S3
    const P3 = Math.max(0.1e5, P2 - 0.1e5);          // 0.1 bar ΔP allowance
    const T3 = Math.max(120, T2 + Q_hx / (F * fl.Cp));

    // S3 -> Adiabatic CSTR -> S4
    const P4 = Math.max(0.1e5, P3 - 0.15e5);
    const Q_rxn = -F * X * dHrxn;                    // W released (+) if exothermic
    const T4 = Math.max(120, T3 + Q_rxn / (F * fl.Cp));

    // S4 -> Flash Separator -> S5 (vapor/product check via PR-EOS)
    const P5 = Math.max(0.1e5, P4 - 0.2e5);
    const T5 = T4;
    const eos1 = solvePengRobinsonZ(T0, P0, fl.Tc, fl.Pc, fl.omega);
    const eos4 = solvePengRobinsonZ(T4, P4, fl.Tc, fl.Pc, fl.omega);
    const eos5 = solvePengRobinsonZ(T5, P5, fl.Tc, fl.Pc, fl.omega);

    const streams = [
      { id: 'S1', label: 'Feed',        F, T: T0, P: P0/1e5, Z: eos1.Z_vap, note: fl.name },
      { id: 'S2', label: 'Pump Out',    F, T: T2, P: P2/1e5, Z: solvePengRobinsonZ(T2, P2, fl.Tc, fl.Pc, fl.omega).Z_liq, note: `W = ${(W_pump/1000).toFixed(2)} kW` },
      { id: 'S3', label: 'HX Out',      F, T: T3, P: P3/1e5, Z: solvePengRobinsonZ(T3, P3, fl.Tc, fl.Pc, fl.omega).Z_vap, note: `Q = ${(Q_hx/1000).toFixed(1)} kW` },
      { id: 'S4', label: 'CSTR Out',    F, T: T4, P: P4/1e5, Z: eos4.Z_vap, note: `X = ${(X*100).toFixed(1)}%` },
      { id: 'S5', label: 'Flash/Prod',  F: F * X, T: T5, P: P5/1e5, Z: eos5.Z_vap, note: `Unreacted: ${(F*(1-X)).toFixed(2)} mol/s` }
    ];
    return {
      fluid: fl.name,
      W_pump_kW: W_pump / 1000,
      Q_hx_kW: Q_hx / 1000,
      Q_rxn_kW: Q_rxn / 1000,
      F_prod: F * X,
      F_unreacted: F * (1 - X),
      eos_final: eos5,
      streams
    };
  }

  function renderFlowsheetSVG(res) {
    const s = res.streams;
    const box = (x, y, w, h, title, sub, col) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${col}" stroke="rgba(96,165,250,0.65)" stroke-width="1.6"/>
       <text x="${x+w/2}" y="${y+h/2-4}" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">${title}</text>
       <text x="${x+w/2}" y="${y+h/2+12}" text-anchor="middle" fill="#cbd5e1" font-size="9.5">${sub}</text>`;
    const pipe = (x1, x2, y, lbl, sub) =>
      `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#60a5fa" stroke-width="2.6"/>
       <polygon points="${x2},${y} ${x2-7},${y-4} ${x2-7},${y+4}" fill="#60a5fa"/>
       <text x="${(x1+x2)/2}" y="${y-14}" text-anchor="middle" fill="currentColor" font-size="9.5" font-weight="700">${lbl}</text>
       <text x="${(x1+x2)/2}" y="${y-4}" text-anchor="middle" fill="currentColor" opacity="0.78" font-size="8.5">${sub}</text>`;
    return `<svg viewBox="0 0 760 155" width="100%" style="display:block;max-width:860px;margin:8px auto;">
      ${pipe(12, 82, 78, 'S1', `${s[0].T.toFixed(0)}K · ${s[0].P.toFixed(1)}bar`)}
      ${box(82, 50, 96, 56, 'Pump', `${res.W_pump_kW.toFixed(2)} kW`, '#1e3a8a')}
      ${pipe(178, 250, 78, 'S2', `${s[1].T.toFixed(0)}K · ${s[1].P.toFixed(1)}bar`)}
      ${box(250, 50, 102, 56, 'Heat Exch.', `${res.Q_hx_kW.toFixed(1)} kW`, '#7c2d12')}
      ${pipe(352, 424, 78, 'S3', `${s[2].T.toFixed(0)}K · ${s[2].P.toFixed(1)}bar`)}
      ${box(424, 50, 104, 56, 'CSTR', `X=${((res.F_prod/s[0].F)*100).toFixed(0)}%`, '#4c1d95')}
      ${pipe(528, 600, 78, 'S4', `${s[3].T.toFixed(0)}K · ${s[3].P.toFixed(1)}bar`)}
      ${box(600, 44, 96, 68, 'Flash', `Z=${s[4].Z.toFixed(3)}`, '#065f46')}
      ${pipe(696, 748, 78, 'S5', `${res.F_prod.toFixed(1)} mol/s`)}
    </svg>`;
  }

  function openModal() {
    let ov = document.getElementById('saFlowModal');
    if (ov) { ov.style.display = 'flex'; return; }
    ov = document.createElement('div');
    ov.id = 'saFlowModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:14px;';
    ov.innerHTML = `<div class="sa-v2-box" style="width:min(900px,100%);max-height:90vh;overflow-y:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(96,165,250,0.45);border-radius:14px;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;font-size:1.18rem;">🏭 Process Flowsheet &amp; Peng–Robinson EOS Simulator</h2>
        <button id="saFlowClose" class="btn-mini" type="button">✕ Close</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;font-size:12px;margin-bottom:10px;">
        <label>Fluid <select id="flFluid" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;">${Object.entries(FLUIDS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('')}</select></label>
        <label>Feed F (mol/s) <input id="flF" type="number" value="10" step="0.5" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/></label>
        <label>Feed T₀ (K) <input id="flT0" type="number" value="300" step="5" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/></label>
        <label>Feed P₀ (bar) <input id="flP0" type="number" value="1" step="0.5" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/></label>
        <label>Pump ΔP (bar) <input id="flDP" type="number" value="5" step="0.5" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/></label>
        <label>HX Duty Q (kW) <input id="flQ" type="number" value="60" step="5" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/></label>
        <label>Conv. X (0–0.99) <input id="flX" type="number" value="0.72" min="0" max="0.99" step="0.05" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/></label>
        <label>ΔH_rxn (kJ/mol) <input id="flDH" type="number" value="-35" step="5" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/></label>
      </div>
      <div id="flSvg"></div>
      <div id="flTbl" style="overflow-x:auto;font-size:12px;"></div>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button id="flCsv" class="btn-mini" type="button">⬇ Export Stream Balance CSV</button>
      </div>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.style.display = 'none'; };
    document.getElementById('saFlowClose').onclick = () => ov.style.display = 'none';

    let lastRes = null;
    function update() {
      const res = simulatePlant({
        fluid: document.getElementById('flFluid').value,
        F: document.getElementById('flF').value,
        T0: document.getElementById('flT0').value,
        P0: document.getElementById('flP0').value,
        dP: document.getElementById('flDP').value,
        Q_hx: document.getElementById('flQ').value,
        X: document.getElementById('flX').value,
        dHrxn: document.getElementById('flDH').value
      });
      lastRes = res;
      document.getElementById('flSvg').innerHTML = renderFlowsheetSVG(res);
      document.getElementById('flTbl').innerHTML = `<table style="width:100%;border-collapse:collapse;">
        <thead><tr style="border-bottom:1px solid #334155;text-align:left;">
          <th style="padding:6px;">Stream</th><th style="padding:6px;">Unit</th><th style="padding:6px;">F (mol/s)</th>
          <th style="padding:6px;">T (K)</th><th style="padding:6px;">P (bar)</th><th style="padding:6px;">Z (PR-EOS)</th><th style="padding:6px;">Note</th>
        </tr></thead><tbody>
        ${res.streams.map(s => `<tr style="border-bottom:1px solid rgba(148,163,184,0.18);">
          <td style="padding:5px;font-weight:700;color:#60a5fa;">${s.id}</td>
          <td style="padding:5px;">${s.label}</td>
          <td style="padding:5px;">${s.F.toFixed(2)}</td>
          <td style="padding:5px;">${s.T.toFixed(1)}</td>
          <td style="padding:5px;">${s.P.toFixed(2)}</td>
          <td style="padding:5px;">${s.Z.toFixed(4)}</td>
          <td style="padding:5px;opacity:0.85;">${s.note}</td>
        </tr>`).join('')}</tbody></table>
        <div style="margin-top:8px;opacity:0.88;"><strong>Energy Balance:</strong> Pump = ${res.W_pump_kW.toFixed(2)} kW · HX = ${res.Q_hx_kW.toFixed(1)} kW · Rxn Heat Released = ${res.Q_rxn_kW.toFixed(1)} kW</div>`;
    }
    ['flFluid','flF','flT0','flP0','flDP','flQ','flX','flDH'].forEach(id => {
      document.getElementById(id).addEventListener('input', update);
    });
    document.getElementById('flCsv').onclick = () => {
      if (!lastRes) return;
      const lines = ['Stream,Unit,F_mol_s,T_K,P_bar,Z_PR_EOS,Note'];
      lastRes.streams.forEach(s => lines.push(`${s.id},${s.label},${s.F.toFixed(3)},${s.T.toFixed(2)},${s.P.toFixed(3)},${s.Z.toFixed(5)},"${s.note}"`));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
      a.download = 'space_amr_flowsheet_balance.csv';
      a.click();
    };
    update();
  }

  return { FLUIDS, solvePengRobinsonZ, simulatePlant, renderFlowsheetSVG, openModal };
});
