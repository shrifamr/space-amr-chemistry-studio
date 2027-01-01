// Space Amr v3.2 — IR & 1H NMR Spectrum Simulator (MestReNova / ACD/Labs Alternative)
(function () {
  // [id, label, center cm-1, width, depth(0-1), note]
  const IR_BANDS = [
    { id: 'oh_alc', label: 'O–H (alcohol, H-bonded)', cm: 3350, w: 170, d: 0.72, note: 'Broad strong band' },
    { id: 'oh_acid', label: 'O–H (carboxylic acid)', cm: 3000, w: 260, d: 0.68, note: 'Very broad 2500–3300 cm⁻¹' },
    { id: 'nh', label: 'N–H (amine/amide)', cm: 3320, w: 70, d: 0.55, note: 'Medium-strong sharp/doublet' },
    { id: 'ch_sp3', label: 'C–H (alkane sp³)', cm: 2940, w: 65, d: 0.62, note: 'Strong 2850–2980 cm⁻¹' },
    { id: 'ch_ar', label: 'C–H (aromatic sp²)', cm: 3055, w: 35, d: 0.35, note: 'Weak-med >3000 cm⁻¹' },
    { id: 'cn', label: 'C≡N (nitrile)', cm: 2250, w: 22, d: 0.58, note: 'Sharp diagnostic peak' },
    { id: 'co_ket', label: 'C=O (ketone)', cm: 1715, w: 26, d: 0.88, note: 'Very strong sharp' },
    { id: 'co_est', label: 'C=O (ester)', cm: 1740, w: 26, d: 0.88, note: 'Very strong sharp' },
    { id: 'co_acid', label: 'C=O (carboxylic acid)', cm: 1695, w: 30, d: 0.86, note: 'Very strong H-bonded' },
    { id: 'cc_ar', label: 'C=C (aromatic ring)', cm: 1585, w: 28, d: 0.45, note: 'Ring stretch 1450–1600 cm⁻¹' },
    { id: 'cc_ar2', label: 'C=C (aromatic ring 2)', cm: 1495, w: 25, d: 0.40, note: 'Secondary ring stretch' },
    { id: 'no2', label: 'NO₂ (nitro asym)', cm: 1530, w: 28, d: 0.78, note: 'Strong asymmetric stretch' },
    { id: 'co_single', label: 'C–O (alcohol/ester)', cm: 1210, w: 48, d: 0.70, note: 'Strong fingerprint 1050–1300' },
    { id: 'c_cl', label: 'C–Cl (alkyl/aryl)', cm: 720, w: 35, d: 0.58, note: 'Strong low-frequency' }
  ];

  const IR_PRESETS = {
    ethanol: { name: 'Ethanol (CH₃CH₂OH)', bands: ['oh_alc', 'ch_sp3', 'co_single'] },
    acetone: { name: 'Acetone (CH₃COCH₃)', bands: ['ch_sp3', 'co_ket'] },
    benzoic: { name: 'Benzoic Acid (PhCOOH)', bands: ['oh_acid', 'ch_ar', 'co_acid', 'cc_ar', 'cc_ar2', 'co_single'] },
    acn: { name: 'Acetonitrile (CH₃CN)', bands: ['ch_sp3', 'cn'] },
    etac: { name: 'Ethyl Acetate (CH₃COOCH₂CH₃)', bands: ['ch_sp3', 'co_est', 'co_single'] }
  };

  // [shift ppm, nH, mult (0=s,1=d,2=t,3=q), J_Hz, assignment]
  const NMR_PRESETS = {
    ethanol: {
      name: 'Ethanol (CH₃CH₂OH)',
      peaks: [
        { shift: 1.18, h: 3, mult: 2, j: 7.0, label: '–CH₃ (t, 3H)' },
        { shift: 3.65, h: 2, mult: 3, j: 7.0, label: '–CH₂–O (q, 2H)' },
        { shift: 2.60, h: 1, mult: 0, j: 0, label: '–OH (s, 1H)' }
      ]
    },
    etac: {
      name: 'Ethyl Acetate (CH₃COOCH₂CH₃)',
      peaks: [
        { shift: 1.26, h: 3, mult: 2, j: 7.1, label: '–OCH₂CH₃ (t, 3H)' },
        { shift: 2.05, h: 3, mult: 0, j: 0, label: 'CH₃–C=O (s, 3H)' },
        { shift: 4.12, h: 2, mult: 3, j: 7.1, label: '–OCH₂– (q, 2H)' }
      ]
    },
    toluene: {
      name: 'Toluene (PhCH₃)',
      peaks: [
        { shift: 2.36, h: 3, mult: 0, j: 0, label: 'Ar–CH₃ (s, 3H)' },
        { shift: 7.18, h: 5, mult: 0, j: 0, label: 'Ar–H (m/s, 5H)' }
      ]
    },
    acetone: {
      name: 'Acetone (CH₃COCH₃)',
      peaks: [{ shift: 2.17, h: 6, mult: 0, j: 0, label: '2× CH₃–C=O (s, 6H)' }]
    },
    ether: {
      name: 'Diethyl Ether (CH₃CH₂OCH₂CH₃)',
      peaks: [
        { shift: 1.21, h: 6, mult: 2, j: 7.0, label: '2× –CH₃ (t, 6H)' },
        { shift: 3.48, h: 4, mult: 3, j: 7.0, label: '2× –CH₂O– (q, 4H)' }
      ]
    }
  };

  const PASCAL = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]];
  const MULT_NAME = ['s', 'd', 't', 'q', 'quin'];

  function computeIRTransmittance(bandIds, cm) {
    let absorb = 0.02;
    for (const id of bandIds) {
      const b = IR_BANDS.find(x => x.id === id);
      if (!b) continue;
      const dx = (cm - b.cm) / b.w;
      absorb += b.d / (1 + dx * dx);
    }
    return Math.max(4, Math.min(100, (1 - Math.min(0.95, absorb)) * 100));
  }

  function renderIRSVG(bandIds) {
    const W = 540, H = 240, pL = 46, pR = 16, pT = 16, pB = 34;
    // Standard FT-IR x-axis: 4000 (left) -> 500 (right)
    const sx = cm => pL + ((4000 - cm) / 3500) * (W - pL - pR);
    const sy = T => pT + ((100 - T) / 100) * (H - pT - pB);
    let grid = '';
    [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500].forEach(cm => {
      grid += `<line x1="${sx(cm)}" y1="${pT}" x2="${sx(cm)}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.1"/>`;
      grid += `<text x="${sx(cm)}" y="${H - pB + 14}" font-size="9" text-anchor="middle" fill="currentColor" opacity="0.7">${cm}</text>`;
    });
    [100, 75, 50, 25, 0].forEach(t => {
      grid += `<line x1="${pL}" y1="${sy(t)}" x2="${W - pR}" y2="${sy(t)}" stroke="currentColor" stroke-opacity="0.1"/>`;
      grid += `<text x="${pL - 6}" y="${sy(t) + 3}" font-size="9" text-anchor="end" fill="currentColor" opacity="0.7">${t}%</text>`;
    });
    const d = [];
    for (let i = 0; i <= 140; i++) {
      const cm = 4000 - (i / 140) * 3500;
      const T = computeIRTransmittance(bandIds, cm);
      d.push(`${i ? 'L' : 'M'}${sx(cm).toFixed(1)},${sy(T).toFixed(1)}`);
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:245px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      ${grid}
      <path d="${d.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2"/>
      <text x="${(pL + W - pR) / 2}" y="${H - 6}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">Wavenumber (cm⁻¹)</text>
      <text x="12" y="${(pT + H - pB) / 2}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor" transform="rotate(-90, 12, ${(pT + H - pB) / 2})">% Transmittance</text>
    </svg>`;
  }

  function expandNMRSticks(peaks, freqMHz = 400) {
    const sticks = [];
    for (const p of peaks) {
      const m = Math.max(0, Math.min(4, p.mult || 0));
      const pat = PASCAL[m] || [1];
      const sum = pat.reduce((a, b) => a + b, 0);
      const jPpm = (p.j || 0) / freqMHz;
      for (let i = 0; i < pat.length; i++) {
        const offset = (i - (pat.length - 1) / 2) * jPpm;
        sticks.push({ ppm: p.shift + offset, amp: (p.h * pat[i]) / sum, label: p.label });
      }
    }
    return sticks;
  }

  function renderNMRSVG(peaks) {
    const W = 540, H = 240, pL = 38, pR = 16, pT = 18, pB = 34;
    // Standard 1H NMR x-axis: 10 (left) -> 0 (right)
    const sx = ppm => pL + ((10 - ppm) / 10) * (W - pL - pR);
    const sticks = expandNMRSticks(peaks, 400);
    const maxAmp = Math.max(0.1, ...sticks.map(s => s.amp));
    const sy = a => H - pB - (a / (maxAmp * 1.15)) * (H - pT - pB);
    let grid = '';
    for (let ppm = 0; ppm <= 10; ppm++) {
      grid += `<line x1="${sx(ppm)}" y1="${pT}" x2="${sx(ppm)}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.1"/>`;
      grid += `<text x="${sx(ppm)}" y="${H - pB + 14}" font-size="9" text-anchor="middle" fill="currentColor" opacity="0.7">${ppm}</text>`;
    }
    const lines = sticks.map(s => {
      const x = sx(Math.max(0, Math.min(10, s.ppm)));
      return `<line x1="${x.toFixed(1)}" y1="${H - pB}" x2="${x.toFixed(1)}" y2="${sy(s.amp).toFixed(1)}" stroke="#a78bfa" stroke-width="2"/>`;
    }).join('');
    const labels = peaks.map(p => `<text x="${sx(p.shift).toFixed(1)}" y="${pT + 10}" font-size="8.5" text-anchor="middle" fill="currentColor" opacity="0.85">${MULT_NAME[p.mult] || 's'} (${p.h}H)</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:245px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      ${grid}
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      ${lines}
      ${labels}
      <text x="${(pL + W - pR) / 2}" y="${H - 6}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">Chemical Shift δ (ppm) — 400 MHz</text>
    </svg>`;
  }

  function injectStyles() {
    if (document.getElementById('saSpecStyle')) return;
    const st = document.createElement('style');
    st.id = 'saSpecStyle';
    st.textContent = `
      #saSpecModal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saSpecCard{width:min(940px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saSpecCard{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saSpecCard select{border-radius:9px;padding:7px 9px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:12.5px;}
      body.light-theme #saSpecCard select{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saSpecCard .sp-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(56,189,248,0.45);background:#0284c7;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saSpecCard .sp-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saSpecCard .sp-btn.active{background:#0284c7;color:#fff;border-color:#0284c7;}
      #saSpecCard .sp-chip{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;padding:4px 8px;border-radius:999px;border:1px solid rgba(148,163,184,0.35);cursor:pointer;user-select:none;}
      #saSpecCard table{width:100%;border-collapse:collapse;font-size:11.5px;margin-top:8px;}
      #saSpecCard th,#saSpecCard td{padding:5px 7px;border-bottom:1px solid rgba(148,163,184,0.2);text-align:left;}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saSpecModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saSpecModal';
    m.innerHTML = `
      <div id="saSpecCard" role="dialog" aria-label="IR and 1H NMR Simulator">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">📡 IR & ¹H NMR Studio <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#0284c7;color:#fff;vertical-align:middle;">Free MestReNova</span></div>
            <div style="font-size:12px;opacity:.75;">Simulated FT-IR transmittance (4000→500 cm⁻¹) & ¹H NMR multiplet splitting (n+1 Pascal rule).</div>
          </div>
          <button type="button" class="sp-btn sec" id="saSpClose">✕</button>
        </div>
        <div style="display:flex;gap:8px;margin:12px 0;">
          <button type="button" class="sp-btn active" id="saSpTabIR">FT-IR Spectrum</button>
          <button type="button" class="sp-btn sec" id="saSpTabNMR">¹H NMR Spectrum</button>
        </div>
        <div id="saSpPaneIR">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px;">
            <select id="saIrPreset">${Object.entries(IR_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select>
            <button type="button" class="sp-btn sec" id="saIrCopy">Copy Peaks CSV</button>
          </div>
          <div id="saIrChips" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            ${IR_BANDS.map(b => `<label class="sp-chip"><input type="checkbox" value="${b.id}"> ${b.label}</label>`).join('')}
          </div>
          <div id="saIrPlot"></div>
          <div id="saIrTable"></div>
        </div>
        <div id="saSpPaneNMR" style="display:none;">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
            <select id="saNmrPreset">${Object.entries(NMR_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select>
            <button type="button" class="sp-btn sec" id="saNmrCopy">Copy NMR CSV</button>
          </div>
          <div id="saNmrPlot"></div>
          <div id="saNmrTable"></div>
        </div>
      </div>`;
    document.body.appendChild(m);
    const g = s => m.querySelector(s);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    g('#saSpClose').onclick = () => { m.style.display = 'none'; };

    g('#saSpTabIR').onclick = () => {
      g('#saSpPaneIR').style.display = ''; g('#saSpPaneNMR').style.display = 'none';
      g('#saSpTabIR').className = 'sp-btn active'; g('#saSpTabNMR').className = 'sp-btn sec';
    };
    g('#saSpTabNMR').onclick = () => {
      g('#saSpPaneIR').style.display = 'none'; g('#saSpPaneNMR').style.display = '';
      g('#saSpTabIR').className = 'sp-btn sec'; g('#saSpTabNMR').className = 'sp-btn active';
    };

    function getCheckedIR() {
      return Array.from(m.querySelectorAll('#saIrChips input:checked')).map(el => el.value);
    }
    function renderIR() {
      const ids = getCheckedIR();
      g('#saIrPlot').innerHTML = renderIRSVG(ids);
      const rows = ids.map(id => IR_BANDS.find(b => b.id === id)).filter(Boolean);
      g('#saIrTable').innerHTML = rows.length ? `<table><thead><tr><th>Functional Group</th><th>Center (cm⁻¹)</th><th>Note</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.label}</td><td><b>${r.cm}</b></td><td>${r.note}</td></tr>`).join('')}</tbody></table>` : '';
    }
    function loadIRPreset(key) {
      const p = IR_PRESETS[key];
      if (!p) return;
      m.querySelectorAll('#saIrChips input').forEach(cb => { cb.checked = p.bands.includes(cb.value); });
      renderIR();
    }
    g('#saIrPreset').onchange = e => loadIRPreset(e.target.value);
    m.querySelectorAll('#saIrChips input').forEach(cb => { cb.onchange = renderIR; });
    g('#saIrCopy').onclick = () => {
      const rows = getCheckedIR().map(id => IR_BANDS.find(b => b.id === id)).filter(Boolean);
      navigator.clipboard?.writeText(['Group,cm-1,Note'].concat(rows.map(r => `"${r.label}",${r.cm},"${r.note}"`)).join('\n'));
      g('#saIrCopy').textContent = '✓ Copied'; setTimeout(() => { g('#saIrCopy').textContent = 'Copy Peaks CSV'; }, 1200);
    };

    function renderNMR(key) {
      const p = NMR_PRESETS[key];
      if (!p) return;
      g('#saNmrPlot').innerHTML = renderNMRSVG(p.peaks);
      g('#saNmrTable').innerHTML = `<table><thead><tr><th>Assignment</th><th>δ (ppm)</th><th>Integration</th><th>Multiplicity</th><th>J (Hz)</th></tr></thead><tbody>${
        p.peaks.map(pk => `<tr><td>${pk.label}</td><td><b>${pk.shift.toFixed(2)}</b></td><td>${pk.h}H</td><td>${MULT_NAME[pk.mult] || 's'}</td><td>${pk.j || '—'}</td></tr>`).join('')
      }</tbody></table>`;
    }
    g('#saNmrPreset').onchange = e => renderNMR(e.target.value);
    g('#saNmrCopy').onclick = () => {
      const p = NMR_PRESETS[g('#saNmrPreset').value];
      if (!p) return;
      navigator.clipboard?.writeText(['Label,ppm,H,Mult,J_Hz'].concat(p.peaks.map(pk => `"${pk.label}",${pk.shift},${pk.h},${MULT_NAME[pk.mult] || 's'},${pk.j}`)).join('\n'));
      g('#saNmrCopy').textContent = '✓ Copied'; setTimeout(() => { g('#saNmrCopy').textContent = 'Copy NMR CSV'; }, 1200);
    };

    loadIRPreset('benzoic');
    renderNMR('ethanol');
    return m;
  }

  window.SPACE_AMR_SPECTRA = {
    openModal() { ensureModal().style.display = 'flex'; },
    IR_BANDS, IR_PRESETS, NMR_PRESETS, computeIRTransmittance, expandNMRSticks
  };
})();
