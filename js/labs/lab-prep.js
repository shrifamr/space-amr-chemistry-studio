// Space Amr v2.3 — Bench Solution Prep, Purity-Adjusted Weighing & Conc. Acid/Base Dilution
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_PREP = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  const REAGENTS = {
    hcl:   { name: 'HCl (37% w/w)',       mw: 36.46,  wtPct: 37.0, density: 1.18, isAcid: true },
    h2so4: { name: 'H₂SO₄ (98% w/w)',     mw: 98.08,  wtPct: 98.0, density: 1.84, isAcid: true },
    hno3:  { name: 'HNO₃ (70% w/w)',      mw: 63.01,  wtPct: 70.0, density: 1.41, isAcid: true },
    h3po4: { name: 'H₃PO₄ (85% w/w)',     mw: 98.00,  wtPct: 85.0, density: 1.69, isAcid: true },
    acoh:  { name: 'CH₃COOH (99.7% glacial)', mw: 60.05, wtPct: 99.7, density: 1.05, isAcid: true },
    nh3:   { name: 'NH₃ aq (28% w/w)',    mw: 17.03,  wtPct: 28.0, density: 0.90, isAcid: false },
    naoh:  { name: 'NaOH (solid pellets)',mw: 40.00,  wtPct: 99.0, density: null, isAcid: false }
  };

  function calcSolidPrep(mw, molarity, volML, purityPct) {
    const V = Math.max(0.001, +volML / 1000);
    const M = Math.max(0, +molarity);
    const pur = Math.min(100, Math.max(1, +purityPct || 100)) / 100;
    const moles = M * V;
    const pureGrams = moles * Math.max(0.1, +mw);
    const weighGrams = pureGrams / pur;
    return { moles, pureGrams, weighGrams, volL: V, gPerL: pureGrams / V, ppm: (pureGrams / V) * 1000 };
  }

  function calcDilution(C1, C2, V2_mL) {
    if (C1 <= 0) throw new Error('Stock concentration C₁ must be > 0');
    if (C2 > C1) throw new Error('Target C₂ cannot exceed stock C₁');
    const V1_mL = (C2 * V2_mL) / C1;
    const solvent_mL = Math.max(0, V2_mL - V1_mL);
    return { V1_mL, solvent_mL, factor: C2 > 0 ? C1 / C2 : Infinity };
  }

  function calcConcReagent(key, targetM, volML) {
    const r = REAGENTS[key] || REAGENTS.hcl;
    if (!r.density) {
      const s = calcSolidPrep(r.mw, targetM, volML, r.wtPct);
      return { reagent: r.name, stockM: null, mode: 'solid', weighGrams: s.weighGrams, water_mL: volML, safety: 'Exothermic dissolution — wear goggles & gloves.' };
    }
    const stockM = (r.wtPct / 100 * r.density * 1000) / r.mw;
    const dil = calcDilution(stockM, targetM, volML);
    return {
      reagent: r.name, stockM, mode: 'liquid',
      add_mL: dil.V1_mL, water_mL: dil.solvent_mL,
      safety: r.isAcid ? 'SAFETY: Always add ACID slowly to WATER in a fume hood — NEVER water to acid!' : 'Prepare inside a fume hood with nitrile gloves & eye protection.'
    };
  }

  function openModal() {
    let ov = document.getElementById('saPrepModal');
    if (ov) { ov.style.display = 'flex'; return; }
    ov = document.createElement('div');
    ov.id = 'saPrepModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:14px;';
    ov.innerHTML = `<div style="width:min(760px,100%);max-height:90vh;overflow-y:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(96,165,250,0.45);border-radius:14px;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;font-size:1.15rem;">⚗️ Solution Prep &amp; Conc. Reagent Calculator</h2>
        <button id="saPrClose" class="btn-mini" type="button">✕ Close</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
        <button type="button" class="btn-mini pr-mode" data-m="reagent" style="outline:2px solid #3b82f6;">Conc. Acid/Base</button>
        <button type="button" class="btn-mini pr-mode" data-m="solid">Solid Weighing</button>
        <button type="button" class="btn-mini pr-mode" data-m="dilute">Dilution (C₁V₁=C₂V₂)</button>
      </div>
      <div id="prInputs" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-bottom:10px;font-size:12px;"></div>
      <div id="prOut" style="padding:12px;border-radius:10px;background:#090d16;border:1px solid #334155;font-size:13px;line-height:1.65;"></div>
      <div style="margin-top:8px;"><button id="prCopy" class="btn-mini" type="button">📋 Copy Lab Recipe</button></div>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.style.display = 'none'; };
    document.getElementById('saPrClose').onclick = () => ov.style.display = 'none';

    let mode = 'reagent', lastRecipe = '';
    const inpCss = 'width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;';

    function renderInputs() {
      const box = document.getElementById('prInputs');
      if (mode === 'reagent') {
        box.innerHTML = `
          <label>Reagent<select id="prKey" style="${inpCss}">${Object.entries(REAGENTS).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('')}</select></label>
          <label>Target M (mol/L)<input id="prM" type="number" value="1.0" step="0.1" style="${inpCss}"/></label>
          <label>Final Volume (mL)<input id="prV" type="number" value="250" step="10" style="${inpCss}"/></label>`;
      } else if (mode === 'solid') {
        box.innerHTML = `
          <label>MW (g/mol)<input id="prMW" type="number" value="58.44" step="0.01" style="${inpCss}"/></label>
          <label>Target M (mol/L)<input id="prM" type="number" value="0.5" step="0.05" style="${inpCss}"/></label>
          <label>Volume (mL)<input id="prV" type="number" value="500" step="10" style="${inpCss}"/></label>
          <label>Assay / Purity (%)<input id="prPur" type="number" value="99" step="0.5" style="${inpCss}"/></label>`;
      } else {
        box.innerHTML = `
          <label>Stock C₁ (M)<input id="prC1" type="number" value="10" step="0.5" style="${inpCss}"/></label>
          <label>Target C₂ (M)<input id="prC2" type="number" value="0.5" step="0.1" style="${inpCss}"/></label>
          <label>Final V₂ (mL)<input id="prV2" type="number" value="250" step="10" style="${inpCss}"/></label>`;
      }
      box.querySelectorAll('input, select').forEach(el => el.addEventListener('input', run));
      run();
    }

    function run() {
      const out = document.getElementById('prOut');
      try {
        if (mode === 'reagent') {
          const r = calcConcReagent(document.getElementById('prKey').value, +document.getElementById('prM').value, +document.getElementById('prV').value);
          if (r.mode === 'solid') {
            lastRecipe = `Weigh ${r.weighGrams.toFixed(3)} g of ${r.reagent} and dissolve in ~${(r.water_mL*0.7).toFixed(0)} mL DI water, then bring to ${r.water_mL} mL.`;
            out.innerHTML = `<div><strong>${r.reagent}</strong></div>
              <div>Weigh: <strong style="color:#60a5fa;font-size:1.15rem;">${r.weighGrams.toFixed(3)} g</strong> · Final Volume: <strong>${r.water_mL} mL</strong></div>
              <div style="margin-top:6px;color:#fbbf24;font-size:12px;">⚠️ ${r.safety}</div>`;
          } else {
            lastRecipe = `Measure ${r.add_mL.toFixed(2)} mL of ${r.reagent} (stock ≈ ${r.stockM.toFixed(2)} M) and slowly add to ${r.water_mL.toFixed(1)} mL DI water.`;
            out.innerHTML = `<div><strong>${r.reagent}</strong> · Stock Molarity ≈ <strong>${r.stockM.toFixed(2)} M</strong></div>
              <div>Add <strong style="color:#60a5fa;font-size:1.15rem;">${r.add_mL.toFixed(2)} mL</strong> reagent slowly to <strong>${r.water_mL.toFixed(1)} mL</strong> DI water</div>
              <div style="margin-top:6px;color:#f87171;font-size:12px;">🛑 ${r.safety}</div>`;
          }
        } else if (mode === 'solid') {
          const s = calcSolidPrep(+document.getElementById('prMW').value, +document.getElementById('prM').value, +document.getElementById('prV').value, +document.getElementById('prPur').value);
          lastRecipe = `Weigh ${s.weighGrams.toFixed(4)} g (purity-adjusted) to make ${(s.volL*1000).toFixed(0)} mL (${s.gPerL.toFixed(3)} g/L, ${s.ppm.toFixed(0)} ppm).`;
          out.innerHTML = `<div>Weigh (purity-adjusted): <strong style="color:#60a5fa;font-size:1.18rem;">${s.weighGrams.toFixed(4)} g</strong></div>
            <div>Pure solute: <strong>${s.pureGrams.toFixed(4)} g</strong> · Moles: <strong>${s.moles.toFixed(4)} mol</strong> · Conc: <strong>${s.gPerL.toFixed(3)} g/L</strong> (${s.ppm.toFixed(0)} ppm)</div>`;
        } else {
          const d = calcDilution(+document.getElementById('prC1').value, +document.getElementById('prC2').value, +document.getElementById('prV2').value);
          lastRecipe = `Pipette ${d.V1_mL.toFixed(2)} mL of stock C₁ + ${d.solvent_mL.toFixed(2)} mL solvent (DF = ${d.factor.toFixed(1)}×).`;
          out.innerHTML = `<div>Stock Volume (V₁): <strong style="color:#60a5fa;font-size:1.18rem;">${d.V1_mL.toFixed(2)} mL</strong> · Solvent to add: <strong>${d.solvent_mL.toFixed(2)} mL</strong></div>
            <div>Dilution Factor: <strong>${d.factor.toFixed(2)}×</strong></div>`;
        }
      } catch (err) {
        out.innerHTML = `<div style="color:#f87171;">⚠️ ${err.message}</div>`;
      }
    }

    ov.querySelectorAll('.pr-mode').forEach(b => b.onclick = () => {
      mode = b.dataset.m;
      ov.querySelectorAll('.pr-mode').forEach(x => x.style.outline = 'none');
      b.style.outline = '2px solid #3b82f6';
      renderInputs();
    });
    document.getElementById('prCopy').onclick = () => navigator.clipboard?.writeText(lastRecipe);
    renderInputs();
  }

  function initDockBtn() {
    const dock = document.getElementById('saV2Dock');
    if (!dock || document.getElementById('saPrDockBtn')) return;
    const b = document.createElement('button');
    b.id = 'saPrDockBtn'; b.type = 'button'; b.textContent = '⚗️ Solution Prep';
    b.style.cssText = 'padding:7px 11px;border-radius:999px;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid rgba(96,165,250,0.45);background:rgba(15,23,42,0.92);color:#e0f2fe;touch-action:manipulation;';
    b.onclick = openModal;
    dock.insertBefore(b, dock.firstChild);
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(initDockBtn, 220));
    else setTimeout(initDockBtn, 220);
  }

  return { REAGENTS, calcSolidPrep, calcDilution, calcConcReagent, openModal };
});
