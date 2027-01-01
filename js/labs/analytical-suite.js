// Space Amr v4.0 — Analytical Chemistry Suite (#2 Titration, #5 HPLC/GC, #10 Solubility & Ksp)
(function () {
  const SALTS = [
    { name: 'AgCl', m: 1, x: 1, ksp: 1.77e-10, desc: 'Ag⁺ + Cl⁻' },
    { name: 'BaSO₄', m: 1, x: 1, ksp: 1.08e-10, desc: 'Ba²⁺ + SO₄²⁻' },
    { name: 'CaCO₃', m: 1, x: 1, ksp: 3.36e-9, desc: 'Ca²⁺ + CO₃²⁻' },
    { name: 'PbI₂', m: 1, x: 2, ksp: 9.8e-9, desc: 'Pb²⁺ + 2 I⁻' },
    { name: 'Mg(OH)₂', m: 1, x: 2, ksp: 5.61e-12, desc: 'Mg²⁺ + 2 OH⁻' },
    { name: 'CaF₂', m: 1, x: 2, ksp: 3.45e-11, desc: 'Ca²⁺ + 2 F⁻' },
    { name: 'Ag₂CrO₄', m: 2, x: 1, ksp: 1.12e-12, desc: '2 Ag⁺ + CrO₄²⁻' },
    { name: 'Fe(OH)₃', m: 1, x: 3, ksp: 2.79e-39, desc: 'Fe³⁺ + 3 OH⁻' }
  ];

  // #2 Titration pH curve (acid titrated with strong base)
  function calcTitration({ cA, vA, cB, pKa, weak }) {
    const vEq = (cA * vA) / Math.max(1e-6, cB);
    const Ka = Math.pow(10, -pKa);
    const pts = [];
    const maxV = vEq * 1.8;
    for (let i = 0; i <= 60; i++) {
      const vB = (i / 60) * maxV;
      const tot = (vA + vB) / 1000;
      const nA = (cA * vA) / 1000;
      const nB = (cB * vB) / 1000;
      let pH;
      if (!weak) {
        if (nB < nA - 1e-12) pH = -Math.log10(Math.max(1e-14, (nA - nB) / tot));
        else if (nB > nA + 1e-12) pH = 14 + Math.log10(Math.max(1e-14, (nB - nA) / tot));
        else pH = 7;
      } else {
        if (vB < 1e-6) {
          const h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * cA)) / 2;
          pH = -Math.log10(Math.max(1e-14, h));
        } else if (nB < nA - 1e-9) {
          pH = pKa + Math.log10(Math.max(1e-9, nB / Math.max(1e-9, nA - nB)));
        } else if (Math.abs(nB - nA) <= 1e-9) {
          const Kb = 1e-14 / Ka;
          const cb = nA / tot;
          const oh = Math.sqrt(Kb * cb);
          pH = 14 + Math.log10(Math.max(1e-14, oh));
        } else {
          pH = 14 + Math.log10(Math.max(1e-14, (nB - nA) / tot));
        }
      }
      pts.push({ v: vB, pH: Math.max(0, Math.min(14, pH)) });
    }
    const eqPH = weak ? (() => {
      const Kb = 1e-14 / Ka, cb = ((cA * vA) / 1000) / ((vA + vEq) / 1000);
      return 14 + Math.log10(Math.sqrt(Kb * cb));
    })() : 7.0;
    const indicator = eqPH > 8.1 ? 'Phenolphthalein (8.2–10.0)' : eqPH < 6.0 ? 'Methyl Red (4.4–6.2)' : 'Bromothymol Blue (6.0–7.6)';
    return { vEq, eqPH, indicator, pts };
  }

  // #5 HPLC / GC Dual-Peak Metrics
  function calcChrom({ tR1, w1, tR2, w2, t0 }) {
    t0 = Math.max(0.05, t0);
    const Rs = (2 * Math.abs(tR2 - tR1)) / Math.max(1e-5, w1 + w2);
    const N1 = 16 * Math.pow(tR1 / Math.max(1e-5, w1), 2);
    const N2 = 16 * Math.pow(tR2 / Math.max(1e-5, w2), 2);
    const k1 = Math.max(0, (tR1 - t0) / t0);
    const k2 = Math.max(0, (tR2 - t0) / t0);
    const alpha = k1 > 0 ? k2 / k1 : 1;
    const status = Rs >= 1.5 ? '✅ Baseline Separated' : Rs >= 1.0 ? '🟡 Partial Overlap' : '⚠️ Poor Resolution';
    return { Rs, N1, N2, k1, k2, alpha, status };
  }

  // #10 Solubility & Ksp Engine
  function calcSolubility(saltIdx, commonIon = 0, qIonProduct = 0) {
    const sObj = SALTS[saltIdx] || SALTS[0];
    const { m, x, ksp } = sObj;
    const denom = Math.pow(m, m) * Math.pow(x, x);
    const pureS = Math.pow(ksp / denom, 1 / (m + x));
    // Common ion approximation (assuming common ion is X^-)
    const effS = commonIon > 0 ? Math.pow(ksp / (Math.pow(m, m) * Math.pow(commonIon, x)), 1 / m) : pureS;
    let precip = '—';
    if (qIonProduct > 0) {
      precip = qIonProduct > ksp ? '⚠️ Precipitation Occurs (Q > Ksp)' : qIonProduct < ksp ? '✅ Undersaturated (No Precipitate)' : '⚖️ Saturated Equilibrium (Q = Ksp)';
    }
    return { salt: sObj, pureS, effS, precip };
  }

  function renderTitrationSVG(res) {
    const W = 520, H = 220, pL = 44, pR = 16, pT = 16, pB = 34;
    const maxV = res.pts[res.pts.length - 1].v || 1;
    const sx = v => pL + (v / maxV) * (W - pL - pR);
    const sy = ph => H - pB - (ph / 14) * (H - pT - pB);
    const d = res.pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.v).toFixed(1)},${sy(p.pH).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:230px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      <line x1="${sx(res.vEq)}" y1="${pT}" x2="${sx(res.vEq)}" y2="${H - pB}" stroke="#f59e0b" stroke-dasharray="4,3"/>
      <line x1="${pL}" y1="${sy(7)}" x2="${W - pR}" y2="${sy(7)}" stroke="currentColor" stroke-opacity="0.2" stroke-dasharray="3,3"/>
      <path d="${d}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>
      <circle cx="${sx(res.vEq)}" cy="${sy(res.eqPH)}" r="4.5" fill="#f59e0b"/>
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <line x1="${pL}" y1="${pT}" x2="${pL}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <text x="${(pL + W - pR) / 2}" y="${H - 6}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">Titrant Volume (mL)</text>
      <text x="14" y="${(pT + H - pB) / 2}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor" transform="rotate(-90, 14, ${(pT + H - pB) / 2})">pH</text>
    </svg>`;
  }

  function renderChromSVG({ tR1, w1, tR2, w2 }) {
    const W = 520, H = 200, pL = 36, pR = 16, pT = 16, pB = 34;
    const tMax = Math.max(tR1, tR2) + Math.max(w1, w2) * 2.5;
    const s1 = w1 / 4, s2 = w2 / 4;
    const sx = t => pL + (t / tMax) * (W - pL - pR);
    const sig = t => Math.exp(-0.5 * Math.pow((t - tR1) / s1, 2)) + 0.85 * Math.exp(-0.5 * Math.pow((t - tR2) / s2, 2));
    const sy = y => H - pB - (y / 1.15) * (H - pT - pB);
    const pts = [];
    for (let i = 0; i <= 140; i++) {
      const t = (i / 140) * tMax;
      pts.push(`${i ? 'L' : 'M'}${sx(t).toFixed(1)},${sy(sig(t)).toFixed(1)}`);
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:210px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <path d="${pts.join(' ')}" fill="none" stroke="#10b981" stroke-width="2.2"/>
      <text x="${(pL + W - pR) / 2}" y="${H - 6}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">Retention Time (min)</text>
    </svg>`;
  }

  function injectStyles() {
    if (document.getElementById('saAnaStyle')) return;
    const st = document.createElement('style');
    st.id = 'saAnaStyle';
    st.textContent = `
      #saAnaModal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saAnaCard{width:min(900px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saAnaCard{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saAnaCard input,#saAnaCard select{width:100%;box-sizing:border-box;border-radius:9px;padding:7px 9px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:12.5px;}
      body.light-theme #saAnaCard input,body.light-theme #saAnaCard select{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saAnaCard .an-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(14,165,233,0.45);background:#0284c7;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saAnaCard .an-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saAnaCard .an-btn.active{background:#0284c7;color:#fff;border-color:#0284c7;}
      #saAnaCard .an-box{padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.45);font-size:12.5px;margin-top:8px;}
      body.light-theme #saAnaCard .an-box{background:#f1f5f9;}
      @media(max-width:640px){#saAnaCard{width:97vw;padding:13px;}#saAnaCard div[style*='repeat(']{grid-template-columns:repeat(2,1fr)!important;}#saAnaCard div[style*='2fr 1fr']{grid-template-columns:1fr!important;}}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saAnaModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saAnaModal';
    m.innerHTML = `
      <div id="saAnaCard" role="dialog" aria-label="Analytical Chemistry Suite">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">🧪 Analytical Suite <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#0284c7;color:#fff;vertical-align:middle;">Titration · HPLC · Ksp</span></div>
            <div style="font-size:12px;opacity:.75;">Acid-base titration curves, HPLC/GC peak resolution & solubility / common ion precipitation.</div>
          </div>
          <button type="button" class="an-btn sec" id="saAnClose">✕</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0;">
          <button type="button" class="an-btn active" id="saAnTab1">📉 Titration</button>
          <button type="button" class="an-btn sec" id="saAnTab2">📊 HPLC / GC</button>
          <button type="button" class="an-btn sec" id="saAnTab3">🧂 Solubility & Ksp</button>
        </div>
        <div id="saAnP1">
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:8px;">
            <label style="font-size:11px;font-weight:700;">Type<select id="tType"><option value="weak" selected>Weak Acid</option><option value="strong">Strong Acid</option></select></label>
            <label style="font-size:11px;font-weight:700;">C_acid (M)<input id="tCA" type="number" step="0.01" value="0.10"></label>
            <label style="font-size:11px;font-weight:700;">V_acid (mL)<input id="tVA" type="number" step="5" value="25"></label>
            <label style="font-size:11px;font-weight:700;">C_base (M)<input id="tCB" type="number" step="0.01" value="0.10"></label>
            <label style="font-size:11px;font-weight:700;">pKa<input id="tPKa" type="number" step="0.1" value="4.76"></label>
          </div>
          <div id="tPlot"></div>
          <div id="tInfo" class="an-box"></div>
        </div>
        <div id="saAnP2" style="display:none;">
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:8px;">
            <label style="font-size:11px;font-weight:700;">t₀ (min)<input id="cT0" type="number" step="0.1" value="1.0"></label>
            <label style="font-size:11px;font-weight:700;">tR₁ (min)<input id="cTR1" type="number" step="0.1" value="4.2"></label>
            <label style="font-size:11px;font-weight:700;">w₁ (min)<input id="cW1" type="number" step="0.05" value="0.45"></label>
            <label style="font-size:11px;font-weight:700;">tR₂ (min)<input id="cTR2" type="number" step="0.1" value="5.1"></label>
            <label style="font-size:11px;font-weight:700;">w₂ (min)<input id="cW2" type="number" step="0.05" value="0.50"></label>
          </div>
          <div id="cPlot"></div>
          <div id="cInfo" class="an-box"></div>
        </div>
        <div id="saAnP3" style="display:none;">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            <label style="font-size:11px;font-weight:700;">Salt<select id="kSalt">${SALTS.map((s, i) => `<option value="${i}">${s.name} (${s.desc})</option>`).join('')}</select></label>
            <label style="font-size:11px;font-weight:700;">Common Ion [X⁻] (M)<input id="kIon" type="number" step="0.01" min="0" value="0"></label>
            <label style="font-size:11px;font-weight:700;">Trial Ion Product Q<input id="kQ" type="number" step="any" min="0" value="0"></label>
          </div>
          <div id="kInfo" class="an-box"></div>
        </div>
      </div>`;
    document.body.appendChild(m);
    const g = s => m.querySelector(s);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    g('#saAnClose').onclick = () => { m.style.display = 'none'; };
    const setTab = n => {
      [1, 2, 3].forEach(i => {
        g(`#saAnP${i}`).style.display = i === n ? '' : 'none';
        g(`#saAnTab${i}`).className = 'an-btn ' + (i === n ? 'active' : 'sec');
      });
    };
    g('#saAnTab1').onclick = () => setTab(1);
    g('#saAnTab2').onclick = () => setTab(2);
    g('#saAnTab3').onclick = () => setTab(3);

    function runT() {
      const r = calcTitration({ cA: Number(g('#tCA').value) || 0.1, vA: Number(g('#tVA').value) || 25, cB: Number(g('#tCB').value) || 0.1, pKa: Number(g('#tPKa').value) || 4.76, weak: g('#tType').value === 'weak' });
      g('#tPlot').innerHTML = renderTitrationSVG(r);
      g('#tInfo').innerHTML = `<b>Equivalence Volume:</b> ${r.vEq.toFixed(2)} mL &nbsp;|&nbsp; <b>pH at Eq.:</b> ${r.eqPH.toFixed(2)} &nbsp;|&nbsp; <b>Best Indicator:</b> ${r.indicator}`;
    }
    function runC() {
      const d = { t0: Number(g('#cT0').value) || 1, tR1: Number(g('#cTR1').value) || 4.2, w1: Number(g('#cW1').value) || 0.45, tR2: Number(g('#cTR2').value) || 5.1, w2: Number(g('#cW2').value) || 0.5 };
      const r = calcChrom(d);
      g('#cPlot').innerHTML = renderChromSVG(d);
      g('#cInfo').innerHTML = `<b>Resolution R<sub>s</sub>:</b> ${r.Rs.toFixed(2)} (${r.status}) &nbsp;|&nbsp; <b>N₁ / N₂:</b> ${Math.round(r.N1)} / ${Math.round(r.N2)} &nbsp;|&nbsp; <b>α:</b> ${r.alpha.toFixed(2)} &nbsp;|&nbsp; <b>k'₁ / k'₂:</b> ${r.k1.toFixed(2)} / ${r.k2.toFixed(2)}`;
    }
    function runK() {
      const r = calcSolubility(Number(g('#kSalt').value) || 0, Number(g('#kIon').value) || 0, Number(g('#kQ').value) || 0);
      g('#kInfo').innerHTML = `<b>${r.salt.name}</b> — K<sub>sp</sub> = <code>${r.salt.ksp.toExponential(2)}</code><br><b>Pure Molar Solubility:</b> <code>${r.pureS.toExponential(3)} M</code> &nbsp;|&nbsp; <b>With Common Ion:</b> <code>${r.effS.toExponential(3)} M</code><br><b>Status:</b> ${r.precip}`;
    }
    ['#tType', '#tCA', '#tVA', '#tCB', '#tPKa'].forEach(s => g(s).addEventListener('input', runT));
    ['#cT0', '#cTR1', '#cW1', '#cTR2', '#cW2'].forEach(s => g(s).addEventListener('input', runC));
    ['#kSalt', '#kIon', '#kQ'].forEach(s => g(s).addEventListener('input', runK));
    runT(); runC(); runK();
    return m;
  }

  window.SPACE_AMR_ANALYTICAL = {
    openModal(tab) {
      const m = ensureModal(); m.style.display = 'flex';
      if (tab === 'chrom') m.querySelector('#saAnTab2').click();
      else if (tab === 'ksp') m.querySelector('#saAnTab3').click();
      else m.querySelector('#saAnTab1').click();
    },
    calcTitration, calcChrom, calcSolubility, SALTS
  };
})();
