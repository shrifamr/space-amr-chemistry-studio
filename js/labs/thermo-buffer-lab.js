// Space Amr v2.6 — Henderson-Hasselbalch Buffer Designer & Scientific ChemE Unit Converter
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_BUFFER = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  const BUFFERS = {
    acetate:   { name: 'Acetate (CH₃COOH / CH₃COO⁻)',  pKa: 4.76 },
    phosphate: { name: 'Phosphate (H₂PO₄⁻ / HPO₄²⁻)',  pKa: 7.20 },
    tris:      { name: 'Tris (Tris·H⁺ / Tris)',         pKa: 8.06 },
    hepes:     { name: 'HEPES (biological)',            pKa: 7.55 },
    ammonium:  { name: 'Ammonium (NH₄⁺ / NH₃)',         pKa: 9.25 },
    bicarb:    { name: 'Bicarbonate (H₂CO₃ / HCO₃⁻)',  pKa: 6.35 },
    citrate2:  { name: 'Citrate (pKa₂)',                pKa: 4.76 }
  };

  function designBuffer(pKa, targetPH, totalConcM, volML) {
    const ratio = Math.pow(10, targetPH - pKa); // [Base] / [Acid]
    const Ctot = Math.max(1e-6, +totalConcM);
    const V = Math.max(0.001, +volML / 1000);
    const cAcid = Ctot / (1 + ratio);
    const cBase = Ctot - cAcid;
    const beta = 2.303 * Ctot * (cAcid * cBase) / (Ctot * Ctot); // Buffer capacity mol/(L·pH)
    const inWindow = Math.abs(targetPH - pKa) <= 1.0;
    return {
      pKa, targetPH, ratio, cAcid, cBase,
      molAcid: cAcid * V, molBase: cBase * V,
      beta, inWindow, window: [pKa - 1, pKa + 1]
    };
  }

  const PRESSURE_PA = { Pa: 1, kPa: 1000, bar: 1e5, atm: 101325, psi: 6894.757293, mmHg: 133.322368 };
  const ENERGY_J    = { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, BTU: 1055.05585, eV: 1.602176634e-19 };
  const FLOW_M3S    = { 'm3/s': 1, 'L/s': 0.001, 'L/min': 0.001/60, 'm3/h': 1/3600, GPM: 6.30901964e-5 };

  function convertUnit(group, val, from, to) {
    const v = +val;
    if (group === 'temperature') {
      let K = v;
      if (from === 'C') K = v + 273.15;
      else if (from === 'F') K = (v - 32) * 5/9 + 273.15;
      else if (from === 'R') K = v * 5/9;
      if (to === 'K') return K;
      if (to === 'C') return K - 273.15;
      if (to === 'F') return (K - 273.15) * 9/5 + 32;
      if (to === 'R') return K * 9/5;
      return K;
    }
    const map = group === 'pressure' ? PRESSURE_PA : group === 'energy' ? ENERGY_J : FLOW_M3S;
    return (v * map[from]) / map[to];
  }

  function openModal() {
    let ov = document.getElementById('saBufModal');
    if (ov) { ov.style.display = 'flex'; return; }
    ov = document.createElement('div');
    ov.id = 'saBufModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:14px;';
    ov.innerHTML = `<div style="width:min(760px,100%);max-height:90vh;overflow-y:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(96,165,250,0.45);border-radius:14px;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;font-size:1.15rem;">🧫 Buffer Designer &amp; ChemE Unit Converter</h2>
        <button id="saBfClose" class="btn-mini" type="button">✕ Close</button>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:10px;">
        <button type="button" class="btn-mini bf-tab" data-t="buf" style="outline:2px solid #3b82f6;">Buffer Designer</button>
        <button type="button" class="btn-mini bf-tab" data-t="unit">Unit Converter</button>
      </div>
      <div id="bfBody"></div>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.style.display = 'none'; };
    document.getElementById('saBfClose').onclick = () => ov.style.display = 'none';

    const inpCss = 'width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;';
    let tab = 'buf';

    function render() {
      const body = document.getElementById('bfBody');
      if (tab === 'buf') {
        body.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;font-size:12px;margin-bottom:10px;">
            <label>Buffer System<select id="bfSys" style="${inpCss}">${Object.entries(BUFFERS).map(([k,v])=>`<option value="${k}">${v.name} (${v.pKa})</option>`).join('')}</select></label>
            <label>Target pH<input id="bfPH" type="number" value="7.4" step="0.1" style="${inpCss}"/></label>
            <label>Total Conc (M)<input id="bfC" type="number" value="0.1" step="0.01" style="${inpCss}"/></label>
            <label>Volume (mL)<input id="bfV" type="number" value="500" step="25" style="${inpCss}"/></label>
          </div>
          <div id="bfOut" style="padding:12px;border-radius:10px;background:#090d16;border:1px solid #334155;font-size:13px;line-height:1.65;"></div>`;
        const runB = () => {
          const b = BUFFERS[document.getElementById('bfSys').value];
          const r = designBuffer(b.pKa, +document.getElementById('bfPH').value, +document.getElementById('bfC').value, +document.getElementById('bfV').value);
          document.getElementById('bfOut').innerHTML = `
            <div><strong>[Base]/[Acid] Ratio:</strong> <strong style="color:#60a5fa;">${r.ratio.toFixed(3)}</strong> · <strong>Capacity β:</strong> ${r.beta.toFixed(4)} mol/(L·pH)</div>
            <div>Weak Acid: <strong>${r.cAcid.toFixed(4)} M</strong> (${(r.molAcid*1000).toFixed(2)} mmol) · Conjugate Base: <strong>${r.cBase.toFixed(4)} M</strong> (${(r.molBase*1000).toFixed(2)} mmol)</div>
            <div style="margin-top:5px;color:${r.inWindow ? '#4ade80' : '#fbbf24'};font-size:12px;">
              ${r.inWindow ? '✅ Within optimal buffer window' : '⚠️ Outside effective buffer window'} (${r.window[0].toFixed(2)} – ${r.window[1].toFixed(2)})
            </div>`;
        };
        document.getElementById('bfSys').value = 'phosphate';
        ['bfSys','bfPH','bfC','bfV'].forEach(id => document.getElementById(id).addEventListener('input', runB));
        runB();
      } else {
        const UNITS = {
          pressure: Object.keys(PRESSURE_PA),
          temperature: ['C', 'K', 'F', 'R'],
          energy: Object.keys(ENERGY_J),
          flow: Object.keys(FLOW_M3S)
        };
        body.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;font-size:12px;margin-bottom:10px;">
            <label>Quantity<select id="unGrp" style="${inpCss}"><option value="pressure">Pressure</option><option value="temperature">Temperature</option><option value="energy">Energy</option><option value="flow">Vol. Flow</option></select></label>
            <label>Value<input id="unVal" type="number" value="1" step="any" style="${inpCss}"/></label>
            <label>From<select id="unFrom" style="${inpCss}"></select></label>
            <label>To<select id="unTo" style="${inpCss}"></select></label>
          </div>
          <div id="unOut" style="padding:12px;border-radius:10px;background:#090d16;border:1px solid #334155;font-size:1.2rem;font-weight:700;color:#60a5fa;"></div>`;
        const fill = () => {
          const g = document.getElementById('unGrp').value;
          const opts = UNITS[g].map(u => `<option value="${u}">${u}</option>`).join('');
          document.getElementById('unFrom').innerHTML = opts;
          document.getElementById('unTo').innerHTML = opts;
          document.getElementById('unTo').selectedIndex = Math.min(1, UNITS[g].length - 1);
          runU();
        };
        const runU = () => {
          const g = document.getElementById('unGrp').value;
          const v = +document.getElementById('unVal').value;
          const f = document.getElementById('unFrom').value;
          const t = document.getElementById('unTo').value;
          const res = convertUnit(g, v, f, t);
          document.getElementById('unOut').textContent = `${v} ${f}  =  ${Math.abs(res) < 1e-3 || Math.abs(res) > 1e6 ? res.toExponential(5) : res.toFixed(5)} ${t}`;
        };
        document.getElementById('unGrp').onchange = fill;
        ['unVal','unFrom','unTo'].forEach(id => document.getElementById(id).addEventListener('input', runU));
        fill();
      }
    }

    ov.querySelectorAll('.bf-tab').forEach(b => b.onclick = () => {
      tab = b.dataset.t;
      ov.querySelectorAll('.bf-tab').forEach(x => x.style.outline = 'none');
      b.style.outline = '2px solid #3b82f6';
      render();
    });
    render();
  }

  function initDockBtn() {
    const dock = document.getElementById('saV2Dock');
    if (!dock || document.getElementById('saBfDockBtn')) return;
    const b = document.createElement('button');
    b.id = 'saBfDockBtn'; b.type = 'button'; b.textContent = '🧫 Buffer & Units';
    b.style.cssText = 'padding:7px 11px;border-radius:999px;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid rgba(96,165,250,0.45);background:rgba(15,23,42,0.92);color:#e0f2fe;touch-action:manipulation;';
    b.onclick = openModal;
    dock.insertBefore(b, dock.firstChild);
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(initDockBtn, 240));
    else setTimeout(initDockBtn, 240);
  }

  return { BUFFERS, designBuffer, convertUnit, openModal };
});
