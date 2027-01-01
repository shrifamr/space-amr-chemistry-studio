// Space Amr v3.1 — McCabe-Thiele Distillation Designer (Aspen Plus / ChemCAD Alternative)
(function () {
  const PRESETS = {
    bt: { name: 'Benzene – Toluene (α = 2.5)', alpha: 2.5, zF: 0.45, xD: 0.95, xB: 0.05, q: 1.0, rMult: 1.5 },
    mw: { name: 'Methanol – Water (α = 3.6)', alpha: 3.6, zF: 0.40, xD: 0.96, xB: 0.04, q: 1.0, rMult: 1.4 },
    aw: { name: 'Acetone – Water (α = 4.2)', alpha: 4.2, zF: 0.35, xD: 0.95, xB: 0.03, q: 0.8, rMult: 1.35 },
    ew: { name: 'Ethanol – Water (idealized α = 2.1)', alpha: 2.1, zF: 0.30, xD: 0.82, xB: 0.05, q: 1.0, rMult: 1.6 }
  };

  function yEq(x, alpha) { return (alpha * x) / (1 + (alpha - 1) * x); }
  function xEq(y, alpha) { return y / (alpha - (alpha - 1) * y); }

  function solveMcCabe({ alpha, zF, xD, xB, q, rMult }) {
    alpha = Math.max(1.05, Number(alpha));
    zF = Math.min(0.95, Math.max(0.05, Number(zF)));
    xD = Math.min(0.999, Math.max(zF + 0.02, Number(xD)));
    xB = Math.max(0.001, Math.min(zF - 0.02, Number(xB)));
    q = Number(q);
    rMult = Math.max(1.05, Number(rMult));

    // q-line intersection with equilibrium curve
    let xq, yq;
    if (Math.abs(q - 1) < 1e-6) {
      xq = zF;
      yq = yEq(zF, alpha);
    } else if (Math.abs(q) < 1e-6) {
      yq = zF;
      xq = xEq(zF, alpha);
    } else {
      const m = q / (q - 1);
      const b = -zF / (q - 1);
      // Solve m*x + b = alpha*x / (1 + (alpha-1)*x)
      const k = alpha - 1;
      const A = m * k;
      const B = m + b * k - alpha;
      const C = b;
      const disc = Math.max(0, B * B - 4 * A * C);
      const r1 = (-B + Math.sqrt(disc)) / (2 * A);
      const r2 = (-B - Math.sqrt(disc)) / (2 * A);
      xq = (r1 >= 0 && r1 <= 1) ? r1 : r2;
      yq = yEq(xq, alpha);
    }

    const rMin = Math.max(0.05, (xD - yq) / Math.max(1e-6, yq - xq));
    const R = rMin * rMult;
    const slopeR = R / (R + 1);
    const intR = xD / (R + 1);

    // Intersection of rectifying line and q-line -> (xInt, yInt)
    let xInt, yInt;
    if (Math.abs(q - 1) < 1e-6) {
      xInt = zF;
      yInt = slopeR * xInt + intR;
    } else if (Math.abs(q) < 1e-6) {
      yInt = zF;
      xInt = (yInt - intR) / slopeR;
    } else {
      const mq = q / (q - 1), bq = -zF / (q - 1);
      xInt = (bq - intR) / (slopeR - mq);
      yInt = slopeR * xInt + intR;
    }
    const slopeS = (yInt - xB) / Math.max(1e-6, xInt - xB);
    const yOp = x => x >= xInt ? slopeR * x + intR : slopeS * (x - xB) + xB;

    // Fenske minimum stages at total reflux
    const nMin = Math.log((xD / (1 - xD)) * ((1 - xB) / xB)) / Math.log(alpha);

    // Step off stages from (xD, xD) down to xB
    const steps = [];
    let x = xD, y = xD, feedStage = 0, stages = 0;
    for (let i = 0; i < 60 && x > xB; i++) {
      const xNext = Math.max(0, xEq(y, alpha));
      const yNext = yOp(xNext);
      stages += 1;
      if (!feedStage && xNext <= xInt) feedStage = stages;
      steps.push({ stage: stages, yTop: y, xEq: xNext, yOp: Math.max(xNext, yNext) });
      if (xNext <= xB) {
        const frac = (x - xB) / Math.max(1e-6, x - xNext);
        stages = (i) + Math.max(0.05, Math.min(1, frac));
        break;
      }
      if (xNext >= x - 1e-5) break; // pinch guard
      x = xNext;
      y = yNext;
    }

    return { alpha, zF, xD, xB, q, rMult, rMin, R, nMin, stages, feedStage: feedStage || Math.ceil(stages / 2), xInt, yInt, steps, slopeR, intR, slopeS };
  }

  function renderSVG(res) {
    const W = 420, H = 400, p = 44;
    const S = W - 2 * p;
    const sx = x => p + x * S;
    const sy = y => H - p - y * S;

    let grid = '';
    for (let i = 0; i <= 5; i++) {
      const v = i * 0.2;
      grid += `<line x1="${sx(v)}" y1="${p}" x2="${sx(v)}" y2="${H - p}" stroke="currentColor" stroke-opacity="0.1"/>`;
      grid += `<line x1="${p}" y1="${sy(v)}" x2="${W - p}" y2="${sy(v)}" stroke="currentColor" stroke-opacity="0.1"/>`;
      grid += `<text x="${sx(v)}" y="${H - p + 14}" font-size="9.5" text-anchor="middle" fill="currentColor" opacity="0.7">${v.toFixed(1)}</text>`;
      grid += `<text x="${p - 6}" y="${sy(v) + 3}" font-size="9.5" text-anchor="end" fill="currentColor" opacity="0.7">${v.toFixed(1)}</text>`;
    }

    const eqPts = [];
    for (let i = 0; i <= 50; i++) {
      const x = i / 50;
      eqPts.push(`${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(yEq(x, res.alpha)).toFixed(1)}`);
    }

    let stair = `M${sx(res.xD).toFixed(1)},${sy(res.xD).toFixed(1)}`;
    for (const s of res.steps) {
      stair += ` L${sx(s.xEq).toFixed(1)},${sy(s.yTop).toFixed(1)} L${sx(s.xEq).toFixed(1)},${sy(s.yOp).toFixed(1)}`;
    }

    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:380px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      ${grid}
      <rect x="${p}" y="${p}" width="${S}" height="${S}" fill="none" stroke="currentColor" stroke-opacity="0.35"/>
      <line x1="${sx(0)}" y1="${sy(0)}" x2="${sx(1)}" y2="${sy(1)}" stroke="currentColor" stroke-opacity="0.4" stroke-dasharray="4,3"/>
      <path d="${eqPts.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>
      <line x1="${sx(res.zF)}" y1="${sy(res.zF)}" x2="${sx(res.xInt)}" y2="${sy(res.yInt)}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5,3"/>
      <line x1="${sx(res.xD)}" y1="${sy(res.xD)}" x2="${sx(res.xInt)}" y2="${sy(res.yInt)}" stroke="#22c55e" stroke-width="2"/>
      <line x1="${sx(res.xB)}" y1="${sy(res.xB)}" x2="${sx(res.xInt)}" y2="${sy(res.yInt)}" stroke="#a78bfa" stroke-width="2"/>
      <path d="${stair}" fill="none" stroke="#fb7185" stroke-width="1.6"/>
      <circle cx="${sx(res.xInt)}" cy="${sy(res.yInt)}" r="4" fill="#f59e0b"/>
      <text x="${W / 2}" y="${H - 8}" font-size="11" font-weight="700" text-anchor="middle" fill="currentColor">Liquid mole fraction x</text>
      <text x="14" y="${H / 2}" font-size="11" font-weight="700" text-anchor="middle" fill="currentColor" transform="rotate(-90, 14, ${H / 2})">Vapor mole fraction y</text>
    </svg>`;
  }

  function injectStyles() {
    if (document.getElementById('saDistStyle')) return;
    const st = document.createElement('style');
    st.id = 'saDistStyle';
    st.textContent = `
      #saDistModal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saDistCard{width:min(940px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saDistCard{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saDistCard .d-grid{display:grid;grid-template-columns:270px 1fr;gap:14px;margin-top:12px;}
      @media(max-width:740px){#saDistCard .d-grid{grid-template-columns:1fr;}}
      #saDistCard input,#saDistCard select{width:100%;box-sizing:border-box;border-radius:9px;padding:7px 9px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:12.5px;}
      body.light-theme #saDistCard input,body.light-theme #saDistCard select{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saDistCard .d-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(34,197,94,0.45);background:#16a34a;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saDistCard .d-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saDistCard .d-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:8px;}
      @media(max-width:560px){#saDistCard .d-kpis{grid-template-columns:repeat(2,1fr);}}
      #saDistCard .d-kpi{padding:8px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.45);text-align:center;}
      body.light-theme #saDistCard .d-kpi{background:#f1f5f9;}
      #saDistCard .d-kpi b{display:block;font-size:15px;}
      #saDistCard .d-kpi span{font-size:10.5px;opacity:.72;}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saDistModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saDistModal';
    m.innerHTML = `
      <div id="saDistCard" role="dialog" aria-label="McCabe-Thiele Distillation Designer">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">🗼 Distillation Designer <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#16a34a;color:#fff;vertical-align:middle;">Free Aspen Pro</span></div>
            <div style="font-size:12px;opacity:.75;">McCabe–Thiele binary column sizing: R<sub>min</sub>, Fenske N<sub>min</sub>, theoretical stages, feed tray & live SVG diagram.</div>
          </div>
          <button type="button" class="d-btn sec" id="saDistClose">✕</button>
        </div>
        <div class="d-grid">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <label style="font-size:11.5px;font-weight:700;">System Preset
              <select id="saDistPreset">${Object.entries(PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select>
            </label>
            <label style="font-size:11.5px;font-weight:700;">Relative Volatility (α)<input id="saDistAlpha" type="number" step="0.1" min="1.1" value="2.5"></label>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
              <label style="font-size:11px;font-weight:700;">zF<input id="saDistZF" type="number" step="0.01" value="0.45"></label>
              <label style="font-size:11px;font-weight:700;">xD<input id="saDistXD" type="number" step="0.01" value="0.95"></label>
              <label style="font-size:11px;font-weight:700;">xB<input id="saDistXB" type="number" step="0.01" value="0.05"></label>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <label style="font-size:11px;font-weight:700;">Feed Quality (q)<input id="saDistQ" type="number" step="0.1" value="1.0"></label>
              <label style="font-size:11px;font-weight:700;">R / Rmin<input id="saDistR" type="number" step="0.05" min="1.05" value="1.5"></label>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
              <button type="button" class="d-btn" id="saDistRun">⚡ Solve Column</button>
              <button type="button" class="d-btn sec" id="saDistCopy">Copy Spec CSV</button>
            </div>
            <div style="font-size:11px;opacity:.75;line-height:1.45;">q=1 saturated liquid · q=0 saturated vapor · q&gt;1 subcooled · 0&lt;q&lt;1 two-phase.</div>
          </div>
          <div>
            <div id="saDistKpis" class="d-kpis"></div>
            <div id="saDistPlot"></div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    m.querySelector('#saDistClose').onclick = () => { m.style.display = 'none'; };

    const g = id => m.querySelector(id);
    let lastRes = null;
    function run() {
      const res = solveMcCabe({
        alpha: g('#saDistAlpha').value, zF: g('#saDistZF').value,
        xD: g('#saDistXD').value, xB: g('#saDistXB').value,
        q: g('#saDistQ').value, rMult: g('#saDistR').value
      });
      lastRes = res;
      g('#saDistKpis').innerHTML = `
        <div class="d-kpi"><b>${res.stages.toFixed(1)}</b><span>Theo. Stages (N)</span></div>
        <div class="d-kpi"><b>#${res.feedStage}</b><span>Feed Stage</span></div>
        <div class="d-kpi"><b>${res.rMin.toFixed(2)} / ${res.R.toFixed(2)}</b><span>Rmin / R</span></div>
        <div class="d-kpi"><b>${res.nMin.toFixed(1)}</b><span>Fenske Nmin</span></div>`;
      g('#saDistPlot').innerHTML = renderSVG(res);
    }

    g('#saDistPreset').onchange = () => {
      const p = PRESETS[g('#saDistPreset').value];
      if (!p) return;
      g('#saDistAlpha').value = p.alpha; g('#saDistZF').value = p.zF;
      g('#saDistXD').value = p.xD; g('#saDistXB').value = p.xB;
      g('#saDistQ').value = p.q; g('#saDistR').value = p.rMult;
      run();
    };
    ['#saDistAlpha', '#saDistZF', '#saDistXD', '#saDistXB', '#saDistQ', '#saDistR'].forEach(sel => {
      g(sel).addEventListener('input', run);
    });
    g('#saDistRun').onclick = run;
    g('#saDistCopy').onclick = () => {
      if (!lastRes) return;
      const csv = ['Stage,y_top,x_eq,y_op'].concat(lastRes.steps.map(s => `${s.stage},${s.yTop.toFixed(4)},${s.xEq.toFixed(4)},${s.yOp.toFixed(4)}`)).join('\n');
      navigator.clipboard?.writeText(csv);
      g('#saDistCopy').textContent = '✓ Copied';
      setTimeout(() => { g('#saDistCopy').textContent = 'Copy Spec CSV'; }, 1200);
    };
    run();
    return m;
  }

  window.SPACE_AMR_DISTILL = {
    openModal() { ensureModal().style.display = 'flex'; },
    solveMcCabe, yEq, xEq, PRESETS
  };
})();
