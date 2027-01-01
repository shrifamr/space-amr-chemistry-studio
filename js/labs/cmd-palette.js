// Space Amr — Global Quick Jump Command Palette (Ctrl+K / Cmd+K)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_CMD = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  function filterItems(items, query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    const out = [];
    for (const it of items) {
      const hay = `${it.title} ${it.sub || ''} ${it.type}`.toLowerCase();
      if (hay.includes(q)) out.push(it);
      if (out.length >= 20) break;
    }
    return out;
  }

  function buildIndex() {
    const items = [];
    // 1. All labs from sidebar buttons
    document.querySelectorAll('.nav-btn[data-tab], button[data-tab]').forEach(btn => {
      const id = btn.dataset.tab;
      const label = (btn.textContent || '').replace(/\s+/g, ' ').trim();
      if (id && label && !items.some(x => x.id === 'lab:' + id)) {
        items.push({
          id: 'lab:' + id,
          type: 'Lab',
          icon: '🧪',
          title: label,
          sub: `Switch to ${id} lab`,
          run: () => btn.click()
        });
      }
    });

    // 2. Docs & Databases
    const docs = [
      { id: 'doc:db', title: 'Chemical & Process Database (100+ / PubChem)', sub: 'docs/database.html', url: 'docs/database.html' },
      { id: 'doc:libs', title: 'Periodic Table Libraries Hub (9 Languages)', sub: 'docs/ptable_libraries.html', url: 'docs/ptable_libraries.html' },
      { id: 'doc:guide', title: 'User Guide & Documentation', sub: 'docs/guide.html', url: 'docs/guide.html' }
    ];
    docs.forEach(d => items.push({
      id: d.id, type: 'Docs', icon: '📚', title: d.title, sub: d.sub,
      run: () => window.open(d.url, '_blank', 'noopener')
    }));

    // 3. Quick Actions
    items.push({
      id: 'act:theme', type: 'Action', icon: '🌓',
      title: 'Toggle Light / Dark Mode',
      sub: 'Switch theme instantly',
      run: () => {
        const t = document.getElementById('themeBtn') || document.querySelector('[onclick*="theme"], .theme-toggle');
        if (t) t.click();
        else document.body.classList.toggle('light-theme');
      }
    });

    // 3b. v2.0–v2.3 Pro Suite Tools
    [
      { id: 'pro:analytical', icon: '🧪', title: 'Analytical Suite (Titration, HPLC/GC, Ksp)', sub: 'pH curves, chromatographic Rs & common ion Ksp', cat: 'Pro', run: () => window.SPACE_AMR_ANALYTICAL?.openModal() },
      { id: 'pro:proc4', icon: '⚙️', title: 'Thermo, VLE Txy & Pipe ΔP Pro', sub: 'ΔG(T) Van t Hoff, Antoine Txy & Colebrook pump power', cat: 'Pro', run: () => window.SPACE_AMR_PROC4?.openModal() },
      { id: 'pro:sds4', icon: '🛡️', title: 'SDS Safety Cards & Full Session Report', sub: 'GHS hazards, PPE, first aid & full HTML/PDF export', cat: 'Pro', run: () => window.SPACE_AMR_SAFETY4?.openModal() },
      { id: 'pro:mathbe', icon: '⚖️', title: 'Math & Equation Engine (Offline Backend)', sub: 'Exact equation balancer, RK4 ODE, root & linear algebra', cat: 'Pro', run: () => window.SPACE_AMR_MATH_BACKEND?.openModal() },
      { id: 'pro:fitter', icon: '📈', title: 'Curve Fitter Studio (Free OriginLab)', sub: 'Linear, Quad, Exp, Power regression, R² & SVG', cat: 'Pro', run: () => window.SPACE_AMR_FIT?.openModal() },
      { id: 'pro:distill', icon: '🗼', title: 'McCabe-Thiele Distillation (Free Aspen)', sub: 'Rmin, Fenske Nmin, theoretical stages & SVG', cat: 'Pro', run: () => window.SPACE_AMR_DISTILL?.openModal() },
      { id: 'pro:mseln', icon: '🧾', title: 'Mass Spec & ELN Pro (Free Benchling)', sub: 'Isotope MS M/M+1/M+2 & Printable Lab Notebook', cat: 'Pro', run: () => window.SPACE_AMR_MSELN?.openModal() },
      { id: 'pro:spectra', icon: '📡', title: 'IR & 1H NMR Studio (Free MestReNova)', sub: 'FT-IR transmittance & NMR n+1 multiplet simulator', cat: 'Pro', run: () => window.SPACE_AMR_SPECTRA?.openModal() },
      { id: 'pro:rhx', icon: '🔥', title: 'Reactor & HX Pro (Free HYSYS / HTRI)', sub: 'CSTR/PFR Levenspiel plot & HX LMTD sizing', cat: 'Pro', run: () => window.SPACE_AMR_REACTOR_HX?.openModal() },
      { id: 'pro:flowsheet', icon: '🏭', title: 'Process Flowsheet & Peng–Robinson EOS', sub: 'Feed → Pump → HX → CSTR → Flash', run: () => window.SPACE_AMR_FLOWSHEET?.openModal() },
      { id: 'pro:python',    icon: '🐍', title: 'In-Browser Python Lab (Pyodide WASM)', sub: 'Lazy-loaded Python runtime', run: () => window.SPACE_AMR_PYLAB?.openModal() },
      { id: 'pro:solver',    icon: '🧮', title: 'Step-by-Step Worked Problem Solver', sub: 'pH, Gibbs, Kinetics, LMTD, CSTR/PFR', run: () => window.SPACE_AMR_SOLVER?.openModal() },
      { id: 'pro:formula',   icon: '🧪', title: 'Formula Lab (Molar Mass & Mass %)', sub: 'Nested brackets & hydrates parser', run: () => window.SPACE_AMR_STOICH?.openModal() },
      { id: 'pro:drill',     icon: '🧠', title: 'Fundamental Constants Reference', sub: 'R, N_A, F, h, k_B, σ, Kw, STP', run: () => window.SPACE_AMR_DRILL?.openModal() },
      { id: 'pro:buffer',    icon: '🧫', title: 'Buffer Designer & Unit Converter', sub: 'Henderson–Hasselbalch, Pressure/Temp/Energy/Flow', run: () => window.SPACE_AMR_BUFFER?.openModal() },
      { id: 'pro:prep',      icon: '⚗️', title: 'Solution Prep & Conc. Reagent Dilution', sub: 'HCl/H₂SO₄/NaOH, purity weighing, C₁V₁=C₂V₂', run: () => window.SPACE_AMR_PREP?.openModal() }
    ].forEach(t => items.push({ ...t, type: 'Pro Tool' }));

    // 4. All 118 Periodic Table Elements
    if (typeof PT_DATA !== 'undefined' && Array.isArray(PT_DATA)) {
      PT_DATA.forEach(el => {
        items.push({
          id: 'el:' + el.z,
          type: 'Element',
          icon: '⚛️',
          title: `${el.z} · ${el.s} — ${el.n}`,
          sub: `${(window.SPACE_AMR_PTV12 ? window.SPACE_AMR_PTV12.getArName(el.z) + ' · ' : '')}${el.c} · ${el.m} g/mol`,
          run: () => {
            const ptBtn = document.querySelector('[data-tab="ptable"]');
            if (ptBtn) ptBtn.click();
            setTimeout(() => {
              const cell = document.querySelector(`.pt-cell[data-z="${el.z}"]`);
              if (cell) {
                cell.scrollIntoView({ behavior: 'smooth', block: 'center' });
                cell.click();
              }
            }, 60);
          }
        });
      });
    }
    return items;
  }

  function init() {
    if (document.getElementById('saCmdOverlay')) return;

    const style = document.createElement('style');
    style.textContent = `
      #saCmdOverlay {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(2, 6, 23, 0.62); backdrop-filter: none;
        display: none; align-items: flex-start; justify-content: center;
        padding: 10vh 14px 14px;
      }
      #saCmdOverlay.open { display: flex; }
      #saCmdBox {
        width: min(600px, 100%); max-height: 76vh;
        background: #0f172a; color: #f1f5f9;
        border: 1px solid rgba(96, 165, 250, 0.4);
        border-radius: 14px; overflow: hidden;
        box-shadow: 0 24px 60px rgba(0,0,0,0.55);
        display: flex; flex-direction: column;
      }
      body.light-theme #saCmdBox {
        background: #ffffff; color: #0f172a;
        border-color: rgba(15, 23, 42, 0.2);
        box-shadow: 0 24px 60px rgba(15,23,42,0.22);
      }
      #saCmdInput {
        width: 100%; border: none; outline: none;
        padding: 14px 16px; font-size: 0.98rem;
        background: transparent; color: inherit;
        border-bottom: 1px solid rgba(148,163,184,0.25);
      }
      #saCmdList { overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 2px; }
      .sa-cmd-item {
        display: flex; align-items: center; gap: 10px;
        padding: 9px 11px; border-radius: 9px; cursor: pointer;
        text-align: left; border: none; background: transparent; color: inherit; width: 100%;
      }
      .sa-cmd-item:hover, .sa-cmd-item.active {
        background: rgba(59, 130, 246, 0.2);
      }
      body.light-theme .sa-cmd-item:hover, body.light-theme .sa-cmd-item.active {
        background: #e0f2fe;
      }
      .sa-cmd-badge {
        margin-left: auto; font-size: 10.5px; font-weight: 700;
        padding: 2px 7px; border-radius: 999px;
        background: rgba(148,163,184,0.2); opacity: 0.85;
      }
      #saCmdFloat {
        position: fixed; right: 16px; bottom: 16px; z-index: 9000;
        padding: 8px 13px; border-radius: 999px; cursor: pointer;
        font-size: 12px; font-weight: 700;
        background: #2563eb; color: #fff; border: 1px solid rgba(255,255,255,0.25);
        box-shadow: 0 8px 24px rgba(37,99,235,0.38);
      }
    `;
    document.head.appendChild(style);

    const ov = document.createElement('div');
    ov.id = 'saCmdOverlay';
    ov.innerHTML = `<div id="saCmdBox" role="dialog" aria-label="Quick Jump Search">
      <input id="saCmdInput" type="search" placeholder="Search 32 labs, 118 elements (e.g. Sodium, Au), docs, theme... (Esc to close)" autocomplete="off" />
      <div id="saCmdList"></div>
    </div>`;
    document.body.appendChild(ov);

    const floatBtn = document.createElement('button');
    floatBtn.id = 'saCmdFloat';
    floatBtn.type = 'button';
    floatBtn.textContent = '🔍 Quick Jump (Ctrl+K)';
    document.body.appendChild(floatBtn);

    const inp = document.getElementById('saCmdInput');
    const listEl = document.getElementById('saCmdList');
    let idx = [], shown = [], active = 0;

    function render() {
      shown = filterItems(idx, inp.value);
      active = Math.min(active, Math.max(0, shown.length - 1));
      listEl.innerHTML = shown.length ? shown.map((it, i) => `
        <button type="button" class="sa-cmd-item${i === active ? ' active' : ''}" data-i="${i}">
          <span style="font-size:15px;">${it.icon}</span>
          <span style="display:flex;flex-direction:column;">
            <strong style="font-size:0.86rem;">${it.title}</strong>
            <span style="font-size:0.73rem;opacity:0.7;">${it.sub || ''}</span>
          </span>
          <span class="sa-cmd-badge">${it.type}</span>
        </button>`).join('') : `<div style="padding:14px;text-align:center;opacity:0.65;font-size:0.85rem;">No matches found</div>`;
      listEl.querySelectorAll('.sa-cmd-item').forEach(b => {
        b.onclick = () => {
          const item = shown[+b.dataset.i];
          close();
          if (item && item.run) item.run();
        };
      });
    }

    function open() {
      idx = buildIndex();
      inp.value = '';
      active = 0;
      ov.classList.add('open');
      render();
      setTimeout(() => inp.focus(), 20);
    }
    function close() { ov.classList.remove('open'); }

    floatBtn.onclick = open;
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    inp.addEventListener('input', () => { active = 0; render(); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(shown.length - 1, active + 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); render(); }
      else if (e.key === 'Enter' && shown[active]) { e.preventDefault(); const it = shown[active]; close(); it.run(); }
      else if (e.key === 'Escape') close();
    });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ov.classList.contains('open') ? close() : open();
      } else if (e.key === 'Escape' && ov.classList.contains('open')) {
        close();
      }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else setTimeout(init, 100);
  }

  return { filterItems };
});
