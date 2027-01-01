// Space Amr — Phase 2 UI: Plotly-style Canvas Hover Inspector + Math Pro Workbench
(function initPhase2UI() {
  // A) Non-destructive interactive hover coordinate badge for all 2D plot canvases
  const skipIds = new Set(['vseprCanvas', 'p1ViewerCanvas', 'chemDrawCanvas']);
  let badge = document.getElementById('saPlotBadge');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'saPlotBadge';
    badge.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;display:none;padding:4px 8px;border-radius:7px;color:#f8fafc;font:11px ui-monospace,monospace;background:rgba(15,23,42,0.92);color:#e2e8f0;border:1px solid rgba(96,165,250,0.45);box-shadow:0 4px 14px rgba(0,0,0,0.35);';
    document.body.appendChild(badge);
  }
  document.querySelectorAll('canvas').forEach(cv => {
    if (skipIds.has(cv.id)) return;
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) return;
      const rx = ((e.clientX - r.left) / r.width * 100).toFixed(1);
      const ry = (100 - (e.clientY - r.top) / r.height * 100).toFixed(1);
      badge.textContent = `x: ${rx}%  ·  y: ${ry}%`;
      badge.style.left = (e.clientX + 14) + 'px';
      badge.style.top = (e.clientY - 26) + 'px';
      badge.style.display = 'block';
    });
    cv.addEventListener('pointerleave', () => { badge.style.display = 'none'; });
  });

  // B) Inject Math Pro, Lab Stats & Unit Converter card into #panel-tools
  const M = window.SPACE_AMR_MATHPRO;
  const toolsPanel = document.getElementById('panel-tools');
  if (M && toolsPanel && !document.getElementById('p2MathProCard')) {
    const card = document.createElement('div');
    card.id = 'p2MathProCard';
    card.className = 'card';
    card.style.gridColumn = '1 / -1';
    card.innerHTML = `
      <h2>Math Pro Workbench (Unit Converter · Analytical Stats · Linear Matrix Solver)</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">
        <div>
          <strong style="font-size:12.5px;">Engineering Unit Converter</strong>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
            <select id="p2UCat" style="width:auto;font-size:12px;">
              <option value="pressure">Pressure</option>
              <option value="energy">Energy</option>
              <option value="temp">Temperature</option>
              <option value="volume">Volume</option>
            </select>
            <input type="number" id="p2UVal" value="1" step="any" style="width:90px;font-size:12px;" />
          </div>
          <div style="display:flex;gap:6px;margin-top:6px;align-items:center;">
            <select id="p2UFrom" style="flex:1;font-size:12px;"></select>
            <span>→</span>
            <select id="p2UTo" style="flex:1;font-size:12px;"></select>
          </div>
          <div id="p2UOut" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px solid var(--border);font-family:ui-monospace,monospace;font-size:13px;">—</div>
        </div>
        <div>
          <strong style="font-size:12.5px;">Replicate Statistics (Mean, SD, %RSD, 95% CI)</strong>
          <textarea id="p2StatsIn" rows="3" style="width:100%;margin-top:8px;font-family:ui-monospace,monospace;font-size:12px;padding:6px;border-radius:8px;">10.12, 10.05, 10.18, 10.09, 10.14</textarea>
          <div id="p2StatsOut" style="margin-top:6px;font-size:12px;line-height:1.55;font-family:ui-monospace,monospace;"></div>
        </div>
        <div>
          <strong style="font-size:12.5px;">2×2 Mass / Energy Balance Solver (Ax = b)</strong>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:8px;font-size:11.5px;">
            <input type="number" id="p2a11" value="2" step="any" title="a11" />
            <input type="number" id="p2a12" value="1" step="any" title="a12" />
            <input type="number" id="p2b1"  value="5" step="any" title="b1" />
            <input type="number" id="p2a21" value="1" step="any" title="a21" />
            <input type="number" id="p2a22" value="3" step="any" title="a22" />
            <input type="number" id="p2b2"  value="10" step="any" title="b2" />
          </div>
          <div id="p2MatOut" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px solid var(--border);font-family:ui-monospace,monospace;font-size:12.5px;">—</div>
        </div>
      </div>
    `;
    toolsPanel.appendChild(card);

    const unitsByCat = {
      pressure: ['atm', 'bar', 'kPa', 'MPa', 'Pa', 'psi', 'mmHg'],
      energy:   ['kJ', 'J', 'kcal', 'cal', 'BTU', 'eV'],
      temp:     ['C', 'K', 'F', 'R'],
      volume:   ['L', 'mL', 'm3', 'gal']
    };
    const uCat = document.getElementById('p2UCat');
    const uFrom = document.getElementById('p2UFrom');
    const uTo = document.getElementById('p2UTo');
    const uVal = document.getElementById('p2UVal');
    const uOut = document.getElementById('p2UOut');

    function populateUnits() {
      const list = unitsByCat[uCat.value];
      uFrom.innerHTML = list.map(u => `<option value="${u}">${u}</option>`).join('');
      uTo.innerHTML = list.map((u, i) => `<option value="${u}" ${i === 1 ? 'selected' : ''}>${u}</option>`).join('');
      runUnit();
    }
    function runUnit() {
      try {
        const res = M.convertUnit(parseFloat(uVal.value) || 0, uFrom.value, uTo.value, uCat.value);
        uOut.textContent = `${uVal.value} ${uFrom.value} = ${Math.abs(res) >= 1e-4 && Math.abs(res) < 1e6 ? res.toPrecision(6) : res.toExponential(4)} ${uTo.value}`;
      } catch (err) { uOut.textContent = err.message; }
    }
    uCat.addEventListener('change', populateUnits);
    [uFrom, uTo, uVal].forEach(el => el.addEventListener('input', runUnit));
    populateUnits();

    function runStats() {
      try {
        const nums = document.getElementById('p2StatsIn').value.split(/[\s,;]+/).map(Number).filter(Number.isFinite);
        const s = M.stats(nums);
        document.getElementById('p2StatsOut').innerHTML =
          `n=${s.n} | Mean=${s.mean.toFixed(4)} ± ${s.std.toFixed(4)}<br/>` +
          `%RSD=${s.rsdPct.toFixed(2)}% | Median=${s.median.toFixed(4)} | 95% CI=±${s.ci95.toFixed(4)}`;
      } catch (err) { document.getElementById('p2StatsOut').textContent = err.message; }
    }
    document.getElementById('p2StatsIn').addEventListener('input', runStats);
    runStats();

    function runMat() {
      try {
        const g = id => parseFloat(document.getElementById(id).value) || 0;
        const A = [[g('p2a11'), g('p2a12')], [g('p2a21'), g('p2a22')]];
        const b = [g('p2b1'), g('p2b2')];
        const x = M.solveLinear(A, b);
        const d = M.det(A);
        document.getElementById('p2MatOut').textContent = `x₁ = ${x[0].toFixed(4)}  |  x₂ = ${x[1].toFixed(4)}  (det=${d.toFixed(3)})`;
      } catch (err) { document.getElementById('p2MatOut').textContent = err.message; }
    }
    ['p2a11','p2a12','p2b1','p2a21','p2a22','p2b2'].forEach(id => document.getElementById(id).addEventListener('input', runMat));
    runMat();
  }
})();
