// Space Amr v3.5 — Pure-JS Scientific Math & Stoichiometry Backend Engine + Interactive Modal
// Zero dependencies, 100% offline, exact Rational Gaussian Nullspace Balancer, RK4 ODE, Linear Algebra, Root Finding, Calculus
(function () {
  // ===== 1. Exact BigInt Rational Arithmetic (prevents floating-point errors when balancing equations!) =====
  function gcd(a, b) {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b !== 0n) { const t = a % b; a = b; b = t; }
    return a === 0n ? 1n : a;
  }
  function lcm(a, b) { return (a / gcd(a, b)) * b; }
  function rat(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d);
    return [n / g, d / g];
  }
  const rAdd = (a, b) => rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  const rSub = (a, b) => rat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
  const rMul = (a, b) => rat(a[0] * b[0], a[1] * b[1]);
  const rDiv = (a, b) => rat(a[0] * b[1], a[1] * b[0]);

  // ===== 2. Formula Parser with nested () and [] + hydrate dot =====
  function parseFormula(raw) {
    const clean = String(raw || '').trim().replace(/\s+/g, '').replace(/[·•*]/g, '.');
    const counts = {};
    const add = (src, m) => Object.keys(src).forEach(k => { counts[k] = (counts[k] || 0) + src[k] * m; });
    function parseSeg(seg) {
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
      add(parseSeg(m ? m[2] : part), m ? parseInt(m[1], 10) : 1);
    });
    return counts;
  }

  // ===== 3. Exact Stoichiometric Chemical Equation Balancer (Rational RREF Nullspace) =====
  function balanceEquation(eqStr) {
    const raw = String(eqStr || '').replace(/→|⇌|=>|==/g, '->').trim();
    const sides = raw.split('->');
    if (sides.length !== 2) return { ok: false, error: 'Use "->" between reactants and products (e.g. Fe + O2 -> Fe2O3).' };
    const stripCoeff = s => s.trim().replace(/^\d+\s*/, '');
    const left = sides[0].split('+').map(stripCoeff).filter(Boolean);
    const right = sides[1].split('+').map(stripCoeff).filter(Boolean);
    if (!left.length || !right.length) return { ok: false, error: 'Missing reactants or products.' };

    const species = left.concat(right);
    const maps = species.map(parseFormula);
    const elsSet = new Set();
    maps.forEach(m => Object.keys(m).forEach(e => elsSet.add(e)));
    const elements = Array.from(elsSet).sort();
    const nCols = species.length;
    const nRows = elements.length;

    // Build exact Rational matrix A (reactants +, products -)
    const M = elements.map(el =>
      species.map((_, c) => {
        const v = maps[c][el] || 0;
        return rat(c < left.length ? v : -v, 1n);
      })
    );

    // RREF
    let pivotRow = 0;
    const pivots = [];
    for (let c = 0; c < nCols && pivotRow < nRows; c++) {
      let rFound = -1;
      for (let r = pivotRow; r < nRows; r++) {
        if (M[r][c][0] !== 0n) { rFound = r; break; }
      }
      if (rFound === -1) continue;
      [M[pivotRow], M[rFound]] = [M[rFound], M[pivotRow]];
      const pv = M[pivotRow][c];
      for (let j = c; j < nCols; j++) M[pivotRow][j] = rDiv(M[pivotRow][j], pv);
      for (let r = 0; r < nRows; r++) {
        if (r === pivotRow || M[r][c][0] === 0n) continue;
        const f = M[r][c];
        for (let j = c; j < nCols; j++) M[r][j] = rSub(M[r][j], rMul(f, M[pivotRow][j]));
      }
      pivots.push(c);
      pivotRow++;
    }

    const freeCols = [];
    for (let c = 0; c < nCols; c++) if (!pivots.includes(c)) freeCols.push(c);
    if (freeCols.length === 0) return { ok: false, error: 'Equation has no non-trivial balance (check formulas).' };

    // Set first free variable = 1 (and any extra = 1)
    const vec = Array.from({ length: nCols }, () => rat(0n, 1n));
    freeCols.forEach(fc => { vec[fc] = rat(1n, 1n); });
    for (let r = 0; r < pivots.length; r++) {
      const pc = pivots[r];
      let sum = rat(0n, 1n);
      for (const fc of freeCols) sum = rAdd(sum, rMul(M[r][fc], vec[fc]));
      vec[pc] = rat(-sum[0], sum[1]);
    }

    // Clear denominators to smallest positive integers
    let mult = 1n;
    vec.forEach(v => { mult = lcm(mult, v[1]); });
    let coeffs = vec.map(v => Number((v[0] * mult) / v[1]));
    if (coeffs.some(c => c <= 0)) {
      if (coeffs.every(c => c < 0)) coeffs = coeffs.map(c => -c);
      else return { ok: false, error: 'Could not find strictly positive integer coefficients. Check species.' };
    }
    const gAll = coeffs.reduce((a, b) => gcd(BigInt(a), BigInt(b)), BigInt(coeffs[0]));
    coeffs = coeffs.map(c => c / Number(gAll));

    const fmt = (arr, offset) => arr.map((f, i) => (coeffs[offset + i] === 1 ? f : `${coeffs[offset + i]} ${f}`)).join(' + ');
    const balanced = `${fmt(left, 0)} → ${fmt(right, left.length)}`;

    // Atom audit
    const audit = elements.map(el => {
      const lCount = left.reduce((s, _, i) => s + coeffs[i] * (maps[i][el] || 0), 0);
      const rCount = right.reduce((s, _, i) => s + coeffs[left.length + i] * (maps[left.length + i][el] || 0), 0);
      return { element: el, left: lCount, right: rCount, ok: lCount === rCount };
    });

    return { ok: audit.every(a => a.ok), left, right, coeffs, balanced, audit };
  }

  // ===== 4. Numerical Linear Algebra (Gaussian Elimination w/ Partial Pivoting) =====
  function solveLinearSystem(A, b) {
    const n = A.length;
    const m = A.map((row, i) => row.slice().concat([b[i]]));
    for (let i = 0; i < n; i++) {
      let piv = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(m[r][i]) > Math.abs(m[piv][i])) piv = r;
      if (Math.abs(m[piv][i]) < 1e-12) return { ok: false, error: 'Singular matrix' };
      [m[i], m[piv]] = [m[piv], m[i]];
      const div = m[i][i];
      for (let c = i; c <= n; c++) m[i][c] /= div;
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = m[r][i];
        for (let c = i; c <= n; c++) m[r][c] -= f * m[i][c];
      }
    }
    return { ok: true, x: m.map(r => r[n]) };
  }

  // ===== 5. Numerical Root Finding (Bisection + Newton-Raphson) =====
  function bisection(fn, a, b, tol = 1e-8, maxIter = 80) {
    let fa = fn(a), fb = fn(b);
    if (!Number.isFinite(fa) || !Number.isFinite(fb) || fa * fb > 0) return { ok: false, error: 'Root not bracketed' };
    for (let i = 0; i < maxIter; i++) {
      const mid = (a + b) / 2, fm = fn(mid);
      if (Math.abs(fm) < tol || (b - a) / 2 < tol) return { ok: true, root: mid, iter: i + 1 };
      if (fa * fm < 0) { b = mid; fb = fm; } else { a = mid; fa = fm; }
    }
    return { ok: true, root: (a + b) / 2, iter: maxIter };
  }

  function newtonRaphson(fn, x0, tol = 1e-9, maxIter = 50) {
    let x = x0;
    for (let i = 0; i < maxIter; i++) {
      const fx = fn(x), h = 1e-6 * Math.max(1, Math.abs(x));
      const dfx = (fn(x + h) - fn(x - h)) / (2 * h);
      if (Math.abs(dfx) < 1e-12) return { ok: false, error: 'Zero derivative' };
      const xn = x - fx / dfx;
      if (Math.abs(xn - x) < tol) return { ok: true, root: xn, iter: i + 1 };
      x = xn;
    }
    return { ok: false, error: 'Did not converge' };
  }

  // ===== 6. Classical 4th-Order Runge-Kutta ODE Solver (system of ODEs) =====
  function rk4(dydt, y0, t0, tEnd, steps = 100) {
    const h = (tEnd - t0) / steps;
    let t = t0, y = y0.slice();
    const out = [{ t, y: y.slice() }];
    const addVec = (a, b, s) => a.map((v, i) => v + b[i] * s);
    for (let step = 0; step < steps; step++) {
      const k1 = dydt(t, y);
      const k2 = dydt(t + h / 2, addVec(y, k1, h / 2));
      const k3 = dydt(t + h / 2, addVec(y, k2, h / 2));
      const k4 = dydt(t + h, addVec(y, k3, h));
      y = y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      t += h;
      out.push({ t, y: y.slice() });
    }
    return out;
  }

  // ===== 7. Numerical Calculus =====
  function simpsonIntegral(fn, a, b, n = 100) {
    if (n % 2 !== 0) n++;
    const h = (b - a) / n;
    let s = fn(a) + fn(b);
    for (let i = 1; i < n; i++) s += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
    return (h / 3) * s;
  }
  function numericalDerivative(fn, x, h = 1e-6) {
    return (fn(x + h) - fn(x - h)) / (2 * h);
  }

  // ===== 8. Interactive SVG Helper for Consecutive Kinetics A -> B -> C =====
  function renderRK4SVG(traj, ca0) {
    const W = 520, H = 220, pL = 46, pR = 16, pT = 16, pB = 34;
    const tMax = traj[traj.length - 1].t || 1;
    const sx = t => pL + (t / tMax) * (W - pL - pR);
    const sy = c => H - pB - (c / (ca0 * 1.08)) * (H - pT - pB);
    const path = (idx, color) => `<path d="${traj.map((pt, i) => `${i ? 'L' : 'M'}${sx(pt.t).toFixed(1)},${sy(Math.max(0, pt.y[idx])).toFixed(1)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.2"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:230px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.25);">
      <line x1="${pL}" y1="${H - pB}" x2="${W - pR}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      <line x1="${pL}" y1="${pT}" x2="${pL}" y2="${H - pB}" stroke="currentColor" stroke-opacity="0.45"/>
      ${path(0, '#fb7185')}
      ${path(1, '#38bdf8')}
      ${path(2, '#10b981')}
      <text x="${(pL + W - pR) / 2}" y="${H - 6}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">Time (A=rose · B=blue · C=emerald)</text>
      <text x="12" y="${(pT + H - pB) / 2}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor" transform="rotate(-90, 12, ${(pT + H - pB) / 2})">[C] (M)</text>
    </svg>`;
  }

  
  // ===== 8b. Smart Stoichiometry, Limiting Reagent & MW Engine =====
  const AW = {
    H:1.008, He:4.0026, Li:6.94, Be:9.0122, B:10.81, C:12.011, N:14.007, O:15.999, F:18.998,
    Na:22.990, Mg:24.305, Al:26.982, Si:28.085, P:30.974, S:32.06, Cl:35.45, K:39.098, Ca:40.078,
    Cr:51.996, Mn:54.938, Fe:55.845, Co:58.933, Ni:58.693, Cu:63.546, Zn:65.38, Br:79.904,
    Ag:107.868, I:126.904, Ba:137.327, Pb:207.2, Hg:200.59, Sn:118.71
  };
  function molarMass(formula) {
    const map = parseFormula(formula);
    let total = 0;
    for (const [el, n] of Object.entries(map)) {
      if (AW[el] == null) return null;
      total += AW[el] * n;
    }
    return total;
  }
  function calcStoichiometry(eqStr, massesObj = {}) {
    const bal = balanceEquation(eqStr);
    if (!bal.ok) return bal;
    const nL = bal.left.length;
    const rMWs = bal.left.map(molarMass);
    const pMWs = bal.right.map(molarMass);
    if (rMWs.some(v => v == null) || pMWs.some(v => v == null)) {
      return { ...bal, stoichOk: false, error: 'Unknown element atomic weight in formula.' };
    }
    // Determine extent xi (moles of reaction) from provided reactant masses
    let limIdx = 0, xi = Infinity;
    let hasInput = false;
    bal.left.forEach((f, i) => {
      const m = Number(massesObj[f] != null ? massesObj[f] : massesObj[i]);
      if (Number.isFinite(m) && m > 0) {
        hasInput = true;
        const x = (m / rMWs[i]) / bal.coeffs[i];
        if (x < xi) { xi = x; limIdx = i; }
      }
    });
    if (!hasInput) {
      // Default: 10 g of first reactant
      xi = (10 / rMWs[0]) / bal.coeffs[0];
      limIdx = 0;
    }
    const reactants = bal.left.map((f, i) => {
      const usedMoles = xi * bal.coeffs[i];
      const usedMass = usedMoles * rMWs[i];
      const inpRaw = Number(massesObj[f] != null ? massesObj[f] : massesObj[i]);
      const inputMass = (Number.isFinite(inpRaw) && inpRaw > 0) ? inpRaw : usedMass;
      const excessMass = Math.max(0, inputMass - usedMass);
      return {
        formula: f, coeff: bal.coeffs[i], mw: rMWs[i],
        moles: usedMoles, mass: usedMass, inputMass, excessMass,
        isLimiting: i === limIdx
      };
    });
    const products = bal.right.map((f, i) => ({
      formula: f, coeff: bal.coeffs[nL + i], mw: pMWs[i],
      moles: xi * bal.coeffs[nL + i], mass: xi * bal.coeffs[nL + i] * pMWs[i]
    }));
    const sumR = reactants.reduce((s, r) => s + r.mass, 0);
    const sumP = products.reduce((s, p) => s + p.mass, 0);
    return { ...bal, stoichOk: true, xi, limiting: reactants[limIdx].formula, reactants, products, sumR, sumP };
  }

  // ===== 9. Interactive Modal UI =====
  function injectStyles() {
    if (document.getElementById('saMathStyle')) return;
    const st = document.createElement('style');
    st.id = 'saMathStyle';
    st.textContent = `
      #saMathModal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saMathCard{width:min(900px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saMathCard{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saMathCard input,#saMathCard select{width:100%;box-sizing:border-box;border-radius:9px;padding:8px 10px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:12.5px;}
      body.light-theme #saMathCard input,body.light-theme #saMathCard select{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saMathCard .mb-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(139,92,246,0.5);background:#7c3aed;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saMathCard .mb-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saMathCard .mb-btn.active{background:#7c3aed;color:#fff;border-color:#7c3aed;}
      #saMathCard .mb-box{padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.45);font-size:12.5px;}
      body.light-theme #saMathCard .mb-box{background:#f1f5f9;}
      #saMathCard table{width:100%;border-collapse:collapse;font-size:11.5px;margin-top:8px;}
      #saMathCard th,#saMathCard td{padding:5px 7px;border-bottom:1px solid rgba(148,163,184,0.2);text-align:center;}
      @media(max-width:640px){#saMathCard{width:97vw;padding:13px;}#saMbPaneOde div[style*='repeat(4']{grid-template-columns:repeat(2,1fr)!important;}#saMathCard table{display:block;overflow-x:auto;}}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saMathModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saMathModal';
    m.innerHTML = `
      <div id="saMathCard" role="dialog" aria-label="Math and Equation Backend Studio">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">⚖️ Math & Equation Engine <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#7c3aed;color:#fff;vertical-align:middle;">Offline Backend</span></div>
            <div style="font-size:12px;opacity:.75;">Exact Rational equation balancer, RK4 ODE kinetics, linear algebra, root finding & Python scientific stack.</div>
          </div>
          <button type="button" class="mb-btn sec" id="saMbClose">✕</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0;">
          <button type="button" class="mb-btn active" id="saMbTabBal">⚖️ Equation Balancer</button>
          <button type="button" class="mb-btn sec" id="saMbTabOde">📈 ODE / RK4 (A→B→C)</button>
          <button type="button" class="mb-btn sec" id="saMbTabPy">🐍 Python Math Stack</button>
        </div>

        <div id="saMbPaneBal">
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <input id="saMbEq" value="KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2" style="flex:1;min-width:220px;font-family:monospace;font-weight:700;">
            <button type="button" class="mb-btn" id="saMbBalRun">⚡ Balance</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            <button type="button" class="mb-btn sec" data-eq="Fe + O2 -> Fe2O3">Fe + O₂</button>
            <button type="button" class="mb-btn sec" data-eq="C2H5OH + O2 -> CO2 + H2O">Combustion</button>
            <button type="button" class="mb-btn sec" data-eq="Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O">Acid-Base</button>
            <button type="button" class="mb-btn sec" data-eq="KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2">Redox KMnO₄</button>
          </div>
          <div id="saMbBalOut" class="mb-box"></div>
        </div>

        <div id="saMbPaneOde" style="display:none;">
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px;">
            <label style="font-size:11px;font-weight:700;">[A]₀ (M)<input id="odeA0" type="number" step="0.1" value="1.0"></label>
            <label style="font-size:11px;font-weight:700;">k₁ (A→B)<input id="odeK1" type="number" step="0.05" value="0.5"></label>
            <label style="font-size:11px;font-weight:700;">k₂ (B→C)<input id="odeK2" type="number" step="0.05" value="0.2"></label>
            <label style="font-size:11px;font-weight:700;">t_end (min)<input id="odeT" type="number" step="1" value="12"></label>
          </div>
          <div id="odePlot"></div>
          <div id="odeStats" class="mb-box" style="margin-top:8px;"></div>
        </div>

        <div id="saMbPanePy" style="display:none;">
          <div class="mb-box" style="margin-bottom:8px;">
            <div style="font-weight:800;margin-bottom:4px;">Ready-to-Install Python Chemistry & Math Backend Stack</div>
            <code style="display:block;padding:8px;border-radius:8px;background:rgba(15,23,42,0.55);word-break:break-all;">pip install sympy numpy scipy chempy pint pandas matplotlib cantera CoolProp</code>
          </div>
          <table>
            <thead><tr><th>Library</th><th>Role in Chemistry / ChemE Backend</th></tr></thead>
            <tbody>
              <tr><td><b>SymPy</b></td><td>Symbolic equation solving, exact stoichiometric balancing, derivatives & integrals</td></tr>
              <tr><td><b>NumPy / SciPy</b></td><td>Matrices, ODEs (<code>solve_ivp</code>), curve fitting (<code>curve_fit</code>), root finding (<code>brentq</code>)</td></tr>
              <tr><td><b>ChemPy</b></td><td>Chemical kinetics, equilibria, ionic strength, formula parsing & balancing</td></tr>
              <tr><td><b>Pint</b></td><td>Unit-safe dimensional calculations (<code>Pa, bar, J, kJ/mol, K, L/min</code>)</td></tr>
              <tr><td><b>CoolProp / Cantera</b></td><td>Real-fluid steam/gas properties, combustion & detailed reaction mechanisms</td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
    document.body.appendChild(m);
    const g = s => m.querySelector(s);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    g('#saMbClose').onclick = () => { m.style.display = 'none'; };

    const setTab = (which) => {
      g('#saMbPaneBal').style.display = which === 'bal' ? '' : 'none';
      g('#saMbPaneOde').style.display = which === 'ode' ? '' : 'none';
      g('#saMbPanePy').style.display = which === 'py' ? '' : 'none';
      g('#saMbTabBal').className = 'mb-btn ' + (which === 'bal' ? 'active' : 'sec');
      g('#saMbTabOde').className = 'mb-btn ' + (which === 'ode' ? 'active' : 'sec');
      g('#saMbTabPy').className = 'mb-btn ' + (which === 'py' ? 'active' : 'sec');
    };
    g('#saMbTabBal').onclick = () => setTab('bal');
    g('#saMbTabOde').onclick = () => setTab('ode');
    g('#saMbTabPy').onclick = () => setTab('py');

    function runBal() {
      const res = balanceEquation(g('#saMbEq').value);
      if (!res.ok) {
        g('#saMbBalOut').innerHTML = `<span style="color:#fb7185;">⚠️ ${res.error || 'Could not balance equation.'}</span>`;
        return;
      }
      const customMasses = {};
      m.querySelectorAll('.sa-rmass').forEach(inp => {
        const v = Number(inp.value);
        if (Number.isFinite(v) && v > 0) customMasses[inp.dataset.f] = v;
      });
      const st = calcStoichiometry(g('#saMbEq').value, customMasses);
      let stoichHtml = '';
      if (st.stoichOk) {
        const mainP = st.products[0];
        const limR = st.reactants.find(r => r.isLimiting) || st.reactants[0];
        stoichHtml = `<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(148,163,184,0.22);">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
            <span style="font-size:12px;font-weight:800;">🧪 Limiting: <b>${limR.formula}</b> · <span style="color:#10b981;">ΣR ${st.sumR.toFixed(2)} g = ΣP ${st.sumP.toFixed(2)} g</span></span>
            <button type="button" class="mb-btn" id="saSendELN">🧾 Send to ELN Pro</button>
          </div>
          <table><thead><tr><th>Species</th><th>Role</th><th>Coeff</th><th>MW (g/mol)</th><th>Moles</th><th>Mass (g)</th></tr></thead><tbody>${
            st.reactants.map(r => `<tr><td><b>${r.formula}</b></td><td>${r.isLimiting ? 'Limiting' : (r.excessMass > 0.01 ? `Excess (+${r.excessMass.toFixed(2)}g)` : 'Reactant')}</td><td>${r.coeff}</td><td>${r.mw.toFixed(2)}</td><td>${r.moles.toFixed(4)}</td><td><input class="sa-rmass" data-f="${r.formula}" type="number" step="0.1" min="0" value="${customMasses[r.formula] != null ? customMasses[r.formula] : r.mass.toFixed(2)}" style="width:74px;padding:3px 5px;font-size:11.5px;text-align:center;"></td></tr>`).join('') +
            st.products.map(p => `<tr><td><b>${p.formula}</b></td><td>Product</td><td>${p.coeff}</td><td>${p.mw.toFixed(2)}</td><td>${p.moles.toFixed(4)}</td><td><b>${p.mass.toFixed(3)}</b></td></tr>`).join('')
          }</tbody></table>
        </div>`;
      }
      g('#saMbBalOut').innerHTML = `<div style="font-size:15px;font-weight:800;font-family:monospace;margin-bottom:8px;">${res.balanced}</div>` +
        `<table><thead><tr><th>Element</th><th>Reactants</th><th>Products</th><th>Status</th></tr></thead><tbody>${
          res.audit.map(a => `<tr><td><b>${a.element}</b></td><td>${a.left}</td><td>${a.right}</td><td>${a.ok ? '✅' : '❌'}</td></tr>`).join('')
        }</tbody></table>` + stoichHtml;
      const sendBtn = g('#saSendELN');
      m.querySelectorAll('.sa-rmass').forEach(inp => { inp.onchange = runBal; });
      if (sendBtn && st.stoichOk) {
        sendBtn.onclick = () => {
          const limR = st.reactants.find(r => r.isLimiting) || st.reactants[0];
          const mainP = st.products[0];
          if (window.SPACE_AMR_MSELN?.openModal) {
            window.SPACE_AMR_MSELN.openModal();
            setTimeout(() => {
              const tab = document.getElementById('saTabELN');
              if (tab) tab.click();
              const set = (id, v) => { const el = document.getElementById(id); if (el) { el.value = v; el.dispatchEvent(new Event('input')); } };
              set('saElnTitle', `Balanced: ${st.balanced}`);
              set('saElnMol', limR.moles.toFixed(4));
              set('saElnMW', mainP.mw.toFixed(2));
              set('saElnRatio', (mainP.coeff / limR.coeff).toFixed(3));
              set('saElnNotes', `Balanced Equation:\n${st.balanced}\nLimiting Reagent: ${limR.formula} (${limR.mass.toFixed(3)} g, ${limR.moles.toFixed(4)} mol)\nTheoretical ${mainP.formula}: ${mainP.mass.toFixed(3)} g`);
            }, 60);
          }
          m.style.display = 'none';
        };
      }
    }
    g('#saMbBalRun').onclick = runBal;
    m.querySelectorAll('[data-eq]').forEach(btn => {
      btn.onclick = () => { g('#saMbEq').value = btn.getAttribute('data-eq'); runBal(); };
    });

    function runOde() {
      const a0 = Math.max(0.01, Number(g('#odeA0').value) || 1);
      const k1 = Math.max(0.001, Number(g('#odeK1').value) || 0.5);
      const k2 = Math.max(0.001, Number(g('#odeK2').value) || 0.2);
      const tEnd = Math.max(0.5, Number(g('#odeT').value) || 12);
      const traj = rk4((t, y) => [-k1 * y[0], k1 * y[0] - k2 * y[1], k2 * y[1]], [a0, 0, 0], 0, tEnd, 120);
      g('#odePlot').innerHTML = renderRK4SVG(traj, a0);
      let maxB = traj[0];
      for (const pt of traj) if (pt.y[1] > maxB.y[1]) maxB = pt;
      const fin = traj[traj.length - 1];
      g('#odeStats').innerHTML = `<b>Peak Intermediate [B]max:</b> ${maxB.y[1].toFixed(3)} M at t = ${maxB.t.toFixed(2)} min &nbsp;|&nbsp; <b>Final [C]:</b> ${fin.y[2].toFixed(3)} M &nbsp;|&nbsp; <b>Mass Balance (A+B+C):</b> ${(fin.y[0] + fin.y[1] + fin.y[2]).toFixed(4)} M`;
    }
    ['#odeA0', '#odeK1', '#odeK2', '#odeT'].forEach(sel => g(sel).addEventListener('input', runOde));

    runBal();
    runOde();
    return m;
  }

  window.SPACE_AMR_MATH_BACKEND = {
    openModal() { ensureModal().style.display = 'flex'; },
    balanceEquation, parseFormula, molarMass, calcStoichiometry, solveLinearSystem, bisection, newtonRaphson,
    rk4, simpsonIntegral, numericalDerivative
  };
})();
