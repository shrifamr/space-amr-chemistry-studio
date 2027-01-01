// Space Amr v2.2 — Universal Formula Parser (Nested Brackets + Hydrates), Mass % & Moles Converter
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_STOICH = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const NA = 6.02214076e23;
  const AW = {
    H:1.008, He:4.0026, Li:6.94, Be:9.0122, B:10.81, C:12.011, N:14.007, O:15.999, F:18.998, Ne:20.18,
    Na:22.99, Mg:24.305, Al:26.982, Si:28.085, P:30.974, S:32.06, Cl:35.45, Ar:39.948, K:39.098, Ca:40.078,
    Sc:44.956, Ti:47.867, V:50.942, Cr:51.996, Mn:54.938, Fe:55.845, Co:58.933, Ni:58.693, Cu:63.546, Zn:65.38,
    Ga:69.723, Ge:72.63, As:74.922, Se:78.971, Br:79.904, Kr:83.798, Rb:85.468, Sr:87.62, Y:88.906, Zr:91.224,
    Mo:95.95, Ag:107.868, Cd:112.414, Sn:118.71, Sb:121.76, I:126.904, Xe:131.293, Cs:132.905, Ba:137.327,
    W:183.84, Pt:195.084, Au:196.967, Hg:200.592, Pb:207.2, Bi:208.98, U:238.029
  };

  function parseSegment(seg) {
    const stack = [{}];
    let i = 0;
    while (i < seg.length) {
      const ch = seg[i];
      if (ch === '(' || ch === '[') {
        stack.push({});
        i++;
      } else if (ch === ')' || ch === ']') {
        if (stack.length === 1) throw new Error('Unmatched closing bracket');
        i++;
        let numStr = '';
        while (i < seg.length && /[0-9.]/.test(seg[i])) numStr += seg[i++];
        const mult = numStr ? parseFloat(numStr) : 1;
        const top = stack.pop();
        const cur = stack[stack.length - 1];
        Object.entries(top).forEach(([el, cnt]) => { cur[el] = (cur[el] || 0) + cnt * mult; });
      } else if (/[A-Z]/.test(ch)) {
        let el = ch; i++;
        while (i < seg.length && /[a-z]/.test(seg[i])) el += seg[i++];
        if (!(el in AW)) throw new Error(`Unknown element symbol: ${el}`);
        let numStr = '';
        while (i < seg.length && /[0-9.]/.test(seg[i])) numStr += seg[i++];
        const cnt = numStr ? parseFloat(numStr) : 1;
        const cur = stack[stack.length - 1];
        cur[el] = (cur[el] || 0) + cnt;
      } else if (/\s/.test(ch)) {
        i++;
      } else {
        throw new Error(`Unexpected character "${ch}"`);
      }
    }
    if (stack.length !== 1) throw new Error('Unclosed bracket');
    return stack[0];
  }

  function analyzeFormula(raw, massGrams) {
    const clean = String(raw || '').trim();
    if (!clean) throw new Error('Enter a chemical formula');
    const parts = clean.split(/[·•*]/);
    const total = {};
    parts.forEach(p => {
      const t = p.trim();
      if (!t) return;
      const m = t.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
      const coeff = m && m[2] ? parseFloat(m[1]) : 1;
      const body = m && m[2] ? m[2] : t;
      const sub = parseSegment(body);
      Object.entries(sub).forEach(([el, cnt]) => { total[el] = (total[el] || 0) + cnt * coeff; });
    });
    let mw = 0;
    const breakdown = Object.entries(total).map(([el, count]) => {
      const subMass = AW[el] * count;
      mw += subMass;
      return { el, count, aw: AW[el], mass: subMass };
    });
    breakdown.forEach(b => { b.pct = mw > 0 ? (b.mass / mw) * 100 : 0; });
    breakdown.sort((a, b) => b.pct - a.pct);
    const g = isFinite(+massGrams) && +massGrams >= 0 ? +massGrams : mw;
    const moles = mw > 0 ? g / mw : 0;
    return { formula: clean, mw, breakdown, massGrams: g, moles, molecules: moles * NA };
  }

  function openModal() {
    let ov = document.getElementById('saStoichModal');
    if (ov) { ov.style.display = 'flex'; return; }
    ov = document.createElement('div');
    ov.id = 'saStoichModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:14px;';
    ov.innerHTML = `<div style="width:min(740px,100%);max-height:90vh;overflow-y:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(96,165,250,0.45);border-radius:14px;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;font-size:1.15rem;">🧪 Formula Lab — Molar Mass &amp; Elemental %</h2>
        <button id="saStClose" class="btn-mini" type="button">✕ Close</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;font-size:12px;">
        <input id="stFormula" type="text" value="CuSO4·5H2O" placeholder="e.g. Ca(OH)2, Al2(SO4)3, K4[Fe(CN)6]" style="flex:2;min-width:190px;padding:7px 10px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;font-weight:700;" />
        <input id="stGrams" type="number" value="100" step="any" min="0" placeholder="Sample mass (g)" style="flex:1;min-width:110px;padding:7px 10px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;" />
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">
        ${['H2O','Ca(OH)2','Al2(SO4)3','CuSO4·5H2O','K4[Fe(CN)6]','C8H10N4O2','C9H8O4'].map(f =>
          `<button type="button" class="btn-mini st-preset" data-f="${f}">${f}</button>`
        ).join('')}
      </div>
      <div id="stOut" style="font-size:12.8px;line-height:1.6;"></div>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.style.display = 'none'; };
    document.getElementById('saStClose').onclick = () => ov.style.display = 'none';

    function run() {
      const out = document.getElementById('stOut');
      try {
        const res = analyzeFormula(document.getElementById('stFormula').value, document.getElementById('stGrams').value);
        const colors = ['#3b82f6','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444'];
        out.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:10px;padding:10px;border-radius:10px;background:rgba(59,130,246,0.14);border:1px solid rgba(96,165,250,0.35);">
            <div><span style="opacity:0.75;font-size:11px;">Molar Mass</span><br><strong style="font-size:1.18rem;">${res.mw.toFixed(4)} g/mol</strong></div>
            <div><span style="opacity:0.75;font-size:11px;">Moles (${res.massGrams} g)</span><br><strong style="font-size:1.18rem;">${res.moles.toFixed(4)} mol</strong></div>
            <div><span style="opacity:0.75;font-size:11px;">Molecules</span><br><strong style="font-size:1.05rem;">${res.molecules.toExponential(3)}</strong></div>
          </div>
          ${res.breakdown.map((b, i) => `
            <div style="margin-bottom:6px;">
              <div style="display:flex;justify-content:space-between;font-size:12px;">
                <strong>${b.el} × ${b.count}</strong>
                <span>${b.mass.toFixed(3)} g/mol · <strong>${b.pct.toFixed(2)}%</strong></span>
              </div>
              <div style="height:8px;border-radius:999px;background:rgba(148,163,184,0.2);overflow:hidden;">
                <div style="height:100%;width:${b.pct.toFixed(2)}%;background:${colors[i % colors.length]};"></div>
              </div>
            </div>`).join('')}`;
      } catch (err) {
        out.innerHTML = `<div style="color:#f87171;font-weight:600;">⚠️ ${err.message}</div>`;
      }
    }
    document.getElementById('stFormula').addEventListener('input', run);
    document.getElementById('stGrams').addEventListener('input', run);
    ov.querySelectorAll('.st-preset').forEach(b => b.onclick = () => {
      document.getElementById('stFormula').value = b.dataset.f;
      run();
    });
    run();
  }

  function initDockBtn() {
    const dock = document.getElementById('saV2Dock');
    if (!dock || document.getElementById('saStDockBtn')) return;
    const b = document.createElement('button');
    b.id = 'saStDockBtn'; b.type = 'button'; b.textContent = '🧪 Formula Lab';
    b.style.cssText = 'padding:7px 11px;border-radius:999px;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid rgba(96,165,250,0.45);background:rgba(15,23,42,0.92);color:#e0f2fe;touch-action:manipulation;';
    b.onclick = openModal;
    dock.insertBefore(b, dock.firstChild);
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(initDockBtn, 200));
    else setTimeout(initDockBtn, 200);
  }

  return { AW, analyzeFormula, openModal };
});
