// Space Amr v4.0 — Process Engineering Suite (#3 Hess/ΔG/Van't Hoff, #4 VLE Txy, #7 Pipe ΔP & Colebrook)
(function () {
  const R = 8.31446;

  const RXN_PRESETS = [
    { name: 'Haber-Bosch (N₂ + 3H₂ → 2NH₃)', dH: -92.4, dS: -198.8 },
    { name: 'Water Gas Shift (CO + H₂O → CO₂ + H₂)', dH: -41.2, dS: -42.1 },
    { name: 'CaCO₃ Calcination (→ CaO + CO₂)', dH: 178.3, dS: 160.5 },
    { name: 'Steam Methane Reforming', dH: 206.1, dS: 214.5 }
  ];

  // Antoine constants: log10(P_mmHg) = A - B / (T_C + C)
  const VLE_SYSTEMS = {
    bt: { name: 'Benzene – Toluene', A1: 6.90565, B1: 1211.033, C1: 220.79, A2: 6.95464, B2: 1344.8, C2: 219.48 },
    mw: { name: 'Methanol – Water', A1: 8.08097, B1: 1582.271, C1: 239.726, A2: 8.07131, B2: 1730.63, C2: 233.426 },
    hh: { name: 'n-Hexane – n-Heptane', A1: 6.87601, B1: 1171.17, C1: 224.41, A2: 6.89385, B2: 1264.37, C2: 216.64 }
  };

  function psatMmHg(A, B, C, Tc) { return Math.pow(10, A - B / (Tc + C)); }
  function tsatC(A, B, C, PmmHg) { return B / (A - Math.log10(PmmHg)) - C; }

  // #3 Thermodynamics ΔG(T) & Van 't Hoff
  function calcThermo(dH_kJ, dS_J, T_K) {
    const dG_kJ = dH_kJ - T_K * (dS_J / 1000);
    const lnK = -(dG_kJ * 1000) / (R * T_K);
    const Keq = lnK > 50 ? Infinity : lnK < -50 ? 0 : Math.exp(lnK);
    const Tcross = dS_J !== 0 ? (dH_kJ * 1000) / dS_J : NaN;
    const status = dG_kJ < 0 ? '✅ Spontaneous (ΔG < 0)' : dG_kJ > 0 ? '⚠️ Non-spontaneous (ΔG > 0)' : '⚖️ Equilibrium';
    return { dG_kJ, lnK, Keq, Tcross, status };
  }

  // #4 Binary Raoult-Antoine VLE Txy curve
  function calcVLE(sysKey, P_kPa = 101.325) {
    const s = VLE_SYSTEMS[sysKey] || VLE_SYSTEMS.bt;
    const P_mm = P_kPa * 7.50062;
    const T1 = tsatC(s.A1, s.B1, s.C1, P_mm);
    const T2 = tsatC(s.A2, s.B2, s.C2, P_mm);
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const x = i / 20;
      // Bisection for bubble-point T at fixed x
      let lo = Math.min(T1, T2) - 2, hi = Math.max(T1, T2) + 2;
      for (let it = 0; it < 35; it++) {
        const mid = (lo + hi) / 2;
        const pTot = x * psatMmHg(s.A1, s.B1, s.C1, mid) + (1 - x) * psatMmHg(s.A2, s.B2, s.C2, mid);
        if (pTot < P_mm) lo = mid; else hi = mid;
      }
      const Tb = (lo + hi) / 2;
      const y = (x * psatMmHg(s.A1, s.B1, s.C1, Tb)) / P_mm;
      pts.push({ x, y: Math.max(0, Math.min(1, y)), T: Tb });
    }
    return { sys: s, P_kPa, T1, T2, pts };
  }

  // #7 Pipe ΔP & Pump Sizing (Darcy-Weisbach + Colebrook-White)
  function calcPipe({ flow_m3h, diam_mm, len_m, rough_mm, rho, mu_mPas, eff }) {
    const Q = Math.max(1e-6, flow_m3h / 3600);
    const D = Math.max(1e-3, diam_mm / 1000);
    const A = Math.PI * D * D / 4;
    const v = Q / A;
    const mu = Math.max(1e-6, mu_mPas / 1000);
    const Re = (rho * v * D) / mu;
    const epsD = (rough_mm / 1000) / D;
    let f;
    if (Re < 2300) {
      f = 64 / Math.max(1, Re);
    } else {
      // Colebrook-White fixed-point iteration
      f = 0.02;
      for (let i = 0; i < 20; i++) {
        const invSqrt = -2 * Math.log10(epsD / 3.7 + 2.51 / (Re * Math.sqrt(f)));
        f = 1 / (invSqrt * invSqrt);
      }
    }
    const g = 9.80665;
    const hL = f * (len_m / D) * (v * v) / (2 * g);
    const dP_kPa = (rho * g * hL) / 1000;
    const power_kW = (Q * dP_kPa) / Math.max(0.1, eff);
    const regime = Re < 2300 ? 'Laminar' : Re < 4000 ? 'Transitional' : 'Turbulent';
    return { v, Re, f, hL, dP_kPa, power_kW, regime };
  }

  function renderVLESVG(res) {
    const W = 520, H = 220, pL = 46, pR = 16, pT = 16, pB = 34;
    const tMin = Math.min(...res.pts.map(p => p.T)) - 2;
    const tMax = Math.max(...res.pts.map(p => p.T)) + 2;
    const sx = x => pL + x * (W - pL - pR);
    const sy = T => H - pB - ((T - tMin) / (tMax - tMin)) * (H - pT - pB);
    const bub = res.pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.T).toFixed(1)}`).join(' ');
    const dew = res.pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.y).toFixed(1)},${sy(p.T).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:230px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <line x1="${pL}" y1="${pT}" x2="${pL}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <path d="${bub}" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
      <path d="${dew}" fill="none" stroke="#fb7185" stroke-width="2.2"/>
      <text x="${(pL + W - pR) / 2}" y="${H - 6}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">x, y (blue = bubble · rose = dew)</text>
      <text x="14" y="${(pT + H - pB) / 2}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor" transform="rotate(-90, 14, ${(pT + H - pB) / 2})">T (°C)</text>
    </svg>`;
  }

  function injectStyles() {
    if (document.getElementById('saProc4Style')) return;
    const st = document.createElement('style');
    st.id = 'saProc4Style';
    st.textContent = `
      #saProc4Modal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saProc4Card{width:min(900px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saProc4Card{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saProc4Card input,#saProc4Card select{width:100%;box-sizing:border-box;border-radius:9px;padding:7px 9px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:12.5px;}
      body.light-theme #saProc4Card input,body.light-theme #saProc4Card select{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saProc4Card .p4-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(16,185,129,0.45);background:#059669;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saProc4Card .p4-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saProc4Card .p4-btn.active{background:#059669;color:#fff;border-color:#059669;}
      #saProc4Card .p4-box{padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.45);font-size:12.5px;margin-top:8px;}
      body.light-theme #saProc4Card .p4-box{background:#f1f5f9;}
      @media(max-width:640px){#saProc4Card{width:97vw;padding:13px;}#saProc4Card div[style*='repeat(']{grid-template-columns:repeat(2,1fr)!important;}#saProc4Card div[style*='2fr 1fr']{grid-template-columns:1fr!important;}}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saProc4Modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saProc4Modal';
    m.innerHTML = `
      <div id="saProc4Card" role="dialog" aria-label="Thermo, VLE and Hydraulics Suite">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">⚙️ Thermo, VLE & Pipe Pro <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#059669;color:#fff;vertical-align:middle;">ΔG · Txy · Colebrook</span></div>
            <div style="font-size:12px;opacity:.75;">Hess/ΔG(T) Van 't Hoff, Antoine-Raoult binary VLE Txy, and Darcy-Weisbach pump sizing.</div>
          </div>
          <button type="button" class="p4-btn sec" id="saP4Close">✕</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0;">
          <button type="button" class="p4-btn active" id="saP4Tab1">🌡 ΔG(T) & Van 't Hoff</button>
          <button type="button" class="p4-btn sec" id="saP4Tab2">💨 VLE Txy</button>
          <button type="button" class="p4-btn sec" id="saP4Tab3">🚿 Pipe ΔP & Pump</button>
        </div>
        <div id="saP4P1">
          <div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:8px;">
            <label style="font-size:11px;font-weight:700;">Preset<select id="thPre">${RXN_PRESETS.map((p, i) => `<option value="${i}">${p.name}</option>`).join('')}</select></label>
            <label style="font-size:11px;font-weight:700;">ΔH° (kJ/mol)<input id="thDH" type="number" step="0.5" value="-92.4"></label>
            <label style="font-size:11px;font-weight:700;">ΔS° (J/mol·K)<input id="thDS" type="number" step="0.5" value="-198.8"></label>
            <label style="font-size:11px;font-weight:700;">T (K)<input id="thT" type="number" step="10" value="298.15"></label>
          </div>
          <div id="thOut" class="p4-box"></div>
        </div>
        <div id="saP4P2" style="display:none;">
          <div style="display:grid;grid-template-columns:2fr 1fr;gap:8px;margin-bottom:8px;">
            <label style="font-size:11px;font-weight:700;">Binary System<select id="vleSys">${Object.entries(VLE_SYSTEMS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select></label>
            <label style="font-size:11px;font-weight:700;">Pressure (kPa)<input id="vleP" type="number" step="5" value="101.325"></label>
          </div>
          <div id="vlePlot"></div>
          <div id="vleOut" class="p4-box"></div>
        </div>
        <div id="saP4P3" style="display:none;">
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
            <label style="font-size:11px;font-weight:700;">Flow (m³/h)<input id="ppQ" type="number" step="1" value="25"></label>
            <label style="font-size:11px;font-weight:700;">Pipe ID (mm)<input id="ppD" type="number" step="2" value="50"></label>
            <label style="font-size:11px;font-weight:700;">Length (m)<input id="ppL" type="number" step="5" value="120"></label>
            <label style="font-size:11px;font-weight:700;">Roughness ε (mm)<input id="ppE" type="number" step="0.01" value="0.045"></label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px;">
            <label style="font-size:11px;font-weight:700;">Density ρ (kg/m³)<input id="ppR" type="number" value="998"></label>
            <label style="font-size:11px;font-weight:700;">Viscosity μ (mPa·s)<input id="ppM" type="number" step="0.1" value="1.0"></label>
            <label style="font-size:11px;font-weight:700;">Pump Eff. (0–1)<input id="ppEff" type="number" step="0.05" value="0.72"></label>
          </div>
          <div id="ppOut" class="p4-box"></div>
        </div>
      </div>`;
    document.body.appendChild(m);
    const g = s => m.querySelector(s);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    g('#saP4Close').onclick = () => { m.style.display = 'none'; };
    const setTab = n => { [1, 2, 3].forEach(i => { g(`#saP4P${i}`).style.display = i === n ? '' : 'none'; g(`#saP4Tab${i}`).className = 'p4-btn ' + (i === n ? 'active' : 'sec'); }); };
    g('#saP4Tab1').onclick = () => setTab(1);
    g('#saP4Tab2').onclick = () => setTab(2);
    g('#saP4Tab3').onclick = () => setTab(3);

    function runTh() {
      const r = calcThermo(Number(g('#thDH').value) || 0, Number(g('#thDS').value) || 0, Math.max(1, Number(g('#thT').value) || 298.15));
      g('#thOut').innerHTML = `<b>ΔG(T):</b> ${r.dG_kJ.toFixed(2)} kJ/mol &nbsp;|&nbsp; <b>K<sub>eq</sub>:</b> <code>${Number.isFinite(r.Keq) ? r.Keq.toExponential(3) : '≫ 10²⁰'}</code> &nbsp;|&nbsp; <b>T* Crossover:</b> ${Number.isFinite(r.Tcross) && r.Tcross > 0 ? r.Tcross.toFixed(1) + ' K' : 'Never'}<br><b>Status:</b> ${r.status}`;
    }
    g('#thPre').onchange = () => { const p = RXN_PRESETS[Number(g('#thPre').value)]; if (p) { g('#thDH').value = p.dH; g('#thDS').value = p.dS; runTh(); } };
    ['#thDH', '#thDS', '#thT'].forEach(s => g(s).addEventListener('input', runTh));

    function runVLE() {
      const r = calcVLE(g('#vleSys').value, Number(g('#vleP').value) || 101.325);
      g('#vlePlot').innerHTML = renderVLESVG(r);
      g('#vleOut').innerHTML = `<b>${r.sys.name}</b> at <b>${r.P_kPa} kPa</b> — Pure Boiling Points: <b>${r.T1.toFixed(1)} °C</b> / <b>${r.T2.toFixed(1)} °C</b>`;
    }
    ['#vleSys', '#vleP'].forEach(s => g(s).addEventListener('input', runVLE));

    function runPP() {
      const r = calcPipe({ flow_m3h: Number(g('#ppQ').value) || 25, diam_mm: Number(g('#ppD').value) || 50, len_m: Number(g('#ppL').value) || 120, rough_mm: Number(g('#ppE').value) || 0.045, rho: Number(g('#ppR').value) || 998, mu_mPas: Number(g('#ppM').value) || 1, eff: Number(g('#ppEff').value) || 0.72 });
      g('#ppOut').innerHTML = `<b>Velocity:</b> ${r.v.toFixed(2)} m/s &nbsp;|&nbsp; <b>Re:</b> ${Math.round(r.Re).toLocaleString()} (${r.regime}) &nbsp;|&nbsp; <b>Friction f:</b> ${r.f.toFixed(5)}<br><b>Head Loss h<sub>L</sub>:</b> ${r.hL.toFixed(2)} m &nbsp;|&nbsp; <b>ΔP:</b> ${r.dP_kPa.toFixed(1)} kPa &nbsp;|&nbsp; <b>Pump Power:</b> <b>${r.power_kW.toFixed(2)} kW</b>`;
    }
    ['#ppQ', '#ppD', '#ppL', '#ppE', '#ppR', '#ppM', '#ppEff'].forEach(s => g(s).addEventListener('input', runPP));
    runTh(); runVLE(); runPP();
    return m;
  }

  window.SPACE_AMR_PROC4 = {
    openModal(tab) {
      const m = ensureModal(); m.style.display = 'flex';
      if (tab === 'vle') m.querySelector('#saP4Tab2').click();
      else if (tab === 'pipe') m.querySelector('#saP4Tab3').click();
      else m.querySelector('#saP4Tab1').click();
    },
    calcThermo, calcVLE, calcPipe, RXN_PRESETS, VLE_SYSTEMS
  };
})();
