// Space Amr v2.0 — Track 3: Step-by-Step Worked Chemistry & ChemE Problem Solver
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_SOLVER = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const R = 8.314462618;

  function solveProblem(kind, p) {
    if (kind === 'ph_weak') {
      const C0 = Math.max(1e-8, +p.a || 0.1), Ka = Math.max(1e-14, +p.b || 1.8e-5);
      const disc = Ka * Ka + 4 * Ka * C0;
      const H = (-Ka + Math.sqrt(disc)) / 2;
      const pH = -Math.log10(H);
      return {
        title: 'Weak Acid pH (Exact ICE Table)',
        answer: `pH = ${pH.toFixed(3)}`,
        steps: [
          `1. Write equilibrium: HA ⇌ H⁺ + A⁻ with Ka = x² / (C₀ − x)`,
          `2. Rearrange to quadratic: x² + Ka·x − Ka·C₀ = 0`,
          `3. Plug in C₀ = ${C0} M, Ka = ${Ka.toExponential(2)}`,
          `4. Discriminant Δ = Ka² + 4·Ka·C₀ = ${disc.toExponential(4)}`,
          `5. Positive root [H⁺] = (−Ka + √Δ) / 2 = ${H.toExponential(4)} M`,
          `6. pH = −log₁₀([H⁺]) = ${pH.toFixed(3)}`
        ]
      };
    }
    if (kind === 'gibbs') {
      const dH = (+p.a || -92.2) * 1000, dS = +p.b || -198.8, T = Math.max(1, +p.c || 298.15);
      const dG = dH - T * dS;
      const lnK = -dG / (R * T);
      const K = lnK > 500 ? Infinity : Math.exp(lnK);
      return {
        title: 'Gibbs Free Energy & Equilibrium Constant',
        answer: `ΔG° = ${(dG/1000).toFixed(2)} kJ/mol · ${dG < 0 ? 'Spontaneous' : 'Non-spontaneous'}`,
        steps: [
          `1. Convert units: ΔH° = ${dH.toFixed(0)} J/mol, ΔS° = ${dS} J/(mol·K), T = ${T} K`,
          `2. Formula: ΔG° = ΔH° − T·ΔS°`,
          `3. Substitute: ΔG° = ${dH.toFixed(0)} − (${T} × ${dS}) = ${dG.toFixed(1)} J/mol = ${(dG/1000).toFixed(2)} kJ/mol`,
          `4. Compute ln(K) = −ΔG° / (R·T) = ${lnK.toFixed(3)}`,
          `5. Equilibrium constant K = e^(ln K) = ${isFinite(K) ? K.toExponential(3) : '≫ 10²⁰⁰'}`,
          `6. Sign check: ΔG° ${dG < 0 ? '< 0 → Forward reaction is spontaneous' : '> 0 → Non-spontaneous under standard conditions'}`
        ]
      };
    }
    if (kind === 'kinetics1') {
      const A0 = Math.max(1e-8, +p.a || 1.0), k = Math.max(1e-10, +p.b || 0.05), t = Math.max(0, +p.c || 20);
      const At = A0 * Math.exp(-k * t);
      const X = (1 - At / A0) * 100;
      const thalf = Math.log(2) / k;
      return {
        title: 'First-Order Reaction Kinetics',
        answer: `[A](${t}) = ${At.toFixed(4)} M · X = ${X.toFixed(1)}%`,
        steps: [
          `1. Integrated rate law: [A](t) = [A]₀ · e^(−k·t)`,
          `2. Substitute [A]₀ = ${A0} M, k = ${k} s⁻¹, t = ${t} s`,
          `3. Compute exponent: −k·t = ${( -k * t).toFixed(4)}`,
          `4. [A](t) = ${A0} × e^(${(-k*t).toFixed(4)}) = ${At.toFixed(4)} M`,
          `5. Conversion X = (1 − [A]/[A]₀) × 100% = ${X.toFixed(2)}%`,
          `6. Half-life t½ = ln(2) / k = ${thalf.toFixed(2)} s`
        ]
      };
    }
    if (kind === 'lmtd') {
      const dT1 = Math.max(0.1, +p.a || 60), dT2 = Math.max(0.1, +p.b || 25), Q = Math.max(0.1, +p.c || 250000), U = Math.max(1, +p.d || 500);
      const lmtd = Math.abs(dT1 - dT2) < 1e-6 ? dT1 : (dT1 - dT2) / Math.log(dT1 / dT2);
      const A = Q / (U * lmtd);
      return {
        title: 'Heat Exchanger LMTD & Required Area',
        answer: `ΔT_lm = ${lmtd.toFixed(2)} K · A = ${A.toFixed(2)} m²`,
        steps: [
          `1. LMTD formula: ΔT_lm = (ΔT₁ − ΔT₂) / ln(ΔT₁ / ΔT₂)`,
          `2. Substitute ΔT₁ = ${dT1} K, ΔT₂ = ${dT2} K`,
          `3. ΔT_lm = ${lmtd.toFixed(2)} K`,
          `4. Design equation: Q = U · A · ΔT_lm  ⇒  A = Q / (U · ΔT_lm)`,
          `5. A = ${Q} W / (${U} W/(m²·K) × ${lmtd.toFixed(2)} K) = ${A.toFixed(2)} m²`
        ]
      };
    }
    // Default: CSTR vs PFR sizing
    const v0 = Math.max(0.01, +p.a || 2.0), k = Math.max(1e-6, +p.b || 0.15), X = Math.min(0.99, Math.max(0.01, +p.c || 0.85));
    const Vc = (v0 * X) / (k * (1 - X));
    const Vp = (v0 / k) * Math.log(1 / (1 - X));
    return {
      title: 'CSTR vs PFR Reactor Sizing (1st Order)',
      answer: `V_CSTR = ${Vc.toFixed(2)} L · V_PFR = ${Vp.toFixed(2)} L`,
      steps: [
        `1. Given v₀ = ${v0} L/s, k = ${k} s⁻¹, X = ${(X*100).toFixed(1)}%`,
        `2. CSTR design equation: V = v₀·X / [k·(1 − X)] = ${Vc.toFixed(2)} L`,
        `3. PFR design equation:  V = (v₀/k)·ln[1 / (1 − X)] = ${Vp.toFixed(2)} L`,
        `4. Volume ratio V_CSTR / V_PFR = ${(Vc/Vp).toFixed(2)}× (PFR is smaller for positive-order reactions)`
      ]
    };
  }

  function openModal() {
    let ov = document.getElementById('saSolveModal');
    if (ov) { ov.style.display = 'flex'; return; }
    ov = document.createElement('div');
    ov.id = 'saSolveModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:14px;';
    ov.innerHTML = `<div style="width:min(760px,100%);max-height:90vh;overflow-y:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(96,165,250,0.45);border-radius:14px;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;font-size:1.15rem;">🧮 Step-by-Step Worked Problem Solver</h2>
        <button id="saSolveClose" class="btn-mini" type="button">✕ Close</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-size:12px;">
        <select id="svKind" style="flex:1;min-width:220px;padding:6px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;">
          <option value="ph_weak">1. Weak Acid pH (Exact ICE Table)</option>
          <option value="gibbs">2. Gibbs Free Energy &amp; Equilibrium K</option>
          <option value="kinetics1">3. First-Order Kinetics &amp; Half-Life</option>
          <option value="lmtd">4. Heat Exchanger LMTD &amp; Area</option>
          <option value="reactors">5. CSTR vs PFR Reactor Sizing</option>
        </select>
      </div>
      <div id="svInputs" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:10px;font-size:12px;"></div>
      <div id="svOut" style="padding:12px;border-radius:10px;background:#090d16;border:1px solid #334155;font-size:12.8px;line-height:1.7;"></div>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button id="svCopy" class="btn-mini" type="button">📋 Copy Steps</button>
        <button id="svPrint" class="btn-mini" type="button">🖨️ Print Sheet</button>
      </div>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.style.display = 'none'; };
    document.getElementById('saSolveClose').onclick = () => ov.style.display = 'none';

    const FIELDS = {
      ph_weak:   [['a','C₀ (M)',0.1], ['b','Ka',0.000018]],
      gibbs:     [['a','ΔH° (kJ/mol)',-92.2], ['b','ΔS° (J/mol·K)',-198.8], ['c','T (K)',298.15]],
      kinetics1: [['a','[A]₀ (M)',1.0], ['b','k (1/s)',0.05], ['c','t (s)',20]],
      lmtd:      [['a','ΔT₁ (K)',60], ['b','ΔT₂ (K)',25], ['c','Q (W)',250000], ['d','U (W/m²K)',500]],
      reactors:  [['a','v₀ (L/s)',2.0], ['b','k (1/s)',0.15], ['c','Conversion X',0.85]]
    };

    let lastRes = null;
    function renderFields() {
      const k = document.getElementById('svKind').value;
      document.getElementById('svInputs').innerHTML = FIELDS[k].map(([id, lbl, val]) =>
        `<label>${lbl}<input id="sv_${id}" type="number" step="any" value="${val}" style="width:100%;padding:5px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/></label>`
      ).join('');
      FIELDS[k].forEach(([id]) => document.getElementById('sv_' + id).addEventListener('input', run));
      run();
    }
    function run() {
      const k = document.getElementById('svKind').value;
      const p = {};
      FIELDS[k].forEach(([id]) => { p[id] = document.getElementById('sv_' + id).value; });
      const res = solveProblem(k, p);
      lastRes = res;
      document.getElementById('svOut').innerHTML = `
        <div style="font-size:1.05rem;font-weight:700;color:#60a5fa;margin-bottom:6px;">${res.answer}</div>
        ${res.steps.map(s => `<div style="border-bottom:1px dashed rgba(148,163,184,0.2);padding:3px 0;">${s}</div>`).join('')}`;
    }
    document.getElementById('svKind').onchange = renderFields;
    document.getElementById('svCopy').onclick = () => {
      if (!lastRes) return;
      navigator.clipboard?.writeText(`${lastRes.title}\n${lastRes.steps.join('\n')}\n=> ${lastRes.answer}`);
    };
    document.getElementById('svPrint').onclick = () => window.print();
    renderFields();
  }

  return { solveProblem, openModal };
});
