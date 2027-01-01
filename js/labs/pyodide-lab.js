// Space Amr v3.0 — Beginner-Friendly No-Code + Pro Python Studio (Lazy Pyodide WASM + Offline Instant Preview)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_PYLAB = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  const TEMPLATES = {
    arrhenius: {
      title: 'Arrhenius Rate Law (k vs T)',
      params: [
        { k: 'A',  lbl: 'Pre-exp A (1/s)', val: 1e11 },
        { k: 'Ea', lbl: 'Ea (J/mol)',      val: 75000 },
        { k: 'T1', lbl: 'Start T (K)',     val: 300 },
        { k: 'T2', lbl: 'End T (K)',       val: 400 }
      ],
      gen: p => `# Arrhenius Reaction Rate Constant
import math
A = ${p.A}      # 1/s
Ea = ${p.Ea}    # J/mol
R = 8.31446
T_start, T_end = ${p.T1}, ${p.T2}
for i in range(5):
    T = T_start + (T_end - T_start) * i / 4
    k = A * math.exp(-Ea / (R * T))
    print(f"T = {T:.1f} K  ->  k = {k:.4e} 1/s")`,
      instant: p => {
        const R = 8.31446, lines = ['[Instant Offline Mode]'];
        for (let i = 0; i < 5; i++) {
          const T = +p.T1 + (+p.T2 - +p.T1) * i / 4;
          const k = +p.A * Math.exp(-(+p.Ea) / (R * T));
          lines.push(`T = ${T.toFixed(1)} K  ->  k = ${k.toExponential(4)} 1/s`);
        }
        return lines.join('\n');
      }
    },
    ph: {
      title: 'Exact Weak Acid pH (Quadratic)',
      params: [
        { k: 'Ka', lbl: 'Ka (e.g. 1.8e-5)', val: 1.8e-5 },
        { k: 'C0', lbl: 'Conc C₀ (M)',      val: 0.10 }
      ],
      gen: p => `# Weak Acid pH (Exact Quadratic ICE Table)
import math
Ka = ${p.Ka}
C0 = ${p.C0}
H = (-Ka + math.sqrt(Ka*Ka + 4*Ka*C0)) / 2
print(f"[H+] = {H:.5e} M")
print(f"pH   = {-math.log10(H):.4f}")
print(f"% ionized = {(H/C0)*100:.2f}%")`,
      instant: p => {
        const Ka = +p.Ka, C0 = +p.C0;
        const H = (-Ka + Math.sqrt(Ka*Ka + 4*Ka*C0)) / 2;
        return `[Instant Offline Mode]\n[H+] = ${H.toExponential(5)} M\npH   = ${(-Math.log10(H)).toFixed(4)}\n% ionized = ${((H/C0)*100).toFixed(2)}%`;
      }
    },
    ideal_gas: {
      title: 'Ideal Gas vs van der Waals',
      params: [
        { k: 'n', lbl: 'Moles (n)', val: 1.0 },
        { k: 'T', lbl: 'Temp (K)',  val: 300 },
        { k: 'V', lbl: 'Vol (L)',   val: 1.5 }
      ],
      gen: p => `# Ideal Gas vs van der Waals Pressure (CO2)
R = 0.082057
n, T, V = ${p.n}, ${p.T}, ${p.V}
a, b = 3.59, 0.0427
P_ideal = n * R * T / V
P_vdw = (n * R * T) / (V - n * b) - a * (n / V) ** 2
print(f"Ideal Gas P = {P_ideal:.3f} atm")
print(f"vdW Real  P = {P_vdw:.3f} atm")
print(f"Diff      = {P_vdw - P_ideal:+.3f} atm")`,
      instant: p => {
        const R = 0.082057, n = +p.n, T = +p.T, V = +p.V, a = 3.59, b = 0.0427;
        const pi = n*R*T/V, pv = (n*R*T)/(V-n*b) - a*(n/V)**2;
        return `[Instant Offline Mode]\nIdeal Gas P = ${pi.toFixed(3)} atm\nvdW Real  P = ${pv.toFixed(3)} atm\nDiff      = ${(pv-pi>=0?'+':'')}${(pv-pi).toFixed(3)} atm`;
      }
    },
    cstr: {
      title: 'CSTR vs PFR Reactor Sizing',
      params: [
        { k: 'v0', lbl: 'Flow v₀ (L/s)', val: 2.0 },
        { k: 'k',  lbl: 'Rate k (1/s)',  val: 0.15 },
        { k: 'X',  lbl: 'Conv X (0–0.99)', val: 0.85 }
      ],
      gen: p => `# First-Order CSTR vs PFR Volume
import math
v0, k, X = ${p.v0}, ${p.k}, ${p.X}
V_cstr = v0 * X / (k * (1 - X))
V_pfr  = (v0 / k) * math.log(1 / (1 - X))
print(f"CSTR Volume = {V_cstr:.2f} L")
print(f"PFR  Volume = {V_pfr:.2f} L")
print(f"Ratio CSTR/PFR = {V_cstr/V_pfr:.2f}x")`,
      instant: p => {
        const v0 = +p.v0, k = +p.k, X = +p.X;
        const vc = v0*X/(k*(1-X)), vp = (v0/k)*Math.log(1/(1-X));
        return `[Instant Offline Mode]\nCSTR Volume = ${vc.toFixed(2)} L\nPFR  Volume = ${vp.toFixed(2)} L\nRatio CSTR/PFR = ${(vc/vp).toFixed(2)}x`;
      }
    },
    buffer: {
      title: 'Buffer pH (Henderson–Hasselbalch)',
      params: [
        { k: 'pKa', lbl: 'pKa', val: 4.76 },
        { k: 'b',   lbl: '[Base] (M)', val: 0.12 },
        { k: 'a',   lbl: '[Acid] (M)', val: 0.10 }
      ],
      gen: p => `# Henderson-Hasselbalch Buffer pH
import math
pKa, base, acid = ${p.pKa}, ${p.b}, ${p.a}
pH = pKa + math.log10(base / acid)
print(f"Ratio [Base]/[Acid] = {base/acid:.3f}")
print(f"Buffer pH = {pH:.4f}")`,
      instant: p => {
        const pH = +p.pKa + Math.log10(+p.b / +p.a);
        return `[Instant Offline Mode]\nRatio [Base]/[Acid] = ${(+p.b/+p.a).toFixed(3)}\nBuffer pH = ${pH.toFixed(4)}`;
      }
    },
    lmtd: {
      title: 'Heat Exchanger LMTD & Area',
      params: [
        { k: 'dT1', lbl: 'ΔT₁ (K)', val: 60 },
        { k: 'dT2', lbl: 'ΔT₂ (K)', val: 25 },
        { k: 'Q',   lbl: 'Duty Q (W)', val: 250000 },
        { k: 'U',   lbl: 'U (W/m²K)', val: 500 }
      ],
      gen: p => `# Heat Exchanger LMTD & Required Area
import math
dT1, dT2, Q, U = ${p.dT1}, ${p.dT2}, ${p.Q}, ${p.U}
lmtd = (dT1 - dT2) / math.log(dT1 / dT2)
A = Q / (U * lmtd)
print(f"LMTD = {lmtd:.2f} K")
print(f"Required Area A = {A:.2f} m^2")`,
      instant: p => {
        const lmtd = (+p.dT1 - +p.dT2) / Math.log(+p.dT1 / +p.dT2);
        const A = +p.Q / (+p.U * lmtd);
        return `[Instant Offline Mode]\nLMTD = ${lmtd.toFixed(2)} K\nRequired Area A = ${A.toFixed(2)} m^2`;
      }
    },
    stoich: {
      title: 'Molar Mass (Aspirin)',
      params: [
        { k: 'C', lbl: 'Carbon (C)', val: 9 },
        { k: 'H', lbl: 'Hydrogen (H)', val: 8 },
        { k: 'O', lbl: 'Oxygen (O)', val: 4 }
      ],
      gen: p => `# Molar Mass Calculator
MW = {'C': 12.011, 'H': 1.008, 'O': 15.999}
total = MW['C']*${p.C} + MW['H']*${p.H} + MW['O']*${p.O}
print(f"Formula: C${p.C}H${p.H}O${p.O}")
print(f"Molar Mass = {total:.3f} g/mol")`,
      instant: p => {
        const t = 12.011*+p.C + 1.008*+p.H + 15.999*+p.O;
        return `[Instant Offline Mode]\nFormula: C${p.C}H${p.H}O${p.O}\nMolar Mass = ${t.toFixed(3)} g/mol`;
      }
    },
    linfit: {
      title: 'Linear Fit (Slope, Intercept, R²)',
      params: [
        { k: 'x', lbl: 'X values', val: '1,2,3,4,5' },
        { k: 'y', lbl: 'Y values', val: '2.1,4.0,6.2,7.9,10.1' }
      ],
      gen: p => `# Simple Linear Regression
x = [${p.x}]
y = [${p.y}]
n = len(x)
mx, my = sum(x)/n, sum(y)/n
m = sum((xi-mx)*(yi-my) for xi,yi in zip(x,y)) / sum((xi-mx)**2 for xi in x)
b = my - m * mx
ss_res = sum((yi - (m*xi+b))**2 for xi,yi in zip(x,y))
ss_tot = sum((yi - my)**2 for yi in y)
r2 = 1 - ss_res/ss_tot
print(f"y = {m:.4f} * x + {b:.4f}")
print(f"R^2 = {r2:.5f}")`,
      instant: p => {
        const x = String(p.x).split(',').map(Number), y = String(p.y).split(',').map(Number);
        const n = Math.min(x.length, y.length);
        const mx = x.slice(0,n).reduce((a,b)=>a+b,0)/n, my = y.slice(0,n).reduce((a,b)=>a+b,0)/n;
        let num=0, den=0; for(let i=0;i<n;i++){ num+=(x[i]-mx)*(y[i]-my); den+=(x[i]-mx)**2; }
        const m = num/den, b = my - m*mx;
        let sr=0, st=0; for(let i=0;i<n;i++){ sr+=(y[i]-(m*x[i]+b))**2; st+=(y[i]-my)**2; }
        return `[Instant Offline Mode]\ny = ${m.toFixed(4)} * x + ${b.toFixed(4)}\nR^2 = ${(1-sr/st).toFixed(5)}`;
      }
    }
  };

  // Backward-compatible STARTERS map
  const STARTERS = {};
  Object.entries(TEMPLATES).forEach(([k, t]) => {
    const def = {}; t.params.forEach(pr => { def[pr.k] = pr.val; });
    STARTERS[k] = t.gen(def);
  });

  function explainError(msg) {
    const s = String(msg || '');
    if (/SyntaxError/i.test(s)) return '💡 Tip: Check missing parentheses ( ), quotes " ", or colon : at the end of if/for lines. (راجع الأقواس أو النقطتين :)';
    if (/NameError/i.test(s)) return '💡 Tip: A variable name is misspelled or not defined yet. (اسم متغير غير معرّف أو فيه خطأ إملائي)';
    if (/ZeroDivisionError/i.test(s)) return '💡 Tip: You tried to divide by zero — check your denominator. (لا يمكن القسمة على صفر)';
    if (/IndentationError/i.test(s)) return '💡 Tip: Check leading spaces inside your loop/function (use 4 spaces). (راجع المسافات في بداية السطر)';
    return '💡 Tip: Try clicking "⚡ Instant Run (Offline)" or reset to a ready template above.';
  }

  let pyodideInstance = null, loading = false;
  async function ensurePyodide(logFn) {
    if (pyodideInstance) return pyodideInstance;
    if (loading) throw new Error('Pyodide is already loading...');
    loading = true;
    try {
      logFn('⏳ Loading real Python WASM (~8 MB, one-time per session)...');
      await new Promise((res, rej) => {
        if (window.loadPyodide) return res();
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';
        s.onload = res;
        s.onerror = () => rej(new Error('Offline or CDN blocked. Use "⚡ Instant Run (Offline)" instead!'));
        document.head.appendChild(s);
      });
      pyodideInstance = await window.loadPyodide();
      logFn('✅ Real Python WASM is ready!');
      return pyodideInstance;
    } finally { loading = false; }
  }

  function openModal() {
    let ov = document.getElementById('saPyModal');
    if (ov) { ov.style.display = 'flex'; return; }
    ov = document.createElement('div');
    ov.id = 'saPyModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:12px;';
    ov.innerHTML = `<div style="width:min(880px,100%);max-height:92vh;overflow-y:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(96,165,250,0.45);border-radius:14px;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h2 style="margin:0;font-size:1.15rem;">🐍 Python Lab — No-Code Visual Mode + Pro Editor</h2>
        <button id="saPyClose" class="btn-mini" type="button">✕ Close</button>
      </div>
      <div style="font-size:12px;opacity:0.84;margin-bottom:10px;">مش لازم تعرف برمجة! اختار جاهز وعدّل الأرقام بس — أو اكتب كود Python حقيقي لو بتبرمج.</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;align-items:center;">
        <select id="pyPreset" style="padding:6px 8px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;">
          ${Object.entries(TEMPLATES).map(([k,t])=>`<option value="${k}">${t.title}</option>`).join('')}
        </select>
        <button id="pyInstantBtn" type="button" class="btn-mini" style="background:#059669;color:#fff;font-weight:700;">⚡ Instant Run (Offline)</button>
        <button id="pyRunBtn" type="button" class="btn-mini" style="background:#2563eb;color:#fff;font-weight:700;">▶ Run Real Python (WASM)</button>
        <button id="pyCopyBtn" type="button" class="btn-mini">📋 Copy</button>
        <button id="pyDlBtn" type="button" class="btn-mini">⬇ .py</button>
        <button id="pyFontMinus" type="button" class="btn-mini">A−</button>
        <button id="pyFontPlus" type="button" class="btn-mini">A+</button>
        <span id="pyStatus" style="margin-left:auto;font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(148,163,184,0.2);">Ready</span>
      </div>
      <div id="pyVisualBox" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-bottom:10px;padding:10px;border-radius:10px;background:rgba(37,99,235,0.12);border:1px solid rgba(96,165,250,0.3);font-size:12px;"></div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;font-size:11px;">
        <span style="opacity:0.7;margin-right:3px;">Quick Snippets:</span>
        <button type="button" class="btn-mini py-snip" data-s="\nimport math\n">+ import math</button>
        <button type="button" class="btn-mini py-snip" data-s="\nfor i in range(5):\n    print(i)\n">+ for loop</button>
        <button type="button" class="btn-mini py-snip" data-s='\nprint("Result =", round(0.0, 4))\n'>+ print()</button>
        <button id="pyResetBtn" type="button" class="btn-mini" style="margin-left:auto;">↺ Reset Template</button>
      </div>
      <textarea id="pyCode" spellcheck="false" style="width:100%;height:185px;padding:10px;border-radius:8px;background:#090d16;color:#93c5fd;border:1px solid #334155;font:12.5px/1.5 ui-monospace,monospace;"></textarea>
      <pre id="pyOut" style="margin:10px 0 0;min-height:95px;padding:10px;border-radius:8px;background:#020617;color:#a7f3d0;border:1px solid #1e293b;font:12px/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow-x:auto;">Click "⚡ Instant Run" for zero-download results, or "▶ Run Real Python" to execute in Pyodide WASM.</pre>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.style.display = 'none'; };
    document.getElementById('saPyClose').onclick = () => ov.style.display = 'none';

    let fontSize = 12.5;
    const codeEl = document.getElementById('pyCode');
    const outEl = document.getElementById('pyOut');
    const statusEl = document.getElementById('pyStatus');

    function getParams(key) {
      const vals = {};
      TEMPLATES[key].params.forEach(pr => {
        const el = document.getElementById('pyp_' + pr.k);
        vals[pr.k] = el ? el.value : pr.val;
      });
      return vals;
    }

    function renderVisual(key) {
      const box = document.getElementById('pyVisualBox');
      box.innerHTML = TEMPLATES[key].params.map(pr => `
        <label style="display:flex;flex-direction:column;gap:3px;">
          <span style="font-weight:600;">${pr.lbl}</span>
          <input id="pyp_${pr.k}" type="text" value="${pr.val}" style="padding:5px 7px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;"/>
        </label>`).join('');
      const syncCode = () => {
        codeEl.value = TEMPLATES[key].gen(getParams(key));
      };
      box.querySelectorAll('input').forEach(inp => inp.addEventListener('input', syncCode));
      syncCode();
    }

    document.getElementById('pyPreset').onchange = e => renderVisual(e.target.value);
    document.getElementById('pyResetBtn').onclick = () => renderVisual(document.getElementById('pyPreset').value);
    document.getElementById('pyInstantBtn').onclick = () => {
      const key = document.getElementById('pyPreset').value;
      try {
        outEl.textContent = TEMPLATES[key].instant(getParams(key));
        statusEl.textContent = '⚡ Instant Offline';
      } catch (err) {
        outEl.textContent = `❌ ${err.message}\n${explainError(err.message)}`;
      }
    };
    document.getElementById('pyRunBtn').onclick = async () => {
      const log = m => { outEl.textContent = m; };
      try {
        statusEl.textContent = '⏳ Loading WASM...';
        const py = await ensurePyodide(log);
        statusEl.textContent = '🐍 Pyodide Ready';
        py.runPython(`import sys, io\n_buf = io.StringIO()\nsys.stdout = _buf`);
        await py.runPythonAsync(codeEl.value);
        outEl.textContent = py.runPython(`_buf.getvalue()`) || '(Finished with no printed output)';
      } catch (err) {
        statusEl.textContent = '⚠️ Offline/Error';
        outEl.textContent = `❌ ${err.message}\n${explainError(err.message)}`;
      }
    };
    document.getElementById('pyCopyBtn').onclick = () => navigator.clipboard?.writeText(codeEl.value);
    document.getElementById('pyDlBtn').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([codeEl.value], { type: 'text/x-python' }));
      a.download = `space_amr_${document.getElementById('pyPreset').value}.py`;
      a.click();
    };
    document.getElementById('pyFontPlus').onclick = () => { fontSize = Math.min(20, fontSize + 1.5); codeEl.style.fontSize = fontSize + 'px'; outEl.style.fontSize = (fontSize - 0.5) + 'px'; };
    document.getElementById('pyFontMinus').onclick = () => { fontSize = Math.max(10, fontSize - 1.5); codeEl.style.fontSize = fontSize + 'px'; outEl.style.fontSize = (fontSize - 0.5) + 'px'; };
    ov.querySelectorAll('.py-snip').forEach(b => b.onclick = () => { codeEl.value += b.dataset.s; codeEl.focus(); });

    renderVisual('arrhenius');
  }

  return { TEMPLATES, STARTERS, explainError, openModal };
});
