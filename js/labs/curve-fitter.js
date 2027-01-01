// Space Amr v3.1 — Curve Fitter & Scientific Regression Studio (OriginLab / Prism Pro Alternative)
(function () {
  const PRESETS = {
    beer: {
      name: 'Beer-Lambert (Abs vs Conc M)',
      model: 'linear',
      xLabel: 'Conc (mM)', yLabel: 'Absorbance',
      data: '0.0, 0.002\n0.2, 0.148\n0.4, 0.295\n0.6, 0.449\n0.8, 0.591\n1.0, 0.746\n1.2, 0.892'
    },
    arrhenius: {
      name: 'Arrhenius Plot (ln k vs 1/T K⁻¹)',
      model: 'linear',
      xLabel: '1/T (×10⁻³ K⁻¹)', yLabel: 'ln(k)',
      data: '3.35, -4.12\n3.25, -3.48\n3.15, -2.85\n3.05, -2.19\n2.95, -1.55\n2.85, -0.92'
    },
    decay: {
      name: '1st-Order Decay (C vs time min)',
      model: 'exp',
      xLabel: 'Time (min)', yLabel: '[A] (M)',
      data: '0, 1.000\n5, 0.742\n10, 0.551\n15, 0.405\n20, 0.302\n30, 0.165\n40, 0.091'
    },
    quad: {
      name: 'Calibration Curve (Nonlinear)',
      model: 'quad',
      xLabel: 'X', yLabel: 'Response',
      data: '0, 0.05\n1, 1.18\n2, 2.52\n3, 4.10\n4, 5.88\n5, 7.95\n6, 10.22'
    }
  };

  function parseXY(text) {
    const pts = [];
    String(text || '').split(/\r?\n/).forEach(line => {
      const s = line.trim();
      if (!s || s.startsWith('#')) return;
      const parts = s.split(/[\s,;\t]+/).filter(Boolean);
      if (parts.length < 2) return;
      const x = Number(parts[0]), y = Number(parts[1]);
      if (Number.isFinite(x) && Number.isFinite(y)) pts.push({ x, y });
    });
    return pts;
  }

  function solve3x3(A, b) {
    const m = A.map((row, i) => row.slice().concat([b[i]]));
    for (let i = 0; i < 3; i++) {
      let piv = i;
      for (let r = i + 1; r < 3; r++) if (Math.abs(m[r][i]) > Math.abs(m[piv][i])) piv = r;
      if (Math.abs(m[piv][i]) < 1e-12) return null;
      [m[i], m[piv]] = [m[piv], m[i]];
      const div = m[i][i];
      for (let c = i; c < 4; c++) m[i][c] /= div;
      for (let r = 0; r < 3; r++) {
        if (r === i) continue;
        const f = m[r][i];
        for (let c = i; c < 4; c++) m[r][c] -= f * m[i][c];
      }
    }
    return [m[0][3], m[1][3], m[2][3]];
  }

  function fitStats(pts, fn) {
    const n = pts.length;
    const meanY = pts.reduce((s, p) => s + p.y, 0) / n;
    let ssTot = 0, ssRes = 0;
    const residuals = pts.map(p => {
      const yh = fn(p.x);
      const r = p.y - yh;
      ssTot += (p.y - meanY) * (p.y - meanY);
      ssRes += r * r;
      return { x: p.x, y: p.y, yhat: yh, r };
    });
    const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 1;
    const rmse = Math.sqrt(ssRes / n);
    return { r2, rmse, residuals };
  }

  function fitLinear(pts) {
    const n = pts.length;
    if (n < 2) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const p of pts) { sx += p.x; sy += p.y; sxx += p.x * p.x; sxy += p.x * p.y; }
    const denom = n * sxx - sx * sx;
    if (Math.abs(denom) < 1e-12) return null;
    const a = (n * sxy - sx * sy) / denom;
    const b = (sy - a * sx) / n;
    const fn = x => a * x + b;
    const st = fitStats(pts, fn);
    const sign = b >= 0 ? '+' : '−';
    return { model: 'linear', params: { a, b }, eq: `y = ${a.toFixed(4)}·x ${sign} ${Math.abs(b).toFixed(4)}`, fn, ...st };
  }

  function fitQuadratic(pts) {
    const n = pts.length;
    if (n < 3) return null;
    let s1 = 0, s2 = 0, s3 = 0, s4 = 0, sy = 0, sxy = 0, sx2y = 0;
    for (const p of pts) {
      const x = p.x, x2 = x * x;
      s1 += x; s2 += x2; s3 += x2 * x; s4 += x2 * x2;
      sy += p.y; sxy += x * p.y; sx2y += x2 * p.y;
    }
    const sol = solve3x3([[n, s1, s2], [s1, s2, s3], [s2, s3, s4]], [sy, sxy, sx2y]);
    if (!sol) return null;
    const [c, b, a] = sol;
    const fn = x => a * x * x + b * x + c;
    const st = fitStats(pts, fn);
    return {
      model: 'quad',
      params: { a, b, c },
      eq: `y = ${a.toFixed(4)}·x² ${b >= 0 ? '+' : '−'} ${Math.abs(b).toFixed(4)}·x ${c >= 0 ? '+' : '−'} ${Math.abs(c).toFixed(4)}`,
      fn, ...st
    };
  }

  function fitExponential(pts) {
    const pos = pts.filter(p => p.y > 0);
    if (pos.length < 2) return null;
    const lin = fitLinear(pos.map(p => ({ x: p.x, y: Math.log(p.y) })));
    if (!lin) return null;
    const a = Math.exp(lin.params.b), b = lin.params.a;
    const fn = x => a * Math.exp(b * x);
    const st = fitStats(pos, fn);
    return { model: 'exp', params: { a, b }, eq: `y = ${a.toFixed(4)} · e^(${b.toFixed(4)}·x)`, fn, ...st };
  }

  function fitPower(pts) {
    const pos = pts.filter(p => p.x > 0 && p.y > 0);
    if (pos.length < 2) return null;
    const lin = fitLinear(pos.map(p => ({ x: Math.log(p.x), y: Math.log(p.y) })));
    if (!lin) return null;
    const a = Math.exp(lin.params.b), b = lin.params.a;
    const fn = x => (x > 0 ? a * Math.pow(x, b) : NaN);
    const st = fitStats(pos, fn);
    return { model: 'power', params: { a, b }, eq: `y = ${a.toFixed(4)} · x^(${b.toFixed(4)})`, fn, ...st };
  }

  function fitModel(pts, model) {
    if (model === 'linear') return fitLinear(pts);
    if (model === 'quad') return fitQuadratic(pts);
    if (model === 'exp') return fitExponential(pts);
    if (model === 'power') return fitPower(pts);
    return fitLinear(pts);
  }

  function renderSVG(pts, fit, xLabel, yLabel) {
    const W = 540, H = 260, pL = 52, pR = 18, pT = 18, pB = 38;
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    let minX = Math.min(...xs), maxX = Math.max(...xs);
    let minY = Math.min(...ys), maxY = Math.max(...ys);
    if (minX === maxX) { minX -= 1; maxX += 1; }
    if (minY === maxY) { minY -= 1; maxY += 1; }
    const padX = (maxX - minX) * 0.08, padY = (maxY - minY) * 0.12;
    minX -= padX; maxX += padX; minY -= padY; maxY += padY;
    const sx = x => pL + ((x - minX) / (maxX - minX)) * (W - pL - pR);
    const sy = y => H - pB - ((y - minY) / (maxY - minY)) * (H - pT - pB);

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const gx = pL + ((W - pL - pR) * i) / 4;
      const gy = pT + ((H - pT - pB) * i) / 4;
      const xv = minX + ((maxX - minX) * i) / 4;
      const yv = maxY - ((maxY - minY) * i) / 4;
      grid += `<line x1="${gx.toFixed(1)}" y1="${pT}" x2="${gx.toFixed(1)}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.1"/>`;
      grid += `<line x1="${pL}" y1="${gy.toFixed(1)}" x2="${W - pR}" y2="${gy.toFixed(1)}" stroke="currentColor" stroke-opacity="0.1"/>`;
      grid += `<text x="${gx.toFixed(1)}" y="${H - pB + 14}" font-size="9.5" text-anchor="middle" fill="currentColor" opacity="0.7">${xv.toFixed(2)}</text>`;
      grid += `<text x="${pL - 6}" y="${(gy + 3).toFixed(1)}" font-size="9.5" text-anchor="end" fill="currentColor" opacity="0.7">${yv.toFixed(2)}</text>`;
    }

    let curvePath = '';
    if (fit) {
      const d = [];
      for (let i = 0; i <= 60; i++) {
        const x = minX + ((maxX - minX) * i) / 60;
        const y = fit.fn(x);
        if (Number.isFinite(y) && y >= minY - (maxY - minY) && y <= maxY + (maxY - minY)) {
          d.push(`${d.length ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
        }
      }
      if (d.length) curvePath = `<path d="${d.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>`;
    }

    const dots = pts.map(p => `<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="4.2" fill="#a78bfa" stroke="#ffffff" stroke-width="1"/>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:270px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      ${grid}
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <line x1="${pL}" y1="${pT}" x2="${pL}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      ${curvePath}
      ${dots}
      <text x="${(pL + W - pR) / 2}" y="${H - 6}" font-size="10.5" font-weight="700" text-anchor="middle" fill="currentColor">${xLabel || 'X'}</text>
      <text x="14" y="${(pT + H - pB) / 2}" font-size="10.5" font-weight="700" text-anchor="middle" fill="currentColor" transform="rotate(-90, 14, ${(pT + H - pB) / 2})">${yLabel || 'Y'}</text>
    </svg>`;
  }

  function injectStyles() {
    if (document.getElementById('saFitStyle')) return;
    const st = document.createElement('style');
    st.id = 'saFitStyle';
    st.textContent = `
      #saFitModal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saFitCard{width:min(940px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saFitCard{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saFitCard .fit-grid{display:grid;grid-template-columns:280px 1fr;gap:14px;margin-top:12px;}
      @media(max-width:740px){#saFitCard .fit-grid{grid-template-columns:1fr;}}
      #saFitCard input,#saFitCard select,#saFitCard textarea{width:100%;box-sizing:border-box;border-radius:9px;padding:8px 10px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:12.5px;}
      body.light-theme #saFitCard input,body.light-theme #saFitCard select,body.light-theme #saFitCard textarea{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saFitCard .fit-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(56,189,248,0.45);background:#0284c7;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saFitCard .fit-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saFitCard .fit-stat{padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.45);font-size:12.5px;}
      body.light-theme #saFitCard .fit-stat{background:#f1f5f9;}
      #saFitCard table{width:100%;border-collapse:collapse;font-size:11.5px;margin-top:8px;}
      #saFitCard th,#saFitCard td{padding:5px 7px;border-bottom:1px solid rgba(148,163,184,0.2);text-align:right;}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saFitModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saFitModal';
    m.innerHTML = `
      <div id="saFitCard" role="dialog" aria-label="Curve Fitter Studio">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">📈 Curve Fitter Studio <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#0284c7;color:#fff;vertical-align:middle;">Free OriginLab Pro</span></div>
            <div style="font-size:12px;opacity:.75;">Paste X,Y lab data → instant Linear, Quadratic, Exponential & Power regression, R², RMSE & SVG chart.</div>
          </div>
          <button type="button" class="fit-btn sec" id="saFitClose">✕</button>
        </div>
        <div class="fit-grid">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <label style="font-size:11.5px;font-weight:700;">Preset
              <select id="saFitPreset">${Object.entries(PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select>
            </label>
            <label style="font-size:11.5px;font-weight:700;">Regression Model
              <select id="saFitModel">
                <option value="linear">Linear (y = ax + b)</option>
                <option value="quad">Quadratic (y = ax² + bx + c)</option>
                <option value="exp">Exponential (y = a·e^(bx))</option>
                <option value="power">Power Law (y = a·x^b)</option>
              </select>
            </label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <label style="font-size:11px;font-weight:700;">X Label<input id="saFitXLabel" value="Conc (mM)"></label>
              <label style="font-size:11px;font-weight:700;">Y Label<input id="saFitYLabel" value="Absorbance"></label>
            </div>
            <label style="font-size:11.5px;font-weight:700;">Data (X, Y per line)
              <textarea id="saFitData" rows="8" style="font-family:monospace;">${PRESETS.beer.data}</textarea>
            </label>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="fit-btn" id="saFitRun">⚡ Fit Data</button>
              <button type="button" class="fit-btn sec" id="saFitCopy">Copy CSV</button>
            </div>
            <label style="font-size:11.5px;font-weight:700;">Predict Y for X =
              <div style="display:flex;gap:6px;">
                <input id="saFitPredX" type="number" step="any" placeholder="e.g. 0.5">
                <span id="saFitPredOut" style="align-self:center;font-size:12px;font-weight:700;white-space:nowrap;">—</span>
              </div>
            </label>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div id="saFitPlot"></div>
            <div id="saFitSummary" class="fit-stat">Click <b>Fit Data</b> to compute regression.</div>
            <div id="saFitTable" style="max-height:175px;overflow:auto;"></div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    m.querySelector('#saFitClose').onclick = () => { m.style.display = 'none'; };

    const elPreset = m.querySelector('#saFitPreset');
    const elModel = m.querySelector('#saFitModel');
    const elXL = m.querySelector('#saFitXLabel');
    const elYL = m.querySelector('#saFitYLabel');
    const elData = m.querySelector('#saFitData');
    const elPredX = m.querySelector('#saFitPredX');
    const elPredOut = m.querySelector('#saFitPredOut');
    let lastFit = null;

    function updatePred() {
      const xv = Number(elPredX.value);
      if (!lastFit || elPredX.value === '' || !Number.isFinite(xv)) { elPredOut.textContent = '—'; return; }
      const yv = lastFit.fn(xv);
      elPredOut.textContent = Number.isFinite(yv) ? `→ ${yv.toFixed(4)}` : 'Invalid';
    }

    function runFit() {
      const pts = parseXY(elData.value);
      const sum = m.querySelector('#saFitSummary');
      const tbl = m.querySelector('#saFitTable');
      const plot = m.querySelector('#saFitPlot');
      if (pts.length < 2) {
        sum.innerHTML = '⚠️ Enter at least 2 valid X, Y points.';
        plot.innerHTML = ''; tbl.innerHTML = ''; lastFit = null; return;
      }
      const fit = fitModel(pts, elModel.value);
      lastFit = fit;
      if (!fit) {
        sum.innerHTML = '⚠️ Could not fit this model to your data (check positive X/Y for Exponential/Power or ≥3 points for Quadratic).';
        plot.innerHTML = renderSVG(pts, null, elXL.value, elYL.value);
        tbl.innerHTML = ''; return;
      }
      plot.innerHTML = renderSVG(pts, fit, elXL.value, elYL.value);
      sum.innerHTML = `<div><b>Equation:</b> <code>${fit.eq}</code></div>
        <div style="margin-top:4px;display:flex;gap:14px;flex-wrap:wrap;">
          <span><b>R²:</b> ${fit.r2.toFixed(5)}</span>
          <span><b>RMSE:</b> ${fit.rmse.toFixed(5)}</span>
          <span><b>Points:</b> ${fit.residuals.length}</span>
        </div>`;
      tbl.innerHTML = `<table><thead><tr><th>X</th><th>Y obs</th><th>Y fit</th><th>Residual</th></tr></thead><tbody>${
        fit.residuals.map(r => `<tr><td>${r.x.toFixed(4)}</td><td>${r.y.toFixed(4)}</td><td>${r.yhat.toFixed(4)}</td><td>${r.r.toFixed(4)}</td></tr>`).join('')
      }</tbody></table>`;
      updatePred();
    }

    elPreset.onchange = () => {
      const p = PRESETS[elPreset.value];
      if (!p) return;
      elModel.value = p.model; elXL.value = p.xLabel; elYL.value = p.yLabel; elData.value = p.data;
      runFit();
    };
    elModel.onchange = runFit;
    m.querySelector('#saFitRun').onclick = runFit;
    elPredX.oninput = updatePred;
    m.querySelector('#saFitCopy').onclick = () => {
      if (!lastFit) return;
      const csv = ['X,Y_obs,Y_fit,Residual'].concat(lastFit.residuals.map(r => `${r.x},${r.y},${r.yhat.toFixed(6)},${r.r.toFixed(6)}`)).join('\n');
      navigator.clipboard?.writeText(csv);
      m.querySelector('#saFitCopy').textContent = '✓ Copied';
      setTimeout(() => { m.querySelector('#saFitCopy').textContent = 'Copy CSV'; }, 1200);
    };
    runFit();
    return m;
  }

  window.SPACE_AMR_FIT = {
    openModal() { ensureModal().style.display = 'flex'; },
    parseXY, fitModel, fitLinear, fitQuadratic, fitExponential, fitPower, PRESETS
  };
})();
