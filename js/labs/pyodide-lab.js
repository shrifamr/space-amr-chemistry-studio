// Space Amr v2.0 — Track 2: Lazy-Loaded In-Browser Python Runtime (Pyodide WASM)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_PYLAB = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const STARTERS = {
    arrhenius: `# Arrhenius Reaction Rate Constant
import math
A = 1e11      # 1/s
Ea = 75000    # J/mol
R = 8.31446
for T in [300, 320, 350, 400]:
    k = A * math.exp(-Ea / (R * T))
    print(f"T = {T} K  ->  k = {k:.4e} 1/s")`,
    ph: `# Weak Acid pH (Quadratic exact ICE table)
import math
Ka = 1.8e-5   # Acetic acid
C0 = 0.10     # mol/L
H = (-Ka + math.sqrt(Ka*Ka + 4*Ka*C0)) / 2
print(f"[H+] = {H:.5e} M  ->  pH = {-math.log10(H):.4f}")`,
    ideal_gas: `# Ideal Gas vs van der Waals Pressure (CO2)
R = 0.082057
n, T, V = 1.0, 300.0, 1.5
a, b = 3.59, 0.0427
P_ideal = n * R * T / V
P_vdw = (n * R * T) / (V - n * b) - a * (n / V) ** 2
print(f"Ideal Gas P = {P_ideal:.3f} atm")
print(f"vdW Real  P = {P_vdw:.3f} atm")`,
    stoich: `# Molar Mass Calculator
MW = {'C': 12.011, 'H': 1.008, 'O': 15.999, 'N': 14.007}
aspirin = {'C': 9, 'H': 8, 'O': 4}
total = sum(MW[el] * cnt for el, cnt in aspirin.items())
print(f"Aspirin (C9H8O4) MW = {total:.3f} g/mol")`,
    cstr: `# First-Order CSTR vs PFR Volume
import math
v0, k, X = 2.0, 0.15, 0.85
V_cstr = v0 * X / (k * (1 - X))
V_pfr  = (v0 / k) * math.log(1 / (1 - X))
print(f"CSTR Volume = {V_cstr:.2f} L")
print(f"PFR  Volume = {V_pfr:.2f} L")
print(f"Ratio CSTR/PFR = {V_cstr/V_pfr:.2f}x")`
  };

  let pyodideInstance = null;
  let loading = false;

  async function ensurePyodide(logFn) {
    if (pyodideInstance) return pyodideInstance;
    if (loading) throw new Error('Pyodide is already loading...');
    loading = true;
    try {
      logFn('⏳ Loading Pyodide WASM runtime from CDN (~8 MB, one-time per session)...');
      await new Promise((res, rej) => {
        if (window.loadPyodide) return res();
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';
        s.onload = res;
        s.onerror = () => rej(new Error('Offline or CDN blocked — Python WASM requires internet on first load.'));
        document.head.appendChild(s);
      });
      pyodideInstance = await window.loadPyodide();
      logFn('✅ Python WASM ready! You can run real Python code offline for this session.');
      return pyodideInstance;
    } finally {
      loading = false;
    }
  }

  function openModal() {
    let ov = document.getElementById('saPyModal');
    if (ov) { ov.style.display = 'flex'; return; }
    ov = document.createElement('div');
    ov.id = 'saPyModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:14px;';
    ov.innerHTML = `<div style="width:min(820px,100%);max-height:90vh;overflow-y:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(96,165,250,0.45);border-radius:14px;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;font-size:1.15rem;">🐍 In-Browser Python Lab (Lazy Pyodide WASM)</h2>
        <button id="saPyClose" class="btn-mini" type="button">✕ Close</button>
      </div>
      <div style="font-size:12px;opacity:0.82;margin-bottom:8px;">Zero startup cost: Pyodide loads ONLY when you click <strong>Run Python</strong> (internet required once per session).</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
        <select id="pyPreset" style="padding:6px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;">
          <option value="arrhenius">Arrhenius Rate Law</option>
          <option value="ph">Exact Weak Acid pH</option>
          <option value="ideal_gas">Ideal vs van der Waals</option>
          <option value="stoich">Molar Mass (Aspirin)</option>
          <option value="cstr">CSTR vs PFR Sizing</option>
        </select>
        <button id="pyRunBtn" type="button" class="btn-mini" style="background:#2563eb;color:#fff;font-weight:700;">▶ Run Python</button>
        <button id="pyClearBtn" type="button" class="btn-mini">Clear Output</button>
      </div>
      <textarea id="pyCode" spellcheck="false" style="width:100%;height:195px;padding:10px;border-radius:8px;background:#090d16;color:#93c5fd;border:1px solid #334155;font:12.5px/1.5 ui-monospace,monospace;">${STARTERS.arrhenius}</textarea>
      <pre id="pyOut" style="margin:10px 0 0;min-height:105px;padding:10px;border-radius:8px;background:#020617;color:#a7f3d0;border:1px solid #1e293b;font:12px/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow-x:auto;">Click "Run Python" to initialize Pyodide WASM and execute your script.</pre>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.style.display = 'none'; };
    document.getElementById('saPyClose').onclick = () => ov.style.display = 'none';
    document.getElementById('pyPreset').onchange = e => {
      document.getElementById('pyCode').value = STARTERS[e.target.value] || '';
    };
    document.getElementById('pyClearBtn').onclick = () => {
      document.getElementById('pyOut').textContent = '';
    };
    document.getElementById('pyRunBtn').onclick = async () => {
      const out = document.getElementById('pyOut');
      const code = document.getElementById('pyCode').value;
      const log = msg => { out.textContent = msg; };
      try {
        const py = await ensurePyodide(log);
        py.runPython(`import sys, io\n_buf = io.StringIO()\nsys.stdout = _buf`);
        await py.runPythonAsync(code);
        const res = py.runPython(`_buf.getvalue()`);
        out.textContent = res || '(Finished with no printed output)';
      } catch (err) {
        out.textContent = `❌ ${err.message}`;
      }
    };
  }

  return { STARTERS, openModal };
});
