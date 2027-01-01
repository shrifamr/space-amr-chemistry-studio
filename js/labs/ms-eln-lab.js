// Space Amr v3.1 — Mass Spec Isotope Simulator & Electronic Lab Notebook (ChemDraw/MestReNova + Benchling Pro Alternative)
(function () {
  const escapeHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const MONO = {
    H: 1.007825, C: 12.0, N: 14.003074, O: 15.994915, F: 18.998403,
    Na: 22.98977, P: 30.973762, S: 31.972071, Cl: 34.968853, K: 38.963707,
    Ca: 39.962591, Fe: 55.934937, Cu: 62.929597, Br: 78.918337, I: 126.904473,
    Si: 27.976927, B: 11.009305, Mg: 23.985042, Zn: 63.929142, Ag: 106.905097
  };
  const AVG = {
    H: 1.008, C: 12.011, N: 14.007, O: 15.999, F: 18.998,
    Na: 22.99, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098,
    Ca: 40.078, Fe: 55.845, Cu: 63.546, Br: 79.904, I: 126.904,
    Si: 28.085, B: 10.81, Mg: 24.305, Zn: 65.38, Ag: 107.868
  };
  // Natural isotope abundance shifts [delta_mass, prob]
  const ISO = {
    C: [[0, 0.9893], [1, 0.0107]],
    H: [[0, 0.999885], [1, 0.000115]],
    N: [[0, 0.99636], [1, 0.00364]],
    O: [[0, 0.99757], [2, 0.00205]],
    S: [[0, 0.9499], [1, 0.0075], [2, 0.0425]],
    Cl: [[0, 0.7576], [2, 0.2424]],
    Br: [[0, 0.5069], [2, 0.4931]],
    Si: [[0, 0.9222], [1, 0.0468], [2, 0.0309]]
  };

  function parseFormula(raw) {
    const clean = String(raw || '').replace(/\s+/g, '').replace(/[·•*]/g, '.');
    const counts = {};
    const addMap = (src, mult) => Object.keys(src).forEach(k => { counts[k] = (counts[k] || 0) + src[k] * mult; });
    function parseSegment(seg) {
      let i = 0;
      const stack = [{}];
      while (i < seg.length) {
        const ch = seg[i];
        if (ch === '(' || ch === '[') { stack.push({}); i++; }
        else if (ch === ')' || ch === ']') {
          i++;
          let num = '';
          while (i < seg.length && /\d/.test(seg[i])) num += seg[i++];
          const mult = num ? parseInt(num, 10) : 1;
          const top = stack.pop();
          if (stack.length) Object.keys(top).forEach(k => { stack[stack.length - 1][k] = (stack[stack.length - 1][k] || 0) + top[k] * mult; });
        } else if (/[A-Z]/.test(ch)) {
          let el = ch; i++;
          while (i < seg.length && /[a-z]/.test(seg[i])) el += seg[i++];
          let num = '';
          while (i < seg.length && /\d/.test(seg[i])) num += seg[i++];
          const mult = num ? parseInt(num, 10) : 1;
          stack[stack.length - 1][el] = (stack[stack.length - 1][el] || 0) + mult;
        } else i++;
      }
      return stack[0];
    }
    clean.split('.').filter(Boolean).forEach(part => {
      const m = part.match(/^(\d+)(.*)$/);
      const mult = m ? parseInt(m[1], 10) : 1;
      const body = m ? m[2] : part;
      addMap(parseSegment(body), mult);
    });
    return counts;
  }

  function convolve(dist, isoList, count, maxOffset = 8) {
    let cur = dist.slice();
    for (let n = 0; n < count; n++) {
      const next = new Array(maxOffset + 1).fill(0);
      for (let i = 0; i <= maxOffset; i++) {
        if (cur[i] < 1e-8) continue;
        for (const [dm, prob] of isoList) {
          if (i + dm <= maxOffset) next[i + dm] += cur[i] * prob;
        }
      }
      cur = next;
    }
    return cur;
  }

  function calcMS(formula) {
    const counts = parseFormula(formula);
    let exactMass = 0, avgMass = 0;
    const unknown = [];
    for (const [el, n] of Object.entries(counts)) {
      if (MONO[el] == null) { unknown.push(el); continue; }
      exactMass += MONO[el] * n;
      avgMass += AVG[el] * n;
    }
    const maxOff = 8;
    let dist = new Array(maxOff + 1).fill(0);
    dist[0] = 1;
    for (const [el, n] of Object.entries(counts)) {
      if (ISO[el] && n <= 80) dist = convolve(dist, ISO[el], n, maxOff);
    }
    const maxP = Math.max(...dist, 1e-12);
    const peaks = dist.map((p, i) => ({
      offset: i,
      label: i === 0 ? 'M' : `M+${i}`,
      mz: exactMass + i * 1.00335,
      rel: (p / maxP) * 100
    })).filter(p => p.rel >= 0.4);

    // IHD / Degree of Unsaturation for C, H, N, halogens
    const c = counts.C || 0, h = counts.H || 0, n = counts.N || 0;
    const hal = (counts.F || 0) + (counts.Cl || 0) + (counts.Br || 0) + (counts.I || 0);
    const ihd = c > 0 ? Math.max(0, c + 1 - (h + hal - n) / 2) : null;
    return { formula, counts, exactMass, avgMass, ihd, peaks, unknown };
  }

  function renderMSSVG(res) {
    const W = 520, H = 220, pL = 46, pR = 16, pT = 18, pB = 34;
    const maxOff = Math.max(4, ...res.peaks.map(p => p.offset));
    const sx = off => pL + ((off + 0.5) / (maxOff + 1)) * (W - pL - pR);
    const sy = rel => H - pB - (rel / 105) * (H - pT - pB);
    const bars = res.peaks.map(p => `
      <line x1="${sx(p.offset)}" y1="${H - pB}" x2="${sx(p.offset)}" y2="${sy(p.rel)}" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
      <text x="${sx(p.offset)}" y="${sy(p.rel) - 6}" font-size="9.5" text-anchor="middle" fill="currentColor">${p.rel.toFixed(1)}%</text>
      <text x="${sx(p.offset)}" y="${H - pB + 13}" font-size="9.5" font-weight="700" text-anchor="middle" fill="currentColor">${p.label}</text>
      <text x="${sx(p.offset)}" y="${H - pB + 25}" font-size="8.5" text-anchor="middle" fill="currentColor" opacity="0.65">${p.mz.toFixed(2)}</text>
    `).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:230px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <line x1="${pL}" y1="${pT}" x2="${pL}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      ${bars}
      <text x="12" y="${(pT + H - pB) / 2}" font-size="9.5" font-weight="700" text-anchor="middle" fill="currentColor" transform="rotate(-90, 12, ${(pT + H - pB) / 2})">Rel. Int. (%)</text>
    </svg>`;
  }

  function injectStyles() {
    if (document.getElementById('saMsElnStyle')) return;
    const st = document.createElement('style');
    st.id = 'saMsElnStyle';
    st.textContent = `
      #saMsElnModal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saMsElnCard{width:min(880px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saMsElnCard{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saMsElnCard input,#saMsElnCard textarea{width:100%;box-sizing:border-box;border-radius:9px;padding:7px 10px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:12.5px;}
      body.light-theme #saMsElnCard input,body.light-theme #saMsElnCard textarea{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saMsElnCard .me-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(167,139,250,0.5);background:#7c3aed;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saMsElnCard .me-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saMsElnCard .me-btn.active{background:#7c3aed;color:#fff;border-color:#7c3aed;}
      #saMsElnCard .me-stat{padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.45);font-size:12.5px;}
      body.light-theme #saMsElnCard .me-stat{background:#f1f5f9;}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saMsElnModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saMsElnModal';
    const today = new Date().toISOString().slice(0, 10);
    m.innerHTML = `
      <div id="saMsElnCard" role="dialog" aria-label="Mass Spec & ELN Studio">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">🧾 Mass Spec & ELN Pro <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#7c3aed;color:#fff;vertical-align:middle;">Free MestReNova + Benchling</span></div>
            <div style="font-size:12px;opacity:.75;">Isotope pattern MS simulator (M, M+1, M+2, IHD) + Printable Electronic Lab Notebook with % yield.</div>
          </div>
          <button type="button" class="me-btn sec" id="saMeClose">✕</button>
        </div>
        <div style="display:flex;gap:8px;margin:12px 0;">
          <button type="button" class="me-btn active" id="saTabMS">📊 Mass Spec Simulator</button>
          <button type="button" class="me-btn sec" id="saTabELN">📓 Lab Notebook (ELN)</button>
        </div>
        <div id="saPaneMS">
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <input id="saMsFormula" value="C6H5Cl" placeholder="e.g. CHCl3, C2H5Br, C8H10N4O2" style="max-width:260px;font-family:monospace;font-weight:700;">
            <button type="button" class="me-btn" id="saMsRun">⚡ Simulate MS</button>
            <button type="button" class="me-btn sec" data-f="CHCl3">CHCl₃</button>
            <button type="button" class="me-btn sec" data-f="C2H5Br">C₂H₅Br</button>
            <button type="button" class="me-btn sec" data-f="C8H10N4O2">Caffeine</button>
            <button type="button" class="me-btn sec" id="saMsCopy">Copy Peaks CSV</button>
          </div>
          <div id="saMsInfo" class="me-stat" style="margin-bottom:10px;"></div>
          <div id="saMsPlot"></div>
        </div>
        <div id="saPaneELN" style="display:none;">
          <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;margin-bottom:8px;">
            <label style="font-size:11px;font-weight:700;">Experiment Title<input id="saElnTitle" placeholder="Synthesis of Aspirin"></label>
            <label style="font-size:11px;font-weight:700;">Date<input id="saElnDate" type="date" value="${today}"></label>
            <label style="font-size:11px;font-weight:700;">Chemist<input id="saElnAuthor" placeholder="Name"></label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:8px;">
            <label style="font-size:11px;font-weight:700;">Limiting Moles<input id="saElnMol" type="number" step="0.001" value="0.05"></label>
            <label style="font-size:11px;font-weight:700;">Product MW (g/mol)<input id="saElnMW" type="number" step="0.01" value="180.16"></label>
            <label style="font-size:11px;font-weight:700;">Ratio (prod/lim)<input id="saElnRatio" type="number" step="0.5" value="1"></label>
            <label style="font-size:11px;font-weight:700;">Actual Yield (g)<input id="saElnActual" type="number" step="0.01" value="7.45"></label>
          </div>
          <div id="saElnYieldBox" class="me-stat" style="margin-bottom:8px;"></div>
          <label style="font-size:11px;font-weight:700;">Observations & Notes
            <textarea id="saElnNotes" rows="5" placeholder="Color change, precipitate, temperature, TLC Rf, melting point..."></textarea>
          </label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" class="me-btn" id="saElnSave">💾 Save Local</button>
            <button type="button" class="me-btn sec" id="saElnExport">⬇ Export JSON</button>
            <button type="button" class="me-btn sec" id="saElnImport">⬆ Import JSON</button>
            <input id="saElnFile" type="file" accept=".json,application/json" style="display:none;">
            <button type="button" class="me-btn sec" id="saElnPrint">🖨 Print Report</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
    const g = s => m.querySelector(s);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    g('#saMeClose').onclick = () => { m.style.display = 'none'; };

    g('#saTabMS').onclick = () => {
      g('#saPaneMS').style.display = ''; g('#saPaneELN').style.display = 'none';
      g('#saTabMS').className = 'me-btn active'; g('#saTabELN').className = 'me-btn sec';
    };
    g('#saTabELN').onclick = () => {
      g('#saPaneMS').style.display = 'none'; g('#saPaneELN').style.display = '';
      g('#saTabELN').className = 'me-btn active'; g('#saTabMS').className = 'me-btn sec';
    };

    let lastMS = null;
    function runMS() {
      const f = g('#saMsFormula').value.trim();
      const res = calcMS(f);
      lastMS = res;
      g('#saMsInfo').innerHTML = `<b>Exact Mass (M):</b> ${res.exactMass.toFixed(5)} Da &nbsp;|&nbsp; <b>Avg MW:</b> ${res.avgMass.toFixed(3)} g/mol` +
        (res.ihd !== null ? ` &nbsp;|&nbsp; <b>IHD / DBE:</b> ${res.ihd}` : '') +
        (res.unknown.length ? ` &nbsp;|&nbsp; <span style="color:#f59e0b;">Unknown: ${res.unknown.join(', ')}</span>` : '');
      g('#saMsPlot').innerHTML = renderMSSVG(res);
    }
    g('#saMsRun').onclick = runMS;
    m.querySelectorAll('[data-f]').forEach(btn => {
      btn.onclick = () => { g('#saMsFormula').value = btn.getAttribute('data-f'); runMS(); };
    });
    g('#saMsCopy').onclick = () => {
      if (!lastMS) return;
      const csv = ['Label,m/z,RelIntensity%'].concat(lastMS.peaks.map(p => `${p.label},${p.mz.toFixed(5)},${p.rel.toFixed(2)}`)).join('\n');
      navigator.clipboard?.writeText(csv);
      g('#saMsCopy').textContent = '✓ Copied';
      setTimeout(() => { g('#saMsCopy').textContent = 'Copy Peaks CSV'; }, 1200);
    };

    function calcYield() {
      const mol = Number(g('#saElnMol').value) || 0;
      const mw = Number(g('#saElnMW').value) || 0;
      const ratio = Number(g('#saElnRatio').value) || 1;
      const actual = Number(g('#saElnActual').value) || 0;
      const theo = mol * ratio * mw;
      const pct = theo > 0 ? (actual / theo) * 100 : 0;
      const badge = pct >= 85 ? '🟢 Excellent' : pct >= 60 ? '🟡 Good' : pct > 0 ? '🟠 Low' : '—';
      g('#saElnYieldBox').innerHTML = `<b>Theoretical Yield:</b> ${theo.toFixed(3)} g &nbsp;|&nbsp; <b>% Yield:</b> <span style="font-size:14px;font-weight:800;">${pct.toFixed(1)}%</span> &nbsp; ${badge}`;
      return { theo, pct };
    }
    ['#saElnMol', '#saElnMW', '#saElnRatio', '#saElnActual'].forEach(sel => g(sel).addEventListener('input', calcYield));

    const KEY = 'space_amr_eln_v31';
    function getELN() {
      return {
        title: g('#saElnTitle').value, date: g('#saElnDate').value, author: g('#saElnAuthor').value,
        limitingMol: g('#saElnMol').value, productMW: g('#saElnMW').value, ratio: g('#saElnRatio').value,
        actualYield: g('#saElnActual').value, notes: g('#saElnNotes').value, ...calcYield()
      };
    }
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved) {
        if (saved.title) g('#saElnTitle').value = saved.title;
        if (saved.date) g('#saElnDate').value = saved.date;
        if (saved.author) g('#saElnAuthor').value = saved.author;
        if (saved.limitingMol) g('#saElnMol').value = saved.limitingMol;
        if (saved.productMW) g('#saElnMW').value = saved.productMW;
        if (saved.ratio) g('#saElnRatio').value = saved.ratio;
        if (saved.actualYield) g('#saElnActual').value = saved.actualYield;
        if (saved.notes) g('#saElnNotes').value = saved.notes;
      }
    } catch (_) {}
    g('#saElnSave').onclick = () => {
      try { localStorage.setItem(KEY, JSON.stringify(getELN())); } catch (_) {}
      g('#saElnSave').textContent = '✓ Saved';
      setTimeout(() => { g('#saElnSave').textContent = '💾 Save Local'; }, 1200);
    };
    g('#saElnExport').onclick = () => {
      const blob = new Blob([JSON.stringify(getELN(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ELN_${(g('#saElnDate').value || 'report')}.json`;
      a.click();
    };
    g('#saElnImport').onclick = () => g('#saElnFile').click();
    g('#saElnFile').onchange = e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const s = JSON.parse(String(fr.result || '{}'));
          if (s.title != null) g('#saElnTitle').value = s.title;
          if (s.date != null) g('#saElnDate').value = s.date;
          if (s.author != null) g('#saElnAuthor').value = s.author;
          if (s.limitingMol != null) g('#saElnMol').value = s.limitingMol;
          if (s.productMW != null) g('#saElnMW').value = s.productMW;
          if (s.ratio != null) g('#saElnRatio').value = s.ratio;
          if (s.actualYield != null) g('#saElnActual').value = s.actualYield;
          if (s.notes != null) g('#saElnNotes').value = s.notes;
          calcYield();
        } catch (_) {}
      };
      fr.readAsText(f);
    };
    g('#saElnPrint').onclick = () => {
      const d = getELN();
      const w = window.open('', '_blank');
      if (!w) return;
      w.document.write(`<html><head><title>${escapeHtml(d.title || 'ELN Report')}</title><style>body{font-family:sans-serif;padding:24px;line-height:1.6}h1{margin:0 0 6px}pre{background:#f1f5f9;padding:12px;border-radius:8px;white-space:pre-wrap}</style></head><body><h1>${escapeHtml(d.title || 'Lab Experiment Report')}</h1><p><b>Date:</b> ${escapeHtml(d.date)} &nbsp;|&nbsp; <b>Chemist:</b> ${escapeHtml(d.author || '—')}</p><p><b>Theoretical Yield:</b> ${d.theo.toFixed(3)} g &nbsp;|&nbsp; <b>Actual Yield:</b> ${escapeHtml(d.actualYield)} g &nbsp;|&nbsp; <b>% Yield:</b> ${d.pct.toFixed(1)}%</p><h3>Observations & Notes</h3><pre>${escapeHtml(d.notes || '—')}</pre><p style="opacity:.6;font-size:12px;">Generated by Space Amr v3.1 ELN Pro (Free & Offline)</p></body></html>`);
      w.document.close();
      w.print();
    };

    runMS();
    calcYield();
    return m;
  }

  window.SPACE_AMR_MSELN = {
    openModal() { ensureModal().style.display = 'flex'; },
    parseFormula, calcMS, escapeHtml
  };
})();
