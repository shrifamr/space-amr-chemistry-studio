// Space Amr v3.2 — Reactor Sizing (CSTR/PFR Levenspiel) & Heat Exchanger LMTD Designer (HYSYS/HTRI Alternative)
(function () {
  function invRate(X, order, k, ca0) {
    const ca = Math.max(1e-6, ca0 * (1 - X));
    if (order === 0) return 1 / Math.max(1e-9, k);
    if (order === 1) return 1 / Math.max(1e-9, k * ca);
    return 1 / Math.max(1e-9, k * ca * ca);
  }

  function solveReactors({ order, v0, ca0, k, X }) {
    order = Number(order);
    v0 = Math.max(0.01, Number(v0));
    ca0 = Math.max(0.01, Number(ca0));
    k = Math.max(1e-5, Number(k));
    X = Math.min(0.98, Math.max(0.05, Number(X)));
    const fa0 = v0 * ca0;
    const vCSTR = fa0 * X * invRate(X, order, k, ca0);
    // Simpson numerical integration for PFR
    const N = 80, h = X / N;
    let sum = invRate(0, order, k, ca0) + invRate(X, order, k, ca0);
    for (let i = 1; i < N; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * invRate(i * h, order, k, ca0);
    }
    const vPFR = fa0 * (h / 3) * sum;
    return { order, v0, ca0, k, X, fa0, vCSTR, vPFR, tauCSTR: vCSTR / v0, tauPFR: vPFR / v0, ratio: vCSTR / Math.max(1e-9, vPFR) };
  }

  function renderLevenspielSVG(res) {
    const W = 520, H = 240, pL = 56, pR = 18, pT = 18, pB = 34;
    const maxX = Math.min(0.99, Math.max(res.X + 0.05, 0.9));
    const pts = [];
    for (let i = 0; i <= 50; i++) {
      const x = (i / 50) * maxX;
      pts.push({ x, y: res.fa0 * invRate(x, res.order, res.k, res.ca0) });
    }
    const maxY = Math.max(...pts.filter(p => p.x <= res.X + 0.02).map(p => p.y), 1) * 1.15;
    const sx = x => pL + (x / maxX) * (W - pL - pR);
    const sy = y => H - pB - (Math.min(y, maxY) / maxY) * (H - pT - pB);
    const curveD = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
    const yAtX = res.fa0 * invRate(res.X, res.order, res.k, res.ca0);
    const pfrPts = pts.filter(p => p.x <= res.X);
    const pfrPoly = `M${sx(0)},${sy(0)} ` + pfrPts.map(p => `L${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ') + ` L${sx(res.X).toFixed(1)},${sy(0)} Z`;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:245px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      <rect x="${sx(0)}" y="${sy(yAtX)}" width="${sx(res.X) - sx(0)}" height="${sy(0) - sy(yAtX)}" fill="#f59e0b" fill-opacity="0.18" stroke="#f59e0b" stroke-dasharray="4,3"/>
      <path d="${pfrPoly}" fill="#38bdf8" fill-opacity="0.28"/>
      <path d="${curveD}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <line x1="${pL}" y1="${pT}" x2="${pL}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <text x="${(pL + W - pR) / 2}" y="${H - 6}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">Conversion X (CSTR rect = amber · PFR area = blue)</text>
      <text x="14" y="${(pT + H - pB) / 2}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor" transform="rotate(-90, 14, ${(pT + H - pB) / 2})">Fₐ₀ / (−rₐ)</text>
    </svg>`;
  }

  function solveHX({ thi, tho, tci, tco, mdot, cp, U, mode }) {
    thi = Number(thi); tho = Number(tho); tci = Number(tci); tco = Number(tco);
    mdot = Math.max(0.01, Number(mdot)); cp = Math.max(0.1, Number(cp)); U = Math.max(1, Number(U));
    const Q_kW = mdot * cp * Math.abs(thi - tho);
    let dT1, dT2;
    if (mode === 'cocurrent') {
      dT1 = thi - tci;
      dT2 = tho - tco;
    } else {
      dT1 = thi - tco;
      dT2 = tho - tci;
    }
    const valid = dT1 > 0 && dT2 > 0;
    const lmtd = !valid ? NaN : (Math.abs(dT1 - dT2) < 1e-4 ? dT1 : (dT1 - dT2) / Math.log(dT1 / dT2));
    const area_m2 = valid ? (Q_kW * 1000) / (U * lmtd) : NaN;
    return { Q_kW, dT1, dT2, lmtd, area_m2, valid, mode };
  }

  function injectStyles() {
    if (document.getElementById('saRhxStyle')) return;
    const st = document.createElement('style');
    st.id = 'saRhxStyle';
    st.textContent = `
      #saRhxModal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saRhxCard{width:min(920px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saRhxCard{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saRhxCard input,#saRhxCard select{width:100%;box-sizing:border-box;border-radius:9px;padding:7px 9px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:12.5px;}
      body.light-theme #saRhxCard input,body.light-theme #saRhxCard select{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saRhxCard .rh-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(245,158,11,0.5);background:#d97706;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saRhxCard .rh-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saRhxCard .rh-btn.active{background:#d97706;color:#fff;border-color:#d97706;}
      #saRhxCard .rh-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0;}
      @media(max-width:560px){#saRhxCard .rh-kpis{grid-template-columns:repeat(2,1fr);}}
      #saRhxCard .rh-kpi{padding:8px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.45);text-align:center;}
      body.light-theme #saRhxCard .rh-kpi{background:#f1f5f9;}
      #saRhxCard .rh-kpi b{display:block;font-size:15px;}
      #saRhxCard .rh-kpi span{font-size:10.5px;opacity:.72;}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saRhxModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saRhxModal';
    m.innerHTML = `
      <div id="saRhxCard" role="dialog" aria-label="Reactor and Heat Exchanger Designer">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">🔥 Reactor & HX Pro <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#d97706;color:#fff;vertical-align:middle;">Free HYSYS / HTRI</span></div>
            <div style="font-size:12px;opacity:.75;">CSTR vs PFR Levenspiel sizing + Shell & Tube Heat Exchanger LMTD area designer.</div>
          </div>
          <button type="button" class="rh-btn sec" id="saRhxClose">✕</button>
        </div>
        <div style="display:flex;gap:8px;margin:12px 0;">
          <button type="button" class="rh-btn active" id="saTabRx">⚗️ CSTR / PFR Sizing</button>
          <button type="button" class="rh-btn sec" id="saTabHX">🌡 Heat Exchanger (LMTD)</button>
        </div>
        <div id="saPaneRx">
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;">
            <label style="font-size:11px;font-weight:700;">Order<select id="rxOrd"><option value="0">0th</option><option value="1" selected>1st</option><option value="2">2nd</option></select></label>
            <label style="font-size:11px;font-weight:700;">v₀ (L/min)<input id="rxV0" type="number" step="0.5" value="10"></label>
            <label style="font-size:11px;font-weight:700;">Cₐ₀ (mol/L)<input id="rxCA0" type="number" step="0.1" value="2.0"></label>
            <label style="font-size:11px;font-weight:700;">k<input id="rxK" type="number" step="0.05" value="0.25"></label>
            <label style="font-size:11px;font-weight:700;">Conv. X<input id="rxX" type="number" step="0.05" min="0.05" max="0.95" value="0.80"></label>
          </div>
          <div id="rxKpis" class="rh-kpis"></div>
          <div id="rxPlot"></div>
        </div>
        <div id="saPaneHX" style="display:none;">
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
            <label style="font-size:11px;font-weight:700;">T_hot,in (°C)<input id="hxThi" type="number" value="140"></label>
            <label style="font-size:11px;font-weight:700;">T_hot,out (°C)<input id="hxTho" type="number" value="80"></label>
            <label style="font-size:11px;font-weight:700;">T_cold,in (°C)<input id="hxTci" type="number" value="25"></label>
            <label style="font-size:11px;font-weight:700;">T_cold,out (°C)<input id="hxTco" type="number" value="65"></label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px;">
            <label style="font-size:11px;font-weight:700;">ṁ_hot (kg/s)<input id="hxM" type="number" step="0.1" value="2.5"></label>
            <label style="font-size:11px;font-weight:700;">Cp (kJ/kg·K)<input id="hxCp" type="number" step="0.1" value="4.18"></label>
            <label style="font-size:11px;font-weight:700;">U (W/m²·K)<input id="hxU" type="number" step="20" value="650"></label>
            <label style="font-size:11px;font-weight:700;">Flow<select id="hxMode"><option value="counter">Counter-Current</option><option value="cocurrent">Co-Current</option></select></label>
          </div>
          <div id="hxKpis" class="rh-kpis"></div>
        </div>
      </div>`;
    document.body.appendChild(m);
    const g = s => m.querySelector(s);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    g('#saRhxClose').onclick = () => { m.style.display = 'none'; };
    g('#saTabRx').onclick = () => { g('#saPaneRx').style.display = ''; g('#saPaneHX').style.display = 'none'; g('#saTabRx').className = 'rh-btn active'; g('#saTabHX').className = 'rh-btn sec'; };
    g('#saTabHX').onclick = () => { g('#saPaneRx').style.display = 'none'; g('#saPaneHX').style.display = ''; g('#saTabRx').className = 'rh-btn sec'; g('#saTabHX').className = 'rh-btn active'; };

    function runRx() {
      const r = solveReactors({ order: g('#rxOrd').value, v0: g('#rxV0').value, ca0: g('#rxCA0').value, k: g('#rxK').value, X: g('#rxX').value });
      g('#rxKpis').innerHTML = `
        <div class="rh-kpi"><b>${r.vCSTR.toFixed(1)} L</b><span>CSTR Volume</span></div>
        <div class="rh-kpi"><b>${r.vPFR.toFixed(1)} L</b><span>PFR Volume</span></div>
        <div class="rh-kpi"><b>${r.ratio.toFixed(2)}×</b><span>CSTR / PFR</span></div>
        <div class="rh-kpi"><b>${r.tauPFR.toFixed(1)} min</b><span>PFR τ</span></div>`;
      g('#rxPlot').innerHTML = renderLevenspielSVG(r);
    }
    function runHX() {
      const r = solveHX({ thi: g('#hxThi').value, tho: g('#hxTho').value, tci: g('#hxTci').value, tco: g('#hxTco').value, mdot: g('#hxM').value, cp: g('#hxCp').value, U: g('#hxU').value, mode: g('#hxMode').value });
      g('#hxKpis').innerHTML = r.valid ? `
        <div class="rh-kpi"><b>${r.Q_kW.toFixed(1)} kW</b><span>Heat Duty (Q)</span></div>
        <div class="rh-kpi"><b>${r.lmtd.toFixed(2)} K</b><span>LMTD</span></div>
        <div class="rh-kpi"><b>${r.area_m2.toFixed(2)} m²</b><span>Required Area</span></div>
        <div class="rh-kpi"><b>${r.dT1.toFixed(1)} / ${r.dT2.toFixed(1)} K</b><span>ΔT₁ / ΔT₂</span></div>`
        : `<div class="rh-kpi" style="grid-column:1/-1;color:#fb7185;"><b>⚠️ Temperature Cross Detected</b><span>Invalid approach ΔT for ${r.mode} flow. Switch to Counter-Current or adjust outlet temps.</span></div>`;
    }
    ['#rxOrd', '#rxV0', '#rxCA0', '#rxK', '#rxX'].forEach(sel => g(sel).addEventListener('input', runRx));
    ['#hxThi', '#hxTho', '#hxTci', '#hxTco', '#hxM', '#hxCp', '#hxU', '#hxMode'].forEach(sel => g(sel).addEventListener('input', runHX));
    runRx(); runHX();
    return m;
  }

  window.SPACE_AMR_REACTOR_HX = {
    openModal() { ensureModal().style.display = 'flex'; },
    solveReactors, solveHX
  };
})();
